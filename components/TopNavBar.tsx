import React, { useState } from 'react';
import { UserProfile } from '../services/firebaseService';
import MaterialIcon from './MaterialIcon';

interface TopNavBarProps {
  userEmail: string;
  userProfile: UserProfile | null;
  activeView: 'newsroom' | 'glossary' | 'history';
  onChangeView: (view: 'newsroom' | 'glossary' | 'history') => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onOpenPolicy: () => void;
  onSignOut: () => void;
}

const TopNavBar: React.FC<TopNavBarProps> = ({
  userEmail,
  userProfile,
  activeView,
  onChangeView,
  onOpenSettings,
  onOpenHelp,
  onOpenPolicy,
  onSignOut,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-[#fdfcfb] border-b border-[#1a1a1a]/12 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onChangeView('newsroom')}
          className="text-xl sm:text-2xl font-bold tracking-tight text-[#1a1a1a] font-serif whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
        >
          <MaterialIcon name="newspaper" size={24} className="text-[#b41e1e]" />
          <span>MZM News Writer</span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 text-sm font-medium text-[#1a1a1a]/70 font-sans"
        >
          <button
            type="button"
            onClick={() => onChangeView('newsroom')}
            className={`md2-btn min-h-[38px] px-3 py-1.5 rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'newsroom'
                ? 'bg-[#1a1a1a] text-white font-semibold shadow-xs'
                : 'text-[#1a1a1a]/80 hover:bg-[#1a1a1a]/5 hover:text-[#1a1a1a]'
            }`}
          >
            <MaterialIcon name="article" size={18} className={activeView === 'newsroom' ? 'text-white' : 'text-[#b41e1e]'} />
            <span>Newsroom</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeView('glossary')}
            className={`md2-btn min-h-[38px] px-3 py-1.5 rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'glossary'
                ? 'bg-[#1a1a1a] text-white font-semibold shadow-xs'
                : 'text-[#1a1a1a]/80 hover:bg-[#1a1a1a]/5 hover:text-[#1a1a1a]'
            }`}
          >
            <MaterialIcon name="menu_book" size={18} className={activeView === 'glossary' ? 'text-white' : 'text-emerald-700'} />
            <span>Glossary</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeView('history')}
            className={`md2-btn min-h-[38px] px-3 py-1.5 rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'history'
                ? 'bg-[#1a1a1a] text-white font-semibold shadow-xs'
                : 'text-[#1a1a1a]/80 hover:bg-[#1a1a1a]/5 hover:text-[#1a1a1a]'
            }`}
          >
            <MaterialIcon name="history" size={18} className={activeView === 'history' ? 'text-white' : 'text-amber-700'} />
            <span>History</span>
          </button>
          <button
            type="button"
            onClick={onOpenHelp}
            className="md2-btn min-h-[38px] px-3 py-1.5 rounded-[4px] text-[#1a1a1a]/80 hover:bg-[#1a1a1a]/5 hover:text-[#1a1a1a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MaterialIcon name="help_outline" size={18} />
            <span>Guide</span>
          </button>
          <button
            type="button"
            onClick={onOpenPolicy}
            className="md2-btn min-h-[38px] px-3 py-1.5 rounded-[4px] text-[#1a1a1a]/80 hover:bg-[#1a1a1a]/5 hover:text-[#1a1a1a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MaterialIcon name="policy" size={18} />
            <span>AI Policy</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="md2-btn min-h-[38px] px-3 py-1.5 rounded-[4px] text-[#1a1a1a]/80 hover:bg-[#1a1a1a]/5 hover:text-[#1a1a1a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MaterialIcon name="settings" size={18} />
            <span>Settings</span>
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onSignOut}
            className="hidden md:inline-flex items-center justify-center min-h-[38px] px-4 py-1.5 text-xs font-semibold text-white bg-[#1a1a1a] hover:bg-[#b41e1e] rounded-[4px] shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer font-sans gap-1.5"
          >
            <MaterialIcon name="logout" size={16} />
            <span>Sign Out</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[4px] border border-stone-200 text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <MaterialIcon name={mobileMenuOpen ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-2 animate-fade-in">
          <div className="pb-3 mb-2 border-b border-stone-100 text-xs text-stone-600 font-sans space-y-1">
            <p className="font-medium text-stone-900 truncate">{userEmail}</p>
            <p className="tabular-nums text-stone-600">
              {userProfile?.customApiKey
                ? 'Custom Gemini API Key Active'
                : `Daily Free Credits: ${userProfile?.credits ?? 0} / 30`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onChangeView('newsroom');
            }}
            className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2.5 rounded-[4px] text-sm font-medium font-sans cursor-pointer ${
              activeView === 'newsroom' ? 'bg-[#1a1a1a] text-white font-semibold' : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            <MaterialIcon name="article" size={18} className={activeView === 'newsroom' ? 'text-white' : 'text-[#b41e1e]'} />
            <span>Newsroom</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onChangeView('glossary');
            }}
            className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2.5 rounded-[4px] text-sm font-medium font-sans cursor-pointer ${
              activeView === 'glossary' ? 'bg-[#1a1a1a] text-white font-semibold' : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            <MaterialIcon name="menu_book" size={18} className={activeView === 'glossary' ? 'text-white' : 'text-emerald-700'} />
            <span>Glossary</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onChangeView('history');
            }}
            className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2.5 rounded-[4px] text-sm font-medium font-sans cursor-pointer ${
              activeView === 'history' ? 'bg-[#1a1a1a] text-white font-semibold' : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            <MaterialIcon name="history" size={18} className={activeView === 'history' ? 'text-white' : 'text-amber-700'} />
            <span>History</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenHelp();
            }}
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2.5 rounded-[4px] text-sm font-medium text-stone-700 hover:bg-stone-100 font-sans cursor-pointer"
          >
            <MaterialIcon name="help_outline" size={18} />
            <span>Guide</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenPolicy();
            }}
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2.5 rounded-[4px] text-sm font-medium text-stone-700 hover:bg-stone-100 font-sans cursor-pointer"
          >
            <MaterialIcon name="policy" size={18} />
            <span>AI Policy</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenSettings();
            }}
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2.5 rounded-[4px] text-sm font-medium text-stone-700 hover:bg-stone-100 font-sans cursor-pointer"
          >
            <MaterialIcon name="settings" size={18} />
            <span>Settings</span>
          </button>
          <div className="pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSignOut();
              }}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1a1a1a] hover:bg-[#b41e1e] rounded-[4px] font-sans cursor-pointer"
            >
              <MaterialIcon name="logout" size={18} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      <div className="hidden md:block bg-[#f7f5f0] border-t border-[#1a1a1a]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between text-xs text-[#1a1a1a]/70 font-sans">
          <div className="flex items-center gap-2 min-w-0">
            <span className="truncate font-medium text-[#1a1a1a]">{userEmail}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {userProfile?.customApiKey
                ? 'ကိုယ်ပိုင် Gemini API Key အသုံးပြုနေသည်'
                : `နေ့စဉ် အခမဲ့အကြိမ်ရေ လက်ကျန်: ${userProfile?.credits ?? 0} / 30`}
            </span>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a]/50 whitespace-nowrap shrink-0">
            Mizzima In-House Style Engine
          </span>
        </div>
      </div>
    </header>
  );
};

export default TopNavBar;
