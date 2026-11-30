import express from 'express';
import path from 'path';
import cors from 'cors';
import 'dotenv/config';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';

import { 
    SYSTEM_INSTRUCTION_PROOFREADER,
    SYSTEM_INSTRUCTION_SEO_OPTIMIZER,
    SYSTEM_INSTRUCTION_TITLE_GENERATOR,
    SYSTEM_INSTRUCTION_BULLETINS_GENERATOR,
    SYSTEM_INSTRUCTION_CATEGORIZER,
} from './constants.js';
import {
    generateContentWithAutoFailover,
    getPoolHealthSnapshot,
} from './server/geminiModelManager.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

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

  app.get('/api/model-health', (_req, res) => {
    res.json({
      models: getPoolHealthSnapshot(),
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
      const { text, systemInstruction, preferredModel } = req.body;
      const ai = getAiClient(req);

      const { response, modelInfo } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [{ role: 'user', parts: [{ text }] }],
          config: {
            systemInstruction: systemInstruction,
          },
        },
        { preferredModel }
      );

      res.json({ translatedText: response.text || '', modelInfo });
    } catch (error: any) {
      console.error('Error in /api/translate:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/proofread', async (req, res) => {
    try {
      const { script, customRulesText, preferredModel } = req.body;
      const ai = getAiClient(req);

      const fullInstruction = customRulesText
        ? `${SYSTEM_INSTRUCTION_PROOFREADER}\n\n${customRulesText}`
        : SYSTEM_INSTRUCTION_PROOFREADER;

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
      const { script, preferredModel } = req.body;
      const ai = getAiClient(req);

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
            systemInstruction: SYSTEM_INSTRUCTION_SEO_OPTIMIZER,
            responseMimeType: 'application/json',
          },
        },
        { preferredModel }
      );

      const text = response.text || '{}';
      const seoData = JSON.parse(text);
      res.json({ seoData, modelInfo });
    } catch (error: any) {
      console.error('Error in /api/generate-seo:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/generate-titles', async (req, res) => {
    try {
      const { content, customRulesText, preferredModel } = req.body;
      const ai = getAiClient(req);

      const fullInstruction = customRulesText
        ? `${SYSTEM_INSTRUCTION_TITLE_GENERATOR}\n\n${customRulesText}`
        : SYSTEM_INSTRUCTION_TITLE_GENERATOR;

      const { response, modelInfo } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Generate 5 SEO-optimized Mizzima Burmese news titles, primary keyword, and 3 hashtags for the following content:\n\n${String(content || '').substring(0, 12000)}`,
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

      const parsed = JSON.parse((response.text || '{}').trim());
      res.json({ titlesResult: parsed, modelInfo });
    } catch (error: any) {
      console.error('Error in /api/generate-titles:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/generate-bulletins', async (req, res) => {
    try {
      const { content, customRulesText, preferredModel } = req.body;
      const ai = getAiClient(req);

      const fullInstruction = customRulesText
        ? `${SYSTEM_INSTRUCTION_BULLETINS_GENERATOR}\n\n${customRulesText}`
        : SYSTEM_INSTRUCTION_BULLETINS_GENERATOR;

      const { response, modelInfo } = await generateContentWithAutoFailover(
        ai,
        {
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Generate SEO-optimized Burmese news bulletins, a live broadcast ticker line, and 3 hashtags for the following content:\n\n${String(content || '').substring(0, 12000)}`,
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

      const parsed = JSON.parse((response.text || '{}').trim());
      res.json({ bulletinsResult: parsed, modelInfo });
    } catch (error: any) {
      console.error('Error in /api/generate-bulletins:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/categorize-news', async (req, res) => {
    try {
      const { script, preferredModel } = req.body;
      const ai = getAiClient(req);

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
            systemInstruction: SYSTEM_INSTRUCTION_CATEGORIZER,
          },
        },
        { preferredModel }
      );

      const category = response.text?.trim() || 'သတင်းဖော်ပြချက် (General News)';
      res.json({ category, modelInfo });
    } catch (error: any) {
      console.error('Error in /api/categorize-news:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/scrape-url', async (req, res) => {
    let browser;
    try {
      const { url } = req.body;
      const puppeteer = await import('puppeteer').then(m => m.default);
      
      browser = await puppeteer.launch({
        args: [
          '--no-sandbox', 
          '--disable-setuid-sandbox', 
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--single-process', // helpful in some container environments
          '--disable-gpu'
        ],
        headless: true
      });

      const page = await browser.newPage();
      
      // Optimization: Block unnecessary resources
      await page.setRequestInterception(true);
      page.on('request', (request) => {
        const resourceType = request.resourceType();
        if (['image', 'stylesheet', 'font', 'media', 'other'].includes(resourceType)) {
          request.abort();
        } else {
          request.continue();
        }
      });

      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36');
      await page.setViewport({ width: 1280, height: 800 });

      // Navigate with a generous timeout
      await page.goto(url, { 
        waitUntil: 'networkidle2', 
        timeout: 45000 
      });

      // Extra wait for some SPAs
      await new Promise(resolve => setTimeout(resolve, 2000));

      const html = await page.content();
      const dom = new JSDOM(html, { url });
      const reader = new Readability(dom.window.document);
      const article = reader.parse();

      if (!article || !article.textContent) {
          throw new Error('Could not extract meaningful content from the URL. The page might be protected or empty.');
      }

      res.json({ 
          title: article.title,
          content: article.textContent.trim(),
          excerpt: article.excerpt
      });
    } catch (error: any) {
      console.error('Error in /api/scrape-url:', error);
      res.status(500).json({ error: `Scraping failed: ${error.message}` });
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
          message: `Gemini API is operational (${modelInfo.modelLabel}${modelInfo.switched ? ' via Auto-Failover' : ''}).`,
          modelInfo,
          models: getPoolHealthSnapshot(),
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
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      console.log(`Catch-all route hit for path: ${req.path}`);
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
