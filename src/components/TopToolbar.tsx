import React, { useState } from 'react';
import {
  BookOpenCheck,
  Check,
  Download,
  FileDown,
  FileText,
  RotateCcw,
  Save,
} from 'lucide-react';

interface TopToolbarProps {
  lastSavedText: string;
  justSaved: boolean;
  isExportingWord?: boolean;
  isExportingPdf?: boolean;
  onSaveDraft: () => void;
  onLoadSample: () => void;
  onReset: () => void;
  onExportWord: () => void;
  onExportPdf: () => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  lastSavedText,
  justSaved,
  isExportingWord = false,
  isExportingPdf = false,
  onSaveDraft,
  onLoadSample,
  onReset,
  onExportWord,
  onExportPdf,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    onReset();
  };

  return (
    <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      {/* Zona 1: Identitas Studio */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-800 text-white">
          <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg whitespace-nowrap">
          Studio Buletin Dakwah
        </span>
      </div>

      {/* Zona 2 & 3: Status Simpan & Tombol Aksi */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap mr-1">
          {justSaved ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span className="text-emerald-800 font-medium">Draf tersimpan</span>
            </>
          ) : (
            <span>{lastSavedText}</span>
          )}
        </span>

        <button
          type="button"
          onClick={onSaveDraft}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Simpan Draf</span>
        </button>

        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Muat Contoh Edisi</span>
        </button>

        {confirmReset ? (
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1">
            <button
              type="button"
              onClick={handleResetClick}
              className="rounded px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ya, Kosongkan
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleResetClick}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Form</span>
          </button>
        )}

        <button
          type="button"
          onClick={onExportWord}
          disabled={isExportingWord || isExportingPdf}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-800 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FileDown className="h-4 w-4" aria-hidden="true" />
          <span>{isExportingWord ? 'Menyiapkan...' : 'Download Word (.docx)'}</span>
        </button>

        <button
          type="button"
          onClick={onExportPdf}
          disabled={isExportingPdf || isExportingWord}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{isExportingPdf ? 'Menyiapkan PDF...' : 'Download PDF'}</span>
        </button>
      </div>
    </header>
  );
};
