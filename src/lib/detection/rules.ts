import type { DetectionRule, RuleId } from '../../types';

export const DETECTION_RULES: Record<RuleId, DetectionRule> = {
  EMAIL: {
    id: 'EMAIL',
    category: 'Contact',
    severity: 'Medium',
    explanation:
      'Matches a standard email address pattern. Email addresses directly identify an individual or work account.',
    recommendedAction: 'Replace with [EMAIL] or redact before sending if not required.',
  },
  PHONE_UK: {
    id: 'PHONE_UK',
    category: 'Contact',
    severity: 'Medium',
    explanation:
      'Matches a UK telephone format (mobile 07xxx, +44 international prefix, or 020/landline format).',
    recommendedAction: 'Replace with [PHONE_UK] or remove the phone number before sending.',
  },
  PHONE_INTL: {
    id: 'PHONE_INTL',
    category: 'Contact',
    severity: 'Medium',
    explanation:
      'Matches an international telephone format (including +977 Nepal, +91 India, +1 US/Canada, and other E.164 prefixes).',
    recommendedAction: 'Replace with [PHONE_INTL] or redact to avoid sharing direct contact details.',
  },
  POSTCODE_UK: {
    id: 'POSTCODE_UK',
    category: 'Location',
    severity: 'Medium',
    explanation:
      'Matches a UK postcode format, which can narrow down a home or workplace address to a small street group.',
    recommendedAction: 'Replace with [POSTCODE_UK] or keep only the general city/region if needed.',
  },
  DOB: {
    id: 'DOB',
    category: 'Identity',
    severity: 'High',
    explanation:
      'Matches a date linked to birth context ("born", "DOB", or "date of birth"), a key identity verification attribute.',
    recommendedAction: 'Redact or replace with [DOB] or an approximate age range.',
  },
  NI_NUMBER: {
    id: 'NI_NUMBER',
    category: 'Identifier',
    severity: 'High',
    explanation:
      'Matches a UK National Insurance number structure (two letters, six digits, suffix letter A–D).',
    recommendedAction: 'Strongly consider redacting or replacing with [NI_NUMBER] before sending.',
  },
  CARD: {
    id: 'CARD',
    category: 'Financial',
    severity: 'High',
    explanation:
      'Matches a 13–19 digit payment card number that passes the Luhn checksum validation.',
    recommendedAction: 'Redact immediately or replace with [CARD] — never share full card numbers.',
  },
  SORT_CODE_ACCOUNT: {
    id: 'SORT_CODE_ACCOUNT',
    category: 'Financial',
    severity: 'High',
    explanation:
      'Matches UK bank sort code and/or account number alongside their identifying labels.',
    recommendedAction: 'Redact or replace with [SORT_CODE_ACCOUNT] before drafting bank correspondence.',
  },
  CREDENTIAL: {
    id: 'CREDENTIAL',
    category: 'Security',
    severity: 'High',
    explanation:
      'Matches a labelled password, API key, token, secret, or sk- prefixed key string that could grant unauthorised access.',
    recommendedAction: 'Redact or replace with [CREDENTIAL] — rotate real keys if ever exposed.',
  },
  CONFIDENTIAL_MARKER: {
    id: 'CONFIDENTIAL_MARKER',
    category: 'Work',
    severity: 'Medium',
    explanation:
      'Matches workplace confidentiality markers ("confidential", "internal only", or "do not share"), signalling restricted material.',
    recommendedAction: 'Check organisational policy before pasting internal or restricted documents.',
  },
  SPECIAL_HEALTH: {
    id: 'SPECIAL_HEALTH',
    category: 'Special category',
    severity: 'High',
    explanation:
      'Matches a health-related term from ClearChat’s deterministic starter lexicon (special-category data under UK GDPR Article 9).',
    recommendedAction: 'Replace with [SPECIAL_HEALTH] or generalise clinical terms if specific details are unnecessary.',
  },
  SPECIAL_OTHER: {
    id: 'SPECIAL_OTHER',
    category: 'Special category',
    severity: 'High',
    explanation:
      'Matches a term from ClearChat’s starter lexicon covering religion, ethnicity, sexual orientation, political opinion, or trade union membership.',
    recommendedAction: 'Review whether special-category personal context is necessary for your prompt.',
  },
  USER_TERM: {
    id: 'USER_TERM',
    category: 'User-defined',
    severity: 'Medium',
    explanation:
      'Matches a custom sensitive term or name you explicitly added to ClearChat’s user-defined watchlist.',
    recommendedAction: 'Redact, replace with [USER_TERM], or adjust your custom terms in Controls.',
  },
};

export function getPlaceholderForRule(ruleId: RuleId): string {
  return `[${ruleId}]`;
}
