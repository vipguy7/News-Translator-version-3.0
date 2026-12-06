import React, { useState, useId } from 'react';
import MaterialIcon from './MaterialIcon';
import { MaterialButton, MaterialDialog } from './MaterialUI';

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
  const apiKeyInputId = useId();

  return (
    <MaterialDialog
      isOpen={isOpen}
      onClose={onClose}
      titleId="settings-modal-title"
      title="ဆက်တင်များ (Settings)"
      icon="key"
      iconClassName="text-blue-700"
      maxWidthClass="max-w-lg"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5">
          <MaterialButton variant="outlined" size="md" onClick={onClose}>
            <span>Close</span>
          </MaterialButton>
          <MaterialButton
            variant="filled"
            size="md"
            loading={isSavingKey}
            loadingLabel="Saving API key"
            onClick={onSaveApiKey}
          >
            <span>{isSavingKey ? 'Saving...' : 'Save API Key'}</span>
          </MaterialButton>
        </div>
      }
    >
      <div className="p-5 sm:p-6 space-y-5 font-sans">
        <p className="text-sm text-[#1a1a1a]/80 leading-relaxed">
          စံသတ်မှတ်ချက်အရ အကောင့်တခုလျှင် <strong className="text-[#1a1a1a]">တရက် အခမဲ့ (၃၀) ကြိမ်</strong>{' '}
          အသုံးပြုနိုင်ပါသည်။ ကန့်သတ်ချက်မရှိ သုံးစွဲလိုပါက ကိုယ်ပိုင် Gemini API Key ထည့်သွင်းအသုံးပြုနိုင်ပါသည်။
        </p>

        <div className="space-y-1.5">
          <label htmlFor={apiKeyInputId} className="block text-xs font-semibold text-[#1a1a1a]/80">
            ကိုယ်ပိုင် Google Gemini API Key (Optional)
          </label>
          <div className="m3-field-group flex items-center pl-3.5 pr-1.5 gap-2">
            <input
              id={apiKeyInputId}
              type={showKey ? 'text' : 'password'}
              value={tempApiKey}
              onChange={(e) => setTempApiKey(e.target.value)}
              className="w-full min-h-[44px] bg-transparent border-0 py-2 text-sm text-[#1a1a1a] placeholder-[#1a1a1a]/35 focus:outline-none font-mono"
              placeholder="AIzaSy..."
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center text-[#1a1a1a]/60 hover:text-[#1a1a1a] rounded-lg hover:bg-[#f4f1ea] cursor-pointer transition-colors"
            >
              <MaterialIcon name={showKey ? 'visibility_off' : 'visibility'} size={18} />
            </button>
          </div>
        </div>

        <div className="bg-[#f9f7f3] p-4 rounded-[12px] border border-[#1a1a1a]/12 space-y-2">
          <h4 className="text-xs font-bold text-[#1a1a1a]">အခမဲ့ Gemini API Key ရယူနည်း</h4>
          <ol className="list-decimal text-xs text-[#1a1a1a]/75 pl-4 space-y-1.5 leading-relaxed">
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

        <div className="pt-3 border-t border-[#1a1a1a]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#1a1a1a]">မှတ်သားထားသော Cache ရှင်းလင်းရန်</p>
            <p className="text-xs text-[#1a1a1a]/60">
              သတင်းထုတ်လုပ်မှုအသစ်များ ရယူရန် ယာယီမှတ်ဉာဏ်ကို ရှင်းလင်းနိုင်ပါသည်။
            </p>
          </div>
          <MaterialButton
            variant="outlined"
            size="sm"
            icon="delete_outline"
            onClick={onClearCache}
            className="shrink-0"
          >
            <span>Clear Cache</span>
          </MaterialButton>
        </div>
      </div>
    </MaterialDialog>
  );
};

export default SettingsModal;
