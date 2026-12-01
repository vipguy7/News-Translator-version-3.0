import React, { useState } from 'react';
import MaterialIcon from './MaterialIcon';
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
    iconName: 'article',
  },
  {
    value: ScriptType.VIDEO_VOICEOVER,
    label: UI_STRINGS_MY.CONTENT_TYPE_VIDEO_VOICEOVER,
    desc: 'ရုပ်သံသတင်းနှင့် ဗီဒီယိုနောက်ခံအသံသွင်း ဖတ်ကြားရန် ဇာတ်ညွှန်း (Video News Reporting Script)',
    iconName: 'mic',
  },
];

const ScriptTypeSelector: React.FC<ScriptTypeSelectorProps> = ({
  selectedType,
  onTypeChange,
}) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-sm font-semibold text-stone-800 font-sans">
          {UI_STRINGS_MY.CONTENT_TYPE_LABEL}
        </label>
        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          aria-expanded={showDetails}
          className="text-xs font-sans font-medium text-stone-500 hover:text-stone-800 inline-flex items-center gap-1 cursor-pointer py-0.5"
        >
          <span>{showDetails ? 'Hide Details' : 'Details'}</span>
          <MaterialIcon name={showDetails ? 'expand_less' : 'expand_more'} size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {CONTENT_TYPE_OPTIONS.map((option) => {
          const isSelected = selectedType === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onTypeChange(option.value)}
              aria-pressed={isSelected}
              className={`ios-pressable min-h-[56px] flex items-center text-left px-4 py-3 rounded-[4px] border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#f7f5f0] border-[#b41e1e]'
                  : 'bg-white border-[#1a1a1a]/12 hover:bg-[#f7f5f0]/70 hover:border-[#1a1a1a]/25'
              }`}
            >
              <div
                className={`p-2 rounded-[4px] mr-3 border shrink-0 flex items-center justify-center ${
                  isSelected
                    ? 'bg-[#1a1a1a] border-[#1a1a1a] text-white'
                    : 'bg-[#f7f5f0] border-[#1a1a1a]/12 text-[#1a1a1a]/70'
                }`}
              >
                <MaterialIcon name={option.iconName} size={18} />
              </div>
              <div className="space-y-1 min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-[#1a1a1a] font-sans leading-snug">
                  {option.label}
                </p>
                {showDetails && (
                  <p className="text-xs text-[#1a1a1a]/65 font-sans leading-relaxed animate-fade-in">
                    {option.desc}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(ScriptTypeSelector);