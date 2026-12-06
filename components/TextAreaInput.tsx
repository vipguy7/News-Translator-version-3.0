import React, { useId } from 'react';
import { UI_STRINGS_MY } from '../constants';
import MaterialIcon from './MaterialIcon';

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
  const inputId = useId();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="block text-sm font-semibold text-[#1a1a1a] font-sans">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-xs font-sans font-medium text-[#1a1a1a]/60 hover:text-[#b41e1e] inline-flex items-center gap-1 cursor-pointer"
          >
            <MaterialIcon name="close" size={14} />
            <span>Clear</span>
          </button>
        )}
      </div>
      <div className="m3-field-group p-1">
        <textarea
          id={inputId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3.5 py-2.5 bg-transparent border-0 placeholder-[#1a1a1a]/35 text-[#1a1a1a] focus:outline-none text-sm font-sans min-h-[148px] leading-relaxed resize-y"
          aria-label={label}
          rows={6}
        />
      </div>
    </div>
  );
};

export default TextAreaInput;