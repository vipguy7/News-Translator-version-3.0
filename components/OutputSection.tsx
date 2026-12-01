import React, { useState } from 'react';
import {
  Download,
  CheckCheck,
  Tags,
  Lightbulb,
  Heading,
  ListChecks,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  GenerationMetadata,
  GroundingChunk,
  ModelFailoverInfo,
  NewsBulletinsGeneratorResult,
  NewsTitleGeneratorResult,
  OutputLanguageMode,
  SEOData,
  TranslationFailoverInfo,
} from '../types';
import { UI_STRINGS_MY } from '../constants';
import ScriptDisplay from './ScriptDisplay';
import LoadingSpinner from './LoadingSpinner';
import ProofreadDiffView from './ProofreadDiffView';
import CopyButton from './CopyButton';
import { IosSpinner, IosBroadcastIndicator } from './IosSpinner';

interface OutputSectionProps {
  outputLanguage?: OutputLanguageMode;
  isLoading: boolean;
  isGeneratingTitles: boolean;
  isGeneratingBulletins: boolean;
  isProofreading: boolean;
  isExtractingKeywords: boolean;
  generatedScript: string | null;
  intermediateTranslation: string | null;
  groundingSources: GroundingChunk[] | null;
  seoData: SEOData | null;
  titlesResult: NewsTitleGeneratorResult | null;
  bulletinsResult: NewsBulletinsGeneratorResult | null;
  category: string | null;
  wasServedFromCache: boolean;
  modelInfo?: ModelFailoverInfo | null;
  translationEngineInfo?: TranslationFailoverInfo | null;
  generationMetadata?: GenerationMetadata | null;
  proofreadScriptContent: string | null;
  extractedKeywords: string[] | null;
  onDownloadFile: (content: string | null, baseFileName: string, ext: 'txt') => void;
  onProofreadScript: () => void;
  onExtractKeywords: () => void;
  onGenerateTitlesFromScript: () => void;
  onGenerateBulletinsFromScript: () => void;
  onOpenProofreadTips: () => void;
  onOpenSeoTips: () => void;
  onNotify?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const OutputSection: React.FC<OutputSectionProps> = ({
  outputLanguage = OutputLanguageMode.BURMESE,
  isLoading,
  isGeneratingTitles,
  isGeneratingBulletins,
  isProofreading,
  isExtractingKeywords,
  generatedScript,
  intermediateTranslation,
  groundingSources,
  seoData,
  titlesResult,
  bulletinsResult,
  category,
  wasServedFromCache,
  modelInfo,
  translationEngineInfo,
  generationMetadata,
  proofreadScriptContent,
  extractedKeywords,
  onDownloadFile,
  onProofreadScript,
  onExtractKeywords,
  onGenerateTitlesFromScript,
  onGenerateBulletinsFromScript,
  onOpenProofreadTips,
  onOpenSeoTips,
  onNotify,
}) => {
  const [showTips, setShowTips] = useState(false);
  const isEnglishOutput = outputLanguage === OutputLanguageMode.ENGLISH;

  const buildAllTitlesText = (): string => {
    if (!titlesResult) return '';
    const tags = titlesResult.hashtags
      .slice(0, 3)
      .map((t) => `#${t.replace(/^#/, '')}`)
      .join(' ');
    return [
      ...titlesResult.titles.map((t, i) => `${i + 1}. [${t.angle}] ${t.title}`),
      '',
      `Primary Keyword: ${titlesResult.primaryKeyword}`,
      tags,
    ].join('\n');
  };

  const buildAllBulletinsText = (): string => {
    if (!bulletinsResult) return '';
    const tags = bulletinsResult.hashtags
      .slice(0, 3)
      .map((t) => `#${t.replace(/^#/, '')}`)
      .join(' ');
    return [
      `LIVE TICKER: ${bulletinsResult.tickerLine}`,
      '',
      ...bulletinsResult.bulletins.map(
        (b, i) => `${i + 1}. ${b.label} — ${b.headline}\n${b.summary}`
      ),
      '',
      tags,
    ].join('\n');
  };

  const formattedKeywords = extractedKeywords
    ? extractedKeywords.map((k) => `#${k.replace(/^#/, '')}`).join(' ')
    : '';

  return (
    <section aria-label="Generated Output" className="w-full space-y-6">
      {isLoading && <LoadingSpinner mode="generate" />}

      {!isLoading && (
        <>
          {intermediateTranslation && (
            <div className="p-5 sm:p-6 bg-white border border-[#1a1a1a]/12 rounded-[4px] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1a1a1a]/12">
                <div className="space-y-0.5 min-w-0">
                  <h2 className="font-serif text-xl font-bold text-[#1a1a1a]">
                    {isEnglishOutput
                      ? UI_STRINGS_MY.INTERMEDIATE_ENGLISH_TRANSLATION_HEADING
                      : UI_STRINGS_MY.INTERMEDIATE_TRANSLATION_HEADING}
                  </h2>
                  {translationEngineInfo?.engineLabel && (
                    <p className="text-xs text-[#1a1a1a]/65 font-sans">
                      Engine: <span className="font-semibold text-[#1a1a1a]">{translationEngineInfo.engineLabel}</span>
                      {translationEngineInfo.switched && (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-stone-300">
                            ·
                          </span>
                          <span className="text-amber-700 font-medium">Auto-Failover</span>
                        </>
                      )}
                    </p>
                  )}
                </div>
                <CopyButton
                  textToCopy={intermediateTranslation}
                  label="ဘာသာပြန် ကူးယူရန်"
                  copiedLabel="ဘာသာပြန် ကူးယူပြီး"
                  toastMessage={
                    isEnglishOutput
                      ? 'မြန်မာမှ အင်္ဂလိပ် တိုက်ရိုက်ဘာသာပြန် အကိုးအကားကို Clipboard သို့ ကူးယူပြီးပါပြီ။'
                      : 'Type-1 တိုက်ရိုက်ဘာသာပြန်စာသားကို Clipboard သို့ ကူးယူပြီးပါပြီ။'
                  }
                  onNotify={onNotify}
                  variant="subtle"
                />
              </div>
              <div
                className={`${
                  isEnglishOutput ? 'font-sans leading-relaxed' : 'myanmar-prose'
                } text-[15px] text-[#1a1a1a]/90 whitespace-pre-wrap max-w-prose`}
              >
                {intermediateTranslation}
              </div>
            </div>
          )}

          {/* Main Script / News Post Body Display */}
          <div className="bg-white rounded-[4px] border border-[#1a1a1a]/12 p-5 sm:p-8">
            {generatedScript ? (
              <ScriptDisplay
                outputLanguage={outputLanguage}
                script={generatedScript}
                sources={groundingSources || undefined}
                seoData={seoData}
                category={category}
                wasServedFromCache={wasServedFromCache}
                modelInfo={modelInfo}
                translationEngineInfo={translationEngineInfo}
                generationMetadata={generationMetadata}
                onNotify={onNotify}
              />
            ) : (
              <div className="py-12 text-center text-[#1a1a1a]/55 font-sans text-sm leading-relaxed max-w-md mx-auto">
                {UI_STRINGS_MY.NO_SCRIPT_YET}
              </div>
            )}
          </div>

          {/* SEO News Title Generator Output */}
          {(titlesResult || isGeneratingTitles) && (
            <div className="bg-white border border-[#1a1a1a]/12 rounded-[4px] p-5 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1a1a1a]/12 pb-4">
                <div className="space-y-0.5">
                  <h2 className="font-serif text-xl font-bold text-[#1a1a1a] flex items-center gap-2">
                    <Heading className="w-5 h-5 text-[#b41e1e] shrink-0" />
                    <span>SEO News Title Generator (Mizzima Headlines)</span>
                  </h2>
                  {titlesResult?.primaryKeyword && (
                    <p className="text-xs text-stone-600 font-sans">
                      Primary SEO Keyword:{' '}
                      <strong className="text-stone-900">{titlesResult.primaryKeyword}</strong>
                      {titlesResult.hashtags?.length > 0 && (
                        <>
                          <span aria-hidden="true" className="mx-2 text-stone-300">
                            ·
                          </span>
                          <span className="text-blue-700 font-medium">
                            {titlesResult.hashtags
                              .slice(0, 3)
                              .map((t) => `#${t.replace(/^#/, '')}`)
                              .join(' ')}
                          </span>
                        </>
                      )}
                    </p>
                  )}
                </div>

                {titlesResult && !isGeneratingTitles && (
                  <CopyButton
                    textToCopy={buildAllTitlesText()}
                    label="ခေါင်းစဉ်အားလုံး ကူးယူရန်"
                    copiedLabel="ခေါင်းစဉ်အားလုံး ကူးယူပြီး"
                    toastMessage="SEO ခေါင်းစဉ် ၅ မျိုးလုံးကို Clipboard သို့ ကူးယူပြီးပါပြီ။"
                    onNotify={onNotify}
                    variant="primary"
                    className="self-start sm:self-auto"
                  />
                )}
              </div>

              {isGeneratingTitles ? (
                <LoadingSpinner mode="titles" />
              ) : (
                <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl overflow-hidden">
                  {titlesResult?.titles.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-white hover:bg-stone-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-sans">
                          <span className="font-mono font-semibold tabular-nums text-stone-700">
                            0{idx + 1}.
                          </span>
                          <span className="font-semibold text-blue-800">{item.angle}</span>
                          <span aria-hidden="true" className="text-stone-300">
                            ·
                          </span>
                          <span>{item.seoFocus}</span>
                        </div>
                        <p className="font-serif text-sm sm:text-base font-bold text-stone-950 leading-snug">
                          {item.title}
                        </p>
                      </div>

                      <CopyButton
                        textToCopy={item.title}
                        label="Copy"
                        copiedLabel="ကူးယူပြီး"
                        toastMessage={`ခေါင်းစဉ် (0${idx + 1}) ကို Clipboard သို့ ကူးယူပြီးပါပြီ။`}
                        onNotify={onNotify}
                        variant="subtle"
                        className="self-start sm:self-center"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SEO News Bulletins Generator Output */}
          {(bulletinsResult || isGeneratingBulletins) && (
            <div className="bg-white border border-[#1a1a1a]/12 rounded-[4px] p-5 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1a1a1a]/12 pb-4">
                <div className="space-y-0.5">
                  <h2 className="font-serif text-xl font-bold text-[#1a1a1a] flex items-center gap-2">
                    <ListChecks className="w-5 h-5 text-[#b41e1e] shrink-0" />
                    <span>SEO News Bulletins Generator</span>
                  </h2>
                  {bulletinsResult?.hashtags && bulletinsResult.hashtags.length > 0 && (
                    <p className="text-xs text-blue-700 font-sans font-medium">
                      {bulletinsResult.hashtags
                        .slice(0, 3)
                        .map((t) => `#${t.replace(/^#/, '')}`)
                        .join(' ')}
                    </p>
                  )}
                </div>

                {bulletinsResult && !isGeneratingBulletins && (
                  <CopyButton
                    textToCopy={buildAllBulletinsText()}
                    label="Bulletins အားလုံး ကူးယူရန်"
                    copiedLabel="Bulletins ကူးယူပြီး"
                    toastMessage="SEO News Bulletins အားလုံးကို Clipboard သို့ ကူးယူပြီးပါပြီ။"
                    onNotify={onNotify}
                    variant="primary"
                    className="self-start sm:self-auto"
                  />
                )}
              </div>

              {isGeneratingBulletins ? (
                <LoadingSpinner mode="bulletins" />
              ) : (
                bulletinsResult && (
                  <div className="space-y-4">
                    {bulletinsResult.tickerLine && (
                      <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="mt-0.5">
                            <IosBroadcastIndicator active />
                          </span>
                          <div className="space-y-0.5 text-xs sm:text-sm font-sans min-w-0">
                            <span className="font-bold text-stone-900">Broadcast Ticker: </span>
                            <span className="text-stone-800">{bulletinsResult.tickerLine}</span>
                          </div>
                        </div>
                        <CopyButton
                          textToCopy={bulletinsResult.tickerLine}
                          label="Ticker Copy"
                          copiedLabel="ကူးယူပြီး"
                          toastMessage="Broadcast Ticker စာသားကို Clipboard သို့ ကူးယူပြီးပါပြီ။"
                          onNotify={onNotify}
                          variant="inline"
                          className="self-start sm:self-center"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {bulletinsResult.bulletins.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-4 bg-stone-50/70 border border-stone-200 rounded-xl space-y-2 flex flex-col justify-between"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-sans font-bold text-blue-800">
                                0{idx + 1}. {item.label}
                              </p>
                              <CopyButton
                                textToCopy={`${item.headline}\n${item.summary}`}
                                label="Copy"
                                copiedLabel="ကူးယူပြီး"
                                toastMessage={`Bulletin (0${idx + 1}) ကို Clipboard သို့ ကူးယူပြီးပါပြီ။`}
                                onNotify={onNotify}
                                variant="inline"
                              />
                            </div>
                            <h3 className="font-serif text-sm font-bold text-stone-950 leading-snug">
                              {item.headline}
                            </h3>
                            <p className="myanmar-prose text-xs sm:text-sm text-stone-700 leading-relaxed">
                              {item.summary}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* Post-Generation Actions */}
          {generatedScript && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onDownloadFile(
                      generatedScript,
                      isEnglishOutput ? 'english_news_script' : 'myanmar_news_script',
                      'txt'
                    )
                  }
                  className="ios-pressable min-h-[48px] bg-white hover:bg-[#f7f5f0] text-[#1a1a1a] font-semibold py-3 px-4 rounded-[2px] border border-[#1a1a1a]/15 transition-colors text-xs sm:text-sm font-sans cursor-pointer flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4 text-[#1a1a1a]/70 shrink-0" />
                  <span>Text ဖိုင် (.txt) သိမ်းရန်</span>
                </button>

                <button
                  type="button"
                  onClick={onGenerateTitlesFromScript}
                  disabled={isGeneratingTitles || isLoading}
                  className="ios-pressable min-h-[48px] bg-white hover:bg-[#f7f5f0] disabled:opacity-50 text-[#1a1a1a] font-semibold py-3 px-4 rounded-[2px] border border-[#1a1a1a]/15 transition-colors text-xs sm:text-sm font-sans cursor-pointer flex items-center justify-center gap-2"
                >
                  {isGeneratingTitles ? (
                    <IosSpinner size={16} className="text-[#b41e1e]" label="Generating titles" />
                  ) : (
                    <Heading className="w-4 h-4 text-[#b41e1e] shrink-0" />
                  )}
                  <span>{isGeneratingTitles ? 'ထုတ်နေသည်...' : 'SEO ခေါင်းစဉ်များ ထုတ်ရန်'}</span>
                </button>

                <button
                  type="button"
                  onClick={onGenerateBulletinsFromScript}
                  disabled={isGeneratingBulletins || isLoading}
                  className="ios-pressable min-h-[48px] bg-white hover:bg-[#f7f5f0] disabled:opacity-50 text-[#1a1a1a] font-semibold py-3 px-4 rounded-[2px] border border-[#1a1a1a]/15 transition-colors text-xs sm:text-sm font-sans cursor-pointer flex items-center justify-center gap-2"
                >
                  {isGeneratingBulletins ? (
                    <IosSpinner size={16} className="text-emerald-700" label="Generating bulletins" />
                  ) : (
                    <ListChecks className="w-4 h-4 text-emerald-700 shrink-0" />
                  )}
                  <span>{isGeneratingBulletins ? 'ထုတ်နေသည်...' : 'SEO Bulletins ထုတ်ရန်'}</span>
                </button>

                <button
                  type="button"
                  onClick={onProofreadScript}
                  disabled={isProofreading || isLoading}
                  className="ios-pressable min-h-[48px] bg-[#1a1a1a] hover:bg-[#b41e1e] disabled:bg-stone-200 disabled:text-stone-400 text-white font-semibold py-3 px-4 rounded-[2px] transition-colors text-xs sm:text-sm font-sans cursor-pointer flex items-center justify-center gap-2"
                >
                  {isProofreading ? (
                    <IosSpinner size={16} className="text-white" label="Proofreading" />
                  ) : (
                    <CheckCheck className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {isProofreading
                      ? 'စစ်ဆေးနေသည်...'
                      : isEnglishOutput
                        ? UI_STRINGS_MY.ENGLISH_COPYEDIT_BUTTON_TEXT
                        : UI_STRINGS_MY.PROOFREAD_BUTTON_TEXT}
                  </span>
                </button>
              </div>

              <div className="flex flex-col items-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTips((prev) => !prev)}
                  aria-expanded={showTips}
                  className="text-xs text-stone-600 hover:text-stone-900 font-sans font-medium cursor-pointer inline-flex items-center gap-1 py-1"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>စနစ်အသုံးပြုပုံ Tips</span>
                  {showTips ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {showTips && (
                  <div className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl flex flex-wrap items-center justify-end gap-3 animate-fade-in">
                    <button
                      type="button"
                      onClick={onOpenProofreadTips}
                      className="text-xs text-blue-700 hover:text-blue-800 hover:underline font-sans font-medium cursor-pointer inline-flex items-center gap-1 py-1"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>AI သတ်ပုံစစ်ဆေးရေးစနစ်အကြောင်း ဖတ်ရန်</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenSeoTips}
                      className="text-xs text-blue-700 hover:text-blue-800 hover:underline font-sans font-semibold cursor-pointer inline-flex items-center gap-1 py-1"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>SEO နှင့် Keyword စနစ် အသုံးပြုပုံ</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                    <Tags className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>သတင်း၏ အဓိက Keyword များ</span>
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onExtractKeywords}
                    disabled={isLoading || isProofreading || isExtractingKeywords}
                    className="ios-pressable w-full sm:w-auto min-h-[42px] bg-stone-100 hover:bg-stone-200 disabled:opacity-50 text-stone-800 text-xs font-semibold py-2 px-5 rounded-xl border border-stone-200 font-sans cursor-pointer transition-colors inline-flex items-center justify-center gap-2"
                  >
                    {isExtractingKeywords && (
                      <IosSpinner size={14} className="text-stone-700" label="Extracting keywords" />
                    )}
                    <span>{isExtractingKeywords ? 'ထုတ်ယူနေပါသည်...' : 'Keyword ထုတ်ယူမည်'}</span>
                  </button>

                  {extractedKeywords && extractedKeywords.length > 0 && !isExtractingKeywords && (
                    <CopyButton
                      textToCopy={formattedKeywords}
                      label="Keywords ကူးယူရန်"
                      copiedLabel="Keywords ကူးယူပြီး"
                      toastMessage="Keywords များကို Clipboard သို့ ကူးယူပြီးပါပြီ။"
                      onNotify={onNotify}
                      variant="inline"
                    />
                  )}
                </div>

                {isExtractingKeywords && <LoadingSpinner mode="keywords" />}

                {extractedKeywords && !isExtractingKeywords && (
                  <div>
                    {extractedKeywords.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-stone-700 font-sans">
                        {extractedKeywords.map((keyword, index) => (
                          <React.Fragment key={index}>
                            <span className="font-medium text-blue-800">#{keyword}</span>
                            {index < extractedKeywords.length - 1 && (
                              <span aria-hidden="true" className="text-stone-300">
                                ·
                              </span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-stone-500 font-sans">
                        Keyword စကားလုံး ရှာမတွေ့ပါ။
                      </p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {isProofreading && <LoadingSpinner mode="proofread" />}

          {!isProofreading && proofreadScriptContent && generatedScript && (
            <div className="bg-white border border-stone-200 p-5 sm:p-8 rounded-2xl shadow-xs space-y-6 animate-fade-in">
              <ProofreadDiffView
                originalScript={generatedScript}
                proofreadScript={proofreadScriptContent}
              />
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <CopyButton
                  textToCopy={proofreadScriptContent}
                  label="ပြင်ဆင်ပြီးစာသား ကူးယူရန်"
                  copiedLabel="ကူးယူပြီး"
                  toastMessage="ပြင်ဆင်ပြီးစာသားကို Clipboard သို့ ကူးယူပြီးပါပြီ။"
                  onNotify={onNotify}
                  variant="subtle"
                  className="min-h-[48px] px-6 py-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    onDownloadFile(
                      proofreadScriptContent,
                      isEnglishOutput
                        ? 'copyedited_english_news_script'
                        : 'proofread_myanmar_news_script',
                      'txt'
                    )
                  }
                  className="ios-pressable min-h-[48px] bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3 px-8 rounded-xl shadow-xs font-sans text-sm cursor-pointer transition-colors inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>ပြင်ဆင်ပြီးစာသား သိမ်းဆည်းရန်</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default OutputSection;
