import React, { useState } from 'react';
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
import { IosWaveIndicator } from './IosSpinner';
import MaterialIcon from './MaterialIcon';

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
  onNotify,
}) => {
  const [activeLayout, setActiveLayout] = useState<'newspaper' | 'bento'>('newspaper');
  const isEnglishOutput = outputLanguage === OutputLanguageMode.ENGLISH;

  if (!script) {
    return (
      <div className="p-8 bg-stone-50 rounded-2xl border border-stone-200 text-center text-stone-500 font-sans text-sm">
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#1a1a1a]/12 pb-4 gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1a1a1a] flex items-center gap-2.5">
            <MaterialIcon name="auto_awesome" size={20} className="text-[#b41e1e] shrink-0" />
            <span>
              {isEnglishOutput
                ? UI_STRINGS_MY.GENERATED_ENGLISH_HEADING
                : UI_STRINGS_MY.GENERATED_SCRIPT_HEADING}
            </span>
            <IosWaveIndicator className="text-[#b41e1e]/80 hidden sm:inline-flex" />
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#1a1a1a]/65 font-sans mt-1">
            <span>
              {isEnglishOutput
                ? 'Mizzima English Desk နှင့် AP စံနှုန်းဖြင့် ပြန်ဆိုရေးသားထားသော အင်္ဂလိပ်သတင်းစာမူ'
                : 'မဇ္ဈိမစံနှုန်းနှင့်အညီ ပြင်ဆင်ထားသော သတင်းစာမူ'}
            </span>
            {modelInfo?.modelLabel && (
              <>
                <span aria-hidden="true" className="text-stone-300">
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
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span className="font-medium text-[#1a1a1a]">
                  Ref: {translationEngineInfo.engineLabel}
                </span>
              </>
            )}
            {wasServedFromCache && (
              <>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span className="text-emerald-700 font-semibold">Cached Result</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-[#f7f5f0] border border-[#1a1a1a]/12 rounded-[4px] p-1">
            <button
              type="button"
              onClick={() => setActiveLayout('newspaper')}
              aria-pressed={activeLayout === 'newspaper'}
              className={`md2-btn min-h-[34px] px-3 py-1 rounded-[4px] text-xs font-sans font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeLayout === 'newspaper'
                  ? 'bg-[#1a1a1a] text-white shadow-xs'
                  : 'text-[#1a1a1a]/75 hover:text-[#1a1a1a]'
              }`}
            >
              <MaterialIcon name="article" size={16} />
              <span>Newspaper</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveLayout('bento')}
              aria-pressed={activeLayout === 'bento'}
              className={`md2-btn min-h-[34px] px-3 py-1 rounded-[4px] text-xs font-sans font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeLayout === 'bento'
                  ? 'bg-[#1a1a1a] text-white shadow-xs'
                  : 'text-[#1a1a1a]/75 hover:text-[#1a1a1a]'
              }`}
            >
              <MaterialIcon name="grid_view" size={16} />
              <span>Bento Grid</span>
            </button>
          </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5 min-w-0">
          {activeLayout === 'newspaper' ? (
            <article className="bg-[#fdfcfb] text-[#1a1a1a] border border-[#1a1a1a]/15 rounded-[4px] p-5 sm:p-8 select-text">
              <div className="border-b-2 border-[#1a1a1a] pb-3 mb-6 text-center space-y-1">
                <p className="text-[11px] tracking-[0.16em] font-mono text-[#b41e1e] uppercase">
                  {isEnglishOutput
                    ? 'Mizzima English Desk · Editorial Copy'
                    : 'Mizzima Newsroom Dispatch · Editorial Copy'}
                </p>
                <div className="text-xl sm:text-2xl font-bold text-stone-950 font-serif">
                  {isEnglishOutput ? 'English News Article' : 'မြန်မာသတင်းစာမူ အချော'}
                </div>
                <div className="flex justify-between items-center text-xs text-stone-600 font-sans border-t border-stone-200 pt-2 mt-2">
                  <span>{isEnglishOutput ? 'Mizzima English / AP Style' : 'Mizzima House Style'}</span>
                  <span className="tabular-nums">
                    {mainScriptContent.length.toLocaleString()} chars
                  </span>
                </div>
              </div>

              {singleSeoData?.optimizedTitle && (
                <div className="mb-5 pb-4 border-b border-stone-200 flex items-start justify-between gap-3">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-950 leading-snug">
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
                        className="p-4 bg-amber-50 border border-amber-300 rounded-[4px] flex items-start gap-2.5 text-amber-950"
                      >
                        <MaterialIcon name="warning" size={16} className="text-amber-700 shrink-0 mt-0.5" />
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
                        className="pt-3 border-t border-stone-200 flex items-center justify-between gap-3"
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
                        } text-[16px] sm:text-[17px] font-medium text-stone-950 pb-4 border-b border-stone-200`}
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
                      } text-[15px] sm:text-[16px] text-stone-800`}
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
                    className={`border rounded-2xl overflow-hidden ${
                      sensitive
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-stone-50/70 border-stone-200'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between gap-3 px-5 py-3 border-b ${
                        sensitive ? 'border-amber-200 bg-amber-100/50' : 'border-stone-200 bg-white'
                      }`}
                    >
                      <h4 className="font-serif text-sm font-bold text-stone-900">{header}</h4>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-xs font-mono font-semibold text-stone-500 tabular-nums">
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
                    <div className="p-5 sm:p-6">
                      <p className="myanmar-prose text-[15px] sm:text-[16px] text-stone-900 whitespace-pre-wrap max-w-prose">
                        {cleaned}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {additionalInfo && (
            <div className="p-4 bg-stone-50 border border-stone-200 rounded-[4px] text-xs sm:text-sm text-stone-700 font-sans whitespace-pre-wrap flex items-start gap-3">
              <MaterialIcon name="info" size={16} className="text-stone-500 shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1">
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
              className="p-4 bg-[#f7f5f0] border border-[#1a1a1a]/12 rounded-[4px] text-xs font-sans text-[#1a1a1a]/80 space-y-2"
            >
              <div className="flex items-center justify-between border-b border-[#1a1a1a]/10 pb-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#b41e1e] font-semibold">
                  Export &amp; Attribution Metadata
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                <div className="flex items-start gap-2 min-w-0">
                  <MaterialIcon name="schedule" size={14} className="text-[#1a1a1a]/55 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="font-semibold text-[#1a1a1a]">Date &amp; Time: </span>
                    <span className="tabular-nums">{generationMetadata.generatedAt}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2 min-w-0">
                  <MaterialIcon name="person" size={14} className="text-[#1a1a1a]/55 shrink-0 mt-0.5" />
                  <div className="min-w-0 break-all">
                    <span className="font-semibold text-[#1a1a1a]">Username: </span>
                    <span>{generationMetadata.username}</span>
                  </div>
                </div>
                <div className="sm:col-span-2 flex items-start gap-2 min-w-0">
                  <MaterialIcon name="link" size={14} className="text-[#1a1a1a]/55 shrink-0 mt-0.5" />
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

        <aside className="lg:col-span-4 space-y-5 min-w-0">
          {category && (
            <div className="p-4 bg-stone-50 border border-stone-200 rounded-[4px] space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
                <span className="text-xs font-sans font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                  <MaterialIcon name="label" size={16} className="text-blue-700 shrink-0" />
                  <span>{UI_STRINGS_MY.CATEGORIZATION_LABEL}</span>
                </span>
                <span className="text-xs font-sans font-bold text-blue-800">{category}</span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600 font-sans tabular-nums">
                <span>
                  စာလုံးအရေအတွက် -{' '}
                  <strong className="text-stone-900">
                    {mainScriptContent.length.toLocaleString()}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span>{isEnglishOutput ? 'Mizzima English' : 'Mizzima Unicode'}</span>
              </div>
            </div>
          )}

          {singleSeoData && (
            <div className="p-4 bg-stone-50 border border-stone-200 rounded-[4px] space-y-4">
              <div className="flex items-center gap-2 border-b border-stone-200 pb-2.5">
                <MaterialIcon name="trending_up" size={18} className="text-emerald-700 shrink-0" />
                <h3 className="font-serif text-sm font-bold text-stone-900">SEO Optimizations</h3>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-sans font-semibold text-stone-600">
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
                  <div className="bg-white border border-stone-200 p-3 rounded-[4px]">
                    <p className="text-xs sm:text-sm text-stone-900 font-serif font-medium leading-relaxed">
                      {singleSeoData.optimizedTitle}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-sans font-semibold text-stone-600">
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
                  <div className="bg-white border border-stone-200 p-3 rounded-[4px]">
                    <p className="text-xs sm:text-sm text-stone-700 font-sans leading-relaxed">
                      "{singleSeoData.metaDescription}"
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-sans font-semibold text-stone-600">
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
            </div>
          )}

          {sources && sources.length > 0 && (
            <div className="p-4 bg-stone-50 border border-stone-200 rounded-[4px] space-y-3">
              <div className="flex items-center gap-2 border-b border-stone-200 pb-2.5">
                <MaterialIcon name="bookmark" size={18} className="text-blue-700 shrink-0" />
                <h3 className="font-serif text-sm font-bold text-stone-900">
                  {UI_STRINGS_MY.SOURCES_HEADING}
                </h3>
              </div>

              <ul className="space-y-2.5 font-sans text-xs">
                {sources.map((source, index) =>
                  source.web && source.web.uri ? (
                    <li key={index} className="flex items-start gap-2">
                      <MaterialIcon name="link" size={14} className="text-stone-400 mt-0.5 shrink-0" />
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
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default ScriptDisplay;
