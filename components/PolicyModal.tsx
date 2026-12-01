import React, { useState } from 'react';
import MaterialIcon from './MaterialIcon';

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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs flex justify-center items-end sm:items-center z-50 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
    >
      <div className="w-full max-w-3xl bg-white border border-stone-200 rounded-t-2xl sm:rounded-[4px] shadow-xl flex flex-col max-h-[92vh] overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-200 px-6 py-4 gap-3 bg-stone-50">
          <div className="space-y-0.5">
            <h3
              id="policy-modal-title"
              className="text-lg font-bold font-serif text-stone-900 flex items-center gap-2"
            >
              <MaterialIcon name="verified_user" size={20} className="text-blue-700 shrink-0" />
              <span>{lang === 'my' ? 'မဇ္ဈိမ သတင်းခန်း AI မူဝါဒ' : 'Mizzima Newsroom AI Policy'}</span>
            </h3>
            <p className="text-xs text-stone-600 font-sans">
              {lang === 'my'
                ? 'ဂျာနယ်လစ်ဇင်ကျင့်ဝတ်နှင့်အညီ တာဝန်ယူမှုရှိသော နည်းပညာအသုံးပြုမှုစံနှုန်း'
                : 'Standards for Ethical and Responsible Use of AI in Journalism'}
            </p>
          </div>

          <div className="inline-flex self-start sm:self-auto bg-stone-200/80 p-1 rounded-xl border border-stone-300">
            <button
              type="button"
              onClick={() => setLang('my')}
              className={`min-h-[36px] px-3.5 py-1 text-xs font-sans font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'my'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              မြန်မာဘာသာ
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`min-h-[36px] px-3.5 py-1 text-xs font-sans font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm leading-relaxed text-stone-700 font-sans select-text">
          {lang === 'my' ? (
            <div className="space-y-6">
              <p className="font-medium text-stone-800 text-[15px] leading-relaxed">
                မဇ္ဈိမမီဒီယာသည် နည်းပညာကို ဂျာနယ်လစ်ဇင်လုပ်ငန်းများတွင် အစားထိုးရန်အတွက်မဟုတ်ဘဲ ပိုမိုကောင်းမွန်လာစေရန် အထောက်အကူပြုပစ္စည်းအဖြစ်သာ အသုံးပြုရန် ကတိပြုထားပါသည်။ AI နည်းပညာသည် လူသားတို့၏ ဆုံးဖြတ်ချက်၊ ကျင့်ဝတ်ဆိုင်ရာ စဉ်းစားဆင်ခြင်မှု သို့မဟုတ် ဂျာနယ်လစ်ဇင်၏ တာဝန်ယူမှုစံနှုန်းများအတွက် အစားထိုးစရာ ကိရိယာ မဟုတ်ပါ။
              </p>

              <div className="space-y-3">
                <h4 className="text-base font-bold text-stone-900 font-serif border-b border-stone-200 pb-2">
                  ၁။ လမ်းညွှန်အခြေခံမူများ (Guiding Principles)
                </h4>
                <ul className="space-y-2.5 list-disc pl-5">
                  <li>
                    <strong className="text-stone-900">လူသားဦးဆောင်ပြီး တာဝန်ယူမှု (Human Accountability):</strong>{' '}
                    ထုတ်ဝေလိုက်သည့် သတင်းအချက်အလက်တိုင်းအတွက် သက်ဆိုင်ရာသတင်းထောက်နှင့် အယ်ဒီတာအဖွဲ့တွင်သာ အပြည့်အဝ တာဝန်ရှိသည်။
                  </li>
                  <li>
                    <strong className="text-stone-900">တိကျမှန်ကန်မှုနှင့် စိစစ်မှု (Accuracy &amp; Verification):</strong>{' '}
                    AI မှ ထုတ်လုပ်ပေးသော အကြောင်းအရာအားလုံးကို လူသားသတင်းထောက်ကိုယ်တိုင် ပြန်လည်စိစစ် အတည်ပြုရမည်။
                  </li>
                  <li>
                    <strong className="text-stone-900">ပွင့်လင်းမြင်သာမှု (Transparency):</strong>{' '}
                    AI ၏ ပါဝင်ပတ်သက်မှုသည် အရေးကြီးသည့် ကဏ္ဍတွင်ရှိပါက စာဖတ်ပရိသတ်အား ပွင့်လင်းမြင်သာစွာ အသိပေးဖော်ပြရမည်။
                  </li>
                  <li>
                    <strong className="text-stone-900">ကျင့်ဝတ်နှင့်အညီ အသုံးပြုမှု (Ethical Use):</strong>{' '}
                    သတင်းမှားများ၊ အမုန်းစကားများ သို့မဟုတ် ဘက်လိုက်မှုများ ဖြစ်ပေါ်စေမည့် လုပ်ငန်းမျိုးတွင် AI ကို အသုံးမပြုရပါ။
                  </li>
                  <li>
                    <strong className="text-stone-900">သတင်းရင်းမြစ် ကာကွယ်ရေး (Source Protection):</strong>{' '}
                    လျှို့ဝှက်ချက်များနှင့် သတင်းရင်းမြစ်ဆိုင်ရာ ထိခိုက်လွယ်သည့် အချက်အလက်များကို လုံခြုံမှုမရှိသော အများသုံး AI ကိရိယာများထဲသို့ မထည့်သွင်းရပါ။
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="text-base font-bold text-stone-900 font-serif border-b border-stone-200 pb-2">
                  ၂။ ခွင့်ပြုထားသော နှင့် တားမြစ်ထားသော အသုံးပြုမှုများ
                </h4>

                <div className="bg-emerald-50/70 border border-emerald-200 p-4 rounded-[4px] space-y-2">
                  <h5 className="font-bold text-emerald-900 text-sm flex items-center gap-1.5 font-serif">
                    <MaterialIcon name="check_circle" size={16} className="text-emerald-700 shrink-0" />
                    <span>ခွင့်ပြုထားသော လုပ်ငန်းများ (လူသားကြီးကြပ်မှုဖြင့်)</span>
                  </h5>
                  <ul className="list-disc pl-5 space-y-1.5 text-stone-700 text-xs sm:text-sm">
                    <li><strong>အသံဖလှယ်စာသားဖတ်ခြင်း:</strong> အင်တာဗျူး အသံ/ဗီဒီယိုဖိုင်များကို စာသားအဖြစ် ပြောင်းလဲခြင်း။</li>
                    <li><strong>သုတေသနနှင့် အချက်အလက်ဆန်းစစ်မှု:</strong> ရှည်လျားသော အစီရင်ခံစာများကို အကျဉ်းချုပ်ခြင်း။</li>
                    <li><strong>သတင်းဌာနတွင်း အသုံးပြုမှု:</strong> ခေါင်းစဉ်မူကြမ်းများနှင့် ဆိုရှယ်မီဒီယာအကျဉ်းချုပ်များ ပြုစုခြင်း။</li>
                    <li><strong>စာလုံးပေါင်းနှင့် သဒ္ဒါစစ်ဆေးခြင်း:</strong> မဇ္ဈိမစံနှုန်း သတ်ပုံစစ်ဆေးရာတွင် အကူအညီရယူခြင်း။</li>
                  </ul>
                </div>

                <div className="bg-red-50/70 border border-red-200 p-4 rounded-[4px] space-y-2">
                  <h5 className="font-bold text-red-900 text-sm flex items-center gap-1.5 font-serif">
                    <MaterialIcon name="cancel" size={16} className="text-red-700 shrink-0" />
                    <span>တင်းကျပ်စွာ တားမြစ်ထားသော လုပ်ငန်းများ</span>
                  </h5>
                  <ul className="list-disc pl-5 space-y-1.5 text-stone-700 text-xs sm:text-sm">
                    <li><strong>သတင်းအလုံးစုံရေးသားခြင်း:</strong> စိစစ်အတည်ပြုမှုမရှိဘဲ AI ဖြင့် အစမှအဆုံး သတင်းရေးခိုင်းခြင်း မပြုရ။</li>
                    <li><strong>အချက်အလက်နှင့် ကိုးကားချက်များ တီထွင်ခြင်း:</strong> မည်သည့်အခြေအနေတွင်မျှ ကိုးကားချက်နှင့် ကိန်းဂဏန်းများကို အပိုဖန်တီးခြင်း မပြုရ။</li>
                    <li><strong>မူပိုင်ခွင့် ချိုးဖောက်ခြင်း:</strong> ခွင့်ပြုချက်မရှိဘဲ Paywall များကို ကျော်ဖြတ်ရယူခြင်း မပြုရ။</li>
                    <li><strong>လျှို့ဝှက်ချက်များ မျှဝေခြင်း:</strong> သတင်းပေးသူများ၏ အချက်အလက်များကို ပြင်ပသို့ မျှဝေခြင်း မပြုရ။</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-2 bg-stone-50 border border-stone-200 p-4 rounded-[4px]">
                <h4 className="text-sm font-bold text-stone-900 font-serif">
                  ၃။ စည်းကမ်းချိုးဖောက်မှု၏ အကျိုးဆက်များ
                </h4>
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                  ဤမူဝါဒကို ချိုးဖောက်ခြင်း၊ ဂျာနယ်လစ်ဇင်၏ ဂုဏ်သိက္ခာကို ထိခိုက်စေခြင်း သို့မဟုတ် ပရိသတ်ကို လှည့်စားခြင်းပြုလုပ်ပါက သတိပေးခြင်းမှအစ အလုပ်မှထုတ်ပယ်ခြင်းအထိ အရေးယူခံရမည် ဖြစ်ပါသည်။
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <p className="font-medium text-stone-800 text-[15px] leading-relaxed">
                Mizzima Media is committed to using technology to enhance our journalism, not to replace it. AI is a supportive tool for journalists and workflows, never a substitute for human judgment, ethical decision-making, or journalistic accountability.
              </p>

              <div className="space-y-3">
                <h4 className="text-base font-bold text-stone-900 font-serif border-b border-stone-200 pb-2">
                  1. Our Guiding Principles
                </h4>
                <ul className="space-y-2.5 list-disc pl-5">
                  <li>
                    <strong className="text-stone-900">Human Accountability:</strong> A journalist is ultimately responsible for every piece of content published under their name or the organization&apos;s masthead.
                  </li>
                  <li>
                    <strong className="text-stone-900">Accuracy and Verification:</strong> All AI-generated summaries, translations, or analyses must be treated as unverified drafts and fact-checked by a human journalist.
                  </li>
                  <li>
                    <strong className="text-stone-900">Transparency:</strong> We will disclose significant AI assistance clearly to our audience.
                  </li>
                  <li>
                    <strong className="text-stone-900">Ethical Use &amp; Source Protection:</strong> Never input confidential source details into unapproved tools, and never generate misinformation or hate speech.
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="text-base font-bold text-stone-900 font-serif border-b border-stone-200 pb-2">
                  2. Approved and Prohibited Uses
                </h4>

                <div className="bg-emerald-50/70 border border-emerald-200 p-4 rounded-[4px] space-y-2">
                  <h5 className="font-bold text-emerald-900 text-sm flex items-center gap-1.5 font-serif">
                    <MaterialIcon name="check_circle" size={16} className="text-emerald-700 shrink-0" />
                    <span>Approved Uses (with human oversight)</span>
                  </h5>
                  <ul className="list-disc pl-5 space-y-1.5 text-stone-700 text-xs sm:text-sm">
                    <li><strong>Research &amp; Data Analysis:</strong> Summarizing long institutional reports and analyzing datasets.</li>
                    <li><strong>Grammar &amp; House-Style Assistance:</strong> Checking Burmese spelling, numbers, and Mizzima style rules.</li>
                    <li><strong>Drafting &amp; Translation Support:</strong> Translating source materials for editorial verification.</li>
                  </ul>
                </div>

                <div className="bg-red-50/70 border border-red-200 p-4 rounded-[4px] space-y-2">
                  <h5 className="font-bold text-red-900 text-sm flex items-center gap-1.5 font-serif">
                    <MaterialIcon name="cancel" size={16} className="text-red-700 shrink-0" />
                    <span>Prohibited Uses</span>
                  </h5>
                  <ul className="list-disc pl-5 space-y-1.5 text-stone-700 text-xs sm:text-sm">
                    <li><strong>Fabricating Quotes or Information:</strong> Never invent quotes, statistics, or facts not present in verified sources.</li>
                    <li><strong>Bypassing Copyright or Sharing Confidential Data:</strong> Never circumvent paywalls or expose confidential source documents.</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-2 bg-stone-50 border border-stone-200 p-4 rounded-[4px]">
                <h4 className="text-sm font-bold text-stone-900 font-serif">
                  3. Consequences of Violating the Policy
                </h4>
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                  Violation of this policy in a manner that compromises journalistic integrity or misleads our audience will result in disciplinary action up to termination of employment.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-stone-200 px-6 py-4 bg-stone-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
          <p className="text-xs text-stone-600 font-sans flex items-center justify-center sm:justify-start gap-1.5">
            <MaterialIcon name="lock" size={16} className="text-stone-500 shrink-0" />
            <span>
              {lang === 'my'
                ? 'ဆက်လက်အသုံးပြုရန် မူဝါဒကို သဘောတူလက်ခံရန် လိုအပ်ပါသည်။'
                : 'You must agree to Mizzima’s AI Policy to use this workspace.'}
            </span>
          </p>
          <div className="flex justify-center sm:justify-end gap-2.5 shrink-0">
            {showCloseButton && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="md2-btn md2-btn-outlined min-h-[40px] px-4 py-2 text-xs sm:text-sm bg-white hover:bg-stone-100 border border-stone-300 text-stone-700 font-semibold rounded-[4px] font-sans cursor-pointer transition-colors"
              >
                Close
              </button>
            )}
            <button
              type="button"
              onClick={onAgree}
              className="md2-btn md2-btn-contained min-h-[40px] px-5 py-2 text-xs sm:text-sm bg-[#1a1a1a] hover:bg-[#b41e1e] text-white font-semibold rounded-[4px] font-sans cursor-pointer transition-colors shadow-xs"
            >
              Agree & Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyModal;
