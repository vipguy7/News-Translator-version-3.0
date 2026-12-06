import { useState, useCallback, useEffect } from 'react';
import {
  InputMode,
  ContentStyleType,
  OutputLanguageMode,
  EnglishTranslationStyle,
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
  GenerationMetadata,
  TranslationEngineOption,
  TranslationEngineHealth,
  TranslationFailoverInfo,
  GeneratedHistoryItem,
} from '../types';
import { UI_STRINGS_MY } from '../constants';
import {
  cleanExpiredHistory,
  saveGenerationHistoryItem,
  updateGenerationHistoryItem,
  extractHeadlineOrSnippet,
} from '../services/historyService';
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
  setPreferredTranslationEngine,
  fetchEngineAndModelHealth,
} from '../services/geminiService';
import { clearAppCache } from '../services/cacheService';
import { UserProfile } from '../services/firebaseService';

interface UseNewsGenerationParams {
  executeWithCreditCheck: <T>(actionFn: () => Promise<T>) => Promise<T>;
  userProfile: UserProfile | null;
  username?: string;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
  customGlossary?: BurmeseGlossaryEntry[];
}

const formatExportDateTime = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
};

export function useNewsGeneration({
  executeWithCreditCheck,
  userProfile,
  username,
  notify,
  customGlossary,
}: UseNewsGenerationParams) {
  const [outputLanguage, setOutputLanguage] = useState<OutputLanguageMode>(
    OutputLanguageMode.BURMESE
  );
  const [englishStyle, setEnglishStyle] = useState<EnglishTranslationStyle>(
    EnglishTranslationStyle.JOURNALIST_STYLE
  );
  const [selectedInputMode, setSelectedInputMode] = useState<InputMode>(InputMode.URL);
  const [selectedContentType, setSelectedContentType] = useState<ScriptType>(ScriptType.NEWS_POST);
  const [selectedContentStyle, setSelectedContentStyle] = useState<ContentStyleType>(
    ContentStyleType.TYPE_2_MIZZIMA_REPORTING
  );
  const [selectedOutputLength, setSelectedOutputLength] = useState<OutputLengthMode>(
    OutputLengthMode.LONG_FORM
  );
  const [preferredModel, setPreferredModel] = useState<PreferredModelOption>('auto');
  const [preferredTranslationEngine, setPreferredTranslationEngineState] =
    useState<TranslationEngineOption>('auto');

  const [urlInput, setUrlInput] = useState<string>('');
  const [copiedTextInput, setCopiedTextInput] = useState<string>('');

  const [generatedScript, setGeneratedScript] = useState<string | null>(null);
  const [originalGeneratedScript, setOriginalGeneratedScript] = useState<string | null>(null);
  const [editPast, setEditPast] = useState<string[]>([]);
  const [editFuture, setEditFuture] = useState<string[]>([]);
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
  const [lastTranslationEngineInfo, setLastTranslationEngineInfo] =
    useState<TranslationFailoverInfo | null>(null);
  const [generationMetadata, setGenerationMetadata] = useState<GenerationMetadata | null>(null);
  const [modelPoolHealth, setModelPoolHealth] = useState<ModelHealthSnapshot[]>([]);
  const [translationEngineHealth, setTranslationEngineHealth] =
    useState<TranslationEngineHealth | null>(null);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);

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
    const { models, translationEngine } = await fetchEngineAndModelHealth();
    if (models.length > 0) {
      setModelPoolHealth(models);
    }
    if (translationEngine) {
      setTranslationEngineHealth(translationEngine);
    }
  }, []);

  useEffect(() => {
    refreshModelPoolHealth();
    cleanExpiredHistory();
  }, [refreshModelPoolHealth]);

  const handlePreferredModelChange = useCallback((model: PreferredModelOption) => {
    setPreferredModel(model);
    setPreferredGeminiModel(model);
  }, []);

  const handlePreferredTranslationEngineChange = useCallback(
    (engine: TranslationEngineOption) => {
      setPreferredTranslationEngineState(engine);
      setPreferredTranslationEngine(engine);
    },
    []
  );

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
    setOriginalGeneratedScript(null);
    setEditPast([]);
    setEditFuture([]);
    setIntermediateTranslation(null);
    setGroundingSources(null);
    setProofreadScriptContent(null);
    setExtractedKeywords(null);
    setSeoData(null);
    setTitlesResult(null);
    setBulletinsResult(null);
    setCategory(null);
    setLastModelInfo(null);
    setLastTranslationEngineInfo(null);
    setGenerationMetadata(null);
    if (!keepError) setError(null);
    setWasServedFromCache(false);
  }, []);

  const handleOutputLanguageChange = useCallback(
    (lang: OutputLanguageMode) => {
      setOutputLanguage(lang);
      if (generatedScript) resetOutputs();
    },
    [generatedScript, resetOutputs]
  );

  const handleEnglishStyleChange = useCallback(
    (style: EnglishTranslationStyle) => {
      setEnglishStyle(style);
      if (generatedScript) resetOutputs();
    },
    [generatedScript, resetOutputs]
  );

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
          outputLanguage,
          englishStyle,
          customGlossary,
        })
      );

      if (response?.script) {
        const resolvedUsername =
          username?.trim() || userProfile?.email?.trim() || 'Unknown User';
        const resolvedSourceLink =
          selectedInputMode === InputMode.URL && urlInput.trim() ? urlInput.trim() : null;

        setGeneratedScript(response.script);
        setOriginalGeneratedScript(response.script);
        setEditPast([]);
        setEditFuture([]);
        setIntermediateTranslation(response.intermediateTranslation || null);
        setGroundingSources(response.sources || null);
        setWasServedFromCache(!!response.fromCache);
        setLastTranslationEngineInfo(response.translationEngineInfo || null);
        const resolvedGenMeta: GenerationMetadata = {
          generatedAt: formatExportDateTime(new Date()),
          sourceLink: resolvedSourceLink,
          username: resolvedUsername,
        };
        setGenerationMetadata(resolvedGenMeta);
        setError(null);
        announceFailoverIfSwitched(response.modelInfo);
        if (response.translationEngineInfo?.switched && !response.modelInfo?.switched) {
          notify(
            `OpenAI Free Service ယာယီအသုံးမပြုနိုင်သဖြင့် ${response.translationEngineInfo.engineLabel} သို့ အလိုအလျောက် ပြောင်းလဲဘာသာပြန်ပေးပြီးပါပြီ။`,
            'info'
          );
        }

        // Store into local generation history immediately (retaining last 10, 48hr auto-expiry)
        const savedHistoryItem = saveGenerationHistoryItem({
          headlineOrSnippet: extractHeadlineOrSnippet(response.script),
          script: response.script,
          intermediateTranslation: response.intermediateTranslation || undefined,
          outputLanguage,
          contentType: selectedContentType,
          contentStyle: selectedContentStyle,
          outputLength: selectedOutputLength,
          groundingSources: response.sources || undefined,
          modelInfo: response.modelInfo || undefined,
          translationEngineInfo: response.translationEngineInfo || undefined,
          generationMetadata: resolvedGenMeta,
          sourceInputPreview: sourceValue,
        });
        setCurrentHistoryId(savedHistoryItem.id);

        const cleanBodyForTools = response.script.split(/\n\n---\n/)[0];

        let generatedCategory: string | undefined;
        let generatedSeo: SEOData | undefined;
        let generatedTitles: NewsTitleGeneratorResult | undefined;
        let generatedBulletins: NewsBulletinsGeneratorResult | undefined;

        const sideTasks: Promise<void>[] = [
          categorizeNews(cleanBodyForTools, outputLanguage)
            .then((cat) => {
              setCategory(cat);
              generatedCategory = cat || undefined;
            })
            .catch((catErr) => console.error('Categorization failed:', catErr)),
        ];

        if (useSEO) {
          sideTasks.push(
            generateSEOMetadata(cleanBodyForTools, outputLanguage)
              .then((seo) => {
                setSeoData(seo || null);
                if (seo) generatedSeo = seo;
              })
              .catch((seoErr) => console.error('SEO generation failed:', seoErr)),
            generateNewsTitles(cleanBodyForTools, customGlossary, outputLanguage)
              .then((res) => {
                setTitlesResult(res);
                generatedTitles = res;
              })
              .catch((err) => console.error('Title generator failed:', err)),
            generateNewsBulletins(cleanBodyForTools, customGlossary, outputLanguage)
              .then((res) => {
                setBulletinsResult(res);
                generatedBulletins = res;
              })
              .catch((err) => console.error('Bulletins generator failed:', err))
          );
        }

        await Promise.all(sideTasks);

        // Update the stored history entry with async side-task results
        updateGenerationHistoryItem(savedHistoryItem.id, {
          category: generatedCategory,
          seoData: generatedSeo,
          titlesResult: generatedTitles,
          bulletinsResult: generatedBulletins,
          headlineOrSnippet:
            generatedTitles?.titles?.[0]?.title || extractHeadlineOrSnippet(response.script),
        });

        refreshModelPoolHealth();
      } else {
        setError(`${UI_STRINGS_MY.ERROR_GENERATING_SCRIPT} (သက်ဆိုင်ရာ အကြောင်းအရာ ပြန်လည်မရရှိပါ)`);
      }
    } catch (e: any) {
      if (e?.code === 'URL_FETCH_BLOCKED') {
        console.warn('URL scrape blocked by remote site:', e.message);
      } else {
        console.error('Generation error:', e);
      }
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
    outputLanguage,
    englishStyle,
    useSEO,
    customGlossary,
    username,
    userProfile,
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
          return await generateNewsTitles(content, customGlossary, outputLanguage);
        });
        setTitlesResult(res);
        announceFailoverIfSwitched(res.modelInfo);
        notify('SEO News Titles (ခေါင်းစဉ် ၅ မျိုး) ထုတ်ယူပြီးပါပြီ။', 'success');
        refreshModelPoolHealth();
      } catch (e: any) {
        if (e?.code === 'URL_FETCH_BLOCKED') {
          console.warn('URL scrape blocked during title generation:', e.message);
        } else {
          console.error('Title generation error:', e);
        }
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
      outputLanguage,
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
          return await generateNewsBulletins(content, customGlossary, outputLanguage);
        });
        setBulletinsResult(res);
        announceFailoverIfSwitched(res.modelInfo);
        notify('SEO News Bulletins များ ထုတ်ယူပြီးပါပြီ။', 'success');
        refreshModelPoolHealth();
      } catch (e: any) {
        if (e?.code === 'URL_FETCH_BLOCKED') {
          console.warn('URL scrape blocked during bulletins generation:', e.message);
        } else {
          console.error('Bulletins generation error:', e);
        }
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
      outputLanguage,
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
        proofreadScript(generatedScript, customGlossary, outputLanguage)
      );
      setProofreadScriptContent(editedScript);
      if (currentHistoryId && editedScript) {
        updateGenerationHistoryItem(currentHistoryId, {
          proofreadScriptContent: editedScript,
        });
      }
      notify(
        outputLanguage === OutputLanguageMode.ENGLISH
          ? 'English Copy-Edit နှင့် Mizzima စံနှုန်း စစ်ဆေးပြီးပါပြီ။'
          : 'မဇ္ဈိမစံနှုန်းဖြင့် စာလုံးပေါင်းနှင့် ဝေါဟာရ စစ်ဆေးပြီးပါပြီ။',
        'success'
      );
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
    outputLanguage,
    currentHistoryId,
    refreshModelPoolHealth,
  ]);

  const handleExtractKeywords = useCallback(async () => {
    if (!generatedScript || isLoading || isProofreading || isExtractingKeywords) return;
    setIsExtractingKeywords(true);
    setError(null);
    setExtractedKeywords(null);

    try {
      const mainScriptContent = generatedScript.split(/\n\n---\n/)[0];
      const keywords = await executeWithCreditCheck(() =>
        extractKeywords(mainScriptContent, outputLanguage)
      );
      setExtractedKeywords(keywords);
      if (currentHistoryId && keywords) {
        updateGenerationHistoryItem(currentHistoryId, {
          extractedKeywords: keywords,
        });
      }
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
    outputLanguage,
    currentHistoryId,
    refreshModelPoolHealth,
  ]);

  const handleLoadHistoryItem = useCallback(
    (item: GeneratedHistoryItem) => {
      setError(null);
      setCurrentHistoryId(item.id);
      setGeneratedScript(item.script);
      setOriginalGeneratedScript(item.script);
      setEditPast([]);
      setEditFuture([]);
      setIntermediateTranslation(item.intermediateTranslation || null);
      setGroundingSources(item.groundingSources || null);
      setProofreadScriptContent(item.proofreadScriptContent || null);
      setExtractedKeywords(item.extractedKeywords || null);
      setSeoData(item.seoData || null);
      setTitlesResult(item.titlesResult || null);
      setBulletinsResult(item.bulletinsResult || null);
      setCategory(item.category || null);
      setOutputLanguage(item.outputLanguage);
      setSelectedContentType(item.contentType);
      setSelectedContentStyle(item.contentStyle);
      setSelectedOutputLength(item.outputLength);
      setLastModelInfo(item.modelInfo || null);
      setLastTranslationEngineInfo(item.translationEngineInfo || null);
      setGenerationMetadata(item.generationMetadata || null);
      setWasServedFromCache(false);

      const src = item.sourceInputPreview || '';
      if (src.startsWith('http://') || src.startsWith('https://')) {
        setSelectedInputMode(InputMode.URL);
        setUrlInput(src);
        setCopiedTextInput('');
      } else {
        setSelectedInputMode(InputMode.COPIED_TEXT);
        setCopiedTextInput(src);
        setUrlInput('');
      }

      notify('ယခင်ထုတ်လုပ်ထားသော သတင်းမူကြမ်းကို သတင်းခန်းသို့ ပြန်လည်ဆွဲယူလိုက်ပါပြီ။', 'success');
    },
    [notify]
  );

  const handleUpdateGeneratedScript = useCallback(
    (nextScript: string) => {
      if (generatedScript === null || nextScript === generatedScript) return;
      setEditPast((prev) => [...prev.slice(-79), generatedScript]);
      setEditFuture([]);
      setGeneratedScript(nextScript);
      if (currentHistoryId) {
        updateGenerationHistoryItem(currentHistoryId, {
          script: nextScript,
          headlineOrSnippet: extractHeadlineOrSnippet(nextScript),
        });
      }
    },
    [generatedScript, currentHistoryId]
  );

  const handleUndoScriptEdit = useCallback(() => {
    if (editPast.length === 0 || generatedScript === null) return;
    const previousScript = editPast[editPast.length - 1];
    setEditPast((prev) => prev.slice(0, -1));
    setEditFuture((prev) => [generatedScript, ...prev.slice(0, 79)]);
    setGeneratedScript(previousScript);
    if (currentHistoryId) {
      updateGenerationHistoryItem(currentHistoryId, {
        script: previousScript,
        headlineOrSnippet: extractHeadlineOrSnippet(previousScript),
      });
    }
  }, [editPast, generatedScript, currentHistoryId]);

  const handleRedoScriptEdit = useCallback(() => {
    if (editFuture.length === 0 || generatedScript === null) return;
    const nextScript = editFuture[0];
    setEditFuture((prev) => prev.slice(1));
    setEditPast((prev) => [...prev.slice(-79), generatedScript]);
    setGeneratedScript(nextScript);
    if (currentHistoryId) {
      updateGenerationHistoryItem(currentHistoryId, {
        script: nextScript,
        headlineOrSnippet: extractHeadlineOrSnippet(nextScript),
      });
    }
  }, [editFuture, generatedScript, currentHistoryId]);

  const handleResetScriptToOriginal = useCallback(() => {
    if (originalGeneratedScript === null || generatedScript === null) return;
    if (generatedScript === originalGeneratedScript) return;
    setEditPast((prev) => [...prev.slice(-79), generatedScript]);
    setEditFuture([]);
    setGeneratedScript(originalGeneratedScript);
    if (currentHistoryId) {
      updateGenerationHistoryItem(currentHistoryId, {
        script: originalGeneratedScript,
        headlineOrSnippet: extractHeadlineOrSnippet(originalGeneratedScript),
      });
    }
    notify('Restored original AI-generated script.', 'info');
  }, [originalGeneratedScript, generatedScript, currentHistoryId, notify]);

  const isScriptEdited = Boolean(
    generatedScript !== null &&
      originalGeneratedScript !== null &&
      generatedScript !== originalGeneratedScript
  );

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
      if (result?.translationEngine) {
        setTranslationEngineHealth(result.translationEngine);
      }
      if (response.ok && result?.status === 'success') {
        const modelLine = result?.modelInfo
          ? `Active Model: ${result.modelInfo.modelLabel} (${result.modelInfo.modelUsed})${
              result.modelInfo.switched ? ' [Auto-Failover]' : ''
            }`
          : '';
        const translateLine = result?.openAITranslateMessage ? `\n${result.openAITranslateMessage}` : '';
        setDiagnosticStatus(
          `Gemini API နှင့် MZM Burmese Failover Pool ချိတ်ဆက်မှု ကောင်းမွန်နေပါသည်။\n${modelLine}${translateLine}`.trim()
        );
        setTimeout(() => setDiagnosticStatus(null), 9000);
      } else {
        const translateLine = result?.openAITranslateMessage ? `\n\n${result.openAITranslateMessage}` : '';
        setDiagnosticStatus(
          `စစ်ဆေးတွေ့ရှိချက်: ${result.reason || 'မသိရှိရသော အခြေအနေ'}\n\nအကြံပြုချက်: ${
            result.advice || 'Settings တွင် ကိုယ်ပိုင် API Key ကို ပြန်လည်စစ်ဆေးပါ။'
          }${translateLine}`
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
    if (outputLanguage === OutputLanguageMode.ENGLISH) {
      return isLoading
        ? UI_STRINGS_MY.GENERATING_ENGLISH_BUTTON
        : UI_STRINGS_MY.GENERATE_ENGLISH_BUTTON;
    }
    if (isLoading) {
      return UI_STRINGS_MY.GENERATING_SCRIPT_BUTTON;
    }
    return UI_STRINGS_MY.GENERATE_SCRIPT_BUTTON;
  }, [isLoading, outputLanguage]);

  const downloadFile = useCallback(
    (content: string | null, baseFileName: string, extension: 'txt') => {
      if (!content) return;
      const cleanContent = content
        .replace(/^#+\s+/gm, '')
        .replace(/\*\*/g, '')
        .replace(/\*/g, '')
        .trim();

      const fallbackSource =
        selectedInputMode === InputMode.URL && urlInput.trim() ? urlInput.trim() : null;
      const exportMeta: GenerationMetadata = generationMetadata || {
        generatedAt: formatExportDateTime(new Date()),
        sourceLink: fallbackSource,
        username: username?.trim() || userProfile?.email?.trim() || 'Unknown User',
      };

      const footerLines = [
        '----------------------------------------',
        `Date & Time: ${exportMeta.generatedAt}`,
        `Source Link: ${exportMeta.sourceLink ? exportMeta.sourceLink : 'No input link'}`,
        `Username: ${exportMeta.username}`,
        '----------------------------------------',
      ].join('\n');

      const finalExportContent = `${cleanContent}\n\n${footerLines}\n`;

      const link = document.createElement('a');
      link.href = URL.createObjectURL(
        new Blob([finalExportContent], { type: 'text/plain;charset=utf-8' })
      );
      link.download = `${baseFileName}_${new Date().toISOString().slice(0, 10)}.${extension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    },
    [generationMetadata, selectedInputMode, urlInput, username, userProfile]
  );

  return {
    outputLanguage,
    englishStyle,
    selectedInputMode,
    selectedContentType,
    selectedContentStyle,
    selectedOutputLength,
    preferredModel,
    preferredTranslationEngine,
    urlInput,
    copiedTextInput,
    generatedScript,
    originalGeneratedScript,
    isScriptEdited,
    canUndoEdit: editPast.length > 0,
    canRedoEdit: editFuture.length > 0,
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
    lastTranslationEngineInfo,
    generationMetadata,
    modelPoolHealth,
    translationEngineHealth,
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
    handleOutputLanguageChange,
    handleEnglishStyleChange,
    handlePreferredModelChange,
    handlePreferredTranslationEngineChange,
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
    handleLoadHistoryItem,
    handleUpdateGeneratedScript,
    handleUndoScriptEdit,
    handleRedoScriptEdit,
    handleResetScriptToOriginal,
    currentHistoryId,
  };
}
