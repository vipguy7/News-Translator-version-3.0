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

export interface GeneratedNewsTitleItem {
  angle: string;
  title: string;
  seoFocus: string;
}

export interface NewsTitleGeneratorResult {
  titles: GeneratedNewsTitleItem[];
  primaryKeyword: string;
  hashtags: string[];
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
  | 'အထွေထွေ';

export interface BurmeseGlossaryEntry {
  id: string;
  burmeseTerm: string;
  preferredUsage: string;
  avoidUsage: string;
  category: GlossaryCategory;
  notes: string;
  updatedAtIso: string;
  updatedByEmail: string;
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
  role: 'managing_editor' | 'editor';
  displayName?: string;
  addedByUid: string;
}