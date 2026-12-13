import React from 'react';
import { POLICY_PROFILES } from '../lib/policy/engine';

const FRAMEWORK_ROWS = [
  {
    requirement: 'Human agency and oversight',
    intention: 'Inform users before disclosure without paternalistically blocking legitimate tasks.',
    demonstrated:
      'Live highlights, accessible ReviewPanel, Keep/Redact/Replace/Dismiss actions, and an always-available Send unchanged button.',
    complianceNote: 'Research prototype demonstration; not a certified compliance mechanism.',
  },
  {
    requirement: 'Technical robustness and safety',
    intention: 'Run predictable, offline, inspectable checks with zero hidden data exfiltration.',
    demonstrated:
      'Deterministic regex + Luhn checks, strict CSP (connect-src none), unit-tested absence of network APIs.',
    complianceNote: 'Rule-based detection has known false negatives and false positives.',
  },
  {
    requirement: 'Privacy and data governance',
    intention: 'Keep all prototype data in browser storage with clear user deletion and export.',
    demonstrated:
      'Namespaced localStorage (clearchat:), JSON export, central clearAll() deletion, and raw-text-free event logs.',
    complianceNote: 'localStorage is unencrypted; unsuitable for real sensitive participant data.',
  },
  {
    requirement: 'Transparency',
    intention: 'Explain why each item is flagged, what policy profiles mean, and what is simulated.',
    demonstrated:
      'Per-flag plain-English explanations, DataJourneyCard, persistent simulated assistant notice, dated policy badges.',
    complianceNote: 'Policy summaries are illustrative and dated; users must verify at source.',
  },
  {
    requirement: 'Diversity, non-discrimination and fairness',
    intention: 'Avoid uneven geographic/cultural bias in contact formats and name handling.',
    demonstrated:
      'Fairness testing screen covering UK, Nepali (+977), Indian (+91), US (+1) phones, UK postcodes, and deliberate exclusion of auto-name detection.',
    complianceNote: 'Small synthetic fixture checks illustrate patterns; they do not validate fairness.',
  },
  {
    requirement: 'Accountability',
    intention: 'Support auditability, feedback correction, and researcher evaluation.',
    demonstrated:
      'User-directed LearningLog with Undo, controls auditability, and Researcher A/B evaluation mode with CSV/JSON exports.',
    complianceNote: 'Academic prototype for CP70070E; not legal advice or formal governance sign-off.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-teal-primary">
          About ClearChat & Responsible AI Framework
        </h1>
        <p className="mt-1 text-sm text-slate-700">
          University of West London · Module CP70070E — Responsible AI (Assessment Task 1)
        </p>
      </div>

      <div
        role="note"
        className="rounded-card border border-risk-redBorder bg-risk-redBg p-4 text-sm text-risk-red"
      >
        <strong>Not legal advice & Research Prototype Notice:</strong> ClearChat is an educational
        research prototype. Nothing in this application constitutes legal, regulatory, or
        information-security advice, nor does ClearChat guarantee privacy or compliance.
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-card border border-sand-border bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Project Purpose</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Users routinely paste medical, financial, workplace, and identity details into
            conversational AI interfaces without seeing how provider retention, human review, or
            public sharing features operate. ClearChat investigates how pre-send transparency,
            explainable flags, and user-directed redaction controls support informed human agency.
          </p>
        </section>

        <section className="rounded-card border border-sand-border bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Simulated Assistant & Deterministic Rules
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            No AI model is connected. Replies are generated locally by deterministic keyword
            templates that preserve placeholders like <code className="font-mono">[REDACTED]</code>{' '}
            or <code className="font-mono">[EMAIL]</code>. Sensitive detection uses deterministic
            rules, Luhn checksum validation, and starter lexicons—not machine learning.
          </p>
        </section>
      </div>

      <section className="rounded-card border border-sand-border bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          EU Trustworthy AI Framework Mapping
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Distinguishes design intentions from implemented prototype capabilities and formal
          compliance claims.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-sand-border text-left text-xs">
            <thead className="bg-sand-bg/70 font-bold uppercase text-slate-700">
              <tr>
                <th scope="col" className="px-3 py-2.5">
                  EU Requirement
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Design Intention
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Demonstrated Capability
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Distinction from Formal Compliance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border">
              {FRAMEWORK_ROWS.map((row) => (
                <tr key={row.requirement} className="align-top">
                  <td className="px-3 py-2.5 font-semibold text-teal-primary">
                    {row.requirement}
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">{row.intention}</td>
                  <td className="px-3 py-2.5 text-slate-800">{row.demonstrated}</td>
                  <td className="px-3 py-2.5 text-slate-600">{row.complianceNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-card border border-sand-border bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          Policy Profile Sources & Access Dates
        </h2>
        <div className="mt-3 space-y-3">
          {POLICY_PROFILES.map((profile) => (
            <div
              key={profile.id}
              className="rounded-lg border border-sand-border bg-sand-bg/50 p-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900">{profile.name}</span>
                <span className="rounded-full bg-white px-2 py-0.5 font-semibold text-teal-primary">
                  {profile.statusBadge} · Accessed {profile.accessedOn}
                </span>
              </div>
              <p className="mt-1 text-slate-700">{profile.notes}</p>
              {profile.sourceUrls.length > 0 && (
                <ul className="mt-1.5 list-disc pl-4 text-teal-primary">
                  {profile.sourceUrls.map((url) => (
                    <li key={url}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-teal-dark"
                      >
                        {url}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-card border border-sand-border bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Known Limitations</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          <li>
            <strong>Rule-based detection:</strong> Regular expressions and lexicons miss contextual
            paraphrases and can trigger false positives (e.g. &ldquo;Patient&rdquo; in &ldquo;Patient
            Portal&rdquo;).
          </li>
          <li>
            <strong>Personal names:</strong> Names are deliberately not auto-detected to avoid
            culturally biased failure modes; users add names manually via{' '}
            <code className="font-mono">USER_TERM</code>.
          </li>
          <li>
            <strong>Simulated assistant:</strong> Keyword-matched templates only; not an LLM.
          </li>
          <li>
            <strong>Policy profiles:</strong> Illustrative dated summaries; live provider policies
            may differ.
          </li>
          <li>
            <strong>Browser storage:</strong> <code className="font-mono">localStorage</code> is
            unencrypted and persists on the local device until deleted.
          </li>
        </ul>
      </section>
    </div>
  );
};
