import React, { useState } from 'react';
import MaterialIcon from './MaterialIcon';
import { MaterialCard } from './MaterialUI';
import { UI_STRINGS_MY } from '../constants';

const DisclaimerMessage: React.FC = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <MaterialCard
      className="overflow-hidden"
      role="region"
      aria-labelledby="disclaimer-heading"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#f9f7f3] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <MaterialIcon name="info" size={18} className="text-[#b41e1e] shrink-0" />
          <span id="disclaimer-heading" className="text-xs sm:text-sm font-bold font-serif text-[#1a1a1a] truncate">
            {UI_STRINGS_MY.DISCLAIMER_HEADING} · မူရင်းသတင်းရင်းမြစ်နှင့် တိုက်ဆိုင်စစ်ဆေးရန်
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-sans font-medium text-[#1a1a1a]/60 shrink-0">
          <span>{expanded ? 'Collapse' : 'Read Guide'}</span>
          <MaterialIcon name={expanded ? 'expand_less' : 'expand_more'} size={18} />
        </span>
      </button>

      {expanded && (
        <div className="px-4 pb-3.5 pt-2 border-t border-[#1a1a1a]/10 m3-surface-enter">
          <p className="text-xs sm:text-sm text-[#1a1a1a]/80 font-sans leading-relaxed">
            {UI_STRINGS_MY.DISCLAIMER_CONTENT}
          </p>
        </div>
      )}
    </MaterialCard>
  );
};

export default DisclaimerMessage;