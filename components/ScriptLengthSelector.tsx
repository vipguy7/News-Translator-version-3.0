import React, { useState } from 'react';
import {
  Languages,
  FileCheck2,
  Radio,
  Newspaper,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  ContentStyleType,
  EnglishTranslationStyle,
  OutputLanguageMode,
  OutputLengthMode,
} from '../types';
import { UI_STRINGS_MY } from '../constants';

interface ScriptLengthSelectorProps {
  outputLanguage?: OutputLanguageMode;
  selectedStyle: ContentStyleType;
  onStyleChange: (style: ContentStyleType) => void;
  selectedEnglishStyle?: EnglishTranslationStyle;
  onEnglishStyleChange?: (style: EnglishTranslationStyle) => void;
  selectedLength: OutputLengthMode;
  onLengthChange: (length: OutputLengthMode) => void;
}

const STYLE_OPTIONS = [
  {
    value: ContentStyleType.TYPE_1_LITERAL,
    badge: 'Type-1',
    title: 'တိုက်ရိုက် ဘာသာပြန်ခြင်း (Literal En → My)',
    desc: 'အင်္ဂလိပ်မူရင်းအဓိပ္ပာယ်နှင့် အချက်အလက်များ တစုံတရာ မလွဲမှား၊ မလျော့နည်းစေဘဲ တိကျစွာ ဘာသာပြန်ခြင်း',
    icon: Languages,
    iconStyle: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  },
  {
    value: ContentStyleType.TYPE_2_MIZZIMA_REPORTING,
    badge: 'Type-2',
    title: 'မဇ္ဈိမသတင်းဟန် (Mizzima News Format)',
    desc: 'ရှုပ်ထွေးသော အသုံးအနှုန်းနှင့် ရှင်းလင်းချက်များကို စာဖတ်သူ/ကြည့်ရှုသူ နားလည်လွယ်အောင် ရိုးရှင်းစွာ ပြန်လည်ရေးသားခြင်း',
    icon: FileCheck2,
    iconStyle: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  {
    value: ContentStyleType.TYPE_3_LIVE_EVENT,
    badge: 'Type-3',
    title: 'LIVE ဖြစ်ရပ် သတင်းတင်ဆက်ဟန် (LIVE Events)',
    desc: 'သဘာဝဘေးအန္တရာယ်နှင့် အရေးကြီးဖြစ်ရပ်ကြီးများကို အချိန်နှင့်တပြေးညီ LIVE သတင်းတင်ဆက်ဟန်ဖြင့် ရေးသားခြင်း',
    icon: Radio,
    iconStyle: 'text-red-700 bg-red-50 border-red-200',
  },
];

const ENGLISH_STYLE_OPTIONS = [
  {
    value: EnglishTranslationStyle.JOURNALIST_STYLE,
    badge: 'Journalist Style',
    title: 'သတင်းသမားရေးသားဟန် (Mizzima English / AP Style)',
    desc: 'မြန်မာသတင်းစာသားကို နိုင်ငံတကာ သတင်းထောက်ရေးသားဟန် (Inverted Pyramid / Broadcast Voice-Over)၊ Active Voice နှင့် မဇ္ဈိမအင်္ဂလိပ်အသုံးအနှုန်း စံနှုန်းများအတိုင်း ပြုစုရေးသားခြင်း။',
    icon: Newspaper,
  },
  {
    value: EnglishTranslationStyle.LITERAL_ENGLISH,
    badge: 'Literal Translation',
    title: 'တိုက်ရိုက် အင်္ဂလိပ်ဘာသာပြန် (Literal My → En)',
    desc: 'မြန်မာမူရင်း စာကြောင်းတိုင်း၏ အချက်အလက်၊ ကိန်းဂဏန်း၊ ရက်စွဲနှင့် တိုက်ရိုက်စကားပြောများကို မလျော့မတင်း ၁၀၀% တိကျစွာ အင်္ဂလိပ်ဘာသာသို့ တိုက်ရိုက်ပြန်ဆိုခြင်း။',
    icon: BookOpenCheck,
  },
];

const ScriptLengthSelector: React.FC<ScriptLengthSelectorProps> = ({
  outputLanguage = OutputLanguageMode.BURMESE,
  selectedStyle,
  onStyleChange,
  selectedEnglishStyle = EnglishTranslationStyle.JOURNALIST_STYLE,
  onEnglishStyleChange,
  selectedLength,
  onLengthChange,
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const isEnglishMode = outputLanguage === OutputLanguageMode.ENGLISH;

  return (
    <div className="pt-4 border-t border-stone-200 space-y-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-sm font-semibold text-stone-800 font-sans">
            {isEnglishMode
              ? 'အင်္ဂလိပ်ဘာသာပြန် ရေးသားဟန် (English Translation Style)'
              : UI_STRINGS_MY.CONTENT_STYLE_LABEL}
          </label>
          <button
            type="button"
            onClick={() => setShowDetails((prev) => !prev)}
            aria-expanded={showDetails}
            className="text-xs font-sans font-medium text-stone-500 hover:text-stone-800 inline-flex items-center gap-1 cursor-pointer py-0.5"
          >
            <span>{showDetails ? 'ရှင်းလင်းချက် ပိတ်ရန်' : 'ရှင်းလင်းချက်'}</span>
            {showDetails ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {isEnglishMode ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {ENGLISH_STYLE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedEnglishStyle === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onEnglishStyleChange?.(option.value)}
                  aria-pressed={isSelected}
                  className={`ios-pressable min-h-[64px] flex items-start text-left p-3.5 rounded-[4px] border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#f7f5f0] border-[#b41e1e]'
                      : 'bg-white border-[#1a1a1a]/12 hover:bg-[#f7f5f0]/70 hover:border-[#1a1a1a]/25'
                  }`}
                >
                  <div
                    className={`p-2 rounded-[2px] mr-3 border shrink-0 ${
                      isSelected
                        ? 'bg-[#1a1a1a] border-[#1a1a1a] text-white'
                        : 'bg-[#f7f5f0] border-[#1a1a1a]/12 text-[#1a1a1a]/70'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="font-bold text-[#b41e1e] uppercase">{option.badge}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-[#1a1a1a] font-sans leading-snug">
                      {option.title}
                    </p>
                    {showDetails && (
                      <p className="text-xs text-[#1a1a1a]/65 font-sans leading-relaxed animate-fade-in">
                        {option.desc}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {STYLE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedStyle === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onStyleChange(option.value)}
                  aria-pressed={isSelected}
                  className={`ios-pressable min-h-[60px] flex items-start text-left p-3.5 rounded-[4px] border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#f7f5f0] border-[#b41e1e]'
                      : 'bg-white border-[#1a1a1a]/12 hover:bg-[#f7f5f0]/70 hover:border-[#1a1a1a]/25'
                  }`}
                >
                  <div
                    className={`p-2 rounded-[2px] mr-3 border shrink-0 ${
                      isSelected
                        ? 'bg-[#1a1a1a] border-[#1a1a1a] text-white'
                        : 'bg-[#f7f5f0] border-[#1a1a1a]/12 text-[#1a1a1a]/70'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="font-bold text-[#b41e1e]">{option.badge}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-[#1a1a1a] font-sans leading-snug">
                      {option.title}
                    </p>
                    {showDetails && (
                      <p className="text-xs text-[#1a1a1a]/65 font-sans leading-relaxed animate-fade-in">
                        {option.desc}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#f7f5f0] border border-[#1a1a1a]/12 rounded-[4px] p-3.5">
        <div className="space-y-0.5">
          <p className="text-xs font-bold text-[#1a1a1a] font-sans">
            {UI_STRINGS_MY.OUTPUT_DEPTH_LABEL}
          </p>
          {showDetails && (
            <p className="text-xs text-[#1a1a1a]/65 font-sans animate-fade-in">
              Long Form ရွေးချယ်မှုတိုင်းတွင် Hashtag ၃ ခု နှင့် အကြမ်းဖက်မှု/သတ်သေမှု/ကလေးသူငယ်ဆိုင်ရာ သတိပေးချက် (Disclaimers) အလိုအလျောက် ပါဝင်ပါမည်။
            </p>
          )}
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#1a1a1a]/12 rounded-[2px] shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onLengthChange(OutputLengthMode.STANDARD)}
            aria-pressed={selectedLength === OutputLengthMode.STANDARD}
            className={`ios-pressable min-h-[38px] px-3.5 py-1.5 rounded-[2px] text-xs font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedLength === OutputLengthMode.STANDARD
                ? 'bg-[#1a1a1a] text-white'
                : 'text-[#1a1a1a]/75 hover:bg-[#f7f5f0]'
            }`}
          >
            Standard (ပုံမှန်)
          </button>
          <button
            type="button"
            onClick={() => onLengthChange(OutputLengthMode.LONG_FORM)}
            aria-pressed={selectedLength === OutputLengthMode.LONG_FORM}
            className={`ios-pressable min-h-[38px] px-3.5 py-1.5 rounded-[2px] text-xs font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedLength === OutputLengthMode.LONG_FORM
                ? 'bg-[#1a1a1a] text-white'
                : 'text-[#1a1a1a]/75 hover:bg-[#f7f5f0]'
            }`}
          >
            Long Form (အရှည် + 3 Tags)
          </button>
        </div>
      </div>
    </div>
  );
};

export default React.memo(ScriptLengthSelector);