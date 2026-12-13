import React from 'react';
import { explainDetection } from '../lib/detection/explain';
import type { DetectionMatch, FlagActionType, PolicyProfile } from '../types';
import { HighRiskIcon, MediumRiskIcon } from './Icons';

interface FlagCardProps {
  match: DetectionMatch;
  profile: PolicyProfile;
  selectedAction: FlagActionType;
  onSelectAction: (matchId: string, action: FlagActionType) => void;
  onDismissWrongFlag: (match: DetectionMatch) => void;
}

export const FlagCard: React.FC<FlagCardProps> = ({
  match,
  profile,
  selectedAction,
  onSelectAction,
  onDismissWrongFlag,
}) => {
  const explained = explainDetection(match, profile);
  const isHigh = match.severity === 'High';
  const isDismissed = selectedAction === 'dismiss';

  return (
    <article
      className={`rounded-card border p-4 transition-colors ${
        isDismissed
          ? 'border-sand-border bg-sand-bg/70 opacity-85'
          : isHigh
            ? 'border-risk-redBorder bg-white'
            : 'border-highlight-amber bg-white'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
              isHigh
                ? 'bg-risk-redBg text-risk-red'
                : 'bg-highlight-amberBg text-highlight-amberText'
            }`}
          >
            {isHigh ? (
              <HighRiskIcon className="h-3.5 w-3.5" />
            ) : (
              <MediumRiskIcon className="h-3.5 w-3.5" />
            )}
            <span>{match.severity} Risk</span>
          </span>
          <span className="rounded-full bg-sand-bg px-2.5 py-0.5 text-xs font-semibold text-slate-800">
            {match.category}
          </span>
          <span className="font-mono text-xs font-medium text-slate-600">{match.ruleId}</span>
        </div>

        <button
          type="button"
          onClick={() => onDismissWrongFlag(match)}
          disabled={isDismissed}
          className="rounded-md border border-sand-border bg-sand-bg px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-sand-muted disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isDismissed ? 'Dismissed (allowlisted)' : 'This flag is wrong.'}
        </button>
      </div>

      <div className="mt-2 rounded-lg border border-sand-border bg-sand-bg/50 px-3 py-2">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Detected text:{' '}
        </span>
        <code className="font-mono text-sm font-semibold text-slate-900">{match.text}</code>
      </div>

      <p className="mt-2 text-sm text-slate-800">
        <span className="font-semibold">Why flagged: </span>
        {explained.whyFlagged}
      </p>

      <div className="mt-2 rounded-lg bg-teal-light/60 p-2.5 text-xs text-slate-800">
        <p>
          <span className="font-semibold text-teal-primary">Possible consequence: </span>
          {explained.consequenceUnderProfile}
        </p>
        <p className="mt-1 text-slate-600">{explained.verifyNotice}</p>
      </div>

      <div
        role="group"
        aria-label={`Action for ${match.ruleId} detection "${match.text}"`}
        className="mt-3 flex flex-wrap gap-2"
      >
        {(
          [
            { id: 'keep', label: 'Keep' },
            { id: 'redact', label: 'Redact' },
            { id: 'replace', label: `Replace with ${match.placeholder}` },
            { id: 'dismiss', label: 'Dismiss as wrong' },
          ] as const
        ).map((option) => {
          const active = selectedAction === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                if (option.id === 'dismiss') {
                  onDismissWrongFlag(match);
                } else {
                  onSelectAction(match.id, option.id);
                }
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-teal-primary bg-teal-primary text-white'
                  : 'border-sand-border bg-white text-slate-800 hover:bg-sand-bg'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </article>
  );
};
