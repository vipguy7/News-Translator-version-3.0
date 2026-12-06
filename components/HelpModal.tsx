import React from 'react';
import MaterialIcon from './MaterialIcon';
import { MaterialButton, MaterialDialog } from './MaterialUI';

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
  return (
    <MaterialDialog
      isOpen={isOpen}
      onClose={onClose}
      titleId="help-modal-title"
      title="အသုံးပြုနည်း လမ်းညွှန်"
      icon="menu_book"
      iconClassName="text-blue-700"
      maxWidthClass="max-w-3xl"
      footer={
        <div className="flex justify-end">
          <MaterialButton variant="filled" size="md" onClick={onClose}>
            <span>Close</span>
          </MaterialButton>
        </div>
      }
    >
      <div className="p-5 sm:p-6 space-y-6 font-sans text-[#1a1a1a]/80">
        <p className="text-sm text-[#1a1a1a] leading-relaxed">
          MZM News Writer တွင် ပါရှိသော လုပ်ဆောင်ချက်များအလိုက် အသုံးပြုပုံနှင့် မဇ္ဈိမသတင်းခန်း စံသတ်မှတ်ချက်များ-
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HELP_MODULES.map((item) => (
            <div
              key={item.title}
              className="p-4 bg-[#f9f7f3] rounded-[12px] border border-[#1a1a1a]/12 space-y-1.5"
            >
              <h4 className="font-bold text-[#1a1a1a] text-sm font-serif">{item.title}</h4>
              <p className="text-xs text-[#1a1a1a]/70 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-[12px] space-y-2">
          <h4 className="font-bold text-blue-900 text-sm font-serif flex items-center gap-1.5">
            <MaterialIcon name="check_circle" size={16} className="text-blue-700" />
            <span>မဇ္ဈိမသတင်းခန်း အရေးအသား စံနှုန်း (House Style &amp; Ethics)</span>
          </h4>
          <ul className="list-disc pl-5 text-xs text-[#1a1a1a]/80 space-y-1.5 leading-relaxed">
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
    </MaterialDialog>
  );
};

export default HelpModal;
