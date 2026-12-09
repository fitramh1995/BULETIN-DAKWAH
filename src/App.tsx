import { useCallback, useEffect, useMemo, useState } from 'react';
import { BulletinPreview } from './components/BulletinPreview';
import { EditorPanel, EditorTabId } from './components/EditorPanel';
import { TopToolbar } from './components/TopToolbar';
import { EMPTY_BULLETIN, SAMPLE_BULLETIN } from './data/presets';
import { BulletinData } from './types/bulletin';
import { countWords } from './utils/articleParser';

const STORAGE_KEY = 'studio_buletin_dakwah_draft_v2';

function loadInitialBulletin(): BulletinData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<BulletinData>;
      return { ...SAMPLE_BULLETIN, ...parsed };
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
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [lastSavedText, setLastSavedText] = useState<string>('Tersimpan otomatis');
  const [justSaved, setJustSaved] = useState(false);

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
        // Abaikan kegagalan kuota localStorage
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
      // Abaikan jika localStorage diblokir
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

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleApplyDraft = useCallback(
    (draft: {
      title: string;
      subtitle: string;
      articleBody: string;
      arabicQuote: string;
      quoteTranslation: string;
      quoteSource: string;
      wisdomTitle: string;
      wisdomContent: string;
    }) => {
      setBulletinData((prev) => ({
        ...prev,
        articleTitle: draft.title || prev.articleTitle,
        articleSubtitle: draft.subtitle || prev.articleSubtitle,
        articleBody: draft.articleBody || prev.articleBody,
        arabicQuote: draft.arabicQuote || prev.arabicQuote,
        quoteTranslation: draft.quoteTranslation || prev.quoteTranslation,
        quoteSource: draft.quoteSource || prev.quoteSource,
        showWisdomBox: true,
        wisdomTitle: draft.wisdomTitle || prev.wisdomTitle,
        wisdomContent: draft.wisdomContent || prev.wisdomContent,
      }));
    },
    []
  );

  const handleAppendContinuation = useCallback((continuationBody: string) => {
    const trimmed = continuationBody.trim();
    if (!trimmed) return;
    setBulletinData((prev) => ({
      ...prev,
      articleBody: prev.articleBody.trim()
        ? `${prev.articleBody.trim()}\n\n${trimmed}`
        : trimmed,
    }));
  }, []);

  const handleApplyCondensed = useCallback(
    (result: { title: string; subtitle: string; articleBody: string }) => {
      setBulletinData((prev) => ({
        ...prev,
        articleTitle: result.title || prev.articleTitle,
        articleSubtitle: result.subtitle || prev.articleSubtitle,
        articleBody: result.articleBody || prev.articleBody,
      }));
    },
    []
  );

  const handleOpenAssistant = useCallback(() => {
    setActiveTab('assistant');
    setMobilePane('editor');
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-900 flex flex-col">
      <TopToolbar
        lastSavedText={lastSavedText}
        justSaved={justSaved}
        onSaveDraft={handleSaveDraft}
        onLoadSample={handleLoadSample}
        onReset={handleReset}
        onPrint={handlePrint}
      />

      {/* Pengalih Panel khusus Mobile / Tablet */}
      <div className="no-print flex border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
        <div className="grid w-full grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMobilePane('editor')}
            className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mobilePane === 'editor'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Editor &amp; AI
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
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
      <main className="flex flex-1 flex-col lg:flex-row">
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
            isOverflowing={isOverflowing}
            onChange={handleFieldChange}
            onApplyDraft={handleApplyDraft}
            onAppendContinuation={handleAppendContinuation}
            onApplyCondensed={handleApplyCondensed}
          />
        </div>

        <div
          className={`${
            mobilePane === 'preview' ? 'block' : 'hidden'
          } lg:contents`}
        >
          <BulletinPreview
            data={bulletinData}
            onOverflowChange={setIsOverflowing}
            onOpenAssistant={handleOpenAssistant}
          />
        </div>
      </main>
    </div>
  );
}
