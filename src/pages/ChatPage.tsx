import React from 'react';
import { Composer } from '../components/Composer';
import { LearningLog } from '../components/LearningLog';
import { MessageList } from '../components/MessageList';
import { ProfileSelector } from '../components/ProfileSelector';
import { useClearChatStore } from '../state/store';

export const ChatPage: React.FC = () => {
  const condition = useClearChatStore((s) => s.condition);
  const isBaseline = condition === 'baseline';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-teal-primary">
          {isBaseline ? 'Baseline Chat Interface' : 'ClearChat Interactive Workspace'}
        </h1>
        <p className="text-sm text-slate-700">
          {isBaseline
            ? 'Baseline comparison mode: sensitive-information highlighting, review panel, data journey cards, and the learning log are removed.'
            : 'Draft a prompt below to inspect deterministic privacy flags, review illustrative policy consequences, and choose what to keep, redact, or replace before sending.'}
        </p>
      </div>

      {!isBaseline && <ProfileSelector />}

      <MessageList />

      <Composer />

      {!isBaseline && <LearningLog />}
    </div>
  );
};
