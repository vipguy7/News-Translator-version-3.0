import React from 'react';
import MaterialIcon from './MaterialIcon';
import { MaterialButton } from './MaterialUI';

interface ErrorMessageProps {
  message: string | null;
  onOpenSettings?: () => void;
  onSwitchToCopiedText?: () => void;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  onOpenSettings,
  onSwitchToCopiedText,
}) => {
  if (!message) return null;

  const lower = message.toLowerCase();
  const isQuotaError =
    lower.includes('quota') ||
    lower.includes('limit') ||
    lower.includes('429') ||
    lower.includes('exhausted') ||
    lower.includes('rate_limit') ||
    lower.includes('resource_exhausted');

  const isUrlFetchError =
    lower.includes('copied text') ||
    lower.includes('403') ||
    lower.includes('forbidden') ||
    lower.includes('ဝဘ်ဆိုက်မှ') ||
    lower.includes('ဝဘ်စာမျက်နှာမှ');

  return (
    <div
      className="bg-red-50 border border-red-200 text-[#1a1a1a] p-4 sm:p-5 rounded-[12px] m3-surface-enter"
      role="alert"
    >
      <div className="flex items-start gap-3">
        <MaterialIcon name="warning" size={20} className="text-red-600 shrink-0 mt-0.5" />
        <div className="space-y-2 flex-1 min-w-0">
          <p className="font-bold font-serif text-red-900 text-sm">
            {isQuotaError
              ? 'လက်ရှိအခမဲ့အကြိမ်ရေ (သို့) API Quota ကန့်သတ်ချက် ပြည့်သွားပါသည်'
              : isUrlFetchError
                ? 'ဝဘ်ဆိုက်မှ စာသားတိုက်ရိုက်ဆွဲယူမှုကို ကန့်သတ်ထားပါသည်'
                : 'လုပ်ဆောင်ချက် အမှားအယွင်းရှိပါသည်'}
          </p>
          <p className="font-sans text-xs sm:text-sm text-[#1a1a1a]/80 leading-relaxed break-words max-h-40 overflow-y-auto pr-1 select-text">
            {message}
          </p>

          {isUrlFetchError && onSwitchToCopiedText && (
            <div className="pt-1">
              <MaterialButton
                variant="tonal"
                size="sm"
                icon="content_paste"
                onClick={onSwitchToCopiedText}
                className="bg-white border border-red-200 text-[#b41e1e] hover:bg-red-100/50"
              >
                <span>Switch to Copied Text</span>
              </MaterialButton>
            </div>
          )}

          {isQuotaError && (
            <div className="mt-3 p-4 bg-amber-50 border border-amber-200 rounded-[10px] space-y-2.5 font-sans text-xs text-amber-950 leading-relaxed">
              <p className="font-bold">ဖြေရှင်းရန် နည်းလမ်းများ (Instructions to solve)</p>
              <ul className="list-disc pl-4 space-y-1.5">
                <li>
                  <strong>၁ မိနစ်ခန့် စောင့်ဆိုင်းပါ-</strong> Standard အခမဲ့ API Limit သည် တစ်မိနစ်လျှင် ပြန်လည်သက်တမ်းတိုးပေးသည့်အတွက် ခေတ္တစောင့်ပြီး ထပ်မံလုပ်ဆောင်နိုင်ပါသည်။
                </li>
                <li>
                  <strong>ကိုယ်ပိုင် API Key ထည့်သွင်းအသုံးပြုပါ-</strong> အကန့်အသတ်မရှိ မြန်ဆန်စွာ အသုံးပြုနိုင်ရန် Settings တွင် သင်၏ကိုယ်ပိုင် Google AI Studio API Key ကို ထည့်သွင်းနိုင်ပါသည်။
                </li>
              </ul>
              {onOpenSettings && (
                <div className="pt-1">
                  <MaterialButton
                    variant="filled"
                    size="sm"
                    icon="settings"
                    onClick={onOpenSettings}
                    className="bg-amber-700 hover:bg-amber-800"
                  >
                    <span>Open Settings</span>
                  </MaterialButton>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;
