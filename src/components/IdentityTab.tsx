import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Columns2,
  Columns3,
  FileText,
  RectangleHorizontal,
  RectangleVertical,
  RotateCcw,
} from 'lucide-react';
import {
  DEFAULT_BODY_STYLE,
  DEFAULT_SUBTITLE_STYLE,
  DEFAULT_TITLE_STYLE,
  THEME_PALETTES,
} from '../data/presets';
import {
  BulletinColumns,
  BulletinData,
  BulletinTheme,
  PaperOrientation,
  PaperSize,
  SectionTypographyConfig,
} from '../types/bulletin';
import {
  BODY_COLOR_SWATCHES,
  BODY_FONT_OPTIONS,
  BODY_SIZE_OPTIONS,
  ColorSwatchOption,
  FontOption,
  getContrastRatio,
  normalizeHexColor,
  resolveBulletinTypography,
  SizeOption,
  SUBTITLE_COLOR_SWATCHES,
  SUBTITLE_FONT_OPTIONS,
  SUBTITLE_SIZE_OPTIONS,
  TITLE_COLOR_SWATCHES,
  TITLE_FONT_OPTIONS,
  TITLE_SIZE_OPTIONS,
} from '../utils/typography';

interface IdentityTabProps {
  data: BulletinData;
  onChange: <K extends keyof BulletinData>(key: K, value: BulletinData[K]) => void;
}

const PAPER_OPTIONS: { id: PaperSize; label: string; desc: string }[] = [
  { id: 'a4', label: 'A4', desc: '210 × 297 mm · 1+ Halaman' },
  { id: 'a5', label: 'A5 Booklet', desc: '148 × 210 mm · 2–8 Halaman' },
  { id: 'f4', label: 'F4 / Folio', desc: '215 × 330 mm · 1+ Halaman' },
  { id: 'letter', label: 'Letter', desc: '216 × 279 mm · 1+ Halaman' },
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

interface TypographySectionCardProps {
  idPrefix: string;
  title: string;
  subtitle: string;
  config: SectionTypographyConfig;
  defaultConfig: SectionTypographyConfig;
  resolvedColor: string;
  paperBgHex: string;
  fontOptions: FontOption[];
  sizeOptions: SizeOption[];
  colorSwatches: ColorSwatchOption[];
  onUpdate: (next: SectionTypographyConfig) => void;
}

const TypographySectionCard: React.FC<TypographySectionCardProps> = ({
  idPrefix,
  title,
  subtitle,
  config,
  defaultConfig,
  resolvedColor,
  paperBgHex,
  fontOptions,
  sizeOptions,
  colorSwatches,
  onUpdate,
}) => {
  const [hexDraft, setHexDraft] = useState<string>(config.color || resolvedColor);

  useEffect(() => {
    setHexDraft(config.color || resolvedColor);
  }, [config.color, resolvedColor]);

  const isModified =
    config.fontFamily !== defaultConfig.fontFamily ||
    config.fontSize !== defaultConfig.fontSize ||
    config.color !== defaultConfig.color;

  const contrastRatio = getContrastRatio(resolvedColor, paperBgHex);
  const lowContrast = contrastRatio !== null && contrastRatio < 4.5;

  const handleHexInputChange = (raw: string) => {
    setHexDraft(raw);
    if (!raw.trim()) {
      onUpdate({ ...config, color: '' });
      return;
    }
    const normalized = normalizeHexColor(raw);
    if (normalized) {
      onUpdate({ ...config, color: normalized });
    }
  };

  const handleHexBlur = () => {
    const normalized = normalizeHexColor(hexDraft);
    if (normalized) {
      setHexDraft(normalized);
      onUpdate({ ...config, color: normalized });
    } else {
      setHexDraft(config.color || resolvedColor);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold text-slate-900">{title}</h3>
          <p className="text-[11px] text-slate-500">{subtitle}</p>
        </div>
        {isModified && (
          <button
            type="button"
            onClick={() => onUpdate({ ...defaultConfig })}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shrink-0"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Gaya Font */}
      <div>
        <span className="block text-[11px] font-medium text-slate-700 mb-1.5">Gaya Font</span>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {fontOptions.map((option) => {
            const active = config.fontFamily === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onUpdate({ ...config, fontFamily: option.id })}
                className={`flex flex-col items-start rounded-lg border p-2 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-emerald-700 bg-emerald-50/80 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className={`${option.sampleClass} text-xs font-bold leading-tight`}>
                  {option.label}
                </span>
                <span className="mt-0.5 text-[10px] text-slate-500 leading-snug">
                  {option.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ukuran Font */}
      <div>
        <span className="block text-[11px] font-medium text-slate-700 mb-1.5">Ukuran Font</span>
        <div className="grid grid-cols-4 gap-1.5">
          {sizeOptions.map((option) => {
            const active = config.fontSize === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onUpdate({ ...config, fontSize: option.id })}
                className={`flex flex-col items-center rounded-lg border px-1.5 py-1.5 text-center transition-colors cursor-pointer ${
                  active
                    ? 'border-emerald-700 bg-emerald-50/80 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="text-[11px] font-semibold">{option.label}</span>
                <span className="text-[10px] text-slate-500 tabular-nums">{option.ptLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Warna Teks */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-700">Warna Teks</span>
          <span className="text-[11px] font-mono text-slate-500 tabular-nums">
            {config.color ? config.color : `Bawaan (${resolvedColor})`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {colorSwatches.map((swatch) => {
            const isDefaultOption = swatch.hex === '';
            const active = isDefaultOption
              ? config.color === ''
              : config.color.toUpperCase() === swatch.hex.toUpperCase();
            const previewHex = isDefaultOption ? resolvedColor : swatch.hex;

            return (
              <button
                key={swatch.label}
                type="button"
                title={`${swatch.label}${swatch.hex ? ` (${swatch.hex})` : ''}`}
                onClick={() => onUpdate({ ...config, color: swatch.hex })}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span
                  className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-black/15"
                  style={{ backgroundColor: previewHex }}
                >
                  {active && <Check className="h-2.5 w-2.5 text-white drop-shadow-xs" aria-hidden="true" />}
                </span>
                <span>{swatch.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pt-0.5">
          <label
            htmlFor={`${idPrefix}-color-picker`}
            className="text-[11px] text-slate-600 shrink-0"
          >
            Warna Bebas:
          </label>
          <input
            id={`${idPrefix}-color-picker`}
            type="color"
            value={normalizeHexColor(config.color || resolvedColor) || '#064E3B'}
            onChange={(e) => onUpdate({ ...config, color: e.target.value.toUpperCase() })}
            className="h-8 w-10 cursor-pointer rounded border border-slate-200 bg-white p-0.5 shrink-0"
          />
          <input
            type="text"
            aria-label={`Kode hex warna ${title}`}
            value={hexDraft}
            onChange={(e) => handleHexInputChange(e.target.value)}
            onBlur={handleHexBlur}
            placeholder="#064E3B"
            maxLength={7}
            className="w-24 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-mono text-slate-900 uppercase focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
          />
        </div>

        {lowContrast && (
          <div className="flex items-start gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
            <span>
              Kontras warna agak rendah di atas warna kertas ({paperBgHex}). Gunakan warna lebih
              gelap agar tetap jelas terbaca saat dicetak.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const IdentityTab: React.FC<IdentityTabProps> = ({ data, onChange }) => {
  const themeList = Object.values(THEME_PALETTES);
  const resolvedTypography = resolveBulletinTypography(data);

  const paperBgHex =
    data.bgEnabled && data.bgType === 'color' && normalizeHexColor(data.bgColor)
      ? normalizeHexColor(data.bgColor)
      : '#FFFFFF';

  const hasCustomTypography =
    resolvedTypography.title.config.fontFamily !== DEFAULT_TITLE_STYLE.fontFamily ||
    resolvedTypography.title.config.fontSize !== DEFAULT_TITLE_STYLE.fontSize ||
    resolvedTypography.title.config.color !== DEFAULT_TITLE_STYLE.color ||
    resolvedTypography.subtitle.config.fontFamily !== DEFAULT_SUBTITLE_STYLE.fontFamily ||
    resolvedTypography.subtitle.config.fontSize !== DEFAULT_SUBTITLE_STYLE.fontSize ||
    resolvedTypography.subtitle.config.color !== DEFAULT_SUBTITLE_STYLE.color ||
    resolvedTypography.body.config.fontFamily !== DEFAULT_BODY_STYLE.fontFamily ||
    resolvedTypography.body.config.fontSize !== DEFAULT_BODY_STYLE.fontSize ||
    resolvedTypography.body.config.color !== DEFAULT_BODY_STYLE.color;

  const handleMarginNumberChange = (raw: string) => {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(30, Math.max(5, Math.round(parsed)));
    onChange('marginMm', clamped);
  };

  const handleResetAllTypography = () => {
    onChange('typography', 'serif');
    onChange('titleStyle', { ...DEFAULT_TITLE_STYLE });
    onChange('subtitleStyle', { ...DEFAULT_SUBTITLE_STYLE });
    onChange('bodyStyle', { ...DEFAULT_BODY_STYLE });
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
            Atur ukuran kertas, orientasi, margin, jumlah kolom, dan tema warna buletin.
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
                  onClick={() => {
                    onChange('paperSize', option.id);
                    if (option.id !== 'a5') {
                      onChange('bookletTargetPages', null);
                    }
                  }}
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

          {data.paperSize === 'a5' && (
            <div className="mt-2.5 rounded-lg border border-emerald-200 bg-emerald-50/50 p-2.5">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-semibold text-emerald-950">
                  Target Jumlah Halaman Booklet A5
                </span>
                <span className="text-[10px] text-emerald-800">
                  Format Booklet A5
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {([null, 4, 6, 8] as const).map((target) => {
                  const active = data.bookletTargetPages === target;
                  return (
                    <button
                      key={String(target)}
                      type="button"
                      onClick={() => onChange('bookletTargetPages', target)}
                      className={`rounded-md border px-2 py-1.5 text-[11px] font-semibold tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'border-emerald-700 bg-emerald-800 text-white'
                          : 'border-emerald-200 bg-white text-slate-700 hover:bg-emerald-50'
                      }`}
                    >
                      {target === null ? 'Otomatis' : `${target} Halaman`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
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
      </section>

      <hr className="border-slate-200" />

      {/* Pengaturan Tipografi & Warna Teks untuk Judul, Subjudul, dan Isi */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Tipografi &amp; Warna Teks</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Sesuaikan gaya font, ukuran huruf, dan warna secara terpisah untuk Judul, Subjudul,
              dan Isi naskah.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAllTypography}
            disabled={!hasCustomTypography}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembalikan ke Bawaan</span>
          </button>
        </div>

        <TypographySectionCard
          idPrefix="title"
          title="1. Judul Utama Buletin"
          subtitle="Mengatur judul utama artikel di halaman pertama buletin."
          config={resolvedTypography.title.config}
          defaultConfig={DEFAULT_TITLE_STYLE}
          resolvedColor={resolvedTypography.title.color}
          paperBgHex={paperBgHex}
          fontOptions={TITLE_FONT_OPTIONS}
          sizeOptions={TITLE_SIZE_OPTIONS}
          colorSwatches={TITLE_COLOR_SWATCHES}
          onUpdate={(next) => onChange('titleStyle', next)}
        />

        <TypographySectionCard
          idPrefix="subtitle"
          title="2. Subjudul &amp; Subjudul Bagian (##)"
          subtitle="Mengatur pengantar singkat di bawah judul serta subjudul bagian bertanda ##."
          config={resolvedTypography.subtitle.config}
          defaultConfig={DEFAULT_SUBTITLE_STYLE}
          resolvedColor={resolvedTypography.subtitle.headingColor}
          paperBgHex={paperBgHex}
          fontOptions={SUBTITLE_FONT_OPTIONS}
          sizeOptions={SUBTITLE_SIZE_OPTIONS}
          colorSwatches={SUBTITLE_COLOR_SWATCHES}
          onUpdate={(next) => onChange('subtitleStyle', next)}
        />

        <TypographySectionCard
          idPrefix="body"
          title="3. Isi Artikel, Rubrik &amp; Naskah"
          subtitle="Mengatur paragraf utama artikel, terjemahan dalil, dan teks Pojok Hikmah."
          config={resolvedTypography.body.config}
          defaultConfig={DEFAULT_BODY_STYLE}
          resolvedColor={resolvedTypography.body.color}
          paperBgHex={paperBgHex}
          fontOptions={BODY_FONT_OPTIONS}
          sizeOptions={BODY_SIZE_OPTIONS}
          colorSwatches={BODY_COLOR_SWATCHES}
          onUpdate={(next) => onChange('bodyStyle', next)}
        />
      </section>
    </div>
  );
};
