export enum InputMode {
  URL = 'URL',
  COPIED_TEXT = 'COPIED_TEXT',
}

export enum ScriptType {
  NEWS_POST = 'NEWS_POST',
  VIDEO_VOICEOVER = 'VIDEO_VOICEOVER',
}

export enum ContentStyleType {
  TYPE_1_LITERAL = 'TYPE_1_LITERAL',
  TYPE_2_MIZZIMA_REPORTING = 'TYPE_2_MIZZIMA_REPORTING',
  TYPE_3_LIVE_EVENT = 'TYPE_3_LIVE_EVENT',
}

export enum OutputLengthMode {
  STANDARD = 'STANDARD',
  LONG_FORM = 'LONG_FORM',
}

export enum OutputLanguageMode {
  BURMESE = 'BURMESE',
  ENGLISH = 'ENGLISH',
}

export enum EnglishTranslationStyle {
  JOURNALIST_STYLE = 'JOURNALIST_STYLE',
  LITERAL_ENGLISH = 'LITERAL_ENGLISH',
}

export interface WebSource {
  uri: string;
  title: string;
}

export interface GroundingChunk {
  web?: WebSource;
}

export interface SEOData {
  optimizedTitle: string;
  hashtags: string[];
  metaDescription: string;
}

export type GeminiPoolModelId =
  | 'gemini-4-hydrogen'
  | 'gemini-3.1-flash-lite';

export type PreferredModelOption = 'auto' | GeminiPoolModelId;

export interface ModelHealthSnapshot {
  id: GeminiPoolModelId;
  label: string;
  tier: string;
  burmeseProfile: string;
  status: 'healthy' | 'cooldown' | 'unavailable';
  cooldownSecondsRemaining: number;
  lastEvent: 'ok' | 'token_exhausted' | 'spike_overload' | 'model_unavailable' | null;
  lastError: string | null;
  successCount: number;
  failoverCount: number;
}

export type TranslationEngineOption = 'auto' | 'openai_free' | 'gemini';
export type TranslationEngineUsed = 'openai_free' | 'gemini';

export interface TranslationEngineHealth {
  id: 'openai_free';
  label: string;
  model?: string;
  providerName?: string;
  configured: boolean;
  status: 'ready' | 'cooldown' | 'unconfigured';
  cooldownSecondsRemaining: number;
  lastEvent: 'ok' | 'quota_exceeded' | 'unavailable' | 'error' | null;
  lastError: string | null;
  successCount: number;
  failoverCount: number;
}

export interface TranslationFailoverInfo {
  engineUsed: TranslationEngineUsed;
  engineLabel: string;
  switched: boolean;
  failoverReason?: string;
}

export interface ModelFailoverInfo {
  modelUsed: GeminiPoolModelId;
  modelLabel: string;
  primaryModel: GeminiPoolModelId;
  switched: boolean;
  failoverReason?: 'token_exhausted' | 'spike_overload' | 'model_unavailable';
  attempts: Array<{
    model: GeminiPoolModelId;
    label: string;
    status: 'ok' | 'failed' | 'skipped_cooldown';
    reason?: string;
    detail?: string;
  }>;
}

export interface GeneratedNewsTitleItem {
  angle: string;
  title: string;
  seoFocus: string;
}

export interface NewsTitleGeneratorResult {
  titles: GeneratedNewsTitleItem[];
  primaryKeyword: string;
  hashtags: string[];
  modelInfo?: ModelFailoverInfo;
}

export interface GeneratedNewsBulletinItem {
  label: string;
  headline: string;
  summary: string;
}

export interface NewsBulletinsGeneratorResult {
  bulletins: GeneratedNewsBulletinItem[];
  tickerLine: string;
  hashtags: string[];
  modelInfo?: ModelFailoverInfo;
}

export interface GeneratedScriptResponse {
  script: string;
  sources?: GroundingChunk[];
  intermediateTranslation?: string;
  fromCache?: boolean;
  seoData?: SEOData;
  category?: string;
  titlesResult?: NewsTitleGeneratorResult;
  bulletinsResult?: NewsBulletinsGeneratorResult;
  modelInfo?: ModelFailoverInfo;
  translationEngineInfo?: TranslationFailoverInfo;
  outputLanguage?: OutputLanguageMode;
}

export interface GenerationMetadata {
  generatedAt: string;
  sourceLink: string | null;
  username: string;
}

export interface Candidate {
  groundingMetadata?: {
    groundingChunks?: GroundingChunk[];
  };
}

export type GlossaryCategory =
  | 'နိုင်ငံရေး'
  | 'ဂုဏ်ပုဒ်/အမည်'
  | 'တိုင်းရင်းသား/ပါတီ'
  | 'သတ်ပုံ/ဝေါဟာရ'
  | 'အခေါ်အဝေါ်'
  | 'လူပုဂ္ဂိုလ်'
  | 'အထွေထွေ';

export type GlossaryRole = 'owner' | 'editor' | 'viewer';

export interface BurmeseGlossaryEntry {
  id: string;
  burmeseTerm: string;
  preferredUsage: string;
  avoidUsage: string;
  category: GlossaryCategory;
  notes: string;
  updatedAtIso: string;
  updatedByEmail: string;
  createdByUid?: string;
  createdByEmail?: string;
}

export interface EditorialGlossarySheet {
  sheetTitle: string;
  linkedExcelUrl: string;
  linkedExcelName: string;
  entries: BurmeseGlossaryEntry[];
  updatedByUid: string;
  updatedByEmail: string;
}

export interface AuthorizedEditorRecord {
  email: string;
  role: GlossaryRole;
  displayName?: string;
  addedByUid: string;
}

export interface GeneratedHistoryItem {
  id: string;
  timestamp: number;
  expiresAt: number;
  headlineOrSnippet: string;
  script: string;
  intermediateTranslation?: string;
  outputLanguage: OutputLanguageMode;
  contentType: ScriptType;
  contentStyle: ContentStyleType;
  outputLength: OutputLengthMode;
  category?: string;
  seoData?: SEOData;
  titlesResult?: NewsTitleGeneratorResult;
  bulletinsResult?: NewsBulletinsGeneratorResult;
  groundingSources?: GroundingChunk[];
  modelInfo?: ModelFailoverInfo;
  translationEngineInfo?: TranslationFailoverInfo;
  generationMetadata?: GenerationMetadata;
  proofreadScriptContent?: string;
  extractedKeywords?: string[];
  sourceInputPreview: string;
}