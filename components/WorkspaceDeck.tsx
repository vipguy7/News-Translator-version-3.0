import React from 'react';
import {
  FileText,
  Upload,
  Globe,
  TrendingUp,
  Languages,
  Type,
  Lightbulb,
  Sparkles,
  RefreshCw,
  Wrench,
} from 'lucide-react';
import { InputMode, ScriptLength, ScriptTone, ScriptType } from '../types';
import FileInput from './FileInput';
import UrlInput from './UrlInput';
import ReportInput from './ReportInput';
import TextAreaInput from './TextAreaInput';
import ScriptLengthSelector from './ScriptLengthSelector';
import ScriptToneSelector from './ScriptToneSelector';
import ScriptTypeSelector from './ScriptTypeSelector';
import ErrorMessage from './ErrorMessage';
import { UI_STRINGS_MY } from '../constants';

interface WorkspaceDeckProps {
  selectedInputMode: InputMode;
  onInputModeChange: (mode: InputMode) => void;
  selectedScriptLength: ScriptLength;
  onScriptLengthChange: (length: ScriptLength) => void;
  selectedScriptTone: ScriptTone;
  onScriptToneChange: (tone: ScriptTone) => void;
  selectedScriptType: ScriptType;
  onScriptTypeChange: (type: ScriptType) => void;
  urlInput: string;
  onUrlChange: (val: string) => void;
  englishUrlInput: string;
  onEnglishUrlChange: (val: string) => void;
  reportInput: string;
  onReportChange: (val: string) => void;
  reportTargetLanguage: 'Burmese' | 'English';
  onReportLanguageChange: (lang: 'Burmese' | 'English') => void;
  pastedTextInput: string;
  onPastedTextChange: (val: string) => void;
  onFileProcessed: (content: string) => void;
  onFileError: (msg: string) => void;
  useSEO: boolean;
  onToggleSEO: () => void;
  onOpenActiveModuleTips: () => void;
  onOpenSeoTips: () => void;
  onOpenSettings: () => void;
  onGenerateScript: () => void;
  isGenerateDisabled: boolean;
  buttonText: string;
  error: string | null;
  diagnosticStatus: string | null;
  isDiagnosing: boolean;
  onDiagnoseApi: () => void;
}

const INPUT_MODE_TABS = [
  { mode: InputMode.FILE, label: 'ဖိုင်တင်သွင်းရန်', icon: Upload },
  { mode: InputMode.URL, label: 'ဝဘ်လင့်ခ် (URL)', icon: Globe },
  { mode: InputMode.REPORT, label: 'အစီရင်ခံစာသတင်း', icon: TrendingUp },
  { mode: InputMode.TRANSLATE_EN_TO_MY, label: 'En to My ပြန်ရန်', icon: Languages },
  { mode: InputMode.TRANSLATE_MY_TO_EN, label: 'My to En ပြန်ရန်', icon: Languages },
  { mode: InputMode.TRANSLATE_TEXT, label: 'စာသားဘာသာပြန်', icon: Type },
];

const WorkspaceDeck: React.FC<WorkspaceDeckProps> = ({
  selectedInputMode,
  onInputModeChange,
  selectedScriptLength,
  onScriptLengthChange,
  selectedScriptTone,
  onScriptToneChange,
  selectedScriptType,
  onScriptTypeChange,
  urlInput,
  onUrlChange,
  englishUrlInput,
  onEnglishUrlChange,
  reportInput,
  onReportChange,
  reportTargetLanguage,
  onReportLanguageChange,
  pastedTextInput,
  onPastedTextChange,
  onFileProcessed,
  onFileError,
  useSEO,
  onToggleSEO,
  onOpenActiveModuleTips,
  onOpenSeoTips,
  onOpenSettings,
  onGenerateScript,
  isGenerateDisabled,
  buttonText,
  error,
  diagnosticStatus,
  isDiagnosing,
  onDiagnoseApi,
}) => {
  const renderInputs = () => {
    switch (selectedInputMode) {
      case InputMode.FILE:
        return <FileInput onFileProcessed={onFileProcessed} onError={onFileError} />;
      case InputMode.URL:
        return <UrlInput value={urlInput} onChange={onUrlChange} />;
      case InputMode.REPORT:
        return (
          <ReportInput
            value={reportInput}
            onChange={onReportChange}
            targetLanguage={reportTargetLanguage}
            onLanguageChange={onReportLanguageChange}
          />
        );
      case InputMode.TRANSLATE_EN_TO_MY:
        return (
          <UrlInput
            value={englishUrlInput}
            onChange={onEnglishUrlChange}
            placeholder={UI_STRINGS_MY.URL_PLACEHOLDER}
            label={UI_STRINGS_MY.ENTER_ENGLISH_URL_PROMPT}
          />
        );
      case InputMode.TRANSLATE_MY_TO_EN:
        return (
          <UrlInput
            value={urlInput}
            onChange={onUrlChange}
            placeholder={UI_STRINGS_MY.URL_PLACEHOLDER}
            label={UI_STRINGS_MY.ENTER_BURMESE_URL_PROMPT}
          />
        );
      case InputMode.TRANSLATE_TEXT:
        return <TextAreaInput value={pastedTextInput} onChange={onPastedTextChange} />;
      default:
        return null;
    }
  };

  return (
    <section aria-label="News Production Workspace" className="w-full">
      <div className="bg-white border border-stone-200 p-5 sm:p-8 rounded-2xl shadow-xs space-y-6">
        {/* Section Title & Contextual Tips */}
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

        {/* Source Mode Selector */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-stone-600 font-sans">
            သတင်းရင်းမြစ် အမျိုးအစား ရွေးချယ်ပါ
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {INPUT_MODE_TABS.map(({ mode, label, icon: Icon }) => {
              const isSelected = selectedInputMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onInputModeChange(mode)}
                  aria-pressed={isSelected}
                  className={`min-h-[68px] flex flex-col items-center justify-center px-3 py-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 border-blue-600 text-white font-semibold shadow-xs'
                      : 'bg-stone-50/70 border-stone-200 text-stone-700 hover:bg-stone-100 hover:border-stone-300'
                  }`}
                >
                  <Icon className={`w-4 h-4 mb-1.5 shrink-0 ${isSelected ? 'text-white' : 'text-stone-500'}`} />
                  <span className="text-xs font-sans leading-snug">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Source Input */}
        <div className="pt-5 border-t border-stone-200">{renderInputs()}</div>

        {/* Script Length, Tone, Genre & SEO Controls */}
        {selectedInputMode !== InputMode.TRANSLATE_TEXT && (
          <div className="pt-5 border-t border-stone-200 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ScriptLengthSelector
                selectedLength={selectedScriptLength}
                onLengthChange={onScriptLengthChange}
              />
              <ScriptToneSelector
                selectedTone={selectedScriptTone}
                onToneChange={onScriptToneChange}
              />
            </div>

            {selectedInputMode !== InputMode.TRANSLATE_MY_TO_EN && (
              <ScriptTypeSelector
                selectedType={selectedScriptType}
                onTypeChange={onScriptTypeChange}
              />
            )}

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
                  SEO ရှာဖွေမှု အကောင်းဆုံးပြင်ဆင်မည် (SEO Opt-In)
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
          </div>
        )}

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

        {/* Primary Action CTA */}
        <div className="pt-2">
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
        </div>
      </div>
    </section>
  );
};

export default WorkspaceDeck;
