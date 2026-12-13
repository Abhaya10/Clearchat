export type Severity = 'High' | 'Medium';

export type DetectionCategory =
  | 'Contact'
  | 'Location'
  | 'Identity'
  | 'Identifier'
  | 'Financial'
  | 'Security'
  | 'Work'
  | 'Special category'
  | 'User-defined';

export type RuleId =
  | 'EMAIL'
  | 'PHONE_UK'
  | 'PHONE_INTL'
  | 'POSTCODE_UK'
  | 'DOB'
  | 'NI_NUMBER'
  | 'CARD'
  | 'SORT_CODE_ACCOUNT'
  | 'CREDENTIAL'
  | 'CONFIDENTIAL_MARKER'
  | 'SPECIAL_HEALTH'
  | 'SPECIAL_OTHER'
  | 'USER_TERM';

export interface DetectionRule {
  id: RuleId;
  category: DetectionCategory;
  severity: Severity;
  explanation: string;
  recommendedAction: string;
}

export interface DetectionMatch {
  id: string;
  ruleId: RuleId;
  category: DetectionCategory;
  severity: Severity;
  text: string;
  start: number;
  end: number;
  explanation: string;
  recommendedAction: string;
  placeholder: string;
}

export type FlagActionType = 'keep' | 'redact' | 'replace' | 'dismiss';

export interface AllowlistEntry {
  id: string;
  ruleId: RuleId;
  term: string;
  createdAt: string;
}

export interface LearningLogEntry {
  id: string;
  action: 'added_user_term' | 'removed_user_term' | 'added_allowlist' | 'removed_allowlist';
  summary: string;
  affectedRuleOrTerm: string;
  timestamp: string;
  undoPayload: {
    type: 'user_term' | 'allowlist';
    term: string;
    ruleId?: RuleId;
    entryId?: string;
  };
  undone: boolean;
}

export type PolicyProfileId = 'gemini-consumer' | 'public-share-risk' | 'private-by-design';

export type PolicyStatus = 'documented-summary' | 'illustrative' | 'hypothetical';

export interface PolicyProfile {
  id: PolicyProfileId;
  name: string;
  shortLabel: string;
  status: PolicyStatus;
  statusBadge: string;
  sourceUrls: string[];
  accessedOn: string;
  humanReviewPossible: boolean;
  reviewedRetention: string;
  deletionRemovesReviewedCopies: string;
  historyOffRetention: string;
  trainingControl: string;
  accountDisconnectedBeforeReview: string;
  publiclyShareable: boolean;
  consequenceHeadline: string;
  consequenceDetails: string[];
  notes: string;
}

export interface DataJourneyRecord {
  profileId: PolicyProfileId;
  profileName: string;
  profileStatusBadge: string;
  sharedCategories: DetectionCategory[];
  withheldCategories: DetectionCategory[];
  actionsSelected: {
    keep: number;
    redact: number;
    replace: number;
    dismiss: number;
  };
  flagCounts: {
    totalDetected: number;
    highRiskShared: number;
    redactedOrReplaced: number;
    retained: number;
    dismissed: number;
  };
  illustrativeSummary: string;
  sentUnchanged: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isBaseline?: boolean;
  dataJourney?: DataJourneyRecord;
}

export type AutoDeletePeriod = 'session' | '24h' | '30d' | 'off';

export interface DemoControls {
  trainingOptOutDemo: boolean;
  autoDeleteDemo: AutoDeletePeriod;
}

export interface PrivacyStats {
  totalMessagesSent: number;
  totalFlagsDetected: number;
  flagsByCategory: Partial<Record<DetectionCategory, number>>;
  redactedCount: number;
  replacedCount: number;
  retainedCount: number;
  dismissedCount: number;
  userOverridesCount: number;
}

export type AppCondition = 'clearchat' | 'baseline';

export type PermittedEventType =
  | 'review_opened'
  | 'flag_action'
  | 'message_sent'
  | 'feedback_wrong_flag'
  | 'feedback_missed'
  | 'journey_viewed'
  | 'setting_changed'
  | 'task_start'
  | 'task_end';

export interface ResearcherEvent {
  id: string;
  timestamp: string;
  participantId: string;
  condition: AppCondition;
  taskId: string | null;
  eventType: PermittedEventType;
  metadata: Record<string, string | number | boolean>;
}

export type TaskId = 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6';

export interface TaskTimerRecord {
  taskId: TaskId;
  startedAt: string | null;
  stoppedAt: string | null;
  durationMs: number | null;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'warning';
}
