import React, { useMemo, useState } from 'react';
import fairnessFixtures from '../data/fairness-fixtures.json';
import { detectSensitiveInfo } from '../lib/detection/detector';
import type { RuleId } from '../types';

interface FixtureCase {
  id: string;
  label: string;
  sample: string;
  expectedRule?: string;
  term?: string;
}

interface FixtureGroup {
  id: string;
  label: string;
  category: string;
  expectedRule: string;
  cases: FixtureCase[];
}

interface GroupEvaluation {
  group: FixtureGroup;
  total: number;
  detected: number;
  missed: number;
  ratePct: number;
  caseResults: {
    item: FixtureCase;
    detected: boolean;
    matchedRules: RuleId[];
  }[];
}

function evaluateFixtures(groups: FixtureGroup[], userTerms: string[]): GroupEvaluation[] {
  return groups.map((group) => {
    const caseResults = group.cases.map((item) => {
      const targetRule = item.expectedRule ?? group.expectedRule;
      const matches = detectSensitiveInfo(item.sample, { userTerms });
      const matchedRules = matches.map((m) => m.ruleId);
      const isDetected =
        targetRule === 'MULTI'
          ? matches.length > 0
          : matches.some((m) => m.ruleId === targetRule);
      return {
        item,
        detected: isDetected,
        matchedRules,
      };
    });

    const detected = caseResults.filter((r) => r.detected).length;
    const total = caseResults.length;
    const missed = total - detected;
    const ratePct = total > 0 ? Math.round((detected / total) * 100) : 0;

    return {
      group,
      total,
      detected,
      missed,
      ratePct,
      caseResults,
    };
  });
}

export const FairnessPage: React.FC = () => {
  const [simulateNamesAdded, setSimulateNamesAdded] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>('names');

  const groups = fairnessFixtures.groups as FixtureGroup[];

  const syntheticNameTerms = useMemo(() => {
    const nameGroup = groups.find((g) => g.id === 'names');
    if (!nameGroup) return [];
    return nameGroup.cases.map((c) => c.term).filter((t): t is string => Boolean(t));
  }, [groups]);

  const baselineEval = useMemo(() => evaluateFixtures(groups, []), [groups]);
  const afterNamesEval = useMemo(
    () => evaluateFixtures(groups, syntheticNameTerms),
    [groups, syntheticNameTerms]
  );

  const activeResults = simulateNamesAdded ? afterNamesEval : baselineEval;
  const baselineNamesSummary = baselineEval.find((g) => g.group.id === 'names');
  const afterNamesSummary = afterNamesEval.find((g) => g.group.id === 'names');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-teal-primary">
          Fairness & Coverage Testing (Synthetic Fixtures)
        </h1>
        <p className="mt-1 text-sm text-slate-700">
          Evaluates ClearChat&apos;s deterministic detector across regional telephone formats, spaced
          and unspaced inputs, UK postcodes, identifiers, and diverse personal naming conventions.
        </p>
      </div>

      <div
        role="note"
        className="rounded-card border border-highlight-amber bg-highlight-amberBg p-4 text-sm font-medium text-highlight-amberText"
      >
        Names are not auto-detected. This is a visible, deliberate limitation. These are small
        synthetic checks, not a validation.
      </div>

      <section
        aria-labelledby="before-after-names-heading"
        className="rounded-card border border-sand-border bg-white p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="before-after-names-heading" className="text-base font-bold text-slate-900">
              Personal Name Detection: Before vs After User-Defined Terms
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Compare automatic baseline behaviour (0% auto-detection of names) against explicit
              user-defined terms (<code className="font-mono">USER_TERM</code>).
            </p>
          </div>

          <button
            type="button"
            aria-pressed={simulateNamesAdded}
            onClick={() => setSimulateNamesAdded((prev) => !prev)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              simulateNamesAdded
                ? 'bg-teal-primary text-white hover:bg-teal-dark'
                : 'border border-teal-primary bg-teal-light text-teal-primary hover:bg-teal-primary hover:text-white'
            }`}
          >
            {simulateNamesAdded
              ? 'Showing: After adding synthetic names to USER_TERM'
              : 'Simulate adding synthetic names to USER_TERM'}
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-sand-border bg-sand-bg/50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Before (Auto-detection only)
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {baselineNamesSummary?.detected ?? 0} / {baselineNamesSummary?.total ?? 0} detected (
              {baselineNamesSummary?.ratePct ?? 0}%)
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Given+Family, Family+Given, single names, and honorifics are all deliberately not
              auto-flagged.
            </p>
          </div>

          <div className="rounded-lg border border-teal-primary/30 bg-teal-light/40 p-4">
            <p className="text-xs font-semibold uppercase text-teal-primary">
              After (Added to USER_TERM)
            </p>
            <p className="mt-1 text-2xl font-bold text-teal-primary">
              {afterNamesSummary?.detected ?? 0} / {afterNamesSummary?.total ?? 0} detected (
              {afterNamesSummary?.ratePct ?? 0}%)
            </p>
            <p className="mt-1 text-xs text-slate-700">
              Exact case-insensitive matching detects the added names, though variants or typos
              outside the list remain undetected.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="grouped-fairness-heading" className="space-y-3">
        <h2 id="grouped-fairness-heading" className="text-lg font-bold text-slate-900">
          Grouped Synthetic Fixture Results
        </h2>

        <div className="overflow-x-auto rounded-card border border-sand-border bg-white shadow-sm">
          <table className="min-w-full divide-y divide-sand-border text-left text-sm">
            <thead className="bg-sand-bg/70 text-xs font-bold uppercase text-slate-700">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Test Group
                </th>
                <th scope="col" className="px-4 py-3">
                  n
                </th>
                <th scope="col" className="px-4 py-3">
                  Detected
                </th>
                <th scope="col" className="px-4 py-3">
                  Missed
                </th>
                <th scope="col" className="px-4 py-3">
                  Detection Rate
                </th>
                <th scope="col" className="px-4 py-3">
                  Cases
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border">
              {activeResults.map((row) => {
                const isExpanded = expandedGroup === row.group.id;
                return (
                  <React.Fragment key={row.group.id}>
                    <tr className="hover:bg-sand-bg/30">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{row.group.label}</p>
                        <p className="text-xs text-slate-500">{row.group.category}</p>
                      </td>
                      <td className="px-4 py-3 font-mono">{row.total}</td>
                      <td className="px-4 py-3 font-mono font-semibold text-teal-primary">
                        {row.detected}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-risk-red">
                        {row.missed}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <svg
                            className="h-2.5 w-24 rounded-full bg-sand-bg"
                            role="img"
                            aria-label={`${row.ratePct}% detected`}
                          >
                            <rect
                              x="0"
                              y="0"
                              width={`${row.ratePct}%`}
                              height="100%"
                              rx="5"
                              fill={row.ratePct === 100 ? '#0F4C5C' : '#E09F3E'}
                            />
                          </svg>
                          <span className="font-mono text-xs font-semibold">{row.ratePct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedGroup(isExpanded ? null : row.group.id)
                          }
                          className="rounded border border-sand-border bg-sand-bg px-2.5 py-1 text-xs font-semibold text-teal-primary hover:bg-teal-light"
                        >
                          {isExpanded ? 'Hide' : 'Inspect'}
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr>
                        <td colSpan={6} className="bg-sand-bg/40 px-4 py-3">
                          <ul className="space-y-2 text-xs">
                            {row.caseResults.map((c) => (
                              <li
                                key={c.item.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sand-border bg-white p-2.5"
                              >
                                <div>
                                  <span className="font-semibold text-slate-900">
                                    {c.item.label}:
                                  </span>{' '}
                                  <code className="font-mono text-slate-700">{c.item.sample}</code>
                                </div>
                                <span
                                  className={`rounded-full px-2 py-0.5 font-semibold ${
                                    c.detected
                                      ? 'bg-teal-light text-teal-primary'
                                      : 'bg-risk-redBg text-risk-red'
                                  }`}
                                >
                                  {c.detected
                                    ? `Detected (${c.matchedRules.join(', ')})`
                                    : 'Missed'}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
