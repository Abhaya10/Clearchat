import React, { useState } from 'react';
import { ILLUSTRATIVE_POLICY_NOTICE } from '../lib/policy/engine';
import { useClearChatStore } from '../state/store';
import type { DataJourneyRecord } from '../types';

interface DataJourneyCardProps {
  journey: DataJourneyRecord;
}

export const DataJourneyCard: React.FC<DataJourneyCardProps> = ({ journey }) => {
  const [expanded, setExpanded] = useState(false);
  const logEvent = useClearChatStore((s) => s.logEvent);

  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (next) {
      logEvent('journey_viewed', {
        profileId: journey.profileId,
        totalDetected: journey.flagCounts.totalDetected,
      });
    }
  };

  return (
    <div className="mt-3 rounded-card border border-sand-border bg-sand-bg/70 p-3 text-xs text-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-teal-primary">Data Journey Summary</span>
          <span className="rounded-full border border-sand-border bg-white px-2 py-0.5 font-medium text-slate-700">
            {journey.profileName}
          </span>
          <span className="rounded-full bg-teal-light px-2 py-0.5 font-medium text-teal-primary">
            {journey.profileStatusBadge}
          </span>
        </div>

        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={expanded}
          className="rounded-md border border-sand-border bg-white px-2.5 py-1 font-semibold text-teal-primary hover:bg-teal-light"
        >
          {expanded ? 'Hide details' : 'View data journey'}
        </button>
      </div>

      <p className="mt-2 text-slate-800">{journey.illustrativeSummary}</p>

      {expanded && (
        <div className="mt-3 space-y-2 border-t border-sand-border pt-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg bg-white p-2.5">
              <p className="font-semibold text-slate-900">Categories shared</p>
              <p className="mt-1 text-slate-700">
                {journey.sharedCategories.length > 0
                  ? journey.sharedCategories.join(', ')
                  : 'None of the flagged categories were shared.'}
              </p>
            </div>
            <div className="rounded-lg bg-white p-2.5">
              <p className="font-semibold text-slate-900">Categories withheld</p>
              <p className="mt-1 text-slate-700">
                {journey.withheldCategories.length > 0
                  ? journey.withheldCategories.join(', ')
                  : 'No flagged categories were redacted or replaced.'}
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-white p-2.5">
            <p className="font-semibold text-slate-900">Actions selected</p>
            <p className="mt-1 text-slate-700">
              Keep: {journey.actionsSelected.keep} · Redact: {journey.actionsSelected.redact} ·
              Replace with placeholder: {journey.actionsSelected.replace} · Dismissed:{' '}
              {journey.actionsSelected.dismiss}
              {journey.sentUnchanged ? ' (Sent unchanged)' : ''}
            </p>
          </div>

          <p className="text-slate-600">
            {ILLUSTRATIVE_POLICY_NOTICE} This card illustrates how your choices interact with the
            demonstration profile and does not represent an actual external provider&apos;s
            data-processing records.
          </p>
        </div>
      )}
    </div>
  );
};
