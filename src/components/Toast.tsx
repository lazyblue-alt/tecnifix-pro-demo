'use client';

import { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div className="no-print fixed right-4 bottom-20 left-4 z-50 flex justify-center sm:right-6 sm:bottom-6 sm:left-auto sm:justify-end">
      <div
        role="status"
        className="flex max-w-sm items-center gap-2.5 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        <span className="flex-1">{message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md p-0.5 text-slate-400 hover:text-white"
          aria-label="Cerrar aviso"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
