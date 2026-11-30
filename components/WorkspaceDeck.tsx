import React, { useState } from 'react';
import {
  FileText,
  Globe,
  Type,
  Lightbulb,
  Sparkles,
  Wrench,
  Heading,
  ListChecks,
  Cpu,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { IosSpinner, IosWaveIndicator } from './IosSpinner';
import {
  ContentStyleType,
  InputMode,
  ModelHealthSnapshot,
  OutputLengthMode,
  PreferredModelOption,
  ScriptType,
} from '../types';
import UrlInput from './UrlInput';
import TextAreaInput from './TextAreaInput';
import ScriptTypeSelector from './ScriptTypeSelector';
import ScriptLengthSelector from './ScriptLengthSelector';
import ErrorMessage from './ErrorMessage';
import { UI_STRINGS_MY } from '../constants';

interface WorkspaceDeckProps {
  selectedInputMode: InputMode;
  onInputModeChange: (mode: InputMode) => void;
  selectedContentType: ScriptType;
  onContentTypeChange: (type: ScriptType) => void;
  selectedContentStyle: ContentStyleType;
  onContentStyleChange: (style: ContentStyleType) => void;
  selectedOutputLength: OutputLengthMode;
  onOutputLengthChange: (length: OutputLengthMode) => void;
  preferredModel: PreferredModelOption;
  onPreferredModelChange: (model: PreferredModelOption) => void;
  modelPoolHealth: ModelHealthSnapshot[];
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
  { mode: InputMode.URL, label: UI_STRINGS_MY.URL_INPUT_TAB, icon: Globe },
  { mode: InputMode.COPIED_TEXT, label: UI_STRINGS_MY.COPIED_TEXT_TAB, icon: Type },
];

const WorkspaceDeck: React.FC<WorkspaceDeckProps> = ({
  selectedInputMode,
  onInputModeChange,
  selectedContentType,
  onContentTypeChange,
  selectedContentStyle,
  onContentStyleChange,
  selectedOutputLength,
  onOutputLengthChange,
  preferredModel,
  onPreferredModelChange,
  modelPoolHealth,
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

  const healthyCount = modelPoolHealth.filter((m) => m.status === 'healthy').length;

  return (
    <section aria-label="News Production Workspace" className="w-full">
      <div className="bg-white border border-stone-200 p-5 sm:p-8 rounded-2xl shadow-xs space-y-6">
        {/* Header with Segmented Tabs hiding AI Model Fallback Manager */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-stone-200 pb-4">
          <h2 className="text-lg sm:text-xl font-bold font-serif text-stone-900 flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-blue-700 shrink-0" />
            <span>သတင်းရေးသားမှု ပင်မအလုပ်ခွင်</span>
          </h2>

          <div
            role="tablist"
            aria-label="Workspace panels"
            className="inline-flex items-center gap-1 p-1 bg-stone-100 border border-stone-200 rounded-xl self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'writer'}
              onClick={() => setActiveTab('writer')}
              className={`ios-pressable min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                activeTab === 'writer'
                  ? 'bg-white text-stone-950 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-blue-700 shrink-0" />
              <span>သတင်းရေးသားခန်း</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'models'}
              onClick={() => setActiveTab('models')}
              className={`ios-pressable min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                activeTab === 'models'
                  ? 'bg-white text-stone-950 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Cpu className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>AI Models & Diagnostics</span>
              {modelPoolHealth.length > 0 && (
                <span className="font-mono text-[11px] text-stone-500 tabular-nums">
                  ({healthyCount}/{modelPoolHealth.length})
                </span>
              )}
            </button>
          </div>
        </div>

        {activeTab === 'writer' ? (
          <div className="space-y-6 animate-fade-in">
            {/* 1. Input Source Selector: URL or Copied Texts */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {INPUT_MODE_TABS.map(({ mode, label, icon: Icon }) => {
                  const isSelected = selectedInputMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onInputModeChange(mode)}
                      aria-pressed={isSelected}
                      className={`ios-pressable min-h-[52px] flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 border-blue-600 text-white font-semibold shadow-xs'
                          : 'bg-stone-50/70 border-stone-200 text-stone-700 hover:bg-stone-100 hover:border-stone-300'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isSelected ? 'text-white scale-110' : 'text-stone-500'
                        }`}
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
                    label={UI_STRINGS_MY.ENTER_URL_PROMPT}
                    placeholder={UI_STRINGS_MY.URL_PLACEHOLDER}
                  />
                ) : (
                  <TextAreaInput
                    value={copiedTextInput}
                    onChange={onCopiedTextChange}
                    label={UI_STRINGS_MY.PASTE_TEXT_PROMPT}
                    placeholder={UI_STRINGS_MY.PASTE_TEXT_PLACEHOLDER}
                  />
                )}
              </div>
            </div>

            {/* 2. Content Type: News Post vs Video Voice-Over Script */}
            <div className="pt-4 border-t border-stone-200">
              <ScriptTypeSelector
                selectedType={selectedContentType}
                onTypeChange={onContentTypeChange}
              />
            </div>

            {/* 3. Content Length & Reporting Style */}
            <ScriptLengthSelector
              selectedStyle={selectedContentStyle}
              onStyleChange={onContentStyleChange}
              selectedLength={selectedOutputLength}
              onLengthChange={onOutputLengthChange}
            />

            {/* 4. SEO Optimization Toggle + Folded Tips Toggle */}
            <div className="pt-4 border-t border-stone-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="flex items-center cursor-pointer min-h-[40px] group">
                  <div className="relative shrink-0">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={useSEO}
                      onChange={onToggleSEO}
                    />
                    <div
                      className={`w-11 h-6 rounded-full transition-colors ${
                        useSEO ? 'bg-blue-600' : 'bg-stone-300'
                      }`}
                    />
                    <div
                      className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform shadow-xs ${
                        useSEO ? 'translate-x-5' : ''
                      }`}
                    />
                  </div>
                  <span className="ml-3 text-sm font-semibold text-stone-800 font-sans group-hover:text-blue-700 transition-colors">
                    {UI_STRINGS_MY.SEO_OPTIMIZATION_TOGGLE}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => setShowTipsDrawer((prev) => !prev)}
                  aria-expanded={showTipsDrawer}
                  className="self-start sm:self-auto min-h-[36px] px-3 py-1.5 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-xl text-xs text-stone-600 font-sans font-medium cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>လမ်းညွှန်ချက်များ (Tips)</span>
                  {showTipsDrawer ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {showTipsDrawer && (
                <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex flex-wrap items-center gap-3 animate-fade-in">
                  <button
                    type="button"
                    onClick={onOpenActiveModuleTips}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-stone-100 border border-stone-200 rounded-lg text-xs font-sans font-semibold text-stone-700 cursor-pointer transition-colors"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>ရေးသားနည်းလမ်းညွှန် ဖတ်ရန်</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSeoTips}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-stone-100 border border-stone-200 rounded-lg text-xs font-sans font-semibold text-blue-700 cursor-pointer transition-colors"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>SEO လမ်းညွှန် ဖတ်ရှုရန်</span>
                  </button>
                </div>
              )}
            </div>

            {error && <ErrorMessage message={error} onOpenSettings={onOpenSettings} />}

            {/* Primary Action CTA + Standalone SEO Title & Bulletins Generators */}
            <div className="pt-1 space-y-3">
              <button
                type="button"
                onClick={onGenerateScript}
                disabled={isGenerateDisabled}
                aria-live="polite"
                className="ios-pressable group w-full min-h-[48px] bg-blue-600 hover:bg-blue-700 disabled:bg-stone-100 disabled:text-stone-400 disabled:border disabled:border-stone-200 text-white font-semibold py-3 px-8 rounded-xl shadow-xs transition-colors cursor-pointer font-sans text-base flex items-center justify-center gap-2.5"
              >
                {isGenerateDisabled ? (
                  <Sparkles className="w-4 h-4 shrink-0" />
                ) : (
                  <IosWaveIndicator className="text-white/90 group-hover:scale-110 transition-transform" />
                )}
                <span>{buttonText}</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onGenerateTitles}
                  disabled={isSeoToolsDisabled}
                  className="ios-pressable min-h-[44px] bg-stone-50 hover:bg-stone-100 disabled:bg-stone-50 disabled:text-stone-400 text-stone-800 border border-stone-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-sans font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  {isGeneratingTitles ? (
                    <IosSpinner size={16} className="text-blue-700" label="Generating titles" />
                  ) : (
                    <Heading className="w-4 h-4 text-blue-700 shrink-0" />
                  )}
                  <span>
                    {isGeneratingTitles
                      ? UI_STRINGS_MY.GENERATING_TITLES_BUTTON
                      : UI_STRINGS_MY.GENERATE_TITLES_BUTTON}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onGenerateBulletins}
                  disabled={isSeoToolsDisabled}
                  className="ios-pressable min-h-[44px] bg-stone-50 hover:bg-stone-100 disabled:bg-stone-50 disabled:text-stone-400 text-stone-800 border border-stone-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-sans font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  {isGeneratingBulletins ? (
                    <IosSpinner size={16} className="text-emerald-700" label="Generating bulletins" />
                  ) : (
                    <ListChecks className="w-4 h-4 text-emerald-700 shrink-0" />
                  )}
                  <span>
                    {isGeneratingBulletins
                      ? UI_STRINGS_MY.GENERATING_BULLETINS_BUTTON
                      : UI_STRINGS_MY.GENERATE_BULLETINS_BUTTON}
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Hidden Tab Panel: Burmese AI Model Auto-Failover Manager & API Diagnostics */
          <div className="space-y-4 animate-fade-in">
            <div className="bg-stone-50 border border-stone-200 p-4 sm:p-5 rounded-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-stone-900 font-sans flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>Burmese AI Model Auto-Failover Manager</span>
                  </h3>
                  <p className="text-xs text-stone-600 font-sans leading-relaxed">
                    Token ပြည့်ခြင်း (429) သို့မဟုတ် Traffic Spike ဖြစ်ပေါ်ပါက မြန်မာစာသားနှင့် ကိုက်ညီသော Gemini Flash Model များသို့ အလိုအလျောက် ပြောင်းလဲပေးပါသည်။
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label="Select preferred Burmese Gemini model strategy"
                    value={preferredModel}
                    onChange={(e) => onPreferredModelChange(e.target.value as PreferredModelOption)}
                    className="min-h-[38px] px-3 py-1.5 bg-white border border-stone-300 rounded-xl text-xs font-sans font-semibold text-stone-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="auto">Auto Failover (All Burmese Flash Models)</option>
                    <option value="gemini-4-hydrogen">Prefer Gemini 4 Flash (Primary)</option>
                    <option value="gemini-3.8-flash">Prefer Gemini 3.8 Flash</option>
                    <option value="gemini-3.5-flash">Prefer Gemini 3.5 Flash</option>
                    <option value="gemini-3.2-flash">Prefer Gemini 3.2 Flash</option>
                    <option value="gemini-3.1-flash-lite">Prefer Gemini 3.1 Flash Lite</option>
                  </select>
                  <button
                    type="button"
                    onClick={onRefreshModelPool}
                    aria-label="Refresh model pool health"
                    className="ios-pressable min-h-[38px] min-w-[38px] flex items-center justify-center bg-white hover:bg-stone-100 border border-stone-300 rounded-xl text-stone-700 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {modelPoolHealth.length > 0 && (
                <div className="border-t border-stone-200/80 pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs font-sans">
                  {modelPoolHealth.map((m) => (
                    <div
                      key={m.id}
                      className="bg-white border border-stone-200/80 rounded-lg px-3 py-2.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-stone-900 truncate">{m.label}</span>
                        <span
                          className={`font-mono text-[11px] font-semibold tabular-nums shrink-0 ${
                            m.status === 'healthy'
                              ? 'text-emerald-700'
                              : m.status === 'cooldown'
                                ? 'text-amber-700'
                                : 'text-stone-500'
                          }`}
                        >
                          {m.status === 'healthy'
                            ? 'Ready'
                            : m.status === 'cooldown'
                              ? `${m.cooldownSecondsRemaining}s`
                              : 'Standby'}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 truncate">
                        {m.tier} · OK {m.successCount}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-stone-200/80 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-stone-800 font-sans flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-stone-600 shrink-0" />
                    <span>API ချိတ်ဆက်မှု စစ်ဆေးရန် (Diagnostics)</span>
                  </p>
                  <p className="text-[11px] text-stone-500 font-sans">
                    Gemini API Key နှင့် Model Failover Pool ချိတ်ဆက်မှုကို စစ်ဆေးနိုင်ပါသည်။
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onDiagnoseApi}
                  disabled={isDiagnosing}
                  className="ios-pressable min-h-[40px] px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 font-sans"
                >
                  {isDiagnosing ? (
                    <IosSpinner size={14} className="text-white" label="Checking API" />
                  ) : (
                    <Wrench className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{isDiagnosing ? 'စစ်ဆေးနေပါသည်...' : 'ချိတ်ဆက်မှု စစ်ဆေးမည်'}</span>
                </button>
              </div>
            </div>

            {diagnosticStatus && (
              <div className="p-4 bg-stone-900 text-stone-100 rounded-xl font-mono text-xs whitespace-pre-wrap leading-relaxed">
                {diagnosticStatus}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default WorkspaceDeck;
