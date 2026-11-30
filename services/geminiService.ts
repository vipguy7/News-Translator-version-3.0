import {
  SYSTEM_INSTRUCTION_TRANSLATOR_EN_TO_MY,
  SYSTEM_INSTRUCTION_SCRIPT_WRITER_BURMESE,
  LANGUAGE_BURMESE,
  UI_STRINGS_MY,
} from '../constants';
import {
  BurmeseGlossaryEntry,
  ContentStyleType,
  GeneratedScriptResponse,
  InputMode,
  ModelFailoverInfo,
  ModelHealthSnapshot,
  NewsBulletinsGeneratorResult,
  NewsTitleGeneratorResult,
  OutputLengthMode,
  PreferredModelOption,
  ScriptType,
} from '../types';
import { generateCacheKey, getFromCache, setInCache } from './cacheService';

let activeCustomApiKey: string | undefined = undefined;
let activePreferredModel: PreferredModelOption = 'auto';

export const setCustomApiKeyForGemini = (key?: string) => {
  activeCustomApiKey = key;
};

export const setPreferredGeminiModel = (model: PreferredModelOption) => {
  activePreferredModel = model;
};

export const getPreferredGeminiModel = (): PreferredModelOption => activePreferredModel;

const getPreferredModelPayload = (): string | undefined =>
  activePreferredModel === 'auto' ? undefined : activePreferredModel;

export const fetchModelHealthPool = async (): Promise<ModelHealthSnapshot[]> => {
  try {
    const response = await fetch('/api/model-health');
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.models) ? data.models : [];
  } catch {
    return [];
  }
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
2. Use crisp, breathable spoken sentences that sound natural when read aloud by a video journalist—avoid dense multi-clause legalistic sentences or unreadable parenthetical clutter while keeping full Mizzima honorifics and required first-mention full organization names + acronyms.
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
      return `PROCESSING FORMAT — TYPE-1: LITERAL ENGLISH-TO-BURMESE TRANSLATION (No Misleading Meaning & Zero Fact Omission):
- Translate the source English text literally and faithfully into accurate, grammatical ${LANGUAGE_BURMESE}.
- STRICT RULE: Preserve EVERY single fact, number, date, location, attribution, direct quote, and qualifier from the original content—do NOT summarize away facts, distort intent, soften/exaggerate claims, or omit details.
- Apply Mizzima House Style for Burmese personal honorifics on every mention, political terms ('စစ်ကော်မရှင်တပ်'/'စစ်အုပ်စုတပ်', 'ကရင်နီပြည်နယ်'), first-mention EAO/party expansions, 'တ' instead of 'တစ်', and decimal 'ဒသမ' formatting.
${longFormMandate}`;

    case ContentStyleType.TYPE_3_LIVE_EVENT:
      return `PROCESSING FORMAT — TYPE-3: LIVE EVENT REPORTING STYLE (Natural Disasters & Major Events):
- Write in urgent, clear, real-time LIVE Event Reporting style suited for Natural Disasters (earthquakes, cyclones, floods, landslides) and Major Events (breaking summits, mass displacement, clashes, emergency briefings).
- Lead immediately with the active current status, affected location(s), confirmed casualty/damage figures (greater loss first), official or rescue agency alerts, and ongoing emergency developments.
- Keep updates vivid, factual, strictly sourced, and immediately scannable for audiences following a developing crisis or major event—never invent unverified emergency numbers.
${longFormMandate}`;

    case ContentStyleType.TYPE_2_MIZZIMA_REPORTING:
    default:
      return `PROCESSING FORMAT — TYPE-2: MIZZIMA NEWS REPORTING FORMAT (Simplified & Audience-Friendly):
- Recompose the translated/source material into polished Mizzima News Reporting format.
- Simplify dense, bureaucratic, technical, legal, or diplomatic phrasing into clear, natural, easily understandable ${LANGUAGE_BURMESE} prose so general readers or viewers grasp the story effortlessly—while retaining 100% factual accuracy and Mizzima In-House Style compliance.
${longFormMandate}`;
  }
};

export const fetchAndCleanUrlContent = async (url: string): Promise<string> => {
  const response = await fetch('/api/scrape-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || UI_STRINGS_MY.ERROR_URL_FETCH_CLEAN);
  }
  const data = await response.json();
  return (data.title ? data.title + '\n\n' : '') + data.content;
};

const generateScriptInternal = async (
  prompt: string,
  useSearchGrounding: boolean = false,
  systemInstruction: string = SYSTEM_INSTRUCTION_SCRIPT_WRITER_BURMESE
): Promise<GeneratedScriptResponse> => {
  const cachePayload = { prompt, useSearchGrounding, systemInstruction, styleVersion: 'mizzima-v5' };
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
    const err = await response.json();
    throw new Error(err.error || UI_STRINGS_MY.ERROR_GENERATING_SCRIPT);
  }

  const result = await response.json();
  setInCache(cacheKey, result);
  return result;
};

const translateEnglishToLiteralBurmese = async (
  englishText: string,
  customGlossary?: BurmeseGlossaryEntry[]
): Promise<{ translatedText: string; modelInfo?: ModelFailoverInfo }> => {
  const glossaryBlock = formatCustomGlossaryPrompt(customGlossary);
  const cachePayload = { englishText, glossaryBlock, purpose: 'literal-en-my-v5' };
  const cacheKey = await generateCacheKey(cachePayload);
  const cached = getFromCache<string>(cacheKey);
  if (cached) return { translatedText: cached };

  const response = await fetch('/api/translate', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      text: `Translate the following English content literally into Burmese without omitting any facts or distorting any meaning:\n\n"""\n${englishText}\n"""`,
      systemInstruction: `${SYSTEM_INSTRUCTION_TRANSLATOR_EN_TO_MY}${glossaryBlock}`,
      preferredModel: getPreferredModelPayload(),
    }),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || UI_STRINGS_MY.ERROR_TRANSLATING_CONTENT);
  }
  const data = await response.json();
  setInCache(cacheKey, data.translatedText);
  return { translatedText: data.translatedText, modelInfo: data.modelInfo };
};

export const generateNewsContent = async (params: {
  inputMode: InputMode;
  sourceValue: string;
  contentType: ScriptType;
  contentStyle: ContentStyleType;
  outputLength: OutputLengthMode;
  customGlossary?: BurmeseGlossaryEntry[];
}): Promise<GeneratedScriptResponse> => {
  const { inputMode, sourceValue, contentType, contentStyle, outputLength, customGlossary } = params;
  const rawSourceText =
    inputMode === InputMode.URL ? await fetchAndCleanUrlContent(sourceValue) : sourceValue.trim();

  const isSourceBurmese = containsMostlyBurmese(rawSourceText);
  let referenceLiteralTranslation: string | undefined = undefined;
  let translationModelInfo: ModelFailoverInfo | undefined = undefined;

  if (!isSourceBurmese) {
    const translationResult = await translateEnglishToLiteralBurmese(rawSourceText, customGlossary);
    referenceLiteralTranslation = translationResult.translatedText;
    translationModelInfo = translationResult.modelInfo;
  }

  const glossaryBlock = formatCustomGlossaryPrompt(customGlossary);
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
  customGlossary?: BurmeseGlossaryEntry[]
): Promise<NewsTitleGeneratorResult> => {
  const customRulesText = formatCustomGlossaryPrompt(customGlossary);
  const cachePayload = { contentText, customRulesText, purpose: 'titles-v5' };
  const cacheKey = await generateCacheKey(cachePayload);
  const cached = getFromCache<NewsTitleGeneratorResult>(cacheKey);
  if (cached) return cached;

  const response = await fetch('/api/generate-titles', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      content: contentText,
      customRulesText,
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'SEO News Titles generation failed');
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
  customGlossary?: BurmeseGlossaryEntry[]
): Promise<NewsBulletinsGeneratorResult> => {
  const customRulesText = formatCustomGlossaryPrompt(customGlossary);
  const cachePayload = { contentText, customRulesText, purpose: 'bulletins-v5' };
  const cacheKey = await generateCacheKey(cachePayload);
  const cached = getFromCache<NewsBulletinsGeneratorResult>(cacheKey);
  if (cached) return cached;

  const response = await fetch('/api/generate-bulletins', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      content: contentText,
      customRulesText,
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'SEO News Bulletins generation failed');
  }

  const data = await response.json();
  const resultWithModel: NewsBulletinsGeneratorResult = {
    ...data.bulletinsResult,
    modelInfo: data.modelInfo,
  };
  setInCache(cacheKey, resultWithModel);
  return resultWithModel;
};

export const extractKeywords = async (scriptText: string): Promise<string[]> => {
  const prompt = `Based on the following news script in ${LANGUAGE_BURMESE}, generate exactly 3 relevant keywords in ${LANGUAGE_BURMESE}. List only the keywords, separated by commas.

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
      systemInstruction: `You are an AI assistant that extracts relevant keywords from text. Respond only with the keywords.`,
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
  customGlossary?: BurmeseGlossaryEntry[]
): Promise<string> => {
  const customRulesText = formatCustomGlossaryPrompt(customGlossary);
  const cachePayload = { originalScript, customRulesText, purpose: 'proofread-mizzima-v5' };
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
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || UI_STRINGS_MY.ERROR_PROOFREADING_SCRIPT);
  }

  const data = await response.json();
  setInCache(cacheKey, data.editedScript);
  return data.editedScript;
};

export const generateSEOMetadata = async (
  scriptText: string
): Promise<GeneratedScriptResponse['seoData']> => {
  const cachePayload = { scriptText, purpose: 'seo-v5' };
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
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'SEO generation failed');
  }

  const data = await response.json();
  setInCache(cacheKey, data.seoData);
  return data.seoData;
};

export const categorizeNews = async (scriptText: string): Promise<string> => {
  const cachePayload = { scriptText, purpose: 'categorization-v5' };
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
      preferredModel: getPreferredModelPayload(),
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Categorization failed');
  }

  const data = await response.json();
  setInCache(cacheKey, data.category);
  return data.category;
};
