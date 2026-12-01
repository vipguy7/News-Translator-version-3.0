import React, { useState } from 'react';
import MaterialIcon from './MaterialIcon';
import { UI_STRINGS_MY } from '../constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tempApiKey: string;
  setTempApiKey: (val: string) => void;
  onSaveApiKey: () => void;
  onClearCache: () => void;
  isSavingKey: boolean;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  tempApiKey,
  setTempApiKey,
  onSaveApiKey,
  onClearCache,
  isSavingKey,
}) => {
  const [showKey, setShowKey] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs flex justify-center items-end sm:items-center z-50 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-stone-200 rounded-t-2xl sm:rounded-[4px] shadow-xl overflow-hidden animate-fade-in max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-stone-50">
          <div className="flex items-center gap-2">
            <MaterialIcon name="key" size={20} className="text-blue-700" />
            <h3 id="settings-modal-title" className="text-lg font-bold text-stone-900 font-serif">
              ဆက်တင်များ (Settings)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[4px] text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 transition-colors cursor-pointer"
          >
            <MaterialIcon name="close" size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto font-sans">
          <p className="text-sm text-stone-700 leading-relaxed">
            စံသတ်မှတ်ချက်အရ အကောင့်တခုလျှင် <strong className="text-stone-900">တရက် အခမဲ့ (၃၀) ကြိမ်</strong>{' '}
            အသုံးပြုနိုင်ပါသည်။ ကန့်သတ်ချက်မရှိ သုံးစွဲလိုပါက ကိုယ်ပိုင် Gemini API Key ထည့်သွင်းအသုံးပြုနိုင်ပါသည်။
          </p>

          <div>
            <label htmlFor="custom-api-key" className="block text-xs font-semibold text-stone-700 mb-1.5">
              ကိုယ်ပိုင် Google Gemini API Key (Optional)
            </label>
            <div className="relative">
              <input
                id="custom-api-key"
                type={showKey ? 'text' : 'password'}
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                className="w-full min-h-[44px] bg-white border border-stone-300 rounded-[4px] pl-4 pr-11 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-blue-600 font-mono"
                placeholder="AIzaSy..."
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-stone-500 hover:text-stone-800 rounded-[4px] cursor-pointer"
              >
                <MaterialIcon name={showKey ? 'visibility_off' : 'visibility'} size={18} />
              </button>
            </div>
          </div>

          <div className="bg-stone-50 p-4 rounded-[4px] border border-stone-200 space-y-2">
            <h4 className="text-xs font-bold text-stone-900">
              အခမဲ့ Gemini API Key ရယူနည်း
            </h4>
            <ol className="list-decimal text-xs text-stone-700 pl-4 space-y-1.5 leading-relaxed">
              <li>
                Google AI Studio (
                <a
                  href="https://aistudio.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-700 hover:underline inline-flex items-center gap-0.5 font-medium"
                >
                  aistudio.google.com
                  <MaterialIcon name="open_in_new" size={14} />
                </a>
                ) သို့ သွားရောက်ပါ။
              </li>
              <li>&quot;Create API Key&quot; ကို နှိပ်ပြီး API Key အသစ်တခု ဖန်တီးပါ။</li>
              <li>ရရှိလာသော Key ကို ကူးယူ၍ အထက်ပါအကွက်တွင် ဖြည့်သွင်းသိမ်းဆည်းပါ။</li>
            </ol>
          </div>

          <div className="pt-2 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-stone-800">မှတ်သားထားသော Cache ရှင်းလင်းရန်</p>
              <p className="text-xs text-stone-500">သတင်းထုတ်လုပ်မှုအသစ်များ ရယူရန် ယာယီမှတ်ဉာဏ်ကို ရှင်းလင်းနိုင်ပါသည်။</p>
            </div>
            <button
              type="button"
              onClick={onClearCache}
              className="md2-btn md2-btn-outlined min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 rounded-[4px] text-xs font-medium cursor-pointer transition-colors shrink-0"
            >
              <MaterialIcon name="delete_outline" size={16} className="text-stone-600" />
              <span>Clear Cache</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 px-6 py-4 border-t border-stone-200 bg-stone-50">
          <button
            type="button"
            onClick={onClose}
            className="md2-btn md2-btn-outlined min-h-[40px] px-4 py-2 bg-white hover:bg-stone-100 border border-stone-300 text-stone-700 rounded-[4px] text-xs sm:text-sm font-semibold font-sans cursor-pointer transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onSaveApiKey}
            disabled={isSavingKey}
            className="md2-btn md2-btn-contained min-h-[40px] px-5 py-2 bg-[#1a1a1a] hover:bg-[#b41e1e] disabled:bg-stone-300 text-white rounded-[4px] text-xs sm:text-sm font-semibold font-sans cursor-pointer transition-colors shadow-xs"
          >
            {isSavingKey ? 'Saving...' : 'Save API Key'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
