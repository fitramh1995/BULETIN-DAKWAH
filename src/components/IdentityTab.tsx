import React from 'react';
import { Columns2, Columns3, FileText, RectangleHorizontal, RectangleVertical } from 'lucide-react';
import { THEME_PALETTES } from '../data/presets';
import {
  BulletinColumns,
  BulletinData,
  BulletinTheme,
  BulletinTypography,
  PaperOrientation,
  PaperSize,
} from '../types/bulletin';

interface IdentityTabProps {
  data: BulletinData;
  onChange: <K extends keyof BulletinData>(key: K, value: BulletinData[K]) => void;
}

const PAPER_OPTIONS: { id: PaperSize; label: string; desc: string }[] = [
  { id: 'a4', label: 'A4', desc: '210 × 297 mm · 1 Halaman' },
  { id: 'a5', label: 'A5 Booklet', desc: '148 × 210 mm · 2 Halaman' },
  { id: 'f4', label: 'F4 / Folio', desc: '215 × 330 mm · 1 Halaman' },
  { id: 'letter', label: 'Letter', desc: '216 × 279 mm · 1 Halaman' },
];

const ORIENTATION_OPTIONS: {
  id: PaperOrientation;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'portrait', label: 'Potret (Tegak)', desc: 'Standar buletin berdiri', icon: RectangleVertical },
  { id: 'landscape', label: 'Lanskap (Mendatar)', desc: 'Lebar horizontal / lipat', icon: RectangleHorizontal },
];

const MARGIN_PRESETS: { label: string; valueMm: number; desc: string }[] = [
  { label: 'Sempit', valueMm: 8, desc: '8 mm' },
  { label: 'Sedang', valueMm: 13, desc: '13 mm' },
  { label: 'Lebar', valueMm: 20, desc: '20 mm' },
];

const COLUMN_OPTIONS: {
  value: BulletinColumns;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 1, label: '1 Kolom', desc: 'Fokus & lega', icon: FileText },
  { value: 2, label: '2 Kolom', desc: 'Klasik buletin', icon: Columns2 },
  { value: 3, label: '3 Kolom', desc: 'Padat tabloid', icon: Columns3 },
];

const TYPOGRAPHY_OPTIONS: { id: BulletinTypography; label: string; desc: string }[] = [
  { id: 'serif', label: 'Klasik Serif', desc: 'Playfair & Source Serif · Nyaman dibaca di kertas cetak' },
  { id: 'sans', label: 'Modern Sans-Serif', desc: 'Plus Jakarta Sans · Tegas, bersih, dan kontemporer' },
];

export const IdentityTab: React.FC<IdentityTabProps> = ({ data, onChange }) => {
  const themeList = Object.values(THEME_PALETTES);

  const handleMarginNumberChange = (raw: string) => {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(30, Math.max(5, Math.round(parsed)));
    onChange('marginMm', clamped);
  };

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Identitas Penerbit &amp; Kop Buletin</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Informasi ini tampil pada bagian kepala halaman (masthead) buletin cetak.
          </p>
        </div>

        <div className="space-y-3.5">
          <div>
            <label htmlFor="bulletinName" className="block text-xs font-medium text-slate-700 mb-1.5">
              Nama Buletin
            </label>
            <input
              id="bulletinName"
              type="text"
              value={data.bulletinName}
              onChange={(e) => onChange('bulletinName', e.target.value)}
              placeholder="Contoh: Buletin Cahaya Jum'at"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label htmlFor="organizationName" className="block text-xs font-medium text-slate-700 mb-1.5">
              Nama Lembaga / Masjid / Majelis
            </label>
            <input
              id="organizationName"
              type="text"
              value={data.organizationName}
              onChange={(e) => onChange('organizationName', e.target.value)}
              placeholder="Contoh: Masjid Agung Al-Munawwarah"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
            />
          </div>

          <div>
            <label htmlFor="contactInfo" className="block text-xs font-medium text-slate-700 mb-1.5">
              Alamat / Kontak Redaksi
            </label>
            <input
              id="contactInfo"
              type="text"
              value={data.contactInfo}
              onChange={(e) => onChange('contactInfo', e.target.value)}
              placeholder="Contoh: Jl. Merdeka Timur No. 45 · 0812-3456-7890"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="editionNumber" className="block text-xs font-medium text-slate-700 mb-1.5">
                Nomor Edisi
              </label>
              <input
                id="editionNumber"
                type="text"
                value={data.editionNumber}
                onChange={(e) => onChange('editionNumber', e.target.value)}
                placeholder="Edisi 142"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="gregorianDate" className="block text-xs font-medium text-slate-700 mb-1.5">
                Tanggal Masehi
              </label>
              <input
                id="gregorianDate"
                type="text"
                value={data.gregorianDate}
                onChange={(e) => onChange('gregorianDate', e.target.value)}
                placeholder="Jum'at, 11 Desember 2026"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="hijriDate" className="block text-xs font-medium text-slate-700 mb-1.5">
                Tanggal Hijriah
              </label>
              <input
                id="hijriDate"
                type="text"
                value={data.hijriDate}
                onChange={(e) => onChange('hijriDate', e.target.value)}
                placeholder="2 Rajab 1448 H"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700 tabular-nums"
              />
            </div>
          </div>
        </div>
      </section>

      <hr className="border-slate-200" />

      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Pengaturan Kertas &amp; Tata Letak</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Atur ukuran kertas, orientasi, margin, jumlah kolom, warna, dan tipografi.
          </p>
        </div>

        {/* Ukuran Kertas (Size) */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">
            Ukuran Kertas (Size)
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {PAPER_OPTIONS.map((option) => {
              const active = data.paperSize === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChange('paperSize', option.id)}
                  className={`flex flex-col items-start rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-700 bg-emerald-50/70 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-semibold">{option.label}</span>
                  <span className="mt-0.5 text-[11px] text-slate-500 tabular-nums">{option.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Orientasi (Orientation) */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">
            Orientasi Halaman (Orientation)
          </span>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ORIENTATION_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = data.orientation === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChange('orientation', option.id)}
                  className={`flex items-center gap-2.5 rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-700 bg-emerald-50/70 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-800' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold">{option.label}</div>
                    <div className="text-[11px] text-slate-500">{option.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Batas Margin (Margin) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="marginRange" className="text-xs font-medium text-slate-700">
              Batas Margin Kertas (Margin)
            </label>
            <span className="text-xs font-semibold text-emerald-800 tabular-nums">
              {data.marginMm} mm
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {MARGIN_PRESETS.map((preset) => {
              const active = data.marginMm === preset.valueMm;
              return (
                <button
                  key={preset.valueMm}
                  type="button"
                  onClick={() => onChange('marginMm', preset.valueMm)}
                  className={`flex flex-col items-center rounded-lg border px-2 py-2 text-center transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-700 bg-emerald-50/70 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-semibold">{preset.label}</span>
                  <span className="text-[11px] text-slate-500 tabular-nums">{preset.desc}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <input
              id="marginRange"
              type="range"
              min={5}
              max={30}
              step={1}
              value={data.marginMm}
              onChange={(e) => handleMarginNumberChange(e.target.value)}
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-700"
            />
            <div className="flex items-center gap-1">
              <input
                type="number"
                aria-label="Nilai margin dalam milimeter"
                min={5}
                max={30}
                value={data.marginMm}
                onChange={(e) => handleMarginNumberChange(e.target.value)}
                className="w-14 rounded-md border border-slate-200 bg-white px-2 py-1 text-center text-xs font-medium text-slate-900 tabular-nums focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
              />
              <span className="text-xs text-slate-500">mm</span>
            </div>
          </div>
        </div>

        {/* Jumlah Kolom (Columns) */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">
            Jumlah Kolom Artikel (Columns)
          </span>
          <div className="grid grid-cols-3 gap-2">
            {COLUMN_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = data.columns === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onChange('columns', option.value)}
                  className={`flex flex-col items-start rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-700 bg-emerald-50/70 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? 'text-emerald-800' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold tabular-nums">{option.label}</span>
                  </div>
                  <span className="mt-1 text-[11px] text-slate-500">{option.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tema Warna Buletin */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">Tema Warna Buletin</span>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {themeList.map((palette) => {
              const active = data.theme === palette.id;
              return (
                <button
                  key={palette.id}
                  type="button"
                  onClick={() => onChange('theme', palette.id as BulletinTheme)}
                  className={`flex items-center gap-3 rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-700 bg-emerald-50/70 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="h-7 w-7 shrink-0 rounded-md border border-black/10"
                    style={{ backgroundColor: palette.swatchHex }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{palette.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{palette.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gaya Tipografi */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">Gaya Tipografi</span>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {TYPOGRAPHY_OPTIONS.map((option) => {
              const active = data.typography === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChange('typography', option.id)}
                  className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-700 bg-emerald-50/70 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-semibold">{option.label}</span>
                  <span className="mt-1 text-[11px] text-slate-500">{option.desc}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
