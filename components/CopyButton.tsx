import React, { useState, useRef, useEffect } from 'react';
import MaterialIcon from './MaterialIcon';

export interface CopyButtonProps {
  textToCopy: string;
  label?: string;
  copiedLabel?: string;
  toastMessage?: string;
  onNotify?: (message: string, type?: 'success' | 'error' | 'info') => void;
  variant?: 'primary' | 'subtle' | 'inline';
  className?: string;
  ariaLabel?: string;
}

async function writeTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below if Clipboard API is restricted
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

const CopyButton: React.FC<CopyButtonProps> = ({
  textToCopy,
  label = 'Copy',
  copiedLabel = 'Copied',
  toastMessage = 'Copied to clipboard!',
  onNotify,
  variant = 'subtle',
  className = '',
  ariaLabel,
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyClick = async () => {
    if (!textToCopy.trim()) {
      onNotify?.('No text to copy yet.', 'info');
      return;
    }

    const ok = await writeTextToClipboard(textToCopy);
    if (ok) {
      setCopied(true);
      onNotify?.(toastMessage, 'success');
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } else {
      onNotify?.('Failed to copy to clipboard.', 'error');
    }
  };

  const baseStyles =
    variant === 'primary'
      ? copied
        ? 'min-h-[38px] px-3.5 py-1.5 bg-emerald-700 text-white rounded-[4px] shadow-xs'
        : 'min-h-[38px] px-3.5 py-1.5 bg-[#1a1a1a] hover:bg-[#b41e1e] text-white rounded-[4px] shadow-xs'
      : variant === 'inline'
        ? copied
          ? 'min-h-[32px] px-2.5 py-1 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-[4px]'
          : 'min-h-[32px] px-2.5 py-1 bg-white hover:bg-stone-50 border border-[#1a1a1a]/15 text-[#1a1a1a] rounded-[4px]'
        : copied
          ? 'min-h-[36px] px-3 py-1.5 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-[4px]'
          : 'min-h-[36px] px-3 py-1.5 bg-[#f7f5f0] hover:bg-stone-200 border border-[#1a1a1a]/15 text-[#1a1a1a] rounded-[4px]';

  return (
    <button
      type="button"
      onClick={handleCopyClick}
      aria-label={ariaLabel || label}
      className={`md2-btn inline-flex items-center justify-center gap-1.5 text-xs font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${baseStyles} ${className}`}
    >
      {copied ? (
        <>
          <MaterialIcon
            name="check"
            size={16}
            className={variant === 'primary' ? 'text-white' : 'text-emerald-700'}
          />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <MaterialIcon name="content_copy" size={16} />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

export default CopyButton;
