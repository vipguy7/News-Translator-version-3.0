import React, { useState, useEffect } from 'react';
import { UserProfile } from '../services/firebaseService';
import MaterialIcon from './MaterialIcon';
import { MaterialButton } from './MaterialUI';

interface MobileBottomNavProps {
  activeView: 'newsroom' | 'glossary' | 'history';
  onChangeView: (view: 'newsroom' | 'glossary' | 'history') => void;
  userEmail: string;
  userProfile: UserProfile | null;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onOpenPolicy: () => void;
  onSignOut: () => void;
}

const DESTINATIONS = [
  { id: 'newsroom' as const, label: 'Newsroom', icon: 'article' },
  { id: 'glossary' as const, label: 'Glossary', icon: 'menu_book' },
  { id: 'history' as const, label: 'History', icon: 'history' },
];

const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeView,
  onChangeView,
  userEmail,
  userProfile,
  onOpenSettings,
  onOpenHelp,
  onOpenPolicy,
  onSignOut,
}) => {
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!sheetOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [sheetOpen]);

  return (
    <>
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-[#f9f7f3]/95 backdrop-blur-md border-t border-[#1a1a1a]/12 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-16">
          {DESTINATIONS.map((dest) => {
            const isActive = activeView === dest.id && !sheetOpen;
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => {
                  setSheetOpen(false);
                  onChangeView(dest.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer group"
              >
                <span
                  className={`inline-flex items-center justify-center px-4 py-1 rounded-full transition-colors ${
                    isActive
                      ? 'bg-[#b41e1e]/14 text-[#b41e1e]'
                      : 'text-[#1a1a1a]/65 group-hover:bg-[#ece7dd]'
                  }`}
                >
                  <MaterialIcon name={dest.icon} size={22} filled={isActive} />
                </span>
                <span
                  className={`text-[11px] font-sans tracking-tight ${
                    isActive ? 'font-bold text-[#b41e1e]' : 'font-medium text-[#1a1a1a]/70'
                  }`}
                >
                  {dest.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setSheetOpen((prev) => !prev)}
            aria-expanded={sheetOpen}
            aria-label="Open menu and settings"
            className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer group"
          >
            <span
              className={`inline-flex items-center justify-center px-4 py-1 rounded-full transition-colors ${
                sheetOpen
                  ? 'bg-[#1a1a1a] text-white'
                  : 'text-[#1a1a1a]/65 group-hover:bg-[#ece7dd]'
              }`}
            >
              <MaterialIcon name={sheetOpen ? 'close' : 'tune'} size={22} filled={sheetOpen} />
            </span>
            <span
              className={`text-[11px] font-sans tracking-tight ${
                sheetOpen ? 'font-bold text-[#1a1a1a]' : 'font-medium text-[#1a1a1a]/70'
              }`}
            >
              More
            </span>
          </button>
        </div>
      </nav>

      {/* Material 3 Bottom Sheet for Utilities & Account */}
      {sheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-[#1a1a1a]/45 backdrop-blur-xs flex items-end m3-backdrop-enter"
          role="dialog"
          aria-modal="true"
          aria-label="Newsroom menu and account"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSheetOpen(false);
          }}
        >
          <div className="w-full bg-[#fdfcfb] border-t border-[#1a1a1a]/14 rounded-t-[24px] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-4 shadow-2xl m3-surface-enter">
            <div className="w-10 h-1 bg-[#1a1a1a]/20 rounded-full mx-auto" aria-hidden="true" />

            <div className="p-3.5 rounded-[12px] bg-[#f4f1ea] border border-[#1a1a1a]/10 flex items-center justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#1a1a1a] truncate">{userEmail}</p>
                <p className="text-[11px] font-mono tabular-nums text-[#1a1a1a]/70">
                  {userProfile?.customApiKey
                    ? 'Custom Gemini API Key Active'
                    : `Daily Credits: ${userProfile?.credits ?? 0} / 30`}
                </p>
              </div>
              <MaterialIcon name="verified_user" size={20} className="text-[#b41e1e] shrink-0" />
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSheetOpen(false);
                  onOpenSettings();
                }}
                className="w-full min-h-[48px] px-4 rounded-[12px] flex items-center gap-3 text-sm font-semibold text-[#1a1a1a] hover:bg-[#f4f1ea] transition-colors cursor-pointer"
              >
                <MaterialIcon name="settings" size={20} className="text-[#1a1a1a]/75" />
                <span>Settings &amp; API Key</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSheetOpen(false);
                  onOpenHelp();
                }}
                className="w-full min-h-[48px] px-4 rounded-[12px] flex items-center gap-3 text-sm font-semibold text-[#1a1a1a] hover:bg-[#f4f1ea] transition-colors cursor-pointer"
              >
                <MaterialIcon name="help_outline" size={20} className="text-[#1a1a1a]/75" />
                <span>Editorial Guide</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSheetOpen(false);
                  onOpenPolicy();
                }}
                className="w-full min-h-[48px] px-4 rounded-[12px] flex items-center gap-3 text-sm font-semibold text-[#1a1a1a] hover:bg-[#f4f1ea] transition-colors cursor-pointer"
              >
                <MaterialIcon name="policy" size={20} className="text-[#1a1a1a]/75" />
                <span>Mizzima AI Policy</span>
              </button>
            </div>

            <div className="pt-2 border-t border-[#1a1a1a]/10">
              <MaterialButton
                variant="filled"
                size="lg"
                icon="logout"
                onClick={() => {
                  setSheetOpen(false);
                  onSignOut();
                }}
                className="w-full"
              >
                <span>Sign Out</span>
              </MaterialButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MobileBottomNav;
