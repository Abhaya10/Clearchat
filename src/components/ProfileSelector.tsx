import React from 'react';
import { ILLUSTRATIVE_POLICY_NOTICE, POLICY_PROFILES, getPolicyProfile } from '../lib/policy/engine';
import { useClearChatStore } from '../state/store';
import type { PolicyProfileId } from '../types';

export const ProfileSelector: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const activeProfileId = useClearChatStore((s) => s.activeProfileId);
  const setActiveProfile = useClearChatStore((s) => s.setActiveProfile);
  const activeProfile = getPolicyProfile(activeProfileId);

  const badgeTone =
    activeProfile.status === 'documented-summary'
      ? 'bg-teal-light text-teal-primary border-teal-primary/30'
      : activeProfile.status === 'illustrative'
        ? 'bg-highlight-amberBg text-highlight-amberText border-highlight-amber'
        : 'bg-slate-100 text-slate-800 border-slate-300';

  return (
    <div className="rounded-card border border-sand-border bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label
            htmlFor="policy-profile-select"
            className="block text-sm font-semibold text-slate-900"
          >
            Illustrative Policy Scenario
          </label>
          <p className="text-xs text-slate-600">
            Changes only the demonstration scenario inside ClearChat, never any external provider
            setting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            id="policy-profile-select"
            value={activeProfileId}
            onChange={(e) => setActiveProfile(e.target.value as PolicyProfileId)}
            className="rounded-lg border border-sand-border bg-sand-bg px-3 py-2 text-sm font-medium text-slate-900 focus:border-teal-primary"
          >
            {POLICY_PROFILES.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profile.name}
              </option>
            ))}
          </select>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${badgeTone}`}
          >
            {activeProfile.statusBadge}
          </span>
        </div>
      </div>

      {!compact && (
        <div className="mt-3 rounded-lg border border-sand-border bg-sand-bg/60 p-3 text-xs text-slate-700">
          <p className="font-semibold text-slate-900">{activeProfile.consequenceHeadline}</p>
          <p className="mt-1 text-slate-600">{ILLUSTRATIVE_POLICY_NOTICE}</p>
        </div>
      )}
    </div>
  );
};
