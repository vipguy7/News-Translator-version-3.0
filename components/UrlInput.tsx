import React from 'react';
import { UI_STRINGS_MY } from '../constants';

interface UrlInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
}

const UrlInput: React.FC<UrlInputProps> = ({
  value,
  onChange,
  label = UI_STRINGS_MY.ENTER_URL_PROMPT,
  placeholder = UI_STRINGS_MY.URL_PLACEHOLDER,
}) => {
  const inputId = label.replace(/\s+/g, '-').toLowerCase();

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-semibold text-stone-800 font-sans">
        {label}
      </label>
      <input
        type="url"
        id={inputId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#1a1a1a]/18 rounded-[2px] placeholder-[#1a1a1a]/35 text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#b41e1e]/15 focus:border-[#b41e1e] text-sm font-sans transition-colors"
        aria-label={label}
      />
    </div>
  );
};

export default UrlInput;