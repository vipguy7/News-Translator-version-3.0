import React from 'react';
import { Newspaper, Mic } from 'lucide-react';
import { ScriptType } from '../types';
import { UI_STRINGS_MY } from '../constants';

interface ScriptTypeSelectorProps {
  selectedType: ScriptType;
  onTypeChange: (type: ScriptType) => void;
}

const CONTENT_TYPE_OPTIONS = [
  {
    value: ScriptType.NEWS_POST,
    label: UI_STRINGS_MY.CONTENT_TYPE_NEWS_POST,
    desc: 'ဝဘ်ဆိုက်နှင့် သတင်းစာမျက်နှာများအတွက် တရားဝင်သတင်းရေးသားမှု စာသား (Formal News Reporting Text)',
    icon: Newspaper,
    iconStyle: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  {
    value: ScriptType.VIDEO_VOICEOVER,
    label: UI_STRINGS_MY.CONTENT_TYPE_VIDEO_VOICEOVER,
    desc: 'ရုပ်သံသတင်းနှင့် ဗီဒီယိုနောက်ခံအသံသွင်း ဖတ်ကြားရန် ဇာတ်ညွှန်း (Video News Reporting Script)',
    icon: Mic,
    iconStyle: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
];

const ScriptTypeSelector: React.FC<ScriptTypeSelectorProps> = ({
  selectedType,
  onTypeChange,
}) => {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-stone-800 font-sans">
        {UI_STRINGS_MY.CONTENT_TYPE_LABEL}
      </label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {CONTENT_TYPE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isSelected = selectedType === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onTypeChange(option.value)}
              aria-pressed={isSelected}
              className={`min-h-[76px] flex items-start text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-blue-50/70 border-blue-600 shadow-xs'
                  : 'bg-white border-stone-200 hover:bg-stone-50 hover:border-stone-300'
              }`}
            >
              <div className={`p-2.5 rounded-lg mr-3.5 border ${option.iconStyle} shrink-0`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="space-y-1 min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-stone-950 font-sans leading-snug">
                  {option.label}
                </p>
                <p className="text-xs text-stone-600 font-sans leading-relaxed">{option.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(ScriptTypeSelector);