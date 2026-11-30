import { useState, useCallback } from 'react';
import {
  InputMode,
  GeneratedScriptResponse,
  GroundingChunk,
  ScriptLength,
  ScriptTone,
  ScriptType,
  SEOData,
  ReportStatistic,
  ReportChartData,
} from '../types';
import { UI_STRINGS_MY } from '../constants';
import {
  generateScriptFromFileContent,
  generateScriptFromUrl,
  generateScriptFromReport,
  performEnToMyTranslationAndScriptGeneration,
  performMyToEnTranslationAndScriptGeneration,
  translatePastedText,
  proofreadScript,
  extractKeywords,
  generateSEOMetadata,
  categorizeNews,
} from '../services/geminiService';
import { clearAppCache } from '../services/cacheService';
import { UserProfile } from '../services/firebaseService';

interface UseNewsGenerationParams {
  executeWithCreditCheck: <T>(actionFn: () => Promise<T>) => Promise<T>;
  userProfile: UserProfile | null;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function useNewsGeneration({ executeWithCreditCheck, userProfile, notify }: UseNewsGenerationParams) {
  const [selectedInputMode, setSelectedInputMode] = useState<InputMode>(InputMode.FILE);
  const [selectedScriptLength, setSelectedScriptLength] = useState<ScriptLength>(ScriptLength.STANDARD);
  const [selectedScriptTone, setSelectedScriptTone] = useState<ScriptTone>(ScriptTone.FORMAL);
  const [selectedScriptType, setSelectedScriptType] = useState<ScriptType>(ScriptType.NEWS_ARTICLE);

  const [fileContent, setFileContent] = useState<string>('');
  const [urlInput, setUrlInput] = useState<string>('');
  const [englishUrlInput, setEnglishUrlInput] = useState<string>('');
  const [reportInput, setReportInput] = useState<string>('');
  const [pastedTextInput, setPastedTextInput] = useState<string>('');

  const [reportTargetLanguage, setReportTargetLanguage] = useState<'Burmese' | 'English'>('Burmese');
  const [reportStatistics, setReportStatistics] = useState<ReportStatistic[] | null>(null);
  const [reportChartData, setReportChartData] = useState<ReportChartData[] | null>(null);
  const [reportChartTitle, setReportChartTitle] = useState<string | null>(null);
  const [reportChartType, setReportChartType] = useState<string | null>(null);

  const [generatedScript, setGeneratedScript] = useState<string | null>(null);
  const [intermediateTranslation, setIntermediateTranslation] = useState<string | null>(null);
  const [groundingSources, setGroundingSources] = useState<GroundingChunk[] | null>(null);
  const [proofreadScriptContent, setProofreadScriptContent] = useState<string | null>(null);
  const [extractedKeywords, setExtractedKeywords] = useState<string[] | null>(null);
  const [seoData, setSeoData] = useState<SEOData | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [useSEO, setUseSEO] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isProofreading, setIsProofreading] = useState<boolean>(false);
  const [isExtractingKeywords, setIsExtractingKeywords] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [wasServedFromCache, setWasServedFromCache] = useState<boolean>(false);
  const [diagnosticStatus, setDiagnosticStatus] = useState<string | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState<boolean>(false);

  const resetOutputs = useCallback((keepError: boolean = false) => {
    setGeneratedScript(null);
    setIntermediateTranslation(null);
    setGroundingSources(null);
    setProofreadScriptContent(null);
    setExtractedKeywords(null);
    setSeoData(null);
    setCategory(null);
    setReportStatistics(null);
    setReportChartData(null);
    setReportChartTitle(null);
    setReportChartType(null);
    if (!keepError) setError(null);
    setWasServedFromCache(false);
  }, []);

  const handleInputModeChange = useCallback(
    (mode: InputMode) => {
      setSelectedInputMode(mode);
      resetOutputs();
      setFileContent('');
      setUrlInput('');
      setEnglishUrlInput('');
      setReportInput('');
      setPastedTextInput('');
    },
    [resetOutputs]
  );

  const handleScriptLengthChange = useCallback(
    (length: ScriptLength) => {
      setSelectedScriptLength(length);
      if (generatedScript) resetOutputs();
    },
    [generatedScript, resetOutputs]
  );

  const handleScriptToneChange = useCallback(
    (tone: ScriptTone) => {
      setSelectedScriptTone(tone);
      if (generatedScript) resetOutputs();
    },
    [generatedScript, resetOutputs]
  );

  const handleScriptTypeChange = useCallback(
    (type: ScriptType) => {
      setSelectedScriptType(type);
      if (generatedScript) resetOutputs();
    },
    [generatedScript, resetOutputs]
  );

  const handleFileProcessed = useCallback(
    (content: string) => {
      setFileContent(content);
      resetOutputs(!!error);
    },
    [error, resetOutputs]
  );

  const handleUrlChange = useCallback(
    (value: string) => {
      setUrlInput(value);
      resetOutputs(!!error);
    },
    [error, resetOutputs]
  );

  const handleEnglishUrlChange = useCallback(
    (value: string) => {
      setEnglishUrlInput(value);
      resetOutputs(!!error);
    },
    [error, resetOutputs]
  );

  const handleReportChange = useCallback(
    (value: string) => {
      setReportInput(value);
      resetOutputs(!!error);
    },
    [error, resetOutputs]
  );

  const handlePastedTextChange = useCallback(
    (value: string) => {
      setPastedTextInput(value);
      resetOutputs(!!error);
    },
    [error, resetOutputs]
  );

  const handleFileError = useCallback(
    (message: string) => {
      setError(message || null);
      if (message) {
        setFileContent('');
        resetOutputs(true);
      }
    },
    [resetOutputs]
  );

  const validateInputs = useCallback((): boolean => {
    let currentError: string | null = null;
    const checkUrl = (inputUrl: string): boolean => {
      if (!inputUrl.trim()) return false;
      try {
        new URL(inputUrl);
        if (!inputUrl.startsWith('http://') && !inputUrl.startsWith('https://')) {
          currentError = "URL သည် 'http://' သို့မဟုတ် 'https://' ဖြင့် စတင်ရပါမည်။";
          return false;
        }
      } catch {
        currentError = 'ထည့်သွင်းထားသော URL ပုံစံ မမှန်ကန်ပါ။';
        return false;
      }
      return true;
    };

    switch (selectedInputMode) {
      case InputMode.FILE:
        if (!fileContent.trim()) {
          currentError = `${UI_STRINGS_MY.ERROR_NO_INPUT} (ဖိုင်အကြောင်းအရာ မရှိပါ)`;
        }
        break;
      case InputMode.URL:
        if (!urlInput.trim()) currentError = `${UI_STRINGS_MY.ERROR_NO_INPUT} (URL)`;
        else checkUrl(urlInput);
        break;
      case InputMode.TRANSLATE_EN_TO_MY:
        if (!englishUrlInput.trim()) currentError = `${UI_STRINGS_MY.ERROR_NO_INPUT} (အင်္ဂလိပ်သတင်း URL)`;
        else checkUrl(englishUrlInput);
        break;
      case InputMode.TRANSLATE_MY_TO_EN:
        if (!urlInput.trim()) currentError = `${UI_STRINGS_MY.ERROR_NO_INPUT} (မြန်မာသတင်း URL)`;
        else checkUrl(urlInput);
        break;
      case InputMode.TRANSLATE_TEXT:
        if (!pastedTextInput.trim()) currentError = `${UI_STRINGS_MY.ERROR_NO_INPUT} (စာသား)`;
        break;
      case InputMode.REPORT:
        if (!reportInput.trim()) {
          currentError = `${UI_STRINGS_MY.ERROR_NO_INPUT} (အစီရင်ခံစာ သို့မဟုတ် သတင်းထုတ်ပြန်ချက်)`;
        }
        break;
      default:
        currentError = 'မမှန်ကန်သော ထည့်သွင်းမှုအမျိုးအစားဖြစ်ပါသည်။';
    }

    if (currentError) {
      setError(currentError);
      return false;
    }
    setError(null);
    return true;
  }, [selectedInputMode, fileContent, urlInput, englishUrlInput, pastedTextInput, reportInput]);

  const handleGenerateScript = useCallback(async () => {
    resetOutputs();
    if (!validateInputs()) return;

    setIsLoading(true);
    try {
      const triggerAction = async (): Promise<GeneratedScriptResponse | null> => {
        switch (selectedInputMode) {
          case InputMode.FILE:
            return fileContent
              ? await generateScriptFromFileContent(
                  fileContent,
                  selectedScriptLength,
                  selectedScriptTone,
                  selectedScriptType
                )
              : null;
          case InputMode.URL:
            return urlInput
              ? await generateScriptFromUrl(urlInput, selectedScriptLength, selectedScriptTone, selectedScriptType)
              : null;
          case InputMode.REPORT:
            return reportInput
              ? await generateScriptFromReport(
                  reportInput,
                  selectedScriptLength,
                  selectedScriptTone,
                  selectedScriptType,
                  reportTargetLanguage
                )
              : null;
          case InputMode.TRANSLATE_EN_TO_MY:
            return englishUrlInput
              ? await performEnToMyTranslationAndScriptGeneration(
                  englishUrlInput,
                  selectedScriptLength,
                  selectedScriptTone,
                  selectedScriptType
                )
              : null;
          case InputMode.TRANSLATE_MY_TO_EN:
            return urlInput
              ? await performMyToEnTranslationAndScriptGeneration(
                  urlInput,
                  selectedScriptLength,
                  selectedScriptTone,
                  selectedScriptType
                )
              : null;
          case InputMode.TRANSLATE_TEXT:
            return pastedTextInput ? await translatePastedText(pastedTextInput) : null;
          default:
            return null;
        }
      };

      const response = await executeWithCreditCheck(triggerAction);

      if (response?.script) {
        setGeneratedScript(response.script);
        setIntermediateTranslation(response.intermediateTranslation || null);
        setGroundingSources(response.sources || null);
        setWasServedFromCache(!!response.fromCache);
        setReportStatistics(response.statistics || null);
        setReportChartData(response.chartData || null);
        setReportChartTitle(response.chartTitle || null);
        setReportChartType(response.chartType || null);
        setError(null);

        if (useSEO) {
          try {
            const seo = await generateSEOMetadata(response.script);
            setSeoData(seo || null);
          } catch (seoErr) {
            console.error('SEO generation failed:', seoErr);
          }
        }

        try {
          const cat = await categorizeNews(response.script);
          setCategory(cat);
        } catch (catErr) {
          console.error('Categorization failed:', catErr);
        }
      } else {
        setError(`${UI_STRINGS_MY.ERROR_GENERATING_SCRIPT} (သက်ဆိုင်ရာ အကြောင်းအရာ ပြန်လည်မရရှိပါ)`);
      }
    } catch (e: any) {
      console.error('Generation error:', e);
      setError(e.message || UI_STRINGS_MY.ERROR_GENERATING_SCRIPT);
      setGeneratedScript(null);
      setIntermediateTranslation(null);
      setGroundingSources(null);
    } finally {
      setIsLoading(false);
    }
  }, [
    resetOutputs,
    validateInputs,
    executeWithCreditCheck,
    selectedInputMode,
    fileContent,
    urlInput,
    reportInput,
    englishUrlInput,
    pastedTextInput,
    selectedScriptLength,
    selectedScriptTone,
    selectedScriptType,
    reportTargetLanguage,
    useSEO,
  ]);

  const handleProofreadScript = useCallback(async () => {
    if (!generatedScript || isLoading || isProofreading) return;
    setWasServedFromCache(false);
    setProofreadScriptContent(null);
    setError(null);
    setIsProofreading(true);

    try {
      const editedScript = await executeWithCreditCheck(() => proofreadScript(generatedScript));
      setProofreadScriptContent(editedScript);
      notify('မဇ္ဈိမစံနှုန်းဖြင့် စာလုံးပေါင်းနှင့် ဝေါဟာရ စစ်ဆေးပြီးပါပြီ။', 'success');
    } catch (e: any) {
      console.error('Proofreading error:', e);
      setError(e.message || UI_STRINGS_MY.ERROR_PROOFREADING_SCRIPT);
      setProofreadScriptContent(null);
    } finally {
      setIsProofreading(false);
    }
  }, [generatedScript, isLoading, isProofreading, executeWithCreditCheck, notify]);

  const handleExtractKeywords = useCallback(async () => {
    if (!generatedScript || isLoading || isProofreading || isExtractingKeywords) return;
    setIsExtractingKeywords(true);
    setError(null);
    setExtractedKeywords(null);

    try {
      const mainScriptContent = generatedScript.split(/\n\n---\n/)[0];
      const keywords = await executeWithCreditCheck(() => extractKeywords(mainScriptContent));
      setExtractedKeywords(keywords);
    } catch (e: any) {
      console.error('Keyword extraction error:', e);
      setError(e.message || UI_STRINGS_MY.ERROR_EXTRACTING_KEYWORDS);
      setExtractedKeywords(null);
    } finally {
      setIsExtractingKeywords(false);
    }
  }, [generatedScript, isLoading, isProofreading, isExtractingKeywords, executeWithCreditCheck]);

  const handleClearCache = useCallback(() => {
    clearAppCache();
    notify(UI_STRINGS_MY.CACHE_CLEARED_SUCCESS, 'success');
  }, [notify]);

  const handleAutoDiagnoseApi = useCallback(async () => {
    setIsDiagnosing(true);
    setDiagnosticStatus('စနစ် ချိတ်ဆက်မှုကို ဆန်းစစ်နေပါသည်...');
    try {
      const customKey = userProfile?.customApiKey?.trim();
      const response = await fetch('/api/diagnose-api-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(customKey ? { 'X-Custom-Gemini-Key': customKey } : {}),
        },
      });
      const result = await response.json();
      if (response.ok && result?.status === 'success') {
        setDiagnosticStatus('Gemini API နှင့် MZM စနစ် ချိတ်ဆက်မှု အပြည့်အဝ ကောင်းမွန်နေပါသည်။');
        setTimeout(() => setDiagnosticStatus(null), 6000);
      } else {
        setDiagnosticStatus(
          `စစ်ဆေးတွေ့ရှိချက်: ${result.reason || 'မသိရှိရသော အခြေအနေ'}\n\nအကြံပြုချက်: ${result.advice || 'Settings တွင် ကိုယ်ပိုင် API Key ကို ပြန်လည်စစ်ဆေးပါ။'}`
        );
      }
    } catch (e: any) {
      setDiagnosticStatus(`ချိတ်ဆက်မှု မအောင်မြင်ပါ: ${e.message || 'ကွန်ရက် အမှားအယွင်း'}`);
    } finally {
      setIsDiagnosing(false);
    }
  }, [userProfile]);

  const isGenerateDisabled = useCallback((): boolean => {
    if (isLoading || isProofreading) return true;
    switch (selectedInputMode) {
      case InputMode.FILE:
        return !fileContent.trim();
      case InputMode.URL:
        return !urlInput.trim();
      case InputMode.REPORT:
        return !reportInput.trim();
      case InputMode.TRANSLATE_EN_TO_MY:
        return !englishUrlInput.trim();
      case InputMode.TRANSLATE_MY_TO_EN:
        return !urlInput.trim();
      case InputMode.TRANSLATE_TEXT:
        return !pastedTextInput.trim();
      default:
        return true;
    }
  }, [isLoading, isProofreading, selectedInputMode, fileContent, urlInput, reportInput, englishUrlInput, pastedTextInput]);

  const getButtonText = useCallback(() => {
    if (isLoading) {
      if (selectedInputMode === InputMode.TRANSLATE_EN_TO_MY || selectedInputMode === InputMode.TRANSLATE_MY_TO_EN) {
        return UI_STRINGS_MY.TRANSLATING_AND_GENERATING_BUTTON;
      }
      if (selectedInputMode === InputMode.TRANSLATE_TEXT) {
        return UI_STRINGS_MY.TRANSLATING_BUTTON;
      }
      return UI_STRINGS_MY.GENERATING_SCRIPT_BUTTON;
    }
    if (selectedInputMode === InputMode.TRANSLATE_TEXT) {
      return UI_STRINGS_MY.TRANSLATE_BUTTON_TEXT;
    }
    return UI_STRINGS_MY.GENERATE_SCRIPT_BUTTON;
  }, [isLoading, selectedInputMode]);

  const downloadFile = useCallback((content: string | null, baseFileName: string, extension: 'txt') => {
    if (!content) return;
    const cleanContent = content
      .replace(/^#+\s+/gm, '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(
        /^(နိဒါန်း|အဓိက အကြောင်းအရာ|နိဂုံး|နိဂုံးနှင့် တိုက်တွန်းချက်|သတင်းခေါင်းစဉ်|နိဒါန်း \(Opening Hook\)|အဓိက အကြောင်းအရာ \(Narration Body\)|နိဂုံး \(Conclusion & Call-to-Action\)):/gm,
        ''
      )
      .trim();

    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([cleanContent], { type: 'text/plain;charset=utf-8' }));
    link.download = `${baseFileName}_${new Date().toISOString().slice(0, 10)}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }, []);

  return {
    selectedInputMode,
    selectedScriptLength,
    selectedScriptTone,
    selectedScriptType,
    fileContent,
    urlInput,
    englishUrlInput,
    reportInput,
    pastedTextInput,
    reportTargetLanguage,
    setReportTargetLanguage,
    reportStatistics,
    reportChartData,
    reportChartTitle,
    reportChartType,
    generatedScript,
    intermediateTranslation,
    groundingSources,
    proofreadScriptContent,
    extractedKeywords,
    seoData,
    category,
    useSEO,
    setUseSEO,
    isLoading,
    isProofreading,
    isExtractingKeywords,
    error,
    wasServedFromCache,
    diagnosticStatus,
    isDiagnosing,
    resetOutputs,
    handleInputModeChange,
    handleScriptLengthChange,
    handleScriptToneChange,
    handleScriptTypeChange,
    handleFileProcessed,
    handleUrlChange,
    handleEnglishUrlChange,
    handleReportChange,
    handlePastedTextChange,
    handleFileError,
    handleGenerateScript,
    handleProofreadScript,
    handleExtractKeywords,
    handleClearCache,
    handleAutoDiagnoseApi,
    isGenerateDisabled,
    getButtonText,
    downloadFile,
  };
}
