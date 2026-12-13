import React from 'react';
import type { DetectionMatch } from '../types';
import { HighRiskIcon, MediumRiskIcon } from './Icons';

interface HighlightedTextProps {
  text: string;
  matches: DetectionMatch[];
}

/**
 * Renders text with sensitive spans marked via colour, underline, and explicit icons
 * so severity is never communicated by colour alone.
 */
export const HighlightedText: React.FC<HighlightedTextProps> = ({ text, matches }) => {
  if (!text) {
    return <span className="text-slate-500">Nothing typed yet.</span>;
  }

  if (matches.length === 0) {
    return <span className="whitespace-pre-wrap">{text}</span>;
  }

  const ordered = [...matches].sort((a, b) => a.start - b.start);
  const parts: React.ReactNode[] = [];
  let cursor = 0;

  for (const match of ordered) {
    if (match.start > cursor) {
      parts.push(
        <span key={`plain_${cursor}`} className="whitespace-pre-wrap">
          {text.slice(cursor, match.start)}
        </span>
      );
    }

    const isHigh = match.severity === 'High';
    parts.push(
      <mark
        key={match.id}
        title={`${match.ruleId} (${match.severity}): ${match.explanation}`}
        className={`inline-flex items-center gap-1 rounded px-1 py-0.5 font-medium underline decoration-2 underline-offset-2 ${
          isHigh
            ? 'border border-risk-redBorder bg-risk-redBg text-risk-red decoration-risk-red'
            : 'border border-highlight-amber bg-highlight-amberBg text-highlight-amberText decoration-highlight-amber'
        }`}
      >
        {isHigh ? (
          <HighRiskIcon className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <MediumRiskIcon className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>{text.slice(match.start, match.end)}</span>
        <span className="sr-only">
          ({match.severity} risk, {match.ruleId})
        </span>
      </mark>
    );

    cursor = match.end;
  }

  if (cursor < text.length) {
    parts.push(
      <span key={`plain_${cursor}`} className="whitespace-pre-wrap">
        {text.slice(cursor)}
      </span>
    );
  }

  return <div className="whitespace-pre-wrap leading-relaxed">{parts}</div>;
};

/**
 * Renders sent message text with [REDACTED] and [RULE_ID] placeholders as visible chips.
 */
export const SentMessageWithChips: React.FC<{ text: string }> = ({ text }) => {
  const segments = text.split(/(\[(?:REDACTED|[A-Z_]+)\])/g);

  return (
    <div className="whitespace-pre-wrap leading-relaxed">
      {segments.map((segment, index) => {
        if (/^\[(?:REDACTED|[A-Z_]+)\]$/.test(segment)) {
          return (
            <span
              key={`chip_${index}`}
              className="mx-0.5 inline-flex items-center rounded-md border border-teal-primary/30 bg-teal-light px-1.5 py-0.5 font-mono text-xs font-semibold text-teal-primary"
            >
              {segment}
            </span>
          );
        }
        return <span key={`txt_${index}`}>{segment}</span>;
      })}
    </div>
  );
};
