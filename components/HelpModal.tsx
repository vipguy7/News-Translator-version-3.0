import React from 'react';
import { X, BookOpen, CheckCircle2 } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HELP_MODULES = [
  {
    title: 'စာကြမ်းဖိုင်မှ သတင်းအချော ရေးသားခြင်း (File Input)',
    desc: 'မိမိရေးသားထားသည့် စာကြမ်းဖိုင် .txt, .pdf သို့မဟုတ် .docx ဖိုင်ကို ရွေးချယ်ပြီး၊ ဗီဒီယိုသတင်း script သို့မဟုတ် သတင်းစာသား အချောကို ပြန်လည်ရေးသားပေးပါသည်။ မူရင်းအချက်အလက်များထက် ကျော်လွန်ဖန်တီးခြင်း မရှိစေရန် ထိန်းညှိထားပါသည်။',
  },
  {
    title: 'ဝဘ်ဆိုက် (URL) မှ သတင်းထုတ်လုပ်ခြင်း',
    desc: 'အသုံးပြုလိုသည့် သတင်း web link ကို ထည့်သွင်းလိုက်ပါက စာမျက်နှာမှ သတင်းစာသားများကို သီးသန့်ဆွဲထုတ်ပြီး ရွေးချယ်ထားသော သတင်းပုံစံသို့ ပြန်လည်ရေးသားပေးပါသည်။',
  },
  {
    title: 'ဘာသာပြန်သတင်း (အင်္ဂလိပ် - မြန်မာ)',
    desc: 'မူရင်း အင်္ဂလိပ်သတင်းလင့်ခ်ကို ထည့်သွင်းပြီး မြန်မာဘာသာသို့ မဇ္ဈိမသတင်းခန်း စံနှုန်းများနှင့်အညီ ပြန်ဆိုရေးသားပေးပါသည်။',
  },
  {
    title: 'ဘာသာပြန်သတင်း (မြန်မာ - အင်္ဂလိပ်)',
    desc: 'မူရင်း မြန်မာသတင်းလင့်ခ်ကို ထည့်သွင်းပြီး နိုင်ငံတကာစံနှုန်းမီ အင်္ဂလိပ်သတင်းအဖြစ် ပြန်ဆိုရေးသားပေးပါသည်။',
  },
  {
    title: 'အစီရင်ခံစာ သတင်းရေးသားခြင်း (Report Option)',
    desc: 'ကုလသမဂ္ဂ (UN)၊ နိုင်ငံတကာအဖွဲ့အစည်းများနှင့် လွတ်လပ်သော သုတေသနအစီရင်ခံစာများ၊ ထုတ်ပြန်ချက်များကို ထည့်သွင်းပေးပါက အဓိကကိန်းဂဏန်းနှင့် ဇယားများပါဝင်သော သတင်းဆောင်းပါး ဖန်တီးပေးပါသည်။',
  },
  {
    title: 'မဇ္ဈိမစံနှုန်း စာလုံးပေါင်းနှင့် သတ်ပုံစစ်ဆေးခြင်း',
    desc: 'သတင်းရေးသားပြီးချိန်တွင် စာလုံးပေါင်းနှင့် သဒ္ဒါပြင်ဆင်မှု ခလုတ်ကို နှိပ်ပါက မဇ္ဈိမစံနှုန်းအတိုင်း စစ်ဆေးပြင်ဆင်၍ မူရင်းနှင့် နှိုင်းယှဉ်ပြသပေးပါသည်။',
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
      <div className="w-full max-w-3xl bg-white border border-stone-200 rounded-t-2xl sm:rounded-2xl shadow-xl flex flex-col max-h-[92vh] overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-stone-50">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-700" />
            <h3 id="help-modal-title" className="text-lg font-bold text-stone-900 font-serif">
              အသုံးပြုနည်း လမ်းညွှန်
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto font-sans text-stone-700">
          <p className="text-sm text-stone-800 leading-relaxed">
            MZM News Writer V3 တွင် ပါရှိသော လုပ်ဆောင်ချက်များအလိုက် အသုံးပြုပုံနှင့် မဇ္ဈိမသတင်းခန်း စံသတ်မှတ်ချက်များ-
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HELP_MODULES.map((item) => (
              <div key={item.title} className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5">
                <h4 className="font-bold text-stone-900 text-sm font-serif">{item.title}</h4>
                <p className="text-xs text-stone-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-xl space-y-2">
            <h4 className="font-bold text-blue-900 text-sm font-serif flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-blue-700" />
              မဇ္ဈိမသတင်းခန်း အရေးအသား စံနှုန်း (House Style)
            </h4>
            <ul className="list-disc pl-5 text-xs text-stone-700 space-y-1.5 leading-relaxed">
              <li>
                <strong>အမည်နှင့် ဂုဏ်ပုဒ်:</strong> ဦး၊ ဒေါ်၊ ကို၊ မ၊ ဒေါက်တာ နှင့် ရာထူးအဆင့်အတန်းများကို စာပိုဒ်တိုင်းတွင် အပြည့်အစုံ ထည့်သွင်းဖော်ပြသည်။
              </li>
              <li>
                <strong>အဖွဲ့အစည်းနှင့် ပါတီအတိုကောက်:</strong> ပထမဆုံးအကြိမ် ဖော်ပြရာတွင် မြန်မာအမည်အပြည့်အစုံနှင့် အင်္ဂလိပ်အတိုကောက်ကို တွဲဖက်ဖော်ပြသည် (ဥပမာ - ကရင်အမျိုးသားအစည်းအရုံး (KNU)၊ အမျိုးသားဒီမိုကရေစီအဖွဲ့ချုပ် (NLD))။
              </li>
              <li>
                <strong>နိုင်ငံရေးဝေါဟာရနှင့် ကိန်းဂဏန်း:</strong> စစ်ကော်မရှင်တပ်/စစ်အုပ်စုတပ်၊ ကရင်နီပြည်နယ်၊ စာသားတွင် တစ်အစား &quot;တ&quot;၊ ၁ မှ ၉ အထိ စာသားဖြင့် ရေးသားပြီး ခေါင်းစဉ်တွင် ဂဏန်းဖြင့် ရေးသားသည်။
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-stone-200 bg-stone-50">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-sm font-semibold font-sans cursor-pointer transition-colors"
          >
            နားလည်ပါပြီ (ပိတ်မည်)
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
