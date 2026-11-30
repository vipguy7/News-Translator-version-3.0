import React, { useState, useCallback } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { UI_STRINGS_MY } from '../constants';
import { getHeaders } from '../services/geminiService';

interface FileInputProps {
  onFileProcessed: (content: string) => void;
  onError: (message: string) => void;
}

const FileInput: React.FC<FileInputProps> = ({ onFileProcessed, onError }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [useEnhanced, setUseEnhanced] = useState<boolean>(true);

  const handleFileChange = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        setFileName(file.name);
        setIsParsing(true);
        onError('');

        try {
          let textContent = '';
          if (file.type === 'text/plain') {
            textContent = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = (e) => resolve(e.target?.result as string);
              reader.onerror = () => reject(new Error(UI_STRINGS_MY.ERROR_FILE_READ));
              reader.readAsText(file);
            });
          } else if (
            file.type === 'application/pdf' ||
            file.name.toLowerCase().endsWith('.pdf') ||
            file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
            file.name.toLowerCase().endsWith('.docx')
          ) {
            const reader = new FileReader();
            const base64Promise = new Promise<string>((resolve, reject) => {
              reader.onload = () => {
                const base64String = (reader.result as string).split(',')[1];
                resolve(base64String);
              };
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });

            const fileData = await base64Promise;
            const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

            const response = await fetch('/api/parse-file', {
              method: 'POST',
              headers: getHeaders(),
              body: JSON.stringify({
                fileData,
                fileType: file.type,
                fileName: file.name,
                enhanced: isPdf ? useEnhanced : false,
              }),
            });

            if (!response.ok) {
              const err = await response.json();
              throw new Error(err.error || UI_STRINGS_MY.ERROR_FILE_PARSE);
            }
            const result = await response.json();
            textContent = result.text;
          } else {
            throw new Error(UI_STRINGS_MY.ERROR_UNSUPPORTED_FILE_TYPE);
          }

          if (!textContent.trim()) {
            throw new Error(
              UI_STRINGS_MY.ERROR_FILE_PARSE + ' (ဖိုင်တွင် စာသားမတွေ့ပါ သို့မဟုတ် ထုတ်ယူ၍မရပါ။)'
            );
          }
          onFileProcessed(textContent);
        } catch (err: any) {
          console.error('File processing error:', err);
          onError(err.message || UI_STRINGS_MY.ERROR_FILE_PARSE);
          setFileName(null);
          onFileProcessed('');
        } finally {
          setIsParsing(false);
          if (event.target) {
            event.target.value = '';
          }
        }
      } else {
        setFileName(null);
        onFileProcessed('');
      }
    },
    [onFileProcessed, onError, useEnhanced]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <label
          htmlFor="file-upload-input-trigger"
          className="block text-sm font-semibold text-stone-800 font-sans"
        >
          {UI_STRINGS_MY.UPLOAD_PROMPT_LABEL}
        </label>

        <label
          htmlFor="enhanced-pdf-checkbox-file"
          className="inline-flex items-center gap-2 min-h-[38px] bg-stone-50 border border-stone-200 hover:border-stone-300 rounded-xl px-3 py-1.5 cursor-pointer select-none self-start sm:self-auto"
        >
          <input
            id="enhanced-pdf-checkbox-file"
            type="checkbox"
            checked={useEnhanced}
            onChange={(e) => setUseEnhanced(e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-stone-300 rounded cursor-pointer"
          />
          <span className="text-xs font-sans font-medium text-stone-700">
            တဆင့်မြှင့် OCR ဖြင့်ဖတ်မည် (Enhanced PDF Parse)
          </span>
        </label>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <label
          htmlFor="file-upload-input-trigger"
          className={`min-h-[44px] inline-flex items-center justify-center gap-2 cursor-pointer bg-white py-2.5 px-4 border border-stone-300 rounded-xl shadow-xs text-sm font-semibold text-stone-900 hover:bg-stone-50 transition-colors shrink-0 ${
            isParsing ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <Upload className="w-4 h-4 text-blue-700 shrink-0" />
          <span>{isParsing ? `${UI_STRINGS_MY.LOADING}...` : UI_STRINGS_MY.UPLOAD_BUTTON_TEXT}</span>
          <input
            id="file-upload-input-trigger"
            name="file-upload"
            type="file"
            className="sr-only"
            accept=".txt,.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
            disabled={isParsing}
          />
        </label>

        {fileName && !isParsing && (
          <span className="text-sm text-stone-700 font-sans break-all">
            {UI_STRINGS_MY.FILE_SELECTED_PREFIX}
            <strong className="text-stone-900">{fileName}</strong>
          </span>
        )}
        {!fileName && !isParsing && (
          <span className="text-sm text-stone-500 font-sans">{UI_STRINGS_MY.NO_FILE_SELECTED}</span>
        )}
        {isParsing && fileName && (
          <span className="text-xs sm:text-sm text-blue-800 flex items-center gap-2 font-sans bg-blue-50 border border-blue-200 rounded-xl px-3 py-2">
            <Loader2 className="animate-spin h-4 w-4 text-blue-600 shrink-0" />
            {useEnhanced ? (
              <span>
                <strong>{fileName}</strong> မှ OCR နည်းပညာဖြင့် ဇယားများနှင့် စာသားများကို ဖတ်ရှုနေပါသည်...
              </span>
            ) : (
              <span>
                <strong>{fileName}</strong> ကို စစ်ဆေးနေပါသည်...
              </span>
            )}
          </span>
        )}
      </div>

      <p className="text-xs text-stone-500 font-sans leading-relaxed">
        Enhanced True-Layout Parser သည် PDF ဖိုင်ထဲရှိ Multi-column စာသားများ၊ အချက်အလက်ဇယားများနှင့် စကင်ဖတ်ထားသော စာရွက်စာတမ်းများကို တိကျစွာ ထုတ်ယူပေးနိုင်ပါသည်။
      </p>
    </div>
  );
};

export default FileInput;