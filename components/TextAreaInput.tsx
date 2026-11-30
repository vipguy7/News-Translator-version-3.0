import React from 'react';
import { UI_STRINGS_MY } from '../constants';

interface TextAreaInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
}

const TextAreaInput: React.FC<TextAreaInputProps> = ({
  value,
  onChange,
  label = UI_STRINGS_MY.PASTE_TEXT_PROMPT,
  placeholder = UI_STRINGS_MY.PASTE_TEXT_PLACEHOLDER,
}) => {
  return (
    <div className="space-y-2">
      <label htmlFor="textarea-input" className="block text-sm font-semibold text-stone-800 font-sans">
        {label}
      </label>
      <textarea
        id="textarea-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-white border border-stone-300 rounded-xl shadow-xs placeholder-stone-400 text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-sm font-sans min-h-[140px] leading-relaxed transition-colors"
        aria-label={label}
        rows={6}
      />
    </div>
  );
};

export default TextAreaInput;