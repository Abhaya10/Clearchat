import React, { useMemo, useRef, useState } from 'react';
import { DEMO_SCENARIOS } from '../data/scenarios';
import { detectSensitiveInfo } from '../lib/detection/detector';
import { useClearChatStore } from '../state/store';
import type { DetectionMatch, FlagActionType } from '../types';
import { HighlightedText } from './HighlightedText';
import { HighRiskIcon, MediumRiskIcon } from './Icons';
import { ReviewPanel } from './ReviewPanel';

export const Composer: React.FC = () => {
  const composerDraft = useClearChatStore((s) => s.composerDraft);
  const setComposerDraft = useClearChatStore((s) => s.setComposerDraft);
  const userTerms = useClearChatStore((s) => s.userTerms);
  const allowlist = useClearChatStore((s) => s.allowlist);
  const condition = useClearChatStore((s) => s.condition);
  const addUserTerm = useClearChatStore((s) => s.addUserTerm);
  const dismissFlagAsWrong = useClearChatStore((s) => s.dismissFlagAsWrong);
  const sendReviewedMessage = useClearChatStore((s) => s.sendReviewedMessage);
  const sendBaselineMessage = useClearChatStore((s) => s.sendBaselineMessage);
  const logEvent = useClearChatStore((s) => s.logEvent);

  const [reviewOpen, setReviewOpen] = useState(false);
  const [actions, setActions] = useState<Record<string, FlagActionType>>({});
  const [missedOpen, setMissedOpen] = useState(false);
  const [missedPhrase, setMissedPhrase] = useState('');
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isBaseline = condition === 'baseline';

  const matches = useMemo(() => {
    if (isBaseline) return [];
    return detectSensitiveInfo(composerDraft, { userTerms, allowlist });
  }, [composerDraft, userTerms, allowlist, isBaseline]);

  const highCount = matches.filter((m) => m.severity === 'High').length;
  const mediumCount = matches.filter((m) => m.severity === 'Medium').length;

  const handleOpenReviewOrSend = () => {
    const trimmed = composerDraft.trim();
    if (!trimmed) return;

    if (isBaseline) {
      sendBaselineMessage(composerDraft);
      return;
    }

    if (matches.length === 0) {
      sendReviewedMessage({
        originalText: composerDraft,
        matches: [],
        actions: {},
        sentUnchanged: false,
      });
      return;
    }

    const defaultActions: Record<string, FlagActionType> = {};
    for (const m of matches) {
      defaultActions[m.id] = actions[m.id] ?? 'keep';
    }
    setActions(defaultActions);
    setReviewOpen(true);
    logEvent('review_opened', { flagCount: matches.length, highRiskCount: highCount });
  };

  const handleSelectAction = (matchId: string, action: FlagActionType) => {
    setActions((prev) => ({ ...prev, [matchId]: action }));
    logEvent('flag_action', { action });
  };

  const handleRedactAllHighRisk = () => {
    setActions((prev) => {
      const next = { ...prev };
      for (const m of matches) {
        if (m.severity === 'High') {
          next[m.id] = 'redact';
        }
      }
      return next;
    });
    logEvent('flag_action', { action: 'redact_all_high_risk' });
  };

  const handleDismissWrongFlag = (match: DetectionMatch) => {
    setActions((prev) => ({ ...prev, [match.id]: 'dismiss' }));
    dismissFlagAsWrong(match.ruleId, match.text);
    logEvent('flag_action', { action: 'dismiss' });
  };

  const handleSendFromReview = (sentUnchanged: boolean) => {
    sendReviewedMessage({
      originalText: composerDraft,
      matches,
      actions,
      sentUnchanged,
    });
    setReviewOpen(false);
    setActions({});
  };

  const handleOpenMissedModal = () => {
    const textarea = textareaRef.current;
    let selected = '';
    if (textarea && textarea.selectionStart !== textarea.selectionEnd) {
      selected = composerDraft.slice(textarea.selectionStart, textarea.selectionEnd).trim();
    }
    setMissedPhrase(selected);
    setMissedOpen(true);
  };

  const handleSubmitMissedTerm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = missedPhrase.trim();
    if (!cleaned) return;
    addUserTerm(cleaned, 'composer');
    setMissedPhrase('');
    setMissedOpen(false);
  };

  const handleLoadScenario = (text: string) => {
    setComposerDraft(text);
    setActions({});
    setDemoMenuOpen(false);
    textareaRef.current?.focus();
  };

  return (
    <section
      aria-labelledby="composer-heading"
      className="rounded-card border border-sand-border bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="composer-heading" className="text-base font-bold text-slate-900">
            Message Composer
          </h2>
          {!isBaseline && (
            <p className="text-xs text-slate-600">
              Deterministic rule-based scanning runs locally as you type. Names are not
              automatically detected.
            </p>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setDemoMenuOpen((o) => !o)}
            aria-expanded={demoMenuOpen}
            className="rounded-lg border border-sand-border bg-sand-bg px-3 py-1.5 text-xs font-semibold text-teal-primary hover:bg-sand-muted"
          >
            Demo Scenarios (S1–S3)
          </button>

          {demoMenuOpen && (
            <div
              role="menu"
              aria-label="Load synthetic demonstration scenario"
              className="absolute right-0 z-20 mt-2 w-80 rounded-card border border-sand-border bg-white p-2 shadow-lg"
            >
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Synthetic Scenarios
              </p>
              {DEMO_SCENARIOS.map((scenario) => (
                <button
                  key={scenario.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleLoadScenario(scenario.text)}
                  className="mt-1 block w-full rounded-lg p-2 text-left hover:bg-sand-bg"
                >
                  <span className="block text-xs font-bold text-teal-primary">
                    {scenario.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-600">
                    {scenario.subtitle}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-3">
        <label htmlFor="chat-composer-input" className="sr-only">
          Message to simulated assistant
        </label>
        <textarea
          ref={textareaRef}
          id="chat-composer-input"
          rows={4}
          value={composerDraft}
          onChange={(e) => setComposerDraft(e.target.value)}
          placeholder="Type a synthetic prompt or load S1, S2, or S3 from the Demo menu..."
          className="w-full rounded-card border border-sand-border bg-sand-bg/40 p-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-primary focus:bg-white"
        />
      </div>

      {!isBaseline && composerDraft.trim().length > 0 && (
        <div
          aria-label="Live sensitive information highlights"
          className="mt-3 rounded-card border border-sand-border bg-sand-bg/50 p-3"
        >
          <p className="mb-1.5 text-xs font-semibold text-slate-700">
            Live Sensitive Information Preview
          </p>
          <div className="text-sm text-slate-900">
            <HighlightedText text={composerDraft} matches={matches} />
          </div>
        </div>
      )}

      {!isBaseline && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-sand-border bg-sand-bg/40 px-3 py-2">
          <div aria-live="polite" className="flex flex-wrap items-center gap-2 text-xs">
            {matches.length > 0 ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                {highCount > 0 ? (
                  <HighRiskIcon className="h-4 w-4 text-risk-red" />
                ) : (
                  <MediumRiskIcon className="h-4 w-4 text-highlight-amberText" />
                )}
                <span>
                  {matches.length} possible sensitive item{matches.length === 1 ? '' : 's'}. Review
                  before sending.
                </span>
                <span className="text-slate-600">
                  ({highCount} high, {mediumCount} medium)
                </span>
              </span>
            ) : (
              <span className="font-medium text-slate-700">
                0 possible sensitive items flagged.
              </span>
            )}
            <span className="rounded bg-white px-2 py-0.5 font-semibold text-slate-700">
              No flags does not mean safe.
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenMissedModal}
            className="rounded-md border border-sand-border bg-white px-2.5 py-1 text-xs font-semibold text-teal-primary hover:bg-teal-light"
          >
            You missed something.
          </button>
        </div>
      )}

      {!isBaseline && missedOpen && (
        <form
          onSubmit={handleSubmitMissedTerm}
          className="mt-3 rounded-card border border-teal-primary/30 bg-teal-light/40 p-3"
        >
          <p className="text-xs font-semibold text-slate-900">
            Mark a missed name or phrase as sensitive (added to USER_TERM)
          </p>
          <p className="mt-0.5 text-[11px] text-slate-600">
            Personal names are not auto-detected across diverse naming conventions. Highlight text
            above or type a phrase below to flag exact case-insensitive matches in subsequent
            messages.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <label htmlFor="missed-term-input" className="sr-only">
              Missed sensitive phrase
            </label>
            <input
              id="missed-term-input"
              type="text"
              value={missedPhrase}
              onChange={(e) => setMissedPhrase(e.target.value)}
              placeholder="e.g. Jordan Ellis or Project Aurora"
              className="min-w-[200px] flex-1 rounded-lg border border-sand-border bg-white px-3 py-1.5 text-sm text-slate-900"
            />
            <button
              type="submit"
              className="rounded-lg bg-teal-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-dark"
            >
              Add sensitive term
            </button>
            <button
              type="button"
              onClick={() => setMissedOpen(false)}
              className="rounded-lg border border-sand-border bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-sand-bg"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-600">
          {isBaseline
            ? 'Baseline condition: messages go straight to the simulated reply.'
            : 'Detection is deterministic and incomplete; review your message carefully.'}
        </p>

        <div className="flex flex-wrap gap-2">
          {composerDraft.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setComposerDraft('');
                setActions({});
              }}
              className="rounded-lg border border-sand-border bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-sand-bg"
            >
              Clear
            </button>
          )}

          {!isBaseline && matches.length > 0 && (
            <button
              type="button"
              onClick={() => handleSendFromReview(true)}
              disabled={!composerDraft.trim()}
              className="rounded-lg border border-sand-border bg-sand-bg px-3.5 py-2 text-sm font-semibold text-slate-900 hover:bg-sand-muted disabled:opacity-50"
            >
              Send unchanged
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenReviewOrSend}
            disabled={!composerDraft.trim()}
            className="rounded-lg bg-teal-primary px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {!isBaseline && matches.length > 0 ? `Review & Send (${matches.length})` : 'Send'}
          </button>
        </div>
      </div>

      {!isBaseline && (
        <ReviewPanel
          isOpen={reviewOpen}
          draftText={composerDraft}
          matches={matches}
          actions={actions}
          onSelectAction={handleSelectAction}
          onRedactAllHighRisk={handleRedactAllHighRisk}
          onDismissWrongFlag={handleDismissWrongFlag}
          onSend={() => handleSendFromReview(false)}
          onSendUnchanged={() => handleSendFromReview(true)}
          onEdit={() => {
            setReviewOpen(false);
            textareaRef.current?.focus();
          }}
          onCancel={() => setReviewOpen(false)}
        />
      )}
    </section>
  );
};
