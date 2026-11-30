import { useState, useCallback, useEffect } from 'react';
import {
  InputMode,
  ContentStyleType,
  OutputLengthMode,
  ScriptType,
  GroundingChunk,
  SEOData,
  NewsTitleGeneratorResult,
  NewsBulletinsGeneratorResult,
  BurmeseGlossaryEntry,
  PreferredModelOption,
  ModelFailoverInfo,
  ModelHealthSnapshot,
} from '../types';
import { UI_STRINGS_MY } from '../constants';
import {
  generateNewsContent,
  resolveContentForSeoTools,
  generateNewsTitles,
  generateNewsBulletins,
  proofreadScript,
  extractKeywords,
  generateSEOMetadata,
  categorizeNews,
  setPreferredGeminiModel,
  fetchModelHealthPool,
} from '../services/geminiService';
import { clearAppCache } from '../services/cacheService';
import { UserProfile } from '../services/firebaseService';

interface UseNewsGenerationParams {
  executeWithCreditCheck: <T>(actionFn: () => Promise<T>) => Promise<T>;
  userProfile: UserProfile | null;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
  customGlossary?: BurmeseGlossaryEntry[];
}

export function useNewsGeneration({
  executeWithCreditCheck,
  userProfile,
  notify,
  customGlossary,
}: UseNewsGenerationParams) {
  const [selectedInputMode, setSelectedInputMode] = useState<InputMode>(InputMode.URL);
  const [selectedContentType, setSelectedContentType] = useState<ScriptType>(ScriptType.NEWS_POST);
  const [selectedContentStyle, setSelectedContentStyle] = useState<ContentStyleType>(
    ContentStyleType.TYPE_2_MIZZIMA_REPORTING
  );
  const [selectedOutputLength, setSelectedOutputLength] = useState<OutputLengthMode>(
    OutputLengthMode.LONG_FORM
  );
  const [preferredModel, setPreferredModel] = useState<PreferredModelOption>('auto');

  const [urlInput, setUrlInput] = useState<string>('');
  const [copiedTextInput, setCopiedTextInput] = useState<string>('');

  const [generatedScript, setGeneratedScript] = useState<string | null>(null);
  const [intermediateTranslation, setIntermediateTranslation] = useState<string | null>(null);
  const [groundingSources, setGroundingSources] = useState<GroundingChunk[] | null>(null);
  const [proofreadScriptContent, setProofreadScriptContent] = useState<string | null>(null);
  const [extractedKeywords, setExtractedKeywords] = useState<string[] | null>(null);
  const [seoData, setSeoData] = useState<SEOData | null>(null);
  const [titlesResult, setTitlesResult] = useState<NewsTitleGeneratorResult | null>(null);
  const [bulletinsResult, setBulletinsResult] = useState<NewsBulletinsGeneratorResult | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [useSEO, setUseSEO] = useState<boolean>(true);
  const [lastModelInfo, setLastModelInfo] = useState<ModelFailoverInfo | null>(null);
  const [modelPoolHealth, setModelPoolHealth] = useState<ModelHealthSnapshot[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeneratingTitles, setIsGeneratingTitles] = useState<boolean>(false);
  const [isGeneratingBulletins, setIsGeneratingBulletins] = useState<boolean>(false);
  const [isProofreading, setIsProofreading] = useState<boolean>(false);
  const [isExtractingKeywords, setIsExtractingKeywords] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [wasServedFromCache, setWasServedFromCache] = useState<boolean>(false);
  const [diagnosticStatus, setDiagnosticStatus] = useState<string | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState<boolean>(false);

  const refreshModelPoolHealth = useCallback(async () => {
    const models = await fetchModelHealthPool();
    if (models.length > 0) {
      setModelPoolHealth(models);
    }
  }, []);

  useEffect(() => {
    refreshModelPoolHealth();
  }, [refreshModelPoolHealth]);

  const handlePreferredModelChange = useCallback((model: PreferredModelOption) => {
    setPreferredModel(model);
    setPreferredGeminiModel(model);
  }, []);

  const announceFailoverIfSwitched = useCallback(
    (modelInfo?: ModelFailoverInfo) => {
      if (!modelInfo) return;
      setLastModelInfo(modelInfo);
      if (modelInfo.switched) {
        const reasonLabel =
          modelInfo.failoverReason === 'token_exhausted'
            ? 'Token/Quota ပြည့်သွားသဖြင့်'
            : modelInfo.failoverReason === 'model_unavailable'
              ? 'Model ယာယီမရရှိနိုင်သဖြင့်'
              : 'Traffic Spike ဖြစ်ပေါ်သဖြင့်';
        notify(
          `${reasonLabel} မြန်မာစာသားနှင့် ကိုက်ညီသော ${modelInfo.modelLabel} (${modelInfo.modelUsed}) သို့ အလိုအလျောက် ပြောင်းလဲထုတ်လုပ်ပေးပြီးပါပြီ။`,
          'info'
        );
      }
    },
    [notify]
  );

  const resetOutputs = useCallback((keepError: boolean = false) => {
    setGeneratedScript(null);
    setIntermediateTranslation(null);
    setGroundingSources(null);
    setProofreadScriptContent(null);
    setExtractedKeywords(null);
    setSeoData(null);
    setTitlesResult(null);
    setBulletinsResult(null);
    setCategory(null);
    setLastModelInfo(null);
    if (!keepError) setError(null);
    setWasServedFromCache(false);
  }, []);

  const handleInputModeChange = useCallback(
    (mode: InputMode) => {
      setSelectedInputMode(mode);
      resetOutputs();
    },
    [resetOutputs]
  );

  const handleContentTypeChange = useCallback(
    (type: ScriptType) => {
      setSelectedContentType(type);
      if (generatedScript) resetOutputs();
    },
    [generatedScript, resetOutputs]
  );

  const handleContentStyleChange = useCallback(
    (style: ContentStyleType) => {
      setSelectedContentStyle(style);
      if (generatedScript) resetOutputs();
    },
    [generatedScript, resetOutputs]
  );

  const handleOutputLengthChange = useCallback(
    (length: OutputLengthMode) => {
      setSelectedOutputLength(length);
      if (generatedScript) resetOutputs();
    },
    [generatedScript, resetOutputs]
  );

  const handleUrlChange = useCallback(
    (value: string) => {
      setUrlInput(value);
      resetOutputs(!!error);
    },
    [error, resetOutputs]
  );

  const handleCopiedTextChange = useCallback(
    (value: string) => {
      setCopiedTextInput(value);
      resetOutputs(!!error);
    },
    [error, resetOutputs]
  );

  const validateInputs = useCallback((): boolean => {
    let currentError: string | null = null;

    if (selectedInputMode === InputMode.URL) {
      if (!urlInput.trim()) {
        currentError = `${UI_STRINGS_MY.ERROR_NO_INPUT} (URL)`;
      } else {
        try {
          new URL(urlInput.trim());
          if (!urlInput.trim().startsWith('http://') && !urlInput.trim().startsWith('https://')) {
            currentError = "URL သည် 'http://' သို့မဟုတ် 'https://' ဖြင့် စတင်ရပါမည်။";
          }
        } catch {
          currentError = 'ထည့်သွင်းထားသော URL ပုံစံ မမှန်ကန်ပါ။';
        }
      }
    } else if (selectedInputMode === InputMode.COPIED_TEXT) {
      if (!copiedTextInput.trim()) {
        currentError = `${UI_STRINGS_MY.ERROR_NO_INPUT} (ကူးထည့်စာသား)`;
      }
    }

    if (currentError) {
      setError(currentError);
      return false;
    }
    setError(null);
    return true;
  }, [selectedInputMode, urlInput, copiedTextInput]);

  const handleGenerateScript = useCallback(async () => {
    resetOutputs();
    if (!validateInputs()) return;

    const sourceValue =
      selectedInputMode === InputMode.URL ? urlInput.trim() : copiedTextInput.trim();

    setIsLoading(true);
    try {
      const response = await executeWithCreditCheck(() =>
        generateNewsContent({
          inputMode: selectedInputMode,
          sourceValue,
          contentType: selectedContentType,
          contentStyle: selectedContentStyle,
          outputLength: selectedOutputLength,
          customGlossary,
        })
      );

      if (response?.script) {
        setGeneratedScript(response.script);
        setIntermediateTranslation(response.intermediateTranslation || null);
        setGroundingSources(response.sources || null);
        setWasServedFromCache(!!response.fromCache);
        setError(null);
        announceFailoverIfSwitched(response.modelInfo);

        const cleanBodyForTools = response.script.split(/\n\n---\n/)[0];

        const sideTasks: Promise<void>[] = [
          categorizeNews(cleanBodyForTools)
            .then((cat) => setCategory(cat))
            .catch((catErr) => console.error('Categorization failed:', catErr)),
        ];

        if (useSEO) {
          sideTasks.push(
            generateSEOMetadata(cleanBodyForTools)
              .then((seo) => setSeoData(seo || null))
              .catch((seoErr) => console.error('SEO generation failed:', seoErr)),
            generateNewsTitles(cleanBodyForTools, customGlossary)
              .then((res) => setTitlesResult(res))
              .catch((err) => console.error('Title generator failed:', err)),
            generateNewsBulletins(cleanBodyForTools, customGlossary)
              .then((res) => setBulletinsResult(res))
              .catch((err) => console.error('Bulletins generator failed:', err))
          );
        }

        await Promise.all(sideTasks);
        refreshModelPoolHealth();
      } else {
        setError(`${UI_STRINGS_MY.ERROR_GENERATING_SCRIPT} (သက်ဆိုင်ရာ အကြောင်းအရာ ပြန်လည်မရရှိပါ)`);
      }
    } catch (e: any) {
      console.error('Generation error:', e);
      setError(e.message || UI_STRINGS_MY.ERROR_GENERATING_SCRIPT);
      setGeneratedScript(null);
      setIntermediateTranslation(null);
      setGroundingSources(null);
      refreshModelPoolHealth();
    } finally {
      setIsLoading(false);
    }
  }, [
    resetOutputs,
    validateInputs,
    executeWithCreditCheck,
    selectedInputMode,
    urlInput,
    copiedTextInput,
    selectedContentType,
    selectedContentStyle,
    selectedOutputLength,
    useSEO,
    customGlossary,
    announceFailoverIfSwitched,
    refreshModelPoolHealth,
  ]);

  const handleGenerateTitles = useCallback(
    async (preferGeneratedScript: boolean = false) => {
      if (isLoading || isGeneratingTitles) return;
      if (!preferGeneratedScript && !validateInputs()) return;
      if (preferGeneratedScript && !generatedScript && !validateInputs()) return;

      const sourceValue =
        selectedInputMode === InputMode.URL ? urlInput.trim() : copiedTextInput.trim();

      setError(null);
      setIsGeneratingTitles(true);
      try {
        const res = await executeWithCreditCheck(async () => {
          const content = await resolveContentForSeoTools(
            selectedInputMode,
            sourceValue,
            preferGeneratedScript ? generatedScript : null
          );
          return await generateNewsTitles(content, customGlossary);
        });
        setTitlesResult(res);
        announceFailoverIfSwitched(res.modelInfo);
        notify('SEO News Titles (ခေါင်းစဉ် ၅ မျိုး) ထုတ်ယူပြီးပါပြီ။', 'success');
        refreshModelPoolHealth();
      } catch (e: any) {
        console.error('Title generation error:', e);
        setError(e.message || 'SEO ခေါင်းစဉ်များ ထုတ်ယူရာတွင် အမှားအယွင်းရှိပါသည်။');
        refreshModelPoolHealth();
      } finally {
        setIsGeneratingTitles(false);
      }
    },
    [
      isLoading,
      isGeneratingTitles,
      validateInputs,
      generatedScript,
      selectedInputMode,
      urlInput,
      copiedTextInput,
      executeWithCreditCheck,
      customGlossary,
      notify,
      announceFailoverIfSwitched,
      refreshModelPoolHealth,
    ]
  );

  const handleGenerateBulletins = useCallback(
    async (preferGeneratedScript: boolean = false) => {
      if (isLoading || isGeneratingBulletins) return;
      if (!preferGeneratedScript && !validateInputs()) return;
      if (preferGeneratedScript && !generatedScript && !validateInputs()) return;

      const sourceValue =
        selectedInputMode === InputMode.URL ? urlInput.trim() : copiedTextInput.trim();

      setError(null);
      setIsGeneratingBulletins(true);
      try {
        const res = await executeWithCreditCheck(async () => {
          const content = await resolveContentForSeoTools(
            selectedInputMode,
            sourceValue,
            preferGeneratedScript ? generatedScript : null
          );
          return await generateNewsBulletins(content, customGlossary);
        });
        setBulletinsResult(res);
        announceFailoverIfSwitched(res.modelInfo);
        notify('SEO News Bulletins များ ထုတ်ယူပြီးပါပြီ။', 'success');
        refreshModelPoolHealth();
      } catch (e: any) {
        console.error('Bulletins generation error:', e);
        setError(e.message || 'SEO သတင်းအနှစ်ချုပ်များ ထုတ်ယူရာတွင် အမှားအယွင်းရှိပါသည်။');
        refreshModelPoolHealth();
      } finally {
        setIsGeneratingBulletins(false);
      }
    },
    [
      isLoading,
      isGeneratingBulletins,
      validateInputs,
      generatedScript,
      selectedInputMode,
      urlInput,
      copiedTextInput,
      executeWithCreditCheck,
      customGlossary,
      notify,
      announceFailoverIfSwitched,
      refreshModelPoolHealth,
    ]
  );

  const handleProofreadScript = useCallback(async () => {
    if (!generatedScript || isLoading || isProofreading) return;
    setWasServedFromCache(false);
    setProofreadScriptContent(null);
    setError(null);
    setIsProofreading(true);

    try {
      const editedScript = await executeWithCreditCheck(() =>
        proofreadScript(generatedScript, customGlossary)
      );
      setProofreadScriptContent(editedScript);
      notify('မဇ္ဈိမစံနှုန်းဖြင့် စာလုံးပေါင်းနှင့် ဝေါဟာရ စစ်ဆေးပြီးပါပြီ။', 'success');
      refreshModelPoolHealth();
    } catch (e: any) {
      console.error('Proofreading error:', e);
      setError(e.message || UI_STRINGS_MY.ERROR_PROOFREADING_SCRIPT);
      setProofreadScriptContent(null);
      refreshModelPoolHealth();
    } finally {
      setIsProofreading(false);
    }
  }, [
    generatedScript,
    isLoading,
    isProofreading,
    executeWithCreditCheck,
    notify,
    customGlossary,
    refreshModelPoolHealth,
  ]);

  const handleExtractKeywords = useCallback(async () => {
    if (!generatedScript || isLoading || isProofreading || isExtractingKeywords) return;
    setIsExtractingKeywords(true);
    setError(null);
    setExtractedKeywords(null);

    try {
      const mainScriptContent = generatedScript.split(/\n\n---\n/)[0];
      const keywords = await executeWithCreditCheck(() => extractKeywords(mainScriptContent));
      setExtractedKeywords(keywords);
      refreshModelPoolHealth();
    } catch (e: any) {
      console.error('Keyword extraction error:', e);
      setError(e.message || UI_STRINGS_MY.ERROR_EXTRACTING_KEYWORDS);
      setExtractedKeywords(null);
    } finally {
      setIsExtractingKeywords(false);
    }
  }, [
    generatedScript,
    isLoading,
    isProofreading,
    isExtractingKeywords,
    executeWithCreditCheck,
    refreshModelPoolHealth,
  ]);

  const handleClearCache = useCallback(() => {
    clearAppCache();
    notify(UI_STRINGS_MY.CACHE_CLEARED_SUCCESS, 'success');
  }, [notify]);

  const handleAutoDiagnoseApi = useCallback(async () => {
    setIsDiagnosing(true);
    setDiagnosticStatus('စနစ် ချိတ်ဆက်မှုနှင့် Burmese Model Pool ကို ဆန်းစစ်နေပါသည်...');
    try {
      const customKey = userProfile?.customApiKey?.trim();
      const response = await fetch('/api/diagnose-api-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(customKey ? { 'X-Custom-Gemini-Key': customKey } : {}),
        },
        body: JSON.stringify({
          preferredModel: preferredModel === 'auto' ? undefined : preferredModel,
        }),
      });
      const result = await response.json();
      if (Array.isArray(result?.models)) {
        setModelPoolHealth(result.models);
      }
      if (response.ok && result?.status === 'success') {
        const modelLine = result?.modelInfo
          ? `Active Model: ${result.modelInfo.modelLabel} (${result.modelInfo.modelUsed})${
              result.modelInfo.switched ? ' [Auto-Failover]' : ''
            }`
          : '';
        setDiagnosticStatus(
          `Gemini API နှင့် MZM Burmese Failover Pool ချိတ်ဆက်မှု ကောင်းမွန်နေပါသည်။\n${modelLine}`.trim()
        );
        setTimeout(() => setDiagnosticStatus(null), 7000);
      } else {
        setDiagnosticStatus(
          `စစ်ဆေးတွေ့ရှိချက်: ${result.reason || 'မသိရှိရသော အခြေအနေ'}\n\nအကြံပြုချက်: ${
            result.advice || 'Settings တွင် ကိုယ်ပိုင် API Key ကို ပြန်လည်စစ်ဆေးပါ။'
          }`
        );
      }
    } catch (e: any) {
      setDiagnosticStatus(`ချိတ်ဆက်မှု မအောင်မြင်ပါ: ${e.message || 'ကွန်ရက် အမှားအယွင်း'}`);
    } finally {
      setIsDiagnosing(false);
    }
  }, [userProfile, preferredModel]);

  const isSourceEmpty =
    selectedInputMode === InputMode.URL ? !urlInput.trim() : !copiedTextInput.trim();

  const isGenerateDisabled = useCallback((): boolean => {
    return isLoading || isProofreading || isSourceEmpty;
  }, [isLoading, isProofreading, isSourceEmpty]);

  const isSeoToolsDisabled = useCallback((): boolean => {
    return isLoading || isGeneratingTitles || isGeneratingBulletins || isSourceEmpty;
  }, [isLoading, isGeneratingTitles, isGeneratingBulletins, isSourceEmpty]);

  const getButtonText = useCallback(() => {
    if (isLoading) {
      return UI_STRINGS_MY.GENERATING_SCRIPT_BUTTON;
    }
    return UI_STRINGS_MY.GENERATE_SCRIPT_BUTTON;
  }, [isLoading]);

  const downloadFile = useCallback((content: string | null, baseFileName: string, extension: 'txt') => {
    if (!content) return;
    const cleanContent = content
      .replace(/^#+\s+/gm, '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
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
    selectedContentType,
    selectedContentStyle,
    selectedOutputLength,
    preferredModel,
    urlInput,
    copiedTextInput,
    generatedScript,
    intermediateTranslation,
    groundingSources,
    proofreadScriptContent,
    extractedKeywords,
    seoData,
    titlesResult,
    bulletinsResult,
    category,
    useSEO,
    setUseSEO,
    lastModelInfo,
    modelPoolHealth,
    isLoading,
    isGeneratingTitles,
    isGeneratingBulletins,
    isProofreading,
    isExtractingKeywords,
    error,
    wasServedFromCache,
    diagnosticStatus,
    isDiagnosing,
    resetOutputs,
    handlePreferredModelChange,
    refreshModelPoolHealth,
    handleInputModeChange,
    handleContentTypeChange,
    handleContentStyleChange,
    handleOutputLengthChange,
    handleUrlChange,
    handleCopiedTextChange,
    handleGenerateScript,
    handleGenerateTitles,
    handleGenerateBulletins,
    handleProofreadScript,
    handleExtractKeywords,
    handleClearCache,
    handleAutoDiagnoseApi,
    isGenerateDisabled,
    isSeoToolsDisabled,
    getButtonText,
    downloadFile,
  };
}
