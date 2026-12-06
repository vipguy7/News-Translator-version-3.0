import React, { useState, useMemo, useEffect, useDeferredValue } from 'react';
import MaterialIcon from './MaterialIcon';
import { MaterialButton, MaterialDialog } from './MaterialUI';

export type ModuleTipType = 'url' | 'text' | 'style' | 'seo' | 'proofreader';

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

const TIPS_LIST: TipItem[] = [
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
];

const ModuleTipsModal: React.FC<ModuleTipsModalProps> = ({
  isOpen,
  onClose,
  initialSelectedModule = 'url',
}) => {
  const [selectedModule, setSelectedModule] = useState<ModuleTipType>(initialSelectedModule);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const deferredSearch = useDeferredValue(searchQuery);

  useEffect(() => {
    setSelectedModule(initialSelectedModule);
  }, [initialSelectedModule]);

  const filteredTips = useMemo(() => {
    if (!deferredSearch.trim()) return TIPS_LIST;
    const query = deferredSearch.toLowerCase();
    return TIPS_LIST.filter(
      (tip) =>
        tip.title.toLowerCase().includes(query) ||
        tip.description.toLowerCase().includes(query) ||
        tip.keywords.some((kw) => kw.includes(query))
    );
  }, [deferredSearch]);

  useEffect(() => {
    if (filteredTips.length > 0 && !filteredTips.some((t) => t.id === selectedModule)) {
      setSelectedModule(filteredTips[0].id);
    }
  }, [filteredTips, selectedModule]);

  const currentTip = TIPS_LIST.find((tip) => tip.id === selectedModule) || TIPS_LIST[0];

  return (
    <MaterialDialog
      isOpen={isOpen}
      onClose={onClose}
      titleId="tips-modal-title"
      title="လုပ်ဆောင်ချက်ဆိုင်ရာ လမ်းညွှန်ချက်များ"
      subtitle="Mizzima Newsroom AI Modules & House-Style Guide"
      icon="lightbulb"
      iconClassName="text-amber-600"
      maxWidthClass="max-w-4xl"
      headerRight={
        <div className="m3-field-group flex items-center px-3 gap-2 w-full sm:w-60">
          <MaterialIcon name="search" size={16} className="text-[#1a1a1a]/45 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="လမ်းညွှန် ရှာဖွေရန်..."
            className="w-full min-h-[38px] bg-transparent border-0 py-1 text-xs text-[#1a1a1a] placeholder-[#1a1a1a]/40 focus:outline-none font-sans"
          />
        </div>
      }
      footer={
        <div className="flex justify-end">
          <MaterialButton variant="filled" size="md" onClick={onClose}>
            <span>Close</span>
          </MaterialButton>
        </div>
      }
    >
      <div className="flex flex-col md:flex-row min-h-[380px]">
        <div className="w-full md:w-64 bg-[#f9f7f3] border-b md:border-b-0 md:border-r border-[#1a1a1a]/10 p-3 flex md:flex-col gap-1.5 overflow-x-auto md:overflow-y-auto shrink-0">
          {filteredTips.map((tip) => {
            const isSelected = currentTip.id === tip.id;
            return (
              <button
                key={tip.id}
                type="button"
                onClick={() => setSelectedModule(tip.id)}
                className={`m3-btn min-h-[40px] px-3 py-2 rounded-[10px] text-left justify-start text-xs font-sans font-medium whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#1a1a1a] text-white font-semibold shadow-xs'
                    : 'text-[#1a1a1a]/75 hover:bg-[#ece7dd] hover:text-[#1a1a1a]'
                }`}
              >
                {tip.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-5 font-sans text-[#1a1a1a]/80">
          <div className="space-y-1.5">
            <h4 className="text-lg font-bold font-serif text-[#1a1a1a]">{currentTip.title}</h4>
            <p className="text-sm text-[#1a1a1a]/80 leading-relaxed">{currentTip.description}</p>
          </div>

          <div className="p-4 bg-[#f9f7f3] border border-[#1a1a1a]/12 rounded-[12px] space-y-1.5">
            <h5 className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a]/75">
              အလုပ်လုပ်ပုံ (How It Works)
            </h5>
            <p className="text-xs sm:text-sm text-[#1a1a1a]/80 leading-relaxed">
              {currentTip.howItWorks}
            </p>
          </div>

          <div className="space-y-2">
            <h5 className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a]/75">
              အကောင်းဆုံး အသုံးပြုနည်းများ (Best Practices)
            </h5>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-[#1a1a1a]/80 leading-relaxed">
              {currentTip.bestPractices.map((bp, i) => (
                <li key={i}>{bp}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-[12px] flex items-start gap-2.5">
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
    </MaterialDialog>
  );
};

export default ModuleTipsModal;
