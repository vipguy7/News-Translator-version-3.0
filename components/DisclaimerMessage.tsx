import React from 'react';
import { Info } from 'lucide-react';
import { UI_STRINGS_MY } from '../constants';

const DisclaimerMessage: React.FC = () => {
  return (
    <div
      className="w-full p-4 bg-white border border-stone-200 text-stone-800 rounded-2xl shadow-xs flex items-start gap-3"
      role="region"
      aria-labelledby="disclaimer-heading"
    >
      <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
      <div className="space-y-1">
        <h3 id="disclaimer-heading" className="text-sm font-bold font-serif text-stone-900">
          {UI_STRINGS_MY.DISCLAIMER_HEADING}
        </h3>
        <p className="text-xs sm:text-sm text-stone-700 font-sans leading-relaxed">
          {UI_STRINGS_MY.DISCLAIMER_CONTENT}
        </p>
      </div>
    </div>
  );
};

export default DisclaimerMessage;