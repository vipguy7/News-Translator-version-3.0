import React from 'react';
import MaterialIcon from './MaterialIcon';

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
      ? 'bg-white border-red-200 text-red-950'
      : toast.type === 'info'
        ? 'bg-white border-blue-200 text-stone-900'
        : 'bg-white border-emerald-200 text-stone-900';

  const iconBadge =
    toast.type === 'error'
      ? 'bg-red-100 text-red-600'
      : toast.type === 'info'
        ? 'bg-blue-100 text-blue-600'
        : 'bg-emerald-100 text-emerald-700';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-4 left-4 sm:left-auto sm:max-w-md z-50 animate-fade-in pointer-events-none"
    >
      <div
        className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-[4px] border shadow-md ${styles}`}
      >
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${iconBadge}`}
        >
          {toast.type === 'error' ? (
            <MaterialIcon name="error_outline" size={18} className="shrink-0" />
          ) : toast.type === 'info' ? (
            <MaterialIcon name="info" size={18} className="shrink-0" />
          ) : (
            <MaterialIcon name="check" size={18} className="text-emerald-700 shrink-0" />
          )}
        </div>

        <p className="text-xs sm:text-sm font-sans font-medium leading-snug flex-1">
          {toast.message}
        </p>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close notification"
          className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-[4px] hover:bg-stone-100 text-stone-500 transition-colors cursor-pointer shrink-0"
        >
          <MaterialIcon name="close" size={18} />
        </button>
      </div>
    </div>
  );
};

export default ToastBanner;
