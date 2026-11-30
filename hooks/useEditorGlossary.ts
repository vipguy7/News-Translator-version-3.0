import { useState, useEffect, useCallback } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import * as XLSX from 'xlsx';
import {
  AuthorizedEditorRecord,
  BurmeseGlossaryEntry,
  EditorialGlossarySheet,
  GlossaryCategory,
} from '../types';
import {
  addAuthorizedEditor,
  listAuthorizedEditors,
  removeAuthorizedEditor,
  saveGlossarySheetChanges,
  subscribeGlossarySheet,
} from '../services/firebaseService';
import {
  GoogleSheetSummary,
  createGlossaryGoogleSheet,
  extractSpreadsheetId,
  getSpreadsheetMetadata,
  listUserGoogleSheets,
  readGlossaryFromGoogleSheet,
  writeGlossaryToGoogleSheet,
} from '../services/googleSheetsService';

interface UseEditorGlossaryParams {
  currentUser: FirebaseUser | null;
  isSelectedEditor: boolean;
  isManagingEditor: boolean;
  hasGoogleSheetsToken: boolean;
  onRefreshTokenStatus: () => void;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const VALID_CATEGORIES: GlossaryCategory[] = [
  'နိုင်ငံရေး',
  'ဂုဏ်ပုဒ်/အမည်',
  'တိုင်းရင်းသား/ပါတီ',
  'သတ်ပုံ/ဝေါဟာရ',
  'အထွေထွေ',
];

export function useEditorGlossary({
  currentUser,
  isSelectedEditor,
  isManagingEditor,
  hasGoogleSheetsToken,
  onRefreshTokenStatus,
  notify,
}: UseEditorGlossaryParams) {
  const [sheet, setSheet] = useState<EditorialGlossarySheet>({
    sheetTitle: 'Mizzima Managing Editor — Burmese Words & Phrases Master Sheet',
    linkedExcelUrl: '',
    linkedExcelName: 'Mizzima_Burmese_House_Style_Glossary.xlsx',
    entries: [],
    updatedByUid: '',
    updatedByEmail: '',
  });
  const [glossaryLoading, setGlossaryLoading] = useState<boolean>(false);
  const [isSavingSheet, setIsSavingSheet] = useState<boolean>(false);
  const [authorizedEditors, setAuthorizedEditors] = useState<AuthorizedEditorRecord[]>([]);

  // Google Sheets state
  const [driveSheets, setDriveSheets] = useState<GoogleSheetSummary[]>([]);
  const [isLoadingDriveSheets, setIsLoadingDriveSheets] = useState<boolean>(false);
  const [isSyncingGoogleSheet, setIsSyncingGoogleSheet] = useState<boolean>(false);
  const [activeSpreadsheetId, setActiveSpreadsheetId] = useState<string>('');
  const [activeSpreadsheetTitle, setActiveSpreadsheetTitle] = useState<string>('');
  const [availableSheetTabs, setAvailableSheetTabs] = useState<string[]>([]);
  const [selectedSheetTab, setSelectedSheetTab] = useState<string>('');

  useEffect(() => {
    if (!currentUser || !isSelectedEditor) {
      setSheet((prev) => ({ ...prev, entries: [] }));
      return;
    }

    setGlossaryLoading(true);
    const unsubscribe = subscribeGlossarySheet(
      (data) => {
        setSheet(data);
        setGlossaryLoading(false);
      },
      (err) => {
        console.error('Glossary subscription error:', err);
        setGlossaryLoading(false);
      }
    );

    return unsubscribe;
  }, [currentUser, isSelectedEditor]);

  const refreshAuthorizedEditors = useCallback(async () => {
    if (!currentUser || !isManagingEditor) {
      setAuthorizedEditors([]);
      return;
    }
    try {
      const list = await listAuthorizedEditors();
      setAuthorizedEditors(list);
    } catch (err) {
      console.error('Failed to load authorized editors:', err);
    }
  }, [currentUser, isManagingEditor]);

  useEffect(() => {
    refreshAuthorizedEditors();
  }, [refreshAuthorizedEditors]);

  const loadSpreadsheetMetadata = useCallback(
    async (spreadsheetId: string) => {
      try {
        const meta = await getSpreadsheetMetadata(spreadsheetId);
        setActiveSpreadsheetId(meta.spreadsheetId);
        setActiveSpreadsheetTitle(meta.title);
        setAvailableSheetTabs(meta.sheetNames);
        setSelectedSheetTab((prev) =>
          prev && meta.sheetNames.includes(prev) ? prev : meta.sheetNames[0] || ''
        );
        return meta;
      } catch (err: any) {
        onRefreshTokenStatus();
        throw err;
      }
    },
    [onRefreshTokenStatus]
  );

  const refreshDriveSheets = useCallback(async () => {
    if (!currentUser || !isSelectedEditor || !hasGoogleSheetsToken) return;
    setIsLoadingDriveSheets(true);
    try {
      const files = await listUserGoogleSheets();
      setDriveSheets(files);
      const linkedId = extractSpreadsheetId(sheet.linkedExcelUrl || '');
      if (linkedId) {
        await loadSpreadsheetMetadata(linkedId);
      }
    } catch (err: any) {
      console.error('Failed to list Google Sheets:', err);
      onRefreshTokenStatus();
      notify(err?.message || 'Google Sheets စာရင်း ရယူခြင်း မအောင်မြင်ပါ။', 'error');
    } finally {
      setIsLoadingDriveSheets(false);
    }
  }, [
    currentUser,
    isSelectedEditor,
    hasGoogleSheetsToken,
    sheet.linkedExcelUrl,
    loadSpreadsheetMetadata,
    onRefreshTokenStatus,
    notify,
  ]);

  useEffect(() => {
    if (hasGoogleSheetsToken && isSelectedEditor) {
      refreshDriveSheets();
    } else {
      setDriveSheets([]);
      setAvailableSheetTabs([]);
      setSelectedSheetTab('');
      setActiveSpreadsheetId('');
      setActiveSpreadsheetTitle('');
    }
  }, [hasGoogleSheetsToken, isSelectedEditor]);

  const selectGoogleSheet = useCallback(
    async (urlOrId: string): Promise<boolean> => {
      if (!currentUser || !isSelectedEditor) return false;
      const spreadsheetId = extractSpreadsheetId(urlOrId);
      if (!spreadsheetId) {
        notify('Google Sheet URL သို့မဟုတ် Spreadsheet ID ပုံစံ မမှန်ကန်ပါ။', 'error');
        return false;
      }
      setIsSyncingGoogleSheet(true);
      try {
        const meta = await loadSpreadsheetMetadata(spreadsheetId);
        await saveGlossarySheetChanges(currentUser, (curr) => ({
          ...curr,
          linkedExcelUrl: meta.spreadsheetUrl,
          linkedExcelName: meta.title,
        }));
        notify(`"${meta.title}" Google Sheet ကို ချိတ်ဆက်ပြီးပါပြီ။`, 'success');
        return true;
      } catch (err: any) {
        onRefreshTokenStatus();
        notify(err?.message || 'Google Sheet ချိတ်ဆက်ခြင်း မအောင်မြင်ပါ။', 'error');
        return false;
      } finally {
        setIsSyncingGoogleSheet(false);
      }
    },
    [currentUser, isSelectedEditor, loadSpreadsheetMetadata, onRefreshTokenStatus, notify]
  );

  const createNewGoogleSheet = useCallback(
    async (customTitle?: string): Promise<boolean> => {
      if (!currentUser || !isSelectedEditor) return false;
      setIsSyncingGoogleSheet(true);
      try {
        const title =
          customTitle?.trim() || 'Mizzima Managing Editor — Burmese Glossary';
        const meta = await createGlossaryGoogleSheet(
          title,
          sheet.entries,
          currentUser.email || ''
        );
        setActiveSpreadsheetId(meta.spreadsheetId);
        setActiveSpreadsheetTitle(meta.title);
        setAvailableSheetTabs(meta.sheetNames);
        setSelectedSheetTab(meta.sheetNames[0] || '');
        await saveGlossarySheetChanges(currentUser, (curr) => ({
          ...curr,
          linkedExcelUrl: meta.spreadsheetUrl,
          linkedExcelName: meta.title,
        }));
        const files = await listUserGoogleSheets();
        setDriveSheets(files);
        notify(`Google Sheet အသစ် "${meta.title}" ကို ဖန်တီးချိတ်ဆက်ပြီးပါပြီ။`, 'success');
        return true;
      } catch (err: any) {
        onRefreshTokenStatus();
        notify(err?.message || 'Google Sheet အသစ်ဖန်တီးခြင်း မအောင်မြင်ပါ။', 'error');
        return false;
      } finally {
        setIsSyncingGoogleSheet(false);
      }
    },
    [currentUser, isSelectedEditor, sheet.entries, onRefreshTokenStatus, notify]
  );

  const pullFromGoogleSheet = useCallback(async (): Promise<void> => {
    if (!currentUser || !isSelectedEditor || !activeSpreadsheetId || !selectedSheetTab) {
      notify('Google Sheet နှင့် Sheet Tab ကို ဦးစွာ ရွေးချယ်ပါ။', 'error');
      return;
    }
    setIsSyncingGoogleSheet(true);
    try {
      const incoming = await readGlossaryFromGoogleSheet(
        activeSpreadsheetId,
        selectedSheetTab,
        currentUser.email || ''
      );
      if (incoming.length === 0) {
        notify(`"${selectedSheetTab}" Tab ထဲတွင် ထည့်သွင်းနိုင်သော ဝေါဟာရများ မတွေ့ရှိပါ။`, 'info');
        return;
      }

      await saveGlossarySheetChanges(currentUser, (curr) => {
        const existingMap = new Map(curr.entries.map((e) => [e.burmeseTerm, e]));
        incoming.forEach((item) => {
          existingMap.set(item.burmeseTerm, item);
        });
        return {
          ...curr,
          entries: Array.from(existingMap.values()),
        };
      });

      notify(
        `Google Sheet ("${selectedSheetTab}") မှ ဝေါဟာရ (${incoming.length}) ခု ဖတ်ယူချိတ်ဆက်ပြီးပါပြီ။`,
        'success'
      );
    } catch (err: any) {
      onRefreshTokenStatus();
      notify(err?.message || 'Google Sheet မှ ဖတ်ယူခြင်း မအောင်မြင်ပါ။', 'error');
    } finally {
      setIsSyncingGoogleSheet(false);
    }
  }, [
    currentUser,
    isSelectedEditor,
    activeSpreadsheetId,
    selectedSheetTab,
    onRefreshTokenStatus,
    notify,
  ]);

  const pushToGoogleSheet = useCallback(async (): Promise<boolean> => {
    if (!currentUser || !isSelectedEditor || !activeSpreadsheetId || !selectedSheetTab) {
      notify('Google Sheet နှင့် Sheet Tab ကို ဦးစွာ ရွေးချယ်ပါ။', 'error');
      return false;
    }
    setIsSyncingGoogleSheet(true);
    try {
      const writtenCount = await writeGlossaryToGoogleSheet(
        activeSpreadsheetId,
        selectedSheetTab,
        sheet.entries,
        currentUser.email || ''
      );
      notify(
        `Google Sheet ("${selectedSheetTab}") သို့ ဝေါဟာရ (${writtenCount}) ခု အောင်မြင်စွာ သိမ်းဆည်းပြီးပါပြီ။`,
        'success'
      );
      return true;
    } catch (err: any) {
      onRefreshTokenStatus();
      notify(err?.message || 'Google Sheet သို့ ရေးသွင်းခြင်း မအောင်မြင်ပါ။', 'error');
      return false;
    } finally {
      setIsSyncingGoogleSheet(false);
    }
  }, [
    currentUser,
    isSelectedEditor,
    activeSpreadsheetId,
    selectedSheetTab,
    sheet.entries,
    onRefreshTokenStatus,
    notify,
  ]);

  const addEntry = useCallback(
    async (draft: {
      burmeseTerm: string;
      preferredUsage: string;
      avoidUsage: string;
      category: GlossaryCategory;
      notes: string;
    }): Promise<boolean> => {
      if (!currentUser || !isSelectedEditor) return false;
      if (!draft.burmeseTerm.trim() || !draft.preferredUsage.trim()) {
        notify('မြန်မာစကားလုံးနှင့် သုံးစွဲရမည့် စံနှုန်းကို ဖြည့်စွက်ပါ။', 'error');
        return false;
      }

      setIsSavingSheet(true);
      try {
        const newEntry: BurmeseGlossaryEntry = {
          id: `term_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          burmeseTerm: draft.burmeseTerm.trim(),
          preferredUsage: draft.preferredUsage.trim(),
          avoidUsage: draft.avoidUsage.trim(),
          category: draft.category,
          notes: draft.notes.trim(),
          updatedAtIso: new Date().toISOString(),
          updatedByEmail: currentUser.email || '',
        };

        await saveGlossarySheetChanges(currentUser, (curr) => ({
          ...curr,
          entries: [newEntry, ...curr.entries],
        }));
        notify('ဝေါဟာရအသစ်ကို စာရင်းတွင် သိမ်းဆည်းပြီးပါပြီ။', 'success');
        return true;
      } catch (err: any) {
        notify(err?.message || 'သိမ်းဆည်းခြင်း မအောင်မြင်ပါ။', 'error');
        return false;
      } finally {
        setIsSavingSheet(false);
      }
    },
    [currentUser, isSelectedEditor, notify]
  );

  const updateEntry = useCallback(
    async (updatedEntry: BurmeseGlossaryEntry): Promise<boolean> => {
      if (!currentUser || !isSelectedEditor) return false;
      if (!updatedEntry.burmeseTerm.trim() || !updatedEntry.preferredUsage.trim()) {
        notify('မြန်မာစကားလုံးနှင့် သုံးစွဲရမည့် စံနှုန်းကို ဖြည့်စွက်ပါ။', 'error');
        return false;
      }
      setIsSavingSheet(true);
      try {
        await saveGlossarySheetChanges(currentUser, (curr) => ({
          ...curr,
          entries: curr.entries.map((item) =>
            item.id === updatedEntry.id
              ? {
                  ...updatedEntry,
                  updatedAtIso: new Date().toISOString(),
                  updatedByEmail: currentUser.email || '',
                }
              : item
          ),
        }));
        notify('ဝေါဟာရ ပြင်ဆင်ချက်ကို သိမ်းဆည်းပြီးပါပြီ။', 'success');
        return true;
      } catch (err: any) {
        notify(err?.message || 'ပြင်ဆင်ခြင်း မအောင်မြင်ပါ။', 'error');
        return false;
      } finally {
        setIsSavingSheet(false);
      }
    },
    [currentUser, isSelectedEditor, notify]
  );

  const deleteEntry = useCallback(
    async (entryId: string): Promise<void> => {
      if (!currentUser || !isSelectedEditor) return;
      setIsSavingSheet(true);
      try {
        await saveGlossarySheetChanges(currentUser, (curr) => ({
          ...curr,
          entries: curr.entries.filter((item) => item.id !== entryId),
        }));
        notify('ဝေါဟာရကို စာရင်းမှ ဖယ်ရှားပြီးပါပြီ။', 'info');
      } catch (err: any) {
        notify(err?.message || 'ဖျက်သိမ်းခြင်း မအောင်မြင်ပါ။', 'error');
      } finally {
        setIsSavingSheet(false);
      }
    },
    [currentUser, isSelectedEditor, notify]
  );

  const saveLinkedExcelMetadata = useCallback(
    async (linkedExcelUrl: string, linkedExcelName: string): Promise<boolean> => {
      if (!currentUser || !isSelectedEditor) return false;
      const trimmedUrl = linkedExcelUrl.trim();
      if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
        notify('Sheet Link သည် http:// သို့မဟုတ် https:// ဖြင့် စတင်ရပါမည်။', 'error');
        return false;
      }
      setIsSavingSheet(true);
      try {
        await saveGlossarySheetChanges(currentUser, (curr) => ({
          ...curr,
          linkedExcelUrl: trimmedUrl,
          linkedExcelName: linkedExcelName.trim() || curr.linkedExcelName,
        }));
        const spreadsheetId = extractSpreadsheetId(trimmedUrl);
        if (spreadsheetId && hasGoogleSheetsToken) {
          await loadSpreadsheetMetadata(spreadsheetId);
        }
        notify('Sheet ချိတ်ဆက်မှုလင့်ခ်ကို သိမ်းဆည်းပြီးပါပြီ။', 'success');
        return true;
      } catch (err: any) {
        notify(err?.message || 'Link သိမ်းဆည်းခြင်း မအောင်မြင်ပါ။', 'error');
        return false;
      } finally {
        setIsSavingSheet(false);
      }
    },
    [currentUser, isSelectedEditor, hasGoogleSheetsToken, loadSpreadsheetMetadata, notify]
  );

  const exportToExcel = useCallback(() => {
    const rows = sheet.entries.map((entry, idx) => ({
      'စဉ် (No.)': idx + 1,
      'မြန်မာစကားလုံး / အသုံးအနှုန်း (Burmese Term / Phrase)': entry.burmeseTerm,
      'သုံးစွဲရမည့် စံနှုန်း / အဓိပ္ပာယ် (Preferred Usage)': entry.preferredUsage,
      'ရှောင်ကြဉ်ရမည့် ပုံစံ (Avoided Form)': entry.avoidUsage || '',
      'ကဏ္ဍ (Category)': entry.category,
      'အယ်ဒီတာ မှတ်ချက် (Notes)': entry.notes || '',
      'ပြင်ဆင်သူ (Updated By)': entry.updatedByEmail || '',
      'ပြင်ဆင်သည့်ရက်စွဲ (Updated Date)': entry.updatedAtIso
        ? entry.updatedAtIso.slice(0, 10)
        : '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(
      rows.length > 0
        ? rows
        : [
            {
              'စဉ် (No.)': 1,
              'မြန်မာစကားလုံး / အသုံးအနှုန်း (Burmese Term / Phrase)': 'ဥပမာ - စစ်ကော်မရှင်တပ်',
              'သုံးစွဲရမည့် စံနှုန်း / အဓိပ္ပာယ် (Preferred Usage)': 'စစ်ကော်မရှင်တပ် / စစ်အုပ်စုတပ်',
              'ရှောင်ကြဉ်ရမည့် ပုံစံ (Avoided Form)': 'တပ်မတော်',
              'ကဏ္ဍ (Category)': 'နိုင်ငံရေး',
              'အယ်ဒီတာ မှတ်ချက် (Notes)': 'Mizzima House Style Sample',
              'ပြင်ဆင်သူ (Updated By)': currentUser?.email || '',
              'ပြင်ဆင်သည့်ရက်စွဲ (Updated Date)': new Date().toISOString().slice(0, 10),
            },
          ]
    );

    worksheet['!cols'] = [
      { wch: 10 },
      { wch: 32 },
      { wch: 36 },
      { wch: 24 },
      { wch: 20 },
      { wch: 30 },
      { wch: 26 },
      { wch: 16 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Burmese Glossary');
    const baseName = (sheet.linkedExcelName || 'Mizzima_Burmese_Glossary')
      .replace(/\.(xlsx|xls|csv)$/i, '')
      .trim();
    XLSX.writeFile(workbook, `${baseName}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    notify('Excel (.xlsx) ဖိုင်ကို ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ။', 'success');
  }, [sheet, currentUser, notify]);

  const importFromExcel = useCallback(
    async (file: File): Promise<void> => {
      if (!currentUser || !isSelectedEditor) return;
      setIsSavingSheet(true);
      try {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(firstSheet, { defval: '' });

        const parsedEntries: BurmeseGlossaryEntry[] = rawRows
          .map((row, idx): BurmeseGlossaryEntry | null => {
            const values = Object.values(row).map((v) => String(v ?? '').trim());
            const burmeseTerm = String(
              row['မြန်မာစကားလုံး / အသုံးအနှုန်း (Burmese Term / Phrase)'] ??
                row['Burmese Term'] ??
                row['Term'] ??
                row['Phrase'] ??
                row['မြန်မာစကားလုံး'] ??
                values[0] ??
                ''
            ).trim();
            const preferredUsage = String(
              row['သုံးစွဲရမည့် စံနှုန်း / အဓိပ္ပာယ် (Preferred Usage)'] ??
                row['Preferred Usage'] ??
                row['Standard'] ??
                row['Definition'] ??
                row['သုံးစွဲရမည့် စံနှုန်း'] ??
                values[1] ??
                ''
            ).trim();

            if (!burmeseTerm || !preferredUsage) return null;

            const avoidUsage = String(
              row['ရှောင်ကြဉ်ရမည့် ပုံစံ (Avoided Form)'] ??
                row['Avoided Form'] ??
                row['Avoid'] ??
                ''
            ).trim();
            const rawCat = String(row['ကဏ္ဍ (Category)'] ?? row['Category'] ?? '').trim();
            const category = (VALID_CATEGORIES.includes(rawCat as GlossaryCategory)
              ? rawCat
              : 'သတ်ပုံ/ဝေါဟာရ') as GlossaryCategory;
            const notes = String(
              row['အယ်ဒီတာ မှတ်ချက် (Notes)'] ?? row['Notes'] ?? ''
            ).trim();

            return {
              id: `import_${Date.now()}_${idx}`,
              burmeseTerm,
              preferredUsage,
              avoidUsage,
              category,
              notes,
              updatedAtIso: new Date().toISOString(),
              updatedByEmail: currentUser.email || '',
            };
          })
          .filter((item): item is BurmeseGlossaryEntry => item !== null);

        if (parsedEntries.length === 0) {
          notify('Excel ဖိုင်ထဲတွင် ထည့်သွင်းနိုင်သော မြန်မာဝေါဟာရ စာတန်းများ မတွေ့ရှိပါ။', 'error');
          return;
        }

        await saveGlossarySheetChanges(currentUser, (curr) => {
          const existingTerms = new Set(curr.entries.map((e) => e.burmeseTerm));
          const uniqueIncoming = parsedEntries.filter((e) => !existingTerms.has(e.burmeseTerm));
          return {
            ...curr,
            entries: [...uniqueIncoming, ...curr.entries],
          };
        });

        notify(`Excel မှ ဝေါဟာရ (${parsedEntries.length}) ခု ဖတ်ယူချိတ်ဆက်ပြီးပါပြီ။`, 'success');
      } catch (err: any) {
        console.error('Excel import error:', err);
        notify(err?.message || 'Excel ဖိုင်ဖတ်ယူခြင်း မအောင်မြင်ပါ။', 'error');
      } finally {
        setIsSavingSheet(false);
      }
    },
    [currentUser, isSelectedEditor, notify]
  );

  const handleGrantEditorAccess = useCallback(
    async (email: string, displayName?: string): Promise<boolean> => {
      if (!currentUser || !isManagingEditor) return false;
      try {
        await addAuthorizedEditor(currentUser, email, displayName);
        await refreshAuthorizedEditors();
        notify(`${email.trim()} အား ဝေါဟာရ Sheet ကြည့်ရှုခွင့်ပေးပြီးပါပြီ။`, 'success');
        return true;
      } catch (err: any) {
        notify(err?.message || 'အကောင့်ခွင့်ပြုခြင်း မအောင်မြင်ပါ။', 'error');
        return false;
      }
    },
    [currentUser, isManagingEditor, refreshAuthorizedEditors, notify]
  );

  const handleRevokeEditorAccess = useCallback(
    async (email: string): Promise<void> => {
      if (!currentUser || !isManagingEditor) return;
      try {
        await removeAuthorizedEditor(email);
        await refreshAuthorizedEditors();
        notify(`${email} ၏ ကြည့်ရှုခွင့်ကို ရုပ်သိမ်းပြီးပါပြီ။`, 'info');
      } catch (err: any) {
        notify(err?.message || 'ခွင့်ပြုချက် ရုပ်သိမ်းခြင်း မအောင်မြင်ပါ။', 'error');
      }
    },
    [currentUser, isManagingEditor, refreshAuthorizedEditors, notify]
  );

  return {
    sheet,
    glossaryLoading,
    isSavingSheet,
    authorizedEditors,
    driveSheets,
    isLoadingDriveSheets,
    isSyncingGoogleSheet,
    activeSpreadsheetId,
    activeSpreadsheetTitle,
    availableSheetTabs,
    selectedSheetTab,
    setSelectedSheetTab,
    refreshDriveSheets,
    selectGoogleSheet,
    createNewGoogleSheet,
    pullFromGoogleSheet,
    pushToGoogleSheet,
    addEntry,
    updateEntry,
    deleteEntry,
    saveLinkedExcelMetadata,
    exportToExcel,
    importFromExcel,
    handleGrantEditorAccess,
    handleRevokeEditorAccess,
  };
}
