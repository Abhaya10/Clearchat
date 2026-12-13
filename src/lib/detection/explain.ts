import type { DetectionMatch, PolicyProfile } from '../../types';

export interface ExplainedDetection {
  match: DetectionMatch;
  whyFlagged: string;
  consequenceUnderProfile: string;
  verifyNotice: string;
}

export const POLICY_ILLUSTRATIVE_DISCLAIMER =
  'Illustrative summary of a provider document; it may be out of date. Verify at source.';

export function explainDetection(
  match: DetectionMatch,
  profile: PolicyProfile
): ExplainedDetection {
  return {
    match,
    whyFlagged: match.explanation,
    consequenceUnderProfile: `${profile.consequenceHeadline} (${profile.name}: ${profile.reviewedRetention})`,
    verifyNotice: POLICY_ILLUSTRATIVE_DISCLAIMER,
  };
}
