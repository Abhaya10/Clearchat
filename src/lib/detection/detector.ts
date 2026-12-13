import type { AllowlistEntry, DetectionMatch, RuleId } from '../../types';
import lexicons from './lexicons.json';
import { isValidLuhn } from './luhn';
import { DETECTION_RULES, getPlaceholderForRule } from './rules';

export interface DetectOptions {
  userTerms?: string[];
  allowlist?: AllowlistEntry[];
}

interface RawCandidate {
  ruleId: RuleId;
  start: number;
  end: number;
  text: string;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function collectRegexMatches(
  text: string,
  regex: RegExp,
  ruleId: RuleId,
  filter?: (matchText: string) => boolean
): RawCandidate[] {
  const results: RawCandidate[] = [];
  const flags = regex.flags.includes('g') ? regex.flags : `${regex.flags}g`;
  const re = new RegExp(regex.source, flags);

  let m: RegExpExecArray | null = re.exec(text);
  while (m !== null) {
    const matchedText = m[0];
    if (matchedText.length > 0 && (!filter || filter(matchedText))) {
      results.push({
        ruleId,
        start: m.index,
        end: m.index + matchedText.length,
        text: matchedText,
      });
    }
    if (m.index === re.lastIndex) {
      re.lastIndex += 1;
    }
    m = re.exec(text);
  }
  return results;
}

function buildWordBoundaryPhraseRegex(terms: string[]): RegExp | null {
  const cleaned = terms
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
    .sort((a, b) => b.length - a.length);

  if (cleaned.length === 0) return null;

  const pattern = cleaned
    .map((term) => {
      const escaped = escapeRegExp(term).replace(/\s+/g, '\\s+');
      const startsWithWord = /^[A-Za-z0-9_]/.test(term);
      const endsWithWord = /[A-Za-z0-9_]$/.test(term);
      return `${startsWithWord ? '\\b' : ''}${escaped}${endsWithWord ? '\\b' : ''}`;
    })
    .join('|');

  return new RegExp(`(?:${pattern})`, 'gi');
}

const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

// UK phones: +44 formats, 07xxx mobiles, 020/01x landlines (with spaces or compact)
const PHONE_UK_REGEX =
  /(?:\+44\s?(?:\(0\)\s?)?(?:7\d{3}|20|1\d{2,3}|2\d|3\d|8\d)\s?\d{3,4}\s?\d{3,4}|\b07\d{3}\s?\d{6}\b|\b07\d{3}\s?\d{3}\s?\d{3}\b|\b020\s?\d{4}\s?\d{4}\b|\b020\d{8}\b|\b01\d{3}\s?\d{5,6}\b|\b01\d{2}\s?\d{3}\s?\d{4}\b)/g;

// International phones excluding +44 (handled by PHONE_UK): +977, +91, +1, and general +CC
const PHONE_INTL_REGEX =
  /(?:\+977[-\s]?\d(?:[-\s]?\d){7,9}|\+91[-\s]?\d{5}[-\s]?\d{5}|\+91[-\s]?\d{10}|\+1[-\s]?(?:\(\d{3}\)|\d{3})[-\s]?\d{3}[-\s]?\d{4}|\+(?!44\b)[1-9]\d{0,2}[-\s]?(?:\(\d{1,4}\)|\d{1,4})(?:[-\s]?\d{2,4}){2,3})\b/g;

// UK postcodes with or without space
const POSTCODE_UK_REGEX =
  /\b(?:GIR\s?0AA|(?:[A-Z]{1,2}\d[A-Z\d]?)\s?\d[ABD-HJLNP-UW-Z]{2})\b/gi;

// DOB: date linked to born, DOB, or date of birth
const DOB_REGEX =
  /\b(?:date\s+of\s+birth|d\.?o\.?b\.?|born(?:\s+on)?)\s*[:-]?\s*(?:\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}|\d{4}[/.-]\d{1,2}[/.-]\d{1,2}|\d{1,2}\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{2,4})\b/gi;

// UK National Insurance number format (supports synthetic prefixes like QQ 12 34 56 C)
const NI_NUMBER_REGEX = /\b[A-Z]{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]\b/gi;

// 13-19 digit card numbers with optional spaces or hyphens, checked with Luhn
const CARD_CANDIDATE_REGEX = /\b(?:\d[ -]?){12,18}\d\b/g;

// Sort code & account number paired or individually labelled
const SORT_CODE_AND_ACCOUNT_COMBINED_REGEX =
  /\bsort\s*code\s*[:#-]?\s*\d{2}[-\s]?\d{2}[-\s]?\d{2}\s*(?:,|and|&)?\s*account(?:\s+(?:number|no\.?))?\s*[:#-]?\s*\d{8}\b/gi;
const SORT_CODE_SINGLE_REGEX = /\bsort\s*code\s*[:#-]?\s*\d{2}[-\s]?\d{2}[-\s]?\d{2}\b/gi;
const ACCOUNT_SINGLE_REGEX = /\baccount(?:\s+(?:number|no\.?))?\s*[:#-]?\s*\d{8}\b/gi;

// Credentials: password, api key, token, secret with value, or sk- keys
const CREDENTIAL_REGEX =
  /(?:\bsk-[A-Za-z0-9_-]{8,}\b|\b(?:password|passcode|api[\s_-]?key|secret(?:\s+key)?|access[\s_-]?token|auth[\s_-]?token|bearer[\s_-]?token|token)\s*(?:=|:|is)\s*["']?[A-Za-z0-9._\-+/=]{4,}["']?)/gi;

// Work confidential markers
const CONFIDENTIAL_REGEX =
  /\b(?:confidential(?:\s*[-–—:,]\s*internal\s+only)?|internal\s+only|do\s+not\s+share)\b/gi;

const SPECIAL_HEALTH_TERMS: string[] = lexicons.specialHealth;
const SPECIAL_OTHER_TERMS: string[] = [
  ...lexicons.specialOther.religion,
  ...lexicons.specialOther.ethnicity,
  ...lexicons.specialOther.sexualOrientation,
  ...lexicons.specialOther.politicalOpinion,
  ...lexicons.specialOther.tradeUnion,
];

const SPECIAL_HEALTH_REGEX = buildWordBoundaryPhraseRegex(SPECIAL_HEALTH_TERMS);
const SPECIAL_OTHER_REGEX = buildWordBoundaryPhraseRegex(SPECIAL_OTHER_TERMS);

function isAllowlisted(
  ruleId: RuleId,
  matchedText: string,
  allowlist: AllowlistEntry[]
): boolean {
  const normalized = matchedText.trim().toLowerCase();
  return allowlist.some(
    (entry) => entry.ruleId === ruleId && entry.term.trim().toLowerCase() === normalized
  );
}

const RULE_TIEBREAKER_ORDER: Record<RuleId, number> = {
  CREDENTIAL: 1,
  CARD: 2,
  SORT_CODE_ACCOUNT: 3,
  NI_NUMBER: 4,
  DOB: 5,
  SPECIAL_HEALTH: 6,
  SPECIAL_OTHER: 7,
  EMAIL: 8,
  PHONE_UK: 9,
  PHONE_INTL: 10,
  POSTCODE_UK: 11,
  CONFIDENTIAL_MARKER: 12,
  USER_TERM: 13,
};

/**
 * Resolves overlapping detections by keeping higher-severity matches first,
 * then longer spans, then rule priority, then earlier position.
 */
function resolveOverlaps(candidates: RawCandidate[]): RawCandidate[] {
  const sorted = [...candidates].sort((a, b) => {
    const sevA = DETECTION_RULES[a.ruleId].severity === 'High' ? 2 : 1;
    const sevB = DETECTION_RULES[b.ruleId].severity === 'High' ? 2 : 1;
    if (sevA !== sevB) return sevB - sevA;

    const lenA = a.end - a.start;
    const lenB = b.end - b.start;
    if (lenA !== lenB) return lenB - lenA;

    const orderA = RULE_TIEBREAKER_ORDER[a.ruleId];
    const orderB = RULE_TIEBREAKER_ORDER[b.ruleId];
    if (orderA !== orderB) return orderA - orderB;

    return a.start - b.start;
  });

  const accepted: RawCandidate[] = [];
  for (const candidate of sorted) {
    const overlaps = accepted.some(
      (existing) => candidate.start < existing.end && candidate.end > existing.start
    );
    if (!overlaps) {
      accepted.push(candidate);
    }
  }

  return accepted.sort((a, b) => a.start - b.start);
}

export function detectSensitiveInfo(
  text: string,
  options: DetectOptions = {}
): DetectionMatch[] {
  if (!text) return [];

  const allowlist = options.allowlist ?? [];
  const userTerms = options.userTerms ?? [];

  const candidates: RawCandidate[] = [
    ...collectRegexMatches(text, EMAIL_REGEX, 'EMAIL'),
    ...collectRegexMatches(text, PHONE_UK_REGEX, 'PHONE_UK'),
    ...collectRegexMatches(text, PHONE_INTL_REGEX, 'PHONE_INTL'),
    ...collectRegexMatches(text, POSTCODE_UK_REGEX, 'POSTCODE_UK'),
    ...collectRegexMatches(text, DOB_REGEX, 'DOB'),
    ...collectRegexMatches(text, NI_NUMBER_REGEX, 'NI_NUMBER'),
    ...collectRegexMatches(text, CARD_CANDIDATE_REGEX, 'CARD', (matchText) => {
      // Ensure boundaries don't clip digits adjacent to letters or extra digits
      const digits = matchText.replace(/\D/g, '');
      return digits.length >= 13 && digits.length <= 19 && isValidLuhn(digits);
    }),
    ...collectRegexMatches(text, SORT_CODE_AND_ACCOUNT_COMBINED_REGEX, 'SORT_CODE_ACCOUNT'),
    ...collectRegexMatches(text, SORT_CODE_SINGLE_REGEX, 'SORT_CODE_ACCOUNT'),
    ...collectRegexMatches(text, ACCOUNT_SINGLE_REGEX, 'SORT_CODE_ACCOUNT'),
    ...collectRegexMatches(text, CREDENTIAL_REGEX, 'CREDENTIAL'),
    ...collectRegexMatches(text, CONFIDENTIAL_REGEX, 'CONFIDENTIAL_MARKER'),
  ];

  if (SPECIAL_HEALTH_REGEX) {
    candidates.push(...collectRegexMatches(text, SPECIAL_HEALTH_REGEX, 'SPECIAL_HEALTH'));
  }

  if (SPECIAL_OTHER_REGEX) {
    candidates.push(...collectRegexMatches(text, SPECIAL_OTHER_REGEX, 'SPECIAL_OTHER'));
  }

  const userTermRegex = buildWordBoundaryPhraseRegex(userTerms);
  if (userTermRegex) {
    candidates.push(...collectRegexMatches(text, userTermRegex, 'USER_TERM'));
  }

  // Filter allowlisted matches keyed by (ruleId, normalizedTerm) BEFORE overlap resolution
  // so dismissing one rule does not block another rule on an overlapping span.
  const filtered = candidates.filter(
    (c) => !isAllowlisted(c.ruleId, c.text, allowlist)
  );

  const resolved = resolveOverlaps(filtered);

  return resolved.map((c, index) => {
    const rule = DETECTION_RULES[c.ruleId];
    return {
      id: `${c.ruleId}_${c.start}_${c.end}_${index}`,
      ruleId: c.ruleId,
      category: rule.category,
      severity: rule.severity,
      text: c.text,
      start: c.start,
      end: c.end,
      explanation: rule.explanation,
      recommendedAction: rule.recommendedAction,
      placeholder: getPlaceholderForRule(c.ruleId),
    };
  });
}

export function applyFlagActionsToText(
  text: string,
  matches: DetectionMatch[],
  actions: Record<string, 'keep' | 'redact' | 'replace' | 'dismiss'>
): {
  transformedText: string;
  keptMatches: DetectionMatch[];
  redactedMatches: DetectionMatch[];
  replacedMatches: DetectionMatch[];
  dismissedMatches: DetectionMatch[];
} {
  if (matches.length === 0) {
    return {
      transformedText: text,
      keptMatches: [],
      redactedMatches: [],
      replacedMatches: [],
      dismissedMatches: [],
    };
  }

  const ordered = [...matches].sort((a, b) => a.start - b.start);
  let cursor = 0;
  let output = '';

  const keptMatches: DetectionMatch[] = [];
  const redactedMatches: DetectionMatch[] = [];
  const replacedMatches: DetectionMatch[] = [];
  const dismissedMatches: DetectionMatch[] = [];

  for (const match of ordered) {
    output += text.slice(cursor, match.start);
    const action = actions[match.id] ?? 'keep';

    if (action === 'redact') {
      output += '[REDACTED]';
      redactedMatches.push(match);
    } else if (action === 'replace') {
      output += match.placeholder;
      replacedMatches.push(match);
    } else if (action === 'dismiss') {
      output += match.text;
      dismissedMatches.push(match);
    } else {
      output += match.text;
      keptMatches.push(match);
    }

    cursor = match.end;
  }

  output += text.slice(cursor);

  return {
    transformedText: output,
    keptMatches,
    redactedMatches,
    replacedMatches,
    dismissedMatches,
  };
}
