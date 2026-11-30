import React, { useState, useCallback } from 'react';
import { Paperclip, FileText, X, Loader2, Check, Copy } from 'lucide-react';
import { UI_STRINGS_MY } from '../constants';
import { getHeaders } from '../services/geminiService';

interface ReportInputProps {
  value: string;
  onChange: (value: string) => void;
  isError?: boolean;
  targetLanguage: 'Burmese' | 'English';
  onLanguageChange: (lang: 'Burmese' | 'English') => void;
}

const ReportInput: React.FC<ReportInputProps> = ({
  value,
  onChange,
  isError,
  targetLanguage,
  onLanguageChange,
}) => {
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [useEnhanced, setUseEnhanced] = useState<boolean>(true);

  const [isSummarizing, setIsSummarizing] = useState<boolean>(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const handlePdfUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const MAX_SIZE = 50 * 1024 * 1024;
      if (file.size > MAX_SIZE) {
        setParseError('ဖိုင်အရွယ်အစားသည် 50MB ထက်မကြီးရပါ။ (The PDF file must not exceed 50MB.)');
        setFileName(null);
        return;
      }

      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        setParseError('PDF ဖိုင်အမျိုးအစားသာ တင်ခွင့်ရှိပါသည်။ (Only PDF files are supported here.)');
        setFileName(null);
        return;
      }

      setIsParsing(true);
      setParseError(null);
      setFileName(file.name);

      try {
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const base64String = (reader.result as string).split(',')[1];
            resolve(base64String);
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        const fileData = await base64Promise;
        const response = await fetch('/api/parse-file', {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({
            fileData,
            fileType: 'application/pdf',
            fileName: file.name,
            enhanced: useEnhanced,
          }),
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'ဖိုင်ကိုဖတ်ခြင်း မအောင်မြင်ပါ။');
        }

        const result = await response.json();
        const textContent = result.text;

        if (!textContent || !textContent.trim()) {
          throw new Error('PDF ဖိုင်ထဲတွင် စာသားများ မတွေ့ရပါ။');
        }

        onChange(textContent);
      } catch (err: any) {
        console.error('PDF upload error:', err);
        setParseError(err.message || 'PDF ဖိုင်ဖတ်ရာတွင် အမှားအယွင်းရှိပါသည်။');
        setFileName(null);
      } finally {
        setIsParsing(false);
        if (event.target) {
          event.target.value = '';
        }
      }
    },
    [onChange, useEnhanced]
  );

  const handleSummarize = useCallback(async () => {
    if (!value || !value.trim()) return;

    setIsSummarizing(true);
    setSummaryError(null);
    setSummary(null);

    try {
      const response = await fetch('/api/summarize-report', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          text: value,
          targetLanguage,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'အကျဉ်းချုပ်ဖတ်ယူခြင်း မအောင်မြင်ပါ။');
      }

      const result = await response.json();
      setSummary(result.summary || '');
    } catch (err: any) {
      console.error('Report summarization error:', err);
      setSummaryError(err.message || 'အစီရင်ခံစာအား အကျဥ်းချုံ့ရာတွင် အမှားအယွင်းရှိပါသည်။');
    } finally {
      setIsSummarizing(false);
    }
  }, [value, targetLanguage]);

  const handleCopySummary = useCallback(() => {
    if (!summary) return;
    navigator.clipboard.writeText(summary);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }, [summary]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <label htmlFor="report-input" className="block text-sm font-semibold text-stone-800 font-sans">
          {UI_STRINGS_MY.ENTER_REPORT_PROMPT}
        </label>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <label
            htmlFor="enhanced-pdf-checkbox-report"
            className="inline-flex items-center gap-2 min-h-[40px] bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 cursor-pointer select-none"
          >
            <input
              id="enhanced-pdf-checkbox-report"
              type="checkbox"
              checked={useEnhanced}
              onChange={(e) => setUseEnhanced(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-stone-300 rounded cursor-pointer"
            />
            <span className="text-xs font-sans font-medium text-stone-700">တဆင့်မြှင့် OCR သုံးမည်</span>
          </label>

          <label
            htmlFor="pdf-upload-input"
            className={`min-h-[40px] cursor-pointer inline-flex items-center gap-1.5 bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 shadow-xs rounded-xl px-3.5 py-2 text-xs font-sans font-semibold transition-colors ${
              isParsing ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <Paperclip className="w-3.5 h-3.5 text-blue-700 shrink-0" />
            <span>PDF တင်ရန် (Max 50MB)</span>
            <input
              id="pdf-upload-input"
              type="file"
              accept=".pdf,application/pdf"
              className="sr-only"
              onChange={handlePdfUpload}
              disabled={isParsing}
            />
          </label>
        </div>
      </div>

      {/* Output language selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-50 border border-stone-200 rounded-xl p-3">
        <span className="text-xs font-sans font-semibold text-stone-700">
          ထွက်ရှိမည့် သတင်းဘာသာစကား (Output News Language)
        </span>
        <div className="inline-flex bg-stone-200/80 p-1 rounded-xl border border-stone-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onLanguageChange('Burmese')}
            className={`min-h-[36px] px-3.5 py-1.5 text-xs font-sans font-semibold rounded-lg transition-colors cursor-pointer ${
              targetLanguage === 'Burmese'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-stone-700 hover:text-stone-900'
            }`}
          >
            မြန်မာဘာသာ (Burmese)
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('English')}
            className={`min-h-[36px] px-3.5 py-1.5 text-xs font-sans font-semibold rounded-lg transition-colors cursor-pointer ${
              targetLanguage === 'English'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-stone-700 hover:text-stone-900'
            }`}
          >
            အင်္ဂလိပ်ဘာသာ (English)
          </button>
        </div>
      </div>

      {fileName && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs font-sans text-blue-900 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-blue-700 shrink-0" />
            <span className="truncate">
              ထည့်သွင်းထားသော ဖိုင်- <strong>{fileName}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setFileName(null);
              onChange('');
            }}
            className="min-h-[32px] min-w-[32px] flex items-center justify-center text-red-600 hover:bg-red-100/60 rounded-lg cursor-pointer shrink-0"
            aria-label="ဖျက်ရန်"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {isParsing && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs font-sans text-blue-900 flex items-center gap-2.5">
          <Loader2 className="animate-spin h-4 w-4 text-blue-700 shrink-0" />
          {useEnhanced ? (
            <span>
              PDF <strong>{fileName}</strong> ထဲရှိ ဇယားများ၊ စာများနှင့် ကိန်းဂဏန်းများကို OCR ဖြင့် ထုတ်ယူဖတ်ရှုနေပါသည်...
            </span>
          ) : (
            <span>
              PDF <strong>{fileName}</strong> မှ အချက်အလက်များကို ထုတ်ယူနေပါသည်...
            </span>
          )}
        </div>
      )}

      {parseError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-sans text-red-800">
          {parseError}
        </div>
      )}

      <textarea
        id="report-input"
        value={value}
        onChange={(e) => {
          setParseError(null);
          onChange(e.target.value);
        }}
        placeholder={UI_STRINGS_MY.REPORT_PLACEHOLDER}
        className={`w-full px-4 py-3 bg-white border rounded-xl shadow-xs placeholder-stone-400 text-stone-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-sm font-sans min-h-[180px] leading-relaxed transition-colors ${
          isError ? 'border-red-500' : 'border-stone-300'
        }`}
        aria-invalid={isError ? 'true' : 'false'}
        rows={7}
      />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-1">
        <p className="text-xs text-stone-500 font-sans flex-1 leading-relaxed">
          မဇ္ဈိမသတင်းခန်း စံသတ်မှတ်ချက်များအတိုင်း ပြည့်စုံသော သတင်းတင်ပြချက်ကို ဆန်းစစ်ရေးသားပေးပါလိမ့်မည်။
        </p>
        <span className="text-xs text-stone-600 font-mono tabular-nums self-end sm:self-auto shrink-0">
          {value.length.toLocaleString()} chars
        </span>
      </div>

      {value && value.trim().length > 0 && (
        <div className="pt-4 border-t border-stone-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs font-semibold text-stone-700 font-sans">
              အစီရင်ခံစာအား သီးသန့် အကျဉ်းချုပ် ဖတ်ရှုလိုပါသလား?
            </span>
            <button
              type="button"
              onClick={handleSummarize}
              disabled={isSummarizing}
              className="min-h-[40px] cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-sans font-semibold transition-colors bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-200 disabled:text-stone-400 text-white"
            >
              {isSummarizing ? (
                <>
                  <Loader2 className="animate-spin h-3.5 w-3.5 shrink-0" />
                  <span>အကျဉ်းချုပ်နေပါသည်...</span>
                </>
              ) : (
                <span>အကျဉ်းချုပ်ချက် ဖတ်ရှုမည် (Get Concise Summary)</span>
              )}
            </button>
          </div>

          {summaryError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-sans text-red-800">
              {summaryError}
            </div>
          )}

          {summary && (
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3 select-text">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-stone-200 select-none">
                <h4 className="text-xs sm:text-sm font-bold text-stone-900 font-serif">
                  စာရွက်စာတမ်း အချက်အလက် အကျဉ်းချုပ်
                </h4>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className={`min-h-[34px] cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-sans font-semibold transition-colors border ${
                      isCopied
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white hover:bg-stone-100 text-stone-800 border-stone-200'
                    }`}
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? 'ကူးယူပြီး' : 'ကော်ပီကူးရန်'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSummary(null)}
                    className="min-h-[34px] min-w-[34px] flex items-center justify-center cursor-pointer text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg transition-colors"
                    aria-label="ပိတ်ရန်"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs sm:text-sm text-stone-800 font-sans leading-relaxed">
                {summary.split('\n').map((line, idx) => {
                  const cleanedLine = line.replace(/^[-\*\s•\d\.]+\s*/, '').trim();
                  if (!cleanedLine) return null;
                  return (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-700 font-bold shrink-0">•</span>
                      <span>{cleanedLine}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportInput;
