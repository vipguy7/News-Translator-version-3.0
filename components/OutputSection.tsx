import React from 'react';
import { Download, CheckCheck, Tags, Lightbulb } from 'lucide-react';
import {
  GroundingChunk,
  SEOData,
  ReportStatistic,
  ReportChartData,
} from '../types';
import { UI_STRINGS_MY } from '../constants';
import ScriptDisplay from './ScriptDisplay';
import LoadingSpinner from './LoadingSpinner';
import ProofreadDiffView from './ProofreadDiffView';

interface OutputSectionProps {
  isLoading: boolean;
  isProofreading: boolean;
  isExtractingKeywords: boolean;
  generatedScript: string | null;
  intermediateTranslation: string | null;
  groundingSources: GroundingChunk[] | null;
  seoData: SEOData | null;
  category: string | null;
  wasServedFromCache: boolean;
  reportStatistics: ReportStatistic[] | null;
  reportChartData: ReportChartData[] | null;
  reportChartTitle: string | null;
  reportChartType: string | null;
  proofreadScriptContent: string | null;
  extractedKeywords: string[] | null;
  onDownloadFile: (content: string | null, baseFileName: string, ext: 'txt') => void;
  onProofreadScript: () => void;
  onExtractKeywords: () => void;
  onOpenProofreadTips: () => void;
  onOpenSeoTips: () => void;
}

const OutputSection: React.FC<OutputSectionProps> = ({
  isLoading,
  isProofreading,
  isExtractingKeywords,
  generatedScript,
  intermediateTranslation,
  groundingSources,
  seoData,
  category,
  wasServedFromCache,
  reportStatistics,
  reportChartData,
  reportChartTitle,
  reportChartType,
  proofreadScriptContent,
  extractedKeywords,
  onDownloadFile,
  onProofreadScript,
  onExtractKeywords,
  onOpenProofreadTips,
  onOpenSeoTips,
}) => {
  return (
    <section aria-label="Generated Output" className="w-full space-y-6">
      {isLoading && <LoadingSpinner mode="generate" />}

      {!isLoading && (
        <>
          {intermediateTranslation && (
            <div className="p-5 sm:p-6 bg-white border border-stone-200 rounded-2xl shadow-xs space-y-3">
              <h2 className="font-serif text-lg font-bold text-stone-900 pb-3 border-b border-stone-200">
                {UI_STRINGS_MY.INTERMEDIATE_TRANSLATION_HEADING}
              </h2>
              <div className="myanmar-prose text-[15px] text-stone-800 whitespace-pre-wrap max-w-prose">
                {intermediateTranslation}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8 shadow-xs">
            {generatedScript ? (
              <ScriptDisplay
                script={generatedScript}
                sources={groundingSources || undefined}
                seoData={seoData}
                category={category}
                wasServedFromCache={wasServedFromCache}
                statistics={reportStatistics}
                chartData={reportChartData}
                chartTitle={reportChartTitle}
                chartType={reportChartType}
              />
            ) : (
              <div className="py-16 text-center text-stone-500 font-sans text-sm leading-relaxed max-w-md mx-auto">
                {UI_STRINGS_MY.NO_SCRIPT_YET}
              </div>
            )}
          </div>

          {generatedScript && (
            <>
              {/* Action Controls Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => onDownloadFile(generatedScript, 'myanmar_news_script', 'txt')}
                  className="min-h-[48px] bg-white hover:bg-stone-50 text-stone-800 font-semibold py-3 px-6 rounded-xl border border-stone-300 shadow-xs transition-colors text-sm font-sans cursor-pointer flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4 text-stone-600 shrink-0" />
                  <span>Text ဖိုင် (.txt) အဖြစ်သိမ်းရန်</span>
                </button>

                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={onProofreadScript}
                    disabled={isProofreading || isLoading}
                    className="w-full min-h-[48px] bg-blue-600 hover:bg-blue-700 disabled:bg-stone-200 disabled:text-stone-400 text-white font-semibold py-3 px-6 rounded-xl shadow-xs transition-colors text-sm font-sans cursor-pointer flex items-center justify-center gap-2"
                  >
                    <CheckCheck className="w-4 h-4 shrink-0" />
                    <span>
                      {isProofreading
                        ? 'မဇ္ဈိမစံနှုန်းဖြင့် စစ်ဆေးနေပါသည်...'
                        : 'မဇ္ဈိမစံနှုန်း စာလုံးပေါင်းနှင့် သဒ္ဒါစစ်ဆေးမည်'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenProofreadTips}
                    className="self-end text-xs text-blue-700 hover:text-blue-800 hover:underline font-sans font-medium cursor-pointer inline-flex items-center gap-1 py-1"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>AI သတ်ပုံစစ်ဆေးရေးစနစ်အကြောင်း ဖတ်ရန်</span>
                  </button>
                </div>
              </div>

              {/* Keyword Extraction Panel */}
              <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                    <Tags className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>သတင်း၏ အဓိက Keyword များ</span>
                  </h2>
                  <button
                    type="button"
                    onClick={onOpenSeoTips}
                    className="self-start sm:self-auto text-xs text-blue-700 hover:text-blue-800 hover:underline font-sans font-semibold cursor-pointer inline-flex items-center gap-1 py-1"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>SEO နှင့် Keyword စနစ် အသုံးပြုပုံ</span>
                  </button>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={onExtractKeywords}
                    disabled={isLoading || isProofreading || isExtractingKeywords}
                    className="w-full sm:w-auto min-h-[42px] bg-stone-100 hover:bg-stone-200 disabled:opacity-50 text-stone-800 text-xs font-semibold py-2 px-5 rounded-xl border border-stone-200 font-sans cursor-pointer transition-colors"
                  >
                    {isExtractingKeywords ? 'ထုတ်ယူနေပါသည်...' : 'Keyword ထုတ်ယူမည်'}
                  </button>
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
                      <p className="text-xs text-stone-500 font-sans">Keyword စကားလုံး ရှာမတွေ့ပါ။</p>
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
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => onDownloadFile(proofreadScriptContent, 'proofread_myanmar_news_script', 'txt')}
                  className="min-h-[48px] bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3 px-8 rounded-xl shadow-xs font-sans text-sm cursor-pointer transition-colors inline-flex items-center gap-2"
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
