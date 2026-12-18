import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface FeedbackMessage {
  type: 'success' | 'error';
  text: string;
}

interface ToastItem extends FeedbackMessage {
  id: number;
}

interface ToastContextValue {
  showToast: (type: 'success' | 'error', text: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: 'success' | 'error', text: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
      setTimeout(() => {
        dismiss(id);
      }, 4200);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      >
        {toasts.map((t) => {
          const isSuccess = t.type === 'success';
          return (
            <div
              key={t.id}
              role="status"
              className={`pointer-events-auto animate-toast-in flex items-start justify-between gap-3 px-4 py-3.5 rounded-xl border shadow-2xl text-sm backdrop-blur-xl ${
                isSuccess
                  ? 'bg-[#181A1F]/95 border-white/20 text-zinc-100'
                  : 'bg-rose-950/95 border-rose-500/40 text-rose-100'
              }`}
            >
              <div className="flex items-start gap-2.5 pt-0.5">
                {isSuccess ? (
                  <CheckCircle2 className="w-4 h-4 text-zinc-200 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span className="leading-snug font-medium">{t.text}</span>
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-md text-zinc-400 hover:text-white transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

export function FeedbackBanner({
  message,
  onDismiss,
}: {
  message: FeedbackMessage | null;
  onDismiss?: () => void;
}) {
  if (!message) return null;

  const isSuccess = message.type === 'success';
  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-toast-in flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${
        isSuccess
          ? 'bg-white/[0.06] border-white/20 text-zinc-100'
          : 'bg-rose-500/15 border-rose-400/35 text-rose-100'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="w-4 h-4 text-zinc-200 shrink-0" aria-hidden="true" />
        ) : (
          <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" aria-hidden="true" />
        )}
        <span className="font-medium">{message.text}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="text-zinc-400 hover:text-white p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
