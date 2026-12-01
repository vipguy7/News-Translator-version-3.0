import { BurmeseGlossaryEntry, GlossaryCategory } from '../types';

export const GOOGLE_WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/spreadsheets.readonly',
];

// Strictly in-memory token storage (never localStorage or sessionStorage)
let cachedGoogleAccessToken: string | null = null;

export const setGoogleWorkspaceAccessToken = (token: string | null) => {
  cachedGoogleAccessToken = token;
};

export const getGoogleWorkspaceAccessToken = (): string | null => {
  return cachedGoogleAccessToken;
};

export const clearGoogleWorkspaceAccessToken = () => {
  cachedGoogleAccessToken = null;
};

export interface GoogleSheetSummary {
  id: string;
  name: string;
  webViewLink: string;
  modifiedTime?: string;
}

export interface GoogleSpreadsheetMetadata {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  sheetNames: string[];
}

const VALID_CATEGORIES: GlossaryCategory[] = [
  'နိုင်ငံရေး',
  'ဂုဏ်ပုဒ်/အမည်',
  'တိုင်းရင်းသား/ပါတီ',
  'သတ်ပုံ/ဝေါဟာရ',
  'အခေါ်အဝေါ်',
  'လူပုဂ္ဂိုလ်',
  'အထွေထွေ',
];

const GLOSSARY_HEADER_ROW = [
  'Burmese Term / Phrase (မြန်မာစကားလုံး)',
  'Preferred Usage (သုံးစွဲရမည့် စံနှုန်း)',
  'Avoided Form (ရှောင်ကြဉ်ရမည့် ပုံစံ)',
  'Category (ကဏ္ဍ)',
  'Notes (အယ်ဒီတာ မှတ်ချက်)',
  'Updated By',
  'Updated Date',
];

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) return urlMatch[1];
  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) return trimmed;
  return null;
}

async function googleApiFetch(url: string, init: RequestInit = {}): Promise<any> {
  const token = cachedGoogleAccessToken;
  if (!token) {
    throw new Error(
      'Google Sheets ချိတ်ဆက်ခွင့် Token မရှိသေးပါ။ "Connect Google Sheets" ခလုတ်ကို နှိပ်၍ ခွင့်ပြုချက် ရယူပါ။'
    );
  }

  const headers = new Headers(init.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, { ...init, headers });

  if (res.status === 401) {
    cachedGoogleAccessToken = null;
    throw new Error(
      'Google Sheets ဝင်ရောက်ခွင့် သက်တမ်းကုန်ဆုံးသွားပါသည်။ "Connect Google Sheets" ကို ထပ်မံနှိပ်၍ ချိတ်ဆက်ပေးပါ။'
    );
  }

  const json = await res.json().catch(() => ({}));
  if (res.status === 403) {
    const errMsg = String(json?.error?.message || '');
    if (
      errMsg.toLowerCase().includes('insufficient') ||
      errMsg.toLowerCase().includes('scope')
    ) {
      cachedGoogleAccessToken = null;
      throw new Error(
        'Google Sheets နှင့် Drive ခွင့်ပြုချက် (Scope) မပြည့်စုံပါ။ "Sign in / Connect Google Sheets" ကို နှိပ်၍ ခွင့်ပြုချက် ပြန်လည်ပေးအပ်ပါ။'
      );
    }
  }
  if (!res.ok) {
    throw new Error(json?.error?.message || `Google API request failed (${res.status})`);
  }
  return json;
}

export async function listUserGoogleSheets(): Promise<GoogleSheetSummary[]> {
  const q = encodeURIComponent(
    "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false"
  );
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,webViewLink,modifiedTime)&orderBy=modifiedTime desc&pageSize=30`;
  const data = await googleApiFetch(url);
  return Array.isArray(data.files) ? data.files : [];
}

export async function getSpreadsheetMetadata(
  spreadsheetId: string
): Promise<GoogleSpreadsheetMetadata> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties(title)`;
  const data = await googleApiFetch(url);
  const sheetNames: string[] = Array.isArray(data.sheets)
    ? data.sheets
        .map((s: any) => s?.properties?.title)
        .filter((t: unknown): t is string => typeof t === 'string' && t.length > 0)
    : [];

  return {
    spreadsheetId: data.spreadsheetId || spreadsheetId,
    spreadsheetUrl:
      data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    title: data.properties?.title || 'Google Sheet',
    sheetNames,
  };
}

function entriesToSheetRows(entries: BurmeseGlossaryEntry[], fallbackEmail: string): string[][] {
  const rows = entries.map((entry) => [
    entry.burmeseTerm || '',
    entry.preferredUsage || '',
    entry.avoidUsage || '',
    entry.category || 'သတ်ပုံ/ဝေါဟာရ',
    entry.notes || '',
    entry.updatedByEmail || fallbackEmail,
    entry.updatedAtIso ? entry.updatedAtIso.slice(0, 10) : new Date().toISOString().slice(0, 10),
  ]);
  return [GLOSSARY_HEADER_ROW, ...rows];
}

export async function createGlossaryGoogleSheet(
  title: string,
  entries: BurmeseGlossaryEntry[],
  userEmail: string
): Promise<GoogleSpreadsheetMetadata> {
  const initialTabName = 'Burmese Glossary';
  const created = await googleApiFetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    body: JSON.stringify({
      properties: {
        title: title.trim() || 'Mizzima Managing Editor — Burmese Glossary',
      },
      sheets: [
        {
          properties: {
            title: initialTabName,
          },
        },
      ],
    }),
  });

  const spreadsheetId: string = created.spreadsheetId;
  const spreadsheetUrl: string =
    created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  const values = entriesToSheetRows(entries, userEmail);
  const range = encodeURIComponent(`'${initialTabName}'!A1`);
  await googleApiFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${range}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      body: JSON.stringify({ values }),
    }
  );

  return {
    spreadsheetId,
    spreadsheetUrl,
    title: created.properties?.title || title,
    sheetNames: [initialTabName],
  };
}

export async function readGlossaryFromGoogleSheet(
  spreadsheetId: string,
  sheetName: string,
  userEmail: string
): Promise<BurmeseGlossaryEntry[]> {
  const safeTab = sheetName.replace(/'/g, "''");
  const range = encodeURIComponent(`'${safeTab}'!A1:H2000`);
  const data = await googleApiFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${range}`
  );

  const rows: string[][] = Array.isArray(data.values) ? data.values : [];
  if (rows.length === 0) return [];

  // Detect optional header row
  const firstRowJoined = rows[0].join(' ').toLowerCase();
  const hasHeader =
    firstRowJoined.includes('burmese') ||
    firstRowJoined.includes('preferred') ||
    firstRowJoined.includes('မြန်မာ') ||
    firstRowJoined.includes('စံနှုန်း');

  const dataRows = hasHeader ? rows.slice(1) : rows;
  const nowIso = new Date().toISOString();

  return dataRows
    .map((row, idx): BurmeseGlossaryEntry | null => {
      const burmeseTerm = String(row[0] ?? '').trim();
      const preferredUsage = String(row[1] ?? '').trim();
      if (!burmeseTerm || !preferredUsage) return null;

      const avoidUsage = String(row[2] ?? '').trim();
      const rawCat = String(row[3] ?? '').trim();
      const category = (VALID_CATEGORIES.includes(rawCat as GlossaryCategory)
        ? rawCat
        : 'သတ်ပုံ/ဝေါဟာရ') as GlossaryCategory;
      const notes = String(row[4] ?? '').trim();
      const updatedByEmail = String(row[5] ?? userEmail).trim();

      return {
        id: `gsheet_${Date.now()}_${idx}`,
        burmeseTerm,
        preferredUsage,
        avoidUsage,
        category,
        notes,
        updatedAtIso: nowIso,
        updatedByEmail,
      };
    })
    .filter((item): item is BurmeseGlossaryEntry => item !== null);
}

export async function writeGlossaryToGoogleSheet(
  spreadsheetId: string,
  sheetName: string,
  entries: BurmeseGlossaryEntry[],
  userEmail: string
): Promise<number> {
  const safeTab = sheetName.replace(/'/g, "''");
  const clearRange = encodeURIComponent(`'${safeTab}'!A1:H2000`);
  await googleApiFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${clearRange}:clear`,
    { method: 'POST' }
  );

  const values = entriesToSheetRows(entries, userEmail);
  const writeRange = encodeURIComponent(`'${safeTab}'!A1`);
  await googleApiFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${writeRange}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      body: JSON.stringify({ values }),
    }
  );

  return entries.length;
}
