import React from 'react';
import { ScriptLength } from '../types';
import { UI_STRINGS_MY } from '../constants';

interface ScriptLengthSelectorProps {
  selectedLength: ScriptLength;
  onLengthChange: (length: ScriptLength) => void;
}

const ScriptLengthSelector: React.FC<ScriptLengthSelectorProps> = ({
  selectedLength,
  onLengthChange,
}) => {
  const lengthOptions = [
    { value: ScriptLength.STANDARD, label: UI_STRINGS_MY.SCRIPT_LENGTH_STANDARD },
    { value: ScriptLength.ONE_MINUTE, label: UI_STRINGS_MY.SCRIPT_LENGTH_ONE_MINUTE },
    { value: ScriptLength.FIVE_MINUTES, label: UI_STRINGS_MY.SCRIPT_LENGTH_FIVE_MINUTES },
    { value: ScriptLength.LONG_ARTICLE, label: UI_STRINGS_MY.SCRIPT_LENGTH_LONG_ARTICLE },
  ];

  return (
    <div className="space-y-2.5">
      <label className="block text-sm font-semibold text-stone-800 font-sans">
        {UI_STRINGS_MY.SCRIPT_LENGTH_LABEL}
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {lengthOptions.map((option) => {
          const isChecked = selectedLength === option.value;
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
                name="scriptLength"
                value={option.value}
                checked={isChecked}
                onChange={() => onLengthChange(option.value)}
              />
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default ScriptLengthSelector;