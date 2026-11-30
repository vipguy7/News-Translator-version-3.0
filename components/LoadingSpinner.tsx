import React, { useState, useEffect } from 'react';
import { UI_STRINGS_MY } from '../constants';
import {
  IosSpinner,
  IosWaveIndicator,
  IosBroadcastIndicator,
  IosCheckIcon,
} from './IosSpinner';

export type LoadingMode =
  | 'auth'
  | 'generate'
  | 'titles'
  | 'bulletins'
  | 'keywords'
  | 'proofread';

interface LoadingSpinnerProps {
  mode?: LoadingMode;
}

interface LoadingStage {
  minSeconds: number;
  text: string;
}

const MODE_TITLES: Record<LoadingMode, string> = {
  auth: 'Mizzima Editorial Account',
  generate: 'Mizzima Script Engine',
  titles: 'SEO Headlines Generator',
  bulletins: 'SEO News Bulletins',
  keywords: 'SEO Keyword Extraction',
  proofread: 'Mizzima Style Proofreader',
};

const STAGES: Record<LoadingMode, LoadingStage[]> = {
  auth: [
    { minSeconds: 0, text: 'လုံခြုံရေးစနစ် စစ်ဆေးနေသည်...' },
    { minSeconds: 2.5, text: 'အသုံးပြုသူ ပရိုဖိုင်ကို ရယူနေပါသည်...' },
    { minSeconds: 5, text: 'သတင်းခန်း လုပ်ငန်းစဉ်များ စတင်ပြင်ဆင်နေ...' },
  ],
  generate: [
    { minSeconds: 0, text: 'တင်သွင်းထားသော အချက်အလက်များကို အသေးစိတ် ဆန်းစစ်နေ...' },
    { minSeconds: 3.5, text: 'သတင်းခေါင်းစဉ်နှင့် သတင်းရေးမည့်ပုံစံကို စတင်ပြင်ဆင်...' },
    { minSeconds: 7.5, text: 'မဇ္ဈိမစံနှုန်း သတင်းအရေးအသားပုံစံဖြင့် စာပိုဒ်များရေးသားနေ...' },
    { minSeconds: 11.5, text: 'သတင်းအချက်အလက် တိကျမှန်ကန်မှုနှင့် စာလုံးပေါင်းသတ်ပုံများကို စိစစ်နေ...' },
  ],
  titles: [
    { minSeconds: 0, text: 'သတင်းအနှစ်ချုပ်နှင့် အဓိကအချက်အလက်များ ဖတ်ရှုနေ...' },
    { minSeconds: 2.5, text: 'SEO ဦးစားပေး ခေါင်းစဉ် ၅ မျိုးကို မဇ္ဈိမစံနှုန်းဖြင့် ရေးဆွဲနေ...' },
    { minSeconds: 5, text: 'Primary Keyword နှင့် Hashtags များ ချိန်ညှိနေ...' },
  ],
  bulletins: [
    { minSeconds: 0, text: 'အရေးကြီးဖြစ်စဉ်များကို အချက်အလက်ခွဲခြမ်းစိတ်ဖြာနေ...' },
    { minSeconds: 2.5, text: 'Live Broadcast Ticker နှင့် Bulletin များ စီစဉ်နေ...' },
    { minSeconds: 5, text: 'SEO Bulletins များ အချောသတ် ပြင်ဆင်နေ...' },
  ],
  keywords: [
    { minSeconds: 0, text: 'ရေးသားပြီးသော သတင်းစာမူတစ်ခုလုံးကို ပြန်လည်စစ်ဆေးနေ...' },
    { minSeconds: 2.5, text: 'အဓိကကျသော စကားလုံးများနှင့် အကြောင်းအရာများကို ကောက်နုတ်နေ...' },
    { minSeconds: 5, text: 'SEO Tags နှင့် Hashtags များ ရွေးထုတ်နေ...' },
  ],
  proofread: [
    { minSeconds: 0, text: 'မဇ္ဈိမစာလုံးပေါင်းသတ်ပုံ စံညွှန်းစနစ်ဖြင့် တစ်လုံးချင်း စစ်ဆေးနေပါသည်...' },
    { minSeconds: 3.5, text: 'မြန်မာဝါကျအဆင်အပြင်၊ နိုင်ငံရေးဝေါဟာရနှင့် သဒ္ဒါကျောရိုးများကို စိစစ်နေ...' },
    { minSeconds: 7, text: 'မူရင်းစာမူနှင့် ပြင်ဆင်ပြီးစာမူအကြား နှိုင်းယှဉ်ချက် ပြင်ဆင်နေပါသည်...' },
  ],
};

const ModeVisualIndicator: React.FC<{ mode: LoadingMode }> = ({ mode }) => {
  if (mode === 'bulletins') {
    return (
      <div className="w-12 h-12 rounded-2xl bg-stone-100/90 border border-stone-200/80 flex items-center justify-center shadow-xs">
        <IosBroadcastIndicator active />
      </div>
    );
  }

  if (mode === 'generate' || mode === 'titles') {
    return (
      <div className="w-12 h-12 rounded-2xl bg-blue-50/90 border border-blue-200/70 flex items-center justify-center shadow-xs">
        <IosWaveIndicator className="text-blue-600" />
      </div>
    );
  }

  if (mode === 'proofread') {
    return (
      <div className="relative w-12 h-12 rounded-2xl bg-stone-100/90 border border-stone-200/80 overflow-hidden flex items-center justify-center shadow-xs">
        <div className="space-y-1.5 w-7">
          <div className="h-1 bg-stone-300 rounded-full w-full" />
          <div className="h-1 bg-stone-300 rounded-full w-5" />
          <div className="h-1 bg-stone-300 rounded-full w-6" />
        </div>
        <div className="ios-scan-beam absolute inset-x-1 top-1 h-0.5 bg-blue-600 rounded-full shadow-[0_0_8px_rgba(37,99,235,0.65)]" />
      </div>
    );
  }

  return (
    <div className="w-12 h-12 rounded-2xl bg-stone-100/90 border border-stone-200/80 flex items-center justify-center shadow-xs">
      <IosSpinner size={26} className="text-stone-700" label={UI_STRINGS_MY.LOADING} />
    </div>
  );
};

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ mode = 'generate' }) => {
  const [seconds, setSeconds] = useState<number>(0);
  const [progress, setProgress] = useState<number>(8);

  const currentStages = STAGES[mode] || STAGES.generate;
  const isCompactMode = mode === 'titles' || mode === 'bulletins' || mode === 'keywords';

  const activeIndex = currentStages.reduce((acc, stage, idx) => {
    if (seconds >= stage.minSeconds) {
      return idx;
    }
    return acc;
  }, 0);

  const currentStageText = currentStages[activeIndex].text;

  useEffect(() => {
    setSeconds(0);
    setProgress(8);
  }, [mode]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds((prev) => prev + 0.5);
    }, 500);

    const progressTimer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 97) return 97;
        let limit = 97;
        if (seconds < 2.5) limit = 38;
        else if (seconds < 6) limit = 68;
        else if (seconds < 10) limit = 89;

        if (prev < limit) {
          const increment = Math.floor(Math.random() * 4) + 1;
          return Math.min(prev + increment, limit);
        }
        return prev;
      });
    }, 380);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(progressTimer);
    };
  }, [seconds]);

  if (mode === 'auth') {
    return (
      <div
        className="w-full max-w-sm mx-auto bg-white/85 backdrop-blur-2xl border border-stone-200/90 rounded-[28px] p-7 shadow-[0_20px_50px_rgba(28,25,23,0.08)] flex flex-col items-center text-center space-y-5 animate-fade-in"
        aria-label={UI_STRINGS_MY.LOADING}
        role="status"
      >
        <div className="w-16 h-16 rounded-[20px] bg-stone-100/90 border border-stone-200/70 flex items-center justify-center shadow-inner">
          <IosSpinner size={32} className="text-stone-800" label={UI_STRINGS_MY.LOADING} />
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-sans font-semibold text-blue-700 tracking-wide">
            {MODE_TITLES.auth}
          </p>
          <p className="text-sm font-sans font-semibold text-stone-900 leading-relaxed">
            {currentStageText}
          </p>
        </div>

        <div className="w-full space-y-2">
          <div className="w-full bg-stone-200/80 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs font-mono font-semibold text-stone-500 tabular-nums">
            {progress}%
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full mx-auto bg-white/90 backdrop-blur-2xl border border-stone-200/90 rounded-[24px] shadow-[0_12px_36px_rgba(28,25,23,0.06)] animate-fade-in ${
        isCompactMode ? 'p-5 sm:p-6 space-y-4' : 'my-4 p-6 sm:p-8 max-w-2xl space-y-5'
      }`}
      aria-label={UI_STRINGS_MY.LOADING}
      role="status"
    >
      {/* iOS HUD Header Row */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <ModeVisualIndicator mode={mode} />
          <div className="min-w-0 space-y-0.5">
            <p className="text-xs font-sans font-semibold text-blue-700 truncate">
              {MODE_TITLES[mode]}
            </p>
            <p className="text-xs sm:text-sm text-stone-900 font-sans font-semibold leading-snug">
              {currentStageText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <IosSpinner size={18} className="text-blue-600" label="Processing" />
          <span className="text-xs sm:text-sm font-mono font-bold text-stone-800 tabular-nums">
            {progress}%
          </span>
        </div>
      </div>

      {/* Cupertino Thin Capsule Progress Bar */}
      <div className="w-full bg-stone-200/80 h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-blue-600 h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Cupertino Segmented Step List */}
      <div className="bg-stone-50/85 border border-stone-200/70 rounded-2xl divide-y divide-stone-200/70 overflow-hidden font-sans text-xs">
        {currentStages.map((stage, idx) => {
          const isCompleted = idx < activeIndex;
          const isActive = idx === activeIndex;
          return (
            <div
              key={idx}
              className={`px-3.5 py-2.5 flex items-center gap-3 transition-colors duration-300 ${
                isCompleted
                  ? 'text-emerald-800 bg-emerald-50/40 font-medium'
                  : isActive
                    ? 'text-stone-950 bg-white font-semibold'
                    : 'text-stone-400'
              }`}
            >
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                {isCompleted ? (
                  <IosCheckIcon className="w-4 h-4 text-emerald-600" />
                ) : isActive ? (
                  <IosSpinner size={15} className="text-blue-600" label="In progress" />
                ) : (
                  <span className="w-2 h-2 rounded-full border border-stone-300 inline-block" />
                )}
              </span>
              <span className="leading-relaxed flex-1">{stage.text}</span>
            </div>
          );
        })}
      </div>

      {/* iOS Shimmer Content Preview */}
      {!isCompactMode && (
        <div className="space-y-2.5 pt-1" aria-hidden="true">
          <div className="ios-shimmer h-3.5 rounded-full w-3/4" />
          <div className="ios-shimmer h-3 rounded-full w-full" />
          <div className="ios-shimmer h-3 rounded-full w-5/6" />
        </div>
      )}

      <p className="text-xs text-stone-500 text-center font-sans">
        အပြည့်အစုံဆောင်ရွက်ပြီးစီးသည်အထိ ခေတ္တစောင့်ဆိုင်းပေးပါ။
      </p>
    </div>
  );
};

export default LoadingSpinner;
