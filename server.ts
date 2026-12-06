import fs from 'fs';
import dns from 'node:dns/promises';
import net from 'node:net';
import express from 'express';
import path from 'path';
import cors from 'cors';
import 'dotenv/config';
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';

import { 
    SYSTEM_INSTRUCTION_PROOFREADER,
    SYSTEM_INSTRUCTION_ENGLISH_COPY_EDITOR,
    SYSTEM_INSTRUCTION_SEO_OPTIMIZER,
    SYSTEM_INSTRUCTION_TITLE_GENERATOR,
    SYSTEM_INSTRUCTION_BULLETINS_GENERATOR,
    SYSTEM_INSTRUCTION_CATEGORIZER,
} from './constants.js';
import {
    generateContentWithAutoFailover,
    getPoolHealthSnapshot,
} from './server/geminiModelManager.js';
import {
    diagnoseOpenAITranslate,
    getOpenAITranslateHealthSnapshot,
    isOpenAITranslateConfigured,
    isOpenAITranslateInCooldown,
    translateWithOpenAI,
} from './server/openaiTranslateService.js';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));

  // Helper for Gemini API
  const getAiClient = (req: express.Request) => {
    const customKey = req.headers['x-custom-gemini-key'];
    const apiKey = (typeof customKey === 'string' && customKey.trim()) 
      ? customKey.trim() 
      : (process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : undefined);

    if (!apiKey) {
      throw new Error('Gemini API Key မတွေ့ရှိပါ။ ကျေးဇူးပြု၍ Settings (ညာဘက်အပေါ်ဒေါင့်) တွင် သင့်ကိုယ်ပိုင် Gemini API Key ကို ထည့်သွင်းသိမ်းဆည်းပေးပါ သို့မဟုတ် GEMINI_API_KEY စနစ်ကီးကို သတ်မှတ်ပေးပါ။ (No Gemini API Key supplied. Please enter your Gemini API Key in Settings or set GEMINI_API_KEY in the environment.)');
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  };

  // API Routes

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', port: PORT });
  });

  app.get('/api/model-health', (_req, res) => {
    res.json({
      models: getPoolHealthSnapshot(),
      translationEngine: getOpenAITranslateHealthSnapshot(),
    });
  });

  app.post('/api/generate-script', async (req, res) => {
    try {
      const { prompt, useSearchGrounding, systemInstruction, preferredModel } = req.body;
      const ai = getAiClient(req);

      const tools: any[] = [];
      if (useSearchGrounding) {
        tools.push({ googleSearch: {} });
      }

      const { response, modelInfo } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            systemInstruction: systemInstruction,
            tools: tools.length > 0 ? tools : undefined,
          },
        },
        { preferredModel }
      );

      const text = response.text || '';

      let sources = undefined;
      const candidate = (response as any).candidates?.[0];
      if (candidate?.groundingMetadata?.groundingChunks) {
        sources = candidate.groundingMetadata.groundingChunks;
      }

      res.json({ script: text, sources, modelInfo });
    } catch (error: any) {
      console.error('Error in /api/generate-script:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/translate', async (req, res) => {
    try {
      const {
        text,
        sourceText,
        sourceLang,
        targetLang,
        systemInstruction,
        preferredModel,
        preferredTranslationEngine,
      } = req.body;

      const enginePref: 'auto' | 'openai_free' | 'gemini' =
        preferredTranslationEngine === 'openai_free' ||
        preferredTranslationEngine === 'gemini'
          ? preferredTranslationEngine
          : 'auto';

      const validLangPair =
        typeof sourceText === 'string' &&
        sourceText.trim().length > 0 &&
        (sourceLang === 'en' || sourceLang === 'my') &&
        (targetLang === 'en' || targetLang === 'my') &&
        sourceLang !== targetLang;

      const wantOpenAI = enginePref !== 'gemini';
      const openAIConfigured = isOpenAITranslateConfigured();
      const canTryOpenAI =
        wantOpenAI &&
        validLangPair &&
        openAIConfigured &&
        (enginePref === 'openai_free' || !isOpenAITranslateInCooldown());

      let failoverReason: string | undefined = undefined;
      let attemptedOrSkippedOpenAI = false;

      if (canTryOpenAI) {
        attemptedOrSkippedOpenAI = true;
        try {
          const openAIResult = await translateWithOpenAI(
            sourceText,
            sourceLang,
            targetLang,
            typeof systemInstruction === 'string' ? systemInstruction : undefined
          );
          return res.json({
            translatedText: openAIResult.translatedText,
            translationEngineInfo: {
              engineUsed: 'openai_free',
              engineLabel: `OpenAI Free (${openAIResult.model})`,
              switched: false,
            },
          });
        } catch (openAIErr: any) {
          failoverReason = String(
            openAIErr?.message || 'OpenAI Free Service temporarily unavailable'
          )
            .replace(/\s+/g, ' ')
            .trim();
          console.info(
            `[Translate] OpenAI Free Service unavailable; switched to Gemini automatically (${failoverReason}).`
          );
        }
      } else if (wantOpenAI && validLangPair && openAIConfigured && isOpenAITranslateInCooldown()) {
        attemptedOrSkippedOpenAI = true;
        failoverReason = 'OpenAI Free Service is in temporary cooldown';
      } else if (enginePref === 'openai_free' && !openAIConfigured) {
        attemptedOrSkippedOpenAI = true;
        failoverReason = 'OPENAI_API_KEY is not configured on the server';
      }

      const geminiPromptText =
        typeof text === 'string' && text.trim().length > 0
          ? text
          : typeof sourceText === 'string'
            ? sourceText
            : '';

      if (!geminiPromptText.trim()) {
        return res.status(400).json({ error: 'Translation text is required.' });
      }

      const ai = getAiClient(req);

      const { response, modelInfo } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [{ role: 'user', parts: [{ text: geminiPromptText }] }],
          config: {
            systemInstruction: systemInstruction,
          },
        },
        { preferredModel }
      );

      res.json({
        translatedText: response.text || '',
        modelInfo,
        translationEngineInfo: {
          engineUsed: 'gemini',
          engineLabel: `Gemini (${modelInfo.modelLabel})`,
          switched: attemptedOrSkippedOpenAI,
          failoverReason: attemptedOrSkippedOpenAI ? failoverReason : undefined,
        },
      });
    } catch (error: any) {
      console.error('Error in /api/translate:', error);
      res.status(500).json({ error: error.message });
    }
  });

  const safeParseJson = <T = any>(rawText: string, fallback: T): T => {
    const cleaned = String(rawText || '')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    if (!cleaned) return fallback;
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start !== -1 && end > start) {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      }
      throw new Error('Invalid JSON response returned by AI model.');
    }
  };

  app.post('/api/proofread', async (req, res) => {
    try {
      const { script, customRulesText, preferredModel, outputLanguage } = req.body;
      if (typeof script !== 'string' || !script.trim()) {
        return res.status(400).json({ error: 'Script text is required for proofreading.' });
      }
      const ai = getAiClient(req);

      const baseInstruction =
        outputLanguage === 'ENGLISH'
          ? SYSTEM_INSTRUCTION_ENGLISH_COPY_EDITOR
          : SYSTEM_INSTRUCTION_PROOFREADER;

      const fullInstruction = customRulesText
        ? `${baseInstruction}\n\n${customRulesText}`
        : baseInstruction;

      const { response, modelInfo } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [{ role: 'user', parts: [{ text: script }] }],
          config: {
            systemInstruction: fullInstruction,
          },
        },
        { preferredModel }
      );

      res.json({ editedScript: response.text || '', modelInfo });
    } catch (error: any) {
      console.error('Error in /api/proofread:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/generate-seo', async (req, res) => {
    try {
      const { script, preferredModel, outputLanguage } = req.body;
      if (typeof script !== 'string' || !script.trim()) {
        return res.status(400).json({ error: 'Script text is required for SEO generation.' });
      }
      const ai = getAiClient(req);

      const seoInstruction =
        outputLanguage === 'ENGLISH'
          ? `You are a strategic SEO architect for Mizzima English Digital Media. Analyze the English news script and extract high-impact metadata compliant with AP & Mizzima English newsroom terminology.

**Required Outputs (in valid JSON):**
1. **optimizedTitle**: A crisp, objective, high-CTR English headline (AP style, digits for numbers, single quotes ' ' if quoting, no 'Why' clickbait, no ordinary private names, Mizzima English terms such as 'junta forces', 'the military junta', 'Karenni State', Myanmar-only honorifics 'U'/'Daw'/'Ko'/'Ma').
2. **hashtags**: Exactly 3 high-impact English SEO tags derived from the story (without leading #).
3. **metaDescription**: A concise, factual English snippet (under 160 chars) aligned with Mizzima terminology.

Return ONLY a valid JSON object.`
          : SYSTEM_INSTRUCTION_SEO_OPTIMIZER;

      const { response, modelInfo } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [
            {
              role: 'user',
              parts: [{ text: `Generate SEO metadata for this script: ${script.substring(0, 5000)}` }],
            },
          ],
          config: {
            systemInstruction: seoInstruction,
            responseMimeType: 'application/json',
          },
        },
        { preferredModel }
      );

      const seoData = safeParseJson(response.text || '{}', {});
      res.json({ seoData, modelInfo });
    } catch (error: any) {
      console.error('Error in /api/generate-seo:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/generate-titles', async (req, res) => {
    try {
      const { content, customRulesText, preferredModel, outputLanguage } = req.body;
      const ai = getAiClient(req);

      const baseInstruction =
        outputLanguage === 'ENGLISH'
          ? `You are Mizzima English Desk's Senior SEO Headline Strategist. Generate 5 distinct, SEO-optimized English news titles for the provided source article/script while strictly enforcing Mizzima English & AP House Style.

MANDATORY HEADLINE RULES:
- Use digits for all numbers in headlines (e.g., '5 killed', '12 days').
- Use single quotes (' ') for quoted words inside headlines.
- NEVER start a headline with 'Why' clickbait, and NEVER invent or insert any person's name not present in the source content.
- Retain 'U', 'Daw', 'Ko', 'Ma' ONLY for Myanmar/Burmese personal names — NEVER in front of international/foreign names.
- Use Mizzima English political terminology ('junta forces', 'the military junta', 'Karenni State') and standardized spellings for international officials.
- Cover 5 distinct publishing angles:
  1. SEO Google Search Headline (high search intent keywords first)
  2. Breaking / Push Notification Title (crisp, immediate impact)
  3. Social Media / Facebook Share Headline (compelling yet factual, zero clickbait)
  4. YouTube / Video News Title (clear topic + strong search hook)
  5. Broadsheet / Official Editorial Headline (formal, authoritative)
- Include 'primaryKeyword' (top English SEO search phrase) and 'hashtags' (array of EXACTLY 3 English SEO hashtags without #).
- Return strictly valid JSON matching the schema.`
          : SYSTEM_INSTRUCTION_TITLE_GENERATOR;

      const fullInstruction = customRulesText
        ? `${baseInstruction}\n\n${customRulesText}`
        : baseInstruction;

      const userPrompt =
        outputLanguage === 'ENGLISH'
          ? `Generate 5 SEO-optimized Mizzima English news titles, primary keyword, and 3 hashtags for the following content:\n\n${String(content || '').substring(0, 12000)}`
          : `Generate 5 SEO-optimized Mizzima Burmese news titles, primary keyword, and 3 hashtags for the following content:\n\n${String(content || '').substring(0, 12000)}`;

      const { response, modelInfo } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: userPrompt,
                },
              ],
            },
          ],
          config: {
            systemInstruction: fullInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                titles: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      angle: { type: Type.STRING },
                      title: { type: Type.STRING },
                      seoFocus: { type: Type.STRING },
                    },
                    required: ['angle', 'title', 'seoFocus'],
                  },
                },
                primaryKeyword: { type: Type.STRING },
                hashtags: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['titles', 'primaryKeyword', 'hashtags'],
            },
          },
        },
        { preferredModel }
      );

      const parsed = safeParseJson(response.text || '{}', {});
      res.json({ titlesResult: parsed, modelInfo });
    } catch (error: any) {
      console.error('Error in /api/generate-titles:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/generate-bulletins', async (req, res) => {
    try {
      const { content, customRulesText, preferredModel, outputLanguage } = req.body;
      const ai = getAiClient(req);

      const baseInstruction =
        outputLanguage === 'ENGLISH'
          ? `You are Mizzima English Desk's Senior Digital & Broadcast Bulletin Editor. Generate SEO-optimized English News Bulletins summarizing the provided source article/script for rapid audience scanning, social feeds, and broadcast tickers, strictly enforcing Mizzima English & AP House Style.

MANDATORY RULES:
- Enforce Mizzima English House Style (use 'U', 'Daw', 'Ko', 'Ma' ONLY on Myanmar/Burmese names — NEVER on international/foreign names; never add names not in the original source; expand EAO/political acronyms on first mention; use 'junta forces', 'the military junta', 'Karenni State').
- If the story involves violence, suicide, murder, graphic violence, or child harm, ensure the first bulletin item clearly notes a Content Warning and protects child identities / omits suicide methods.
- Produce 4 concise, high-signal English SEO bulletins covering:
  1. Core Breaking Fact
  2. Key Details & Figures
  3. Context / Official Stance
  4. Impact / What Happens Next
- Also produce 'tickerLine' (1 single-sentence live broadcast ticker summary in English under 140 characters) and 'hashtags' (array of EXACTLY 3 English SEO hashtags without #).
- Return strictly valid JSON matching the schema.`
          : SYSTEM_INSTRUCTION_BULLETINS_GENERATOR;

      const fullInstruction = customRulesText
        ? `${baseInstruction}\n\n${customRulesText}`
        : baseInstruction;

      const userPrompt =
        outputLanguage === 'ENGLISH'
          ? `Generate SEO-optimized English news bulletins, a live broadcast ticker line, and 3 hashtags for the following content:\n\n${String(content || '').substring(0, 12000)}`
          : `Generate SEO-optimized Burmese news bulletins, a live broadcast ticker line, and 3 hashtags for the following content:\n\n${String(content || '').substring(0, 12000)}`;

      const { response, modelInfo } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: userPrompt,
                },
              ],
            },
          ],
          config: {
            systemInstruction: fullInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                bulletins: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      headline: { type: Type.STRING },
                      summary: { type: Type.STRING },
                    },
                    required: ['label', 'headline', 'summary'],
                  },
                },
                tickerLine: { type: Type.STRING },
                hashtags: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['bulletins', 'tickerLine', 'hashtags'],
            },
          },
        },
        { preferredModel }
      );

      const parsed = safeParseJson(response.text || '{}', {});
      res.json({ bulletinsResult: parsed, modelInfo });
    } catch (error: any) {
      console.error('Error in /api/generate-bulletins:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/categorize-news', async (req, res) => {
    try {
      const { script, preferredModel, outputLanguage } = req.body;
      if (typeof script !== 'string' || !script.trim()) {
        return res.status(400).json({ error: 'Script text is required for categorization.' });
      }
      const ai = getAiClient(req);

      const categorizerInstruction =
        outputLanguage === 'ENGLISH'
          ? `You are an expert news classifier for Mizzima English Media. Analyze the news script and categorize it into the single most appropriate English category from this list:
- General News
- Politics
- Economy
- Social Issues
- Technology
- Health
- Sports

Return ONLY the English category name.`
          : SYSTEM_INSTRUCTION_CATEGORIZER;

      const { response, modelInfo } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [
            {
              role: 'user',
              parts: [{ text: `Categorize this news script: ${script.substring(0, 5000)}` }],
            },
          ],
          config: {
            systemInstruction: categorizerInstruction,
          },
        },
        { preferredModel }
      );

      const fallbackCategory =
        outputLanguage === 'ENGLISH' ? 'General News' : 'သတင်းဖော်ပြချက် (General News)';
      const category = response.text?.trim() || fallbackCategory;
      res.json({ category, modelInfo });
    } catch (error: any) {
      console.error('Error in /api/categorize-news:', error);
      res.status(500).json({ error: error.message });
    }
  });

  const isPrivateOrReservedIp = (ip: string): boolean => {
    const normalized = ip.toLowerCase().replace(/^\[|\]$/g, '');
    if (net.isIPv4(normalized)) {
      const parts = normalized.split('.').map(Number);
      if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
      const [a, b] = parts;
      if (a === 0 || a === 10 || a === 127) return true;
      if (a === 169 && b === 254) return true;
      if (a === 172 && b >= 16 && b <= 31) return true;
      if (a === 192 && b === 168) return true;
      if (a === 100 && b >= 64 && b <= 127) return true;
      if (a >= 224) return true;
      return false;
    }
    if (net.isIPv6(normalized)) {
      if (normalized === '::' || normalized === '::1') return true;
      if (normalized.startsWith('::ffff:')) {
        return isPrivateOrReservedIp(normalized.slice('::ffff:'.length));
      }
      if (
        normalized.startsWith('fc') ||
        normalized.startsWith('fd') ||
        normalized.startsWith('fe8') ||
        normalized.startsWith('fe9') ||
        normalized.startsWith('fea') ||
        normalized.startsWith('feb') ||
        normalized.startsWith('ff')
      ) {
        return true;
      }
      return false;
    }
    return true;
  };

  const isDisallowedHost = (hostname: string): boolean => {
    const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      !h ||
      h === 'localhost' ||
      h === '0.0.0.0' ||
      h === '::1' ||
      h.endsWith('.local') ||
      h.endsWith('.internal') ||
      h.endsWith('.localhost')
    ) {
      return true;
    }
    if (net.isIP(h)) {
      return isPrivateOrReservedIp(h);
    }
    return false;
  };

  const assertSafePublicUrl = async (urlObj: URL): Promise<void> => {
    if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
      throw new Error('HTTP သို့မဟုတ် HTTPS URL များကိုသာ လက်ခံပါသည်။');
    }
    if (isDisallowedHost(urlObj.hostname)) {
      throw new Error('ပြင်ပအများသုံး URL မဟုတ်ပါ။');
    }
    const cleanHost = urlObj.hostname.replace(/^\[|\]$/g, '');
    if (!net.isIP(cleanHost)) {
      try {
        const records = await dns.lookup(cleanHost, { all: true });
        if (!records || records.length === 0) {
          throw new Error('ဝဘ်ဆိုက်လိပ်စာ (DNS) ရှာမတွေ့ပါ။');
        }
        if (records.some((r) => isPrivateOrReservedIp(r.address))) {
          throw new Error('ပြင်ပအများသုံး URL မဟုတ်ပါ။');
        }
      } catch (err: any) {
        if (err?.message === 'ပြင်ပအများသုံး URL မဟုတ်ပါ။') {
          throw err;
        }
        // Allow downstream fetch/urlContext to surface domain connectivity details if lookup fails transiently
      }
    }
  };

  const fetchWithSafeRedirects = async (startUrl: URL, maxRedirects = 5): Promise<Response> => {
    let currentUrl = startUrl;
    for (let i = 0; i <= maxRedirects; i += 1) {
      await assertSafePublicUrl(currentUrl);
      const response = await fetch(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: AbortSignal.timeout(18000),
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
          Accept:
            'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9,my;q=0.8',
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
          'Sec-Fetch-Dest': 'document',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Site': 'none',
          'Sec-Fetch-User': '?1',
          'Upgrade-Insecure-Requests': '1',
        },
      });

      if (
        response.status >= 300 &&
        response.status < 400 &&
        response.headers.get('location')
      ) {
        const locationHeader = response.headers.get('location')!;
        currentUrl = new URL(locationHeader, currentUrl);
        continue;
      }

      return response;
    }

    throw new Error('Too many redirects while fetching URL');
  };

  const isLikelyChallengeText = (text: string): boolean => {
    const trimmed = text.trim();
    if (trimmed.length >= 900) return false;
    const lower = trimmed.toLowerCase();
    return (
      lower.includes('just a moment') ||
      lower.includes('enable javascript') ||
      lower.includes('checking your browser') ||
      lower.includes('attention required') ||
      lower.includes('cf-browser-verification') ||
      lower.includes('verify you are human') ||
      lower.includes('please turn javascript on') ||
      lower.includes('access denied') ||
      lower.includes('403 forbidden') ||
      lower.includes('url_access_failed')
    );
  };

  const isLikelyUrlRefusalText = (text: string): boolean => {
    const trimmed = text.trim();
    if (trimmed.length < 150) return true;
    const lower = trimmed.toLowerCase();
    return (
      lower.includes('url_access_failed') ||
      lower.startsWith('i cannot access') ||
      lower.startsWith('i am unable to access') ||
      lower.startsWith('unable to retrieve') ||
      lower.startsWith('cannot retrieve') ||
      lower.includes("i don't have access to that url") ||
      lower.includes('failed to retrieve the content') ||
      isLikelyChallengeText(trimmed)
    );
  };

  const extractWithGeminiUrlContext = async (
    req: express.Request,
    targetUrl: string,
    preferredModel?: string
  ): Promise<{ title: string; content: string; excerpt: string } | null> => {
    let ai: GoogleGenAI;
    try {
      ai = getAiClient(req);
    } catch {
      return null;
    }

    try {
      const { response } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Read the web page at this exact URL using URL Context: ${targetUrl}

Extract ONLY the article headline and the complete, verbatim news article body text from that page in its original language.
Rules:
- Preserve all facts, quotes, dates, numbers, and paragraphs accurately. Do NOT summarize, translate, or add outside information.
- Output the headline on the very first line prefixed with "TITLE: ", followed by a blank line and the extracted article paragraphs.
- If the page is blocked, paywalled, empty, or cannot be retrieved, respond with ONLY the exact token: URL_ACCESS_FAILED`,
                },
              ],
            },
          ],
          config: {
            tools: [{ urlContext: {} }],
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        },
        { preferredModel, preserveTools: true }
      );

      const candidate = (response as any).candidates?.[0];
      const urlMetadata = candidate?.urlContextMetadata?.urlMetadata;
      if (Array.isArray(urlMetadata) && urlMetadata.length > 0) {
        const hasAnySuccess = urlMetadata.some((entry: any) =>
          String(entry?.urlRetrievalStatus || '').toUpperCase().includes('SUCCESS')
        );
        if (!hasAnySuccess) {
          return null;
        }
      }

      const rawText = (response.text || '').trim();
      if (!rawText || isLikelyUrlRefusalText(rawText)) {
        return null;
      }

      const lines = rawText.split(/\r?\n/);
      let title = '';
      let content = rawText;

      if (lines[0]?.toUpperCase().startsWith('TITLE:')) {
        title = lines[0].slice('TITLE:'.length).trim();
        content = lines.slice(1).join('\n').trim();
      }

      if (content.length < 150) {
        return null;
      }

      return {
        title,
        content,
        excerpt: content.slice(0, 220),
      };
    } catch (err: any) {
      console.info(
        `[Scrape] Gemini urlContext fallback could not retrieve ${targetUrl}:`,
        err?.message || err
      );
      return null;
    }
  };

  const extractArticleFromHtml = (html: string, targetUrl: string) => {
    const dom = new JSDOM(html, { url: targetUrl });
    const doc = dom.window.document;

    const reader = new Readability(doc.cloneNode(true) as Document);
    const article = reader.parse();
    const readerText = article?.textContent?.trim() || '';

    if (readerText.length >= 150 && !isLikelyChallengeText(readerText)) {
      return {
        title: article?.title || doc.title || '',
        content: readerText,
        excerpt: article?.excerpt || '',
      };
    }

    // Fallback DOM extraction for pages where Readability is too strict
    doc
      .querySelectorAll('script, style, noscript, iframe, svg, nav, header, footer, aside, form')
      .forEach((el) => el.remove());

    const mainContainer =
      doc.querySelector('article') ||
      doc.querySelector('[role="main"]') ||
      doc.querySelector('main') ||
      doc.body;

    const paragraphText = Array.from(mainContainer?.querySelectorAll('p, h1, h2, h3, li') || [])
      .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length >= 25)
      .join('\n\n');

    const fallbackText =
      paragraphText.length >= 120
        ? paragraphText
        : (mainContainer?.textContent || '').replace(/\s+/g, ' ').trim();

    const ogTitle =
      doc.querySelector('meta[property="og:title"]')?.getAttribute('content') ||
      doc.title ||
      '';
    const ogDesc =
      doc.querySelector('meta[property="og:description"]')?.getAttribute('content') ||
      doc.querySelector('meta[name="description"]')?.getAttribute('content') ||
      '';

    if (fallbackText && !isLikelyChallengeText(fallbackText)) {
      return {
        title: article?.title || ogTitle,
        content: fallbackText,
        excerpt: article?.excerpt || ogDesc,
      };
    }

    return null;
  };

  const findAvailableChromePath = (puppeteer: any): string | undefined => {
    const candidates = [
      process.env.PUPPETEER_EXECUTABLE_PATH,
      (() => {
        try {
          return typeof puppeteer?.executablePath === 'function'
            ? puppeteer.executablePath()
            : undefined;
        } catch {
          return undefined;
        }
      })(),
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
    ];

    for (const candidate of candidates) {
      if (candidate && fs.existsSync(candidate)) {
        return candidate;
      }
    }
    return undefined;
  };

  app.post('/api/scrape-url', async (req, res) => {
    let browser: any;
    try {
      const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      const preferredModel =
        typeof req.body?.preferredModel === 'string' ? req.body.preferredModel : undefined;

      if (!rawUrl) {
        return res.status(400).json({ error: 'ကျေးဇူးပြု၍ URL လင့်ခ် ထည့်သွင်းပေးပါ။ (URL is required)' });
      }

      let parsedUrl: URL;
      try {
        parsedUrl = new URL(rawUrl);
      } catch {
        return res.status(400).json({ error: 'URL ပုံစံ မမှန်ကန်ပါ။ (Invalid URL format)' });
      }

      try {
        await assertSafePublicUrl(parsedUrl);
      } catch (validationErr: any) {
        return res.status(400).json({ error: validationErr?.message || 'URL မမှန်ကန်ပါ။' });
      }

      // 1) Fast, container-safe HTTP fetch + JSDOM + Readability (no Chrome required)
      let directError: string | null = null;
      let directStatus: number | undefined = undefined;
      let partialResult: { title: string; content: string; excerpt: string } | null = null;

      try {
        const response = await fetchWithSafeRedirects(parsedUrl);

        if (response.ok) {
          const contentType = (response.headers.get('content-type') || '').toLowerCase();
          if (
            !contentType ||
            contentType.includes('text/html') ||
            contentType.includes('application/xhtml') ||
            contentType.includes('text/plain') ||
            contentType.includes('xml')
          ) {
            const html = await response.text();
            const extracted = extractArticleFromHtml(html, response.url || parsedUrl.toString());
            if (extracted && extracted.content.length >= 200) {
              return res.json(extracted);
            }
            if (extracted && extracted.content.length >= 60) {
              partialResult = extracted;
            }
          } else {
            directError = `Unsupported content type: ${contentType}`;
          }
        } else {
          directStatus = response.status;
          directError = `HTTP ${response.status} ${response.statusText}`;
        }
      } catch (fetchErr: any) {
        directError = fetchErr?.message || 'Direct fetch failed';
      }

      // 2) Gemini URL Context fallback (handles many Cloudflare / 403 / JS-rendered news sites)
      const urlContextExtracted = await extractWithGeminiUrlContext(
        req,
        parsedUrl.toString(),
        preferredModel
      );
      if (urlContextExtracted) {
        return res.json(urlContextExtracted);
      }

      // 3) Optional Puppeteer browser fallback ONLY if a Chrome/Chromium binary is actually available
      try {
        const puppeteer = await import('puppeteer').then((m) => m.default);
        const executablePath = findAvailableChromePath(puppeteer);

        if (executablePath) {
          browser = await puppeteer.launch({
            executablePath,
            args: [
              '--no-sandbox',
              '--disable-setuid-sandbox',
              '--disable-dev-shm-usage',
              '--disable-accelerated-2d-canvas',
              '--no-first-run',
              '--no-zygote',
              '--single-process',
              '--disable-gpu',
            ],
            headless: true,
          });

          const page = await browser.newPage();
          await page.setRequestInterception(true);
          page.on('request', (request: any) => {
            const resourceType = request.resourceType();
            if (['image', 'stylesheet', 'font', 'media', 'other'].includes(resourceType)) {
              request.abort();
            } else {
              request.continue();
            }
          });

          await page.setUserAgent(
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'
          );
          await page.setViewport({ width: 1280, height: 800 });
          await page.goto(parsedUrl.toString(), {
            waitUntil: 'networkidle2',
            timeout: 30000,
          });
          await new Promise((resolve) => setTimeout(resolve, 1200));

          const html = await page.content();
          const extracted = extractArticleFromHtml(html, parsedUrl.toString());
          if (extracted && extracted.content.length >= 60) {
            return res.json(extracted);
          }
        }
      } catch (puppeteerErr: any) {
        console.info('[Scrape] Puppeteer fallback unavailable:', puppeteerErr?.message || puppeteerErr);
      }

      if (partialResult) {
        return res.json(partialResult);
      }

      const blockedMessage = directError
        ? `ဝဘ်ဆိုက်မှ စာသားဆွဲယူ၍ မရနိုင်ပါ (${directError})။ ကျေးဇူးပြု၍ မူရင်းသတင်းစာသားကို ကူးယူပြီး "ကူးထည့်စာသား (Copied Text)" Tab တွင် ထည့်သွင်းအသုံးပြုပေးပါ။`
        : 'ဤဝဘ်စာမျက်နှာမှ သတင်းစာသား ထုတ်ယူ၍ မရနိုင်ပါ။ ကျေးဇူးပြု၍ စာသားကို ကူးယူပြီး "ကူးထည့်စာသား (Copied Text)" Tab တွင် ထည့်သွင်းပေးပါ။';

      console.warn(`[Scrape] Blocked or empty extraction for ${parsedUrl.hostname}: ${directError || 'empty'}`);
      return res.status(422).json({
        error: blockedMessage,
        code: 'URL_FETCH_BLOCKED',
        upstreamStatus: directStatus,
      });
    } catch (error: any) {
      console.error('Error in /api/scrape-url:', error);
      return res.status(500).json({ error: error.message || 'Scraping failed' });
    } finally {
      if (browser) {
        try {
          await browser.close();
        } catch (e) {
          console.error('Error closing browser:', e);
        }
      }
    }
  });

  app.post('/api/diagnose-api-status', async (req, res) => {
    try {
      const openAIDiag = await diagnoseOpenAITranslate();
      const customKey = req.headers['x-custom-gemini-key'];
      const apiKey = (typeof customKey === 'string' && customKey.trim()) 
        ? customKey.trim() 
        : (process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : undefined);
      
      if (!apiKey) {
        return res.json({ 
          status: 'error', 
          reason: 'Gemini API Key ရှာမတွေ့ပါ။', 
          advice: 'Settings တွင် သင့်၏ ကိုယ်ပိုင် Google AI Studio API Key ကို ဦးစွာ ထည့်သွင်းသိမ်းဆည်းပေးပါ သို့မဟုတ် GEMINI_API_KEY စနစ်ကီးကို သတ်မှတ်ပေးပါ။',
          models: getPoolHealthSnapshot(),
          translationEngine: getOpenAITranslateHealthSnapshot(),
          openAITranslateMessage: openAIDiag.message,
        });
      }
      
      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      const preferredModel = typeof req.body?.preferredModel === 'string' ? req.body.preferredModel : undefined;
      const { response: testResponse, modelInfo } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [{ role: 'user', parts: [{ text: 'Reply with OK' }] }],
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        },
        { preferredModel }
      );
      
      if (testResponse.text) {
        return res.json({ 
          status: 'success', 
          message: `Gemini API is operational (${modelInfo.modelLabel}${modelInfo.switched ? ' via Auto-Failover' : ''}).\n${openAIDiag.message}`,
          modelInfo,
          models: getPoolHealthSnapshot(),
          translationEngine: getOpenAITranslateHealthSnapshot(),
          openAITranslateMessage: openAIDiag.message,
        });
      } else {
        throw new Error('Empty response from model.');
      }
    } catch (error: any) {
      console.error('Diagnostic failed:', error);
      let reason = 'API key မမှန်ကန်ခြင်း (သို့) ချိတ်ဆက်မှု ပြတ်တောက်ခြင်း ဖြစ်နိုင်ပါသည်။ (Invalid key or general connectivity issue)';
      let advice = 'Settings တွင် သင့်၏ API Key အား ပြန်လည် စိစစ်ထည့်သွင်းပေးပါ။ အခမဲ့ API Scale Window Reset ဖြစ်ရန် ၁ မိနစ်ခန့် စောင့်ဆိုင်းပေးပါ။';
      
      if (error.message?.toLowerCase().includes('quota') || error.message?.toLowerCase().includes('limit') || error.message?.toLowerCase().includes('exhausted') || error.message?.toLowerCase().includes('429')) {
        reason = 'အခမဲ့ အကြိမ်ရေ ကန့်သတ်ချက် ပြည့်သွားခြင်း (Quota Exhausted / 429 Rate Limit)။';
        advice = 'ဝင်းဒိုး Reset ဖြစ်ရန် ၁ မိနစ် စောင့်ဆိုင်းပေးပါ။ သို့မဟုတ် စည်းကမ်းသတ်မှတ်ချက်လွတ်ကင်းသည့် ကိုယ်ပိုင် API Key တစ်ခုကို ထည့်သွင်းပါ။';
      }
      
      res.json({ 
        status: 'error', 
        reason, 
        advice, 
        errorMessage: error.message,
        models: getPoolHealthSnapshot(),
        translationEngine: getOpenAITranslateHealthSnapshot(),
      });
    }
  });

  // Vite middleware for development; static dist serving for production / bundled server
  const isBundledServer = typeof __filename === 'string' && __filename.endsWith('.cjs');
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    isBundledServer;

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const cwdDistPath = path.resolve(process.cwd(), 'dist');
    const localDistPath = typeof __dirname === 'string' ? __dirname : cwdDistPath;
    const distPath = fs.existsSync(path.join(cwdDistPath, 'index.html'))
      ? cwdDistPath
      : localDistPath;

    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      console.log(`Catch-all route hit for path: ${req.path}`);
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
