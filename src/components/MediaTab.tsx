import React, { useState } from 'react';
import { Image as ImageIcon, Plus, Trash2, Upload } from 'lucide-react';
import { BulletinData, BulletinImageItem, ImageFitMode } from '../types/bulletin';

interface MediaTabProps {
  data: BulletinData;
  onChange: <K extends keyof BulletinData>(key: K, value: BulletinData[K]) => void;
}

// Pola vektor SVG siap pakai (bebas ketergantungan host eksternal)
const SVG_PATTERNS = {
  islamicGeometric: `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><g fill="none" stroke="#065f46" stroke-width="0.8" opacity="0.25"><path d="M40 0L52 28L80 40L52 52L40 80L28 52L0 40L28 28Z"/><circle cx="40" cy="40" r="14"/><path d="M0 0L28 28M80 0L52 28M80 80L52 52M0 80L28 52"/></g></svg>`
  )}`,
  subtleDots: `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="1.1" fill="#475569" opacity="0.22"/></svg>`
  )}`,
  warmArch: `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><path d="M10 120V60C10 30 35 10 60 10C85 10 110 30 110 60V120" fill="none" stroke="#92400e" stroke-width="1" opacity="0.2"/></svg>`
  )}`,
  mosqueBanner: `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#064e3b"/><stop offset="100%" stop-color="#0f766e"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="620" cy="110" r="46" fill="#fde68a" opacity="0.25"/><path d="M0 360 Q200 320 400 360 T800 360 V450 H0 Z" fill="#022c22" opacity="0.55"/><path d="M290 360 V270 C290 215 340 175 400 160 C460 175 510 215 510 270 V360 Z" fill="#ecfdf5" opacity="0.9"/><rect x="235" y="210" width="24" height="150" rx="4" fill="#d1fae5" opacity="0.85"/><rect x="541" y="210" width="24" height="150" rx="4" fill="#d1fae5" opacity="0.85"/><path d="M247 175 L233 210 H261 Z M553 175 L539 210 H567 Z" fill="#fde68a"/><circle cx="400" cy="145" r="8" fill="#fde68a"/></svg>`
  )}`,
  quranBanner: `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="q" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs><rect width="800" height="450" fill="url(#q)"/><rect x="190" y="110" width="205" height="230" rx="8" fill="#f8fafc" opacity="0.95"/><rect x="405" y="110" width="205" height="230" rx="8" fill="#f1f5f9" opacity="0.95"/><line x1="400" y1="108" x2="400" y2="342" stroke="#94a3b8" stroke-width="4"/><g stroke="#1e3a8a" stroke-width="3" opacity="0.35"><line x1="225" y1="155" x2="360" y2="155"/><line x1="225" y1="185" x2="360" y2="185"/><line x1="225" y1="215" x2="360" y2="215"/><line x1="225" y1="245" x2="360" y2="245"/><line x1="440" y1="155" x2="575" y2="155"/><line x1="440" y1="185" x2="575" y2="185"/><line x1="440" y1="215" x2="575" y2="215"/><line x1="440" y1="245" x2="575" y2="245"/></g></svg>`
  )}`,
};

const SAMPLE_BG_PRESETS = [
  { name: 'Ornamen Geometris Islami', url: SVG_PATTERNS.islamicGeometric, fit: 'tile' as ImageFitMode },
  { name: 'Titik Halus Minimalis', url: SVG_PATTERNS.subtleDots, fit: 'tile' as ImageFitMode },
  { name: 'Lengkung Kubah Hangat', url: SVG_PATTERNS.warmArch, fit: 'tile' as ImageFitMode },
];

const SAMPLE_IMAGE_PRESETS = [
  { name: 'Siluet Masjid & Senja', url: SVG_PATTERNS.mosqueBanner },
  { name: 'Ilustrasi Mushaf Terbuka', url: SVG_PATTERNS.quranBanner },
];

export const MediaTab: React.FC<MediaTabProps> = ({ data, onChange }) => {
  const [newImgUrl, setNewImgUrl] = useState('');
  const [newImgCaption, setNewImgCaption] = useState('');

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: { type: 'bg' } | { type: 'newImage' } | { type: 'replaceImage'; id: string }
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (!result) return;

      if (target.type === 'bg') {
        onChange('bgEnabled', true);
        onChange('bgType', 'image');
        onChange('bgImageUrl', result);
      } else if (target.type === 'replaceImage') {
        const updated = data.images.map((img) =>
          img.id === target.id ? { ...img, url: result } : img
        );
        onChange('images', updated);
      } else {
        const newItem: BulletinImageItem = {
          id: `img-${Date.now()}`,
          url: result,
          caption: file.name.replace(/\.[^/.]+$/, ''),
          widthPercent: 100,
          alignment: 'center',
          aspectRatio: '16:9',
        };
        onChange('images', [...data.images, newItem]);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddIllustration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImgUrl.trim()) return;

    const newItem: BulletinImageItem = {
      id: `img-${Date.now()}`,
      url: newImgUrl.trim(),
      caption: newImgCaption.trim() || 'Ilustrasi Buletin',
      widthPercent: 100,
      alignment: 'center',
      aspectRatio: '16:9',
    };

    onChange('images', [...data.images, newItem]);
    setNewImgUrl('');
    setNewImgCaption('');
  };

  const handleUpdateImage = (id: string, updates: Partial<BulletinImageItem>) => {
    const updated = data.images.map((img) => (img.id === id ? { ...img, ...updates } : img));
    onChange('images', updated);
  };

  const handleRemoveImage = (id: string) => {
    onChange(
      'images',
      data.images.filter((img) => img.id !== id)
    );
  };

  return (
    <div className="space-y-6">
      {/* Pengaturan Latar Belakang (Background) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Latar Belakang Buletin (Background)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Atur warna kertas atau gambar/motif latar belakang pada halaman cetak.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={data.bgEnabled}
            onClick={() => onChange('bgEnabled', !data.bgEnabled)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
              data.bgEnabled
                ? 'border-emerald-700 bg-emerald-700'
                : 'border-slate-300 bg-slate-200'
            }`}
          >
            <span className="sr-only">Aktifkan Background</span>
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                data.bgEnabled ? 'translate-x-5.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {data.bgEnabled && (
          <div className="space-y-3.5 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            {/* Tipe Background */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange('bgType', 'color')}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  data.bgType === 'color'
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Warna Solid / Kertas
              </button>
              <button
                type="button"
                onClick={() => onChange('bgType', 'image')}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  data.bgType === 'image'
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Gambar / Motif Latar
              </button>
            </div>

            {data.bgType === 'color' ? (
              <div className="space-y-2">
                <label
                  htmlFor="bgColorPicker"
                  className="block text-xs font-medium text-slate-700"
                >
                  Warna Latar Belakang
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="bgColorPicker"
                    type="color"
                    value={data.bgColor}
                    onChange={(e) => onChange('bgColor', e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded border border-slate-200 bg-white p-1"
                  />
                  <input
                    type="text"
                    value={data.bgColor}
                    onChange={(e) => onChange('bgColor', e.target.value)}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 tabular-nums"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    { label: 'Putih Bersih', hex: '#FFFFFF' },
                    { label: 'Krem Hangat', hex: '#FAF8F5' },
                    { label: 'Zamrud Lembut', hex: '#F4FBF7' },
                    { label: 'Abu Lembut', hex: '#F8FAFC' },
                  ].map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => onChange('bgColor', c.hex)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-400 cursor-pointer"
                    >
                      <span
                        className="h-3 w-3 rounded-sm border border-slate-300"
                        style={{ backgroundColor: c.hex }}
                        aria-hidden="true"
                      />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label htmlFor="bgImgUrl" className="block text-xs font-medium text-slate-700 mb-1.5">
                    URL Gambar Latar atau Unggah Berkas
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id="bgImgUrl"
                      type="url"
                      value={data.bgImageUrl}
                      onChange={(e) => onChange('bgImageUrl', e.target.value)}
                      placeholder="https://contoh.com/gambar.jpg"
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                    />
                    <label className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 cursor-pointer whitespace-nowrap">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unggah File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, { type: 'bg' })}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Preset Gambar Background */}
                <div>
                  <span className="block text-[11px] font-medium text-slate-600 mb-1.5">
                    Pilih Cepat Motif Latar:
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {SAMPLE_BG_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          onChange('bgImageUrl', preset.url);
                          onChange('bgFit', preset.fit);
                        }}
                        className="truncate rounded-md border border-slate-200 bg-white px-2.5 py-2 text-left text-[11px] font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 cursor-pointer"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="bgOpacityRange"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Kepekatan ({Math.round(data.bgOpacity * 100)}%)
                    </label>
                    <input
                      id="bgOpacityRange"
                      type="range"
                      min={0.05}
                      max={0.6}
                      step={0.01}
                      value={data.bgOpacity}
                      onChange={(e) => onChange('bgOpacity', Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bgFitSelect"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Mode Tampilan
                    </label>
                    <select
                      id="bgFitSelect"
                      value={data.bgFit}
                      onChange={(e) => onChange('bgFit', e.target.value as ImageFitMode)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                    >
                      <option value="cover">Penuhi Halaman (Cover)</option>
                      <option value="contain">Proporsional (Contain)</option>
                      <option value="tile">Pola Ubin (Tile)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <hr className="border-slate-200" />

      {/* Koleksi Gambar / Ilustrasi Buletin */}
      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Sisipkan Gambar / Ilustrasi</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Tambahkan foto kegiatan, logo lembaga, atau ilustrasi yang dapat diganti dan diedit kapan saja.
          </p>
        </div>

        {/* Form Tambah Gambar */}
        <form
          onSubmit={handleAddIllustration}
          className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4"
        >
          <span className="block text-xs font-semibold text-slate-800">Tambah Gambar Baru</span>
          <div>
            <label htmlFor="newImgUrlInput" className="block text-xs font-medium text-slate-700 mb-1">
              URL Gambar atau Unggah Berkas
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="newImgUrlInput"
                type="url"
                value={newImgUrl}
                onChange={(e) => setNewImgUrl(e.target.value)}
                placeholder="https://contoh.com/foto.jpg"
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
              />
              <label className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 cursor-pointer whitespace-nowrap">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unggah</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, { type: 'newImage' })}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label
              htmlFor="newImgCaptionInput"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Keterangan / Caption Gambar (Opsional)
            </label>
            <input
              id="newImgCaptionInput"
              type="text"
              value={newImgCaption}
              onChange={(e) => setNewImgCaption(e.target.value)}
              placeholder="Contoh: Suasana kajian pekanan masjid"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-[11px] font-medium text-slate-600 mb-1.5">
              Pilih Cepat Ilustrasi Bawaan:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {SAMPLE_IMAGE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    const newItem: BulletinImageItem = {
                      id: `img-${Date.now()}`,
                      url: preset.url,
                      caption: preset.name,
                      widthPercent: 100,
                      alignment: 'center',
                      aspectRatio: '16:9',
                    };
                    onChange('images', [...data.images, newItem]);
                  }}
                  className="truncate rounded-md border border-slate-200 bg-white px-2 py-1.5 text-left text-[11px] font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 cursor-pointer"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!newImgUrl.trim()}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Masukkan ke Buletin</span>
          </button>
        </form>

        {/* Daftar Gambar yang Disisipkan */}
        <div className="space-y-3">
          <span className="block text-xs font-semibold text-slate-800">
            Daftar Gambar Aktif ({data.images.length})
          </span>

          {data.images.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              <ImageIcon className="mx-auto h-8 w-8 text-slate-300 mb-1" aria-hidden="true" />
              <span>Belum ada gambar yang disisipkan. Tambahkan gambar melalui form di atas.</span>
            </div>
          ) : (
            data.images.map((img, index) => (
              <div
                key={img.id}
                className="space-y-3 rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 tabular-nums">
                    Gambar #{index + 1}
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:text-emerald-900 cursor-pointer">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ganti File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleFileUpload(e, { type: 'replaceImage', id: img.id })
                        }
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <img
                    src={img.url}
                    alt={img.caption || `Ilustrasi ${index + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-16 w-20 shrink-0 rounded-md border border-slate-200 object-cover bg-slate-100"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <input
                      type="url"
                      aria-label="URL gambar"
                      value={img.url.startsWith('data:') ? '' : img.url}
                      onChange={(e) => handleUpdateImage(img.id, { url: e.target.value })}
                      placeholder={
                        img.url.startsWith('data:')
                          ? 'Gambar lokal/bawaan aktif (tempel URL untuk mengganti)'
                          : 'https://...'
                      }
                      className="w-full rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
                    />
                    <input
                      type="text"
                      aria-label="Keterangan gambar"
                      value={img.caption}
                      onChange={(e) => handleUpdateImage(img.id, { caption: e.target.value })}
                      placeholder="Keterangan gambar..."
                      className="w-full rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">Lebar</label>
                    <select
                      value={img.widthPercent}
                      onChange={(e) =>
                        handleUpdateImage(img.id, { widthPercent: Number(e.target.value) })
                      }
                      className="w-full rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-900 focus:outline-none"
                    >
                      <option value={100}>100%</option>
                      <option value={75}>75%</option>
                      <option value={50}>50%</option>
                      <option value={33}>33%</option>
                      <option value={25}>25%</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">Perataan</label>
                    <select
                      value={img.alignment}
                      onChange={(e) =>
                        handleUpdateImage(img.id, {
                          alignment: e.target.value as BulletinImageItem['alignment'],
                        })
                      }
                      className="w-full rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-900 focus:outline-none"
                    >
                      <option value="left">Kiri</option>
                      <option value="center">Tengah</option>
                      <option value="right">Kanan</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">Rasio</label>
                    <select
                      value={img.aspectRatio}
                      onChange={(e) =>
                        handleUpdateImage(img.id, {
                          aspectRatio: e.target.value as BulletinImageItem['aspectRatio'],
                        })
                      }
                      className="w-full rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-900 focus:outline-none"
                    >
                      <option value="16:9">16:9</option>
                      <option value="4:3">4:3</option>
                      <option value="1:1">1:1</option>
                      <option value="3:4">3:4</option>
                    </select>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
