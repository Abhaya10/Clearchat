import type {
  DataJourneyRecord,
  DetectionCategory,
  DetectionMatch,
  FlagActionType,
  PolicyProfile,
  PolicyProfileId,
} from '../../types';
import profilesData from './profiles.json';

export const POLICY_PROFILES: PolicyProfile[] = profilesData as PolicyProfile[];

export const ILLUSTRATIVE_POLICY_NOTICE =
  'Illustrative summary of a provider document; it may be out of date. Verify at source.';

export function getPolicyProfile(profileId: PolicyProfileId): PolicyProfile {
  return (
    POLICY_PROFILES.find((p) => p.id === profileId) ??
    (POLICY_PROFILES[0] as PolicyProfile)
  );
}

export function buildDataJourneyRecord(params: {
  profile: PolicyProfile;
  matches: DetectionMatch[];
  actions: Record<string, FlagActionType>;
  sentUnchanged: boolean;
}): DataJourneyRecord {
  const { profile, matches, actions, sentUnchanged } = params;

  const sharedSet = new Set<DetectionCategory>();
  const withheldSet = new Set<DetectionCategory>();

  const actionCounts = {
    keep: 0,
    redact: 0,
    replace: 0,
    dismiss: 0,
  };

  let highRiskShared = 0;

  for (const match of matches) {
    const action: FlagActionType = sentUnchanged ? 'keep' : (actions[match.id] ?? 'keep');
    actionCounts[action] += 1;

    if (action === 'redact' || action === 'replace') {
      withheldSet.add(match.category);
    } else {
      sharedSet.add(match.category);
      if (match.severity === 'High') {
        highRiskShared += 1;
      }
    }
  }

  let illustrativeSummary = profile.consequenceHeadline;
  if (matches.length === 0) {
    illustrativeSummary = `No flagged items were detected automatically (remember: no flags does not mean safe). Under ${profile.name}: ${profile.consequenceHeadline}`;
  } else if (sharedSet.size === 0) {
    illustrativeSummary = `All ${matches.length} flagged item(s) were withheld via redaction or placeholders. Under ${profile.name}, only the non-flagged surrounding text would be submitted in a real workflow.`;
  } else if (withheldSet.size > 0) {
    illustrativeSummary = `You withheld ${actionCounts.redact + actionCounts.replace} item(s) and shared ${actionCounts.keep + actionCounts.dismiss} flagged item(s). Under ${profile.name}: ${profile.consequenceHeadline}`;
  }

  return {
    profileId: profile.id,
    profileName: profile.name,
    profileStatusBadge: profile.statusBadge,
    sharedCategories: Array.from(sharedSet),
    withheldCategories: Array.from(withheldSet),
    actionsSelected: actionCounts,
    flagCounts: {
      totalDetected: matches.length,
      highRiskShared,
      redactedOrReplaced: actionCounts.redact + actionCounts.replace,
      retained: actionCounts.keep,
      dismissed: actionCounts.dismiss,
    },
    illustrativeSummary,
    sentUnchanged,
  };
}
