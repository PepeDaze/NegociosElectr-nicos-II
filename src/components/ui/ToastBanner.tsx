import React, { useEffect } from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useErp } from '../../context/ErpContext';

export const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useErp();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(dismissToast, 3600);
    return () => clearTimeout(timer);
  }, [toast, dismissToast]);

  if (!toast) return null;

  const Icon =
    toast.tone === 'warning' ? AlertTriangle : toast.tone === 'info' ? Info : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl border border-white/10 max-w-md"
    >
      <Icon className="w-5 h-5 text-primary-fixed shrink-0" />
      <span className="text-sm font-medium leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Cerrar notificación"
        className="ml-1 p-1 rounded hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
