import { createContext, useCallback, useContext, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: { icon: CheckCircle2, border: 'border-emerald-500/40', bg: 'bg-[#071f1d]/95', text: 'text-emerald-300' },
  error: { icon: ShieldAlert, border: 'border-red-500/45', bg: 'bg-[#1f0a10]/95', text: 'text-red-300' },
  warning: { icon: AlertTriangle, border: 'border-amber-500/45', bg: 'bg-[#1f1607]/95', text: 'text-amber-300' },
  alert: { icon: ShieldAlert, border: 'border-red-500/60', bg: 'bg-[#2a0b12]/95', text: 'text-red-200' },
  info: { icon: Info, border: 'border-cyan-500/40', bg: 'bg-[#071b2b]/95', text: 'text-cyan-300' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = 'info', duration = 4500 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [{ id, title, message, type }, ...prev].slice(0, 5));
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
      return id;
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-[9999] flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      >
        {toasts.map((toast) => {
          const style = ICONS[toast.type] || ICONS.info;
          const Icon = style.icon;
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto animate-slide-in-right flex items-start gap-3 rounded-xl border p-3.5 shadow-2xl backdrop-blur-md ${style.bg} ${style.border}`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.text}`} />
              <div className="min-w-0 flex-1">
                {toast.title && <p className="text-sm font-semibold text-white">{toast.title}</p>}
                {toast.message && <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{toast.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
