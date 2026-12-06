import React, { useId } from 'react';
import { UI_STRINGS_MY } from '../constants';
import MaterialIcon from './MaterialIcon';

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
  const inputId = useId();

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-semibold text-[#1a1a1a] font-sans">
        {label}
      </label>
      <div className="m3-field-group flex items-center px-3 gap-2">
        <MaterialIcon name="link" size={18} className="text-[#1a1a1a]/45 shrink-0" />
        <input
          type="url"
          id={inputId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[44px] py-2 bg-transparent border-0 placeholder-[#1a1a1a]/35 text-[#1a1a1a] focus:outline-none text-sm font-sans"
          aria-label={label}
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear URL"
            className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#1a1a1a]/50 hover:text-[#b41e1e] hover:bg-[#f4f1ea] cursor-pointer transition-colors"
          >
            <MaterialIcon name="close" size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default UrlInput;