import {
  SYSTEM_INSTRUCTION_TRANSLATOR_EN_TO_MY,
  SYSTEM_INSTRUCTION_SCRIPT_WRITER_BURMESE,
  SYSTEM_INSTRUCTION_TRANSLATOR_MY_TO_EN,
  SYSTEM_INSTRUCTION_SCRIPT_WRITER_ENGLISH,
  LANGUAGE_BURMESE,
  LANGUAGE_ENGLISH,
  UI_STRINGS_MY,
} from '../constants';
import {
  BurmeseGlossaryEntry,
  ContentStyleType,
  EnglishTranslationStyle,
  GeneratedScriptResponse,
  InputMode,
  ModelFailoverInfo,
  ModelHealthSnapshot,
  NewsBulletinsGeneratorResult,
  NewsTitleGeneratorResult,
  OutputLanguageMode,
  OutputLengthMode,
  PreferredModelOption,
  ScriptType,
  TranslationEngineHealth,
  TranslationEngineOption,
  TranslationFailoverInfo,
} from '../types';
import { generateCacheKey, getFromCache, setInCache } from './cacheService';

let activeCustomApiKey: string | undefined = undefined;
let activePreferredModel: PreferredModelOption = 'auto';
let activePreferredTranslationEngine: TranslationEngineOption = 'auto';
let activeOpenAITranslateConfigured = false;

export const setCustomApiKeyForGemini = (key?: string) => {
  activeCustomApiKey = key;
};

export const setPreferredGeminiModel = (model: PreferredModelOption) => {
  activePreferredModel = model;
};

export const getPreferredGeminiModel = (): PreferredModelOption => activePreferredModel;

export const setPreferredTranslationEngine = (engine: TranslationEngineOption) => {
  activePreferredTranslationEngine = engine;
};

export const getPreferredTranslationEngine = (): TranslationEngineOption =>
  activePreferredTranslationEngine;

const getPreferredModelPayload = (): string | undefined =>
  activePreferredModel === 'auto' ? undefined : activePreferredModel;

export const fetchEngineAndModelHealth = async (): Promise<{
  models: ModelHealthSnapshot[];
  translationEngine: TranslationEngineHealth | null;
}> => {
  try {
    const response = await fetch('/api/model-health');
    if (!response.ok) return { models: [], translationEngine: null };
    const data = await response.json();
    const translationEngine: TranslationEngineHealth | null = data.translationEngine || null;
    if (translationEngine) {
      activeOpenAITranslateConfigured = Boolean(translationEngine.configured);
    }
    return {
      models: Array.isArray(data.models) ? data.models : [],
      translationEngine,
    };
  } catch {
    return { models: [], translationEngine: null };
  }
};

export const fetchModelHealthPool = async (): Promise<ModelHealthSnapshot[]> => {
  const { models } = await fetchEngineAndModelHealth();
  return models;
};

export const getHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (activeCustomApiKey && activeCustomApiKey.trim()) {
    headers['X-Custom-Gemini-Key'] = activeCustomApiKey.trim();
  }
  return headers;
};

const formatCustomGlossaryPrompt = (entries?: BurmeseGlossaryEntry[]): string => {
  if (!entries || entries.length === 0) return '';
  const lines = entries.slice(0, 200).map((e) => {
    const avoid = e.avoidUsage ? ` | Avoid: "${e.avoidUsage}"` : '';
    const note = e.notes ? ` | Note: ${e.notes}` : '';
    return `- "${e.burmeseTerm}" -> Standard Usage: "${e.preferredUsage}" [${e.category}]${avoid}${note}`;
  });
  return `\n[MIZZIMA MANAGING EDITOR CUSTOM BURMESE GLOSSARY — STRICTLY APPLY WHEN RELEVANT]\n${lines.join('\n')}`;
};

const containsMostlyBurmese = (text: string): boolean => {
  const myanmarMatches = text.match(/[\u1000-\u109F]/g) || [];
  const latinMatches = text.match(/[A-Za-z]/g) || [];
  return myanmarMatches.length > latinMatches.length;
};

const getContentTypeInstruction = (contentType: ScriptType): string => {
  if (contentType === ScriptType.VIDEO_VOICEOVER) {
    return `CONTENT TYPE — VIDEO VOICE-OVER SCRIPT (Video News Reporting Script):
Write a broadcast-ready spoken Burmese voice-over narration script tailored for video news reporting and anchor/VO delivery:
1. Open with a sharp, compelling spoken hook summarizing the core event in natural broadcast rhythm.
2. Use crisp, breathable spoken sentences that sound natural when read aloud by a video journalist—avoid dense multi-clause legalistic sentences or unreadable parenthetical clutter while keeping full honorifics for Burmese names (never 'ဦး'/'ဒေါ်'/'ကို'/'မ' on international names), never adding unstated names, and keeping required first-mention full organization names + acronyms.
3. Structure paragraphs as smooth spoken narration segments (separated by double line breaks) without artificial stage labels like "VO:" or "Scene 1:" or Markdown symbols (*, #).`;
  }

  return `CONTENT TYPE — NEWS POST (Formal News Reporting Text):
Write a formal, publication-ready Burmese News Post following standard Mizzima News Reporting and inverted-pyramid structure:
1. Begin with a crisp, objective Mizzima headline (no trailing particles like '-တွင်'/'-သည်။', use digits for numbers, single quotes ' ' if quoting, never start with 'Why'/'ဘာကြောင့်လဲ').
2. Follow immediately with an active-voice lead paragraph covering WHO, WHAT, WHEN, WHERE, and WHY with clear attribution.
3. Organize supporting facts, verified quotes, casualty/impact figures, and context into clear formal journalistic paragraphs separated by double line breaks without Markdown symbols (*, #) or section labels.`;
};

const getContentStyleInstruction = (
  contentStyle: ContentStyleType,
  outputLength: OutputLengthMode
): string => {
  const longFormMandate =
    outputLength === OutputLengthMode.LONG_FORM
      ? `OUTPUT LENGTH — LONG FORM (Comprehensive In-Depth Coverage):
- Produce comprehensive, thorough, multi-paragraph long-form coverage preserving all verified background, context, actor statements, and nuances present in the source (without inventing any outside facts).
- MANDATORY 3 HASHTAGS: End the final line of your output with EXACTLY 3 relevant SEO hashtags separated by spaces (e.g., #MizzimaNews #Myanmar #မြန်မာသတင်း). Never output fewer or more than 3 hashtags.
- MANDATORY SENSITIVE CONTENT DISCLAIMERS: Carefully inspect the source for ANY mention of violence, suicide/self-harm, murder/homicide, graphic violence, or cases involving children (child abuse, child casualties, child suicide). If ANY apply, you MUST place the appropriate Burmese "သတိပေးချက် - ..." ethical disclaimer at the VERY TOP of the output (before the headline/lead), protect child identities, and NEVER describe suicide methods or gratuitous gore.`
      : `OUTPUT LENGTH — STANDARD:
- Produce a crisp, well-paced standard newsroom length suitable for immediate publication or short broadcast delivery.
- MANDATORY SENSITIVE CONTENT CHECK: If the source involves violence, suicide/self-harm, murder, graphic violence, or child harm/victimization, ALWAYS place a clear Burmese "သတိပေးချက် - ..." ethical disclaimer at the very top, protect child privacy, and avoid graphic suicide method details.`;

  switch (contentStyle) {
    case ContentStyleType.TYPE_1_LITERAL:
      return `PROCESSING FORMAT — TYPE-1: LITERAL ENGLISH-TO-BURMESE TRANSLATION (Natural Burmese, No Misleading Meaning & Zero Fact Omission):
- Translate the source English text faithfully and accurately into natural, grammatical journalistic ${LANGUAGE_BURMESE} (proper Burmese SOV sentence flow without awkward word-for-word translationese).
- STRICT FIDELITY RULE: Preserve EVERY single fact, number, date, location, attribution, direct quote, and qualifier from the original content—do NOT summarize away facts, distort intent, soften/exaggerate claims, or omit details.
- HONORIFIC & NAME RULE: Use 'ဦး', 'ဒေါ်', 'ကို', 'မ' ONLY in front of Myanmar/Burmese personal names; NEVER place 'ဦး', 'ဒေါ်', 'ကို', or 'မ' in front of international/foreign names. NEVER add, guess, or insert any personal name that does not appear in the original source text.
- Apply Mizzima House Style for political terms ('စစ်ကော်မရှင်တပ်'/'စစ်အုပ်စုတပ်', 'ကရင်နီပြည်နယ်'), first-mention EAO/party expansions, 'တ' instead of 'တစ်', and decimal 'ဒသမ' formatting.
${longFormMandate}`;

    case ContentStyleType.TYPE_3_LIVE_EVENT:
      return `PROCESSING FORMAT — TYPE-3: LIVE EVENT REPORTING STYLE (Natural Disasters & Major Events):
- Write in urgent, clear, real-time LIVE Event Reporting style suited for Natural Disasters (earthquakes, cyclones, floods, landslides) and Major Events (breaking summits, mass displacement, clashes, emergency briefings).
- Lead immediately with the active current status, affected location(s), confirmed casualty/damage figures (greater loss first), official or rescue agency alerts, and ongoing emergency developments.
- Keep updates vivid, factual, strictly sourced, and immediately scannable for audiences following a developing crisis or major event—never invent unverified emergency numbers or add personal names not in the source, and NEVER put 'ဦး'/'ဒေါ်'/'ကို'/'မ' before international names.
${longFormMandate}`;

    case ContentStyleType.TYPE_2_MIZZIMA_REPORTING:
    default:
      return `PROCESSING FORMAT — TYPE-2: MIZZIMA NEWS REPORTING FORMAT (Simplified & Audience-Friendly):
- Recompose the translated/source material into polished, natural Mizzima News Reporting format.
- Simplify dense, bureaucratic, technical, legal, or diplomatic phrasing into clear, idiomatic, easily understandable ${LANGUAGE_BURMESE} prose so general readers or viewers grasp the story effortlessly—while retaining 100% factual accuracy and Mizzima In-House Style compliance (using 'ဦး'/'ဒေါ်'/'ကို'/'မ' ONLY for Burmese names—never international names—and never adding names absent from the source).
${longFormMandate}`;
  }
};

const getEnglishContentTypeInstruction = (contentType: ScriptType): string => {
  if (contentType === ScriptType.VIDEO_VOICEOVER) {
    return `CONTENT TYPE — VIDEO VOICE-OVER SCRIPT (${LANGUAGE_ENGLISH} Broadcast Script):
Write a broadcast-ready spoken ${LANGUAGE_ENGLISH} voice-over narration script tailored for international video news reporting:
1. Open with a sharp, spoken broadcast hook summarizing the core event clearly.
2. Use crisp, conversational, active-voice sentences easy to read aloud—keeping 'U'/'Daw'/'Ko'/'Ma' ONLY on Myanmar/Burmese names (never on international names), never inventing unstated names, and expanding EAO/party acronyms on first mention.
3. Separate smooth narration paragraphs by double line breaks without stage labels ("VO:", "Scene 1:") or Markdown symbols (*, #).`;
  }

  return `CONTENT TYPE — NEWS POST (${LANGUAGE_ENGLISH} Publication Article):
Write a publication-ready ${LANGUAGE_ENGLISH} news report following AP & Mizzima English Desk standards:
1. Begin with a crisp, objective English headline (use digits for numbers, single quotes ' ' if quoting, never start with 'Why', never include ordinary private names).
2. Follow immediately with an active-voice inverted-pyramid lead paragraph covering WHO, WHAT, WHEN, WHERE, and WHY with clear attribution.
3. Organize supporting facts, verified direct quotes, casualty/impact figures, and background context into clean journalistic paragraphs separated by double line breaks without Markdown symbols (*, #) or section labels.`;
};

const getEnglishStyleInstruction = (
  englishStyle: EnglishTranslationStyle,
  contentType: ScriptType,
  outputLength: OutputLengthMode
): string => {
  const longFormMandate =
    outputLength === OutputLengthMode.LONG_FORM
      ? `OUTPUT LENGTH — LONG FORM (Comprehensive In-Depth English Coverage):
- Produce comprehensive, multi-paragraph coverage preserving all verified background, context, actor statements, and nuances present in the source without inventing outside facts.
- MANDATORY 3 HASHTAGS: End the final line of your output with EXACTLY 3 relevant English SEO hashtags separated by spaces (e.g., #MizzimaNews #Myanmar #BreakingNews). Never output fewer or more than 3 hashtags.
- MANDATORY SENSITIVE CONTENT CHECK: If the source involves violence, suicide/self-harm, murder/homicide, graphic violence, or child harm/victimization, place a concise English "Content Warning - ..." disclaimer at the VERY TOP of the output, protect child identities, and NEVER describe suicide methods or gratuitous gore.`
      : `OUTPUT LENGTH — STANDARD:
- Produce a crisp, well-paced standard newsroom length suitable for immediate publication or short broadcast delivery.
- MANDATORY SENSITIVE CONTENT CHECK: If the source involves violence, suicide/self-harm, murder/homicide, graphic violence, or child harm/victimization, place a concise English "Content Warning - ..." disclaimer at the very top, protect child privacy, and avoid graphic suicide method details.`;

  if (englishStyle === EnglishTranslationStyle.LITERAL_ENGLISH) {
    return `PROCESSING FORMAT — LITERAL BURMESE-TO-ENGLISH TRANSLATION (100% Factual Fidelity, Clause-by-Clause):
- Translate the Burmese source text faithfully and accurately sentence-by-sentence / clause-by-clause into clear, grammatical ${LANGUAGE_ENGLISH} without summarizing, embellishing, or omitting any fact, number, date, location, attribution, qualifier, or quote.
- Preserve the original sequence of information and nuance while ensuring natural, readable English grammar (avoid awkward broken syntax while keeping literal accuracy).
- HONORIFIC & NAME RULE: Retain 'U', 'Daw', 'Ko', 'Ma' ONLY for Myanmar/Burmese personal names; NEVER place them in front of international/foreign names. NEVER add any name not present in the Burmese source text.
- Apply Mizzima English terminology ('junta forces', 'the military junta', 'Karenni State', expanded EAO/party acronyms on first mention) and standardized glossary spellings.
${longFormMandate}`;
  }

  return `PROCESSING FORMAT — JOURNALIST WRITING STYLE (Mizzima English / AP Newsroom Standard):
- Recompose the Burmese source material into polished, authoritative international journalism in ${LANGUAGE_ENGLISH} (inverted-pyramid news structure for News Post, or crisp broadcast narration for Video Voice-Over).
- Transform Burmese sentence flow into tight, active-voice English AP/Mizzima newsroom prose—putting the actor and key news action first, clarifying attributions, and making complex local political/military context immediately intelligible to international readers.
- HONORIFIC & NAME RULE: Retain 'U', 'Daw', 'Ko', 'Ma' ONLY for Myanmar/Burmese personal names; NEVER place them in front of international/foreign names. NEVER add any name not present in the Burmese source text.
- Apply Mizzima English political/EAO terminology ('junta forces', 'the military junta', 'Karenni State', first-mention expanded EAO/party acronyms) and standardized House Style Glossary spellings.
${contentType === ScriptType.VIDEO_VOICEOVER ? '- Ensure broadcast rhythm is clean and conversational.' : ''}
${longFormMandate}`;
};

const parseApiErrorMessage = async (
  response: Response,
  fallbackMessage: string
): Promise<string> => {
  try {
    const err = await response.json();
    if (err && typeof err.error === 'string' && err.error.trim()) {
      return err.error;
    }
  } catch {
    // Non-JSON error body
  }
  return `${fallbackMessage} (HTTP ${response.status})`;
};

export const fetchAndCleanUrlContent = async (url: string): Promise<string> => {
  const response = await fetch('/api/scrape-url', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      url,
      preferredModel: getPreferredModelPayload(),
    }),
  });
  if (!response.ok) {
    const msg = await parseApiErrorMessage(response, UI_STRINGS_MY.ERROR_URL_FETCH_CLEAN);
    const err = new Error(msg) as Error & { code?: string };
    err.code = response.status === 422 ? 'URL_FETCH_BLOCKED' : 'URL_FETCH_ERROR';
    throw err;
  }
  const data = await response.json();
  return (data.title ? data.title + '\n\n' : '') + data.content;
};

const generateScriptInternal = async (
  prompt: string,
  useSearchGrounding: boolean = false,
  systemInstruction: string = SYSTEM_INSTRUCTION_SCRIPT_WRITER_BURMESE
): Promise<GeneratedScriptResponse> => {
  const cachePayload = { prompt, useSearchGrounding, systemInstruction, styleVersion: 'mizzima-v7' };
  const cacheKey = await generateCacheKey(cachePayload);
  const cached = getFromCache<GeneratedScriptResponse>(cacheKey);
  if (cached) {
    return { ...cached, fromCache: true };
  }

  const response = await fetch('/api/generate-script', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      prompt,
      useSearchGrounding,
      systemInstruction,
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) {
    throw new Error(
      await parseApiErrorMessage(response, UI_STRINGS_MY.ERROR_GENERATING_SCRIPT)
    );
  }

  const result = await response.json();
  setInCache(cacheKey, result);
  return result;
};

interface LiteralTranslationResult {
  translatedText: string;
  modelInfo?: ModelFailoverInfo;
  translationEngineInfo?: TranslationFailoverInfo;
}

const translateEnglishToLiteralBurmese = async (
  englishText: string,
  customGlossary?: BurmeseGlossaryEntry[]
): Promise<LiteralTranslationResult> => {
  const glossaryBlock = formatCustomGlossaryPrompt(customGlossary);
  const cachePayload = {
    englishText,
    glossaryBlock,
    preferredTranslationEngine: activePreferredTranslationEngine,
    purpose: 'literal-en-my-v9',
  };
  const cacheKey = await generateCacheKey(cachePayload);
  const cached = getFromCache<LiteralTranslationResult | string>(cacheKey);
  if (cached) {
    if (typeof cached === 'string') {
      return { translatedText: cached };
    }
    return cached;
  }

  const response = await fetch('/api/translate', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      sourceText: englishText,
      sourceLang: 'en',
      targetLang: 'my',
      text: `Translate the following English content into natural, grammatical, accurate Burmese without omitting any facts or distorting any meaning. IMPORTANT: Use 'ဦး', 'ဒေါ်', 'ကို', 'မ' ONLY for Myanmar/Burmese personal names (never in front of international/foreign names), and do NOT add any names that do not appear in the original English text:\n\n"""\n${englishText}\n"""`,
      systemInstruction: `${SYSTEM_INSTRUCTION_TRANSLATOR_EN_TO_MY}${glossaryBlock}`,
      preferredModel: getPreferredModelPayload(),
      preferredTranslationEngine: activePreferredTranslationEngine,
    }),
  });
  if (!response.ok) {
    throw new Error(
      await parseApiErrorMessage(response, UI_STRINGS_MY.ERROR_TRANSLATING_CONTENT)
    );
  }
  const data = await response.json();
  const result: LiteralTranslationResult = {
    translatedText: data.translatedText,
    modelInfo: data.modelInfo,
    translationEngineInfo: data.translationEngineInfo,
  };
  setInCache(cacheKey, result);
  return result;
};

const translateBurmeseToLiteralEnglish = async (
  burmeseText: string,
  customGlossary?: BurmeseGlossaryEntry[]
): Promise<LiteralTranslationResult> => {
  const glossaryBlock = formatCustomGlossaryPrompt(customGlossary);
  const cachePayload = {
    burmeseText,
    glossaryBlock,
    preferredTranslationEngine: activePreferredTranslationEngine,
    purpose: 'literal-my-en-v3',
  };
  const cacheKey = await generateCacheKey(cachePayload);
  const cached = getFromCache<LiteralTranslationResult | string>(cacheKey);
  if (cached) {
    if (typeof cached === 'string') {
      return { translatedText: cached };
    }
    return cached;
  }

  const response = await fetch('/api/translate', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      sourceText: burmeseText,
      sourceLang: 'my',
      targetLang: 'en',
      text: `Translate the following Burmese content into accurate, grammatical literal English sentence-by-sentence without omitting any facts or distorting any meaning. IMPORTANT: Retain 'U', 'Daw', 'Ko', 'Ma' ONLY for Myanmar/Burmese personal names (never in front of international/foreign names), and do NOT add any names absent from the original Burmese text:\n\n"""\n${burmeseText}\n"""`,
      systemInstruction: `${SYSTEM_INSTRUCTION_TRANSLATOR_MY_TO_EN}${glossaryBlock}`,
      preferredModel: getPreferredModelPayload(),
      preferredTranslationEngine: activePreferredTranslationEngine,
    }),
  });
  if (!response.ok) {
    throw new Error(
      await parseApiErrorMessage(response, UI_STRINGS_MY.ERROR_TRANSLATING_CONTENT)
    );
  }
  const data = await response.json();
  const result: LiteralTranslationResult = {
    translatedText: data.translatedText,
    modelInfo: data.modelInfo,
    translationEngineInfo: data.translationEngineInfo,
  };
  setInCache(cacheKey, result);
  return result;
};

export const generateNewsContent = async (params: {
  inputMode: InputMode;
  sourceValue: string;
  contentType: ScriptType;
  contentStyle: ContentStyleType;
  outputLength: OutputLengthMode;
  outputLanguage?: OutputLanguageMode;
  englishStyle?: EnglishTranslationStyle;
  customGlossary?: BurmeseGlossaryEntry[];
}): Promise<GeneratedScriptResponse> => {
  const {
    inputMode,
    sourceValue,
    contentType,
    contentStyle,
    outputLength,
    outputLanguage = OutputLanguageMode.BURMESE,
    englishStyle = EnglishTranslationStyle.JOURNALIST_STYLE,
    customGlossary,
  } = params;
  const rawSourceText =
    inputMode === InputMode.URL ? await fetchAndCleanUrlContent(sourceValue) : sourceValue.trim();

  const glossaryBlock = formatCustomGlossaryPrompt(customGlossary);

  if (outputLanguage === OutputLanguageMode.ENGLISH) {
    let referenceLiteralEnglish: string | undefined = undefined;
    let translationModelInfo: ModelFailoverInfo | undefined = undefined;
    let translationEngineInfo: TranslationFailoverInfo | undefined = undefined;

    const shouldRunLiteralPass =
      englishStyle === EnglishTranslationStyle.JOURNALIST_STYLE ||
      activePreferredTranslationEngine === 'openai_free' ||
      (activePreferredTranslationEngine === 'auto' && activeOpenAITranslateConfigured);

    if (shouldRunLiteralPass) {
      const translationResult = await translateBurmeseToLiteralEnglish(rawSourceText, customGlossary);
      referenceLiteralEnglish = translationResult.translatedText;
      translationModelInfo = translationResult.modelInfo;
      translationEngineInfo = translationResult.translationEngineInfo;
    } else {
      translationEngineInfo = {
        engineUsed: 'gemini',
        engineLabel: 'Gemini Direct',
        switched: false,
      };
    }

    const englishTypeInstr = getEnglishContentTypeInstruction(contentType);
    const englishStyleInstr = getEnglishStyleInstruction(englishStyle, contentType, outputLength);

    const prompt = `Produce the requested ${LANGUAGE_ENGLISH} newsroom output strictly from the provided source content below.

${englishTypeInstr}

${englishStyleInstr}

${
  referenceLiteralEnglish
    ? `Original Source Text:\n"""\n${rawSourceText}\n"""\n\nFaithful Literal English Translation (Reference):\n"""\n${referenceLiteralEnglish}\n"""`
    : `Original Source Text:\n"""\n${rawSourceText}\n"""`
}`;

    const systemInstr =
      englishStyle === EnglishTranslationStyle.LITERAL_ENGLISH
        ? `${SYSTEM_INSTRUCTION_TRANSLATOR_MY_TO_EN}${glossaryBlock}`
        : `${SYSTEM_INSTRUCTION_SCRIPT_WRITER_ENGLISH}${glossaryBlock}`;

    const scriptResponse = await generateScriptInternal(prompt, false, systemInstr);

    let finalScript = scriptResponse.script;

    if (inputMode === InputMode.URL) {
      try {
        const urlObj = new URL(sourceValue);
        const mediaName = urlObj.hostname.replace(/^www\./, '');
        finalScript += `\n\n---\nOriginal Source: ${mediaName}`;
      } catch {
        // Ignore malformed hostname formatting
      }
    }

    return {
      script: finalScript,
      intermediateTranslation: referenceLiteralEnglish,
      sources: scriptResponse.sources,
      fromCache: scriptResponse.fromCache,
      modelInfo: scriptResponse.modelInfo || translationModelInfo,
      translationEngineInfo,
      outputLanguage: OutputLanguageMode.ENGLISH,
    };
  }

  const isSourceBurmese = containsMostlyBurmese(rawSourceText);
  let referenceLiteralTranslation: string | undefined = undefined;
  let translationModelInfo: ModelFailoverInfo | undefined = undefined;
  let translationEngineInfo: TranslationFailoverInfo | undefined = undefined;

  if (!isSourceBurmese) {
    const translationResult = await translateEnglishToLiteralBurmese(rawSourceText, customGlossary);
    referenceLiteralTranslation = translationResult.translatedText;
    translationModelInfo = translationResult.modelInfo;
    translationEngineInfo = translationResult.translationEngineInfo;
  }

  const contentTypeInstr = getContentTypeInstruction(contentType);
  const contentStyleInstr = getContentStyleInstruction(contentStyle, outputLength);

  // If Type-1 literal translation AND English source AND News Post & Standard/Long Form:
  // Generate polished output grounded in BOTH original English and literal Burmese translation so zero facts are lost.
  const prompt = `Produce the requested ${LANGUAGE_BURMESE} newsroom output strictly from the provided source content below.

${contentTypeInstr}

${contentStyleInstr}

${
  !isSourceBurmese
    ? `Original English Source Text:\n"""\n${rawSourceText}\n"""\n\nFaithful Literal Burmese Translation (Reference):\n"""\n${referenceLiteralTranslation}\n"""`
    : `Original Burmese Source Text:\n"""\n${rawSourceText}\n"""`
}`;

  const scriptResponse = await generateScriptInternal(
    prompt,
    false,
    `${SYSTEM_INSTRUCTION_SCRIPT_WRITER_BURMESE}${glossaryBlock}`
  );

  let finalScript = scriptResponse.script;

  if (inputMode === InputMode.URL) {
    try {
      const urlObj = new URL(sourceValue);
      const mediaName = urlObj.hostname.replace(/^www\./, '');
      finalScript += `\n\n---\n${UI_STRINGS_MY.ORIGINAL_SOURCE_LABEL}: ${mediaName}`;
    } catch {
      // Ignore malformed hostname formatting
    }
  }

  return {
    script: finalScript,
    intermediateTranslation: referenceLiteralTranslation,
    sources: scriptResponse.sources,
    fromCache: scriptResponse.fromCache,
    modelInfo: scriptResponse.modelInfo || translationModelInfo,
    translationEngineInfo,
    outputLanguage: OutputLanguageMode.BURMESE,
  };
};

export const resolveContentForSeoTools = async (
  inputMode: InputMode,
  sourceValue: string,
  generatedScript?: string | null
): Promise<string> => {
  if (generatedScript && generatedScript.trim().length > 0) {
    return generatedScript.split(/\n\n---\n/)[0];
  }
  if (inputMode === InputMode.URL) {
    return await fetchAndCleanUrlContent(sourceValue);
  }
  return sourceValue.trim();
};

export const generateNewsTitles = async (
  contentText: string,
  customGlossary?: BurmeseGlossaryEntry[],
  outputLanguage: OutputLanguageMode = OutputLanguageMode.BURMESE
): Promise<NewsTitleGeneratorResult> => {
  const customRulesText = formatCustomGlossaryPrompt(customGlossary);
  const cachePayload = { contentText, customRulesText, outputLanguage, purpose: 'titles-v8' };
  const cacheKey = await generateCacheKey(cachePayload);
  const cached = getFromCache<NewsTitleGeneratorResult>(cacheKey);
  if (cached) return cached;

  const response = await fetch('/api/generate-titles', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      content: contentText,
      customRulesText,
      outputLanguage,
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) {
    throw new Error(
      await parseApiErrorMessage(response, 'SEO News Titles generation failed')
    );
  }

  const data = await response.json();
  const resultWithModel: NewsTitleGeneratorResult = {
    ...data.titlesResult,
    modelInfo: data.modelInfo,
  };
  setInCache(cacheKey, resultWithModel);
  return resultWithModel;
};

export const generateNewsBulletins = async (
  contentText: string,
  customGlossary?: BurmeseGlossaryEntry[],
  outputLanguage: OutputLanguageMode = OutputLanguageMode.BURMESE
): Promise<NewsBulletinsGeneratorResult> => {
  const customRulesText = formatCustomGlossaryPrompt(customGlossary);
  const cachePayload = { contentText, customRulesText, outputLanguage, purpose: 'bulletins-v8' };
  const cacheKey = await generateCacheKey(cachePayload);
  const cached = getFromCache<NewsBulletinsGeneratorResult>(cacheKey);
  if (cached) return cached;

  const response = await fetch('/api/generate-bulletins', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      content: contentText,
      customRulesText,
      outputLanguage,
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) {
    throw new Error(
      await parseApiErrorMessage(response, 'SEO News Bulletins generation failed')
    );
  }

  const data = await response.json();
  const resultWithModel: NewsBulletinsGeneratorResult = {
    ...data.bulletinsResult,
    modelInfo: data.modelInfo,
  };
  setInCache(cacheKey, resultWithModel);
  return resultWithModel;
};

export const extractKeywords = async (
  scriptText: string,
  outputLanguage: OutputLanguageMode = OutputLanguageMode.BURMESE
): Promise<string[]> => {
  const targetLang = outputLanguage === OutputLanguageMode.ENGLISH ? LANGUAGE_ENGLISH : LANGUAGE_BURMESE;
  const prompt = `Based on the following news script, generate exactly 3 relevant keywords in ${targetLang}. List only the keywords, separated by commas.

News Script:
"""
${scriptText}
"""

Keywords:`;

  const response = await fetch('/api/generate-script', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      prompt,
      systemInstruction: `You are an AI assistant that extracts relevant keywords in ${targetLang} from text. Respond only with the 3 keywords separated by commas.`,
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) return [];
  const data = await response.json();
  const keywordsText = data.script;
  if (!keywordsText) return [];
  return keywordsText
    .split(',')
    .map((kw: string) => kw.trim())
    .filter((kw: string) => kw.length > 0)
    .slice(0, 3);
};

export const proofreadScript = async (
  originalScript: string,
  customGlossary?: BurmeseGlossaryEntry[],
  outputLanguage: OutputLanguageMode = OutputLanguageMode.BURMESE
): Promise<string> => {
  const customRulesText = formatCustomGlossaryPrompt(customGlossary);
  const cachePayload = { originalScript, customRulesText, outputLanguage, purpose: 'proofread-mizzima-v8' };
  const cacheKey = await generateCacheKey(cachePayload);
  const cached = getFromCache<string>(cacheKey);
  if (cached) {
    return cached;
  }

  const response = await fetch('/api/proofread', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      script: originalScript,
      customRulesText,
      outputLanguage,
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) {
    throw new Error(
      await parseApiErrorMessage(response, UI_STRINGS_MY.ERROR_PROOFREADING_SCRIPT)
    );
  }

  const data = await response.json();
  setInCache(cacheKey, data.editedScript);
  return data.editedScript;
};

export const generateSEOMetadata = async (
  scriptText: string,
  outputLanguage: OutputLanguageMode = OutputLanguageMode.BURMESE
): Promise<GeneratedScriptResponse['seoData']> => {
  const cachePayload = { scriptText, outputLanguage, purpose: 'seo-v6' };
  const cacheKey = await generateCacheKey(cachePayload);
  const cached = getFromCache<GeneratedScriptResponse['seoData']>(cacheKey);
  if (cached) {
    return cached;
  }

  const response = await fetch('/api/generate-seo', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      script: scriptText,
      outputLanguage,
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response, 'SEO generation failed'));
  }

  const data = await response.json();
  setInCache(cacheKey, data.seoData);
  return data.seoData;
};

export const categorizeNews = async (
  scriptText: string,
  outputLanguage: OutputLanguageMode = OutputLanguageMode.BURMESE
): Promise<string> => {
  const cachePayload = { scriptText, outputLanguage, purpose: 'categorization-v6' };
  const cacheKey = await generateCacheKey(cachePayload);
  const cached = getFromCache<string>(cacheKey);
  if (cached) {
    return cached;
  }

  const response = await fetch('/api/categorize-news', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      script: scriptText,
      outputLanguage,
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response, 'Categorization failed'));
  }

  const data = await response.json();
  setInCache(cacheKey, data.category);
  return data.category;
};
