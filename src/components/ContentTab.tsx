import React from 'react';
import { BulletinData } from '../types/bulletin';

interface ContentTabProps {
  data: BulletinData;
  wordCount: number;
  onChange: <K extends keyof BulletinData>(key: K, value: BulletinData[K]) => void;
}

export const ContentTab: React.FC<ContentTabProps> = ({ data, wordCount, onChange }) => {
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

      {/* Boks Dalil Utama */}
      <section className="space-y-3.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Boks Dalil Utama (Al-Qur&apos;an / Hadis)</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Ditampilkan dalam kotak kutipan khusus dengan huruf Arab rata kanan.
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
