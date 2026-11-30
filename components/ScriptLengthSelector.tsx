import React from 'react';
import { Languages, FileCheck2, Radio } from 'lucide-react';
import { ContentStyleType, OutputLengthMode } from '../types';
import { UI_STRINGS_MY } from '../constants';

interface ScriptLengthSelectorProps {
  selectedStyle: ContentStyleType;
  onStyleChange: (style: ContentStyleType) => void;
  selectedLength: OutputLengthMode;
  onLengthChange: (length: OutputLengthMode) => void;
}

const STYLE_OPTIONS = [
  {
    value: ContentStyleType.TYPE_1_LITERAL,
    badge: 'Type-1',
    title: 'တိုက်ရိုက် ဘာသာပြန်ခြင်း (Literal En → My Translation)',
    desc: 'အင်္ဂလိပ်မူရင်းအဓိပ္ပာယ်နှင့် အချက်အလက်များ တစုံတရာ မလွဲမှား၊ မလျော့နည်းစေဘဲ တိကျစွာ ဘာသာပြန်ခြင်း',
    icon: Languages,
    iconStyle: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  },
  {
    value: ContentStyleType.TYPE_2_MIZZIMA_REPORTING,
    badge: 'Type-2',
    title: 'မဇ္ဈိမသတင်းဟန် ပြန်လည်ဖွဲ့စည်းခြင်း (Mizzima News Format)',
    desc: 'ရှုပ်ထွေးသော အသုံးအနှုန်းနှင့် ရှင်းလင်းချက်များကို စာဖတ်သူ/ကြည့်ရှုသူ နားလည်လွယ်အောင် ရိုးရှင်းစွာ ပြန်လည်ရေးသားခြင်း',
    icon: FileCheck2,
    iconStyle: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  {
    value: ContentStyleType.TYPE_3_LIVE_EVENT,
    badge: 'Type-3',
    title: 'LIVE ဖြစ်ရပ် သတင်းတင်ဆက်ဟန် (Natural Disaster & Major Events)',
    desc: 'သဘာဝဘေးအန္တရာယ်နှင့် အရေးကြီးဖြစ်ရပ်ကြီးများကို အချိန်နှင့်တပြေးညီ LIVE သတင်းတင်ဆက်ဟန်ဖြင့် ရေးသားခြင်း',
    icon: Radio,
    iconStyle: 'text-red-700 bg-red-50 border-red-200',
  },
];

const ScriptLengthSelector: React.FC<ScriptLengthSelectorProps> = ({
  selectedStyle,
  onStyleChange,
  selectedLength,
  onLengthChange,
}) => {
  return (
    <div className="pt-4 border-t border-stone-200 space-y-5">
      <div className="space-y-3">
        <label className="block text-sm font-semibold text-stone-800 font-sans">
          {UI_STRINGS_MY.CONTENT_STYLE_LABEL}
        </label>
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
                className={`min-h-[96px] flex items-start text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50/70 border-blue-600 shadow-xs'
                    : 'bg-white border-stone-200 hover:bg-stone-50 hover:border-stone-300'
                }`}
              >
                <div className={`p-2 rounded-lg mr-3 border ${option.iconStyle} shrink-0`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-sans">
                    <span className="font-bold text-blue-800">{option.badge}</span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-stone-950 font-sans leading-snug">
                    {option.title}
                  </p>
                  <p className="text-xs text-stone-600 font-sans leading-relaxed">{option.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-50 border border-stone-200 rounded-xl p-3.5">
        <div className="space-y-0.5">
          <p className="text-xs font-bold text-stone-900 font-sans">
            {UI_STRINGS_MY.OUTPUT_DEPTH_LABEL}
          </p>
          <p className="text-xs text-stone-600 font-sans">
            Long Form ရွေးချယ်မှုတိုင်းတွင် Hashtag ၃ ခု နှင့် အကြမ်းဖက်မှု/သတ်သေမှု/ကလေးသူငယ်ဆိုင်ရာ သတိပေးချက် (Disclaimers) အလိုအလျောက် ပါဝင်ပါမည်။
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-white border border-stone-200 rounded-xl shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onLengthChange(OutputLengthMode.STANDARD)}
            aria-pressed={selectedLength === OutputLengthMode.STANDARD}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedLength === OutputLengthMode.STANDARD
                ? 'bg-blue-600 text-white'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            Standard (ပုံမှန်)
          </button>
          <button
            type="button"
            onClick={() => onLengthChange(OutputLengthMode.LONG_FORM)}
            aria-pressed={selectedLength === OutputLengthMode.LONG_FORM}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedLength === OutputLengthMode.LONG_FORM
                ? 'bg-blue-600 text-white'
                : 'text-stone-700 hover:bg-stone-100'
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