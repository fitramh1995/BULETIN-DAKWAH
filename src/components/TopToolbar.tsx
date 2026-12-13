import React, { useState } from 'react';
import {
  BookOpenCheck,
  Check,
  Download,
  FileDown,
  FileText,
  MoreVertical,
  RotateCcw,
  Save,
  X,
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    setMobileMenuOpen(false);
    onReset();
  };

  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-6 sm:py-3">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Zona 1: Identitas Studio */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-800 text-white sm:h-9 sm:w-9">
              <BookOpenCheck className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block truncate text-sm font-bold tracking-tight text-slate-900 sm:text-lg">
                Studio Buletin Dakwah
              </span>
              <span className="block truncate text-[10px] text-slate-500 lg:hidden">
                {justSaved ? 'Draf tersimpan' : lastSavedText}
              </span>
            </div>
          </div>

          {/* Kontrol Cepat Khusus Android / Mobile (< lg) */}
          <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
            <button
              type="button"
              onClick={onSaveDraft}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 active:bg-slate-100 cursor-pointer"
            >
              {justSaved ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              ) : (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{justSaved ? 'Tersimpan' : 'Simpan'}</span>
            </button>

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-label="Menu opsi lainnya"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setConfirmReset(false);
              }}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 active:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <MoreVertical className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Zona 2 & 3: Status Simpan & Tombol Aksi Lengkap untuk Desktop (lg+) */}
          <div className="hidden lg:flex lg:flex-wrap lg:items-center lg:gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap mr-1">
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
        </div>

        {/* Panel Menu Opsi Mobile (< lg) */}
        {mobileMenuOpen && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 lg:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onLoadSample();
              }}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 active:bg-slate-100 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Muat Contoh Edisi</span>
            </button>

            {confirmReset ? (
              <div className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1">
                <button
                  type="button"
                  onClick={handleResetClick}
                  className="rounded px-2.5 py-1 text-xs font-semibold text-rose-700 active:bg-rose-100 cursor-pointer"
                >
                  Ya, Kosongkan
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded px-2.5 py-1 text-xs font-medium text-slate-600 active:bg-white cursor-pointer"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleResetClick}
                className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-rose-700 active:bg-rose-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Form</span>
              </button>
            )}
          </div>
        )}
      </header>

      {/* Bilah Unduh Bawah Ramah Jempol untuk Semua Layar Android (< lg) */}
      <div
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-3 py-2 backdrop-blur-xs lg:hidden"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto grid max-w-xl grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportWord}
            disabled={isExportingWord || isExportingPdf}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-emerald-800 bg-white px-3 py-2 text-xs font-semibold text-emerald-900 active:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {isExportingWord ? 'Menyiapkan...' : 'Word (.docx)'}
            </span>
          </button>

          <button
            type="button"
            onClick={onExportPdf}
            disabled={isExportingPdf || isExportingWord}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white active:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {isExportingPdf ? 'Membuat PDF...' : 'Download PDF'}
            </span>
          </button>
        </div>
      </div>
    </>
  );
};
