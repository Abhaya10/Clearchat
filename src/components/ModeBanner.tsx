import React from 'react';
import { Link } from 'react-router-dom';
import { useClearChatStore } from '../state/store';
import { MediumRiskIcon, ShieldCheckIcon } from './Icons';

export const ModeBanner: React.FC = () => {
  const condition = useClearChatStore((s) => s.condition);
  const participantId = useClearChatStore((s) => s.participantId);
  const researcherModeUnlocked = useClearChatStore((s) => s.researcherModeUnlocked);
  const setCondition = useClearChatStore((s) => s.setCondition);

  return (
    <div className="border-b border-sand-border bg-teal-primary text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheckIcon className="h-4 w-4 shrink-0 text-highlight-amber" />
          <span>
            <strong>SIMULATED ASSISTANT: No AI model is called.</strong>{' '}
            <span className="hidden text-teal-light sm:inline">
              All detection and policy previews run offline in your browser.
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {condition === 'baseline' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-highlight-amberBg px-2.5 py-0.5 text-xs font-semibold text-highlight-amberText">
              <MediumRiskIcon className="h-3.5 w-3.5" />
              Baseline Mode Active (Privacy helpers hidden)
            </span>
          )}
          {researcherModeUnlocked && (
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium text-white">
              <span>Participant: {participantId || 'UNASSIGNED'}</span>
              {condition === 'baseline' ? (
                <button
                  type="button"
                  onClick={() => setCondition('clearchat')}
                  className="underline hover:text-highlight-amber"
                >
                  Switch to ClearChat
                </button>
              ) : (
                <Link to="/researcher" className="underline hover:text-highlight-amber">
                  Researcher Controls
                </Link>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
