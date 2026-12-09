import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ListPlus,
  Loader2,
  Minimize2,
  Sparkles,
} from 'lucide-react';
import {
  CondensedResult,
  condenseBulletinArticle,
  continueBulletinDraft,
  generateBulletinDraft,
  GeneratedDraft,
} from '../services/geminiService';
import {
  ArticleLengthOption,
  AudienceOption,
  PaperSize,
  ToneOption,
} from '../types/bulletin';

interface AiAssistantTabProps {
  currentTitle: string;
  currentSubtitle: string;
  currentBody: string;
  wordCount: number;
  paperSize: PaperSize;
  isOverflowing: boolean;
  onApplyDraft: (draft: GeneratedDraft) => void;
  onAppendContinuation: (continuationBody: string) => void;
  onApplyCondensed: (result: CondensedResult) => void;
}

const AUDIENCE_OPTIONS: AudienceOption[] = ['Jamaah Umum', 'Remaja & Pemuda', 'Keluarga'];
const TONE_OPTIONS: ToneOption[] = ['Sejuk & Menyentuh', 'Tegas & Menggugah', 'Ringan & Praktis'];

const LENGTH_OPTIONS: {
  id: ArticleLengthOption;
  label: string;
  desc: string;
}[] = [
  { id: 'ringkas', label: 'Ringkas', desc: '~300–500 kata' },
  { id: 'sedang', label: 'Sedang', desc: '~800–1.200 kata' },
  { id: 'panjang', label: 'Panjang', desc: '~1.500–2.500 kata' },
  {
    id: 'mendalam',
    label: 'Edisi Kajian Mendalam',
    desc: 'Per bagian/bab panjang secara bersambung',
  },
];

const TOPIC_SUGGESTIONS = [
  'Menjaga Lisan di Era Media Sosial',
  'Adab Bertetangga dalam Kehidupan Modern',
  'Menjemput Keberkahan Rezeki yang Halal',
  'Membangun Keluarga Sakinah di Tengah Kesibukan',
];

export const AiAssistantTab: React.FC<AiAssistantTabProps> = ({
  currentTitle,
  currentSubtitle,
  currentBody,
  wordCount,
  paperSize,
  isOverflowing,
  onApplyDraft,
  onAppendContinuation,
  onApplyCondensed,
}) => {
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState<AudienceOption>('Jamaah Umum');
  const [tone, setTone] = useState<ToneOption>('Sejuk & Menyentuh');
  const [lengthOption, setLengthOption] = useState<ArticleLengthOption>('ringkas');
  const [nextFocus, setNextFocus] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);
  const [isCondensing, setIsCondensing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const isBusy = isGenerating || isContinuing || isCondensing;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setErrorMessage('Tuliskan topik atau tema kajian terlebih dahulu.');
      return;
    }

    setErrorMessage(null);
    setStatusNotice(null);
    setIsGenerating(true);

    try {
      const payload = await generateBulletinDraft({
        topic: topic.trim(),
        audience,
        tone,
        lengthOption,
      });

      onApplyDraft(payload);
      setStatusNotice(
        lengthOption === 'mendalam'
          ? 'Bagian 1 Edisi Kajian Mendalam berhasil dibuat. Gunakan tombol "Lanjutkan Bagian Berikutnya" di bawah untuk menyambung bab berikutnya. Mohon verifikasi ulang teks Arab dan rujukan dalil.'
          : 'Draf berhasil diisikan ke editor. Mohon periksa kembali teks Arab, harakat, serta nomor ayat atau hadis sebelum dicetak.'
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Terjadi kesalahan saat menghubungi layanan AI.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleContinueSection = async () => {
    if (!currentBody.trim()) {
      setErrorMessage('Belum ada naskah dasar. Buat draf atau tulis paragraf awal terlebih dahulu.');
      return;
    }

    setErrorMessage(null);
    setStatusNotice(null);
    setIsContinuing(true);

    try {
      const payload = await continueBulletinDraft({
        title: currentTitle || topic,
        existingBody: currentBody,
        audience,
        tone,
        lengthOption,
        nextFocus: nextFocus.trim() || undefined,
      });

      onAppendContinuation(payload.continuationBody);
      setNextFocus('');
      setStatusNotice(
        'Bagian lanjutan berhasil ditambahkan secara runtut di akhir artikel. Anda dapat mengulangi langkah ini untuk memperpanjang kajian hingga ribuan kata.'
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Terjadi kesalahan saat melanjutkan bagian berikutnya.'
      );
    } finally {
      setIsContinuing(false);
    }
  };

  const handleCondense = async () => {
    if (!currentBody.trim()) {
      setErrorMessage('Isi artikel masih kosong. Buat atau ketik artikel terlebih dahulu.');
      return;
    }

    setErrorMessage(null);
    setStatusNotice(null);
    setIsCondensing(true);

    try {
      const payload = await condenseBulletinArticle({
        title: currentTitle,
        subtitle: currentSubtitle,
        articleBody: currentBody,
        paperSize,
      });

      onApplyCondensed(payload);
      setStatusNotice('Naskah artikel berhasil dirapikan dan dipadatkan sesuai batas 1 halaman cetak.');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Terjadi kesalahan saat memadatkan teks.'
      );
    } finally {
      setIsCondensing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Pengingat Verifikasi Dalil */}
      <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950">
        <p className="font-semibold">Catatan Redaksi &amp; Verifikasi Dalil</p>
        <p className="mt-1 text-amber-900">
          Asisten penulisan membantu menyusun draf awal maupun kajian bersambung. Sebelum diperbanyak
          atau dicetak, pastikan untuk memverifikasi ulang ketepatan teks Arab, harakat, serta nomor
          ayat Al-Qur&apos;an dan perawi hadis.
        </p>
      </div>

      {/* Form Buat Draf Otomatis */}
      <form onSubmit={handleGenerate} className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Buat Draf Buletin Otomatis</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Pilih topik, target pembaca, nada bahasa, serta panjang naskah yang diinginkan.
          </p>
        </div>

        <div>
          <label htmlFor="aiTopic" className="block text-xs font-medium text-slate-700 mb-1.5">
            Topik / Tema Kajian
          </label>
          <input
            id="aiTopic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Contoh: Menjaga Lisan di Era Media Sosial"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TOPIC_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setTopic(suggestion)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 cursor-pointer"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        {/* Pilihan Panjang Naskah */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">Panjang Naskah</span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {LENGTH_OPTIONS.map((option) => {
              const active = lengthOption === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setLengthOption(option.id)}
                  className={`flex flex-col items-start rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-semibold">{option.label}</span>
                  <span className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    {option.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Target Pembaca */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">Target Pembaca</span>
          <div className="grid grid-cols-3 gap-2">
            {AUDIENCE_OPTIONS.map((option) => {
              const active = audience === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setAudience(option)}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* Nada Bahasa */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">Nada Bahasa</span>
          <div className="grid grid-cols-3 gap-2">
            {TONE_OPTIONS.map((option) => {
              const active = tone === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTone(option)}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={isBusy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Sedang Menyusun Draf Buletin...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Buat Draf Otomatis</span>
            </>
          )}
        </button>
      </form>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {statusNotice && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" aria-hidden="true" />
          <span>{statusNotice}</span>
        </div>
      )}

      <hr className="border-slate-200" />

      {/* Bagian Lanjutkan Kajian Bersambung (Hingga Ribuan Kata) */}
      <section className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-emerald-800" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900">Perluas Naskah Bersambung</h2>
          </div>
          <span className="text-xs font-medium text-slate-600 tabular-nums">
            Total: {wordCount.toLocaleString('id-ID')} kata
          </span>
        </div>

        <p className="text-xs leading-relaxed text-slate-600">
          Tambahkan bab atau pembahasan lanjutan secara runtut dari sub-judul terakhir tanpa
          mengulang pembukaan. Dapat ditekan berulang kali untuk menyusun naskah 5.000–10.000+ kata.
        </p>

        <div>
          <label htmlFor="nextFocusInput" className="block text-xs font-medium text-slate-700 mb-1">
            Arah / Fokus Bagian Berikutnya (Opsional)
          </label>
          <input
            id="nextFocusInput"
            type="text"
            value={nextFocus}
            onChange={(e) => setNextFocus(e.target.value)}
            placeholder="Contoh: Kisah teladan sahabat & langkah penerapan di keluarga"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
          />
        </div>

        <button
          type="button"
          onClick={handleContinueSection}
          disabled={isBusy || !currentBody.trim()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-800 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {isContinuing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Sedang Menyambung Bagian Berikutnya...</span>
            </>
          ) : (
            <>
              <ListPlus className="h-4 w-4" aria-hidden="true" />
              <span>Lanjutkan Bagian Berikutnya</span>
            </>
          )}
        </button>
      </section>

      <hr className="border-slate-200" />

      {/* Alat Penyesuaian Panjang Naskah Ringkas */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">Rapikan &amp; Padatkan Teks</h2>
          <span className="text-xs text-slate-500 tabular-nums">
            Saat ini: {wordCount.toLocaleString('id-ID')} kata
          </span>
        </div>
        <p className="text-xs leading-relaxed text-slate-500">
          Gunakan fitur ini bila Anda ingin meringkas artikel menjadi edisi ringkas 1 halaman cetak{' '}
          {paperSize === 'a5'
            ? 'A5 Booklet (2 halaman)'
            : `${paperSize.toUpperCase()} (1 halaman)`}
          .
        </p>

        {isOverflowing && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Indikator pratinjau mendeteksi halaman awal penuh. Gunakan &ldquo;Rapikan &amp; Padatkan
            Teks&rdquo; bila menginginkan edisi ringkas 1 halaman.
          </div>
        )}

        <button
          type="button"
          onClick={handleCondense}
          disabled={isBusy || !currentBody.trim()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {isCondensing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Sedang Memadatkan Artikel...</span>
            </>
          ) : (
            <>
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
              <span>Rapikan &amp; Padatkan Teks</span>
            </>
          )}
        </button>
      </section>
    </div>
  );
};
