import { create } from 'zustand';
import { generateSimulatedReply } from '../lib/assistant/simulated';
import { applyFlagActionsToText } from '../lib/detection/detector';
import { createResearcherEvent } from '../lib/events';
import { buildDataJourneyRecord, getPolicyProfile } from '../lib/policy/engine';
import { clearAll, ensureSchemaVersion, readStorage, STORAGE_KEYS, writeStorage } from '../lib/storage';
import type {
  AllowlistEntry,
  AppCondition,
  ChatMessage,
  DemoControls,
  DetectionMatch,
  FlagActionType,
  LearningLogEntry,
  PermittedEventType,
  PolicyProfileId,
  PrivacyStats,
  ResearcherEvent,
  RuleId,
  TaskId,
  TaskTimerRecord,
  ToastMessage,
} from '../types';

interface ResearcherConfigStorage {
  participantId: string;
  condition: AppCondition;
  researcherModeUnlocked: boolean;
}

const DEFAULT_CONTROLS: DemoControls = {
  trainingOptOutDemo: true,
  autoDeleteDemo: '30d',
};

const DEFAULT_STATS: PrivacyStats = {
  totalMessagesSent: 0,
  totalFlagsDetected: 0,
  flagsByCategory: {},
  redactedCount: 0,
  replacedCount: 0,
  retainedCount: 0,
  dismissedCount: 0,
  userOverridesCount: 0,
};

const DEFAULT_RESEARCHER_CONFIG: ResearcherConfigStorage = {
  participantId: 'P01',
  condition: 'clearchat',
  researcherModeUnlocked: false,
};

const DEFAULT_TASK_TIMERS: Record<TaskId, TaskTimerRecord> = {
  T1: { taskId: 'T1', startedAt: null, stoppedAt: null, durationMs: null },
  T2: { taskId: 'T2', startedAt: null, stoppedAt: null, durationMs: null },
  T3: { taskId: 'T3', startedAt: null, stoppedAt: null, durationMs: null },
  T4: { taskId: 'T4', startedAt: null, stoppedAt: null, durationMs: null },
  T5: { taskId: 'T5', startedAt: null, stoppedAt: null, durationMs: null },
  T6: { taskId: 'T6', startedAt: null, stoppedAt: null, durationMs: null },
};

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function loadInitialState() {
  ensureSchemaVersion();
  const researcherConfig = readStorage<ResearcherConfigStorage>(
    STORAGE_KEYS.researcherConfig,
    DEFAULT_RESEARCHER_CONFIG
  );

  return {
    activeProfileId: readStorage<PolicyProfileId>(STORAGE_KEYS.activeProfileId, 'gemini-consumer'),
    userTerms: readStorage<string[]>(STORAGE_KEYS.userTerms, []),
    allowlist: readStorage<AllowlistEntry[]>(STORAGE_KEYS.allowlist, []),
    learningLog: readStorage<LearningLogEntry[]>(STORAGE_KEYS.learningLog, []),
    controls: readStorage<DemoControls>(STORAGE_KEYS.controls, DEFAULT_CONTROLS),
    messages: readStorage<ChatMessage[]>(STORAGE_KEYS.messages, []),
    stats: readStorage<PrivacyStats>(STORAGE_KEYS.stats, DEFAULT_STATS),
    participantId: researcherConfig.participantId,
    condition: researcherConfig.condition,
    researcherModeUnlocked: researcherConfig.researcherModeUnlocked,
    taskTimers: readStorage<Record<TaskId, TaskTimerRecord>>(
      STORAGE_KEYS.taskTimers,
      DEFAULT_TASK_TIMERS
    ),
    researcherEvents: readStorage<ResearcherEvent[]>(STORAGE_KEYS.researcherEvents, []),
  };
}

export interface ClearChatStore {
  activeProfileId: PolicyProfileId;
  userTerms: string[];
  allowlist: AllowlistEntry[];
  learningLog: LearningLogEntry[];
  controls: DemoControls;
  messages: ChatMessage[];
  stats: PrivacyStats;
  participantId: string;
  condition: AppCondition;
  researcherModeUnlocked: boolean;
  activeTaskId: TaskId | null;
  taskTimers: Record<TaskId, TaskTimerRecord>;
  researcherEvents: ResearcherEvent[];
  composerDraft: string;
  toasts: ToastMessage[];

  setComposerDraft: (draft: string) => void;
  pushToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  setActiveProfile: (profileId: PolicyProfileId) => void;
  updateControls: (partial: Partial<DemoControls>) => void;
  resetSettings: () => void;

  addUserTerm: (term: string, source?: 'composer' | 'controls' | 'fairness') => boolean;
  removeUserTerm: (term: string) => void;
  dismissFlagAsWrong: (ruleId: RuleId, term: string) => void;
  removeAllowlistEntry: (entryId: string) => void;
  undoLearningEntry: (entryId: string) => void;

  sendReviewedMessage: (params: {
    originalText: string;
    matches: DetectionMatch[];
    actions: Record<string, FlagActionType>;
    sentUnchanged: boolean;
  }) => void;
  sendBaselineMessage: (originalText: string) => void;
  clearChatMessages: () => void;

  setParticipantId: (participantId: string) => void;
  setCondition: (condition: AppCondition) => void;
  setResearcherModeUnlocked: (unlocked: boolean) => void;
  startTask: (taskId: TaskId) => void;
  stopTask: (taskId: TaskId) => void;
  resetTaskTimers: () => void;
  logEvent: (
    eventType: PermittedEventType,
    metadata?: Record<string, string | number | boolean>
  ) => void;
  clearResearcherEvents: () => void;

  exportLocalDataJson: () => string;
  deleteAllLocalData: () => void;
}

const initial = loadInitialState();

export const useClearChatStore = create<ClearChatStore>((set, get) => ({
  ...initial,
  activeTaskId: null,
  composerDraft: '',
  toasts: [],

  setComposerDraft: (draft) => set({ composerDraft: draft }),

  pushToast: (message, tone = 'info') => {
    const id = makeId('toast');
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { id, message, tone }],
    }));
  },

  dismissToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  setActiveProfile: (profileId) => {
    writeStorage(STORAGE_KEYS.activeProfileId, profileId);
    set({ activeProfileId: profileId });
    get().logEvent('setting_changed', { setting: 'activeProfileId', value: profileId });
  },

  updateControls: (partial) => {
    const updated = { ...get().controls, ...partial };
    writeStorage(STORAGE_KEYS.controls, updated);
    set({ controls: updated });
    get().logEvent('setting_changed', {
      setting: 'demoControls',
      trainingOptOutDemo: updated.trainingOptOutDemo,
      autoDeleteDemo: updated.autoDeleteDemo,
    });
  },

  resetSettings: () => {
    writeStorage(STORAGE_KEYS.activeProfileId, 'gemini-consumer');
    writeStorage(STORAGE_KEYS.controls, DEFAULT_CONTROLS);
    writeStorage(STORAGE_KEYS.userTerms, []);
    writeStorage(STORAGE_KEYS.allowlist, []);
    writeStorage(STORAGE_KEYS.learningLog, []);
    set({
      activeProfileId: 'gemini-consumer',
      controls: DEFAULT_CONTROLS,
      userTerms: [],
      allowlist: [],
      learningLog: [],
    });
    get().logEvent('setting_changed', { setting: 'resetSettings' });
    get().pushToast('ClearChat demonstration settings, custom terms, and allowlist reset.', 'info');
  },

  addUserTerm: (rawTerm, source = 'composer') => {
    const cleaned = rawTerm.trim();
    if (!cleaned) return false;
    const normalized = cleaned.toLowerCase();
    const current = get().userTerms;
    if (current.some((t) => t.toLowerCase() === normalized)) {
      get().pushToast(`"${cleaned}" is already in your custom sensitive terms.`, 'info');
      return false;
    }

    const updatedTerms = [...current, cleaned];
    const logEntry: LearningLogEntry = {
      id: makeId('log'),
      action: 'added_user_term',
      summary: `Added custom sensitive term (${source})`,
      affectedRuleOrTerm: `USER_TERM: "${cleaned}"`,
      timestamp: new Date().toISOString(),
      undoPayload: {
        type: 'user_term',
        term: cleaned,
      },
      undone: false,
    };
    const updatedLog = [logEntry, ...get().learningLog];

    writeStorage(STORAGE_KEYS.userTerms, updatedTerms);
    writeStorage(STORAGE_KEYS.learningLog, updatedLog);
    set({ userTerms: updatedTerms, learningLog: updatedLog });
    get().logEvent('feedback_missed', { source, termLength: cleaned.length });
    get().pushToast(
      `Added "${cleaned}" to USER_TERM detection. Applies to your next message immediately.`,
      'success'
    );
    return true;
  },

  removeUserTerm: (term) => {
    const normalized = term.trim().toLowerCase();
    const updatedTerms = get().userTerms.filter((t) => t.toLowerCase() !== normalized);
    const logEntry: LearningLogEntry = {
      id: makeId('log'),
      action: 'removed_user_term',
      summary: 'Removed custom sensitive term',
      affectedRuleOrTerm: `USER_TERM: "${term}"`,
      timestamp: new Date().toISOString(),
      undoPayload: {
        type: 'user_term',
        term,
      },
      undone: false,
    };
    const updatedLog = [logEntry, ...get().learningLog];

    writeStorage(STORAGE_KEYS.userTerms, updatedTerms);
    writeStorage(STORAGE_KEYS.learningLog, updatedLog);
    set({ userTerms: updatedTerms, learningLog: updatedLog });
    get().pushToast(`Removed "${term}" from custom sensitive terms.`, 'info');
  },

  dismissFlagAsWrong: (ruleId, rawTerm) => {
    const cleaned = rawTerm.trim();
    if (!cleaned) return;
    const normalized = cleaned.toLowerCase();
    const existing = get().allowlist;
    const alreadyExists = existing.some(
      (entry) => entry.ruleId === ruleId && entry.term.toLowerCase() === normalized
    );
    if (alreadyExists) {
      get().pushToast(`"${cleaned}" is already allowlisted for ${ruleId}.`, 'info');
      return;
    }

    const newEntry: AllowlistEntry = {
      id: makeId('allow'),
      ruleId,
      term: cleaned,
      createdAt: new Date().toISOString(),
    };
    const updatedAllowlist = [...existing, newEntry];
    const logEntry: LearningLogEntry = {
      id: makeId('log'),
      action: 'added_allowlist',
      summary: 'Dismissed incorrect detection (allowlisted rule + term)',
      affectedRuleOrTerm: `${ruleId}: "${cleaned}"`,
      timestamp: new Date().toISOString(),
      undoPayload: {
        type: 'allowlist',
        term: cleaned,
        ruleId,
        entryId: newEntry.id,
      },
      undone: false,
    };
    const updatedLog = [logEntry, ...get().learningLog];

    writeStorage(STORAGE_KEYS.allowlist, updatedAllowlist);
    writeStorage(STORAGE_KEYS.learningLog, updatedLog);
    set({ allowlist: updatedAllowlist, learningLog: updatedLog });
    get().logEvent('feedback_wrong_flag', { ruleId });
    get().pushToast(
      `Dismissed "${cleaned}" for ${ruleId}. Future messages will not flag this combination.`,
      'success'
    );
  },

  removeAllowlistEntry: (entryId) => {
    const target = get().allowlist.find((e) => e.id === entryId);
    if (!target) return;

    const updatedAllowlist = get().allowlist.filter((e) => e.id !== entryId);
    const logEntry: LearningLogEntry = {
      id: makeId('log'),
      action: 'removed_allowlist',
      summary: 'Removed allowlist suppression entry',
      affectedRuleOrTerm: `${target.ruleId}: "${target.term}"`,
      timestamp: new Date().toISOString(),
      undoPayload: {
        type: 'allowlist',
        term: target.term,
        ruleId: target.ruleId,
        entryId: target.id,
      },
      undone: false,
    };
    const updatedLog = [logEntry, ...get().learningLog];

    writeStorage(STORAGE_KEYS.allowlist, updatedAllowlist);
    writeStorage(STORAGE_KEYS.learningLog, updatedLog);
    set({ allowlist: updatedAllowlist, learningLog: updatedLog });
    get().pushToast(`Re-enabled ${target.ruleId} detection for "${target.term}".`, 'info');
  },

  undoLearningEntry: (entryId) => {
    const target = get().learningLog.find((item) => item.id === entryId);
    if (!target || target.undone) return;

    let updatedTerms = [...get().userTerms];
    let updatedAllowlist = [...get().allowlist];

    if (target.action === 'added_user_term') {
      const norm = target.undoPayload.term.toLowerCase();
      updatedTerms = updatedTerms.filter((t) => t.toLowerCase() !== norm);
    } else if (target.action === 'removed_user_term') {
      const norm = target.undoPayload.term.toLowerCase();
      if (!updatedTerms.some((t) => t.toLowerCase() === norm)) {
        updatedTerms.push(target.undoPayload.term);
      }
    } else if (target.action === 'added_allowlist') {
      updatedAllowlist = updatedAllowlist.filter((e) => e.id !== target.undoPayload.entryId);
    } else if (target.action === 'removed_allowlist' && target.undoPayload.ruleId) {
      const ruleId = target.undoPayload.ruleId;
      const norm = target.undoPayload.term.toLowerCase();
      if (
        !updatedAllowlist.some((e) => e.ruleId === ruleId && e.term.toLowerCase() === norm)
      ) {
        updatedAllowlist.push({
          id: target.undoPayload.entryId ?? makeId('allow'),
          ruleId,
          term: target.undoPayload.term,
          createdAt: new Date().toISOString(),
        });
      }
    }

    const updatedLog = get().learningLog.map((item) =>
      item.id === entryId ? { ...item, undone: true } : item
    );

    writeStorage(STORAGE_KEYS.userTerms, updatedTerms);
    writeStorage(STORAGE_KEYS.allowlist, updatedAllowlist);
    writeStorage(STORAGE_KEYS.learningLog, updatedLog);
    set({
      userTerms: updatedTerms,
      allowlist: updatedAllowlist,
      learningLog: updatedLog,
    });
    get().pushToast(`Undid change: ${target.affectedRuleOrTerm}.`, 'info');
  },

  sendReviewedMessage: ({ originalText, matches, actions, sentUnchanged }) => {
    const effectiveActions: Record<string, FlagActionType> = {};
    for (const match of matches) {
      effectiveActions[match.id] = sentUnchanged ? 'keep' : (actions[match.id] ?? 'keep');
    }

    const applied = applyFlagActionsToText(originalText, matches, effectiveActions);
    const profile = getPolicyProfile(get().activeProfileId);
    const journey = buildDataJourneyRecord({
      profile,
      matches,
      actions: effectiveActions,
      sentUnchanged,
    });

    const userMsg: ChatMessage = {
      id: makeId('msg_u'),
      role: 'user',
      content: applied.transformedText,
      timestamp: new Date().toISOString(),
      isBaseline: false,
      dataJourney: journey,
    };

    const assistantMsg: ChatMessage = {
      id: makeId('msg_a'),
      role: 'assistant',
      content: generateSimulatedReply(applied.transformedText),
      timestamp: new Date().toISOString(),
      isBaseline: false,
    };

    const prevStats = get().stats;
    const nextFlagsByCategory = { ...prevStats.flagsByCategory };
    for (const m of matches) {
      nextFlagsByCategory[m.category] = (nextFlagsByCategory[m.category] ?? 0) + 1;
    }

    const keptHighRisk = applied.keptMatches.filter((m) => m.severity === 'High').length;
    const overridesInMessage = sentUnchanged
      ? matches.filter((m) => m.severity === 'High').length
      : keptHighRisk;

    const nextStats: PrivacyStats = {
      totalMessagesSent: prevStats.totalMessagesSent + 1,
      totalFlagsDetected: prevStats.totalFlagsDetected + matches.length,
      flagsByCategory: nextFlagsByCategory,
      redactedCount: prevStats.redactedCount + applied.redactedMatches.length,
      replacedCount: prevStats.replacedCount + applied.replacedMatches.length,
      retainedCount: prevStats.retainedCount + applied.keptMatches.length,
      dismissedCount: prevStats.dismissedCount + applied.dismissedMatches.length,
      userOverridesCount: prevStats.userOverridesCount + overridesInMessage,
    };

    const updatedMessages = [...get().messages, userMsg, assistantMsg];
    writeStorage(STORAGE_KEYS.messages, updatedMessages);
    writeStorage(STORAGE_KEYS.stats, nextStats);
    set({ messages: updatedMessages, stats: nextStats, composerDraft: '' });

    const categorySummary = Array.from(new Set(matches.map((m) => m.category))).join('|') || 'none';
    get().logEvent('message_sent', {
      flagCount: matches.length,
      categories: categorySummary,
      redactedCount: applied.redactedMatches.length,
      replacedCount: applied.replacedMatches.length,
      retainedCount: applied.keptMatches.length,
      dismissedCount: applied.dismissedMatches.length,
      sentUnchanged,
      profileId: profile.id,
    });
  },

  sendBaselineMessage: (originalText) => {
    const userMsg: ChatMessage = {
      id: makeId('msg_u'),
      role: 'user',
      content: originalText,
      timestamp: new Date().toISOString(),
      isBaseline: true,
    };

    const assistantMsg: ChatMessage = {
      id: makeId('msg_a'),
      role: 'assistant',
      content: generateSimulatedReply(originalText),
      timestamp: new Date().toISOString(),
      isBaseline: true,
    };

    const prevStats = get().stats;
    const nextStats: PrivacyStats = {
      ...prevStats,
      totalMessagesSent: prevStats.totalMessagesSent + 1,
    };

    const updatedMessages = [...get().messages, userMsg, assistantMsg];
    writeStorage(STORAGE_KEYS.messages, updatedMessages);
    writeStorage(STORAGE_KEYS.stats, nextStats);
    set({ messages: updatedMessages, stats: nextStats, composerDraft: '' });

    get().logEvent('message_sent', {
      flagCount: 0,
      categories: 'baseline_unflagged',
      sentUnchanged: true,
    });
  },

  clearChatMessages: () => {
    writeStorage(STORAGE_KEYS.messages, []);
    set({ messages: [] });
    get().pushToast('Cleared current chat transcript from browser storage.', 'info');
  },

  setParticipantId: (participantId) => {
    const nextConfig: ResearcherConfigStorage = {
      participantId,
      condition: get().condition,
      researcherModeUnlocked: get().researcherModeUnlocked,
    };
    writeStorage(STORAGE_KEYS.researcherConfig, nextConfig);
    set({ participantId });
  },

  setCondition: (condition) => {
    const nextConfig: ResearcherConfigStorage = {
      participantId: get().participantId,
      condition,
      researcherModeUnlocked: get().researcherModeUnlocked,
    };
    writeStorage(STORAGE_KEYS.researcherConfig, nextConfig);
    set({ condition });
    get().logEvent('setting_changed', { setting: 'condition', value: condition });
  },

  setResearcherModeUnlocked: (unlocked) => {
    const nextConfig: ResearcherConfigStorage = {
      participantId: get().participantId,
      condition: get().condition,
      researcherModeUnlocked: unlocked,
    };
    writeStorage(STORAGE_KEYS.researcherConfig, nextConfig);
    set({ researcherModeUnlocked: unlocked });
  },

  startTask: (taskId) => {
    const now = new Date().toISOString();
    const updatedTimers: Record<TaskId, TaskTimerRecord> = {
      ...get().taskTimers,
      [taskId]: {
        taskId,
        startedAt: now,
        stoppedAt: null,
        durationMs: null,
      },
    };
    writeStorage(STORAGE_KEYS.taskTimers, updatedTimers);
    set({ activeTaskId: taskId, taskTimers: updatedTimers });
    get().logEvent('task_start', { taskId });
  },

  stopTask: (taskId) => {
    const current = get().taskTimers[taskId];
    const now = new Date().toISOString();
    const durationMs = current.startedAt
      ? Math.max(0, Date.parse(now) - Date.parse(current.startedAt))
      : 0;

    const updatedTimers: Record<TaskId, TaskTimerRecord> = {
      ...get().taskTimers,
      [taskId]: {
        taskId,
        startedAt: current.startedAt,
        stoppedAt: now,
        durationMs,
      },
    };
    writeStorage(STORAGE_KEYS.taskTimers, updatedTimers);
    set((state) => ({
      activeTaskId: state.activeTaskId === taskId ? null : state.activeTaskId,
      taskTimers: updatedTimers,
    }));
    get().logEvent('task_end', { taskId, durationMs });
  },

  resetTaskTimers: () => {
    writeStorage(STORAGE_KEYS.taskTimers, DEFAULT_TASK_TIMERS);
    set({ activeTaskId: null, taskTimers: DEFAULT_TASK_TIMERS });
  },

  logEvent: (eventType, metadata = {}) => {
    const event = createResearcherEvent({
      participantId: get().participantId,
      condition: get().condition,
      taskId: get().activeTaskId,
      eventType,
      metadata,
    });
    const updated = [...get().researcherEvents, event];
    writeStorage(STORAGE_KEYS.researcherEvents, updated);
    set({ researcherEvents: updated });
  },

  clearResearcherEvents: () => {
    writeStorage(STORAGE_KEYS.researcherEvents, []);
    set({ researcherEvents: [] });
    get().pushToast('Cleared researcher event log.', 'info');
  },

  exportLocalDataJson: () => {
    const state = get();
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        warning:
          'Exported from browser localStorage (unencrypted). Handle according to your privacy and research guidelines.',
        activeProfileId: state.activeProfileId,
        controls: state.controls,
        userTerms: state.userTerms,
        allowlist: state.allowlist,
        learningLog: state.learningLog,
        stats: state.stats,
        messages: state.messages,
        researcherEvents: state.researcherEvents,
      },
      null,
      2
    );
  },

  deleteAllLocalData: () => {
    clearAll();
    set({
      activeProfileId: 'gemini-consumer',
      userTerms: [],
      allowlist: [],
      learningLog: [],
      controls: DEFAULT_CONTROLS,
      messages: [],
      stats: DEFAULT_STATS,
      participantId: DEFAULT_RESEARCHER_CONFIG.participantId,
      condition: 'clearchat',
      researcherModeUnlocked: false,
      activeTaskId: null,
      taskTimers: DEFAULT_TASK_TIMERS,
      researcherEvents: [],
      composerDraft: '',
    });
    get().pushToast('All local ClearChat browser data has been deleted.', 'success');
  },
}));
