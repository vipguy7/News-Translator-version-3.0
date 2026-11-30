import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastBannerProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const styles =
    toast.type === 'error'
      ? 'bg-red-50 border-red-200 text-red-900'
      : toast.type === 'info'
        ? 'bg-blue-50 border-blue-200 text-blue-900'
        : 'bg-emerald-50 border-emerald-200 text-emerald-900';

  const Icon =
    toast.type === 'error'
      ? AlertTriangle
      : toast.type === 'info'
        ? Info
        : CheckCircle2;

  const iconColor =
    toast.type === 'error'
      ? 'text-red-600'
      : toast.type === 'info'
        ? 'text-blue-600'
        : 'text-emerald-600';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 animate-fade-in"
    >
      <div
        className={`flex items-start gap-3 px-4 py-3.5 rounded-xl border shadow-lg ${styles}`}
      >
        <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
        <p className="text-sm font-sans leading-relaxed flex-1">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close notification"
          className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg hover:bg-black/5 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ToastBanner;
