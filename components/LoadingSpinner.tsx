import React, { useState, useEffect } from 'react';
import { UI_STRINGS_MY } from '../constants';
import MaterialIcon from './MaterialIcon';
import {
  MaterialCircularProgress,
  MaterialLinearProgress,
  MaterialWaveIndicator,
  MaterialBroadcastIndicator,
} from './MaterialProgress';
import { MaterialCard } from './MaterialUI';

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
      <div className="w-11 h-11 rounded-[12px] bg-[#f4f1ea] border border-[#1a1a1a]/10 flex items-center justify-center">
        <MaterialBroadcastIndicator active />
      </div>
    );
  }

  if (mode === 'generate' || mode === 'titles') {
    return (
      <div className="w-11 h-11 rounded-[12px] bg-[#f9ecec] border border-[#b41e1e]/20 flex items-center justify-center">
        <MaterialWaveIndicator className="text-[#b41e1e]" />
      </div>
    );
  }

  if (mode === 'proofread') {
    return (
      <div className="w-11 h-11 rounded-[12px] bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
        <MaterialIcon name="spellcheck" size={22} />
      </div>
    );
  }

  return (
    <div className="w-11 h-11 rounded-[12px] bg-[#f4f1ea] border border-[#1a1a1a]/10 flex items-center justify-center">
      <MaterialCircularProgress size={22} className="text-[#b41e1e]" label={UI_STRINGS_MY.LOADING} />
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
      <MaterialCard
        variant="elevated"
        className="w-full max-w-sm mx-auto p-7 flex flex-col items-center text-center space-y-5 m3-surface-enter"
        aria-label={UI_STRINGS_MY.LOADING}
        role="status"
      >
        <div className="w-14 h-14 rounded-2xl bg-[#f4f1ea] border border-[#1a1a1a]/10 flex items-center justify-center">
          <MaterialCircularProgress size={30} className="text-[#b41e1e]" label={UI_STRINGS_MY.LOADING} />
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-sans font-semibold text-[#b41e1e] tracking-wide uppercase">
            {MODE_TITLES.auth}
          </p>
          <p className="text-sm font-sans font-semibold text-[#1a1a1a] leading-relaxed">
            {currentStageText}
          </p>
        </div>

        <div className="w-full space-y-2">
          <MaterialLinearProgress value={progress} label="Authentication progress" />
          <p className="text-xs font-mono font-semibold text-[#1a1a1a]/55 tabular-nums">
            {progress}%
          </p>
        </div>
      </MaterialCard>
    );
  }

  return (
    <MaterialCard
      variant="elevated"
      className={`w-full mx-auto m3-surface-enter ${
        isCompactMode ? 'p-5 sm:p-6 space-y-4' : 'p-6 sm:p-7 space-y-5'
      }`}
      aria-label={UI_STRINGS_MY.LOADING}
      role="status"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <ModeVisualIndicator mode={mode} />
          <div className="min-w-0 space-y-0.5">
            <p className="text-xs font-sans font-semibold text-[#b41e1e] truncate">
              {MODE_TITLES[mode]}
            </p>
            <p className="text-xs sm:text-sm text-[#1a1a1a] font-sans font-semibold leading-snug">
              {currentStageText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <MaterialCircularProgress size={18} className="text-[#b41e1e]" label="Processing" />
          <span className="text-xs sm:text-sm font-mono font-bold text-[#1a1a1a] tabular-nums">
            {progress}%
          </span>
        </div>
      </div>

      <MaterialLinearProgress value={progress} label={MODE_TITLES[mode]} />

      <div className="bg-[#f9f7f3] border border-[#1a1a1a]/10 rounded-[12px] divide-y divide-[#1a1a1a]/8 overflow-hidden font-sans text-xs">
        {currentStages.map((stage, idx) => {
          const isCompleted = idx < activeIndex;
          const isActive = idx === activeIndex;
          return (
            <div
              key={idx}
              className={`px-3.5 py-2.5 flex items-center gap-3 transition-colors duration-300 ${
                isCompleted
                  ? 'text-emerald-800 bg-emerald-50/45 font-medium'
                  : isActive
                    ? 'text-[#1a1a1a] bg-white font-semibold'
                    : 'text-[#1a1a1a]/45'
              }`}
            >
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                {isCompleted ? (
                  <MaterialIcon name="check_circle" size={16} filled className="text-emerald-700" />
                ) : isActive ? (
                  <MaterialCircularProgress size={15} className="text-[#b41e1e]" label="In progress" />
                ) : (
                  <span className="w-2 h-2 rounded-full border border-[#1a1a1a]/30 inline-block" />
                )}
              </span>
              <span className="leading-relaxed flex-1">{stage.text}</span>
            </div>
          );
        })}
      </div>

      {!isCompactMode && (
        <div className="space-y-2.5 pt-1" aria-hidden="true">
          <div className="m3-skeleton h-3.5 rounded-full w-3/4" />
          <div className="m3-skeleton h-3 rounded-full w-full" />
          <div className="m3-skeleton h-3 rounded-full w-5/6" />
        </div>
      )}

      <p className="text-xs text-[#1a1a1a]/55 text-center font-sans">
        အပြည့်အစုံဆောင်ရွက်ပြီးစီးသည်အထိ ခေတ္တစောင့်ဆိုင်းပေးပါ။
      </p>
    </MaterialCard>
  );
};

export default LoadingSpinner;
