import React, { useState, useTransition, useId } from 'react';
import {
  GenerationMetadata,
  GroundingChunk,
  ModelFailoverInfo,
  OutputLanguageMode,
  SEOData,
  TranslationFailoverInfo,
} from '../types';
import { UI_STRINGS_MY } from '../constants';
import CopyButton from './CopyButton';
import MaterialIcon from './MaterialIcon';
import { MaterialButton, MaterialCard } from './MaterialUI';
import { MaterialWaveIndicator } from './MaterialProgress';

interface ScriptDisplayProps {
  outputLanguage?: OutputLanguageMode;
  script: string | null;
  sources?: GroundingChunk[] | null;
  seoData?: SEOData[] | SEOData | null;
  category?: string | null;
  wasServedFromCache?: boolean;
  modelInfo?: ModelFailoverInfo | null;
  translationEngineInfo?: TranslationFailoverInfo | null;
  generationMetadata?: GenerationMetadata | null;
  isScriptEdited?: boolean;
  canUndoEdit?: boolean;
  canRedoEdit?: boolean;
  onUpdateScript?: (nextScript: string) => void;
  onUndoEdit?: () => void;
  onRedoEdit?: () => void;
  onResetScript?: () => void;
  onNotify?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const stripMarkdownFormatting = (text: string): string => {
  return text
    .replace(/^#+\s+/gm, '')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .trim();
};

const ScriptDisplay: React.FC<ScriptDisplayProps> = ({
  outputLanguage = OutputLanguageMode.BURMESE,
  script,
  sources,
  seoData,
  category,
  wasServedFromCache = false,
  modelInfo,
  translationEngineInfo,
  generationMetadata,
  isScriptEdited = false,
  canUndoEdit = false,
  canRedoEdit = false,
  onUpdateScript,
  onUndoEdit,
  onRedoEdit,
  onResetScript,
  onNotify,
}) => {
  const [activeLayout, setActiveLayout] = useState<'newspaper' | 'bento' | 'edit'>('newspaper');
  const [, startTransition] = useTransition();
  const editorTextareaId = useId();
  const isEnglishOutput = outputLanguage === OutputLanguageMode.ENGLISH;

  if (!script) {
    return (
      <div className="p-8 bg-[#f9f7f3] rounded-[12px] border border-[#1a1a1a]/12 text-center text-[#1a1a1a]/55 font-sans text-sm">
        {UI_STRINGS_MY.NO_SCRIPT_YET}
      </div>
    );
  }

  const singleSeoData: SEOData | null = seoData
    ? ((Array.isArray(seoData) ? seoData[0] : seoData) as SEOData)
    : null;

  const scriptParts = script.split(/\n\n---\n/);
  const mainScriptContent = scriptParts[0];
  const additionalInfo = scriptParts.length > 1 ? scriptParts[1] : null;

  const paragraphs = mainScriptContent
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const wordCount = mainScriptContent.trim().split(/\s+/).filter(Boolean).length;

  const isSensitiveDisclaimer = (text: string) =>
    /^(သတိပေးချက်|content warning|disclaimer)\s*[-:]/i.test(text.trim());

  const cleanParagraphText = (text: string) => {
    return text
      .replace(
        /^(နိဒါန်း|အဓိက အကြောင်းအရာ|နိဂုံး|နိဂုံးနှင့် တိုက်တွန်းချက်|သတင်းခေါင်းစဉ်|နိဒါန်း \(Opening Hook\)|အဓိက အကြောင်းအရာ \(Narration Body\)|နိဂုံး \(Conclusion & Call-to-Action\)|Lead:|Body:|Conclusion:)\s*:\s*/i,
        ''
      )
      .trim();
  };

  const getSectionHeader = (originalText: string, index: number, total: number) => {
    if (isSensitiveDisclaimer(originalText)) {
      return isEnglishOutput
        ? 'Editorial Ethics & Content Warning'
        : 'သတင်းကျင့်ဝတ်နှင့် ဘေးကင်းရေး သတိပေးချက် (Editorial Disclaimer)';
    }
    if (index === total - 1 && /^#[^\s]+(\s+#[^\s]+){1,}$/.test(originalText.trim())) {
      return 'SEO Hashtags';
    }
    if (index === 0) {
      return isEnglishOutput ? 'Headline / Lead' : 'ခေါင်းစဉ် / အဖွင့်ပိုဒ် (Lead)';
    }
    if (index === total - 1 && total > 1) {
      return isEnglishOutput ? 'Closing Paragraph' : 'နိဂုံးချုပ် (Closing)';
    }
    return isEnglishOutput ? `Body Section (${index + 1})` : `သတင်းအချက်အလက် အပိုင်း (${index + 1})`;
  };

  const cleanBodyText = stripMarkdownFormatting(mainScriptContent || '');

  const buildFullCopyText = (): string => {
    let textToCopy = singleSeoData ? `${singleSeoData.optimizedTitle}\n\n` : '';
    textToCopy += cleanBodyText;

    if (additionalInfo) {
      textToCopy += `\n\n---\n${stripMarkdownFormatting(additionalInfo)}`;
    }

    if (singleSeoData) {
      textToCopy += `\n\n${UI_STRINGS_MY.SEO_TITLE_LABEL} ${singleSeoData.optimizedTitle}`;
      textToCopy += `\n${UI_STRINGS_MY.SEO_META_DESCRIPTION_LABEL} ${singleSeoData.metaDescription}`;
      textToCopy += `\n${UI_STRINGS_MY.SEO_HASHTAGS_LABEL} ${singleSeoData.hashtags
        .slice(0, 3)
        .map((t) => `#${t.replace(/^#/, '')}`)
        .join(' ')}`;
    }

    return textToCopy;
  };

  const formattedHashtags =
    singleSeoData?.hashtags
      ?.slice(0, 3)
      .map((t) => `#${t.replace(/^#/, '')}`)
      .join(' ') || '';

  const handleLayoutChange = (nextLayout: 'newspaper' | 'bento' | 'edit') => {
    startTransition(() => {
      setActiveLayout(nextLayout);
    });
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const isMod = e.metaKey || e.ctrlKey;
    if (!isMod) return;
    if (e.key.toLowerCase() === 'z' && !e.shiftKey && canUndoEdit && onUndoEdit) {
      e.preventDefault();
      onUndoEdit();
    } else if (
      ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y') &&
      canRedoEdit &&
      onRedoEdit
    ) {
      e.preventDefault();
      onRedoEdit();
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-col gap-3 border-b border-[#1a1a1a]/12 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#1a1a1a] flex items-center gap-2.5">
              <MaterialIcon name="auto_awesome" size={20} className="text-[#b41e1e] shrink-0" />
              <span>
                {isEnglishOutput
                  ? UI_STRINGS_MY.GENERATED_ENGLISH_HEADING
                  : UI_STRINGS_MY.GENERATED_SCRIPT_HEADING}
              </span>
              <MaterialWaveIndicator className="text-[#b41e1e]/80 hidden sm:inline-flex" />
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#1a1a1a]/65 font-sans mt-1">
              <span>
                {isEnglishOutput
                  ? 'Mizzima English Desk နှင့် AP စံနှုန်းဖြင့် ပြန်ဆိုရေးသားထားသော အင်္ဂလိပ်သတင်းစာမူ'
                  : 'မဇ္ဈိမစံနှုန်းနှင့်အညီ ပြင်ဆင်ထားသော သတင်းစာမူ'}
              </span>
              {modelInfo?.modelLabel && (
                <>
                  <span aria-hidden="true" className="text-[#1a1a1a]/25">
                    ·
                  </span>
                  <span className="font-medium text-[#1a1a1a]">
                    {modelInfo.modelLabel}
                    {modelInfo.switched ? ' (Auto-Failover)' : ''}
                  </span>
                </>
              )}
              {translationEngineInfo?.engineUsed === 'openai_free' && (
                <>
                  <span aria-hidden="true" className="text-[#1a1a1a]/25">
                    ·
                  </span>
                  <span className="font-medium text-[#1a1a1a]">
                    Ref: {translationEngineInfo.engineLabel}
                  </span>
                </>
              )}
              {wasServedFromCache && (
                <>
                  <span aria-hidden="true" className="text-[#1a1a1a]/25">
                    ·
                  </span>
                  <span className="text-emerald-700 font-semibold">Cached Result</span>
                </>
              )}
              {isScriptEdited && (
                <>
                  <span aria-hidden="true" className="text-[#1a1a1a]/25">
                    ·
                  </span>
                  <span className="text-[#b41e1e] font-semibold">Edited locally</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mode Segmented Switch + Copy Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Output presentation mode"
            className="inline-flex items-center bg-[#f4f1ea] border border-[#1a1a1a]/12 rounded-[10px] p-1 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeLayout === 'newspaper'}
              onClick={() => handleLayoutChange('newspaper')}
              className={`m3-btn min-h-[36px] px-3 py-1 rounded-[8px] text-xs font-sans font-semibold whitespace-nowrap shrink-0 ${
                activeLayout === 'newspaper'
                  ? 'bg-[#1a1a1a] text-white shadow-xs'
                  : 'text-[#1a1a1a]/75 hover:bg-[#ece7dd]'
              }`}
            >
              <MaterialIcon name="article" size={16} filled={activeLayout === 'newspaper'} />
              <span>Newspaper</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeLayout === 'bento'}
              onClick={() => handleLayoutChange('bento')}
              className={`m3-btn min-h-[36px] px-3 py-1 rounded-[8px] text-xs font-sans font-semibold whitespace-nowrap shrink-0 ${
                activeLayout === 'bento'
                  ? 'bg-[#1a1a1a] text-white shadow-xs'
                  : 'text-[#1a1a1a]/75 hover:bg-[#ece7dd]'
              }`}
            >
              <MaterialIcon name="grid_view" size={16} filled={activeLayout === 'bento'} />
              <span>Bento Grid</span>
            </button>

            {onUpdateScript && (
              <button
                type="button"
                role="tab"
                aria-selected={activeLayout === 'edit'}
                onClick={() => handleLayoutChange('edit')}
                className={`m3-btn min-h-[36px] px-3 py-1 rounded-[8px] text-xs font-sans font-semibold whitespace-nowrap shrink-0 ${
                  activeLayout === 'edit'
                    ? 'bg-[#b41e1e] text-white shadow-xs'
                    : 'text-[#1a1a1a]/75 hover:bg-[#ece7dd]'
                }`}
              >
                <MaterialIcon name="edit_note" size={18} filled={activeLayout === 'edit'} />
                <span>Edit Mode</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyButton
              textToCopy={cleanBodyText}
              label="Copy Body"
              copiedLabel="Copied"
              toastMessage="News body copied to clipboard."
              onNotify={onNotify}
              variant="subtle"
            />
            <CopyButton
              textToCopy={buildFullCopyText()}
              label="Copy Full Script"
              copiedLabel="Copied"
              toastMessage="Full news script copied to clipboard."
              onNotify={onNotify}
              variant="primary"
            />
          </div>
        </div>
      </div>

      {/* Main Content + Aside */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5 min-w-0">
          {activeLayout === 'edit' && onUpdateScript ? (
            <MaterialCard variant="tonal" className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1a1a1a]/12">
                <div className="space-y-0.5">
                  <label
                    htmlFor={editorTextareaId}
                    className="text-sm font-bold font-serif text-[#1a1a1a] flex items-center gap-2"
                  >
                    <MaterialIcon name="edit_document" size={18} className="text-[#b41e1e]" />
                    <span>Inline Script Editor</span>
                  </label>
                  <p className="text-[11px] font-mono text-[#1a1a1a]/60 tabular-nums">
                    {mainScriptContent.length.toLocaleString()} chars · {wordCount.toLocaleString()} words
                    {isScriptEdited ? ' · Modified from AI draft' : ' · Original AI draft'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <MaterialButton
                    variant="outlined"
                    size="sm"
                    icon="undo"
                    onClick={onUndoEdit}
                    disabled={!canUndoEdit}
                    title="Undo edit (Ctrl/Cmd+Z)"
                    aria-label="Undo edit"
                  >
                    <span>Undo</span>
                  </MaterialButton>
                  <MaterialButton
                    variant="outlined"
                    size="sm"
                    icon="redo"
                    onClick={onRedoEdit}
                    disabled={!canRedoEdit}
                    title="Redo edit (Ctrl/Cmd+Shift+Z)"
                    aria-label="Redo edit"
                  >
                    <span>Redo</span>
                  </MaterialButton>
                  <MaterialButton
                    variant="tonal"
                    size="sm"
                    icon="restart_alt"
                    onClick={onResetScript}
                    disabled={!isScriptEdited}
                    title="Reset to original AI output"
                  >
                    <span>Reset</span>
                  </MaterialButton>
                </div>
              </div>

              <div className="m3-field-group p-1">
                <textarea
                  id={editorTextareaId}
                  value={script}
                  onChange={(e) => onUpdateScript(e.target.value)}
                  onKeyDown={handleEditorKeyDown}
                  rows={18}
                  className={`${
                    isEnglishOutput ? 'font-sans leading-relaxed' : 'myanmar-prose'
                  } w-full min-h-[360px] p-4 bg-white rounded-[10px] text-[15px] text-[#1a1a1a] border-0 focus:outline-none resize-y`}
                  aria-label="Edit generated news script"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#1a1a1a]/65 font-sans">
                <span>
                  Edits sync automatically with Copy, Download, Proofread, Keyword Extraction, and History.
                </span>
                <MaterialButton
                  variant="filled"
                  size="sm"
                  icon="visibility"
                  onClick={() => handleLayoutChange('newspaper')}
                >
                  <span>Preview Newspaper</span>
                </MaterialButton>
              </div>
            </MaterialCard>
          ) : activeLayout === 'newspaper' ? (
            <article className="bg-[#fdfcfb] text-[#1a1a1a] border border-[#1a1a1a]/14 rounded-[12px] p-5 sm:p-7 select-text">
              <div className="border-b-2 border-[#1a1a1a] pb-3 mb-6 text-center space-y-1">
                <p className="text-[11px] tracking-[0.16em] font-mono text-[#b41e1e] uppercase">
                  {isEnglishOutput
                    ? 'Mizzima English Desk · Editorial Copy'
                    : 'Mizzima Newsroom Dispatch · Editorial Copy'}
                </p>
                <div className="text-xl sm:text-2xl font-bold text-[#1a1a1a] font-serif">
                  {isEnglishOutput ? 'English News Article' : 'မြန်မာသတင်းစာမူ အချော'}
                </div>
                <div className="flex justify-between items-center text-xs text-[#1a1a1a]/65 font-sans border-t border-[#1a1a1a]/12 pt-2 mt-2">
                  <span>{isEnglishOutput ? 'Mizzima English / AP Style' : 'Mizzima House Style'}</span>
                  <span className="tabular-nums">
                    {mainScriptContent.length.toLocaleString()} chars · {wordCount.toLocaleString()} words
                  </span>
                </div>
              </div>

              {singleSeoData?.optimizedTitle && (
                <div className="mb-5 pb-4 border-b border-[#1a1a1a]/12 flex items-start justify-between gap-3">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1a1a1a] leading-snug">
                    {singleSeoData.optimizedTitle}
                  </h3>
                  <CopyButton
                    textToCopy={singleSeoData.optimizedTitle}
                    label="Copy"
                    toastMessage="သတင်းခေါင်းစဉ်ကို ကူးယူပြီးပါပြီ။"
                    onNotify={onNotify}
                    variant="inline"
                  />
                </div>
              )}

              <div className="space-y-5 max-w-prose">
                {paragraphs.map((p, idx) => {
                  const cleaned = cleanParagraphText(p);
                  if (isSensitiveDisclaimer(cleaned)) {
                    return (
                      <div
                        key={idx}
                        className="p-4 bg-amber-50 border border-amber-300 rounded-[10px] flex items-start gap-2.5 text-amber-950"
                      >
                        <MaterialIcon name="warning" size={18} className="text-amber-700 shrink-0 mt-0.5" />
                        <p className="myanmar-prose text-xs sm:text-sm font-medium leading-relaxed flex-1">
                          {cleaned}
                        </p>
                      </div>
                    );
                  }
                  if (/^#[^\s]+(\s+#[^\s]+){1,}$/.test(cleaned)) {
                    return (
                      <div
                        key={idx}
                        className="pt-3 border-t border-[#1a1a1a]/12 flex items-center justify-between gap-3"
                      >
                        <p className="text-xs sm:text-sm font-sans font-semibold text-blue-800">
                          {cleaned}
                        </p>
                        <CopyButton
                          textToCopy={cleaned}
                          label="Copy"
                          toastMessage="Hashtags များကို ကူးယူပြီးပါပြီ။"
                          onNotify={onNotify}
                          variant="inline"
                        />
                      </div>
                    );
                  }
                  if (idx === 0) {
                    return (
                      <p
                        key={idx}
                        className={`${
                          isEnglishOutput ? 'font-serif leading-relaxed' : 'myanmar-prose'
                        } text-[16px] sm:text-[17px] font-medium text-[#1a1a1a] pb-4 border-b border-[#1a1a1a]/12`}
                      >
                        {cleaned}
                      </p>
                    );
                  }
                  return (
                    <p
                      key={idx}
                      className={`${
                        isEnglishOutput ? 'font-sans leading-relaxed' : 'myanmar-prose'
                      } text-[15px] sm:text-[16px] text-[#1a1a1a]/88`}
                    >
                      {cleaned}
                    </p>
                  );
                })}
              </div>
            </article>
          ) : (
            <div className="space-y-4">
              {paragraphs.map((p, idx) => {
                const cleaned = cleanParagraphText(p);
                const header = getSectionHeader(cleaned, idx, paragraphs.length);
                const sensitive = isSensitiveDisclaimer(cleaned);

                return (
                  <div
                    key={idx}
                    className={`border rounded-[12px] overflow-hidden ${
                      sensitive
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-[#f9f7f3] border-[#1a1a1a]/12'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b ${
                        sensitive ? 'border-amber-200 bg-amber-100/50' : 'border-[#1a1a1a]/10 bg-white'
                      }`}
                    >
                      <h4 className="font-serif text-sm font-bold text-[#1a1a1a]">{header}</h4>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-xs font-mono font-semibold text-[#1a1a1a]/55 tabular-nums">
                          Part {idx + 1} of {paragraphs.length}
                        </span>
                        <CopyButton
                          textToCopy={cleaned}
                          label="Copy"
                          toastMessage={`အပိုင်း (${idx + 1}) ကို Clipboard သို့ ကူးယူပြီးပါပြီ။`}
                          onNotify={onNotify}
                          variant="inline"
                        />
                      </div>
                    </div>
                    <div className="p-4 sm:p-5">
                      <p className="myanmar-prose text-[15px] sm:text-[16px] text-[#1a1a1a] whitespace-pre-wrap max-w-prose">
                        {cleaned}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {additionalInfo && (
            <div className="p-4 bg-[#f9f7f3] border border-[#1a1a1a]/12 rounded-[12px] text-xs sm:text-sm text-[#1a1a1a]/80 font-sans whitespace-pre-wrap flex items-start gap-3">
              <MaterialIcon name="info" size={18} className="text-[#1a1a1a]/55 shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1 min-w-0">
                {additionalInfo.split('\n').map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>
              <CopyButton
                textToCopy={stripMarkdownFormatting(additionalInfo)}
                label="Copy"
                toastMessage="ဖြည့်စွက်အချက်အလက်များကို ကူးယူပြီးပါပြီ။"
                onNotify={onNotify}
                variant="inline"
              />
            </div>
          )}

          {generationMetadata && (
            <footer
              aria-label="Generated content metadata"
              className="p-4 bg-[#f4f1ea] border border-[#1a1a1a]/12 rounded-[12px] text-xs font-sans text-[#1a1a1a]/80 space-y-2"
            >
              <div className="flex items-center justify-between border-b border-[#1a1a1a]/10 pb-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#b41e1e] font-semibold">
                  Export &amp; Attribution Metadata
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                <div className="flex items-start gap-2 min-w-0">
                  <MaterialIcon name="schedule" size={15} className="text-[#1a1a1a]/55 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="font-semibold text-[#1a1a1a]">Date &amp; Time: </span>
                    <span className="tabular-nums">{generationMetadata.generatedAt}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2 min-w-0">
                  <MaterialIcon name="person" size={15} className="text-[#1a1a1a]/55 shrink-0 mt-0.5" />
                  <div className="min-w-0 break-all">
                    <span className="font-semibold text-[#1a1a1a]">Username: </span>
                    <span>{generationMetadata.username}</span>
                  </div>
                </div>
                <div className="sm:col-span-2 flex items-start gap-2 min-w-0">
                  <MaterialIcon name="link" size={15} className="text-[#1a1a1a]/55 shrink-0 mt-0.5" />
                  <div className="min-w-0 break-all">
                    <span className="font-semibold text-[#1a1a1a]">Source Link: </span>
                    {generationMetadata.sourceLink ? (
                      <a
                        href={generationMetadata.sourceLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 hover:text-blue-900 hover:underline font-medium"
                      >
                        {generationMetadata.sourceLink}
                      </a>
                    ) : (
                      <span className="text-[#1a1a1a]/65">No input link</span>
                    )}
                  </div>
                </div>
              </div>
            </footer>
          )}
        </div>

        {/* Right Side Metadata & SEO Column */}
        <aside className="lg:col-span-4 space-y-4 min-w-0">
          {category && (
            <MaterialCard variant="tonal" className="p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#1a1a1a]/10 pb-2.5">
                <span className="text-xs font-sans font-bold text-[#1a1a1a]/75 uppercase tracking-wider flex items-center gap-1.5">
                  <MaterialIcon name="label" size={16} className="text-[#b41e1e] shrink-0" />
                  <span>{UI_STRINGS_MY.CATEGORIZATION_LABEL}</span>
                </span>
                <span className="text-xs font-sans font-bold text-blue-800">{category}</span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#1a1a1a]/70 font-sans tabular-nums">
                <span>
                  စာလုံးအရေအတွက် -{' '}
                  <strong className="text-[#1a1a1a]">
                    {mainScriptContent.length.toLocaleString()}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-[#1a1a1a]/25">
                  ·
                </span>
                <span>{isEnglishOutput ? 'Mizzima English' : 'Mizzima Unicode'}</span>
              </div>
            </MaterialCard>
          )}

          {singleSeoData && (
            <MaterialCard variant="tonal" className="p-4 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#1a1a1a]/10 pb-2.5">
                <MaterialIcon name="trending_up" size={18} className="text-emerald-700 shrink-0" />
                <h3 className="font-serif text-sm font-bold text-[#1a1a1a]">SEO Optimizations</h3>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-sans font-semibold text-[#1a1a1a]/70">
                      {UI_STRINGS_MY.SEO_TITLE_LABEL}
                    </span>
                    <CopyButton
                      textToCopy={singleSeoData.optimizedTitle}
                      label="Copy"
                      toastMessage="SEO Title ကို ကူးယူပြီးပါပြီ။"
                      onNotify={onNotify}
                      variant="inline"
                    />
                  </div>
                  <div className="bg-white border border-[#1a1a1a]/12 p-3 rounded-[8px]">
                    <p className="text-xs sm:text-sm text-[#1a1a1a] font-serif font-medium leading-relaxed">
                      {singleSeoData.optimizedTitle}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-sans font-semibold text-[#1a1a1a]/70">
                      {UI_STRINGS_MY.SEO_META_DESCRIPTION_LABEL}
                    </span>
                    <CopyButton
                      textToCopy={singleSeoData.metaDescription}
                      label="Copy"
                      toastMessage="Meta Description ကို ကူးယူပြီးပါပြီ။"
                      onNotify={onNotify}
                      variant="inline"
                    />
                  </div>
                  <div className="bg-white border border-[#1a1a1a]/12 p-3 rounded-[8px]">
                    <p className="text-xs sm:text-sm text-[#1a1a1a]/80 font-sans leading-relaxed">
                      &quot;{singleSeoData.metaDescription}&quot;
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-sans font-semibold text-[#1a1a1a]/70">
                      {UI_STRINGS_MY.SEO_HASHTAGS_LABEL}
                    </span>
                    <CopyButton
                      textToCopy={formattedHashtags}
                      label="Copy All"
                      toastMessage="Hashtags များကို ကူးယူပြီးပါပြီ။"
                      onNotify={onNotify}
                      variant="inline"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-sans">
                    {singleSeoData.hashtags.slice(0, 3).map((tag, i) => {
                      const tagText = `#${tag.replace(/^#/, '')}`;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(tagText);
                              onNotify?.(`${tagText} ကို Clipboard သို့ ကူးယူပြီးပါပြီ။`, 'success');
                            } catch {
                              onNotify?.('ကူးယူ၍မရပါ။', 'error');
                            }
                          }}
                          title="Copy tag"
                          className="text-blue-700 hover:text-blue-900 hover:underline font-medium cursor-pointer"
                        >
                          {tagText}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </MaterialCard>
          )}

          {sources && sources.length > 0 && (
            <MaterialCard variant="tonal" className="p-4 space-y-3">
              <div className="flex items-center gap-2 border-b border-[#1a1a1a]/10 pb-2.5">
                <MaterialIcon name="bookmark" size={18} className="text-blue-700 shrink-0" />
                <h3 className="font-serif text-sm font-bold text-[#1a1a1a]">
                  {UI_STRINGS_MY.SOURCES_HEADING}
                </h3>
              </div>

              <ul className="space-y-2.5 font-sans text-xs">
                {sources.map((source, index) =>
                  source.web && source.web.uri ? (
                    <li key={index} className="flex items-start gap-2">
                      <MaterialIcon name="link" size={14} className="text-[#1a1a1a]/45 mt-0.5 shrink-0" />
                      <a
                        href={source.web.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 hover:text-blue-900 hover:underline break-all font-medium transition-colors"
                        title={source.web.title || source.web.uri}
                      >
                        {source.web.title || source.web.uri}
                      </a>
                    </li>
                  ) : null
                )}
              </ul>
            </MaterialCard>
          )}
        </aside>
      </div>
    </div>
  );
};

export default ScriptDisplay;
