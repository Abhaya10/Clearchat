import React, { useEffect } from 'react';
import { useClearChatStore } from '../state/store';
import { CloseIcon } from './Icons';

export const ToastContainer: React.FC = () => {
  const toasts = useClearChatStore((s) => s.toasts);
  const dismissToast = useClearChatStore((s) => s.dismissToast);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((t) =>
      window.setTimeout(() => {
        dismissToast(t.id);
      }, 6000)
    );
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [toasts, dismissToast]);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const toneClasses =
          toast.tone === 'success'
            ? 'border-teal-primary bg-white text-slate-900'
            : toast.tone === 'warning'
              ? 'border-highlight-amber bg-highlight-amberBg text-highlight-amberText'
              : 'border-sand-border bg-white text-slate-900';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-card border-2 p-3 shadow-lg ${toneClasses}`}
          >
            <p className="text-sm font-medium leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 rounded p-1 text-slate-600 hover:bg-sand-muted hover:text-slate-900"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
