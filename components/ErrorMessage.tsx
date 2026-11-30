import React from 'react';
import { AlertTriangle, Settings } from 'lucide-react';

interface ErrorMessageProps {
  message: string | null;
  onOpenSettings?: () => void;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onOpenSettings }) => {
  if (!message) return null;

  const lower = message.toLowerCase();
  const isQuotaError =
    lower.includes('quota') ||
    lower.includes('limit') ||
    lower.includes('429') ||
    lower.includes('exhausted') ||
    lower.includes('rate_limit') ||
    lower.includes('resource_exhausted');

  return (
    <div
      className="bg-red-50 border border-red-200 text-stone-800 p-4 sm:p-5 rounded-2xl shadow-xs animate-fade-in"
      role="alert"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div className="space-y-2 flex-1 min-w-0">
          <p className="font-bold font-serif text-red-900 text-sm">
            {isQuotaError
              ? 'လက်ရှိအခမဲ့အကြိမ်ရေ (သို့) API Quota ကန့်သတ်ချက် ပြည့်သွားပါသည်'
              : 'လုပ်ဆောင်ချက် အမှားအယွင်းရှိပါသည်'}
          </p>
          <p className="font-sans text-xs sm:text-sm text-stone-700 leading-relaxed break-words max-h-40 overflow-y-auto pr-1 select-text">
            {message}
          </p>

          {isQuotaError && (
            <div className="mt-3 p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2.5 font-sans text-xs text-amber-950 leading-relaxed">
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
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="cursor-pointer min-h-[40px] inline-flex items-center gap-1.5 bg-amber-700 hover:bg-amber-800 text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-xs transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5 shrink-0" />
                    <span>ကိုယ်ပိုင် API Key သတ်မှတ်ရန် Settings သို့သွားမည်</span>
                  </button>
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
