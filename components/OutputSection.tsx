import React, { useState } from 'react';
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
import MaterialIcon from './MaterialIcon';
import { MaterialButton, MaterialCard } from './MaterialUI';
import { MaterialBroadcastIndicator } from './MaterialProgress';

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
  isScriptEdited?: boolean;
  canUndoEdit?: boolean;
  canRedoEdit?: boolean;
  onUpdateScript?: (nextScript: string) => void;
  onUndoEdit?: () => void;
  onRedoEdit?: () => void;
  onResetScript?: () => void;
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
  isScriptEdited,
  canUndoEdit,
  canRedoEdit,
  onUpdateScript,
  onUndoEdit,
  onRedoEdit,
  onResetScript,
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
    <section aria-label="Generated Output" className="m3-pane-container w-full space-y-5">
      {isLoading && <LoadingSpinner mode="generate" />}

      {!isLoading && (
        <>
          {intermediateTranslation && (
            <MaterialCard className="p-5 sm:p-6 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1a1a1a]/12">
                <div className="space-y-0.5 min-w-0">
                  <h2 className="font-serif text-xl font-bold text-[#1a1a1a]">
                    {isEnglishOutput
                      ? UI_STRINGS_MY.INTERMEDIATE_ENGLISH_TRANSLATION_HEADING
                      : UI_STRINGS_MY.INTERMEDIATE_TRANSLATION_HEADING}
                  </h2>
                  {translationEngineInfo?.engineLabel && (
                    <p className="text-xs text-[#1a1a1a]/65 font-sans">
                      Engine:{' '}
                      <span className="font-semibold text-[#1a1a1a]">
                        {translationEngineInfo.engineLabel}
                      </span>
                      {translationEngineInfo.switched && (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-[#1a1a1a]/25">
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
                  label="Copy Translation"
                  copiedLabel="Copied"
                  toastMessage={
                    isEnglishOutput
                      ? 'English reference translation copied to clipboard.'
                      : 'Type-1 literal translation copied to clipboard.'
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
            </MaterialCard>
          )}

          {/* Main Script / News Post Body Display + Inline Editor */}
          <MaterialCard className="p-5 sm:p-7">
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
                isScriptEdited={isScriptEdited}
                canUndoEdit={canUndoEdit}
                canRedoEdit={canRedoEdit}
                onUpdateScript={onUpdateScript}
                onUndoEdit={onUndoEdit}
                onRedoEdit={onRedoEdit}
                onResetScript={onResetScript}
                onNotify={onNotify}
              />
            ) : (
              <div className="py-12 px-4 text-center space-y-3 max-w-md mx-auto">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[#f4f1ea] border border-[#1a1a1a]/10 flex items-center justify-center text-[#b41e1e]">
                  <MaterialIcon name="edit_square" size={24} />
                </div>
                <p className="text-[#1a1a1a]/75 font-sans text-sm leading-relaxed">
                  {UI_STRINGS_MY.NO_SCRIPT_YET}
                </p>
                <p className="text-xs text-[#1a1a1a]/50 font-sans">
                  Once generated, switch to Edit Mode anytime to refine copy with Undo &amp; Reset.
                </p>
              </div>
            )}
          </MaterialCard>

          {/* SEO News Title Generator Output */}
          {(titlesResult || isGeneratingTitles) && (
            <MaterialCard className="p-5 sm:p-7 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1a1a1a]/12 pb-4">
                <div className="space-y-0.5">
                  <h2 className="font-serif text-xl font-bold text-[#1a1a1a] flex items-center gap-2">
                    <MaterialIcon name="title" size={20} className="text-[#b41e1e] shrink-0" />
                    <span>SEO News Title Generator (Mizzima Headlines)</span>
                  </h2>
                  {titlesResult?.primaryKeyword && (
                    <p className="text-xs text-[#1a1a1a]/70 font-sans">
                      Primary SEO Keyword:{' '}
                      <strong className="text-[#1a1a1a]">{titlesResult.primaryKeyword}</strong>
                      {titlesResult.hashtags?.length > 0 && (
                        <>
                          <span aria-hidden="true" className="mx-2 text-[#1a1a1a]/25">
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
                    label="Copy All Titles"
                    copiedLabel="Copied"
                    toastMessage="All 5 SEO titles copied to clipboard."
                    onNotify={onNotify}
                    variant="primary"
                    className="self-start sm:self-auto"
                  />
                )}
              </div>

              {isGeneratingTitles ? (
                <LoadingSpinner mode="titles" />
              ) : (
                <div className="divide-y divide-[#1a1a1a]/10 border border-[#1a1a1a]/12 rounded-[12px] overflow-hidden">
                  {titlesResult?.titles.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-white hover:bg-[#f9f7f3] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#1a1a1a]/60 font-sans">
                          <span className="font-mono font-semibold tabular-nums text-[#1a1a1a]">
                            0{idx + 1}.
                          </span>
                          <span className="font-semibold text-blue-800">{item.angle}</span>
                          <span aria-hidden="true" className="text-[#1a1a1a]/25">
                            ·
                          </span>
                          <span>{item.seoFocus}</span>
                        </div>
                        <p className="font-serif text-sm sm:text-base font-bold text-[#1a1a1a] leading-snug">
                          {item.title}
                        </p>
                      </div>

                      <CopyButton
                        textToCopy={item.title}
                        label="Copy"
                        copiedLabel="Copied"
                        toastMessage={`ခေါင်းစဉ် (0${idx + 1}) ကို Clipboard သို့ ကူးယူပြီးပါပြီ။`}
                        onNotify={onNotify}
                        variant="subtle"
                        className="self-start sm:self-center"
                      />
                    </div>
                  ))}
                </div>
              )}
            </MaterialCard>
          )}

          {/* SEO News Bulletins Generator Output */}
          {(bulletinsResult || isGeneratingBulletins) && (
            <MaterialCard className="p-5 sm:p-7 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1a1a1a]/12 pb-4">
                <div className="space-y-0.5">
                  <h2 className="font-serif text-xl font-bold text-[#1a1a1a] flex items-center gap-2">
                    <MaterialIcon name="checklist" size={20} className="text-[#b41e1e] shrink-0" />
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
                    label="Copy All Bulletins"
                    copiedLabel="Copied"
                    toastMessage="All SEO bulletins copied to clipboard."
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
                      <div className="p-3.5 bg-[#f9f7f3] border border-[#1a1a1a]/12 rounded-[12px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="mt-0.5">
                            <MaterialBroadcastIndicator active />
                          </span>
                          <div className="space-y-0.5 text-xs sm:text-sm font-sans min-w-0">
                            <span className="font-bold text-[#1a1a1a]">Broadcast Ticker: </span>
                            <span className="text-[#1a1a1a]/85">{bulletinsResult.tickerLine}</span>
                          </div>
                        </div>
                        <CopyButton
                          textToCopy={bulletinsResult.tickerLine}
                          label="Copy Ticker"
                          copiedLabel="Copied"
                          toastMessage="Broadcast ticker copied to clipboard."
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
                          className="p-4 bg-[#f9f7f3] border border-[#1a1a1a]/12 rounded-[12px] space-y-2 flex flex-col justify-between"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-sans font-bold text-blue-800">
                                0{idx + 1}. {item.label}
                              </p>
                              <CopyButton
                                textToCopy={`${item.headline}\n${item.summary}`}
                                label="Copy"
                                copiedLabel="Copied"
                                toastMessage={`Bulletin (0${idx + 1}) ကို Clipboard သို့ ကူးယူပြီးပါပြီ။`}
                                onNotify={onNotify}
                                variant="inline"
                              />
                            </div>
                            <h3 className="font-serif text-sm font-bold text-[#1a1a1a] leading-snug">
                              {item.headline}
                            </h3>
                            <p className="myanmar-prose text-xs sm:text-sm text-[#1a1a1a]/80 leading-relaxed">
                              {item.summary}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              )}
            </MaterialCard>
          )}

          {/* Post-Generation Actions */}
          {generatedScript && (
            <>
              <div className="m3-post-actions-grid">
                <MaterialButton
                  variant="outlined"
                  size="lg"
                  icon="download"
                  onClick={() =>
                    onDownloadFile(
                      generatedScript,
                      isEnglishOutput ? 'english_news_script' : 'myanmar_news_script',
                      'txt'
                    )
                  }
                >
                  <span>Download (.txt)</span>
                </MaterialButton>

                <MaterialButton
                  variant="outlined"
                  size="lg"
                  icon="title"
                  iconClassName="text-[#b41e1e]"
                  loading={isGeneratingTitles}
                  loadingLabel="Generating titles"
                  disabled={isLoading}
                  onClick={onGenerateTitlesFromScript}
                >
                  <span>{isGeneratingTitles ? 'Generating...' : 'Generate Titles'}</span>
                </MaterialButton>

                <MaterialButton
                  variant="outlined"
                  size="lg"
                  icon="checklist"
                  iconClassName="text-emerald-700"
                  loading={isGeneratingBulletins}
                  loadingLabel="Generating bulletins"
                  disabled={isLoading}
                  onClick={onGenerateBulletinsFromScript}
                >
                  <span>{isGeneratingBulletins ? 'Generating...' : 'Generate Bulletins'}</span>
                </MaterialButton>

                <MaterialButton
                  variant="filled"
                  size="lg"
                  icon="spellcheck"
                  loading={isProofreading}
                  loadingLabel="Proofreading"
                  disabled={isLoading}
                  onClick={onProofreadScript}
                >
                  <span>
                    {isProofreading
                      ? 'Proofreading...'
                      : isEnglishOutput
                        ? UI_STRINGS_MY.ENGLISH_COPYEDIT_BUTTON_TEXT
                        : UI_STRINGS_MY.PROOFREAD_BUTTON_TEXT}
                  </span>
                </MaterialButton>
              </div>

              <div className="flex flex-col items-end gap-2">
                <MaterialButton
                  variant="text"
                  size="sm"
                  icon="lightbulb"
                  iconClassName="text-amber-600"
                  aria-expanded={showTips}
                  onClick={() => setShowTips((prev) => !prev)}
                >
                  <span>Tips</span>
                  <MaterialIcon name={showTips ? 'expand_less' : 'expand_more'} size={16} />
                </MaterialButton>

                {showTips && (
                  <div className="w-full p-3 bg-[#f9f7f3] border border-[#1a1a1a]/12 rounded-[12px] flex flex-wrap items-center justify-end gap-3 m3-surface-enter">
                    <MaterialButton
                      variant="outlined"
                      size="sm"
                      icon="spellcheck"
                      iconClassName="text-blue-600"
                      onClick={onOpenProofreadTips}
                    >
                      <span>Proofreading Guide</span>
                    </MaterialButton>
                    <MaterialButton
                      variant="outlined"
                      size="sm"
                      icon="trending_up"
                      iconClassName="text-blue-600"
                      onClick={onOpenSeoTips}
                    >
                      <span>SEO Guide</span>
                    </MaterialButton>
                  </div>
                )}
              </div>

              <MaterialCard className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 className="font-serif text-lg font-bold text-[#1a1a1a] flex items-center gap-2">
                    <MaterialIcon name="sell" size={18} className="text-blue-700 shrink-0" />
                    <span>သတင်း၏ အဓိက Keyword များ</span>
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <MaterialButton
                    variant="tonal"
                    size="md"
                    icon="tag"
                    loading={isExtractingKeywords}
                    loadingLabel="Extracting keywords"
                    disabled={isLoading || isProofreading}
                    onClick={onExtractKeywords}
                  >
                    <span>{isExtractingKeywords ? 'Extracting...' : 'Extract Keywords'}</span>
                  </MaterialButton>

                  {extractedKeywords && extractedKeywords.length > 0 && !isExtractingKeywords && (
                    <CopyButton
                      textToCopy={formattedKeywords}
                      label="Copy Keywords"
                      copiedLabel="Copied"
                      toastMessage="Keywords copied to clipboard."
                      onNotify={onNotify}
                      variant="inline"
                    />
                  )}
                </div>

                {isExtractingKeywords && <LoadingSpinner mode="keywords" />}

                {extractedKeywords && !isExtractingKeywords && (
                  <div>
                    {extractedKeywords.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#1a1a1a]/80 font-sans">
                        {extractedKeywords.map((keyword, index) => (
                          <React.Fragment key={index}>
                            <span className="font-medium text-blue-800">#{keyword}</span>
                            {index < extractedKeywords.length - 1 && (
                              <span aria-hidden="true" className="text-[#1a1a1a]/25">
                                ·
                              </span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#1a1a1a]/55 font-sans">
                        Keyword စကားလုံး ရှာမတွေ့ပါ။
                      </p>
                    )}
                  </div>
                )}
              </MaterialCard>
            </>
          )}

          {isProofreading && <LoadingSpinner mode="proofread" />}

          {!isProofreading && proofreadScriptContent && generatedScript && (
            <MaterialCard className="p-5 sm:p-7 space-y-6 m3-surface-enter">
              <ProofreadDiffView
                originalScript={generatedScript}
                proofreadScript={proofreadScriptContent}
              />
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <CopyButton
                  textToCopy={proofreadScriptContent}
                  label="ပြင်ဆင်ပြီးစာသား ကူးယူရန်"
                  copiedLabel="Copied"
                  toastMessage="ပြင်ဆင်ပြီးစာသားကို Clipboard သို့ ကူးယူပြီးပါပြီ။"
                  onNotify={onNotify}
                  variant="subtle"
                  className="min-h-[46px] px-6 py-3 text-sm"
                />
                <MaterialButton
                  variant="primary"
                  size="lg"
                  icon="download"
                  className="bg-emerald-700 hover:bg-emerald-800"
                  onClick={() =>
                    onDownloadFile(
                      proofreadScriptContent,
                      isEnglishOutput
                        ? 'copyedited_english_news_script'
                        : 'proofread_myanmar_news_script',
                      'txt'
                    )
                  }
                >
                  <span>ပြင်ဆင်ပြီးစာသား သိမ်းဆည်းရန်</span>
                </MaterialButton>
              </div>
            </MaterialCard>
          )}
        </>
      )}
    </section>
  );
};

export default OutputSection;
