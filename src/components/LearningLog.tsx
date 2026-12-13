import React from 'react';
import { useClearChatStore } from '../state/store';

export const LearningLog: React.FC = () => {
  const learningLog = useClearChatStore((s) => s.learningLog);
  const undoLearningEntry = useClearChatStore((s) => s.undoLearningEntry);

  return (
    <section
      aria-labelledby="learning-log-heading"
      className="rounded-card border border-sand-border bg-white p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="learning-log-heading" className="text-base font-bold text-slate-900">
            Learning Log — User-Directed Rule Configuration
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            This is user-directed rule configuration (not machine learning). Changes apply
            immediately to subsequent messages in your browser.
          </p>
        </div>
        <span className="rounded-full bg-teal-light px-2.5 py-0.5 text-xs font-semibold text-teal-primary">
          {learningLog.length} recorded
        </span>
      </div>

      {learningLog.length === 0 ? (
        <p className="mt-3 rounded-lg bg-sand-bg/60 p-3 text-xs text-slate-600">
          No rule feedback recorded yet. Dismissing a false positive (&ldquo;This flag is
          wrong.&rdquo;) or adding a missed term (&ldquo;You missed something.&rdquo;) will appear
          here with an Undo control.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-sand-border">
          {learningLog.slice(0, 10).map((entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
            >
              <div>
                <p className="font-semibold text-slate-900">
                  {entry.summary}{' '}
                  {entry.undone && (
                    <span className="ml-1 rounded bg-slate-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                      Undone
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-slate-700">
                  Affected: <code className="font-mono">{entry.affectedRuleOrTerm}</code> ·{' '}
                  <time dateTime={entry.timestamp}>
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </time>
                </p>
              </div>

              <button
                type="button"
                disabled={entry.undone}
                onClick={() => undoLearningEntry(entry.id)}
                className="rounded-md border border-sand-border bg-sand-bg px-2.5 py-1 font-semibold text-teal-primary hover:bg-teal-light disabled:cursor-not-allowed disabled:opacity-50"
              >
                Undo
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
