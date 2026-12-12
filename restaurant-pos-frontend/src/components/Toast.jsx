import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const STYLES = {
  success: {
    container: 'bg-white border-emerald-200 text-slate-800',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />,
  },
  error: {
    container: 'bg-white border-red-200 text-slate-800',
    icon: <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />,
  },
  info: {
    container: 'bg-white border-slate-200 text-slate-800',
    icon: <Info className="w-4 h-4 text-orange-500 shrink-0" />,
  },
};

export default function Toast({ toast, onClose, duration = 4000 }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [toast, duration, onClose]);

  if (!toast?.message) return null;

  const current = STYLES[toast.type] || STYLES.info;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <div
        role="alert"
        className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-lg transition-all ${current.container}`}
      >
        <div className="mt-0.5">{current.icon}</div>
        <p className="text-xs font-medium leading-relaxed flex-1">{toast.message}</p>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
