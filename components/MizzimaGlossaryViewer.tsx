import React, { useState, useMemo } from 'react';
import { MIZZIMA_MASTER_GLOSSARY_ENTRIES } from '../constants';
import * as XLSX from 'xlsx';
import MaterialIcon from './MaterialIcon';

interface MizzimaGlossaryViewerProps {
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const SHARED_EXCEL_STORAGE_KEY = 'mzm_shared_glossary_excel_url';

const CATEGORIES = [
  'နိုင်ငံရေး',
  'ဂုဏ်ပုဒ်/အမည်',
  'တိုင်းရင်းသား/ပါတီ',
  'သတ်ပုံ/ဝေါဟာရ',
  'အခေါ်အဝေါ်',
  'လူပုဂ္ဂိုလ်',
  'အထွေထွေ',
] as const;

const getInitialSharedExcelUrl = (): string => {
  try {
    const saved = localStorage.getItem(SHARED_EXCEL_STORAGE_KEY);
    if (saved && /^https?:\/\//i.test(saved.trim())) {
      return saved.trim();
    }
  } catch {
    // Ignore storage read errors
  }
  const envUrl = String(
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_SHARED_GLOSSARY_EXCEL_URL || ''
  ).trim();
  return /^https?:\/\//i.test(envUrl) ? envUrl : '';
};

export const MizzimaGlossaryViewer: React.FC<MizzimaGlossaryViewerProps> = ({ notify }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [copiedTsv, setCopiedTsv] = useState(false);

  const [sharedExcelUrl, setSharedExcelUrl] = useState<string>(getInitialSharedExcelUrl);
  const [isEditingExcelLink, setIsEditingExcelLink] = useState(false);
  const [draftExcelUrl, setDraftExcelUrl] = useState<string>(getInitialSharedExcelUrl);

  const filteredEntries = useMemo(() => {
    return MIZZIMA_MASTER_GLOSSARY_ENTRIES.filter((item) => {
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
  }, [categoryFilter, searchQuery]);

  const handleCopyTsv = () => {
    const header = ['Term / Concept', 'Preferred Usage', 'Avoided Form', 'Category', 'Notes'].join('\t');
    const body = MIZZIMA_MASTER_GLOSSARY_ENTRIES.map((e) =>
      [e.burmeseTerm, e.preferredUsage, e.avoidUsage, e.category, e.notes]
        .map((cell) => (cell || '').replace(/[\t\r\n]+/g, ' '))
        .join('\t')
    ).join('\n');
    navigator.clipboard.writeText(`${header}\n${body}`);
    setCopiedTsv(true);
    setTimeout(() => setCopiedTsv(false), 2000);
    notify('ဝေါဟာရ စာရင်းကို ကူးယူပြီးပါပြီ။', 'success');
  };

  const handleExportExcel = () => {
    const rows = MIZZIMA_MASTER_GLOSSARY_ENTRIES.map((entry, idx) => ({
      'စဉ် (No.)': idx + 1,
      'English / Term / Concept': entry.burmeseTerm,
      'Preferred translated in Burmese': entry.preferredUsage,
      'Avoided Form (ရှောင်ကြဉ်ရမည့် ပုံစံ)': entry.avoidUsage,
      'Category (ကဏ္ဍ)': entry.category,
      'Notes (အယ်ဒီတာ မှတ်ချက်)': entry.notes,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = [{ wch: 8 }, { wch: 32 }, { wch: 38 }, { wch: 26 }, { wch: 20 }, { wch: 38 }];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Mizzima Master Glossary');
    XLSX.writeFile(workbook, `Mizzima_House_Style_Glossary_${new Date().toISOString().slice(0, 10)}.xlsx`);
    notify('မဇ္ဈိမ ဝေါဟာရ စံနှုန်းစာရင်း (.xlsx) ဖိုင်ကို ဒေါင်းလုဒ်ဆွဲပြီးပါပြီ။', 'success');
  };

  const handleSaveSharedExcelUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftExcelUrl.trim();
    if (!trimmed) {
      try {
        localStorage.removeItem(SHARED_EXCEL_STORAGE_KEY);
      } catch {
        // Ignore storage write errors
      }
      setSharedExcelUrl('');
      setIsEditingExcelLink(false);
      notify('Shared Excel လင့်ခ်ကို ဖယ်ရှားပြီးပါပြီ။', 'info');
      return;
    }

    if (!/^https?:\/\//i.test(trimmed)) {
      notify('ကျေးဇူးပြု၍ http:// သို့မဟုတ် https:// ဖြင့် စတင်သော Excel/Sheet လင့်ခ်အပြည့်အစုံ ထည့်သွင်းပါ။', 'error');
      return;
    }

    try {
      localStorage.setItem(SHARED_EXCEL_STORAGE_KEY, trimmed);
    } catch {
      // Ignore storage write errors
    }
    setSharedExcelUrl(trimmed);
    setIsEditingExcelLink(false);
    notify('Shared Excel Sheet လင့်ခ်ကို သိမ်းဆည်းပြီးပါပြီ။', 'success');
  };

  return (
    <section aria-label="Mizzima Master Glossary Library" className="w-full space-y-6">
      <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-sans font-semibold text-emerald-700 uppercase tracking-wider">
              <MaterialIcon name="verified_user" size={16} className="text-emerald-700 shrink-0" />
              <span>Mizzima In-House Style Master Glossary</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-stone-950 flex items-center gap-2.5">
              <MaterialIcon name="table_chart" size={24} className="text-emerald-700 shrink-0" />
              <span>မဇ္ဈိမ သတင်းခန်း သတ်ပုံနှင့် ဝေါဟာရ စံနှုန်းများ</span>
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 font-sans">
              စုစုပေါင်း <strong className="tabular-nums text-stone-900">{MIZZIMA_MASTER_GLOSSARY_ENTRIES.length}</strong> ခု ·{' '}
              ဤစံနှုန်းများကို သတင်းရေးသားမှုနှင့် ဘာသာပြန်ဆိုမှုများတွင် AI မော်ဂျူးများမှ အလိုအလျောက် တိကျစွာ လိုက်နာအသုံးပြုပေးမည်ဖြစ်ပါသည်။
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {sharedExcelUrl ? (
              <div className="inline-flex items-center gap-1.5">
                <a
                  href={sharedExcelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md2-btn md2-btn-contained min-h-[40px] px-4 py-2 bg-[#1a1a1a] hover:bg-[#b41e1e] text-white rounded-[4px] text-xs font-sans font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors shadow-xs"
                >
                  <MaterialIcon name="open_in_new" size={16} />
                  <span>Open Shared Excel</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setDraftExcelUrl(sharedExcelUrl);
                    setIsEditingExcelLink((prev) => !prev);
                  }}
                  title="Edit shared Excel link"
                  aria-label="Edit shared Excel link"
                  className="md2-btn md2-btn-outlined min-h-[40px] px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 rounded-[4px] text-xs font-sans font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <MaterialIcon name="edit" size={16} />
                  <span>Edit Link</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraftExcelUrl('');
                  setIsEditingExcelLink((prev) => !prev);
                }}
                className="md2-btn md2-btn-contained min-h-[40px] px-4 py-2 bg-[#1a1a1a] hover:bg-[#b41e1e] text-white rounded-[4px] text-xs font-sans font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-xs"
              >
                <MaterialIcon name="open_in_new" size={16} />
                <span>Open Shared Excel</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportExcel}
              className="md2-btn min-h-[40px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-[4px] text-xs font-sans font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-xs"
            >
              <MaterialIcon name="download" size={16} />
              <span>Download Excel (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={handleCopyTsv}
              className="md2-btn md2-btn-outlined min-h-[40px] px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 rounded-[4px] text-xs font-sans font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {copiedTsv ? (
                <>
                  <MaterialIcon name="check" size={16} className="text-emerald-700" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <MaterialIcon name="content_copy" size={16} />
                  <span>Copy Table</span>
                </>
              )}
            </button>
          </div>
        </div>

        {isEditingExcelLink && (
          <form
            onSubmit={handleSaveSharedExcelUrl}
            className="border-b border-stone-200 pb-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <div className="flex-1 space-y-1">
              <label
                htmlFor="shared-excel-url-input"
                className="block text-xs font-sans font-semibold text-stone-800"
              >
                ဝေါဟာရအသစ်များ ထပ်တိုးရန် Shared Excel / Google Sheets လင့်ခ် ထည့်သွင်းပါ
              </label>
              <input
                id="shared-excel-url-input"
                type="url"
                value={draftExcelUrl}
                onChange={(e) => setDraftExcelUrl(e.target.value)}
                placeholder="https://onedrive.live.com/... သို့မဟုတ် https://docs.google.com/spreadsheets/..."
                className="w-full min-h-[42px] px-3.5 py-2 bg-white border border-stone-300 rounded-xl text-xs sm:text-sm font-sans text-stone-900 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="flex items-center gap-2 sm:self-end">
              <button
                type="submit"
                className="md2-btn min-h-[40px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-[4px] text-xs font-sans font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-xs"
              >
                Save Link
              </button>
              <button
                type="button"
                onClick={() => setIsEditingExcelLink(false)}
                aria-label="Cancel editing Excel link"
                className="md2-btn md2-btn-outlined min-h-[40px] px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 rounded-[4px] text-xs font-sans font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <MaterialIcon name="close" size={16} />
                <span>Cancel</span>
              </button>
            </div>
          </form>
        )}

        {/* Search & Filter Row */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400 flex items-center">
              <MaterialIcon name="search" size={16} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ဝေါဟာရ သို့မဟုတ် အဓိပ္ပာယ် ရှာဖွေရန်..."
              className="w-full min-h-[42px] pl-10 pr-4 py-2 bg-white border border-stone-300 rounded-xl text-xs sm:text-sm font-sans text-stone-900 focus:outline-none focus:border-blue-600"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter glossary by category"
            className="min-h-[42px] px-3.5 py-2 bg-white border border-stone-300 rounded-xl text-xs font-sans font-medium text-stone-800 focus:outline-none focus:border-blue-600"
          >
            <option value="ALL">ကဏ္ဍအားလုံး ({MIZZIMA_MASTER_GLOSSARY_ENTRIES.length})</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="border border-stone-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-100 border-b border-stone-200 text-xs font-sans font-bold text-stone-700">
                  <th className="py-3 px-4 w-12 tabular-nums">#</th>
                  <th className="py-3 px-4 min-w-[180px]">English / မူရင်းဝေါဟာရ</th>
                  <th className="py-3 px-4 min-w-[210px]">သုံးစွဲရမည့် မြန်မာစံနှုန်း</th>
                  <th className="py-3 px-4 min-w-[150px]">ရှောင်ကြဉ်ရမည့် ပုံစံ</th>
                  <th className="py-3 px-4 min-w-[120px]">ကဏ္ဍ</th>
                  <th className="py-3 px-4 min-w-[180px]">အယ်ဒီတာ မှတ်ချက်</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-xs sm:text-sm font-sans">
                {filteredEntries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-stone-500 leading-relaxed">
                      ရှာဖွေတွေ့ရှိသော ဝေါဟာရ မရှိပါ။
                    </td>
                  </tr>
                ) : (
                  filteredEntries.map((entry, idx) => (
                    <tr key={entry.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3 px-4 text-stone-500 font-mono text-xs tabular-nums align-top">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-medium text-stone-950 align-top">
                        {entry.burmeseTerm}
                      </td>
                      <td className="py-3 px-4 text-emerald-900 font-semibold align-top">
                        {entry.preferredUsage}
                      </td>
                      <td className="py-3 px-4 text-red-700 align-top">
                        {entry.avoidUsage}
                      </td>
                      <td className="py-3 px-4 text-stone-700 align-top">
                        <span className="text-xs font-medium text-blue-800">{entry.category}</span>
                      </td>
                      <td className="py-3 px-4 text-stone-600 align-top">
                        {entry.notes}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MizzimaGlossaryViewer;
