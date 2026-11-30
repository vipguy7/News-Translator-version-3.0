import React from 'react';
import { Newspaper, Zap, AlertCircle, HelpCircle, FileCheck, Award } from 'lucide-react';
import { ScriptType } from '../types';
import { UI_STRINGS_MY } from '../constants';

interface ScriptTypeSelectorProps {
  selectedType: ScriptType;
  onTypeChange: (type: ScriptType) => void;
}

const TYPE_OPTIONS = [
  {
    value: ScriptType.BREAKING_NEWS,
    label: 'မြေပြင်သတင်းဦး (Spot / Breaking News)',
    desc: 'ဖြစ်ပွားဆဲ ဖြစ်ရပ်များကို ချက်ချင်းလက်ငင်း ဦးစားပေးထုတ်လွှင့်ရန်ပုံစံ',
    icon: Zap,
    color: 'text-amber-700 bg-amber-50 border-amber-200',
  },
  {
    value: ScriptType.NEWS_ARTICLE,
    label: 'သတင်းဆောင်းပါး (News Feature / Article)',
    desc: 'နောက်ခံအကြောင်းခြင်းရာများနှင့် အချက်အလက်များ ပြည့်ပြည့်စုံစုံ ပါဝင်သော ဆောင်းပါးရှည်',
    icon: Newspaper,
    color: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  {
    value: ScriptType.EDITORIAL,
    label: 'အယ်ဒီတာ့အာဘော် (Editorial / Opinion)',
    desc: 'သတင်းဌာန၏ တရားဝင် သဘောထားနှင့် သုံးသပ်ဝေဖန်ချက်',
    icon: Award,
    color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  },
  {
    value: ScriptType.INVESTIGATIVE,
    label: 'စုံစမ်းစစ်ဆေးမှုသတင်း (Investigative Report)',
    desc: 'မြေပြင်အဖြစ်မှန်၊ စာရွက်စာတမ်းများနှင့် အခိုင်အမာသက်သေများဖြင့် နက်ရှိုင်းစွာ ဖော်ထုတ်ခြင်း',
    icon: AlertCircle,
    color: 'text-red-700 bg-red-50 border-red-200',
  },
  {
    value: ScriptType.INTERVIEW,
    label: 'အင်တာဗျူး သတင်း (Interview Feature)',
    desc: 'ကာယကံရှင်များ၏ တိုက်ရိုက်ပြောစကားနှင့် မေးမြန်းချက်များ အမေးအဖြေပြုစုပုံစံ',
    icon: HelpCircle,
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  {
    value: ScriptType.PRESS_RELEASE,
    label: 'သတင်းထုတ်ပြန်ချက် (Press Release)',
    desc: 'အဖွဲ့အစည်းများ၏ သတင်းထုတ်ပြန်ချက်နှင့် တရားဝင်သဘောထား ထုတ်လွှင့်မှုပုံစံ',
    icon: FileCheck,
    color: 'text-sky-700 bg-sky-50 border-sky-200',
  },
];

const ScriptTypeSelector: React.FC<ScriptTypeSelectorProps> = ({
  selectedType,
  onTypeChange,
}) => {
  return (
    <div className="pt-4 border-t border-stone-200 space-y-3">
      <label className="flex items-center gap-2 text-sm font-semibold text-stone-800 font-sans">
        <Newspaper className="w-4 h-4 text-stone-600 shrink-0" />
        <span>{UI_STRINGS_MY.SCRIPT_TYPE_LABEL}</span>
      </label>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {TYPE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isSelected = selectedType === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onTypeChange(option.value)}
              aria-pressed={isSelected}
              className={`min-h-[72px] flex items-start text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-blue-50/70 border-blue-600 shadow-xs'
                  : 'bg-white border-stone-200 hover:bg-stone-50 hover:border-stone-300'
              }`}
            >
              <div className={`p-2 rounded-lg mr-3 border ${option.color} shrink-0`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="space-y-1 min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-stone-900 font-sans leading-snug">
                  {option.label}
                </p>
                <p className="text-xs text-stone-600 font-sans leading-relaxed">
                  {option.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(ScriptTypeSelector);