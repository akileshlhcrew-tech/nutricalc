import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] no-print">
      {toasts.map((toast) => {
        const Icon = toast.type === 'warning' || toast.type === 'error' ? AlertTriangle : toast.type === 'info' ? Info : CheckCircle2;
        const color =
          toast.type === 'error'
            ? 'border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            : toast.type === 'warning'
            ? 'border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200'
            : toast.type === 'info'
            ? 'border-sky-300 dark:border-sky-800 text-sky-800 dark:text-sky-200'
            : 'border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200';

        return (
          <div
            key={toast.id}
            role="status"
            className={`rounded-xl border bg-white dark:bg-[#111A2E] shadow-lg px-4 py-3 flex items-start gap-2.5 text-sm ${color}`}
          >
            <Icon className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="flex-1 text-slate-800 dark:text-slate-100 text-xs leading-relaxed">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
