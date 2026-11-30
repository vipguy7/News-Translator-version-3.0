import { GoogleGenAI, GenerateContentParameters, GenerateContentResponse } from '@google/genai';

export type GeminiPoolModelId =
  | 'gemini-4-hydrogen'
  | 'gemini-3.8-flash'
  | 'gemini-3.5-flash'
  | 'gemini-3.2-flash'
  | 'gemini-3.1-flash-lite';

export type FailoverEventType =
  | 'token_exhausted'
  | 'spike_overload'
  | 'model_unavailable';

export interface BurmeseModelDefinition {
  id: GeminiPoolModelId;
  label: string;
  tier: string;
  burmeseProfile: string;
  supportsThinkingLevel: boolean;
}

export const BURMESE_GEMINI_MODEL_POOL: BurmeseModelDefinition[] = [
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Flash',
    tier: 'Primary',
    burmeseProfile: 'High-accuracy Burmese Unicode, House-Style & Search Grounding',
    supportsThinkingLevel: true,
  },
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash',
    tier: 'Failover 1',
    burmeseProfile: 'Fast Burmese journalism synthesis & headline generation',
    supportsThinkingLevel: true,
  },
  {
    id: 'gemini-3.5-flash',
    label: 'Gemini 3.5 Flash',
    tier: 'Failover 2',
    burmeseProfile: 'Balanced Burmese translation & Mizzima prose formatting',
    supportsThinkingLevel: true,
  },
  {
    id: 'gemini-3.2-flash',
    label: 'Gemini 3.2 Flash',
    tier: 'Failover 3',
    burmeseProfile: 'Reliable Burmese news reporting & structured JSON fallback',
    supportsThinkingLevel: false,
  },
  {
    id: 'gemini-3.1-flash-lite',
    label: 'Gemini 3.1 Flash Lite',
    tier: 'Safety Net',
    burmeseProfile: 'High-quota lightweight Burmese Unicode safety standby',
    supportsThinkingLevel: true,
  },
];

interface ModelHealthState {
  cooldownUntil: number;
  lastEvent: 'ok' | FailoverEventType | null;
  lastError: string | null;
  successCount: number;
  failoverCount: number;
  lastUsedAt: number | null;
}

export interface ModelHealthSnapshot {
  id: GeminiPoolModelId;
  label: string;
  tier: string;
  burmeseProfile: string;
  status: 'healthy' | 'cooldown' | 'unavailable';
  cooldownSecondsRemaining: number;
  lastEvent: 'ok' | FailoverEventType | null;
  lastError: string | null;
  successCount: number;
  failoverCount: number;
}

export interface ModelAttemptRecord {
  model: GeminiPoolModelId;
  label: string;
  status: 'ok' | 'failed' | 'skipped_cooldown';
  reason?: FailoverEventType | 'invalid_key' | 'other';
  detail?: string;
}

export interface ModelFailoverInfo {
  modelUsed: GeminiPoolModelId;
  modelLabel: string;
  primaryModel: GeminiPoolModelId;
  switched: boolean;
  failoverReason?: FailoverEventType;
  attempts: ModelAttemptRecord[];
}

const TOKEN_EXHAUSTED_COOLDOWN_MS = 90_000; // 90s for 429 / quota / token limit
const SPIKE_OVERLOAD_COOLDOWN_MS = 45_000; // 45s for 503 / spike / high demand
const MODEL_UNAVAILABLE_COOLDOWN_MS = 15 * 60_000; // 15m for 404 / unsupported model

const healthMap = new Map<GeminiPoolModelId, ModelHealthState>();

const ensureState = (id: GeminiPoolModelId): ModelHealthState => {
  let state = healthMap.get(id);
  if (!state) {
    state = {
      cooldownUntil: 0,
      lastEvent: null,
      lastError: null,
      successCount: 0,
      failoverCount: 0,
      lastUsedAt: null,
    };
    healthMap.set(id, state);
  }
  return state;
};

// Initialize registry on startup
BURMESE_GEMINI_MODEL_POOL.forEach((m) => ensureState(m.id));

export const getModelLabel = (id: string): string => {
  return BURMESE_GEMINI_MODEL_POOL.find((m) => m.id === id)?.label || id;
};

export const getPoolHealthSnapshot = (): ModelHealthSnapshot[] => {
  const now = Date.now();
  return BURMESE_GEMINI_MODEL_POOL.map((def) => {
    const state = ensureState(def.id);
    const remainingMs = Math.max(0, state.cooldownUntil - now);
    const inCooldown = remainingMs > 0;
    const status: ModelHealthSnapshot['status'] = !inCooldown
      ? 'healthy'
      : state.lastEvent === 'model_unavailable'
        ? 'unavailable'
        : 'cooldown';

    return {
      id: def.id,
      label: def.label,
      tier: def.tier,
      burmeseProfile: def.burmeseProfile,
      status,
      cooldownSecondsRemaining: Math.ceil(remainingMs / 1000),
      lastEvent: state.lastEvent,
      lastError: state.lastError,
      successCount: state.successCount,
      failoverCount: state.failoverCount,
    };
  });
};

export interface ClassifiedGeminiError {
  kind: FailoverEventType | 'invalid_key' | 'other';
  shouldFailover: boolean;
  cooldownMs: number;
  message: string;
}

export const classifyGeminiError = (error: unknown): ClassifiedGeminiError => {
  const errObj = error as { status?: number; code?: number | string; message?: string } | undefined;
  const rawMessage =
    (typeof errObj?.message === 'string' && errObj.message) ||
    (error instanceof Error ? error.message : String(error || 'Unknown Gemini error'));
  const msg = rawMessage.toLowerCase();
  const status = Number(errObj?.status || errObj?.code || 0);

  // Fatal API key errors must stop immediately without wasting failover calls
  if (
    msg.includes('api_key_invalid') ||
    msg.includes('api key not valid') ||
    msg.includes('api key is missing') ||
    msg.includes('invalid api key')
  ) {
    return {
      kind: 'invalid_key',
      shouldFailover: false,
      cooldownMs: 0,
      message: rawMessage,
    };
  }

  // Token / Quota exhaustion events (429 / RESOURCE_EXHAUSTED / token limits)
  if (
    status === 429 ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('resource exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit') ||
    msg.includes('rate_limit') ||
    msg.includes('too many requests') ||
    msg.includes('token') && (msg.includes('limit') || msg.includes('exceeded') || msg.includes('exhaust'))
  ) {
    return {
      kind: 'token_exhausted',
      shouldFailover: true,
      cooldownMs: TOKEN_EXHAUSTED_COOLDOWN_MS,
      message: rawMessage,
    };
  }

  // Traffic spike / model overload / transient upstream unavailability
  if (
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    msg.includes('503') ||
    msg.includes('500') ||
    msg.includes('502') ||
    msg.includes('504') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('high demand') ||
    msg.includes('spike') ||
    msg.includes('deadline_exceeded') ||
    msg.includes('timed out') ||
    msg.includes('timeout') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('internal error')
  ) {
    return {
      kind: 'spike_overload',
      shouldFailover: true,
      cooldownMs: SPIKE_OVERLOAD_COOLDOWN_MS,
      message: rawMessage,
    };
  }

  // Model not found / unsupported / tier mismatch on a specific model ID
  if (
    status === 404 ||
    status === 403 ||
    msg.includes('404') ||
    msg.includes('not_found') ||
    msg.includes('not found') ||
    msg.includes('is not supported') ||
    msg.includes('does not exist') ||
    msg.includes('deprecated') ||
    msg.includes('permission_denied') ||
    msg.includes('paid')
  ) {
    return {
      kind: 'model_unavailable',
      shouldFailover: true,
      cooldownMs: MODEL_UNAVAILABLE_COOLDOWN_MS,
      message: rawMessage,
    };
  }

  return {
    kind: 'other',
    shouldFailover: false,
    cooldownMs: 0,
    message: rawMessage,
  };
};

const buildOrderedCandidates = (preferredModel?: string): {
  primaryModel: GeminiPoolModelId;
  activeQueue: GeminiPoolModelId[];
  skippedAttempts: ModelAttemptRecord[];
} => {
  const now = Date.now();
  const validIds = BURMESE_GEMINI_MODEL_POOL.map((m) => m.id);
  const resolvedPreferred: GeminiPoolModelId =
    preferredModel && validIds.includes(preferredModel as GeminiPoolModelId)
      ? (preferredModel as GeminiPoolModelId)
      : 'gemini-4-hydrogen';

  const baseOrder: GeminiPoolModelId[] = [
    resolvedPreferred,
    ...validIds.filter((id) => id !== resolvedPreferred),
  ];

  const healthy: GeminiPoolModelId[] = [];
  const coolingDown: GeminiPoolModelId[] = [];
  const skippedAttempts: ModelAttemptRecord[] = [];

  for (const id of baseOrder) {
    const state = ensureState(id);
    if (state.cooldownUntil > now) {
      coolingDown.push(id);
      skippedAttempts.push({
        model: id,
        label: getModelLabel(id),
        status: 'skipped_cooldown',
        reason: state.lastEvent && state.lastEvent !== 'ok' ? state.lastEvent : undefined,
        detail: `Cooling down (${Math.ceil((state.cooldownUntil - now) / 1000)}s remaining)`,
      });
    } else {
      healthy.push(id);
    }
  }

  // If ALL models happen to be in cooldown at once, retry cooling-down models starting with earliest cooldown expiry
  const fallbackPool =
    healthy.length > 0
      ? healthy
      : [...coolingDown].sort(
          (a, b) => ensureState(a).cooldownUntil - ensureState(b).cooldownUntil
        );

  return {
    primaryModel: resolvedPreferred,
    activeQueue: fallbackPool,
    skippedAttempts,
  };
};

const sanitizeParamsForModel = (
  modelId: GeminiPoolModelId,
  params: Omit<GenerateContentParameters, 'model'>
): GenerateContentParameters => {
  const def = BURMESE_GEMINI_MODEL_POOL.find((m) => m.id === modelId);
  const configCopy = params.config ? { ...params.config } : undefined;

  if (configCopy && def && !def.supportsThinkingLevel && 'thinkingConfig' in configCopy) {
    delete (configCopy as Record<string, unknown>).thinkingConfig;
  }

  return {
    ...params,
    model: modelId,
    config: configCopy,
  };
};

export async function generateContentWithAutoFailover(
  ai: GoogleGenAI,
  params: Omit<GenerateContentParameters, 'model'>,
  options?: { preferredModel?: string }
): Promise<{
  response: GenerateContentResponse;
  modelInfo: ModelFailoverInfo;
}> {
  const { primaryModel, activeQueue, skippedAttempts } = buildOrderedCandidates(
    options?.preferredModel
  );
  const attempts: ModelAttemptRecord[] = [...skippedAttempts];
  let firstFailoverReason: FailoverEventType | undefined = skippedAttempts.find(
    (a) => a.reason && a.reason !== 'invalid_key' && a.reason !== 'other'
  )?.reason as FailoverEventType | undefined;

  let lastError: unknown = null;

  for (const modelId of activeQueue) {
    const state = ensureState(modelId);
    const requestParams = sanitizeParamsForModel(modelId, params);

    try {
      const response = await ai.models.generateContent(requestParams);
      state.cooldownUntil = 0;
      state.lastEvent = 'ok';
      state.lastError = null;
      state.successCount += 1;
      state.lastUsedAt = Date.now();

      attempts.push({
        model: modelId,
        label: getModelLabel(modelId),
        status: 'ok',
      });

      const switched = modelId !== primaryModel;
      return {
        response,
        modelInfo: {
          modelUsed: modelId,
          modelLabel: getModelLabel(modelId),
          primaryModel,
          switched,
          failoverReason: switched ? firstFailoverReason || 'spike_overload' : undefined,
          attempts,
        },
      };
    } catch (err) {
      lastError = err;
      const classified = classifyGeminiError(err);

      // If config incompatibility (e.g., thinkingConfig or googleSearch rejected by a fallback model), retry same model without optional extras once
      const lowerMsg = classified.message.toLowerCase();
      if (
        !classified.shouldFailover &&
        (lowerMsg.includes('thinking') || lowerMsg.includes('googlesearch') || lowerMsg.includes('tool'))
      ) {
        try {
          const strippedConfig = requestParams.config ? { ...requestParams.config } : undefined;
          if (strippedConfig) {
            delete (strippedConfig as Record<string, unknown>).thinkingConfig;
            if (lowerMsg.includes('googlesearch') || lowerMsg.includes('tool')) {
              delete (strippedConfig as Record<string, unknown>).tools;
            }
          }
          const retryResponse = await ai.models.generateContent({
            ...requestParams,
            config: strippedConfig,
          });
          state.cooldownUntil = 0;
          state.lastEvent = 'ok';
          state.lastError = null;
          state.successCount += 1;
          state.lastUsedAt = Date.now();

          attempts.push({
            model: modelId,
            label: getModelLabel(modelId),
            status: 'ok',
          });

          const switched = modelId !== primaryModel;
          return {
            response: retryResponse,
            modelInfo: {
              modelUsed: modelId,
              modelLabel: getModelLabel(modelId),
              primaryModel,
              switched,
              failoverReason: switched ? firstFailoverReason || 'spike_overload' : undefined,
              attempts,
            },
          };
        } catch (retryErr) {
          lastError = retryErr;
        }
      }

      if (classified.kind === 'invalid_key') {
        attempts.push({
          model: modelId,
          label: getModelLabel(modelId),
          status: 'failed',
          reason: 'invalid_key',
          detail: classified.message,
        });
        throw err;
      }

      if (classified.shouldFailover) {
        state.cooldownUntil = Date.now() + classified.cooldownMs;
        state.lastEvent = classified.kind as FailoverEventType;
        state.lastError = classified.message.slice(0, 220);
        state.failoverCount += 1;

        if (!firstFailoverReason) {
          firstFailoverReason = classified.kind as FailoverEventType;
        }

        attempts.push({
          model: modelId,
          label: getModelLabel(modelId),
          status: 'failed',
          reason: classified.kind,
          detail: classified.message.slice(0, 180),
        });

        console.warn(
          `[GeminiModelManager] ${modelId} encountered ${classified.kind}; failing over to next Burmese-compatible Gemini model. Detail: ${classified.message.slice(0, 150)}`
        );
        continue;
      }

      attempts.push({
        model: modelId,
        label: getModelLabel(modelId),
        status: 'failed',
        reason: classified.kind,
        detail: classified.message.slice(0, 180),
      });
      throw err;
    }
  }

  // All models in pool failed
  const baseMessage =
    lastError instanceof Error ? lastError.message : 'All Gemini models in the pool failed.';
  const triedList = attempts.map((a) => `${a.model} (${a.status})`).join(', ');
  throw new Error(
    `Gemini models (${triedList}) အားလုံးတွင် ယာယီ token ပြည့်ခြင်း သို့မဟုတ် traffic spike ဖြစ်ပေါ်နေပါသည်။ ခေတ္တစောင့်ဆိုင်း၍ ထပ်မံကြိုးစားပါ။ (${baseMessage})`
  );
}
