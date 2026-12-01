import React, { useState, useMemo, useEffect } from 'react';
import MaterialIcon from './MaterialIcon';

export type ModuleTipType =
  | 'url'
  | 'text'
  | 'style'
  | 'seo'
  | 'proofreader';

interface ModuleTipsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSelectedModule?: ModuleTipType;
}

interface TipItem {
  id: ModuleTipType;
  label: string;
  title: string;
  keywords: string[];
  description: string;
  howItWorks: string;
  bestPractices: string[];
  mizzimaPolicySafety: string;
}

const ModuleTipsModal: React.FC<ModuleTipsModalProps> = ({
  isOpen,
  onClose,
  initialSelectedModule = 'url',
}) => {
  const [selectedModule, setSelectedModule] = useState<ModuleTipType>(initialSelectedModule);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setSelectedModule(initialSelectedModule);
  }, [initialSelectedModule]);

  const tipsList: TipItem[] = useMemo(
    () => [
      {
        id: 'url',
        label: 'ဝဘ်လင့်ခ် (URL)',
        title: 'ဝဘ်လင့်ခ် (URL) မှ သတင်းရေးသားခြင်း',
        keywords: ['url', 'ဝဘ်ဆိုက်', 'လင့်', 'link', 'website'],
        description:
          'အင်္ဂလိပ် သို့မဟုတ် မြန်မာ သတင်းဝဘ်ဆိုက်လင့်ခ် (URL) ကို ထည့်သွင်း၍ News Post သို့မဟုတ် Video Voice-Over Script အဖြစ် ထုတ်ယူနိုင်သော စနစ်ဖြစ်သည်။',
        howItWorks:
          'သင်ထည့်သွင်းလိုက်သော သတင်းလင့်ခ်မှ မူရင်းသတင်းစာသားများကို သီးသန့်ဆွဲထုတ်ပြီး အင်္ဂလိပ်စာဖြစ်ပါက မြန်မာဘာသာသို့ တိကျစွာ ဘာသာပြန်၍ ရွေးချယ်ထားသော Type-1, Type-2 သို့မဟုတ် Type-3 ပုံစံဖြင့် ပြန်လည်ဖန်တီးပေးပါသည်။',
        bestPractices: [
          'လူမှုကွန်ရက် ပို့စ်လင့်ခ်များအစား တရားဝင် သတင်းဝဘ်ဆိုက်များ၏ ဆောင်းပါးလင့်ခ် တိုက်ရိုက်ကိုသာ ထည့်သွင်းပါ။',
          'အများပြည်သူ ဖတ်ရှုနိုင်သော လင့်ခ်ဖြစ်ရန် လိုအပ်ပါသည်။',
        ],
        mizzimaPolicySafety:
          'အခြားသတင်းဌာနတခုခု၏ သတင်းကို ပြန်လည်ကိုးကားပါက မူရင်းသတင်းဌာနကို ပွင့်လင်းမြင်သာစွာ Attribution ထည့်သွင်းပေးရပါမည်။',
      },
      {
        id: 'text',
        label: 'ကူးထည့်စာသား (Copied Text)',
        title: 'ကူးထည့်စာသား (Copied Text) မှ သတင်းရေးသားခြင်း',
        keywords: ['text', 'copied', 'စာသား', 'ကူးထည့်'],
        description:
          'ဝဘ်လင့်ခ် မရှိသည့် သတင်းစာသား၊ Wire Copy သို့မဟုတ် အင်္ဂလိပ်/မြန်မာ မှတ်စုစာသားများကို တိုက်ရိုက်ကူးထည့်၍ သတင်းစာမူနှင့် ဗီဒီယိုဇာတ်ညွှန်းများ ထုတ်ယူနိုင်သော စနစ်ဖြစ်သည်။',
        howItWorks:
          'ကူးထည့်လိုက်သော စာသား၏ ဘာသာစကားကို အလိုအလျောက် စစ်ဆေးပြီး Type-1 (တိုက်ရိုက်ဘာသာပြန်)၊ Type-2 (မဇ္ဈိမသတင်းဟန်) သို့မဟုတ် Type-3 (LIVE ဖြစ်ရပ်တင်ဆက်ဟန်) အတိုင်း News Post သို့မဟုတ် Video Voice-Over Script ဖန်တီးပေးပါသည်။',
        bestPractices: [
          'Type-1 တိုက်ရိုက်ဘာသာပြန်အသုံးပြုရာတွင် မူရင်းအင်္ဂလိပ်စာပိုဒ်များ အပြည့်အစုံ ပါဝင်အောင် ကူးထည့်ပါ။',
          'Long Form ရွေးချယ်ထားပါက Hashtag ၃ ခုနှင့် လိုအပ်သော ဘေးကင်းရေးသတိပေးချက် (Disclaimers) များ ပါဝင်လာပါမည်။',
        ],
        mizzimaPolicySafety:
          'အကြမ်းဖက်မှု၊ သတ်သေမှု၊ လူသတ်မှုနှင့် ကလေးသူငယ်ဆိုင်ရာ ထိခိုက်နစ်နာမှုများ ပါဝင်ပါက ထိပ်ဆုံးတွင် သတိပေးချက် (Disclaimer) ထည့်သွင်းပြီး ကလေးငယ်များ၏ ကိုယ်ရေးလုံခြုံမှုကို ကာကွယ်ဖော်ပြပါသည်။',
      },
      {
        id: 'style',
        label: 'Type-1 / Type-2 / Type-3 ပုံစံများ',
        title: 'Content Type နှင့် Type-1, Type-2, Type-3 ရွေးချယ်မှု',
        keywords: ['type-1', 'type-2', 'type-3', 'live', 'literal', 'voiceover', 'news post'],
        description:
          'သတင်းအမျိုးအစား (News Post vs Video Voice-Over Script) နှင့် စာသားပြုပြင်ဖန်တီးမှု ပုံစံ ၃ မျိုး (Type-1, Type-2, Type-3) ကို စိတ်ကြိုက်ရွေးချယ်နိုင်ပါသည်။',
        howItWorks:
          'Type-1 သည် အင်္ဂလိပ်မူရင်းမှ အချက်အလက်မလျော့ တိုက်ရိုက်ဘာသာပြန်ပေးသည်။ Type-2 သည် ရှုပ်ထွေးသော အသုံးအနှုန်းများကို ပရိသတ်နားလည်လွယ်အောင် မဇ္ဈိမသတင်းဟန်ဖြင့် ပြန်လည်ဖွဲ့စည်းပေးသည်။ Type-3 သည် သဘာဝဘေးနှင့် အရေးကြီးဖြစ်ရပ်များအတွက် LIVE တင်ဆက်ဟန်ဖြစ်သည်။',
        bestPractices: [
          'သဘာဝဘေးအန္တရာယ် (ငလျင်၊ မုန်တိုင်း၊ ရေကြီးမှု) နှင့် အရေးကြီးဖြစ်ရပ်များအတွက် Type-3 LIVE Event Reporting ကို ရွေးချယ်ပါ။',
          'ရုပ်သံသတင်း ဖတ်ကြားရန် Video Voice-Over Script ကို ရွေးချယ်ပါ။',
        ],
        mizzimaPolicySafety:
          'Long Form စာသားအားလုံးတွင် SEO Hashtag ၃ ခု မဖြစ်မနေ ပါဝင်ပြီး ထိလွယ်ရှလွယ် ဖြစ်ရပ်များအတွက် Ethical Disclaimers များ ပါဝင်ပါသည်။',
      },
      {
        id: 'seo',
        label: 'SEO Titles & Bulletins',
        title: 'SEO News Title Generator & News Bulletins Generator',
        keywords: ['seo', 'title', 'bulletin', 'hashtag', 'keyword', 'ခေါင်းစဉ်'],
        description:
          'မဇ္ဈိမခေါင်းစဉ်စည်းမျဉ်းနှင့် ကိုက်ညီသော SEO ခေါင်းစဉ် ၅ မျိုးနှင့် Broadcast/Social Bulletins များကို ထုတ်လုပ်ပေးသော စနစ်ဖြစ်သည်။',
        howItWorks:
          'URL သို့မဟုတ် ကူးထည့်စာသားမှတဆင့် Google Search, Breaking Alert, Social Media, YouTube Video နှင့် Broadsheet ခေါင်းစဉ် ၅ မျိုးအပြင် ၄ ပိုင်းပါ News Bulletins နှင့် Live Ticker Line များကို ဖန်တီးပေးပါသည်။',
        bestPractices: [
          'သတင်းအပြည့်အစုံ မထုတ်မီ ခေါင်းစဉ်နှင့် Bulletins များကို Workspace မှ တိုက်ရိုက် ခလုတ်နှိပ်၍ ဦးစွာ ထုတ်ယူနိုင်ပါသည်။',
        ],
        mizzimaPolicySafety:
          'Clickbait ခေါင်းစဉ်များနှင့် "ဘာကြောင့်လဲ" ဟု စတင်သော ခေါင်းစဉ်ပုံစံများကို မဇ္ဈိမမူဝါဒအရ ရှောင်ကြဉ်ထားပါသည်။',
      },
      {
        id: 'proofreader',
        label: 'AI သတ်ပုံစစ်ဆေးရေး',
        title: 'မဇ္ဈိမစံနှုန်း သတ်ပုံစိစစ်ပြင်ဆင်ရေး (AI Proofreader)',
        keywords: ['proofread', 'proofreader', 'diff', 'စာလုံးပေါင်း', 'သတ်ပုံ', 'သဒ္ဒါ'],
        description:
          'မြန်မာသတင်းစာသားများကို မဇ္ဈိမ House Style နှင့် မြန်မာစာလုံးပေါင်းသတ်ပုံစံနှုန်းအတိုင်း စိစစ်ပြင်ဆင်ပေးသော စနစ်ဖြစ်သည်။',
        howItWorks:
          'မြန်မာအမည်များအတွက် ဂုဏ်ပုဒ်များ (ဦး/ဒေါ်/ကို/မ/ရာထူး — နိုင်ငံတကာအမည်များရှေ့တွင် မသုံးစွဲရ)၊ တိုင်းရင်းသားအဖွဲ့နှင့် ပါတီအတိုကောက်များ၊ စစ်ကော်မရှင်/စစ်အုပ်စု ဝေါဟာရများ၊ တ/တစ် သတ်ပုံနှင့် ကိန်းဂဏန်းစည်းမျဉ်းများကို စစ်ဆေးပြီး Diff နှိုင်းယှဉ်ချက်ဖြင့် ပြသပေးပါသည်။',
        bestPractices: [
          'ပြုပြင်ချက်များကို မူရင်းနှင့် ပြင်ဆင်ပြီး နှစ်ဖက်ယှဉ်တွဲ ကြည့်ရှု၍ အတည်ပြုအသုံးပြုပါ။',
        ],
        mizzimaPolicySafety:
          'စာလုံးပေါင်းနှင့် အသုံးအနှုန်း တိကျမှုသည် သတင်းဌာန၏ ယုံကြည်စိတ်ချရမှုကို ခိုင်မာစေပါသည်။',
      },
    ],
    []
  );

  const filteredTips = useMemo(() => {
    if (!searchQuery.trim()) return tipsList;
    const query = searchQuery.toLowerCase();
    return tipsList.filter(
      (tip) =>
        tip.title.toLowerCase().includes(query) ||
        tip.description.toLowerCase().includes(query) ||
        tip.keywords.some((kw) => kw.includes(query))
    );
  }, [searchQuery, tipsList]);

  useEffect(() => {
    if (filteredTips.length > 0 && !filteredTips.some((t) => t.id === selectedModule)) {
      setSelectedModule(filteredTips[0].id);
    }
  }, [filteredTips, selectedModule]);

  if (!isOpen) return null;

  const currentTip = tipsList.find((tip) => tip.id === selectedModule) || tipsList[0];

  return (
    <div
      className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs flex justify-center items-end sm:items-center z-50 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tips-modal-title"
    >
      <div className="w-full max-w-4xl bg-white border border-stone-200 rounded-t-2xl sm:rounded-[4px] shadow-xl overflow-hidden flex flex-col max-h-[92vh] animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-200 px-6 py-4 gap-3 bg-stone-50">
          <div className="space-y-0.5">
            <h3
              id="tips-modal-title"
              className="text-lg font-bold font-serif text-stone-900 flex items-center gap-2"
            >
              <MaterialIcon name="lightbulb" size={20} className="text-amber-600 shrink-0" />
              <span>လုပ်ဆောင်ချက်ဆိုင်ရာ လမ်းညွှန်ချက်များ</span>
            </h3>
            <p className="text-xs text-stone-600 font-sans">
              Mizzima Newsroom AI Modules &amp; House-Style Guide
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400 flex items-center">
                <MaterialIcon name="search" size={16} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="လမ်းညွှန် ရှာဖွေရန်..."
                className="w-full min-h-[40px] pl-9 pr-3 py-1.5 text-xs bg-white border border-stone-300 rounded-[4px] text-stone-900 placeholder-stone-400 focus:outline-none focus:border-blue-600 font-sans"
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close tips modal"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[4px] text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 transition-colors cursor-pointer shrink-0"
            >
              <MaterialIcon name="close" size={20} />
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          <div className="w-full md:w-64 bg-stone-50 border-b md:border-b-0 md:border-r border-stone-200 p-3 flex md:flex-col gap-1.5 overflow-x-auto md:overflow-y-auto shrink-0">
            {filteredTips.map((tip) => {
              const isSelected = currentTip.id === tip.id;
              return (
                <button
                  key={tip.id}
                  type="button"
                  onClick={() => setSelectedModule(tip.id)}
                  className={`min-h-[40px] px-3 py-2 rounded-[4px] text-left text-xs font-sans font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1a1a1a] text-white font-medium shadow-xs'
                      : 'text-stone-700 hover:bg-stone-200/60 hover:text-stone-900'
                  }`}
                >
                  {tip.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 p-6 overflow-y-auto space-y-5 font-sans text-stone-700">
            <div className="space-y-1.5">
              <h4 className="text-lg font-bold font-serif text-stone-900">{currentTip.title}</h4>
              <p className="text-sm text-stone-700 leading-relaxed">{currentTip.description}</p>
            </div>

            <div className="p-4 bg-stone-50 border border-stone-200 rounded-[4px] space-y-1.5">
              <h5 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                အလုပ်လုပ်ပုံ (How It Works)
              </h5>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                {currentTip.howItWorks}
              </p>
            </div>

            <div className="space-y-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                အကောင်းဆုံး အသုံးပြုနည်းများ (Best Practices)
              </h5>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-stone-700 leading-relaxed">
                {currentTip.bestPractices.map((bp, i) => (
                  <li key={i}>{bp}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-[4px] flex items-start gap-2.5">
              <MaterialIcon name="verified_user" size={20} className="text-blue-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h5 className="text-xs font-bold text-blue-900">Mizzima Policy &amp; Safety</h5>
                <p className="text-xs text-blue-950/90 leading-relaxed">
                  {currentTip.mizzimaPolicySafety}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end px-6 py-4 border-t border-stone-200 bg-stone-50">
          <button
            type="button"
            onClick={onClose}
            className="md2-btn md2-btn-contained min-h-[40px] px-6 py-2 bg-[#1a1a1a] hover:bg-[#b41e1e] text-white rounded-[4px] text-sm font-semibold font-sans cursor-pointer transition-colors shadow-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModuleTipsModal;
