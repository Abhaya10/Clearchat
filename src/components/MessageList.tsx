import React from 'react';
import { useClearChatStore } from '../state/store';
import { DataJourneyCard } from './DataJourneyCard';
import { SentMessageWithChips } from './HighlightedText';

export const MessageList: React.FC = () => {
  const messages = useClearChatStore((s) => s.messages);
  const condition = useClearChatStore((s) => s.condition);
  const clearChatMessages = useClearChatStore((s) => s.clearChatMessages);

  if (messages.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-sand-border bg-white/80 p-6 text-center">
        <p className="text-sm font-semibold text-slate-900">No messages sent yet</p>
        <p className="mt-1 text-xs text-slate-600">
          {condition === 'baseline'
            ? 'Baseline mode is active. Type a message or load a demo scenario below to interact with the simulated assistant.'
            : 'Type a message or load scenario S1, S2, or S3 below to inspect live rule-based detections before sending.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-600">
          Conversation Transcript ({messages.length / 2} turn{messages.length === 2 ? '' : 's'})
        </h2>
        <button
          type="button"
          onClick={clearChatMessages}
          className="rounded-md border border-sand-border bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-sand-muted"
        >
          Clear transcript
        </button>
      </div>

      <div className="space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <article
              key={msg.id}
              className={`rounded-card border p-4 shadow-sm ${
                isUser
                  ? 'border-teal-primary/25 bg-white'
                  : 'border-sand-border bg-teal-light/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  className={`font-bold ${isUser ? 'text-teal-primary' : 'text-slate-900'}`}
                >
                  {isUser ? 'You (Submitted Prompt)' : 'Simulated reply'}
                </span>
                <time dateTime={msg.timestamp} className="text-slate-500">
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
              </div>

              <div className="mt-2 text-sm text-slate-900">
                {isUser ? (
                  <SentMessageWithChips text={msg.content} />
                ) : (
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                )}
              </div>

              {isUser && condition !== 'baseline' && msg.dataJourney && (
                <DataJourneyCard journey={msg.dataJourney} />
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
