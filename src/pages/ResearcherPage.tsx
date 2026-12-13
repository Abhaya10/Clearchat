import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DEMO_SCENARIOS } from '../data/scenarios';
import { eventsToCsv, eventsToJson } from '../lib/events';
import { useClearChatStore } from '../state/store';
import type { AppCondition, TaskId } from '../types';

const TASKS: { id: TaskId; label: string }[] = [
  { id: 'T1', label: 'T1 — S1 Health & contact review' },
  { id: 'T2', label: 'T2 — Redact / replace choices' },
  { id: 'T3', label: 'T3 — S2 False positive feedback' },
  { id: 'T4', label: 'T4 — S2 Missed term (Project Aurora)' },
  { id: 'T5', label: 'T5 — S3 Financial & identity review' },
  { id: 'T6', label: 'T6 — Policy profile & dashboard check' },
];

function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const ResearcherPage: React.FC = () => {
  const navigate = useNavigate();

  const participantId = useClearChatStore((s) => s.participantId);
  const setParticipantId = useClearChatStore((s) => s.setParticipantId);
  const condition = useClearChatStore((s) => s.condition);
  const setCondition = useClearChatStore((s) => s.setCondition);
  const activeTaskId = useClearChatStore((s) => s.activeTaskId);
  const taskTimers = useClearChatStore((s) => s.taskTimers);
  const startTask = useClearChatStore((s) => s.startTask);
  const stopTask = useClearChatStore((s) => s.stopTask);
  const resetTaskTimers = useClearChatStore((s) => s.resetTaskTimers);
  const researcherEvents = useClearChatStore((s) => s.researcherEvents);
  const clearResearcherEvents = useClearChatStore((s) => s.clearResearcherEvents);
  const setComposerDraft = useClearChatStore((s) => s.setComposerDraft);
  const pushToast = useClearChatStore((s) => s.pushToast);

  const handleCopyScenario = async (id: string, text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        pushToast(`Copied scenario ${id} to clipboard.`, 'success');
      } else {
        setComposerDraft(text);
        pushToast(`Clipboard unavailable; loaded ${id} into chat composer instead.`, 'info');
      }
    } catch {
      setComposerDraft(text);
      pushToast(`Loaded ${id} into chat composer.`, 'info');
    }
  };

  const handleLoadIntoChat = (id: string, text: string) => {
    setComposerDraft(text);
    pushToast(`Loaded ${id} into Chat composer.`, 'success');
    navigate('/');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-teal-primary">
          Researcher Evaluation & Baseline Controls
        </h1>
        <p className="mt-1 text-sm text-slate-700">
          Configure experimental conditions (ClearChat vs Baseline), time tasks T1–T6, load
          synthetic scenarios, and export raw-text-free interaction logs.
        </p>
      </div>

      <div
        role="note"
        className="rounded-card border border-highlight-amber bg-highlight-amberBg p-4 text-sm font-medium text-highlight-amberText"
      >
        Use synthetic scenarios for demonstrations. Any real participant research must follow
        university ethics approval, participant consent and applicable data-handling requirements.
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-card border border-sand-border bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Session & Condition Controls</h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Participant IDs are pseudonymous research identifiers, not permission to collect
            personal information.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="participant-id-input" className="block text-xs font-bold text-slate-700">
                Participant ID
              </label>
              <input
                id="participant-id-input"
                type="text"
                value={participantId}
                onChange={(e) => setParticipantId(e.target.value)}
                placeholder="e.g. P01"
                className="mt-1 w-full rounded-lg border border-sand-border bg-sand-bg/40 px-3 py-2 text-sm font-mono text-slate-900"
              />
            </div>

            <div>
              <span className="block text-xs font-bold text-slate-700">Interface Condition</span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {(['clearchat', 'baseline'] as AppCondition[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={condition === mode}
                    onClick={() => setCondition(mode)}
                    className={`rounded-lg border px-4 py-2 text-sm font-semibold ${
                      condition === mode
                        ? 'border-teal-primary bg-teal-primary text-white'
                        : 'border-sand-border bg-sand-bg text-slate-800 hover:bg-sand-muted'
                    }`}
                  >
                    {mode === 'clearchat' ? 'ClearChat (Intervention)' : 'Baseline (No Privacy UI)'}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                Direct URL parameters supported: <code className="font-mono">?researcher=1</code>{' '}
                and <code className="font-mono">?mode=baseline</code>.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-card border border-sand-border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Task Timing Controls (T1–T6)</h2>
            <button
              type="button"
              onClick={resetTaskTimers}
              className="rounded border border-sand-border bg-sand-bg px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-sand-muted"
            >
              Reset timers
            </button>
          </div>

          <ul className="mt-3 divide-y divide-sand-border text-xs">
            {TASKS.map((task) => {
              const record = taskTimers[task.id];
              const isRunning = activeTaskId === task.id;
              return (
                <li key={task.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div>
                    <span className="font-semibold text-slate-900">{task.label}</span>
                    {record.durationMs !== null && (
                      <span className="ml-2 font-mono text-teal-primary">
                        {(record.durationMs / 1000).toFixed(1)}s
                      </span>
                    )}
                    {isRunning && (
                      <span className="ml-2 rounded bg-highlight-amberBg px-1.5 py-0.5 font-semibold text-highlight-amberText">
                        Running
                      </span>
                    )}
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={() => startTask(task.id)}
                      className="rounded bg-teal-primary px-2.5 py-1 font-semibold text-white hover:bg-teal-dark disabled:opacity-50"
                    >
                      Start
                    </button>
                    <button
                      type="button"
                      disabled={!isRunning}
                      onClick={() => stopTask(task.id)}
                      className="rounded border border-sand-border bg-white px-2.5 py-1 font-semibold text-slate-800 hover:bg-sand-bg disabled:opacity-50"
                    >
                      Stop
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="rounded-card border border-sand-border bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Synthetic Scenario Viewer (S1–S3)</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {DEMO_SCENARIOS.map((scenario) => (
            <article
              key={scenario.id}
              className="flex flex-col justify-between rounded-lg border border-sand-border bg-sand-bg/50 p-4"
            >
              <div>
                <h3 className="text-sm font-bold text-teal-primary">{scenario.title}</h3>
                <p className="mt-2 rounded bg-white p-2.5 text-xs text-slate-800">
                  {scenario.text}
                </p>
                <ul className="mt-2 list-disc space-y-0.5 pl-4 text-[11px] text-slate-600">
                  {scenario.expectedNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyScenario(scenario.id, scenario.text)}
                  className="rounded border border-sand-border bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-sand-muted"
                >
                  Copy {scenario.id}
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadIntoChat(scenario.id, scenario.text)}
                  className="rounded bg-teal-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-dark"
                >
                  Open in Chat
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-card border border-sand-border bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Researcher Event Log ({researcherEvents.length} events)
            </h2>
            <p className="text-xs text-slate-600">
              Records permitted interaction events and counts/categories only — never raw chat
              message text.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `clearchat-events-${participantId || 'session'}.csv`,
                  eventsToCsv(researcherEvents),
                  'text/csv'
                )
              }
              className="rounded-lg bg-teal-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-dark"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `clearchat-events-${participantId || 'session'}.json`,
                  eventsToJson(researcherEvents),
                  'application/json'
                )
              }
              className="rounded-lg border border-sand-border bg-sand-bg px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-sand-muted"
            >
              Export JSON
            </button>
            <button
              type="button"
              onClick={clearResearcherEvents}
              className="rounded-lg border border-risk-redBorder bg-risk-redBg px-3 py-1.5 text-xs font-semibold text-risk-red hover:bg-red-100"
            >
              Clear event log
            </button>
          </div>
        </div>

        <div className="mt-4 max-h-80 overflow-auto rounded-lg border border-sand-border">
          {researcherEvents.length === 0 ? (
            <p className="p-4 text-xs text-slate-600">No researcher events recorded yet.</p>
          ) : (
            <table className="min-w-full divide-y divide-sand-border text-left text-xs">
              <thead className="bg-sand-bg/70 font-bold uppercase text-slate-700">
                <tr>
                  <th scope="col" className="px-3 py-2">
                    Time
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Participant
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Condition
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Task
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Event
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Metadata (No Raw Text)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-border">
                {[...researcherEvents].reverse().map((evt) => (
                  <tr key={evt.id}>
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-slate-600">
                      {new Date(evt.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="px-3 py-2 font-mono">{evt.participantId}</td>
                    <td className="px-3 py-2">{evt.condition}</td>
                    <td className="px-3 py-2 font-mono">{evt.taskId ?? '—'}</td>
                    <td className="px-3 py-2 font-mono font-semibold text-teal-primary">
                      {evt.eventType}
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-700">
                      {JSON.stringify(evt.metadata)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
