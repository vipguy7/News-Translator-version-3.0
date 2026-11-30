import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Plus,
  Download,
  Upload,
  ExternalLink,
  Copy,
  Check,
  Search,
  Pencil,
  Trash2,
  UserPlus,
  ShieldCheck,
  X,
  Link as LinkIcon,
  RefreshCw,
  CloudDownload,
  CloudUpload,
  FilePlus2,
  AlertTriangle,
} from 'lucide-react';
import {
  AuthorizedEditorRecord,
  BurmeseGlossaryEntry,
  EditorialGlossarySheet,
  GlossaryCategory,
} from '../types';
import { MANAGING_EDITOR_EMAIL } from '../constants';
import { GoogleSheetSummary } from '../services/googleSheetsService';

interface EditorGlossarySheetProps {
  sheet: EditorialGlossarySheet;
  glossaryLoading: boolean;
  isSavingSheet: boolean;
  isManagingEditor: boolean;
  authorizedEditors: AuthorizedEditorRecord[];
  hasGoogleSheetsToken: boolean;
  isConnectingGoogleSheets: boolean;
  driveSheets: GoogleSheetSummary[];
  isLoadingDriveSheets: boolean;
  isSyncingGoogleSheet: boolean;
  activeSpreadsheetId: string;
  activeSpreadsheetTitle: string;
  availableSheetTabs: string[];
  selectedSheetTab: string;
  onSelectSheetTab: (tab: string) => void;
  onConnectGoogleSheets: () => Promise<boolean>;
  onRefreshDriveSheets: () => Promise<void>;
  onSelectGoogleSheet: (urlOrId: string) => Promise<boolean>;
  onCreateNewGoogleSheet: (title?: string) => Promise<boolean>;
  onPullFromGoogleSheet: () => Promise<void>;
  onPushToGoogleSheet: () => Promise<boolean>;
  onAddEntry: (draft: {
    burmeseTerm: string;
    preferredUsage: string;
    avoidUsage: string;
    category: GlossaryCategory;
    notes: string;
  }) => Promise<boolean>;
  onUpdateEntry: (entry: BurmeseGlossaryEntry) => Promise<boolean>;
  onDeleteEntry: (id: string) => Promise<void>;
  onSaveExcelLink: (url: string, name: string) => Promise<boolean>;
  onExportExcel: () => void;
  onImportExcel: (file: File) => Promise<void>;
  onGrantEditorAccess: (email: string, displayName?: string) => Promise<boolean>;
  onRevokeEditorAccess: (email: string) => Promise<void>;
}

const CATEGORIES: GlossaryCategory[] = [
  'နိုင်ငံရေး',
  'ဂုဏ်ပုဒ်/အမည်',
  'တိုင်းရင်းသား/ပါတီ',
  'သတ်ပုံ/ဝေါဟာရ',
  'အထွေထွေ',
];

const EditorGlossarySheet: React.FC<EditorGlossarySheetProps> = ({
  sheet,
  glossaryLoading,
  isSavingSheet,
  isManagingEditor,
  authorizedEditors,
  hasGoogleSheetsToken,
  isConnectingGoogleSheets,
  driveSheets,
  isLoadingDriveSheets,
  isSyncingGoogleSheet,
  activeSpreadsheetId,
  activeSpreadsheetTitle,
  availableSheetTabs,
  selectedSheetTab,
  onSelectSheetTab,
  onConnectGoogleSheets,
  onRefreshDriveSheets,
  onSelectGoogleSheet,
  onCreateNewGoogleSheet,
  onPullFromGoogleSheet,
  onPushToGoogleSheet,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onSaveExcelLink,
  onExportExcel,
  onImportExcel,
  onGrantEditorAccess,
  onRevokeEditorAccess,
}) => {
  const [burmeseTerm, setBurmeseTerm] = useState('');
  const [preferredUsage, setPreferredUsage] = useState('');
  const [avoidUsage, setAvoidUsage] = useState('');
  const [category, setCategory] = useState<GlossaryCategory>('သတ်ပုံ/ဝေါဟာရ');
  const [notes, setNotes] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<BurmeseGlossaryEntry | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isEditingLink, setIsEditingLink] = useState(false);
  const [linkUrlDraft, setLinkUrlDraft] = useState(sheet.linkedExcelUrl || '');
  const [linkNameDraft, setLinkNameDraft] = useState(sheet.linkedExcelName || '');

  const [manualSheetUrlInput, setManualSheetUrlInput] = useState('');
  const [confirmPushModalOpen, setConfirmPushModalOpen] = useState(false);

  const [copiedTsv, setCopiedTsv] = useState(false);

  const [newEditorEmail, setNewEditorEmail] = useState('');
  const [newEditorName, setNewEditorName] = useState('');

  const filteredEntries = useMemo(() => {
    return sheet.entries.filter((item) => {
      const matchesCat = categoryFilter === 'ALL' || item.category === categoryFilter;
      if (!matchesCat) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.trim().toLowerCase();
      return (
        item.burmeseTerm.toLowerCase().includes(q) ||
        item.preferredUsage.toLowerCase().includes(q) ||
        item.avoidUsage.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });
  }, [sheet.entries, categoryFilter, searchQuery]);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onAddEntry({
      burmeseTerm,
      preferredUsage,
      avoidUsage,
      category,
      notes,
    });
    if (ok) {
      setBurmeseTerm('');
      setPreferredUsage('');
      setAvoidUsage('');
      setNotes('');
    }
  };

  const handleStartEdit = (entry: BurmeseGlossaryEntry) => {
    setEditingId(entry.id);
    setEditDraft({ ...entry });
  };

  const handleSaveEdit = async () => {
    if (!editDraft) return;
    const ok = await onUpdateEntry(editDraft);
    if (ok) {
      setEditingId(null);
      setEditDraft(null);
    }
  };

  const handleCopyTsv = () => {
    const header = [
      'Burmese Term / Phrase',
      'Preferred Usage',
      'Avoided Form',
      'Category',
      'Notes',
    ].join('\t');
    const body = sheet.entries
      .map((e) =>
        [e.burmeseTerm, e.preferredUsage, e.avoidUsage, e.category, e.notes]
          .map((cell) => (cell || '').replace(/[\t\r\n]+/g, ' '))
          .join('\t')
      )
      .join('\n');
    navigator.clipboard.writeText(`${header}\n${body}`);
    setCopiedTsv(true);
    setTimeout(() => setCopiedTsv(false), 2000);
  };

  const handleExcelFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onImportExcel(file);
    }
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSaveExcelLink(linkUrlDraft, linkNameDraft);
    if (ok) {
      setIsEditingLink(false);
    }
  };

  const handleGrantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onGrantEditorAccess(newEditorEmail, newEditorName);
    if (ok) {
      setNewEditorEmail('');
      setNewEditorName('');
    }
  };

  const handleConfirmPushToGoogleSheet = async () => {
    const ok = await onPushToGoogleSheet();
    if (ok) {
      setConfirmPushModalOpen(false);
    }
  };

  return (
    <section
      aria-label="Mizzima Managing Editor Burmese Glossary Sheet"
      className="w-full space-y-6"
    >
      {/* Main Sheet Card */}
      <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-8 shadow-xs space-y-6">
        {/* Header + Workbook Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-sans font-semibold text-emerald-700 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Selected Editorial Accounts Only</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-stone-950 flex items-center gap-2.5">
              <FileSpreadsheet className="w-6 h-6 text-emerald-700 shrink-0" />
              <span>မဇ္ဈိမ Managing Editor မြန်မာဝေါဟာရ Google Sheets &amp; Excel စာရင်း</span>
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 font-sans">
              စုစုပေါင်း <strong className="tabular-nums text-stone-900">{sheet.entries.length}</strong> ခု ·{' '}
              သိမ်းဆည်းထားသော စကားလုံးများကို သတင်းရေးသားမှုနှင့် သတ်ပုံစစ်ဆေးရာတွင် အလိုအလျောက် ထည့်သွင်းအသုံးပြုပေးပါမည်။
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExportExcel}
              className="min-h-[42px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-sans font-semibold flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Excel (.xlsx) ဒေါင်းလုဒ်</span>
            </button>

            <label className="min-h-[42px] px-4 py-2 bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 rounded-xl text-xs font-sans font-semibold flex items-center gap-2 cursor-pointer transition-colors">
              <Upload className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Excel မှ ထည့်သွင်းမည်</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                onChange={handleExcelFileSelect}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={handleCopyTsv}
              className="min-h-[42px] px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200 rounded-xl text-xs font-sans font-semibold flex items-center gap-2 cursor-pointer transition-colors"
            >
              {copiedTsv ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Sheet အတွက် ကူးယူပြီး</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>Copy Table</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Google Sheets Integration Panel */}
        <div className="bg-emerald-50/40 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h3 className="text-sm font-bold font-serif text-stone-950 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Google Sheets Live Sync (Drive &amp; Spreadsheets)</span>
              </h3>
              <p className="text-xs text-stone-600 font-sans">
                {hasGoogleSheetsToken
                  ? 'Google Drive ရှိ Google Sheet ကို ရွေးချယ်၍ ဝေါဟာရများ တိုက်ရိုက် Import / Sync ပြုလုပ်နိုင်ပါသည်။'
                  : 'Google Sheets နှင့် Google Drive ဖိုင်များကို ဖတ်ရှု/ရေးသွင်းနိုင်ရန် သင်၏ Google အကောင့်ဖြင့် ခွင့်ပြုချက် ချိတ်ဆက်ပါ။'}
              </p>
            </div>

            {!hasGoogleSheetsToken ? (
              <button
                type="button"
                onClick={onConnectGoogleSheets}
                disabled={isConnectingGoogleSheets}
                className="min-h-[42px] px-4 py-2 bg-white hover:bg-stone-50 border border-stone-300 rounded-xl text-xs sm:text-sm font-sans font-semibold text-stone-800 inline-flex items-center gap-2.5 cursor-pointer shadow-xs shrink-0 self-start sm:self-auto"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>
                  {isConnectingGoogleSheets ? 'ချိတ်ဆက်နေပါသည်...' : 'Sign in / Connect Google Sheets'}
                </span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onRefreshDriveSheets}
                  disabled={isLoadingDriveSheets || isSyncingGoogleSheet}
                  className="min-h-[38px] px-3 py-1.5 bg-white hover:bg-stone-100 border border-stone-300 rounded-xl text-xs font-sans font-semibold text-stone-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDriveSheets ? 'animate-spin' : ''}`} />
                  <span>စာရင်းပြန်စစ်မည်</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCreateNewGoogleSheet()}
                  disabled={isSyncingGoogleSheet}
                  className="min-h-[38px] px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-300 text-white rounded-xl text-xs font-sans font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Google Sheet အသစ်ဖန်တီးမည်</span>
                </button>
              </div>
            )}
          </div>

          {hasGoogleSheetsToken && (
            <div className="space-y-3 pt-3 border-t border-emerald-200/80">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                {/* Pick from Drive spreadsheets */}
                <div className="lg:col-span-5 space-y-1">
                  <label className="block text-xs font-semibold text-stone-700 font-sans">
                    Google Drive မှ Sheet ရွေးချယ်ရန်
                  </label>
                  <select
                    value={activeSpreadsheetId}
                    onChange={(e) => {
                      if (e.target.value) onSelectGoogleSheet(e.target.value);
                    }}
                    className="w-full min-h-[40px] px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-sans text-stone-900 focus:outline-none focus:border-blue-600"
                  >
                    <option value="">-- Google Sheet ရွေးချယ်ပါ ({driveSheets.length}) --</option>
                    {driveSheets.map((file) => (
                      <option key={file.id} value={file.id}>
                        {file.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Paste URL/ID */}
                <div className="lg:col-span-4 space-y-1">
                  <label className="block text-xs font-semibold text-stone-700 font-sans">
                    သို့မဟုတ် Google Sheet Link / ID ထည့်ရန်
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={manualSheetUrlInput}
                      onChange={(e) => setManualSheetUrlInput(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      className="flex-1 min-w-0 min-h-[40px] px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-sans text-stone-900 focus:outline-none focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (manualSheetUrlInput.trim()) {
                          onSelectGoogleSheet(manualSheetUrlInput.trim());
                        }
                      }}
                      disabled={isSyncingGoogleSheet || !manualSheetUrlInput.trim()}
                      className="min-h-[40px] px-3 py-1.5 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 text-white rounded-xl text-xs font-sans font-semibold cursor-pointer shrink-0"
                    >
                      Load
                    </button>
                  </div>
                </div>

                {/* Dynamic Tab Selector */}
                <div className="lg:col-span-3 space-y-1">
                  <label className="block text-xs font-semibold text-stone-700 font-sans">
                    Sheet Tab ရွေးချယ်ရန်
                  </label>
                  <select
                    value={selectedSheetTab}
                    onChange={(e) => onSelectSheetTab(e.target.value)}
                    disabled={availableSheetTabs.length === 0}
                    className="w-full min-h-[40px] px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-sans text-stone-900 disabled:bg-stone-100 focus:outline-none focus:border-blue-600"
                  >
                    {availableSheetTabs.length === 0 ? (
                      <option value="">Tab မရှိသေးပါ</option>
                    ) : (
                      availableSheetTabs.map((tab) => (
                        <option key={tab} value={tab}>
                          {tab}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              {activeSpreadsheetId && selectedSheetTab && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-stone-200 rounded-xl p-3">
                  <div className="text-xs font-sans text-stone-700">
                    Active Sheet:{' '}
                    <strong className="text-stone-950">{activeSpreadsheetTitle}</strong>
                    <span aria-hidden="true" className="mx-2 text-stone-300">
                      ·
                    </span>
                    Tab: <strong className="text-emerald-800">{selectedSheetTab}</strong>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={onPullFromGoogleSheet}
                      disabled={isSyncingGoogleSheet}
                      className="min-h-[38px] px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-stone-300 text-white rounded-xl text-xs font-sans font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CloudDownload className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isSyncingGoogleSheet ? 'လုပ်ဆောင်နေသည်...' : 'Google Sheet မှ ဖတ်ယူမည် (Pull)'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmPushModalOpen(true)}
                      disabled={isSyncingGoogleSheet}
                      className="min-h-[38px] px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-300 text-white rounded-xl text-xs font-sans font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CloudUpload className="w-3.5 h-3.5 shrink-0" />
                      <span>Google Sheet သို့ သိမ်းမည် (Push)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Linked Sheet Link Bar */}
        <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <LinkIcon className="w-4 h-4 text-blue-700 shrink-0 mt-0.5 sm:mt-0" />
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-sans font-bold text-stone-900">
                  ချိတ်ဆက်ထားသော Sheet ({sheet.linkedExcelName || 'Mizzima Glossary'})
                </p>
                {sheet.linkedExcelUrl ? (
                  <a
                    href={sheet.linkedExcelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-sans text-blue-700 hover:text-blue-900 hover:underline break-all"
                  >
                    <span>{sheet.linkedExcelUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                ) : (
                  <p className="text-xs text-stone-500 font-sans">
                    Google Sheet သို့မဟုတ် Excel Link မသတ်မှတ်ရသေးပါ။
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setLinkUrlDraft(sheet.linkedExcelUrl || '');
                setLinkNameDraft(sheet.linkedExcelName || '');
                setIsEditingLink((prev) => !prev);
              }}
              className="min-h-[38px] px-3.5 py-1.5 bg-white hover:bg-stone-100 border border-stone-300 rounded-xl text-xs font-sans font-semibold text-stone-800 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              {isEditingLink ? 'ပိတ်မည်' : 'Sheet Link ပြင်ဆင်မည်'}
            </button>
          </div>

          {isEditingLink && (
            <form
              onSubmit={handleLinkSubmit}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-stone-200"
            >
              <input
                type="text"
                value={linkNameDraft}
                onChange={(e) => setLinkNameDraft(e.target.value)}
                placeholder="Sheet အမည် (ဥပမာ Mizzima_Burmese_Glossary)"
                className="sm:col-span-4 min-h-[42px] px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-sans text-stone-900 focus:outline-none focus:border-blue-600"
              />
              <input
                type="url"
                value={linkUrlDraft}
                onChange={(e) => setLinkUrlDraft(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                className="sm:col-span-6 min-h-[42px] px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-sans text-stone-900 focus:outline-none focus:border-blue-600"
              />
              <button
                type="submit"
                disabled={isSavingSheet}
                className="sm:col-span-2 min-h-[42px] px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-stone-300 text-white rounded-xl text-xs font-sans font-semibold cursor-pointer"
              >
                သိမ်းဆည်းမည်
              </button>
            </form>
          )}
        </div>

        {/* Add New Burmese Word / Phrase Form */}
        <form
          onSubmit={handleAddSubmit}
          className="bg-stone-50/70 border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-4"
        >
          <h3 className="text-sm font-bold font-serif text-stone-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-700 shrink-0" />
            <span>မြန်မာစကားလုံး / အသုံးအနှုန်း အသစ်ထည့်သွင်းရန်</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-3 space-y-1">
              <label className="block text-xs font-semibold text-stone-700 font-sans">
                မြန်မာစကားလုံး / အသုံးအနှုန်း *
              </label>
              <input
                type="text"
                required
                value={burmeseTerm}
                onChange={(e) => setBurmeseTerm(e.target.value)}
                placeholder="ဥပမာ - စစ်ကော်မရှင်တပ်"
                className="w-full min-h-[42px] px-3 py-2 bg-white border border-stone-300 rounded-xl text-sm font-sans text-stone-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="lg:col-span-3 space-y-1">
              <label className="block text-xs font-semibold text-stone-700 font-sans">
                သုံးစွဲရမည့် စံနှုန်း / အဓိပ္ပာယ် *
              </label>
              <input
                type="text"
                required
                value={preferredUsage}
                onChange={(e) => setPreferredUsage(e.target.value)}
                placeholder="ဥပမာ - စစ်ကော်မရှင်တပ် / junta forces"
                className="w-full min-h-[42px] px-3 py-2 bg-white border border-stone-300 rounded-xl text-sm font-sans text-stone-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="lg:col-span-2 space-y-1">
              <label className="block text-xs font-semibold text-stone-700 font-sans">
                ရှောင်ကြဉ်ရမည့် ပုံစံ
              </label>
              <input
                type="text"
                value={avoidUsage}
                onChange={(e) => setAvoidUsage(e.target.value)}
                placeholder="ဥပမာ - တပ်မတော်"
                className="w-full min-h-[42px] px-3 py-2 bg-white border border-stone-300 rounded-xl text-sm font-sans text-stone-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="lg:col-span-2 space-y-1">
              <label className="block text-xs font-semibold text-stone-700 font-sans">
                ကဏ္ဍ (Category)
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GlossaryCategory)}
                className="w-full min-h-[42px] px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-sans text-stone-900 focus:outline-none focus:border-blue-600"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2 space-y-1">
              <label className="block text-xs font-semibold text-stone-700 font-sans">
                မှတ်ချက် (Note)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="အယ်ဒီတာ မှတ်ချက်"
                className="w-full min-h-[42px] px-3 py-2 bg-white border border-stone-300 rounded-xl text-sm font-sans text-stone-900 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSavingSheet}
              className="min-h-[42px] px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-stone-300 text-white rounded-xl text-xs font-sans font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{isSavingSheet ? 'သိမ်းဆည်းနေသည်...' : 'စာရင်းထဲသို့ ထည့်သွင်းမည်'}</span>
            </button>
          </div>
        </form>

        {/* Search & Filter Row */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="စကားလုံး သို့မဟုတ် မှတ်ချက် ရှာဖွေရန်..."
              className="w-full min-h-[42px] pl-10 pr-4 py-2 bg-white border border-stone-300 rounded-xl text-xs sm:text-sm font-sans text-stone-900 focus:outline-none focus:border-blue-600"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter glossary by category"
            className="min-h-[42px] px-3.5 py-2 bg-white border border-stone-300 rounded-xl text-xs font-sans font-medium text-stone-800 focus:outline-none focus:border-blue-600"
          >
            <option value="ALL">ကဏ္ဍအားလုံး ({sheet.entries.length})</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Spreadsheet Data Table */}
        <div className="border border-stone-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-100 border-b border-stone-200 text-xs font-sans font-bold text-stone-700">
                  <th className="py-3 px-4 w-12 tabular-nums">#</th>
                  <th className="py-3 px-4 min-w-[180px]">မြန်မာစကားလုံး / အသုံးအနှုန်း</th>
                  <th className="py-3 px-4 min-w-[200px]">သုံးစွဲရမည့် စံနှုန်း / အဓိပ္ပာယ်</th>
                  <th className="py-3 px-4 min-w-[150px]">ရှောင်ကြဉ်ရမည့် ပုံစံ</th>
                  <th className="py-3 px-4 min-w-[130px]">ကဏ္ဍ</th>
                  <th className="py-3 px-4 min-w-[160px]">မှတ်ချက်</th>
                  <th className="py-3 px-4 text-right min-w-[120px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-xs sm:text-sm font-sans">
                {glossaryLoading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-stone-500">
                      စာရင်းများ ရယူနေပါသည်...
                    </td>
                  </tr>
                ) : filteredEntries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-stone-500 leading-relaxed">
                      သိမ်းဆည်းထားသော မြန်မာဝေါဟာရ မရှိသေးပါ။ အထက်ပါပုံစံမှတဆင့် အသစ်ထည့်သွင်းနိုင်ပါသည်။
                    </td>
                  </tr>
                ) : (
                  filteredEntries.map((entry, idx) => {
                    const isEditing = editingId === entry.id && editDraft;
                    return (
                      <tr key={entry.id} className="hover:bg-stone-50/80 transition-colors">
                        <td className="py-3 px-4 text-stone-500 font-mono text-xs tabular-nums align-top">
                          {idx + 1}
                        </td>

                        <td className="py-3 px-4 font-medium text-stone-950 align-top">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editDraft.burmeseTerm}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, burmeseTerm: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 border border-blue-500 rounded-lg text-xs bg-white"
                            />
                          ) : (
                            entry.burmeseTerm
                          )}
                        </td>

                        <td className="py-3 px-4 text-stone-800 align-top">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editDraft.preferredUsage}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, preferredUsage: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 border border-blue-500 rounded-lg text-xs bg-white"
                            />
                          ) : (
                            entry.preferredUsage
                          )}
                        </td>

                        <td className="py-3 px-4 text-red-700 align-top">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editDraft.avoidUsage}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, avoidUsage: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 border border-blue-500 rounded-lg text-xs bg-white"
                            />
                          ) : (
                            entry.avoidUsage || <span className="text-stone-400">—</span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-stone-700 align-top">
                          {isEditing ? (
                            <select
                              value={editDraft.category}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  category: e.target.value as GlossaryCategory,
                                })
                              }
                              className="w-full px-2 py-1.5 border border-blue-500 rounded-lg text-xs bg-white"
                            >
                              {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-xs font-medium text-blue-800">{entry.category}</span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-stone-600 align-top">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editDraft.notes}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, notes: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 border border-blue-500 rounded-lg text-xs bg-white"
                            />
                          ) : (
                            entry.notes || <span className="text-stone-400">—</span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right align-top">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={handleSaveEdit}
                                disabled={isSavingSheet}
                                className="min-h-[34px] px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                              >
                                သိမ်းမည်
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(null);
                                  setEditDraft(null);
                                }}
                                className="min-h-[34px] min-w-[34px] flex items-center justify-center bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg cursor-pointer"
                                aria-label="Cancel edit"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : confirmDeleteId === entry.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await onDeleteEntry(entry.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="min-h-[34px] px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                              >
                                ဖျက်မည်
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[34px] px-2 py-1 bg-stone-100 text-stone-700 rounded-lg text-xs cursor-pointer"
                              >
                                မဖျက်ပါ
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(entry)}
                                aria-label="Edit term"
                                className="min-h-[36px] min-w-[36px] flex items-center justify-center text-stone-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(entry.id)}
                                aria-label="Delete term"
                                className="min-h-[36px] min-w-[36px] flex items-center justify-center text-stone-500 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Selected Accounts Access Management (Managing Editor Only) */}
      {isManagingEditor && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-8 shadow-xs space-y-5">
          <div className="space-y-1 border-b border-stone-200 pb-4">
            <h3 className="text-lg font-bold font-serif text-stone-950 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-blue-700 shrink-0" />
              <span>ကြည့်ရှုပြင်ဆင်ခွင့်ရှိသော Selected Accounts စီမံခန့်ခွဲမှု</span>
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 font-sans">
              Mizzima Managing Editor ({MANAGING_EDITOR_EMAIL}) မှ ခွင့်ပြုထားသော Google / Verified အကောင့်များသာ ဤမြန်မာဝေါဟာရ Sheet စာရင်းကို မြင်တွေ့အသုံးပြုနိုင်ပါမည်။
            </p>
          </div>

          <form onSubmit={handleGrantSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="email"
              required
              value={newEditorEmail}
              onChange={(e) => setNewEditorEmail(e.target.value)}
              placeholder="editor@mizzima.com"
              className="sm:col-span-5 min-h-[42px] px-3.5 py-2 bg-white border border-stone-300 rounded-xl text-sm font-sans text-stone-900 focus:outline-none focus:border-blue-600"
            />
            <input
              type="text"
              value={newEditorName}
              onChange={(e) => setNewEditorName(e.target.value)}
              placeholder="အယ်ဒီတာအမည် / ရာထူး (Optional)"
              className="sm:col-span-4 min-h-[42px] px-3.5 py-2 bg-white border border-stone-300 rounded-xl text-sm font-sans text-stone-900 focus:outline-none focus:border-blue-600"
            />
            <button
              type="submit"
              className="sm:col-span-3 min-h-[42px] px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-sans font-semibold cursor-pointer transition-colors"
            >
              အကောင့် ခွင့်ပြုမည်
            </button>
          </form>

          <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl overflow-hidden text-xs sm:text-sm font-sans">
            <div className="flex items-center justify-between px-4 py-3 bg-stone-50">
              <div>
                <p className="font-semibold text-stone-900">{MANAGING_EDITOR_EMAIL}</p>
                <p className="text-xs text-stone-600">Mizzima Managing Editor (Primary Owner)</p>
              </div>
              <span className="text-xs font-semibold text-emerald-700">Always Active</span>
            </div>

            {authorizedEditors
              .filter((ed) => ed.email.toLowerCase() !== MANAGING_EDITOR_EMAIL.toLowerCase())
              .map((editor) => (
                <div
                  key={editor.email}
                  className="flex items-center justify-between px-4 py-3 bg-white"
                >
                  <div>
                    <p className="font-semibold text-stone-900">{editor.email}</p>
                    <p className="text-xs text-stone-600">
                      {editor.displayName || 'Authorized Sub-Editor'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRevokeEditorAccess(editor.email)}
                    className="min-h-[36px] px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                  >
                    ရုပ်သိမ်းမည်
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal before updating/overwriting Google Sheet */}
      {confirmPushModalOpen && (
        <div
          className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs flex justify-center items-center z-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-push-title"
        >
          <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl p-6 shadow-xl space-y-5 animate-fade-in">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h3 id="confirm-push-title" className="text-base font-bold font-serif text-stone-950">
                  Google Sheet အချက်အလက် ပြင်ဆင်အတည်ပြုရန်
                </h3>
                <p className="text-xs sm:text-sm text-stone-700 font-sans leading-relaxed">
                  <strong>{activeSpreadsheetTitle}</strong> ၏ Tab{' '}
                  <strong>"{selectedSheetTab}"</strong> (Range <code>A1:H2000</code>) ထဲသို့ ဝေါဟာရ{' '}
                  <strong className="tabular-nums">{sheet.entries.length}</strong> ခု (ခေါင်းစဉ်တန်း + စုစုပေါင်း{' '}
                  {sheet.entries.length + 1} rows) ကို အစားထိုးရေးသွင်း (Overwrite) မည်ဖြစ်ပါသည်။
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setConfirmPushModalOpen(false)}
                disabled={isSyncingGoogleSheet}
                className="min-h-[42px] px-4 py-2 bg-white hover:bg-stone-50 border border-stone-300 text-stone-800 rounded-xl text-xs font-sans font-semibold cursor-pointer"
              >
                မလုပ်တော့ပါ (Cancel)
              </button>
              <button
                type="button"
                onClick={handleConfirmPushToGoogleSheet}
                disabled={isSyncingGoogleSheet}
                className="min-h-[42px] px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white rounded-xl text-xs font-sans font-semibold cursor-pointer"
              >
                {isSyncingGoogleSheet ? 'သိမ်းဆည်းနေသည်...' : 'အတည်ပြုပြီး Google Sheet သို့ ရေးသွင်းမည်'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default EditorGlossarySheet;
