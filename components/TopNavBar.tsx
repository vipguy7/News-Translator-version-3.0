import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { UserProfile } from '../services/firebaseService';

interface TopNavBarProps {
  userEmail: string;
  userProfile: UserProfile | null;
  isSelectedEditor: boolean;
  activeView: 'newsroom' | 'glossary';
  onChangeView: (view: 'newsroom' | 'glossary') => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onOpenPolicy: () => void;
  onSignOut: () => void;
}

const TopNavBar: React.FC<TopNavBarProps> = ({
  userEmail,
  userProfile,
  isSelectedEditor,
  activeView,
  onChangeView,
  onOpenSettings,
  onOpenHelp,
  onOpenPolicy,
  onSignOut,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-stone-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onChangeView('newsroom')}
          className="text-lg sm:text-xl font-bold tracking-tight text-stone-900 font-serif whitespace-nowrap shrink-0 cursor-pointer"
        >
          MZM News Writer
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600 font-sans"
        >
          {isSelectedEditor && (
            <>
              <button
                type="button"
                onClick={() => onChangeView('newsroom')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 ${
                  activeView === 'newsroom'
                    ? 'text-blue-700 font-semibold underline underline-offset-4'
                    : 'hover:text-stone-900'
                }`}
              >
                သတင်းရေးသားခန်း
              </button>
              <button
                type="button"
                onClick={() => onChangeView('glossary')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 ${
                  activeView === 'glossary'
                    ? 'text-emerald-700 font-semibold underline underline-offset-4'
                    : 'hover:text-stone-900'
                }`}
              >
                ဝေါဟာရ Google Sheet
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onOpenHelp}
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            အသုံးပြုနည်း
          </button>
          <button
            type="button"
            onClick={onOpenPolicy}
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            AI မူဝါဒ
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Settings
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onSignOut}
            className="hidden md:inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer font-sans"
          >
            ထွက်မည်
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-2 animate-fade-in">
          <div className="pb-3 mb-2 border-b border-stone-100 text-xs text-stone-600 font-sans space-y-1">
            <p className="font-medium text-stone-900 truncate">{userEmail}</p>
            <p className="tabular-nums text-stone-600">
              {userProfile?.customApiKey
                ? 'ကိုယ်ပိုင် API Key အသုံးပြုနေသည်'
                : `လက်ကျန် အခမဲ့အကြိမ်ရေ: ${userProfile?.credits ?? 0} / 30`}
            </p>
          </div>

          {isSelectedEditor && (
            <>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onChangeView('newsroom');
                }}
                className={`w-full min-h-[44px] text-left px-3 py-2.5 rounded-lg text-sm font-medium font-sans cursor-pointer ${
                  activeView === 'newsroom' ? 'bg-blue-50 text-blue-800 font-semibold' : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                သတင်းရေးသားခန်း
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onChangeView('glossary');
                }}
                className={`w-full min-h-[44px] text-left px-3 py-2.5 rounded-lg text-sm font-medium font-sans cursor-pointer ${
                  activeView === 'glossary' ? 'bg-emerald-50 text-emerald-800 font-semibold' : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                ဝေါဟာရ Google Sheet (Managing Editor)
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenHelp();
            }}
            className="w-full min-h-[44px] text-left px-3 py-2.5 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 font-sans cursor-pointer"
          >
            အသုံးပြုနည်း လမ်းညွှန်
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenPolicy();
            }}
            className="w-full min-h-[44px] text-left px-3 py-2.5 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 font-sans cursor-pointer"
          >
            မဇ္ဈိမသတင်းခန်း၏ AI မူဝါဒ
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenSettings();
            }}
            className="w-full min-h-[44px] text-left px-3 py-2.5 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 font-sans cursor-pointer"
          >
            Settings (API Key နှင့် Cache)
          </button>
          <div className="pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSignOut();
              }}
              className="w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg font-sans cursor-pointer"
            >
              အကောင့်မှ ထွက်မည်
            </button>
          </div>
        </div>
      )}

      <div className="hidden md:block bg-[#FAF9F6] border-t border-stone-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between text-xs text-stone-600 font-sans">
          <div className="flex items-center gap-2 min-w-0">
            <span className="truncate font-medium text-stone-800">{userEmail}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {userProfile?.customApiKey
                ? 'ကိုယ်ပိုင် Gemini API Key အသုံးပြုနေသည်'
                : `နေ့စဉ် အခမဲ့အကြိမ်ရေ လက်ကျန်: ${userProfile?.credits ?? 0} / 30`}
            </span>
          </div>
          <span className="text-stone-500 whitespace-nowrap shrink-0">
            Mizzima In-House Style Engine
          </span>
        </div>
      </div>
    </header>
  );
};

export default TopNavBar;
