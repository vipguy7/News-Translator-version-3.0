import React, { useState, useEffect, useMemo, useCallback } from 'react';
import MaterialIcon from './MaterialIcon';
import { GeneratedHistoryItem, OutputLanguageMode, ScriptType } from '../types';
import {
  getGenerationHistory,
  deleteGenerationHistoryItem,
  clearGenerationHistory,
  HISTORY_CHANGE_EVENT,
  HISTORY_MAX_ITEMS,
  HISTORY_TTL_MS,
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
    // Periodically re-check TTL every 60 seconds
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
      } catch (err) {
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
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchHeadline = item.headlineOrSnippet.toLowerCase().includes(q);
      const matchScript = item.script.toLowerCase().includes(q);
      const matchCategory = item.category?.toLowerCase().includes(q);
      const matchSource = item.sourceInputPreview.toLowerCase().includes(q);
      const matchTitle = item.titlesResult?.titles?.some((t) =>
        t.title.toLowerCase().includes(q)
      );
      return matchHeadline || matchScript || matchCategory || matchSource || matchTitle;
    });
  }, [historyItems, selectedTypeFilter, searchQuery]);

  return (
    <section className="space-y-6 animate-fade-in font-sans">
      {/* Header bar */}
      <div className="bg-[#f7f5f0] border border-[#1a1a1a]/15 p-6 rounded-[2px] shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold tracking-wider uppercase text-[#b41e1e]">
                Editorial Archive · Local Storage
              </span>
              <span className="text-xs text-[#1a1a1a]/40">·</span>
              <span className="text-xs font-mono text-[#1a1a1a]/60 tabular-nums">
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
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-[4px]">
                    <span className="text-xs text-red-700 font-medium">Are you sure?</span>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="md2-btn min-h-[32px] text-xs font-semibold text-white bg-red-700 hover:bg-red-800 px-3 py-1 rounded-[4px] cursor-pointer"
                    >
                      Confirm Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="md2-btn md2-btn-outlined min-h-[32px] text-xs text-[#1a1a1a]/70 hover:text-[#1a1a1a] px-2 py-1 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="md2-btn md2-btn-outlined inline-flex items-center gap-1.5 text-xs font-medium text-[#1a1a1a]/70 hover:text-red-700 border border-[#1a1a1a]/15 hover:border-red-300 bg-white px-3 py-1.5 rounded-[4px] transition-colors cursor-pointer"
                  >
                    <MaterialIcon name="delete_sweep" size={16} />
                    <span>Clear All History</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Filters and search */}
        {historyItems.length > 0 && (
          <div className="mt-5 pt-4 border-t border-[#1a1a1a]/10 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#1a1a1a]/40 flex items-center pointer-events-none">
                <MaterialIcon name="search" size={16} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ခေါင်းစဉ်၊ သတင်းစာသား သို့မဟုတ် အကြောင်းအရာ ရှာဖွေရန်..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[#1a1a1a]/20 rounded-[2px] focus:outline-none focus:border-[#b41e1e] placeholder:text-[#1a1a1a]/40"
              />
            </div>

            <div className="flex items-center gap-1 text-xs">
              <span className="text-[#1a1a1a]/50 text-[11px] mr-1">Filter:</span>
              <button
                type="button"
                onClick={() => setSelectedTypeFilter('all')}
                className={`md2-btn min-h-[32px] px-2.5 py-1 text-xs rounded-[4px] transition-colors cursor-pointer ${
                  selectedTypeFilter === 'all'
                    ? 'bg-[#1a1a1a] text-white font-medium shadow-xs'
                    : 'bg-white border border-[#1a1a1a]/15 text-[#1a1a1a]/75 hover:bg-[#1a1a1a]/5'
                }`}
              >
                All ({historyItems.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedTypeFilter(ScriptType.NEWS_POST)}
                className={`md2-btn min-h-[32px] px-2.5 py-1 text-xs rounded-[4px] transition-colors cursor-pointer ${
                  selectedTypeFilter === ScriptType.NEWS_POST
                    ? 'bg-[#1a1a1a] text-white font-medium shadow-xs'
                    : 'bg-white border border-[#1a1a1a]/15 text-[#1a1a1a]/75 hover:bg-[#1a1a1a]/5'
                }`}
              >
                News Post
              </button>
              <button
                type="button"
                onClick={() => setSelectedTypeFilter(ScriptType.VIDEO_VOICEOVER)}
                className={`md2-btn min-h-[32px] px-2.5 py-1 text-xs rounded-[4px] transition-colors cursor-pointer ${
                  selectedTypeFilter === ScriptType.VIDEO_VOICEOVER
                    ? 'bg-[#1a1a1a] text-white font-medium shadow-xs'
                    : 'bg-white border border-[#1a1a1a]/15 text-[#1a1a1a]/75 hover:bg-[#1a1a1a]/5'
                }`}
              >
                Voice-Over
              </button>
            </div>
          </div>
        )}
      </div>

      {/* History Items List */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-dashed border-[#1a1a1a]/20 p-12 text-center rounded-[2px] space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#f7f5f0] flex items-center justify-center text-[#1a1a1a]/50">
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
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item, index) => {
            const isExpanded = expandedId === item.id;
            const wordCount = item.script.trim().split(/\s+/).filter(Boolean).length;
            const charCount = item.script.length;

            return (
              <article
                key={item.id}
                className="bg-white border border-[#1a1a1a]/15 hover:border-[#1a1a1a]/30 transition-all rounded-[2px] p-5 shadow-xs space-y-3"
              >
                {/* Meta line: Unboxed typographical style with · dividers */}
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

                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#1a1a1a]/60">
                    <span title={formatFullDate(item.timestamp)} className="underline decoration-dotted">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                    <span aria-hidden="true" className="text-[#1a1a1a]/30">·</span>
                    <span className="text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded-[2px] border border-amber-200/60 font-sans text-[11px]">
                      {formatRemainingTtl(item.expiresAt)}
                    </span>
                  </div>
                </div>

                {/* Headline or title */}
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

                {/* Script Excerpt */}
                <div className="bg-[#fcfbfa] border border-[#1a1a1a]/10 p-3 rounded-[2px]">
                  <p className="text-xs text-[#1a1a1a]/85 leading-relaxed font-sans whitespace-pre-line line-clamp-3">
                    {item.script.slice(0, 360)}
                    {item.script.length > 360 ? '...' : ''}
                  </p>
                </div>

                {/* Collapsible Full Script & Intermediate Details */}
                {isExpanded && (
                  <div className="space-y-3 pt-2 text-xs border-t border-[#1a1a1a]/10">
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
                      <div className="p-3 bg-[#f7f5f0] rounded-[2px] text-xs font-sans text-[#1a1a1a] whitespace-pre-wrap max-h-72 overflow-y-auto leading-relaxed border border-[#1a1a1a]/10">
                        {item.proofreadScriptContent || item.script}
                      </div>
                    </div>

                    {/* Intermediate Translation snippet if available */}
                    {item.intermediateTranslation && (
                      <div className="space-y-1">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a]/60">
                          ကြားခံ ဘာသာပြန်ချက် (Intermediate Translation)
                        </span>
                        <div className="p-3 bg-white rounded-[2px] text-xs text-[#1a1a1a]/80 whitespace-pre-wrap max-h-48 overflow-y-auto leading-relaxed border border-[#1a1a1a]/10">
                          {item.intermediateTranslation}
                        </div>
                      </div>
                    )}

                    {/* Associated SEO or Titles */}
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

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="inline-flex items-center gap-1 text-xs text-[#1a1a1a]/70 hover:text-[#1a1a1a] cursor-pointer py-1"
                  >
                    <MaterialIcon name={isExpanded ? 'expand_less' : 'expand_more'} size={18} />
                    <span>{isExpanded ? 'Collapse' : 'Expand Details'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleCopyScript(item, e)}
                      className="md2-btn md2-btn-outlined inline-flex items-center gap-1.5 text-xs font-medium text-[#1a1a1a]/80 hover:text-[#1a1a1a] bg-white hover:bg-stone-50 border border-[#1a1a1a]/20 px-3 py-1.5 rounded-[4px] transition-colors cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <MaterialIcon name="check" size={16} className="text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <MaterialIcon name="content_copy" size={16} />
                          <span>Copy Script</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteItem(item.id, e)}
                      title="Delete entry"
                      aria-label="Delete entry"
                      className="inline-flex items-center justify-center text-[#1a1a1a]/50 hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 p-2 rounded-[4px] transition-colors cursor-pointer"
                    >
                      <MaterialIcon name="delete" size={18} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectHistoryItem(item)}
                      className="md2-btn md2-btn-contained inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#b41e1e] hover:bg-[#931717] px-3.5 py-1.5 rounded-[4px] transition-colors cursor-pointer shadow-xs"
                    >
                      <span>Load to Editor</span>
                      <MaterialIcon name="arrow_forward" size={16} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default GenerationHistoryViewer;
