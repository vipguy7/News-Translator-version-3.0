export type OpenAITranslateHealthStatus = 'ready' | 'cooldown' | 'unconfigured';

export interface OpenAITranslateHealthSnapshot {
  id: 'openai_free';
  label: string;
  model: string;
  providerName: string;
  configured: boolean;
  status: OpenAITranslateHealthStatus;
  cooldownSecondsRemaining: number;
  lastEvent: 'ok' | 'quota_exceeded' | 'unavailable' | 'error' | null;
  lastError: string | null;
  successCount: number;
  failoverCount: number;
}

interface OpenAITranslateInternalState {
  cooldownUntil: number;
  lastEvent: 'ok' | 'quota_exceeded' | 'unavailable' | 'error' | null;
  lastError: string | null;
  successCount: number;
  failoverCount: number;
}

const DEFAULT_OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';
const DEFAULT_OPENAI_BASE_URL = 'https://api.openai.com/v1';
const DEFAULT_OPENROUTER_FREE_MODEL = 'openrouter/free';
const DEFAULT_OPENAI_MODEL = 'gpt-4o-mini';

const MAX_CHARS_PER_CHUNK = 4500;
const RATE_LIMIT_COOLDOWN_MS = 90_000;
const QUOTA_EXHAUSTED_COOLDOWN_MS = 15 * 60_000;
const UNAVAILABLE_COOLDOWN_MS = 60_000;
const ALLOWED_LANGS = new Set(['en', 'my']);

const internalState: OpenAITranslateInternalState = {
  cooldownUntil: 0,
  lastEvent: null,
  lastError: null,
  successCount: 0,
  failoverCount: 0,
};

const getOpenAIApiKey = (): string | undefined => {
  const raw = process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY;
  return raw && raw.trim() ? raw.trim() : undefined;
};

const isDisallowedHost = (hostname: string): boolean => {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    h === 'localhost' ||
    h === '0.0.0.0' ||
    h === '::1' ||
    h.endsWith('.local') ||
    h.startsWith('127.') ||
    h.startsWith('10.') ||
    h.startsWith('169.254.') ||
    h.startsWith('192.168.') ||
    h.startsWith('fc') ||
    h.startsWith('fd') ||
    h.startsWith('fe80:')
  ) {
    return true;
  }
  const match172 = h.match(/^172\.(\d+)\./);
  if (match172) {
    const secondOctet = Number(match172[1]);
    if (secondOctet >= 16 && secondOctet <= 31) return true;
  }
  return false;
};

const resolveProviderConfig = (): {
  baseUrl: string;
  model: string;
  providerName: string;
} => {
  const apiKey = getOpenAIApiKey() || '';
  const envBase = process.env.OPENAI_BASE_URL?.trim();
  const isOpenRouterKey = apiKey.startsWith('sk-or-');

  let baseUrl = envBase || (isOpenRouterKey ? DEFAULT_OPENROUTER_BASE_URL : DEFAULT_OPENAI_BASE_URL);
  baseUrl = baseUrl.replace(/\/+$/, '');

  // Enforce safe external HTTPS endpoint for SSRF protection
  let parsed: URL;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new Error('Invalid OPENAI_BASE_URL configuration.');
  }
  if (parsed.protocol !== 'https:' || isDisallowedHost(parsed.hostname)) {
    throw new Error('OPENAI_BASE_URL must be a public HTTPS endpoint.');
  }

  const isOpenRouter = parsed.hostname.includes('openrouter.ai');
  const isGroq = parsed.hostname.includes('groq.com');
  const providerName = isOpenRouter
    ? 'OpenRouter Free'
    : isGroq
      ? 'Groq Free Tier'
      : parsed.hostname.includes('openai.com')
        ? 'OpenAI API'
        : parsed.hostname;

  const envModel = process.env.OPENAI_MODEL?.trim();
  const model =
    envModel || (isOpenRouter ? DEFAULT_OPENROUTER_FREE_MODEL : DEFAULT_OPENAI_MODEL);

  return { baseUrl, model, providerName };
};

export const isOpenAITranslateConfigured = (): boolean => Boolean(getOpenAIApiKey());

export const isOpenAITranslateInCooldown = (): boolean =>
  Date.now() < internalState.cooldownUntil;

export const getOpenAITranslateHealthSnapshot = (): OpenAITranslateHealthSnapshot => {
  const configured = isOpenAITranslateConfigured();
  const remainingMs = configured ? Math.max(0, internalState.cooldownUntil - Date.now()) : 0;

  let model = DEFAULT_OPENROUTER_FREE_MODEL;
  let providerName = 'OpenAI Free Service';
  try {
    const cfg = resolveProviderConfig();
    model = cfg.model;
    providerName = cfg.providerName;
  } catch {
    model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENROUTER_FREE_MODEL;
  }

  let status: OpenAITranslateHealthStatus = 'ready';
  if (!configured) {
    status = 'unconfigured';
  } else if (remainingMs > 0) {
    status = 'cooldown';
  }

  return {
    id: 'openai_free',
    label: 'OpenAI Free Service',
    model,
    providerName,
    configured,
    status,
    cooldownSecondsRemaining: Math.ceil(remainingMs / 1000),
    lastEvent: internalState.lastEvent,
    lastError: internalState.lastError,
    successCount: internalState.successCount,
    failoverCount: internalState.failoverCount,
  };
};

const sanitizeErrorText = (msg: string): string =>
  msg
    .replace(/\s+/g, ' ')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/\b(sk-[A-Za-z0-9_-]{8,})\b/gi, '[REDACTED_KEY]')
    .trim()
    .slice(0, 220);

const parseOpenAIErrorSummary = (
  rawBody: string,
  status: number,
  statusText: string
): { summary: string; isHardQuotaOrAuth: boolean; isRateLimit: boolean } => {
  let detail = '';
  let errCode = '';
  let errType = '';

  const trimmed = (rawBody || '').trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: { message?: string; code?: string; type?: string };
        message?: string;
      };
      detail = parsed?.error?.message || parsed?.message || '';
      errCode = String(parsed?.error?.code || '');
      errType = String(parsed?.error?.type || '');
    } catch {
      detail = trimmed;
    }
  } else {
    detail = trimmed;
  }

  const combined = sanitizeErrorText(
    [errCode || errType, detail || `HTTP ${status} ${statusText}`]
      .filter(Boolean)
      .join(': ')
  );
  const lower = combined.toLowerCase();

  const isHardQuotaOrAuth =
    status === 401 ||
    status === 402 ||
    lower.includes('insufficient_quota') ||
    lower.includes('exceeded your current quota') ||
    lower.includes('billing') ||
    lower.includes('invalid_api_key') ||
    lower.includes('incorrect api key') ||
    lower.includes('credit');

  const isRateLimit = status === 429 || lower.includes('rate_limit') || lower.includes('rate limit');

  return {
    summary: combined || `HTTP ${status} ${statusText}`,
    isHardQuotaOrAuth,
    isRateLimit,
  };
};

const splitTextIntoChunks = (input: string, maxChunkChars: number = MAX_CHARS_PER_CHUNK): string[] => {
  const normalized = input.trim();
  if (normalized.length <= maxChunkChars) return [normalized];

  const paragraphs = normalized.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = '';

  const flushCurrent = () => {
    if (current.trim()) {
      chunks.push(current.trim());
      current = '';
    }
  };

  for (const para of paragraphs) {
    if (para.length > maxChunkChars) {
      flushCurrent();
      const sentences = para.split(/(?<=[.!?။])\s+/);
      let sentenceBuf = '';
      for (const s of sentences) {
        if (sentenceBuf.length + s.length + 1 <= maxChunkChars) {
          sentenceBuf = sentenceBuf ? `${sentenceBuf} ${s}` : s;
        } else {
          if (sentenceBuf) chunks.push(sentenceBuf);
          if (s.length <= maxChunkChars) {
            sentenceBuf = s;
          } else {
            for (let i = 0; i < s.length; i += maxChunkChars) {
              chunks.push(s.slice(i, i + maxChunkChars));
            }
            sentenceBuf = '';
          }
        }
      }
      if (sentenceBuf) chunks.push(sentenceBuf);
      continue;
    }

    if (current.length + para.length + 2 <= maxChunkChars) {
      current = current ? `${current}\n\n${para}` : para;
    } else {
      flushCurrent();
      current = para;
    }
  }
  flushCurrent();

  return chunks;
};

const buildDefaultLiteralSystemPrompt = (sourceLang: string, targetLang: string): string => {
  if (sourceLang === 'en' && targetLang === 'my') {
    return "You are a precise English-to-Burmese newsroom literal translator. Translate the user's English text faithfully and grammatically into Myanmar (Burmese) Unicode without omitting facts, numbers, dates, or quotes. Use 'ဦး', 'ဒေါ်', 'ကို', 'မ' ONLY for Myanmar/Burmese personal names (never in front of foreign/international names), and do not invent or add names absent from the source. Output only the Burmese translation.";
  }
  return "You are a precise Burmese-to-English newsroom literal translator. Translate the user's Burmese text faithfully clause-by-clause into clear, grammatical English without omitting facts, numbers, dates, or quotes. Retain 'U', 'Daw', 'Ko', 'Ma' ONLY for Myanmar/Burmese personal names (never in front of foreign/international names), and do not invent or add names absent from the source. Output only the English translation.";
};

export async function translateWithOpenAI(
  sourceText: string,
  sourceLang: string,
  targetLang: string,
  customSystemInstruction?: string
): Promise<{ translatedText: string; model: string; providerName: string }> {
  const apiKey = getOpenAIApiKey();
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured on the server.');
  }

  if (!ALLOWED_LANGS.has(sourceLang) || !ALLOWED_LANGS.has(targetLang) || sourceLang === targetLang) {
    throw new Error('Unsupported translation language pair.');
  }

  const trimmed = sourceText.trim();
  if (!trimmed) {
    throw new Error('Translation source text cannot be empty.');
  }

  const { baseUrl, model, providerName } = resolveProviderConfig();
  const endpoint = `${baseUrl}/chat/completions`;
  const systemPrompt =
    typeof customSystemInstruction === 'string' && customSystemInstruction.trim()
      ? customSystemInstruction.trim()
      : buildDefaultLiteralSystemPrompt(sourceLang, targetLang);

  const chunks = splitTextIntoChunks(trimmed);
  const translatedChunks: string[] = [];

  try {
    for (const chunk of chunks) {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          Authorization: `Bearer ${apiKey}`,
        },
        signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({
          model,
          temperature: 0.1,
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content:
                sourceLang === 'en'
                  ? `Translate the following English text literally and accurately into Burmese without omitting any facts:\n\n${chunk}`
                  : `Translate the following Burmese text literally and accurately into English without omitting any facts:\n\n${chunk}`,
            },
          ],
        }),
      });

      if (!response.ok) {
        const rawErr = await response.text().catch(() => '');
        const parsedErr = parseOpenAIErrorSummary(rawErr, response.status, response.statusText);
        const cooldownMs = parsedErr.isHardQuotaOrAuth
          ? QUOTA_EXHAUSTED_COOLDOWN_MS
          : parsedErr.isRateLimit
            ? RATE_LIMIT_COOLDOWN_MS
            : UNAVAILABLE_COOLDOWN_MS;
        internalState.cooldownUntil = Date.now() + cooldownMs;
        internalState.lastEvent =
          parsedErr.isHardQuotaOrAuth || parsedErr.isRateLimit ? 'quota_exceeded' : 'unavailable';
        internalState.lastError = parsedErr.summary;
        internalState.failoverCount += 1;
        throw new Error(`OpenAI Free Service (${response.status}): ${parsedErr.summary}`);
      }

      const payload = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        model?: string;
      };
      const translated = payload?.choices?.[0]?.message?.content;
      if (typeof translated !== 'string' || !translated.trim()) {
        throw new Error('OpenAI Free Service returned an empty translation.');
      }
      translatedChunks.push(translated.trim());
    }

    internalState.cooldownUntil = 0;
    internalState.lastEvent = 'ok';
    internalState.lastError = null;
    internalState.successCount += 1;

    return {
      translatedText: translatedChunks.join('\n\n'),
      model,
      providerName,
    };
  } catch (err: any) {
    const safeMsg = sanitizeErrorText(err?.message || 'OpenAI Free Service request failed');
    if (internalState.lastEvent !== 'quota_exceeded' && internalState.lastEvent !== 'unavailable') {
      internalState.cooldownUntil = Date.now() + UNAVAILABLE_COOLDOWN_MS;
      internalState.lastEvent = 'error';
      internalState.lastError = safeMsg;
      internalState.failoverCount += 1;
    }
    throw new Error(safeMsg);
  }
}

export async function diagnoseOpenAITranslate(): Promise<{
  configured: boolean;
  ok: boolean;
  message: string;
}> {
  if (!isOpenAITranslateConfigured()) {
    return {
      configured: false,
      ok: false,
      message:
        'OpenAI Free Service: Not configured (set OPENAI_API_KEY in server environment, e.g. OpenRouter free tier with openrouter/free; using Gemini automatically).',
    };
  }

  try {
    const result = await translateWithOpenAI('News update', 'en', 'my');
    return {
      configured: true,
      ok: Boolean(result.translatedText && result.translatedText.trim()),
      message: `OpenAI Free Service (${result.providerName} · ${result.model}): Operational.`,
    };
  } catch (err: any) {
    return {
      configured: true,
      ok: false,
      message: `OpenAI Free Service: Unavailable (${sanitizeErrorText(err?.message || 'check API key or quota')}).`,
    };
  }
}
