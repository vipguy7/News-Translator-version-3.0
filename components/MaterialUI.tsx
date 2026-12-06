import React, { useEffect } from 'react';
import MaterialIcon from './MaterialIcon';
import { MaterialCircularProgress } from './MaterialProgress';

export type MaterialButtonVariant = 'filled' | 'primary' | 'tonal' | 'outlined' | 'text';
export type MaterialButtonSize = 'sm' | 'md' | 'lg';

interface MaterialButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: MaterialButtonVariant;
  size?: MaterialButtonSize;
  icon?: string;
  iconFilled?: boolean;
  iconClassName?: string;
  loading?: boolean;
  loadingLabel?: string;
  ref?: React.Ref<HTMLButtonElement>;
}

const VARIANT_CLASSES: Record<MaterialButtonVariant, string> = {
  filled: 'm3-btn-filled',
  primary: 'm3-btn-primary',
  tonal: 'm3-btn-tonal',
  outlined: 'm3-btn-outlined',
  text: 'm3-btn-text',
};

const SIZE_CLASSES: Record<MaterialButtonSize, string> = {
  sm: 'min-h-[36px] px-3 py-1.5 text-xs',
  md: 'min-h-[42px] px-4 py-2 text-xs sm:text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-sm sm:text-base',
};

export const MaterialButton: React.FC<MaterialButtonProps> = ({
  variant = 'outlined',
  size = 'md',
  icon,
  iconFilled = false,
  iconClassName = '',
  loading = false,
  loadingLabel = 'Processing',
  disabled,
  className = '',
  children,
  type = 'button',
  ref,
  ...rest
}) => {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`m3-btn ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading ? (
        <MaterialCircularProgress
          size={size === 'sm' ? 14 : 16}
          className={variant === 'filled' || variant === 'primary' ? 'text-white' : 'text-[#b41e1e]'}
          label={loadingLabel}
        />
      ) : (
        icon && <MaterialIcon name={icon} size={size === 'sm' ? 16 : 18} filled={iconFilled} className={iconClassName} />
      )}
      {children}
    </button>
  );
};

interface MaterialCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'elevated' | 'outlined' | 'tonal';
}

export const MaterialCard: React.FC<MaterialCardProps> = ({
  variant = 'outlined',
  className = '',
  children,
  ...rest
}) => {
  const variantClass =
    variant === 'tonal'
      ? 'm3-surface-tonal'
      : variant === 'elevated'
        ? 'm3-surface-card shadow-sm'
        : 'm3-surface-card';

  return (
    <div className={`${variantClass} ${className}`} {...rest}>
      {children}
    </div>
  );
};

interface MaterialSwitchProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  id?: string;
}

export const MaterialSwitch: React.FC<MaterialSwitchProps> = ({
  checked,
  onChange,
  label,
  id,
}) => {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="group inline-flex items-center gap-3 min-h-[44px] cursor-pointer text-left"
    >
      <span
        className={`relative inline-flex items-center w-[50px] h-[28px] rounded-full border transition-colors duration-200 shrink-0 ${
          checked
            ? 'bg-[#b41e1e] border-[#b41e1e]'
            : 'bg-[#ece7dd] border-[#1a1a1a]/25'
        }`}
      >
        <span
          className={`inline-flex items-center justify-center rounded-full shadow-xs transition-all duration-200 ${
            checked
              ? 'w-5 h-5 translate-x-[25px] bg-white text-[#b41e1e]'
              : 'w-4 h-4 translate-x-[5px] bg-[#1a1a1a]/65 text-white'
          }`}
        >
          {checked && <MaterialIcon name="check" size={14} weight={600} />}
        </span>
      </span>
      <span className="text-sm font-semibold text-[#1a1a1a] font-sans group-hover:text-[#b41e1e] transition-colors">
        {label}
      </span>
    </button>
  );
};

interface MaterialDialogProps {
  isOpen: boolean;
  onClose?: () => void;
  titleId: string;
  title: React.ReactNode;
  subtitle?: string;
  icon?: string;
  iconClassName?: string;
  headerRight?: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const MaterialDialog: React.FC<MaterialDialogProps> = ({
  isOpen,
  onClose,
  titleId,
  title,
  subtitle,
  icon,
  iconClassName = 'text-[#b41e1e]',
  headerRight,
  footer,
  maxWidthClass = 'max-w-2xl',
  children,
}) => {
  useEffect(() => {
    if (!isOpen || !onClose) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-[#1a1a1a]/48 backdrop-blur-xs flex justify-center items-end sm:items-center z-50 p-0 sm:p-4 m3-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (onClose && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`w-full ${maxWidthClass} bg-[#fdfcfb] border border-[#1a1a1a]/14 rounded-t-[24px] sm:rounded-[20px] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] m3-surface-enter`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#1a1a1a]/12 bg-[#f9f7f3]">
          <div className="flex items-start sm:items-center justify-between gap-3 w-full sm:w-auto">
            <div className="space-y-0.5 min-w-0">
              <h3
                id={titleId}
                className="text-lg font-bold font-serif text-[#1a1a1a] flex items-center gap-2"
              >
                {icon && <MaterialIcon name={icon} size={20} className={iconClassName} />}
                <span className="truncate">{title}</span>
              </h3>
              {subtitle && <p className="text-xs text-[#1a1a1a]/65 font-sans">{subtitle}</p>}
            </div>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="sm:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#1a1a1a]/60 hover:text-[#1a1a1a] hover:bg-[#ece7dd] transition-colors cursor-pointer shrink-0"
              >
                <MaterialIcon name="close" size={20} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerRight}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="hidden sm:flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#1a1a1a]/60 hover:text-[#1a1a1a] hover:bg-[#ece7dd] transition-colors cursor-pointer shrink-0"
              >
                <MaterialIcon name="close" size={20} />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">{children}</div>

        {footer && (
          <div className="px-5 sm:px-6 py-4 border-t border-[#1a1a1a]/12 bg-[#f9f7f3] shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
