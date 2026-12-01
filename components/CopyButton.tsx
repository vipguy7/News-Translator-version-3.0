import React, { useState, useRef, useEffect } from 'react';
import { IosAnimatedCopyIcon, IosCheckIcon } from './IosSpinner';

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
  copiedLabel = 'ကူးယူပြီး',
  toastMessage = 'Clipboard သို့ ကူးယူပြီးပါပြီ။',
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
      onNotify?.('ကူးယူရန် စာသားမရှိသေးပါ။', 'info');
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
      onNotify?.('Clipboard သို့ ကူးယူ၍မရပါ။ Browser ခွင့်ပြုချက်ကို စစ်ဆေးပါ။', 'error');
    }
  };

  const baseStyles =
    variant === 'primary'
      ? copied
        ? 'min-h-[38px] px-3.5 py-1.5 bg-emerald-700 text-white rounded-[2px]'
        : 'min-h-[38px] px-3.5 py-1.5 bg-[#1a1a1a] hover:bg-[#b41e1e] text-white rounded-[2px]'
      : variant === 'inline'
        ? copied
          ? 'min-h-[32px] px-2.5 py-1 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-[2px]'
          : 'min-h-[32px] px-2.5 py-1 bg-white hover:bg-[#f7f5f0] border border-[#1a1a1a]/15 text-[#1a1a1a] rounded-[2px]'
        : copied
          ? 'min-h-[36px] px-3 py-1.5 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-[2px]'
          : 'min-h-[36px] px-3 py-1.5 bg-[#f7f5f0] hover:bg-[#1a1a1a]/10 border border-[#1a1a1a]/15 text-[#1a1a1a] rounded-[2px]';

  return (
    <button
      type="button"
      onClick={handleCopyClick}
      aria-label={ariaLabel || label}
      className={`copy-btn-interactive ios-pressable inline-flex items-center justify-center gap-1.5 text-xs font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${baseStyles} ${className}`}
    >
      {copied ? (
        <>
          <IosCheckIcon
            className={`w-3.5 h-3.5 shrink-0 ${variant === 'primary' ? 'text-white' : 'text-emerald-700'}`}
          />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <IosAnimatedCopyIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

export default CopyButton;
