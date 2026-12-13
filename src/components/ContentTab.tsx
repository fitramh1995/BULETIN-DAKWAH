import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Loader2, RefreshCw, Trash2, Upload } from 'lucide-react';
import {
  BulletinData,
  SponsorBannerItem,
  SponsorBannerPlacement,
  SponsorBannerSize,
} from '../types/bulletin';
import { compressBannerImageFile } from '../utils/imageCompression';

interface ContentTabProps {
  data: BulletinData;
  wordCount: number;
  onChange: <K extends keyof BulletinData>(key: K, value: BulletinData[K]) => void;
}

const BANNER_SIZE_OPTIONS: { id: SponsorBannerSize; label: string }[] = [
  { id: 'compact', label: 'Ringkas' },
  { id: 'standard', label: 'Standar' },
  { id: 'large', label: 'Besar' },
];

export const ContentTab: React.FC<ContentTabProps> = ({ data, wordCount, onChange }) => {
  const multiUploadInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingBanners, setIsUploadingBanners] = useState(false);
  const [bannerUploadError, setBannerUploadError] = useState<string | null>(null);

  const sponsorBanners = data.sponsorBanners ?? [];

  const handleUploadBanners = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    setBannerUploadError(null);
    setIsUploadingBanners(true);

    try {
      const nextItems: SponsorBannerItem[] = [];
      const errors: string[] = [];

      for (const file of files) {
        try {
          const compressed = await compressBannerImageFile(file);
          const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
          nextItems.push({
            id: `banner-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            imageUrl: compressed.dataUrl,
            title: cleanName,
            size: 'standard',
            widthPercent: 50,
            naturalWidth: compressed.width,
            naturalHeight: compressed.height,
          });
        } catch (err) {
          errors.push(
            err instanceof Error ? err.message : `Gagal memproses file "${file.name}".`
          );
        }
      }

      if (nextItems.length > 0) {
        onChange('sponsorBanners', [...sponsorBanners, ...nextItems]);
      }

      if (errors.length > 0) {
        setBannerUploadError(errors[0]);
      }
    } finally {
      setIsUploadingBanners(false);
      e.target.value = '';
    }
  };

  const handleReplaceBannerImage = async (
    bannerId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBannerUploadError(null);
    setIsUploadingBanners(true);
    try {
      const compressed = await compressBannerImageFile(file);
      onChange(
        'sponsorBanners',
        sponsorBanners.map((item) =>
          item.id === bannerId
            ? {
                ...item,
                imageUrl: compressed.dataUrl,
                naturalWidth: compressed.width,
                naturalHeight: compressed.height,
              }
            : item
        )
      );
    } catch (err) {
      setBannerUploadError(
        err instanceof Error ? err.message : `Gagal mengganti gambar banner.`
      );
    } finally {
      setIsUploadingBanners(false);
      e.target.value = '';
    }
  };

  const handleUpdateBanner = (bannerId: string, patch: Partial<SponsorBannerItem>) => {
    onChange(
      'sponsorBanners',
      sponsorBanners.map((item) => (item.id === bannerId ? { ...item, ...patch } : item))
    );
  };

  const handleMoveBanner = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sponsorBanners.length) return;
    const copy = [...sponsorBanners];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    onChange('sponsorBanners', copy);
  };

  const handleDeleteBanner = (bannerId: string) => {
    onChange(
      'sponsorBanners',
      sponsorBanners.filter((item) => item.id !== bannerId)
    );
  };

  return (
    <div className="space-y-6">
      {/* Bagian Artikel Utama */}
      <section className="space-y-3.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Artikel Utama Buletin</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Ketik atau sunting naskah kajian. Perubahan langsung muncul di pratinjau kertas.
          </p>
        </div>

        <div>
          <label htmlFor="articleTitle" className="block text-xs font-medium text-slate-700 mb-1.5">
            Judul Utama Artikel
          </label>
          <input
            id="articleTitle"
            type="text"
            value={data.articleTitle}
            onChange={(e) => onChange('articleTitle', e.target.value)}
            placeholder="Contoh: Keutamaan Sedekah Subuh dan Keberkahan Harta"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
          />
        </div>

        <div>
          <label htmlFor="articleSubtitle" className="block text-xs font-medium text-slate-700 mb-1.5">
            Subjudul / Pengantar Singkat
          </label>
          <textarea
            id="articleSubtitle"
            rows={2}
            value={data.articleSubtitle}
            onChange={(e) => onChange('articleSubtitle', e.target.value)}
            placeholder="Ringkasan singkat satu kalimat pengantar artikel..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
          />
        </div>

        <div>
          <label htmlFor="authorName" className="block text-xs font-medium text-slate-700 mb-1.5">
            Nama Penulis / Tim Redaksi
          </label>
          <input
            id="authorName"
            type="text"
            value={data.authorName}
            onChange={(e) => onChange('authorName', e.target.value)}
            placeholder="Contoh: Ust. Ahmad Fauzi / Tim Redaksi"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
          />
        </div>

        {/* Boks Dalil Utama */}
        <div className="space-y-3.5 rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Boks Dalil Utama (Al-Qur&apos;an / Hadis)</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Ditampilkan di bawah Nama Penulis sebelum isi artikel dalam kotak kutipan khusus dengan huruf Arab rata kanan.
            </p>
          </div>

          <div>
            <label htmlFor="arabicQuote" className="block text-xs font-medium text-slate-700 mb-1.5">
              Teks Arab
            </label>
            <textarea
              id="arabicQuote"
              dir="rtl"
              rows={3}
              value={data.arabicQuote}
              onChange={(e) => onChange('arabicQuote', e.target.value)}
              placeholder="اكتب الآية أو الحديث هنا..."
              className="font-arabic w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-right text-lg text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label htmlFor="quoteTranslation" className="block text-xs font-medium text-slate-700 mb-1.5">
              Terjemahan Bahasa Indonesia
            </label>
            <textarea
              id="quoteTranslation"
              rows={3}
              value={data.quoteTranslation}
              onChange={(e) => onChange('quoteTranslation', e.target.value)}
              placeholder="Masukkan terjemahan ayat atau hadis..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label htmlFor="quoteSource" className="block text-xs font-medium text-slate-700 mb-1.5">
              Sumber Rujukan
            </label>
            <input
              id="quoteSource"
              type="text"
              value={data.quoteSource}
              onChange={(e) => onChange('quoteSource', e.target.value)}
              placeholder="Contoh: QS. Al-Baqarah: 183 atau HR. Bukhari no. 1442"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="articleBody" className="text-xs font-medium text-slate-700">
              Isi Artikel Utama
            </label>
            <span
              className={`text-xs tabular-nums ${
                wordCount > 15000 ? 'font-semibold text-amber-700' : 'text-slate-500'
              }`}
            >
              {wordCount.toLocaleString('id-ID')} / 15.000 kata
            </span>
          </div>
          <textarea
            id="articleBody"
            rows={12}
            value={data.articleBody}
            onChange={(e) => onChange('articleBody', e.target.value)}
            placeholder="Tulis atau tempel isi artikel di sini hingga 15.000 kata. Pisahkan antar paragraf dengan tombol Enter dua kali. Awali baris dengan ## untuk membuat sub-judul."
            className="min-h-[240px] w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
          />
          <p className="mt-1.5 text-[11px] text-slate-500">
            Mendukung naskah panjang hingga 15.000 kata. Gunakan baris kosong untuk memisahkan paragraf, dan awali baris dengan{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">## </code> untuk sub-judul.
          </p>
        </div>
      </section>

      <hr className="border-slate-200" />

      {/* Rubrik Pojok Hikmah */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Rubrik Pojok Hikmah / Tanya Jawab</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Kotak ringkas penutup di bagian bawah buletin (opsional).
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={data.showWisdomBox}
            onClick={() => onChange('showWisdomBox', !data.showWisdomBox)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
              data.showWisdomBox
                ? 'border-emerald-700 bg-emerald-700'
                : 'border-slate-300 bg-slate-200'
            }`}
          >
            <span className="sr-only">Aktifkan Pojok Hikmah</span>
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                data.showWisdomBox ? 'translate-x-5.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {data.showWisdomBox && (
          <div className="space-y-3">
            <div>
              <label htmlFor="wisdomTitle" className="block text-xs font-medium text-slate-700 mb-1.5">
                Judul Rubrik
              </label>
              <input
                id="wisdomTitle"
                type="text"
                value={data.wisdomTitle}
                onChange={(e) => onChange('wisdomTitle', e.target.value)}
                placeholder="Contoh: Pojok Hikmah / Tanya Jawab Singkat"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label htmlFor="wisdomContent" className="block text-xs font-medium text-slate-700 mb-1.5">
                Isi Rubrik
              </label>
              <textarea
                id="wisdomContent"
                rows={3}
                value={data.wisdomContent}
                onChange={(e) => onChange('wisdomContent', e.target.value)}
                placeholder="Tuliskan pesan hikmah singkat atau tanya jawab fikih praktis..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
              />
            </div>
          </div>
        )}
      </section>

      <hr className="border-slate-200" />

      {/* Space Iklan / Banner Sponsor Produk */}
      <section className="space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Space Iklan / Banner Sponsor Produk
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Unggah banner sponsor atau produk (bisa lebih dari 2 iklan sekaligus, JPG/PNG/WEBP). Letak bawaan di halaman terakhir buletin.
            </p>
          </div>
          <span className="shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 tabular-nums">
            {sponsorBanners.length} Iklan
          </span>
        </div>

        {/* Tombol Unggah Multi-Banner */}
        <div>
          <input
            ref={multiUploadInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleUploadBanners}
            className="hidden"
          />
          <button
            type="button"
            disabled={isUploadingBanners}
            onClick={() => multiUploadInputRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-emerald-300 bg-emerald-50/50 px-4 py-3 text-xs font-semibold text-emerald-900 transition-colors hover:border-emerald-500 hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
          >
            {isUploadingBanners ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-emerald-700" aria-hidden="true" />
                <span>Mengoptimalkan gambar banner...</span>
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>
                  {sponsorBanners.length > 0
                    ? '+ Tambah Banner Iklan Sponsor Lainnya (Bisa Pilih Banyak)'
                    : 'Upload Banner Iklan Sponsor (Bisa Pilih > 2 Gambar)'}
                </span>
              </>
            )}
          </button>
          <p className="mt-1.5 text-[11px] text-slate-500">
            Tidak dibatasi 2 slot — Anda dapat mengunggah 3, 4, 5, atau lebih banyak banner sponsor produk dan mengatur urutannya.
          </p>
        </div>

        {bannerUploadError && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
            <span>{bannerUploadError}</span>
            <button
              type="button"
              onClick={() => setBannerUploadError(null)}
              className="shrink-0 font-semibold underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        {sponsorBanners.length > 0 && (
          <div className="space-y-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            {/* Posisi Penempatan */}
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Letak Banner Iklan di Buletin
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  [
                    {
                      id: 'last-page',
                      title: 'Halaman Terakhir',
                      desc: 'Seluruh banner tampil rapi di halaman terakhir buletin',
                    },
                    {
                      id: 'each-page-bottom',
                      title: 'Bawah Setiap Halaman',
                      desc: 'Tampil di bagian bawah setiap lembar halaman',
                    },
                  ] as { id: SponsorBannerPlacement; title: string; desc: string }[]
                ).map((opt) => {
                  const selected = data.sponsorPlacement === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange('sponsorPlacement', opt.id)}
                      className={`rounded-lg border p-2.5 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-emerald-700 bg-white ring-1 ring-emerald-700'
                          : 'border-slate-200 bg-white/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-900">{opt.title}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Judul Seksi Iklan */}
            <div>
              <label htmlFor="sponsorSectionTitle" className="block text-xs font-medium text-slate-700 mb-1">
                Judul Seksi Space Iklan (Opsional)
              </label>
              <input
                id="sponsorSectionTitle"
                type="text"
                value={data.sponsorSectionTitle}
                onChange={(e) => onChange('sponsorSectionTitle', e.target.value)}
                placeholder="Contoh: Space Sponsor & Produk Pilihan (kosongkan jika tanpa judul)"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
              />
            </div>

            {/* Daftar Item Banner */}
            <div className="space-y-2.5">
              {sponsorBanners.map((banner, index) => (
                <div
                  key={banner.id}
                  className="rounded-lg border border-slate-200 bg-white p-3 space-y-2.5"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-16 w-24 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100 flex items-center justify-center">
                      <img
                        src={banner.imageUrl}
                        alt={banner.title || `Banner Sponsor ${index + 1}`}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800">
                          Banner Sponsor #{index + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => handleMoveBanner(index, -1)}
                            title="Geser ke atas"
                            aria-label="Geser banner ke atas"
                            className="rounded border border-slate-200 p-1.5 sm:p-1 text-slate-600 hover:bg-slate-50 active:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={index === sponsorBanners.length - 1}
                            onClick={() => handleMoveBanner(index, 1)}
                            title="Geser ke bawah"
                            aria-label="Geser banner ke bawah"
                            className="rounded border border-slate-200 p-1.5 sm:p-1 text-slate-600 hover:bg-slate-50 active:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <label
                            title="Ganti gambar banner"
                            className="rounded border border-slate-200 p-1.5 sm:p-1 text-slate-600 hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                            <input
                              type="file"
                              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                              onChange={(e) => handleReplaceBannerImage(banner.id, e)}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => handleDeleteBanner(banner.id)}
                            title="Hapus banner"
                            aria-label="Hapus banner"
                            className="rounded border border-rose-200 p-1.5 sm:p-1 text-rose-600 hover:bg-rose-50 active:bg-rose-100 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={banner.title}
                        onChange={(e) => handleUpdateBanner(banner.id, { title: e.target.value })}
                        placeholder="Nama produk / keterangan singkat (opsional)"
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                    <div>
                      <span className="block text-[11px] font-medium text-slate-600 mb-1">
                        Lebar Kolom
                      </span>
                      <div className="grid grid-cols-2 gap-1">
                        {(
                          [
                            { val: 50, label: '50% (2 Kolom)' },
                            { val: 100, label: '100% (Penuh)' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              handleUpdateBanner(banner.id, { widthPercent: opt.val })
                            }
                            className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                              banner.widthPercent === opt.val
                                ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-[11px] font-medium text-slate-600 mb-1">
                        Tinggi Banner
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        {BANNER_SIZE_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleUpdateBanner(banner.id, { size: opt.id })}
                            className={`rounded border px-1.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                              banner.size === opt.id
                                ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={isUploadingBanners}
              onClick={() => multiUploadInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Banner Sponsor Lainnya</span>
            </button>
          </div>
        )}
      </section>

      <hr className="border-slate-200" />

      {/* Footer Info */}
      <section className="space-y-3">
        <div>
          <label htmlFor="footerInfo" className="block text-sm font-semibold text-slate-900">
            Info Kegiatan &amp; Rekening Donasi / Infaq
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Tampil di kaki halaman buletin untuk jadwal kajian dan saluran infaq masjid.
          </p>
        </div>
        <textarea
          id="footerInfo"
          rows={3}
          value={data.footerInfo}
          onChange={(e) => onChange('footerInfo', e.target.value)}
          placeholder="Contoh: Jadwal Kajian Rutin & Rekening Infaq Masjid BSI..."
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
        />
      </section>
    </div>
  );
};

