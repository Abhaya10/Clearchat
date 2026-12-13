import React, { useState } from 'react';
import { ProfileSelector } from '../components/ProfileSelector';
import { useClearChatStore } from '../state/store';
import type { AutoDeletePeriod } from '../types';

export const ControlsPage: React.FC = () => {
  const controls = useClearChatStore((s) => s.controls);
  const updateControls = useClearChatStore((s) => s.updateControls);
  const userTerms = useClearChatStore((s) => s.userTerms);
  const addUserTerm = useClearChatStore((s) => s.addUserTerm);
  const removeUserTerm = useClearChatStore((s) => s.removeUserTerm);
  const allowlist = useClearChatStore((s) => s.allowlist);
  const removeAllowlistEntry = useClearChatStore((s) => s.removeAllowlistEntry);
  const resetSettings = useClearChatStore((s) => s.resetSettings);

  const [newTerm, setNewTerm] = useState('');

  const handleAddTerm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTerm.trim()) return;
    const added = addUserTerm(newTerm, 'controls');
    if (added) setNewTerm('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-teal-primary">Privacy & Detection Controls</h1>
        <p className="mt-1 text-sm text-slate-700">
          Configure ClearChat&apos;s demonstration policy profile, custom sensitive terms, and
          false-positive allowlist.
        </p>
      </div>

      <ProfileSelector />

      <section
        aria-labelledby="demo-controls-heading"
        className="rounded-card border border-sand-border bg-white p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="demo-controls-heading" className="text-base font-bold text-slate-900">
              Demonstration Provider Controls
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Demonstration-only controls stored locally. Changing these switches does NOT change
              actual settings on Google, Meta, or any external AI service.
            </p>
          </div>
          <span className="rounded-full bg-highlight-amberBg px-2.5 py-0.5 text-xs font-semibold text-highlight-amberText">
            Demo-only controls
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex items-start justify-between gap-4 rounded-lg border border-sand-border bg-sand-bg/50 p-4">
            <div>
              <label htmlFor="demo-training-toggle" className="text-sm font-semibold text-slate-900">
                Demo-only: Opt out of model training
              </label>
              <p className="mt-1 text-xs text-slate-600">
                Simulates a user preference toggle for training opt-out inside ClearChat only.
              </p>
            </div>
            <input
              id="demo-training-toggle"
              type="checkbox"
              checked={controls.trainingOptOutDemo}
              onChange={(e) => updateControls({ trainingOptOutDemo: e.target.checked })}
              className="mt-1 h-5 w-5 accent-teal-primary"
            />
          </div>

          <div className="rounded-lg border border-sand-border bg-sand-bg/50 p-4">
            <label htmlFor="demo-autodelete-select" className="block text-sm font-semibold text-slate-900">
              Demo-only: Auto-delete period
            </label>
            <p className="mt-1 text-xs text-slate-600">
              Simulated local preference shown on your Privacy Dashboard.
            </p>
            <select
              id="demo-autodelete-select"
              value={controls.autoDeleteDemo}
              onChange={(e) =>
                updateControls({ autoDeleteDemo: e.target.value as AutoDeletePeriod })
              }
              className="mt-2 w-full rounded-lg border border-sand-border bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="session">End of session (demo)</option>
              <option value="24h">24 hours (demo)</option>
              <option value="30d">30 days (demo)</option>
              <option value="off">Off / Manual delete (demo)</option>
            </select>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="user-terms-heading"
          className="rounded-card border border-sand-border bg-white p-5 shadow-sm"
        >
          <h2 id="user-terms-heading" className="text-base font-bold text-slate-900">
            User-Defined Sensitive Terms (USER_TERM)
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Exact, case-insensitive terms (such as personal names or internal project codenames like
            &ldquo;Project Aurora&rdquo;) flagged immediately in subsequent messages.
          </p>

          <form onSubmit={handleAddTerm} className="mt-3 flex gap-2">
            <label htmlFor="add-user-term-input" className="sr-only">
              Add custom sensitive term
            </label>
            <input
              id="add-user-term-input"
              type="text"
              value={newTerm}
              onChange={(e) => setNewTerm(e.target.value)}
              placeholder="Add name or phrase (e.g. Project Aurora)"
              className="flex-1 rounded-lg border border-sand-border bg-sand-bg/40 px-3 py-2 text-sm text-slate-900"
            />
            <button
              type="submit"
              className="rounded-lg bg-teal-primary px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark"
            >
              Add term
            </button>
          </form>

          {userTerms.length === 0 ? (
            <p className="mt-4 rounded-lg bg-sand-bg/60 p-3 text-xs text-slate-600">
              No user-defined terms added yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-sand-border">
              {userTerms.map((term) => (
                <li key={term} className="flex items-center justify-between py-2 text-sm">
                  <span className="font-mono text-slate-900">{term}</span>
                  <button
                    type="button"
                    onClick={() => removeUserTerm(term)}
                    className="rounded border border-sand-border px-2.5 py-1 text-xs font-semibold text-risk-red hover:bg-risk-redBg"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="allowlist-heading"
          className="rounded-card border border-sand-border bg-white p-5 shadow-sm"
        >
          <h2 id="allowlist-heading" className="text-base font-bold text-slate-900">
            False-Positive Allowlist
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Entries dismissed via &ldquo;This flag is wrong.&rdquo; are keyed by both Rule ID and
            term so unrelated rules remain active.
          </p>

          {allowlist.length === 0 ? (
            <p className="mt-4 rounded-lg bg-sand-bg/60 p-3 text-xs text-slate-600">
              No allowlist entries yet. Dismissing a false positive (such as &ldquo;Patient&rdquo; in
              S2) adds an entry here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-sand-border">
              {allowlist.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                  <div>
                    <span className="rounded bg-sand-bg px-1.5 py-0.5 font-mono font-semibold text-teal-primary">
                      {entry.ruleId}
                    </span>{' '}
                    <span className="font-mono text-sm text-slate-900">{entry.term}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAllowlistEntry(entry.id)}
                    className="rounded border border-sand-border px-2.5 py-1 font-semibold text-risk-red hover:bg-risk-redBg"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-sand-border bg-white p-4 shadow-sm">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Reset Demonstration Settings</h2>
          <p className="text-xs text-slate-600">
            Restores default policy profile, demo controls, custom terms, and allowlist.
          </p>
        </div>
        <button
          type="button"
          onClick={resetSettings}
          className="rounded-lg border border-sand-border bg-sand-bg px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-sand-muted"
        >
          Reset settings
        </button>
      </section>
    </div>
  );
};
