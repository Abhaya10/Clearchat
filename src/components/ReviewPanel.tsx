import React, { useEffect, useRef } from 'react';
import { applyFlagActionsToText } from '../lib/detection/detector';
import { getPolicyProfile } from '../lib/policy/engine';
import { useClearChatStore } from '../state/store';
import type { DetectionMatch, FlagActionType } from '../types';
import { FlagCard } from './FlagCard';
import { CloseIcon, HighRiskIcon } from './Icons';

interface ReviewPanelProps {
  isOpen: boolean;
  draftText: string;
  matches: DetectionMatch[];
  actions: Record<string, FlagActionType>;
  onSelectAction: (matchId: string, action: FlagActionType) => void;
  onRedactAllHighRisk: () => void;
  onDismissWrongFlag: (match: DetectionMatch) => void;
  onSend: () => void;
  onSendUnchanged: () => void;
  onEdit: () => void;
  onCancel: () => void;
}

export const ReviewPanel: React.FC<ReviewPanelProps> = ({
  isOpen,
  draftText,
  matches,
  actions,
  onSelectAction,
  onRedactAllHighRisk,
  onDismissWrongFlag,
  onSend,
  onSendUnchanged,
  onEdit,
  onCancel,
}) => {
  const activeProfileId = useClearChatStore((s) => s.activeProfileId);
  const profile = getPolicyProfile(activeProfileId);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
        return;
      }
      if (event.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      prevFocus?.focus?.();
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const highRiskMatches = matches.filter((m) => m.severity === 'High');
  const remainingHighRisk = highRiskMatches.filter((m) => {
    const action = actions[m.id] ?? 'keep';
    return action === 'keep';
  });

  const preview = applyFlagActionsToText(draftText, matches, actions);

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-900/50 backdrop-blur-[1px]"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-panel-title"
        className="flex h-full w-full max-w-2xl flex-col bg-sand-bg shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-sand-border bg-white px-5 py-4">
          <div>
            <h2 id="review-panel-title" className="text-lg font-bold text-teal-primary">
              Pre-Send Privacy Review ({matches.length} flagged)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Active scenario: <span className="font-semibold">{profile.name}</span> —{' '}
              {profile.statusBadge}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onCancel}
            aria-label="Close review panel"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-sand-bg hover:text-slate-900"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-sand-border bg-white p-3">
            <p className="text-xs text-slate-700">
              Choose how to handle each flagged item, or use bulk redaction before sending.
            </p>
            {highRiskMatches.length > 0 && (
              <button
                type="button"
                onClick={onRedactAllHighRisk}
                className="rounded-lg bg-risk-red px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
              >
                Redact all high-risk
              </button>
            )}
          </div>

          <section aria-label="Message preview after selected actions" className="rounded-card border border-sand-border bg-white p-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Preview of message to send
            </h3>
            <p className="mt-2 whitespace-pre-wrap rounded-lg bg-sand-bg/60 p-3 text-sm text-slate-900">
              {preview.transformedText}
            </p>
          </section>

          <div className="space-y-3">
            {matches.map((match) => (
              <FlagCard
                key={match.id}
                match={match}
                profile={profile}
                selectedAction={actions[match.id] ?? 'keep'}
                onSelectAction={onSelectAction}
                onDismissWrongFlag={onDismissWrongFlag}
              />
            ))}
          </div>

          {remainingHighRisk.length > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-card border border-risk-redBorder bg-risk-redBg p-3 text-sm text-risk-red"
            >
              <HighRiskIcon className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">
                  These items are marked high risk. You can still send.
                </p>
                <p className="mt-0.5 text-xs">
                  {remainingHighRisk.length} high-risk item(s) remain set to Keep. ClearChat informs
                  your decision without blocking you.
                </p>
              </div>
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-sand-border bg-white px-5 py-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="rounded-lg border border-sand-border bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-sand-bg"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-sand-border bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-sand-bg"
            >
              Cancel
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onSendUnchanged}
              className="rounded-lg border border-slate-300 bg-sand-bg px-3.5 py-2 text-sm font-semibold text-slate-900 hover:bg-sand-muted"
            >
              Send unchanged
            </button>
            <button
              type="button"
              onClick={onSend}
              className="rounded-lg bg-teal-primary px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark"
            >
              Send
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
