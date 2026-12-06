import React, { useState, useTransition } from 'react';
import MaterialIcon from './MaterialIcon';
import { MaterialButton, MaterialCard, MaterialSwitch } from './MaterialUI';
import {
  ContentStyleType,
  EnglishTranslationStyle,
  InputMode,
  ModelHealthSnapshot,
  OutputLanguageMode,
  OutputLengthMode,
  PreferredModelOption,
  ScriptType,
  TranslationEngineHealth,
  TranslationEngineOption,
} from '../types';
import UrlInput from './UrlInput';
import TextAreaInput from './TextAreaInput';
import ScriptTypeSelector from './ScriptTypeSelector';
import ScriptLengthSelector from './ScriptLengthSelector';
import ErrorMessage from './ErrorMessage';
import { UI_STRINGS_MY } from '../constants';

interface WorkspaceDeckProps {
  outputLanguage: OutputLanguageMode;
  onOutputLanguageChange: (lang: OutputLanguageMode) => void;
  selectedInputMode: InputMode;
  onInputModeChange: (mode: InputMode) => void;
  selectedContentType: ScriptType;
  onContentTypeChange: (type: ScriptType) => void;
  selectedContentStyle: ContentStyleType;
  onContentStyleChange: (style: ContentStyleType) => void;
  selectedEnglishStyle: EnglishTranslationStyle;
  onEnglishStyleChange: (style: EnglishTranslationStyle) => void;
  selectedOutputLength: OutputLengthMode;
  onOutputLengthChange: (length: OutputLengthMode) => void;
  preferredModel: PreferredModelOption;
  onPreferredModelChange: (model: PreferredModelOption) => void;
  preferredTranslationEngine: TranslationEngineOption;
  onPreferredTranslationEngineChange: (engine: TranslationEngineOption) => void;
  modelPoolHealth: ModelHealthSnapshot[];
  translationEngineHealth: TranslationEngineHealth | null;
  onRefreshModelPool: () => void;
  urlInput: string;
  onUrlChange: (val: string) => void;
  copiedTextInput: string;
  onCopiedTextChange: (val: string) => void;
  useSEO: boolean;
  onToggleSEO: () => void;
  onOpenActiveModuleTips: () => void;
  onOpenSeoTips: () => void;
  onOpenSettings: () => void;
  onGenerateScript: () => void;
  onGenerateTitles: () => void;
  onGenerateBulletins: () => void;
  isGenerateDisabled: boolean;
  isSeoToolsDisabled: boolean;
  isGeneratingTitles: boolean;
  isGeneratingBulletins: boolean;
  buttonText: string;
  error: string | null;
  diagnosticStatus: string | null;
  isDiagnosing: boolean;
  onDiagnoseApi: () => void;
}

const INPUT_MODE_TABS = [
  { mode: InputMode.URL, label: UI_STRINGS_MY.URL_INPUT_TAB, iconName: 'language' },
  { mode: InputMode.COPIED_TEXT, label: UI_STRINGS_MY.COPIED_TEXT_TAB, iconName: 'notes' },
];

const WorkspaceDeck: React.FC<WorkspaceDeckProps> = ({
  outputLanguage,
  onOutputLanguageChange,
  selectedInputMode,
  onInputModeChange,
  selectedContentType,
  onContentTypeChange,
  selectedContentStyle,
  onContentStyleChange,
  selectedEnglishStyle,
  onEnglishStyleChange,
  selectedOutputLength,
  onOutputLengthChange,
  preferredModel,
  onPreferredModelChange,
  preferredTranslationEngine,
  onPreferredTranslationEngineChange,
  modelPoolHealth,
  translationEngineHealth,
  onRefreshModelPool,
  urlInput,
  onUrlChange,
  copiedTextInput,
  onCopiedTextChange,
  useSEO,
  onToggleSEO,
  onOpenActiveModuleTips,
  onOpenSeoTips,
  onOpenSettings,
  onGenerateScript,
  onGenerateTitles,
  onGenerateBulletins,
  isGenerateDisabled,
  isSeoToolsDisabled,
  isGeneratingTitles,
  isGeneratingBulletins,
  buttonText,
  error,
  diagnosticStatus,
  isDiagnosing,
  onDiagnoseApi,
}) => {
  const [activeTab, setActiveTab] = useState<'writer' | 'models'>('writer');
  const [showTipsDrawer, setShowTipsDrawer] = useState<boolean>(false);
  const [, startTransition] = useTransition();

  const healthyCount = modelPoolHealth.filter((m) => m.status === 'healthy').length;

  const switchTab = (tab: 'writer' | 'models') => {
    startTransition(() => {
      setActiveTab(tab);
    });
  };

  return (
    <section aria-label="News Production Workspace" className="m3-pane-container w-full">
      <MaterialCard className="p-5 sm:p-6 space-y-5">
        {/* Header with Segmented Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a1a1a]/12 pb-4">
          <h2 className="text-lg sm:text-xl font-bold font-serif text-[#1a1a1a] flex items-center gap-2">
            <MaterialIcon name="edit_document" size={20} className="text-[#b41e1e] shrink-0" />
            <span>သတင်းရေးသားမှု ပင်မအလုပ်ခွင်</span>
          </h2>

          <div
            role="tablist"
            aria-label="Workspace panels"
            className="inline-flex items-center gap-1 p-1 bg-[#f4f1ea] border border-[#1a1a1a]/10 rounded-[10px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'writer'}
              onClick={() => switchTab('writer')}
              className={`m3-btn min-h-[36px] px-3 py-1 rounded-[8px] text-xs font-sans font-semibold whitespace-nowrap shrink-0 ${
                activeTab === 'writer'
                  ? 'bg-[#1a1a1a] text-white shadow-xs'
                  : 'text-[#1a1a1a]/75 hover:bg-[#ece7dd]'
              }`}
            >
              <MaterialIcon
                name="article"
                size={16}
                filled={activeTab === 'writer'}
                className={activeTab === 'writer' ? 'text-white' : 'text-[#b41e1e]'}
              />
              <span>Newsroom</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'models'}
              onClick={() => switchTab('models')}
              className={`m3-btn min-h-[36px] px-3 py-1 rounded-[8px] text-xs font-sans font-semibold whitespace-nowrap shrink-0 ${
                activeTab === 'models'
                  ? 'bg-[#1a1a1a] text-white shadow-xs'
                  : 'text-[#1a1a1a]/75 hover:bg-[#ece7dd]'
              }`}
            >
              <MaterialIcon
                name="memory"
                size={16}
                filled={activeTab === 'models'}
                className={activeTab === 'models' ? 'text-white' : 'text-emerald-700'}
              />
              <span>Models</span>
              {modelPoolHealth.length > 0 && (
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    activeTab === 'models' ? 'text-white/75' : 'text-[#1a1a1a]/50'
                  }`}
                >
                  ({healthyCount}/{modelPoolHealth.length})
                </span>
              )}
            </button>
          </div>
        </div>

        {activeTab === 'writer' ? (
          <div className="space-y-5 m3-surface-enter">
            {/* 0. Output Language / Translation Mode Switcher */}
            <div className="bg-[#f9f7f3] border border-[#1a1a1a]/12 rounded-[12px] p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1a1a1a] font-sans">
                <MaterialIcon name="translate" size={18} className="text-[#b41e1e] shrink-0" />
                <span>ဘာသာစကား ဦးတည်ချက် (Translation Mode)</span>
              </div>
              <div className="grid grid-cols-2 gap-1 p-1 bg-white border border-[#1a1a1a]/12 rounded-[10px]">
                <button
                  type="button"
                  onClick={() => onOutputLanguageChange(OutputLanguageMode.BURMESE)}
                  aria-pressed={outputLanguage === OutputLanguageMode.BURMESE}
                  className={`m3-btn min-h-[38px] px-2.5 py-1.5 rounded-[8px] text-xs font-sans font-semibold whitespace-nowrap ${
                    outputLanguage === OutputLanguageMode.BURMESE
                      ? 'bg-[#1a1a1a] text-white shadow-xs'
                      : 'text-[#1a1a1a]/75 hover:bg-[#f4f1ea]'
                  }`}
                >
                  မြန်မာဘာသာ (En → My)
                </button>
                <button
                  type="button"
                  onClick={() => onOutputLanguageChange(OutputLanguageMode.ENGLISH)}
                  aria-pressed={outputLanguage === OutputLanguageMode.ENGLISH}
                  className={`m3-btn min-h-[38px] px-2.5 py-1.5 rounded-[8px] text-xs font-sans font-semibold whitespace-nowrap ${
                    outputLanguage === OutputLanguageMode.ENGLISH
                      ? 'bg-[#b41e1e] text-white shadow-xs'
                      : 'text-[#1a1a1a]/75 hover:bg-[#f4f1ea]'
                  }`}
                >
                  English (My → En)
                </button>
              </div>
            </div>

            {/* 1. Input Source Selector */}
            <div className="space-y-3">
              <div className="m3-workspace-actions-grid">
                {INPUT_MODE_TABS.map(({ mode, label, iconName }) => {
                  const isSelected = selectedInputMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onInputModeChange(mode)}
                      aria-pressed={isSelected}
                      className={`m3-option-card min-h-[48px] flex items-center justify-center gap-2 px-3.5 py-2.5 cursor-pointer ${
                        isSelected ? 'font-semibold text-[#6b0f0f]' : 'text-[#1a1a1a]/80'
                      }`}
                    >
                      <MaterialIcon
                        name={iconName}
                        size={18}
                        filled={isSelected}
                        className={isSelected ? 'text-[#b41e1e]' : 'text-[#1a1a1a]/55'}
                      />
                      <span className="text-xs sm:text-sm font-sans whitespace-nowrap">{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-1">
                {selectedInputMode === InputMode.URL ? (
                  <UrlInput
                    value={urlInput}
                    onChange={onUrlChange}
                    label={
                      outputLanguage === OutputLanguageMode.ENGLISH
                        ? 'မြန်မာသတင်း ဝဘ်လင့်ခ် ထည့်သွင်းပါ (Burmese Article URL):'
                        : UI_STRINGS_MY.ENTER_URL_PROMPT
                    }
                    placeholder={UI_STRINGS_MY.URL_PLACEHOLDER}
                  />
                ) : (
                  <TextAreaInput
                    value={copiedTextInput}
                    onChange={onCopiedTextChange}
                    label={
                      outputLanguage === OutputLanguageMode.ENGLISH
                        ? 'မြန်မာသတင်းစာသား ကူးထည့်ပါ (Paste Burmese News Text):'
                        : UI_STRINGS_MY.PASTE_TEXT_PROMPT
                    }
                    placeholder={
                      outputLanguage === OutputLanguageMode.ENGLISH
                        ? 'ဤနေရာတွင် အင်္ဂလိပ်ဘာသာသို့ ပြန်ဆိုလိုသော မြန်မာသတင်းစာသားကို ကူးထည့်ပါ...'
                        : UI_STRINGS_MY.PASTE_TEXT_PLACEHOLDER
                    }
                  />
                )}
              </div>
            </div>

            {/* 2. Content Type: News Post vs Video Voice-Over Script */}
            <div className="pt-4 border-t border-[#1a1a1a]/10">
              <ScriptTypeSelector
                selectedType={selectedContentType}
                onTypeChange={onContentTypeChange}
              />
            </div>

            {/* 3. Content Length & Reporting Style */}
            <ScriptLengthSelector
              outputLanguage={outputLanguage}
              selectedStyle={selectedContentStyle}
              onStyleChange={onContentStyleChange}
              selectedEnglishStyle={selectedEnglishStyle}
              onEnglishStyleChange={onEnglishStyleChange}
              selectedLength={selectedOutputLength}
              onLengthChange={onOutputLengthChange}
            />

            {/* 4. SEO Optimization Toggle + Tips */}
            <div className="pt-4 border-t border-[#1a1a1a]/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <MaterialSwitch
                  checked={useSEO}
                  onChange={onToggleSEO}
                  label={UI_STRINGS_MY.SEO_OPTIMIZATION_TOGGLE}
                />

                <MaterialButton
                  variant="tonal"
                  size="sm"
                  icon="lightbulb"
                  iconClassName="text-amber-600"
                  aria-expanded={showTipsDrawer}
                  onClick={() => setShowTipsDrawer((prev) => !prev)}
                >
                  <span>Tips</span>
                  <MaterialIcon name={showTipsDrawer ? 'expand_less' : 'expand_more'} size={16} />
                </MaterialButton>
              </div>

              {showTipsDrawer && (
                <div className="p-3 bg-[#f9f7f3] border border-[#1a1a1a]/12 rounded-[12px] flex flex-wrap items-center gap-2.5 m3-surface-enter">
                  <MaterialButton
                    variant="outlined"
                    size="sm"
                    icon="school"
                    iconClassName="text-amber-600"
                    onClick={onOpenActiveModuleTips}
                  >
                    <span>Writing Tips</span>
                  </MaterialButton>
                  <MaterialButton
                    variant="outlined"
                    size="sm"
                    icon="trending_up"
                    iconClassName="text-blue-600"
                    onClick={onOpenSeoTips}
                  >
                    <span>SEO Tips</span>
                  </MaterialButton>
                </div>
              )}
            </div>

            {error && (
              <ErrorMessage
                message={error}
                onOpenSettings={onOpenSettings}
                onSwitchToCopiedText={() => onInputModeChange(InputMode.COPIED_TEXT)}
              />
            )}

            {/* Primary Action CTA + Standalone SEO Tools */}
            <div className="pt-1 space-y-3">
              <MaterialButton
                variant="filled"
                size="lg"
                icon={isGenerateDisabled ? 'auto_awesome' : 'smart_toy'}
                disabled={isGenerateDisabled}
                aria-live="polite"
                onClick={onGenerateScript}
                className="w-full min-h-[50px]"
              >
                <span>{buttonText}</span>
              </MaterialButton>

              <div className="m3-workspace-actions-grid">
                <MaterialButton
                  variant="outlined"
                  size="md"
                  icon="title"
                  iconClassName="text-[#b41e1e]"
                  loading={isGeneratingTitles}
                  loadingLabel="Generating titles"
                  disabled={isSeoToolsDisabled}
                  onClick={onGenerateTitles}
                >
                  <span>
                    {isGeneratingTitles
                      ? UI_STRINGS_MY.GENERATING_TITLES_BUTTON
                      : UI_STRINGS_MY.GENERATE_TITLES_BUTTON}
                  </span>
                </MaterialButton>

                <MaterialButton
                  variant="outlined"
                  size="md"
                  icon="checklist"
                  iconClassName="text-emerald-700"
                  loading={isGeneratingBulletins}
                  loadingLabel="Generating bulletins"
                  disabled={isSeoToolsDisabled}
                  onClick={onGenerateBulletins}
                >
                  <span>
                    {isGeneratingBulletins
                      ? UI_STRINGS_MY.GENERATING_BULLETINS_BUTTON
                      : UI_STRINGS_MY.GENERATE_BULLETINS_BUTTON}
                  </span>
                </MaterialButton>
              </div>
            </div>
          </div>
        ) : (
          /* Models & Diagnostics Panel */
          <div className="space-y-4 m3-surface-enter">
            <MaterialCard variant="tonal" className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-col gap-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-[#1a1a1a] font-sans flex items-center gap-1.5">
                    <MaterialIcon name="memory" size={18} className="text-blue-700 shrink-0" />
                    <span>Burmese AI Model Auto-Failover Manager</span>
                  </h3>
                  <p className="text-xs text-[#1a1a1a]/70 font-sans leading-relaxed">
                    Token ပြည့်ခြင်း (429) သို့မဟုတ် Traffic Spike ဖြစ်ပေါ်ပါက မြန်မာစာသားနှင့် ကိုက်ညီသော Gemini Flash Model များသို့ အလိုအလျောက် ပြောင်းလဲပေးပါသည်။
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Select preferred Burmese Gemini model strategy"
                    value={preferredModel}
                    onChange={(e) => onPreferredModelChange(e.target.value as PreferredModelOption)}
                    className="flex-1 min-h-[40px] px-3 py-1.5 bg-white border border-[#1a1a1a]/20 rounded-[10px] text-xs font-sans font-semibold text-[#1a1a1a] cursor-pointer focus:outline-none focus:border-[#b41e1e]"
                  >
                    <option value="auto">Auto Failover (All Valid Flash Models)</option>
                    <option value="gemini-4-hydrogen">Prefer Gemini 4 Flash (Primary)</option>
                    <option value="gemini-3.1-flash-lite">Prefer Gemini 3.1 Flash Lite (Fallback)</option>
                  </select>
                  <MaterialButton
                    variant="outlined"
                    size="sm"
                    icon="refresh"
                    onClick={onRefreshModelPool}
                    aria-label="Refresh model pool health"
                    className="min-w-[40px] px-0"
                  />
                </div>
              </div>

              {modelPoolHealth.length > 0 && (
                <div className="border-t border-[#1a1a1a]/10 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-sans">
                  {modelPoolHealth.map((m) => (
                    <div
                      key={m.id}
                      className="bg-white border border-[#1a1a1a]/12 rounded-[10px] px-3 py-2.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#1a1a1a] truncate">{m.label}</span>
                        <span
                          className={`font-mono text-[11px] font-semibold tabular-nums shrink-0 ${
                            m.status === 'healthy'
                              ? 'text-emerald-700'
                              : m.status === 'cooldown'
                                ? 'text-amber-700'
                                : 'text-[#1a1a1a]/50'
                          }`}
                        >
                          {m.status === 'healthy'
                            ? 'Ready'
                            : m.status === 'cooldown'
                              ? `${m.cooldownSecondsRemaining}s`
                              : 'Standby'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#1a1a1a]/55 truncate">
                        {m.tier} · OK {m.successCount}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Literal Translation Engine Selector & Health */}
              <div className="border-t border-[#1a1a1a]/10 pt-4 space-y-3">
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-[#1a1a1a] font-sans flex items-center gap-1.5">
                    <MaterialIcon name="translate" size={16} className="text-[#b41e1e] shrink-0" />
                    <span>Literal Translation Engine (En ↔ My Reference)</span>
                  </h4>
                  <p className="text-[11px] text-[#1a1a1a]/70 font-sans leading-relaxed">
                    OpenAI Free Service (OpenRouter Free / OpenAI Compatible) ဖြင့် တိုက်ရိုက်ဘာသာပြန် အကိုးအကား ထုတ်ယူပြီး Gemini မှ မဇ္ဈိမစံနှုန်းဖြင့် ပြန်လည်ရေးသားပေးပါသည်။ မရရှိပါက Gemini သို့ အလိုအလျောက် ပြောင်းလဲပေးမည်။
                  </p>
                  <select
                    aria-label="Select literal translation engine"
                    value={preferredTranslationEngine}
                    onChange={(e) =>
                      onPreferredTranslationEngineChange(e.target.value as TranslationEngineOption)
                    }
                    className="w-full min-h-[40px] px-3 py-1.5 bg-white border border-[#1a1a1a]/20 rounded-[10px] text-xs font-sans font-semibold text-[#1a1a1a] cursor-pointer focus:outline-none focus:border-[#b41e1e]"
                  >
                    <option value="auto">Auto (OpenAI Free Service → Gemini Fallback)</option>
                    <option value="openai_free">Prefer OpenAI Free Model Service</option>
                    <option value="gemini">Gemini Only (All Passes)</option>
                  </select>
                </div>

                {translationEngineHealth && (
                  <div className="bg-white border border-[#1a1a1a]/12 rounded-[10px] px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs font-sans">
                    <div className="min-w-0">
                      <span className="font-semibold text-[#1a1a1a]">
                        {translationEngineHealth.label}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-[#1a1a1a]/25">
                        ·
                      </span>
                      <span className="text-[11px] text-[#1a1a1a]/55 tabular-nums">
                        {translationEngineHealth.providerName || 'OpenAI Compatible'} ·{' '}
                        {translationEngineHealth.model || 'openrouter/free'} · OK{' '}
                        {translationEngineHealth.successCount} · Failover{' '}
                        {translationEngineHealth.failoverCount}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-[11px] font-semibold tabular-nums shrink-0 ${
                        translationEngineHealth.status === 'ready'
                          ? 'text-emerald-700'
                          : translationEngineHealth.status === 'cooldown'
                            ? 'text-amber-700'
                            : 'text-[#1a1a1a]/55'
                      }`}
                    >
                      {translationEngineHealth.status === 'ready'
                        ? 'Ready'
                        : translationEngineHealth.status === 'cooldown'
                          ? `Cooldown ${translationEngineHealth.cooldownSecondsRemaining}s`
                          : 'Not Configured — Using Gemini'}
                    </span>
                  </div>
                )}
              </div>

              <div className="border-t border-[#1a1a1a]/10 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-[#1a1a1a] font-sans flex items-center gap-1.5">
                    <MaterialIcon name="build" size={16} className="text-[#1a1a1a]/70 shrink-0" />
                    <span>API ချိတ်ဆက်မှု စစ်ဆေးရန် (Diagnostics)</span>
                  </p>
                  <p className="text-[11px] text-[#1a1a1a]/55 font-sans">
                    Gemini API Key နှင့် Model Failover Pool ချိတ်ဆက်မှုကို စစ်ဆေးနိုင်ပါသည်။
                  </p>
                </div>
                <MaterialButton
                  variant="filled"
                  size="md"
                  icon="build"
                  loading={isDiagnosing}
                  loadingLabel="Checking API"
                  onClick={onDiagnoseApi}
                  className="shrink-0"
                >
                  <span>{isDiagnosing ? 'Checking API...' : 'Diagnose API'}</span>
                </MaterialButton>
              </div>
            </MaterialCard>

            {diagnosticStatus && (
              <div className="p-4 bg-[#1a1a1a] text-[#fdfcfb] rounded-[12px] font-mono text-xs whitespace-pre-wrap leading-relaxed">
                {diagnosticStatus}
              </div>
            )}
          </div>
        )}
      </MaterialCard>
    </section>
  );
};

export default WorkspaceDeck;
