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

  const iconBadge =
    toast.type === 'error'
      ? 'bg-red-500/20 text-red-200'
      : toast.type === 'info'
        ? 'bg-blue-400/20 text-blue-200'
        : 'bg-emerald-500/20 text-emerald-200';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:max-w-md z-50 m3-surface-enter pointer-events-none"
    >
      <div className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-[12px] bg-[#1a1a1a] text-[#fdfcfb] shadow-xl border border-white/10">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${iconBadge}`}
        >
          {toast.type === 'error' ? (
            <MaterialIcon name="error_outline" size={18} />
          ) : toast.type === 'info' ? (
            <MaterialIcon name="info" size={18} />
          ) : (
            <MaterialIcon name="check" size={18} />
          )}
        </div>

        <p className="text-xs sm:text-sm font-sans font-medium leading-snug flex-1">
          {toast.message}
        </p>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close notification"
          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-white/10 text-white/75 transition-colors cursor-pointer shrink-0"
        >
          <MaterialIcon name="close" size={18} />
        </button>
      </div>
    </div>
  );
};

export default ToastBanner;
