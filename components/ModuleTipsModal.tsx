import React, { useState, useMemo, useEffect } from 'react';
import { Lightbulb, Search, X, ShieldCheck } from 'lucide-react';

export type ModuleTipType =
  | 'file'
  | 'url'
  | 'report'
  | 'en2my'
  | 'my2en'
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
  initialSelectedModule = 'file',
}) => {
  const [selectedModule, setSelectedModule] = useState<ModuleTipType>(initialSelectedModule);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setSelectedModule(initialSelectedModule);
  }, [initialSelectedModule]);

  const tipsList: TipItem[] = useMemo(
    () => [
      {
        id: 'file',
        label: 'စာဖိုင် (File)',
        title: 'စာဖိုင်မှ သတင်းရေးသားခြင်း (File Input)',
        keywords: ['file', 'စာဖိုင်', 'docx', 'pdf', 'upload', 'တင်ခြင်း'],
        description:
          'ကွန်ပျူတာ သို့မဟုတ် ဖုန်းထဲတွင် သိမ်းဆည်းထားသော သတင်းကုန်ကြမ်း၊ မှတ်တမ်းဖိုင်များကို အခြေခံ၍ သတင်းဆောင်းပါး သို့မဟုတ် Broadcast ဇာတ်ညွှန်း ရေးသားပေးသော စနစ်ဖြစ်သည်။',
        howItWorks:
          'စနစ်ထဲသို့ တင်လိုက်သော .txt, .pdf သို့မဟုတ် .docx ဖိုင်ထဲရှိ စာသားအချက်အလက်အားလုံးကို Gemini AI မှ အသေးစိတ် ဖတ်ရှုပြီး သတ်မှတ်ထားသော သတင်းအလျား၊ လေသံနှင့် မဇ္ဈိမစံနှုန်းများအတိုင်း သတင်းဆောင်းပါးတပုဒ်အဖြစ် ပြုစုပေးပါသည်။',
        bestPractices: [
          'ဖိုင်ထဲရှိ စာသားအချက်အလက်များသည် တိကျစစ်မှန်ပြီး ရှေ့နောက်ညီညွတ်မှု ရှိရပါမည်။',
          'အချက်အလက် ကွဲလွဲနေခြင်း သို့မဟုတ် မပြည့်စုံခြင်းများရှိက သတင်း၏ ခိုင်မာမှုကို ထိခိုက်စေနိုင်သည်။',
          'ဖိုင်အရွယ်အစား အလွန်ကြီးမားလွန်းပါက အဓိက သတင်းအနှစ်ချုပ်များကိုသာ ဦးစွာ ရွေးထုတ်တင်ပြရန် အကြံပြုပါသည်။',
        ],
        mizzimaPolicySafety:
          'Mizzima AI Code of Conduct အရ လုံခြုံမှုမရှိသော သတင်းရင်းမြစ်များ၏ လျှို့ဝှက်ချက် ဖော်ပြထားသော ဖိုင်များ သို့မဟုတ် မူပိုင်ခွင့်မလွတ်ကင်းသည့် ဒေတာဖိုင်များကို တင်သွင်းခြင်း မပြုရပါ။',
      },
      {
        id: 'url',
        label: 'ဝဘ်လင့်ခ် (URL)',
        title: 'ဝဘ်လင့်ခ် (URL) မှ သတင်းရေးသားခြင်း',
        keywords: ['url', 'ဝဘ်ဆိုက်', 'လင့်', 'link', 'website'],
        description:
          'တရားဝင် သတင်းဌာနများ သို့မဟုတ် ဝဘ်စာမျက်နှာများ၏ လင့်ခ် (URL) ကို အသုံးပြု၍ သတင်းဆောင်းပါးများကို ထုတ်ယူ ဆန်းစစ်နိုင်သော စနစ်ဖြစ်သည်။',
        howItWorks:
          'သင်ထည့်သွင်းလိုက်သော သတင်းလင့်ခ်မှ ကြော်ငြာများနှင့် Sidebar များကို ဖယ်ထုတ်ပြီး မူရင်းသတင်းစာသားများကိုသာ သီးသန့်ဆွဲထုတ်ကာ မဇ္ဈိမသတင်းစတိုင်ဖြင့် ပြန်လည်ရေးသားပေးပါသည်။',
        bestPractices: [
          'Facebook သို့မဟုတ် လူမှုကွန်ရက် ပို့စ်လင့်ခ်များအစား တရားဝင် သတင်းဝဘ်ဆိုက်များ၏ လင့်ခ်များကိုသာ သုံးပါ။',
          'လင့်ခ်သည် အများပြည်သူ ဝင်ရောက်ဖတ်ရှုနိုင်သော လင့်ခ်ဖြစ်ရန် လိုအပ်ပါသည်။',
          'Main page သို့မဟုတ် Category page လင့်ခ်များအစား သတင်းဆောင်းပါး တိုက်ရိုက်လင့်ခ်ကိုသာ ထည့်သွင်းပါ။',
        ],
        mizzimaPolicySafety:
          'အခြားသတင်းဌာနတခုခု၏ သတင်းကို ပြန်လည်ကိုးကားပါက မူရင်းသတင်းဌာနကို ပွင့်လင်းမြင်သာစွာ Attribution ထည့်သွင်းပေးရပါမည်။',
      },
      {
        id: 'report',
        label: 'အစီရင်ခံစာ (Report)',
        title: 'အစီရင်ခံစာမှ သတင်းရေးသားမှု (Report Option)',
        keywords: ['report', 'အစီရင်ခံစာ', 'ထုတ်ပြန်ချက်', 'un', 'ngo', 'သုတေသန'],
        description:
          'ကုလသမဂ္ဂအဖွဲ့အစည်းများ (UN)၊ နိုင်ငံတကာ လူ့အခွင့်အရေးနှင့် သုတေသနအဖွဲ့များ၏ အစီရင်ခံစာများကို သတင်းနှင့် ဇယားများအဖြစ် ပြောင်းလဲပေးသည့် စနစ်ဖြစ်သည်။',
        howItWorks:
          'ရှုပ်ထွေးသော ဒေတာကိန်းဂဏန်းများနှင့် ဇယားများမှ သတင်းတန်ဖိုးအရှိဆုံး အချက်များကို ထုတ်ယူပြီး မဇ္ဈိမစံနှုန်းဖြင့် သတင်းဆောင်းပါးနှင့် ဇယားပုံစံများကို တွဲဖက်ဖန်တီးပေးပါသည်။',
        bestPractices: [
          'အစီရင်ခံစာထဲရှိ ရှာဖွေတွေ့ရှိချက် အကျဉ်းချုပ်များ သို့မဟုတ် PDF ဖိုင်ကို တိုက်ရိုက်တင်သွင်းနိုင်ပါသည်။',
          'ဒေတာဇယားများနှင့် ကောက်ချက်များကို ရှင်းလင်းစွာဖော်ပြထားသော စာသားများကို သုံးခြင်းဖြင့် ပိုမိုတိကျသော သတင်းကို ရရှိပါမည်။',
          'သတင်းလေသံအတွက် နေ့စဉ်သတင်းပုံစံ သို့မဟုတ် Investigative ပုံစံကို ရွေးချယ်အသုံးပြုနိုင်ပါသည်။',
        ],
        mizzimaPolicySafety:
          'သတင်းရင်းမြစ် တိကျခိုင်မာစေရန် အစီရင်ခံစာထုတ်ပြန်သည့် အဖွဲ့အစည်းကို ဦးစွာ စိစစ်ပြီးမှသာ ထုတ်ဝေရပါမည်။',
      },
      {
        id: 'en2my',
        label: 'အင်္ဂလိပ် → မြန်မာ',
        title: 'အင်္ဂလိပ်မှ မြန်မာ ပြောင်းလဲခြင်း (En to My)',
        keywords: ['translate', 'translation', 'en2my', 'အင်္ဂလိပ်', 'မြန်မာ', 'ဘာသာပြန်'],
        description:
          'နိုင်ငံတကာ အင်္ဂလိပ်သတင်းလင့်ခ်များကို မဇ္ဈိမ မြန်မာသတင်းစံနှုန်းအသုံးအနှုန်းများဖြင့် ပြန်ဆိုရေးသားသည့် စနစ်ဖြစ်သည်။',
        howItWorks:
          'အင်္ဂလိပ်စာမူမှ ဆိုလိုရင်းနှင့် အဓိကအချက်များကို ဘာသာပြန်ဆိုပြီးနောက် မဇ္ဈိမ House Style (ဂုဏ်ပုဒ်များ၊ တိုင်းရင်းသားအဖွဲ့နှင့် ပါတီအတိုကောက်များ၊ ကိန်းဂဏန်းစည်းမျဉ်းများ) အတိုင်း သတင်းအဖြစ် ပြန်လည်ရေးသားပေးပါသည်။',
        bestPractices: [
          'Reuters, AP, AFP စသည့် နိုင်ငံတကာသတင်းဌာနများ၏ တရားဝင်လင့်ခ်များကို အသုံးပြုပါ။',
          'ဘာသာပြန်ထားသော မူလစာသားနှင့် ပြန်လည်ရေးသားထားသော သတင်းကို နှိုင်းယှဉ်စစ်ဆေးနိုင်ပါသည်။',
        ],
        mizzimaPolicySafety:
          'မူရင်းအရင်းအမြစ်ပါ ဘက်လိုက်မှုများ သို့မဟုတ် အမုန်းစကားများ မပါဝင်စေရန် လူကိုယ်တိုင် စိစစ်အတည်ပြုရပါမည်။',
      },
      {
        id: 'my2en',
        label: 'မြန်မာ → အင်္ဂလိပ်',
        title: 'မြန်မာမှ အင်္ဂလိပ် ပြောင်းလဲခြင်း (My to En)',
        keywords: ['translate', 'translation', 'my2en', 'မြန်မာ', 'အင်္ဂလိပ်', 'english'],
        description:
          'ပြည်တွင်း မြန်မာသတင်းလင့်ခ်များကို နိုင်ငံတကာ စာဖတ်သူများအတွက် သန့်ရှင်းသပ်ရပ်သော အင်္ဂလိပ်သတင်းအဖြစ် ရေးသားပေးသော စနစ်ဖြစ်သည်။',
        howItWorks:
          'မြန်မာလင့်ခ်ထဲမှ သတင်းဒေတာများကို ဆွဲယူကာ Mizzima English စံနှုန်းနှင့် နိုင်ငံတကာ သတင်းအရေးအသားပုံစံအတိုင်း ပြန်လည်သီကုံးပေးပါသည်။',
        bestPractices: [
          'ပုဂ္ဂိုလ်အမည်နှင့် ကျေးရွာ/မြို့နယ်အမည်များ၏ အင်္ဂလိပ်စာလုံးပေါင်းကို လူကိုယ်တိုင် ထပ်မံစစ်ဆေးပါ။',
        ],
        mizzimaPolicySafety:
          'နိုင်ငံတကာသို့ သတင်းဖြန့်ဝေရာတွင် အချက်အလက်လွဲချော်မှု မရှိစေရန် တင်းကျပ်စွာ စစ်ဆေးရပါမည်။',
      },
      {
        id: 'text',
        label: 'စာသားဘာသာပြန်',
        title: 'စာသားတိုက်ရိုက် ဘာသာပြန်ခြင်း (Direct Text Translation)',
        keywords: ['text', 'translate', 'စာသား', 'ကူးထည့်', 'direct'],
        description:
          'လင့်ခ် သို့မဟုတ် ဖိုင်မလိုဘဲ မိမိဘာသာပြန်လိုသော စာသားကို ကူးယူထည့်သွင်း၍ မဇ္ဈိမစံနှုန်းဖြင့် တိုက်ရိုက် ဘာသာပြန်ယူနိုင်သော စနစ်ဖြစ်သည်။',
        howItWorks:
          'ကူးထည့်လိုက်သော စာသား၏ ဘာသာစကားကို အလိုအလျောက် သိရှိပြီး အင်္ဂလိပ်-မြန်မာ နှစ်ဘာသာကြား မဇ္ဈိမအသုံးအနှုန်းများနှင့်အညီ ဘာသာပြန်ပေးပါသည်။',
        bestPractices: [
          'စာလုံးရေ ၁၅၀၀ ခန့်အထိ အပိုင်းလိုက် ဘာသာပြန်ခြင်းက ပိုမိုမြန်ဆန်တိကျသော ရလဒ်ကို ပေးပါသည်။',
        ],
        mizzimaPolicySafety:
          'အတည်မပြုရသေးသော ကောလာဟလ စာသားများကို စိစစ်ခြင်းမရှိဘဲ ထုတ်ဝေခြင်း ရှောင်ကြဉ်ပါ။',
      },
      {
        id: 'style',
        label: 'သတင်းဟန်နှင့် အရှည်',
        title: 'သတင်းဟန်နှင့် အရှည်ရွေးချယ်မှု (Script Preferences)',
        keywords: ['style', 'tone', 'length', 'type', 'ပုံစံ', 'လေသံ'],
        description:
          'ရေးသားမည့်သတင်း၏ အရှည်အတို၊ လေသံနှင့် သတင်းကဏ္ဍပုံစံတို့ကို စိတ်ကြိုက်ရွေးချယ်နိုင်သည့်စနစ် ဖြစ်သည်။',
        howItWorks:
          'ရွေးချယ်လိုက်သော Tone, Length နှင့် Reporting Genre စံနှုန်းများကို AI အင်ဂျင်ထဲသို့ ထည့်သွင်းပြီး သတင်းကို အံကိုက်ဖန်တီးပေးပါသည်။',
        bestPractices: [
          'ရုပ်သံဖတ်ကြားမည့် ဗီဒီယိုဖြစ်ပါက ၁ မိနစ်စာ သို့မဟုတ် ၅ မိနစ်စာကို ရွေးချယ်ပါ။',
          'ဝဘ်ဆိုက်ဆောင်းပါးအတွက် ပုံမှန် သို့မဟုတ် သတင်းဆောင်းပါးရှည် (Long Form) ကို ရွေးချယ်ပါ။',
        ],
        mizzimaPolicySafety:
          'သတင်းအကြောင်းအရာ၏ အမှန်တရားပေါ်မူတည်၍ လေသံကို ရိုးသားစွာ ရွေးချယ်ရမည်။',
      },
      {
        id: 'seo',
        label: 'SEO Optimization',
        title: 'SEO နှင့် သော့ချက်စာလုံးအကြံပေး (SEO Optimization)',
        keywords: ['seo', 'keyword', 'meta', 'title', 'tag', 'ရှာဖွေမှု'],
        description:
          'ရေးသားပြီးသောသတင်းများကို ဝဘ်ဆိုက်နှင့် ရှာဖွေရေးအင်ဂျင်များတွင် လူရှာဖွေရလွယ်ကူစေရန် အကြံပြုပေးသောစနစ်ဖြစ်သည်။',
        howItWorks:
          'ဆောင်းပါးပါ အဓိကအချက်များကို ဆန်းစစ်ပြီး မဇ္ဈိမခေါင်းစဉ်စည်းမျဉ်းနှင့် ကိုက်ညီသော Meta Title, Meta Description နှင့် Hashtags များကို ထုတ်လုပ်ပေးပါသည်။',
        bestPractices: [
          'သတင်းမဖန်တီးမီ "SEO ရှာဖွေမှု အကောင်းဆုံးပြင်ဆင်မည်" ခလုတ်ကို ဖွင့်ထားပါ။',
        ],
        mizzimaPolicySafety:
          'စာဖတ်သူကို လှည့်စားသော Clickbait ခေါင်းစဉ်များ တင်ခြင်းမျိုးကို မူဝါဒအရ တားမြစ်ထားပါသည်။',
      },
      {
        id: 'proofreader',
        label: 'AI သတ်ပုံစစ်ဆေးရေး',
        title: 'မဇ္ဈိမစံနှုန်း သတ်ပုံစိစစ်ပြင်ဆင်ရေး (AI Proofreader)',
        keywords: ['proofread', 'proofreader', 'diff', 'စာလုံးပေါင်း', 'သတ်ပုံ', 'သဒ္ဒါ'],
        description:
          'မြန်မာသတင်းစာသားများကို မဇ္ဈိမ House Style နှင့် မြန်မာစာလုံးပေါင်းသတ်ပုံစံနှုန်းအတိုင်း စိစစ်ပြင်ဆင်ပေးသော စနစ်ဖြစ်သည်။',
        howItWorks:
          'ဂုဏ်ပုဒ်များ (ဦး/ဒေါ်/ရာထူး)၊ တိုင်းရင်းသားအဖွဲ့နှင့် ပါတီအတိုကောက်များ၊ စစ်ကော်မရှင်/စစ်အုပ်စု ဝေါဟာရများ၊ တ/တစ် သတ်ပုံနှင့် ကိန်းဂဏန်းစည်းမျဉ်းများကို စစ်ဆေးပြီး Diff နှိုင်းယှဉ်ချက်ဖြင့် ပြသပေးပါသည်။',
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
      <div className="w-full max-w-4xl bg-white border border-stone-200 rounded-t-2xl sm:rounded-2xl shadow-xl flex flex-col h-[92vh] sm:h-[82vh] overflow-hidden animate-fade-in">
        {/* Unified Light Editorial Header */}
        <div className="bg-stone-50 border-b border-stone-200 px-5 py-4 flex items-center justify-between gap-4">
          <div className="space-y-0.5 min-w-0">
            <h3
              id="tips-modal-title"
              className="text-base sm:text-lg font-bold font-serif text-stone-900 flex items-center gap-2 truncate"
            >
              <Lightbulb className="w-5 h-5 text-amber-600 shrink-0" />
              <span className="truncate">မဇ္ဈိမ သတင်းခန်း မော်ဂျူးလမ်းညွှန်ချက်များ</span>
            </h3>
            <p className="text-xs text-stone-600 font-sans truncate">
              MZM Newsroom AI မော်ဂျူးတခုချင်းစီ၏ အလုပ်လုပ်ပုံနှင့် ကျင့်ဝတ်လမ်းညွှန်
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tips"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center text-stone-500 hover:text-stone-900 rounded-xl hover:bg-stone-200/60 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-5 py-3 bg-white border-b border-stone-200 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="လုပ်ဆောင်ချက် ရှာဖွေရန်... (ဥပမာ- SEO, စာဖိုင်, သတ်ပုံ)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[40px] pl-10 pr-8 py-2 text-xs sm:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-stone-900 font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <span className="text-xs text-stone-500 font-mono tabular-nums hidden sm:inline shrink-0">
            {filteredTips.length} items
          </span>
        </div>

        {/* Split Sidebar & Detail Pane */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          <div className="w-full md:w-1/3 bg-stone-50 border-b md:border-b-0 md:border-r border-stone-200 overflow-y-auto max-h-[26vh] md:max-h-full">
            <div className="p-3 space-y-1">
              {filteredTips.length === 0 ? (
                <p className="p-4 text-center text-xs text-stone-500 font-sans">ရှာဖွေမှုရလဒ်မရှိပါ</p>
              ) : (
                filteredTips.map((tip) => {
                  const isActive = selectedModule === tip.id;
                  return (
                    <button
                      key={tip.id}
                      type="button"
                      onClick={() => setSelectedModule(tip.id)}
                      className={`w-full min-h-[42px] text-left px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center text-xs sm:text-sm font-sans ${
                        isActive
                          ? 'bg-blue-600 text-white font-semibold shadow-xs'
                          : 'text-stone-700 hover:bg-stone-200/60'
                      }`}
                    >
                      <span className="truncate">{tip.label}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="w-full md:w-2/3 p-5 sm:p-6 overflow-y-auto space-y-5 bg-white font-sans select-text">
            <div className="space-y-2 border-b border-stone-200 pb-4">
              <h4 className="text-base sm:text-lg font-bold text-stone-900 font-serif leading-snug">
                {currentTip.title}
              </h4>
              <p className="text-sm text-stone-700 leading-relaxed bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                {currentTip.description}
              </p>
            </div>

            <div className="space-y-2">
              <h5 className="font-bold text-stone-900 text-sm font-serif">အလုပ်လုပ်ပုံ</h5>
              <p className="text-sm text-stone-700 leading-relaxed">{currentTip.howItWorks}</p>
            </div>

            <div className="space-y-2.5 bg-stone-50 border border-stone-200 p-4 rounded-xl">
              <h5 className="font-bold text-stone-900 text-sm font-serif">
                အကောင်းဆုံးရလဒ်ရရှိရန် အကြံပြုချက်များ
              </h5>
              <ul className="space-y-1.5 pl-5 list-disc text-xs sm:text-sm text-stone-700 leading-relaxed">
                {currentTip.bestPractices.map((bp, index) => (
                  <li key={index}>{bp}</li>
                ))}
              </ul>
            </div>

            <div className="bg-blue-50/60 border border-blue-200 p-4 rounded-xl text-xs sm:text-sm text-stone-800 space-y-1.5 leading-relaxed">
              <h5 className="font-bold text-blue-900 font-serif flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
                <span>မဇ္ဈိမ AI ကျင့်ဝတ်သတိပေးချက်</span>
              </h5>
              <p className="text-stone-700">{currentTip.mizzimaPolicySafety}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-stone-200 px-5 py-3.5 bg-stone-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
          <p className="text-xs text-stone-500 font-sans">Mizzima Newsroom Editor Guide</p>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[42px] px-6 py-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold font-sans rounded-xl text-xs sm:text-sm cursor-pointer transition-colors"
          >
            စာမျက်နှာသို့ ပြန်သွားမည်
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModuleTipsModal;
