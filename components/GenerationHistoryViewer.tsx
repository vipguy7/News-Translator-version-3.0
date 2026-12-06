import React, { useState, useEffect, useMemo, useCallback, useDeferredValue } from 'react';
import MaterialIcon from './MaterialIcon';
import { MaterialButton, MaterialCard } from './MaterialUI';
import { GeneratedHistoryItem, OutputLanguageMode, ScriptType } from '../types';
import {
  getGenerationHistory,
  deleteGenerationHistoryItem,
  clearGenerationHistory,
  HISTORY_CHANGE_EVENT,
  HISTORY_MAX_ITEMS,
} from '../services/historyService';

interface GenerationHistoryViewerProps {
  onSelectHistoryItem: (item: GeneratedHistoryItem) => void;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const formatRelativeTime = (timestamp: number): string => {
  const diffMs = Date.now() - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSec < 60) return 'လတ်တလော စက္ကန့်ပိုင်းအတွင်း';
  if (diffMin < 60) return `လွန်ခဲ့သော ${diffMin} မိနစ်ခန့်`;
  if (diffHours < 24) return `လွန်ခဲ့သော ${diffHours} နာရီခန့်`;
  return `လွန်ခဲ့သော ${diffDays} ရက်`;
};

const formatRemainingTtl = (expiresAt: number): string => {
  const remainingMs = expiresAt - Date.now();
  if (remainingMs <= 0) return 'သက်တမ်းကုန်လွန်';
  const remainingHours = Math.floor(remainingMs / (1000 * 60 * 60));
  const remainingMinutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));

  if (remainingHours > 0) {
    return `သက်တမ်း ${remainingHours} နာရီ ${remainingMinutes} မိနစ် ကျန်`;
  }
  return `သက်တမ်း ${remainingMinutes} မိနစ် ကျန်`;
};

const formatFullDate = (timestamp: number): string => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(timestamp));
};

export const GenerationHistoryViewer: React.FC<GenerationHistoryViewerProps> = ({
  onSelectHistoryItem,
  notify,
}) => {
  const [historyItems, setHistoryItems] = useState<GeneratedHistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'all' | ScriptType>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const loadHistory = useCallback(() => {
    const items = getGenerationHistory();
    setHistoryItems(items);
  }, []);

  useEffect(() => {
    loadHistory();

    const handleHistoryChange = () => {
      loadHistory();
    };

    window.addEventListener(HISTORY_CHANGE_EVENT, handleHistoryChange);
    const interval = window.setInterval(loadHistory, 60000);

    return () => {
      window.removeEventListener(HISTORY_CHANGE_EVENT, handleHistoryChange);
      window.clearInterval(interval);
    };
  }, [loadHistory]);

  const handleDeleteItem = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      deleteGenerationHistoryItem(id);
      loadHistory();
      notify('မှတ်တမ်းကို ဖျက်ပစ်လိုက်ပါပြီ။', 'info');
    },
    [loadHistory, notify]
  );

  const handleClearAll = useCallback(() => {
    clearGenerationHistory();
    setHistoryItems([]);
    setConfirmClearAll(false);
    notify('မှတ်တမ်းအားလုံးကို ရှင်းလင်းပြီးပါပြီ။', 'success');
  }, [notify]);

  const handleCopyScript = useCallback(
    async (item: GeneratedHistoryItem, e: React.MouseEvent) => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(item.script);
        setCopiedId(item.id);
        notify('သတင်းမူကြမ်းကို Clipboard သို့ ကူးယူပြီးပါပြီ။', 'success');
        window.setTimeout(() => setCopiedId(null), 2500);
      } catch {
        notify('ကူးယူရာတွင် အဆင်မပြေဖြစ်သွားပါသည်', 'error');
      }
    },
    [notify]
  );

  const filteredItems = useMemo(() => {
    return historyItems.filter((item) => {
      if (selectedTypeFilter !== 'all' && item.contentType !== selectedTypeFilter) {
        return false;
      }
      if (!deferredSearch.trim()) return true;
      const q = deferredSearch.toLowerCase();
      const matchHeadline = item.headlineOrSnippet.toLowerCase().includes(q);
      const matchScript = item.script.toLowerCase().includes(q);
      const matchCategory = item.category?.toLowerCase().includes(q);
      const matchSource = item.sourceInputPreview.toLowerCase().includes(q);
      const matchTitle = item.titlesResult?.titles?.some((t) =>
        t.title.toLowerCase().includes(q)
      );
      return matchHeadline || matchScript || matchCategory || matchSource || matchTitle;
    });
  }, [historyItems, selectedTypeFilter, deferredSearch]);

  return (
    <section className="space-y-6 font-sans">
      <MaterialCard variant="tonal" className="p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold tracking-wider uppercase text-[#b41e1e]">
                Editorial Archive · Local Storage
              </span>
              <span className="text-xs text-[#1a1a1a]/35">·</span>
              <span className="text-xs font-mono text-[#1a1a1a]/65 tabular-nums">
                {historyItems.length} / {HISTORY_MAX_ITEMS} ခု သိမ်းဆည်းထားသည်
              </span>
            </div>
            <h2 className="text-2xl font-bold font-serif text-[#1a1a1a] tracking-tight">
              ထုတ်လုပ်မှု မှတ်တမ်း (Generation History)
            </h2>
            <p className="text-xs text-[#1a1a1a]/70 max-w-2xl leading-relaxed">
              လတ်တလော ၄၈ နာရီအတွင်း ထုတ်လုပ်ခဲ့သော သတင်းမူကြမ်း နောက်ဆုံး ၁၀ ခုကို စက်တွင်း (Local Storage)
              တွင် ယာယီမှတ်တမ်းတင်ထားပါသည်။ သတင်းခန်းသို့ ပြန်လည်ဆွဲယူ၍ ဆက်လက်တည်းဖြတ်နိုင်ပြီး ၄၈
              နာရီကျော်လွန်ပါက စနစ်မှ အလိုအလျောက် သန့်စင်ပေးပါမည်။
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {historyItems.length > 0 && (
              <>
                {confirmClearAll ? (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-[12px]">
                    <span className="text-xs text-red-700 font-medium">Are you sure?</span>
                    <MaterialButton
                      variant="primary"
                      size="sm"
                      onClick={handleClearAll}
                    >
                      <span>Confirm Clear</span>
                    </MaterialButton>
                    <MaterialButton
                      variant="outlined"
                      size="sm"
                      onClick={() => setConfirmClearAll(false)}
                    >
                      <span>Cancel</span>
                    </MaterialButton>
                  </div>
                ) : (
                  <MaterialButton
                    variant="outlined"
                    size="sm"
                    icon="delete_sweep"
                    onClick={() => setConfirmClearAll(true)}
                  >
                    <span>Clear All History</span>
                  </MaterialButton>
                )}
              </>
            )}
          </div>
        </div>

        {historyItems.length > 0 && (
          <div className="mt-5 pt-4 border-t border-[#1a1a1a]/10 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="m3-field-group flex-1 max-w-md flex items-center px-3 gap-2">
              <MaterialIcon name="search" size={16} className="text-[#1a1a1a]/45 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ခေါင်းစဉ်၊ သတင်းစာသား သို့မဟုတ် အကြောင်းအရာ ရှာဖွေရန်..."
                className="w-full min-h-[38px] bg-transparent border-0 py-1.5 text-xs focus:outline-none placeholder:text-[#1a1a1a]/40"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#1a1a1a]/50 text-[11px] mr-1">Filter:</span>
              <button
                type="button"
                onClick={() => setSelectedTypeFilter('all')}
                className={`m3-btn min-h-[34px] px-3 py-1 text-xs rounded-[8px] ${
                  selectedTypeFilter === 'all'
                    ? 'bg-[#1a1a1a] text-white font-semibold shadow-xs'
                    : 'bg-white border border-[#1a1a1a]/15 text-[#1a1a1a]/75 hover:bg-[#ece7dd]'
                }`}
              >
                All ({historyItems.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedTypeFilter(ScriptType.NEWS_POST)}
                className={`m3-btn min-h-[34px] px-3 py-1 text-xs rounded-[8px] ${
                  selectedTypeFilter === ScriptType.NEWS_POST
                    ? 'bg-[#1a1a1a] text-white font-semibold shadow-xs'
                    : 'bg-white border border-[#1a1a1a]/15 text-[#1a1a1a]/75 hover:bg-[#ece7dd]'
                }`}
              >
                News Post
              </button>
              <button
                type="button"
                onClick={() => setSelectedTypeFilter(ScriptType.VIDEO_VOICEOVER)}
                className={`m3-btn min-h-[34px] px-3 py-1 text-xs rounded-[8px] ${
                  selectedTypeFilter === ScriptType.VIDEO_VOICEOVER
                    ? 'bg-[#1a1a1a] text-white font-semibold shadow-xs'
                    : 'bg-white border border-[#1a1a1a]/15 text-[#1a1a1a]/75 hover:bg-[#ece7dd]'
                }`}
              >
                Voice-Over
              </button>
            </div>
          </div>
        )}
      </MaterialCard>

      {filteredItems.length === 0 ? (
        <MaterialCard className="border-dashed p-12 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#f4f1ea] flex items-center justify-center text-[#1a1a1a]/55">
            <MaterialIcon name="schedule" size={24} />
          </div>
          <h3 className="font-serif text-lg font-bold text-[#1a1a1a]">
            {historyItems.length === 0
              ? 'လတ်တလော ထုတ်လုပ်ထားသော မှတ်တမ်း မရှိသေးပါ'
              : 'ရှာဖွေမှုနှင့် ကိုက်ညီသော မှတ်တမ်း မတွေ့ရှိပါ'}
          </h3>
          <p className="text-xs text-[#1a1a1a]/60 max-w-md mx-auto leading-relaxed">
            {historyItems.length === 0
              ? 'သတင်းရေးသားခန်း (Newsroom) တွင် သတင်းဆောင်းပါး သို့မဟုတ် ရုပ်သံ Script ထုတ်လုပ်သည့်အခါ နောက်ဆုံး ၁၀ ခုသည် ဤနေရာတွင် အလိုအလျောက် ၄၈ နာရီကြာ သိမ်းဆည်းပေးသွားမည် ဖြစ်ပါသည်။'
              : 'ရှာဖွေမှု စကားလုံးကို ပြောင်းလဲရိုက်ထည့်ကြည့်ပါ သို့မဟုတ် အမျိုးအစား စစ်ထုတ်မှုကို အားလုံး သို့ ပြောင်းကြည့်ပါ။'}
          </p>
        </MaterialCard>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item, index) => {
            const isExpanded = expandedId === item.id;
            const wordCount = item.script.trim().split(/\s+/).filter(Boolean).length;
            const charCount = item.script.length;

            return (
              <MaterialCard key={item.id} className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-y-2 text-xs text-[#1a1a1a]/70 pb-2 border-b border-[#1a1a1a]/10">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px]">
                    <span className="font-semibold text-[#b41e1e]">#{index + 1}</span>
                    <span aria-hidden="true" className="text-[#1a1a1a]/30">·</span>
                    <span className="font-medium text-[#1a1a1a]">
                      {item.contentType === ScriptType.VIDEO_VOICEOVER
                        ? 'ရုပ်သံ Voice-Over Script'
                        : 'ဝဘ်ဆိုက် သတင်းဆောင်းပါး (News Post)'}
                    </span>
                    {item.category && (
                      <>
                        <span aria-hidden="true" className="text-[#1a1a1a]/30">·</span>
                        <span className="text-[#1a1a1a]/80 font-sans">{item.category}</span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-[#1a1a1a]/30">·</span>
                    <span className="text-[#1a1a1a]/60">
                      {item.outputLanguage === OutputLanguageMode.ENGLISH
                        ? 'English'
                        : 'မြန်မာဘာသာ'}
                    </span>
                    <span aria-hidden="true" className="text-[#1a1a1a]/30">·</span>
                    <span className="tabular-nums text-[#1a1a1a]/60">
                      {charCount} စာလုံး ({wordCount} words)
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#1a1a1a]/65">
                    <span title={formatFullDate(item.timestamp)} className="underline decoration-dotted">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                    <span aria-hidden="true" className="text-[#1a1a1a]/30">·</span>
                    <span className="text-amber-800 font-sans font-medium text-[11px]">
                      {formatRemainingTtl(item.expiresAt)}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-serif font-bold text-lg text-[#1a1a1a] leading-snug">
                    {item.headlineOrSnippet}
                  </h3>
                  {item.sourceInputPreview && (
                    <p className="text-[11px] text-[#1a1a1a]/55 font-mono truncate mt-1">
                      မူရင်းအရင်းအမြစ်: {item.sourceInputPreview}
                    </p>
                  )}
                </div>

                <div className="bg-[#f9f7f3] border border-[#1a1a1a]/10 p-3.5 rounded-[10px]">
                  <p className="text-xs text-[#1a1a1a]/85 leading-relaxed font-sans whitespace-pre-line line-clamp-3">
                    {item.script.slice(0, 360)}
                    {item.script.length > 360 ? '...' : ''}
                  </p>
                </div>

                {isExpanded && (
                  <div className="space-y-3 pt-2 text-xs border-t border-[#1a1a1a]/10 m3-surface-enter">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a]/60">
                          အပြည့်အစုံ မူကြမ်း (Full Script)
                        </span>
                        {item.proofreadScriptContent && (
                          <span className="text-[11px] text-emerald-700 font-medium">
                            ✓ စာလုံးပေါင်း စစ်ဆေးထားပြီး
                          </span>
                        )}
                      </div>
                      <div className="p-3 bg-[#f4f1ea] rounded-[10px] text-xs font-sans text-[#1a1a1a] whitespace-pre-wrap max-h-72 overflow-y-auto leading-relaxed border border-[#1a1a1a]/10">
                        {item.proofreadScriptContent || item.script}
                      </div>
                    </div>

                    {item.intermediateTranslation && (
                      <div className="space-y-1">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a]/60">
                          ကြားခံ ဘာသာပြန်ချက် (Intermediate Translation)
                        </span>
                        <div className="p-3 bg-white rounded-[10px] text-xs text-[#1a1a1a]/80 whitespace-pre-wrap max-h-48 overflow-y-auto leading-relaxed border border-[#1a1a1a]/10">
                          {item.intermediateTranslation}
                        </div>
                      </div>
                    )}

                    {item.titlesResult?.titles && item.titlesResult.titles.length > 0 && (
                      <div className="space-y-1">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a]/60">
                          SEO ခေါင်းစဉ် ရွေးချယ်စရာများ
                        </span>
                        <ul className="list-disc pl-5 space-y-1 text-xs text-[#1a1a1a]/80">
                          {item.titlesResult.titles.slice(0, 3).map((t, tidx) => (
                            <li key={tidx}>
                              <span className="font-medium text-[#1a1a1a]">{t.title}</span>
                              {t.angle && <span className="text-[#1a1a1a]/50"> — {t.angle}</span>}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <MaterialButton
                    variant="text"
                    size="sm"
                    icon={isExpanded ? 'expand_less' : 'expand_more'}
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  >
                    <span>{isExpanded ? 'Collapse' : 'Expand Details'}</span>
                  </MaterialButton>

                  <div className="flex items-center gap-2">
                    <MaterialButton
                      variant="outlined"
                      size="sm"
                      icon={copiedId === item.id ? 'check' : 'content_copy'}
                      iconClassName={copiedId === item.id ? 'text-emerald-600' : ''}
                      onClick={(e) => handleCopyScript(item, e)}
                    >
                      <span>{copiedId === item.id ? 'Copied' : 'Copy Script'}</span>
                    </MaterialButton>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteItem(item.id, e)}
                      title="Delete entry"
                      aria-label="Delete entry"
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-[#1a1a1a]/55 hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-[8px] transition-colors cursor-pointer"
                    >
                      <MaterialIcon name="delete" size={18} />
                    </button>

                    <MaterialButton
                      variant="primary"
                      size="sm"
                      onClick={() => onSelectHistoryItem(item)}
                    >
                      <span>Load to Editor</span>
                      <MaterialIcon name="arrow_forward" size={16} />
                    </MaterialButton>
                  </div>
                </div>
              </MaterialCard>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default GenerationHistoryViewer;
