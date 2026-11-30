import React from 'react';
import {
  FileText,
  Globe,
  Type,
  Lightbulb,
  Sparkles,
  RefreshCw,
  Wrench,
  Heading,
  ListChecks,
} from 'lucide-react';
import {
  ContentStyleType,
  InputMode,
  OutputLengthMode,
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
  return (
    <section aria-label="News Production Workspace" className="w-full">
      <div className="bg-white border border-stone-200 p-5 sm:p-8 rounded-2xl shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
          <h2 className="text-lg sm:text-xl font-bold font-serif text-stone-900 flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-blue-700 shrink-0" />
            <span>သတင်းရေးသားမှု ပင်မအလုပ်ခွင်</span>
          </h2>
          <button
            type="button"
            onClick={onOpenActiveModuleTips}
            className="self-start sm:self-auto min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-xl text-xs font-sans font-semibold text-stone-700 cursor-pointer transition-colors"
          >
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
            <span>ရေးသားနည်းလမ်းညွှန် ဖတ်ရန်</span>
          </button>
        </div>

        {/* 1. Input Source Selector: URL or Copied Texts */}
        <div className="space-y-4">
          <p className="text-xs font-semibold text-stone-600 font-sans">
            သတင်းရင်းမြစ် ရွေးချယ်ပါ (Input: URL သို့မဟုတ် Copied Texts)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {INPUT_MODE_TABS.map(({ mode, label, icon: Icon }) => {
              const isSelected = selectedInputMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onInputModeChange(mode)}
                  aria-pressed={isSelected}
                  className={`min-h-[56px] flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl border text-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 border-blue-600 text-white font-semibold shadow-xs'
                      : 'bg-stone-50/70 border-stone-200 text-stone-700 hover:bg-stone-100 hover:border-stone-300'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-stone-500'}`} />
                  <span className="text-xs sm:text-sm font-sans whitespace-nowrap">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2">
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
        <div className="pt-5 border-t border-stone-200">
          <ScriptTypeSelector
            selectedType={selectedContentType}
            onTypeChange={onContentTypeChange}
          />
        </div>

        {/* 3. Content Length & Reporting Style: Type-1, Type-2, Type-3 + Standard/Long Form */}
        <ScriptLengthSelector
          selectedStyle={selectedContentStyle}
          onStyleChange={onContentStyleChange}
          selectedLength={selectedOutputLength}
          onLengthChange={onOutputLengthChange}
        />

        {/* 4. SEO Optimization Toggle */}
        <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="flex items-center cursor-pointer min-h-[44px] group">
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
            onClick={onOpenSeoTips}
            className="self-start sm:self-auto min-h-[40px] text-xs text-blue-700 hover:text-blue-800 hover:underline font-sans font-semibold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
            <span>SEO လမ်းညွှန် ဖတ်ရှုရန်</span>
          </button>
        </div>

        {/* API Diagnostics Row */}
        <div className="pt-5 border-t border-stone-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-50 border border-stone-200 p-4 rounded-xl">
            <div className="space-y-0.5">
              <h3 className="text-xs font-bold text-stone-900 font-sans flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-stone-600 shrink-0" />
                <span>API ချိတ်ဆက်မှု စစ်ဆေးရန် (Diagnostics)</span>
              </h3>
              <p className="text-xs text-stone-600 font-sans leading-relaxed">
                Gemini API Key ချိတ်ဆက်မှုနှင့် ဆာဗာအခြေအနေကို တိုက်ရိုက်စစ်ဆေးနိုင်ပါသည်။
              </p>
            </div>
            <button
              type="button"
              onClick={onDiagnoseApi}
              disabled={isDiagnosing}
              className="min-h-[40px] px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 font-sans"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isDiagnosing ? 'animate-spin' : ''}`} />
              <span>{isDiagnosing ? 'စစ်ဆေးနေပါသည်...' : 'ချိတ်ဆက်မှု စစ်ဆေးမည်'}</span>
            </button>
          </div>

          {diagnosticStatus && (
            <div className="p-4 bg-stone-900 text-stone-100 rounded-xl font-mono text-xs whitespace-pre-wrap leading-relaxed">
              {diagnosticStatus}
            </div>
          )}
        </div>

        {error && <ErrorMessage message={error} onOpenSettings={onOpenSettings} />}

        {/* Primary Action CTA + Standalone SEO Title & Bulletins Generators */}
        <div className="pt-2 space-y-3">
          <button
            type="button"
            onClick={onGenerateScript}
            disabled={isGenerateDisabled}
            aria-live="polite"
            className="w-full min-h-[48px] bg-blue-600 hover:bg-blue-700 disabled:bg-stone-100 disabled:text-stone-400 disabled:border disabled:border-stone-200 text-white font-semibold py-3 px-8 rounded-xl shadow-xs transition-colors cursor-pointer font-sans text-base flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{buttonText}</span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onGenerateTitles}
              disabled={isSeoToolsDisabled}
              className="min-h-[44px] bg-stone-50 hover:bg-stone-100 disabled:bg-stone-50 disabled:text-stone-400 text-stone-800 border border-stone-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-sans font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Heading className="w-4 h-4 text-blue-700 shrink-0" />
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
              className="min-h-[44px] bg-stone-50 hover:bg-stone-100 disabled:bg-stone-50 disabled:text-stone-400 text-stone-800 border border-stone-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-sans font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <ListChecks className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                {isGeneratingBulletins
                  ? UI_STRINGS_MY.GENERATING_BULLETINS_BUTTON
                  : UI_STRINGS_MY.GENERATE_BULLETINS_BUTTON}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WorkspaceDeck;
