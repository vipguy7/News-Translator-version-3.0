import React from 'react';
import { UserProfile } from '../services/firebaseService';
import MaterialIcon from './MaterialIcon';
import { MaterialButton } from './MaterialUI';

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
  return (
    <header className="sticky top-0 z-30 bg-[#fdfcfb]/95 backdrop-blur-md border-b border-[#1a1a1a]/12">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onChangeView('newsroom')}
          className="text-lg sm:text-xl font-bold tracking-tight text-[#1a1a1a] font-serif whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2.5"
        >
          <span className="w-8 h-8 rounded-[8px] bg-[#b41e1e] text-white inline-flex items-center justify-center shrink-0">
            <MaterialIcon name="newspaper" size={18} filled />
          </span>
          <span>MZM News Writer</span>
        </button>

        {/* Desktop Primary Segmented Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 p-1 bg-[#f4f1ea] border border-[#1a1a1a]/10 rounded-[12px]"
        >
          <button
            type="button"
            onClick={() => onChangeView('newsroom')}
            aria-current={activeView === 'newsroom' ? 'page' : undefined}
            className={`m3-btn min-h-[36px] px-3.5 py-1.5 rounded-[8px] text-xs font-sans font-semibold whitespace-nowrap shrink-0 ${
              activeView === 'newsroom'
                ? 'bg-[#1a1a1a] text-white shadow-xs'
                : 'text-[#1a1a1a]/75 hover:bg-[#ece7dd] hover:text-[#1a1a1a]'
            }`}
          >
            <MaterialIcon
              name="article"
              size={18}
              filled={activeView === 'newsroom'}
              className={activeView === 'newsroom' ? 'text-white' : 'text-[#b41e1e]'}
            />
            <span>Newsroom</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('glossary')}
            aria-current={activeView === 'glossary' ? 'page' : undefined}
            className={`m3-btn min-h-[36px] px-3.5 py-1.5 rounded-[8px] text-xs font-sans font-semibold whitespace-nowrap shrink-0 ${
              activeView === 'glossary'
                ? 'bg-[#1a1a1a] text-white shadow-xs'
                : 'text-[#1a1a1a]/75 hover:bg-[#ece7dd] hover:text-[#1a1a1a]'
            }`}
          >
            <MaterialIcon
              name="menu_book"
              size={18}
              filled={activeView === 'glossary'}
              className={activeView === 'glossary' ? 'text-white' : 'text-emerald-700'}
            />
            <span>Glossary</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('history')}
            aria-current={activeView === 'history' ? 'page' : undefined}
            className={`m3-btn min-h-[36px] px-3.5 py-1.5 rounded-[8px] text-xs font-sans font-semibold whitespace-nowrap shrink-0 ${
              activeView === 'history'
                ? 'bg-[#1a1a1a] text-white shadow-xs'
                : 'text-[#1a1a1a]/75 hover:bg-[#ece7dd] hover:text-[#1a1a1a]'
            }`}
          >
            <MaterialIcon
              name="history"
              size={18}
              filled={activeView === 'history'}
              className={activeView === 'history' ? 'text-white' : 'text-amber-700'}
            />
            <span>History</span>
          </button>
        </nav>

        {/* Desktop Secondary Actions */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          <MaterialButton variant="text" size="sm" icon="help_outline" onClick={onOpenHelp}>
            <span className="hidden lg:inline">Guide</span>
          </MaterialButton>
          <MaterialButton variant="text" size="sm" icon="policy" onClick={onOpenPolicy}>
            <span className="hidden lg:inline">AI Policy</span>
          </MaterialButton>
          <MaterialButton variant="outlined" size="sm" icon="settings" onClick={onOpenSettings}>
            <span>Settings</span>
          </MaterialButton>
          <MaterialButton variant="filled" size="sm" icon="logout" onClick={onSignOut}>
            <span>Sign Out</span>
          </MaterialButton>
        </div>

        {/* Mobile Compact Right Action & Credits */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <span className="text-[11px] font-mono font-semibold tabular-nums text-[#1a1a1a]/75">
            {userProfile?.customApiKey ? 'Custom Key' : `${userProfile?.credits ?? 0}/30`}
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[10px] text-[#1a1a1a]/80 hover:bg-[#f4f1ea] transition-colors cursor-pointer"
          >
            <MaterialIcon name="settings" size={20} />
          </button>
        </div>
      </div>

      {/* Desktop Editorial Status Bar */}
      <div className="hidden md:block bg-[#f9f7f3] border-t border-[#1a1a1a]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between text-xs text-[#1a1a1a]/70 font-sans">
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
