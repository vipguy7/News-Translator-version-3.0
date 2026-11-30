import React from 'react';
import { ScriptTone } from '../types';
import { UI_STRINGS_MY } from '../constants';

interface ScriptToneSelectorProps {
  selectedTone: ScriptTone;
  onToneChange: (tone: ScriptTone) => void;
}

const ScriptToneSelector: React.FC<ScriptToneSelectorProps> = ({
  selectedTone,
  onToneChange,
}) => {
  const toneOptions = [
    { value: ScriptTone.FORMAL, label: UI_STRINGS_MY.SCRIPT_TONE_FORMAL },
    { value: ScriptTone.FRIENDLY, label: UI_STRINGS_MY.SCRIPT_TONE_FRIENDLY },
    { value: ScriptTone.URGENT, label: UI_STRINGS_MY.SCRIPT_TONE_URGENT },
    { value: ScriptTone.INVESTIGATIVE, label: UI_STRINGS_MY.SCRIPT_TONE_INVESTIGATIVE },
  ];

  return (
    <div className="space-y-2.5">
      <label className="block text-sm font-semibold text-stone-800 font-sans">
        {UI_STRINGS_MY.SCRIPT_TONE_LABEL}
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {toneOptions.map((option) => {
          const isChecked = selectedTone === option.value;
          return (
            <label
              key={option.value}
              className={`min-h-[44px] flex items-center gap-2.5 px-3.5 py-2 rounded-xl border cursor-pointer transition-colors font-sans text-xs sm:text-sm ${
                isChecked
                  ? 'bg-blue-50 border-blue-600 text-blue-900 font-semibold'
                  : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <input
                type="radio"
                className="h-4 w-4 text-blue-600 border-stone-300 focus:ring-blue-600"
                name="scriptTone"
                value={option.value}
                checked={isChecked}
                onChange={() => onToneChange(option.value)}
              />
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(ScriptToneSelector);