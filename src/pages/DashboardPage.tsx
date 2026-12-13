import React, { useState } from 'react';
import { HighRiskIcon } from '../components/Icons';
import { ILLUSTRATIVE_POLICY_NOTICE, getPolicyProfile } from '../lib/policy/engine';
import { listClearChatKeys } from '../lib/storage';
import { useClearChatStore } from '../state/store';
import type { DetectionCategory } from '../types';

const CATEGORIES_ORDER: DetectionCategory[] = [
  'Special category',
  'Financial',
  'Security',
  'Identity',
  'Identifier',
  'Contact',
  'Location',
  'Work',
  'User-defined',
];

function triggerBrowserDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export const DashboardPage: React.FC = () => {
  const stats = useClearChatStore((s) => s.stats);
  const activeProfileId = useClearChatStore((s) => s.activeProfileId);
  const controls = useClearChatStore((s) => s.controls);
  const exportLocalDataJson = useClearChatStore((s) => s.exportLocalDataJson);
  const deleteAllLocalData = useClearChatStore((s) => s.deleteAllLocalData);
  const pushToast = useClearChatStore((s) => s.pushToast);

  const [confirmDelete, setConfirmDelete] = useState(false);

  const profile = getPolicyProfile(activeProfileId);
  const storedKeys = listClearChatKeys();

  const totalHandled =
    stats.redactedCount + stats.replacedCount + stats.retainedCount + stats.dismissedCount;
  const protectedCount = stats.redactedCount + stats.replacedCount;
  const protectedPct = totalHandled > 0 ? Math.round((protectedCount / totalHandled) * 100) : 0;
  const retainedPct = totalHandled > 0 ? Math.round((stats.retainedCount / totalHandled) * 100) : 0;

  const maxCategoryCount = Math.max(
    1,
    ...CATEGORIES_ORDER.map((c) => stats.flagsByCategory[c] ?? 0)
  );

  const handleExport = () => {
    const json = exportLocalDataJson();
    triggerBrowserDownload(`clearchat-local-data-${Date.now()}.json`, json, 'application/json');
    pushToast('Exported ClearChat local data as JSON.', 'success');
  };

  const handleDeleteAll = () => {
    deleteAllLocalData();
    setConfirmDelete(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-teal-primary">Privacy Activity Dashboard</h1>
        <p className="mt-1 text-sm text-slate-700">
          Aggregate activity metrics stored locally in your browser under the{' '}
          <code className="font-mono">clearchat:</code> namespace.
        </p>
      </div>

      <div
        role="alert"
        className="flex items-start gap-3 rounded-card border border-highlight-amber bg-highlight-amberBg p-4 text-sm text-highlight-amberText"
      >
        <HighRiskIcon className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="space-y-1">
          <p className="font-bold">Local Storage Privacy Notice</p>
          <ul className="list-disc space-y-0.5 pl-4 text-xs">
            <li>
              <strong>localStorage is not encrypted.</strong> Anyone with access to this browser
              profile could inspect stored entries.
            </li>
            <li>
              Clearing local application data does not delete information already shared with
              external services.
            </li>
            <li>Local browser data may remain on the device until cleared.</li>
          </ul>
        </div>
      </div>

      <section aria-label="Key privacy activity metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-sand-border bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total messages sent
          </p>
          <p className="mt-2 text-3xl font-bold text-teal-primary">{stats.totalMessagesSent}</p>
        </div>

        <div className="rounded-card border border-sand-border bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Detected flags
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{stats.totalFlagsDetected}</p>
        </div>

        <div className="rounded-card border border-sand-border bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Redacted or replaced
          </p>
          <p className="mt-2 text-3xl font-bold text-teal-primary">{protectedCount}</p>
          <p className="mt-1 text-xs text-slate-600">
            {stats.redactedCount} redacted · {stats.replacedCount} placeholder
          </p>
        </div>

        <div className="rounded-card border border-sand-border bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            User overrides (high-risk kept)
          </p>
          <p className="mt-2 text-3xl font-bold text-risk-red">{stats.userOverridesCount}</p>
          <p className="mt-1 text-xs text-slate-600">{stats.retainedCount} total items retained</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="flags-by-cat-heading"
          className="rounded-card border border-sand-border bg-white p-5 shadow-sm"
        >
          <h2 id="flags-by-cat-heading" className="text-base font-bold text-slate-900">
            Flags by Category
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Distribution of rule detections across sent ClearChat messages.
          </p>

          <div className="mt-4 space-y-2.5">
            {CATEGORIES_ORDER.map((category) => {
              const count = stats.flagsByCategory[category] ?? 0;
              const widthPct = Math.round((count / maxCategoryCount) * 100);
              return (
                <div key={category} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-800">
                    <span>{category}</span>
                    <span>{count}</span>
                  </div>
                  <svg
                    className="h-3 w-full rounded-full bg-sand-bg"
                    role="img"
                    aria-label={`${category}: ${count} flags`}
                  >
                    <rect
                      x="0"
                      y="0"
                      width={`${widthPct}%`}
                      height="100%"
                      rx="6"
                      fill="#0F4C5C"
                    />
                  </svg>
                </div>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="redacted-vs-retained-heading"
          className="space-y-4 rounded-card border border-sand-border bg-white p-5 shadow-sm"
        >
          <div>
            <h2 id="redacted-vs-retained-heading" className="text-base font-bold text-slate-900">
              Redacted / Replaced vs Retained
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Proportion of flagged items protected before sending versus retained or dismissed.
            </p>
          </div>

          <div className="rounded-lg border border-sand-border bg-sand-bg/50 p-4">
            <svg
              className="h-6 w-full overflow-hidden rounded-full bg-slate-200"
              role="img"
              aria-label={`Protected ${protectedPct}%, Retained ${retainedPct}%`}
            >
              <rect x="0" y="0" width={`${protectedPct}%`} height="100%" fill="#0F4C5C" />
              <rect
                x={`${protectedPct}%`}
                y="0"
                width={`${retainedPct}%`}
                height="100%"
                fill="#E09F3E"
              />
            </svg>
            <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-slate-800">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm bg-teal-primary" />
                Redacted/Replaced: {protectedCount} ({protectedPct}%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm bg-highlight-amber" />
                Retained: {stats.retainedCount} ({retainedPct}%)
              </span>
              <span>Dismissed: {stats.dismissedCount}</span>
            </div>
          </div>

          <div className="rounded-lg border border-sand-border bg-teal-light/40 p-4 text-xs text-slate-800">
            <p className="font-bold text-teal-primary">
              Illustrative Retention under {profile.name}
            </p>
            <p className="mt-1">
              <span className="font-semibold">Status:</span> {profile.statusBadge}
            </p>
            <p className="mt-1">
              <span className="font-semibold">Reviewed retention:</span> {profile.reviewedRetention}
            </p>
            <p className="mt-1">
              <span className="font-semibold">History off:</span> {profile.historyOffRetention}
            </p>
            <p className="mt-1">
              <span className="font-semibold">Demo-only controls:</span> Training opt-out is{' '}
              <strong>{controls.trainingOptOutDemo ? 'ON' : 'OFF'}</strong>; demo auto-delete is{' '}
              <strong>{controls.autoDeleteDemo}</strong>.
            </p>
            <p className="mt-2 text-slate-600">{ILLUSTRATIVE_POLICY_NOTICE}</p>
          </div>
        </section>
      </div>

      <section
        aria-labelledby="data-management-heading"
        className="rounded-card border border-sand-border bg-white p-5 shadow-sm"
      >
        <h2 id="data-management-heading" className="text-base font-bold text-slate-900">
          Your Local Browser Data ({storedKeys.length} keys in clearchat: namespace)
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Export everything stored locally as JSON or erase all ClearChat data from this browser.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="rounded-lg bg-teal-primary px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark"
          >
            Export my data (JSON)
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-lg border border-risk-redBorder bg-risk-redBg px-4 py-2 text-sm font-semibold text-risk-red hover:bg-red-100"
            >
              Delete all local data
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-risk-redBorder bg-risk-redBg px-3 py-2">
              <span className="text-xs font-semibold text-risk-red">
                Erase all clearchat: localStorage keys?
              </span>
              <button
                type="button"
                onClick={handleDeleteAll}
                className="rounded bg-risk-red px-3 py-1 text-xs font-semibold text-white hover:bg-red-800"
              >
                Confirm delete all
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded border border-sand-border bg-white px-3 py-1 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
