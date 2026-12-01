import React from 'react';
import MaterialIcon from './MaterialIcon';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HELP_MODULES = [
  {
    title: '၁။ သတင်းရင်းမြစ် (URL နှင့် Copied Text)',
    desc: 'အင်္ဂလိပ် သို့မဟုတ် မြန်မာသတင်းလင့်ခ် (URL) သို့မဟုတ် ကူးထည့်စာသား (Copied Text) ကို ထည့်သွင်း၍ သတင်းစာမူနှင့် ဗီဒီယိုဇာတ်ညွှန်းများ ထုတ်လုပ်နိုင်ပါသည်။',
  },
  {
    title: '၂။ Content Type (News Post နှင့် Video Voice-Over)',
    desc: 'News Post (တရားဝင် သတင်းရေးသားမှု စာသား) သို့မဟုတ် Video Voice-Over Script (ဗီဒီယို နောက်ခံအသံသွင်း ဇာတ်ညွှန်း) နှစ်မျိုးမှ ရွေးချယ်ထုတ်လုပ်နိုင်ပါသည်။',
  },
  {
    title: '၃။ Type-1, Type-2 နှင့် Type-3 ပုံစံများ',
    desc: 'Type-1 (အင်္ဂလိပ်မှ မြန်မာသို့ အချက်အလက်မလျော့ တိုက်ရိုက်ဘာသာပြန်)၊ Type-2 (နားလည်လွယ်သော မဇ္ဈိမသတင်းဟန်)၊ Type-3 (သဘာဝဘေးနှင့် အရေးကြီးဖြစ်ရပ် LIVE တင်ဆက်ဟန်) တို့ကို ရွေးချယ်နိုင်ပါသည်။',
  },
  {
    title: '၄။ SEO News Titles, Bulletins, Hashtags & Safety',
    desc: 'SEO ခေါင်းစဉ် ၅ မျိုးနှင့် News Bulletins များကို တိုက်ရိုက်ထုတ်ယူနိုင်ပြီး Long Form များတွင် Hashtag ၃ ခုနှင့် အကြမ်းဖက်/သတ်သေ/ကလေးသူငယ်ဆိုင်ရာ သတိပေးချက် (Disclaimers) များ ပါဝင်ပါသည်။',
  },
];

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs flex justify-center items-end sm:items-center z-50 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
    >
      <div className="w-full max-w-3xl bg-white border border-stone-200 rounded-t-2xl sm:rounded-[4px] shadow-xl flex flex-col max-h-[92vh] overflow-hidden animate-fade-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-stone-50">
          <div className="flex items-center gap-2">
            <MaterialIcon name="menu_book" size={20} className="text-blue-700" />
            <h3 id="help-modal-title" className="text-lg font-bold text-stone-900 font-serif">
              အသုံးပြုနည်း လမ်းညွှန်
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[4px] text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 transition-colors cursor-pointer"
          >
            <MaterialIcon name="close" size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto font-sans text-stone-700">
          <p className="text-sm text-stone-800 leading-relaxed">
            MZM News Writer တွင် ပါရှိသော လုပ်ဆောင်ချက်များအလိုက် အသုံးပြုပုံနှင့် မဇ္ဈိမသတင်းခန်း စံသတ်မှတ်ချက်များ-
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HELP_MODULES.map((item) => (
              <div
                key={item.title}
                className="p-4 bg-stone-50 rounded-[4px] border border-stone-200 space-y-1.5"
              >
                <h4 className="font-bold text-stone-900 text-sm font-serif">{item.title}</h4>
                <p className="text-xs text-stone-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-[4px] space-y-2">
            <h4 className="font-bold text-blue-900 text-sm font-serif flex items-center gap-1.5">
              <MaterialIcon name="check_circle" size={16} className="text-blue-700" />
              မဇ္ဈိမသတင်းခန်း အရေးအသား စံနှုန်း (House Style &amp; Ethics)
            </h4>
            <ul className="list-disc pl-5 text-xs text-stone-700 space-y-1.5 leading-relaxed">
              <li>
                <strong>အမည်နှင့် ဂုဏ်ပုဒ်:</strong> ဦး၊ ဒေါ်၊ ကို၊ မ ဂုဏ်ပုဒ်များကို မြန်မာအမည်များရှေ့တွင်သာ စာပိုဒ်တိုင်း အပြည့်အစုံ ထည့်သွင်းပြီး နိုင်ငံတကာအမည်များရှေ့တွင် မသုံးပါ။ မူရင်းသတင်းတွင် မပါဝင်သော အမည်များကို ထပ်တိုးထည့်သွင်းခြင်း မပြုပါ။
              </li>
              <li>
                <strong>အဖွဲ့အစည်းနှင့် ပါတီအတိုကောက်:</strong> ပထမဆုံးအကြိမ် ဖော်ပြရာတွင် မြန်မာအမည်အပြည့်အစုံနှင့် အင်္ဂလိပ်အတိုကောက်ကို တွဲဖက်ဖော်ပြသည် (ဥပမာ - ကရင်အမျိုးသားအစည်းအရုံး (KNU)၊ အမျိုးသားဒီမိုကရေစီအဖွဲ့ချုပ် (NLD))။
              </li>
              <li>
                <strong>သတိပေးချက်နှင့် ကျင့်ဝတ်:</strong> အကြမ်းဖက်မှု၊ လူသတ်မှု၊ မိမိကိုယ်ကိုယ် အဆုံးစီရင်မှု (Suicide) နှင့် ကလေးသူငယ်ဆိုင်ရာ ထိခိုက်နစ်နာမှု သတင်းများတွင် သတိပေးချက် (Disclaimers) နှင့် အကာအကွယ်မူဝါဒများကို အလိုအလျောက် ထည့်သွင်းဖော်ပြသည်။
              </li>
            </ul>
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

export default HelpModal;
