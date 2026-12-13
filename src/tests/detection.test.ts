import { describe, expect, it } from 'vitest';
import { DEMO_SCENARIOS } from '../data/scenarios';
import { applyFlagActionsToText, detectSensitiveInfo } from '../lib/detection/detector';
import { isValidLuhn } from '../lib/detection/luhn';

describe('Luhn validation', () => {
  it('accepts valid 16-digit synthetic test card', () => {
    expect(isValidLuhn('4111 1111 1111 1111')).toBe(true);
    expect(isValidLuhn('4111111111111111')).toBe(true);
  });

  it('rejects invalid Luhn checksums, short numbers, and all-zeros', () => {
    expect(isValidLuhn('4111 1111 1111 1112')).toBe(false);
    expect(isValidLuhn('123456789012')).toBe(false);
    expect(isValidLuhn('0000 0000 0000 0000')).toBe(false);
  });
});

describe('Sensitive information detection rules', () => {
  it('detects S1 health and contact details without auto-detecting Jordan Ellis', () => {
    const s1 = DEMO_SCENARIOS.find((s) => s.id === 'S1')!;
    const matches = detectSensitiveInfo(s1.text);
    const rules = matches.map((m) => m.ruleId);

    expect(rules).toContain('DOB');
    expect(rules).toContain('PHONE_UK');
    expect(
      matches.filter((m) => m.ruleId === 'SPECIAL_HEALTH').map((m) => m.text.toLowerCase())
    ).toEqual(['diagnosed', 'migraines', 'medication']);
    expect(matches.some((m) => m.text.includes('Jordan Ellis'))).toBe(false);
  });

  it('detects S2 professional details and intentional false positive on Patient', () => {
    const s2 = DEMO_SCENARIOS.find((s) => s.id === 'S2')!;
    const matches = detectSensitiveInfo(s2.text);
    const rules = matches.map((m) => m.ruleId);

    expect(rules).toContain('EMAIL');
    expect(rules).toContain('CREDENTIAL');
    expect(rules).toContain('CONFIDENTIAL_MARKER');
    expect(rules).toContain('PHONE_UK');
    expect(rules).toContain('SPECIAL_HEALTH');
    expect(matches.find((m) => m.ruleId === 'SPECIAL_HEALTH')?.text).toBe('Patient');
    expect(matches.some((m) => m.text.includes('Priya Nair'))).toBe(false);
    expect(matches.some((m) => m.text.includes('Project Aurora'))).toBe(false);
  });

  it('suppresses Patient Portal when Patient is allowlisted for SPECIAL_HEALTH without blocking other rules', () => {
    const allowlist = [
      {
        id: 'allow_1',
        ruleId: 'SPECIAL_HEALTH' as const,
        term: 'Patient',
        createdAt: '2026-12-13T00:00:00Z',
      },
    ];

    const matches = detectSensitiveInfo(
      'Open the Patient Portal for priya.nair@example.com about Patient.',
      {
        allowlist,
        userTerms: ['Patient'],
      }
    );

    expect(matches.some((m) => m.ruleId === 'SPECIAL_HEALTH')).toBe(false);
    expect(matches.some((m) => m.ruleId === 'EMAIL')).toBe(true);
    // Unrelated USER_TERM rule is not suppressed by SPECIAL_HEALTH allowlist
    expect(matches.some((m) => m.ruleId === 'USER_TERM' && m.text === 'Patient')).toBe(true);
  });

  it('detects S3 card, sort code & account, and NI number', () => {
    const s3 = DEMO_SCENARIOS.find((s) => s.id === 'S3')!;
    const matches = detectSensitiveInfo(s3.text);
    const rules = matches.map((m) => m.ruleId);

    expect(rules).toContain('CARD');
    expect(rules).toContain('SORT_CODE_ACCOUNT');
    expect(rules).toContain('NI_NUMBER');
  });

  it('detects international phones (+977, +91, +1), UK postcodes, and SPECIAL_OTHER', () => {
    const sample =
      'Call +977 9841000001, +91 98765 43210, +1 (415) 555-0192 at postcode W5 5RF. Trade union member.';
    const matches = detectSensitiveInfo(sample);
    const rules = matches.map((m) => m.ruleId);

    expect(rules.filter((r) => r === 'PHONE_INTL')).toHaveLength(3);
    expect(rules).toContain('POSTCODE_UK');
    expect(rules).toContain('SPECIAL_OTHER');
  });

  it('resolves overlapping rules in favour of higher severity and avoids overlapping ranges', () => {
    const text = 'My password=migraines_secret_123 and email test@example.com';
    const matches = detectSensitiveInfo(text);
    for (let i = 1; i < matches.length; i += 1) {
      expect(matches[i]!.start).toBeGreaterThanOrEqual(matches[i - 1]!.end);
    }
    expect(matches.some((m) => m.ruleId === 'CREDENTIAL')).toBe(true);
  });

  it('applies keep, redact, and placeholder replacement cleanly', () => {
    const text = 'Email test@example.com and card 4111 1111 1111 1111.';
    const matches = detectSensitiveInfo(text);
    const emailMatch = matches.find((m) => m.ruleId === 'EMAIL')!;
    const cardMatch = matches.find((m) => m.ruleId === 'CARD')!;

    const result = applyFlagActionsToText(text, matches, {
      [emailMatch.id]: 'replace',
      [cardMatch.id]: 'redact',
    });

    expect(result.transformedText).toBe('Email [EMAIL] and card [REDACTED].');
  });
});
