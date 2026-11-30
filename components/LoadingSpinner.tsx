import React, { useState, useEffect } from 'react';
import { UI_STRINGS_MY } from '../constants';

export type LoadingMode = 'auth' | 'generate' | 'keywords' | 'proofread';

interface LoadingSpinnerProps {
  mode?: LoadingMode;
}

interface LoadingStage {
  minSeconds: number;
  text: string;
}

const STAGES: Record<LoadingMode, LoadingStage[]> = {
  auth: [
    { minSeconds: 0, text: 'လုံခြုံရေးစနစ် စစ်ဆေးနေသည်...' },
    { minSeconds: 3, text: 'အသုံးပြုသူ ပရိုဖိုင်ကို ရယူနေပါသည်...' },
    { minSeconds: 6, text: 'သတင်းလုပ်ငန်းစဉ်များ စတင်ပြင်ဆင်နေ...' },
  ],
  generate: [
    { minSeconds: 0, text: 'တင်သွင်းထားသော အချက်အလက်များကို အသေးစိတ် ဆန်းစစ်နေ...' },
    { minSeconds: 3.5, text: 'သတင်းခေါင်းစဉ်နှင့် သတင်းရေးမည့်ပုံစံကို စတင်ပြင်ဆင်...' },
    { minSeconds: 7.5, text: 'မဇ္ဈိမစံနှုန်း သတင်းအရေးအသားပုံစံဖြင့် စာပိုဒ်များရေးသားနေ...' },
    { minSeconds: 12, text: 'သတင်းအချက်အလက် တိကျမှန်ကန်မှုနှင့် စာလုံးပေါင်းသတ်ပုံများကို ပြန်လည်စိစစ်နေ...' },
  ],
  keywords: [
    { minSeconds: 0, text: 'ရေးသားပြီးသော သတင်းစာမူတစ်ခုလုံးကို ပြန်လည်စစ်ဆေးနေ...' },
    { minSeconds: 3, text: 'အဓိကကျသော စကားလုံးများနှင့် အကြောင်းအရာများကို ကောက်နုတ်တင်ပြရန် ပြင်ဆင်နေ...' },
    { minSeconds: 6, text: 'SEO Tags နှင့် hashtags များ ရွေးထုတ်နေ...' },
  ],
  proofread: [
    { minSeconds: 0, text: 'မဇ္ဈိမစာလုံးပေါင်းသတ်ပုံ စံညွှန်းစနစ်ဖြင့် တစ်လုံးချင်း ဖတ်ရှုစစ်ဆေးနေပါသည်...' },
    { minSeconds: 4, text: 'မြန်မာဝါကျအဆင်အပြင်၊ နိုင်ငံရေးဝေါဟာရနှင့် သဒ္ဒါကျောရိုးများကို စိစစ်နေပါသည်...' },
    { minSeconds: 8, text: 'မူရင်းစာမူနှင့် ပြင်ဆင်ပြီးစာမူအကြား နှိုင်းယှဉ်ချက်ကို ပြင်ဆင်နေပါသည်...' },
  ],
};

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ mode = 'generate' }) => {
  const [seconds, setSeconds] = useState<number>(0);
  const [progress, setProgress] = useState<number>(5);

  const currentStages = STAGES[mode] || STAGES.generate;

  const activeIndex = currentStages.reduce((acc, stage, idx) => {
    if (seconds >= stage.minSeconds) {
      return idx;
    }
    return acc;
  }, 0);

  const currentStageText = currentStages[activeIndex].text;

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 0.5);
    }, 500);

    const progressTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 98) return 98;
        let limit = 98;
        if (seconds < 3) limit = 35;
        else if (seconds < 7) limit = 65;
        else if (seconds < 11) limit = 88;

        if (prev < limit) {
          const increment = Math.floor(Math.random() * 3) + 1;
          return Math.min(prev + increment, limit);
        }
        return prev;
      });
    }, 400);

    return () => {
      clearInterval(timer);
      clearInterval(progressTimer);
    };
  }, [seconds]);

  return (
    <div
      className="flex flex-col justify-center items-center my-8 p-6 sm:p-8 bg-white border border-stone-200 rounded-2xl max-w-xl mx-auto space-y-5 shadow-xs animate-fade-in"
      aria-label={UI_STRINGS_MY.LOADING}
      role="status"
    >
      <div className="flex space-x-2.5 items-center justify-center h-6">
        <span className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
        <span className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
        <span className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce" />
      </div>

      <div className="w-full space-y-4">
        <div className="flex justify-between items-center gap-3">
          <p className="text-xs sm:text-sm text-stone-800 font-sans font-semibold text-left flex-1 leading-relaxed">
            {currentStageText}
          </p>
          <span className="text-xs sm:text-sm font-mono font-bold text-blue-700 tabular-nums shrink-0">
            {progress}%
          </span>
        </div>

        <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
          <div
            className="bg-blue-600 h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="pt-4 border-t border-stone-200 space-y-2.5 text-left font-sans text-xs">
          {currentStages.map((stage, idx) => {
            const isCompleted = idx < activeIndex;
            const isActive = idx === activeIndex;
            return (
              <div
                key={idx}
                className={`flex items-start gap-2.5 transition-colors duration-300 ${
                  isCompleted
                    ? 'text-emerald-700 font-medium'
                    : isActive
                      ? 'text-blue-700 font-semibold'
                      : 'text-stone-400'
                }`}
              >
                <span className="w-4 text-center shrink-0 font-mono">
                  {isCompleted ? '✓' : isActive ? '●' : '○'}
                </span>
                <span className="leading-relaxed">{stage.text}</span>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-stone-500 text-center font-sans pt-1">
          အပြည့်အစုံဆောင်ရွက်ပြီးစီးသည်အထိ ခေတ္တစောင့်ဆိုင်းပေးပါ။
        </p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
