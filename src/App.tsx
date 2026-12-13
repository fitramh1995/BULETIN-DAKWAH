import { useCallback, useEffect, useMemo, useState } from 'react';
import { BulletinPreview } from './components/BulletinPreview';
import { EditorPanel, EditorTabId } from './components/EditorPanel';
import { TopToolbar } from './components/TopToolbar';
import { EMPTY_BULLETIN, SAMPLE_BULLETIN } from './data/presets';
import { BulletinData } from './types/bulletin';
import { countWords } from './utils/articleParser';
import { exportBulletinToDocx } from './utils/exportDocx';
import { exportBulletinToPdf } from './utils/exportPdf';

const STORAGE_KEY = 'studio_buletin_dakwah_draft_v2';

function loadInitialBulletin(): BulletinData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<BulletinData> & Record<string, unknown>;
      const legacySans = parsed.typography === 'sans';
      const sanitized: Record<string, unknown> = { ...parsed };
      delete sanitized.adSlots;
      delete sanitized.adOverflowBehavior;
      delete sanitized.adFallbackSlot;
      delete sanitized.bookletTargetPages;

      return {
        ...SAMPLE_BULLETIN,
        ...(sanitized as Partial<BulletinData>),
        sponsorBanners: Array.isArray(parsed.sponsorBanners) ? parsed.sponsorBanners : [],
        sponsorPlacement:
          parsed.sponsorPlacement === 'each-page-bottom' ? 'each-page-bottom' : 'last-page',
        sponsorSectionTitle:
          typeof parsed.sponsorSectionTitle === 'string'
            ? parsed.sponsorSectionTitle
            : SAMPLE_BULLETIN.sponsorSectionTitle,
        titleStyle: {
          ...SAMPLE_BULLETIN.titleStyle,
          ...(legacySans ? { fontFamily: 'clean-sans' } : {}),
          ...(parsed.titleStyle ?? {}),
        },
        subtitleStyle: {
          ...SAMPLE_BULLETIN.subtitleStyle,
          ...(legacySans ? { fontFamily: 'clean-sans' } : {}),
          ...(parsed.subtitleStyle ?? {}),
        },
        bodyStyle: {
          ...SAMPLE_BULLETIN.bodyStyle,
          ...(legacySans ? { fontFamily: 'clean-sans' } : {}),
          ...(parsed.bodyStyle ?? {}),
        },
      };
    }
  } catch {
    // Abaikan jika penyimpanan lokal belum tersedia atau rusak
  }
  return SAMPLE_BULLETIN;
}

function formatCurrentTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `Tersimpan otomatis pukul ${hh}:${mm}`;
}

export default function App() {
  const [bulletinData, setBulletinData] = useState<BulletinData>(() => loadInitialBulletin());
  const [activeTab, setActiveTab] = useState<EditorTabId>('content');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [lastSavedText, setLastSavedText] = useState<string>('Tersimpan otomatis');
  const [justSaved, setJustSaved] = useState(false);
  const [isExportingWord, setIsExportingWord] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const wordCount = useMemo(
    () => countWords(bulletinData.articleBody),
    [bulletinData.articleBody]
  );

  // Simpan otomatis ke localStorage setiap ada perubahan
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bulletinData));
        setLastSavedText(formatCurrentTime());
      } catch {
        setLastSavedText('Memori browser penuh — kurangi gambar/banner agar tersimpan');
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [bulletinData]);

  const handleFieldChange = useCallback(
    <K extends keyof BulletinData>(key: K, value: BulletinData[K]) => {
      setBulletinData((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  const handleSaveDraft = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bulletinData));
      setLastSavedText(formatCurrentTime());
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2000);
    } catch {
      setLastSavedText('Memori browser penuh — kurangi ukuran banner iklan');
    }
  }, [bulletinData]);

  const handleLoadSample = useCallback(() => {
    setBulletinData(SAMPLE_BULLETIN);
    setActiveTab('content');
  }, []);

  const handleReset = useCallback(() => {
    setBulletinData(EMPTY_BULLETIN);
    setActiveTab('identity');
  }, []);

  const handleExportPdf = useCallback(async () => {
    setExportError(null);
    setIsExportingPdf(true);
    try {
      if (mobilePane !== 'preview' && window.innerWidth < 1024) {
        setMobilePane('preview');
        await new Promise<void>((resolve) => window.setTimeout(resolve, 200));
        await new Promise<void>((resolve) =>
          window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
        );
      }
      await exportBulletinToPdf(bulletinData);
    } catch {
      try {
        window.print();
      } catch {
        setExportError(
          'Gagal membuat file PDF. Pastikan pratinjau buletin terlihat lalu coba lagi.'
        );
      }
    } finally {
      setIsExportingPdf(false);
    }
  }, [bulletinData, mobilePane]);

  const handleExportWord = useCallback(async () => {
    setExportError(null);
    setIsExportingWord(true);
    try {
      await exportBulletinToDocx(bulletinData);
    } catch {
      setExportError('Gagal membuat file Word (.docx). Silakan coba beberapa saat lagi.');
    } finally {
      setIsExportingWord(false);
    }
  }, [bulletinData]);

  return (
    <div className="min-h-[100dvh] bg-[#F4F5F7] text-slate-900 flex flex-col">
      <TopToolbar
        lastSavedText={lastSavedText}
        justSaved={justSaved}
        isExportingWord={isExportingWord}
        isExportingPdf={isExportingPdf}
        onSaveDraft={handleSaveDraft}
        onLoadSample={handleLoadSample}
        onReset={handleReset}
        onExportWord={handleExportWord}
        onExportPdf={handleExportPdf}
      />

      {exportError && (
        <div className="no-print flex items-center justify-between gap-3 border-b border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-800 sm:px-6">
          <span>{exportError}</span>
          <button
            type="button"
            onClick={() => setExportError(null)}
            className="font-semibold text-rose-900 underline cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Pengalih Panel khusus Android / Mobile / Tablet */}
      <div className="no-print sticky top-[57px] z-20 flex border-b border-slate-200 bg-white px-3 py-2 sm:px-4 lg:hidden">
        <div className="grid w-full grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMobilePane('editor')}
            className={`min-h-[38px] rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mobilePane === 'editor'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Editor Buletin
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`min-h-[38px] rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mobilePane === 'preview'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Pratinjau Kertas
          </button>
        </div>
      </div>

      {/* Split-Screen Workspace: 45% Editor Kiri / 55% Preview Kanan */}
      <main className="flex flex-1 flex-col pb-20 lg:flex-row lg:pb-0">
        <div
          className={`${
            mobilePane === 'editor' ? 'block' : 'hidden'
          } lg:contents`}
        >
          <EditorPanel
            activeTab={activeTab}
            onTabChange={setActiveTab}
            data={bulletinData}
            wordCount={wordCount}
            onChange={handleFieldChange}
          />
        </div>

        <div
          className={`bulletin-preview-container ${
            mobilePane === 'preview' ? 'block' : 'hidden'
          } lg:contents`}
        >
          <BulletinPreview data={bulletinData} />
        </div>
      </main>
    </div>
  );
}
