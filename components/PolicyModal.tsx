import React, { useState } from 'react';
import MaterialIcon from './MaterialIcon';
import { MaterialButton, MaterialDialog } from './MaterialUI';

interface PolicyModalProps {
  isOpen: boolean;
  onAgree: () => void;
  onClose?: () => void;
  showCloseButton?: boolean;
}

const PolicyModal: React.FC<PolicyModalProps> = ({
  isOpen,
  onAgree,
  onClose,
  showCloseButton = false,
}) => {
  const [lang, setLang] = useState<'my' | 'en'>('my');

  return (
    <MaterialDialog
      isOpen={isOpen}
      onClose={showCloseButton ? onClose : undefined}
      titleId="policy-modal-title"
      title={lang === 'my' ? 'မဇ္ဈိမ သတင်းခန်း AI မူဝါဒ' : 'Mizzima Newsroom AI Policy'}
      subtitle={
        lang === 'my'
          ? 'ဂျာနယ်လစ်ဇင်ကျင့်ဝတ်နှင့်အညီ တာဝန်ယူမှုရှိသော နည်းပညာအသုံးပြုမှုစံနှုန်း'
          : 'Standards for Ethical and Responsible Use of AI in Journalism'
      }
      icon="verified_user"
      iconClassName="text-blue-700"
      maxWidthClass="max-w-3xl"
      headerRight={
        <div className="inline-flex bg-[#ece7dd] p-1 rounded-[10px] border border-[#1a1a1a]/12">
          <button
            type="button"
            onClick={() => setLang('my')}
            className={`m3-btn min-h-[34px] px-3 py-1 text-xs font-sans font-semibold rounded-[8px] whitespace-nowrap ${
              lang === 'my' ? 'bg-[#1a1a1a] text-white shadow-xs' : 'text-[#1a1a1a]/75 hover:text-[#1a1a1a]'
            }`}
          >
            မြန်မာဘာသာ
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`m3-btn min-h-[34px] px-3 py-1 text-xs font-sans font-semibold rounded-[8px] whitespace-nowrap ${
              lang === 'en' ? 'bg-[#1a1a1a] text-white shadow-xs' : 'text-[#1a1a1a]/75 hover:text-[#1a1a1a]'
            }`}
          >
            English
          </button>
        </div>
      }
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs text-[#1a1a1a]/65 font-sans flex items-center justify-center sm:justify-start gap-1.5">
            <MaterialIcon name="lock" size={16} className="text-[#1a1a1a]/55 shrink-0" />
            <span>
              {lang === 'my'
                ? 'ဆက်လက်အသုံးပြုရန် မူဝါဒကို သဘောတူလက်ခံရန် လိုအပ်ပါသည်။'
                : 'You must agree to Mizzima’s AI Policy to use this workspace.'}
            </span>
          </p>
          <div className="flex justify-center sm:justify-end gap-2.5 shrink-0">
            {showCloseButton && onClose && (
              <MaterialButton variant="outlined" size="md" onClick={onClose}>
                <span>Close</span>
              </MaterialButton>
            )}
            <MaterialButton variant="filled" size="md" onClick={onAgree}>
              <span>Agree &amp; Continue</span>
            </MaterialButton>
          </div>
        </div>
      }
    >
      <div className="p-5 sm:p-6 space-y-6 text-sm leading-relaxed text-[#1a1a1a]/80 font-sans select-text">
        {lang === 'my' ? (
          <div className="space-y-6">
            <p className="font-medium text-[#1a1a1a] text-[15px] leading-relaxed">
              မဇ္ဈိမမီဒီယာသည် နည်းပညာကို ဂျာနယ်လစ်ဇင်လုပ်ငန်းများတွင် အစားထိုးရန်အတွက်မဟုတ်ဘဲ ပိုမိုကောင်းမွန်လာစေရန် အထောက်အကူပြုပစ္စည်းအဖြစ်သာ အသုံးပြုရန် ကတိပြုထားပါသည်။ AI နည်းပညာသည် လူသားတို့၏ ဆုံးဖြတ်ချက်၊ ကျင့်ဝတ်ဆိုင်ရာ စဉ်းစားဆင်ခြင်မှု သို့မဟုတ် ဂျာနယ်လစ်ဇင်၏ တာဝန်ယူမှုစံနှုန်းများအတွက် အစားထိုးစရာ ကိရိယာ မဟုတ်ပါ။
            </p>

            <div className="space-y-3">
              <h4 className="text-base font-bold text-[#1a1a1a] font-serif border-b border-[#1a1a1a]/12 pb-2">
                ၁။ လမ်းညွှန်အခြေခံမူများ (Guiding Principles)
              </h4>
              <ul className="space-y-2.5 list-disc pl-5">
                <li>
                  <strong className="text-[#1a1a1a]">လူသားဦးဆောင်ပြီး တာဝန်ယူမှု (Human Accountability):</strong>{' '}
                  ထုတ်ဝေလိုက်သည့် သတင်းအချက်အလက်တိုင်းအတွက် သက်ဆိုင်ရာသတင်းထောက်နှင့် အယ်ဒီတာအဖွဲ့တွင်သာ အပြည့်အဝ တာဝန်ရှိသည်။
                </li>
                <li>
                  <strong className="text-[#1a1a1a]">တိကျမှန်ကန်မှုနှင့် စိစစ်မှု (Accuracy &amp; Verification):</strong>{' '}
                  AI မှ ထုတ်လုပ်ပေးသော အကြောင်းအရာအားလုံးကို လူသားသတင်းထောက်ကိုယ်တိုင် ပြန်လည်စိစစ် အတည်ပြုရမည်။
                </li>
                <li>
                  <strong className="text-[#1a1a1a]">ပွင့်လင်းမြင်သာမှု (Transparency):</strong>{' '}
                  AI ၏ ပါဝင်ပတ်သက်မှုသည် အရေးကြီးသည့် ကဏ္ဍတွင်ရှိပါက စာဖတ်ပရိသတ်အား ပွင့်လင်းမြင်သာစွာ အသိပေးဖော်ပြရမည်။
                </li>
                <li>
                  <strong className="text-[#1a1a1a]">ကျင့်ဝတ်နှင့်အညီ အသုံးပြုမှု (Ethical Use):</strong>{' '}
                  သတင်းမှားများ၊ အမုန်းစကားများ သို့မဟုတ် ဘက်လိုက်မှုများ ဖြစ်ပေါ်စေမည့် လုပ်ငန်းမျိုးတွင် AI ကို အသုံးမပြုရပါ။
                </li>
                <li>
                  <strong className="text-[#1a1a1a]">သတင်းရင်းမြစ် ကာကွယ်ရေး (Source Protection):</strong>{' '}
                  လျှို့ဝှက်ချက်များနှင့် သတင်းရင်းမြစ်ဆိုင်ရာ ထိခိုက်လွယ်သည့် အချက်အလက်များကို လုံခြုံမှုမရှိသော အများသုံး AI ကိရိယာများထဲသို့ မထည့်သွင်းရပါ။
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="text-base font-bold text-[#1a1a1a] font-serif border-b border-[#1a1a1a]/12 pb-2">
                ၂။ ခွင့်ပြုထားသော နှင့် တားမြစ်ထားသော အသုံးပြုမှုများ
              </h4>

              <div className="bg-emerald-50/70 border border-emerald-200 p-4 rounded-[12px] space-y-2">
                <h5 className="font-bold text-emerald-900 text-sm flex items-center gap-1.5 font-serif">
                  <MaterialIcon name="check_circle" size={16} className="text-emerald-700 shrink-0" />
                  <span>ခွင့်ပြုထားသော လုပ်ငန်းများ (လူသားကြီးကြပ်မှုဖြင့်)</span>
                </h5>
                <ul className="list-disc pl-5 space-y-1.5 text-[#1a1a1a]/80 text-xs sm:text-sm">
                  <li><strong>အသံဖလှယ်စာသားဖတ်ခြင်း:</strong> အင်တာဗျူး အသံ/ဗီဒီယိုဖိုင်များကို စာသားအဖြစ် ပြောင်းလဲခြင်း။</li>
                  <li><strong>သုတေသနနှင့် အချက်အလက်ဆန်းစစ်မှု:</strong> ရှည်လျားသော အစီရင်ခံစာများကို အကျဉ်းချုပ်ခြင်း။</li>
                  <li><strong>သတင်းဌာနတွင်း အသုံးပြုမှု:</strong> ခေါင်းစဉ်မူကြမ်းများနှင့် ဆိုရှယ်မီဒီယာအကျဉ်းချုပ်များ ပြုစုခြင်း။</li>
                  <li><strong>စာလုံးပေါင်းနှင့် သဒ္ဒါစစ်ဆေးခြင်း:</strong> မဇ္ဈိမစံနှုန်း သတ်ပုံစစ်ဆေးရာတွင် အကူအညီရယူခြင်း။</li>
                </ul>
              </div>

              <div className="bg-red-50/70 border border-red-200 p-4 rounded-[12px] space-y-2">
                <h5 className="font-bold text-red-900 text-sm flex items-center gap-1.5 font-serif">
                  <MaterialIcon name="cancel" size={16} className="text-red-700 shrink-0" />
                  <span>တင်းကျပ်စွာ တားမြစ်ထားသော လုပ်ငန်းများ</span>
                </h5>
                <ul className="list-disc pl-5 space-y-1.5 text-[#1a1a1a]/80 text-xs sm:text-sm">
                  <li><strong>သတင်းအလုံးစုံရေးသားခြင်း:</strong> စိစစ်အတည်ပြုမှုမရှိဘဲ AI ဖြင့် အစမှအဆုံး သတင်းရေးခိုင်းခြင်း မပြုရ။</li>
                  <li><strong>အချက်အလက်နှင့် ကိုးကားချက်များ တီထွင်ခြင်း:</strong> မည်သည့်အခြေအနေတွင်မျှ ကိုးကားချက်နှင့် ကိန်းဂဏန်းများကို အပိုဖန်တီးခြင်း မပြုရ။</li>
                  <li><strong>မူပိုင်ခွင့် ချိုးဖောက်ခြင်း:</strong> ခွင့်ပြုချက်မရှိဘဲ Paywall များကို ကျော်ဖြတ်ရယူခြင်း မပြုရ။</li>
                  <li><strong>လျှို့ဝှက်ချက်များ မျှဝေခြင်း:</strong> သတင်းပေးသူများ၏ အချက်အလက်များကို ပြင်ပသို့ မျှဝေခြင်း မပြုရ။</li>
                </ul>
              </div>
            </div>

            <div className="space-y-2 bg-[#f9f7f3] border border-[#1a1a1a]/12 p-4 rounded-[12px]">
              <h4 className="text-sm font-bold text-[#1a1a1a] font-serif">
                ၃။ စည်းကမ်းချိုးဖောက်မှု၏ အကျိုးဆက်များ
              </h4>
              <p className="text-xs sm:text-sm text-[#1a1a1a]/80 leading-relaxed">
                ဤမူဝါဒကို ချိုးဖောက်ခြင်း၊ ဂျာနယ်လစ်ဇင်၏ ဂုဏ်သိက္ခာကို ထိခိုက်စေခြင်း သို့မဟုတ် ပရိသတ်ကို လှည့်စားခြင်းပြုလုပ်ပါက သတိပေးခြင်းမှအစ အလုပ်မှထုတ်ပယ်ခြင်းအထိ အရေးယူခံရမည် ဖြစ်ပါသည်။
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <p className="font-medium text-[#1a1a1a] text-[15px] leading-relaxed">
              Mizzima Media is committed to using technology to enhance our journalism, not to replace it. AI is a supportive tool for journalists and workflows, never a substitute for human judgment, ethical decision-making, or journalistic accountability.
            </p>

            <div className="space-y-3">
              <h4 className="text-base font-bold text-[#1a1a1a] font-serif border-b border-[#1a1a1a]/12 pb-2">
                1. Our Guiding Principles
              </h4>
              <ul className="space-y-2.5 list-disc pl-5">
                <li>
                  <strong className="text-[#1a1a1a]">Human Accountability:</strong> A journalist is ultimately responsible for every piece of content published under their name or the organization&apos;s masthead.
                </li>
                <li>
                  <strong className="text-[#1a1a1a]">Accuracy and Verification:</strong> All AI-generated summaries, translations, or analyses must be treated as unverified drafts and fact-checked by a human journalist.
                </li>
                <li>
                  <strong className="text-[#1a1a1a]">Transparency:</strong> We will disclose significant AI assistance clearly to our audience.
                </li>
                <li>
                  <strong className="text-[#1a1a1a]">Ethical Use &amp; Source Protection:</strong> Never input confidential source details into unapproved tools, and never generate misinformation or hate speech.
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="text-base font-bold text-[#1a1a1a] font-serif border-b border-[#1a1a1a]/12 pb-2">
                2. Approved and Prohibited Uses
              </h4>

              <div className="bg-emerald-50/70 border border-emerald-200 p-4 rounded-[12px] space-y-2">
                <h5 className="font-bold text-emerald-900 text-sm flex items-center gap-1.5 font-serif">
                  <MaterialIcon name="check_circle" size={16} className="text-emerald-700 shrink-0" />
                  <span>Approved Uses (with human oversight)</span>
                </h5>
                <ul className="list-disc pl-5 space-y-1.5 text-[#1a1a1a]/80 text-xs sm:text-sm">
                  <li><strong>Research &amp; Data Analysis:</strong> Summarizing long institutional reports and analyzing datasets.</li>
                  <li><strong>Grammar &amp; House-Style Assistance:</strong> Checking Burmese spelling, numbers, and Mizzima style rules.</li>
                  <li><strong>Drafting &amp; Translation Support:</strong> Translating source materials for editorial verification.</li>
                </ul>
              </div>

              <div className="bg-red-50/70 border border-red-200 p-4 rounded-[12px] space-y-2">
                <h5 className="font-bold text-red-900 text-sm flex items-center gap-1.5 font-serif">
                  <MaterialIcon name="cancel" size={16} className="text-red-700 shrink-0" />
                  <span>Prohibited Uses</span>
                </h5>
                <ul className="list-disc pl-5 space-y-1.5 text-[#1a1a1a]/80 text-xs sm:text-sm">
                  <li><strong>Fabricating Quotes or Information:</strong> Never invent quotes, statistics, or facts not present in verified sources.</li>
                  <li><strong>Bypassing Copyright or Sharing Confidential Data:</strong> Never circumvent paywalls or expose confidential source documents.</li>
                </ul>
              </div>
            </div>

            <div className="space-y-2 bg-[#f9f7f3] border border-[#1a1a1a]/12 p-4 rounded-[12px]">
              <h4 className="text-sm font-bold text-[#1a1a1a] font-serif">
                3. Consequences of Violating the Policy
              </h4>
              <p className="text-xs sm:text-sm text-[#1a1a1a]/80 leading-relaxed">
                Violation of this policy in a manner that compromises journalistic integrity or misleads our audience will result in disciplinary action up to termination of employment.
              </p>
            </div>
          </div>
        )}
      </div>
    </MaterialDialog>
  );
};

export default PolicyModal;
