import React, { useState } from 'react';
import { Info, ChevronDown, ChevronUp } from 'lucide-react';
import { UI_STRINGS_MY } from '../constants';

const DisclaimerMessage: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="w-full bg-white border border-stone-200 text-stone-800 rounded-2xl shadow-xs overflow-hidden"
      role="region"
      aria-labelledby="disclaimer-heading"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-stone-50/80 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Info className="w-4 h-4 text-blue-700 shrink-0" />
          <span id="disclaimer-heading" className="text-xs sm:text-sm font-bold font-serif text-stone-900 truncate">
            {UI_STRINGS_MY.DISCLAIMER_HEADING} · မူရင်းသတင်းရင်းမြစ်နှင့် တိုက်ဆိုင်စစ်ဆေးရန်
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-sans font-medium text-stone-500 shrink-0">
          <span>{expanded ? 'ပိတ်မည်' : 'ဖတ်ရန်'}</span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {expanded && (
        <div className="px-4 pb-3.5 pt-1 border-t border-stone-100 animate-fade-in">
          <p className="text-xs sm:text-sm text-stone-700 font-sans leading-relaxed">
            {UI_STRINGS_MY.DISCLAIMER_CONTENT}
          </p>
        </div>
      )}
    </div>
  );
};

export default DisclaimerMessage;