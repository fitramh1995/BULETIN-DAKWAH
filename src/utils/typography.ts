import { THEME_PALETTES } from '../data/presets';
import {
  BulletinData,
  SectionTypographyConfig,
  TypographyFontFamily,
  TypographySize,
} from '../types/bulletin';

export interface FontOption {
  id: TypographyFontFamily;
  label: string;
  sampleClass: string;
  desc: string;
}

export interface SizeOption {
  id: TypographySize;
  label: string;
  ptLabel: string;
}

export interface ColorSwatchOption {
  label: string;
  hex: string; // '' berarti mengikuti tema/bawaan
}

export const TITLE_FONT_OPTIONS: FontOption[] = [
  {
    id: 'editorial-serif',
    label: 'Editorial Serif',
    sampleClass: 'font-print-display',
    desc: 'Playfair Display · Tegas & klasik',
  },
  {
    id: 'classic-serif',
    label: 'Serif Klasik',
    sampleClass: 'font-print-serif',
    desc: 'Source Serif · Berwibawa & rapi',
  },
  {
    id: 'clean-sans',
    label: 'Sans-Serif Tegas',
    sampleClass: 'font-print-sans',
    desc: 'Plus Jakarta · Modern & lugas',
  },
];

export const SUBTITLE_FONT_OPTIONS: FontOption[] = [
  {
    id: 'classic-serif',
    label: 'Serif Klasik',
    sampleClass: 'font-print-serif',
    desc: 'Source Serif · Selaras naskah',
  },
  {
    id: 'editorial-serif',
    label: 'Editorial Serif',
    sampleClass: 'font-print-display',
    desc: 'Playfair Display · Menonjol',
  },
  {
    id: 'clean-sans',
    label: 'Sans-Serif Tegas',
    sampleClass: 'font-print-sans',
    desc: 'Plus Jakarta · Bersih & kontras',
  },
];

export const BODY_FONT_OPTIONS: FontOption[] = [
  {
    id: 'classic-serif',
    label: 'Serif Klasik',
    sampleClass: 'font-print-serif',
    desc: 'Source Serif · Nyaman dibaca panjang',
  },
  {
    id: 'clean-sans',
    label: 'Sans-Serif Bersih',
    sampleClass: 'font-print-sans',
    desc: 'Plus Jakarta · Ringan & modern',
  },
  {
    id: 'editorial-serif',
    label: 'Editorial Serif',
    sampleClass: 'font-print-display',
    desc: 'Playfair · Nuansa majalah klasik',
  },
];

export const TITLE_SIZE_OPTIONS: SizeOption[] = [
  { id: 'sm', label: 'Kecil', ptLabel: '15 pt' },
  { id: 'md', label: 'Sedang', ptLabel: '17.5 pt' },
  { id: 'lg', label: 'Besar', ptLabel: '20 pt' },
  { id: 'xl', label: 'Ekstra', ptLabel: '23 pt' },
];

export const SUBTITLE_SIZE_OPTIONS: SizeOption[] = [
  { id: 'sm', label: 'Kecil', ptLabel: '9 / 10 pt' },
  { id: 'md', label: 'Sedang', ptLabel: '9.8 / 11.5 pt' },
  { id: 'lg', label: 'Besar', ptLabel: '11 / 13 pt' },
  { id: 'xl', label: 'Ekstra', ptLabel: '12.2 / 14.5 pt' },
];

export const BODY_SIZE_OPTIONS: SizeOption[] = [
  { id: 'sm', label: 'Padat', ptLabel: '9 pt' },
  { id: 'md', label: 'Standar', ptLabel: '10 pt' },
  { id: 'lg', label: 'Besar', ptLabel: '11 pt' },
  { id: 'xl', label: 'Ekstra', ptLabel: '12 pt' },
];

export const TITLE_COLOR_SWATCHES: ColorSwatchOption[] = [
  { label: 'Ikuti Tema', hex: '' },
  { label: 'Zamrud Tua', hex: '#064E3B' },
  { label: 'Biru Dongker', hex: '#1E3A8A' },
  { label: 'Cokelat Klasik', hex: '#78350F' },
  { label: 'Merah Marun', hex: '#7F1D1D' },
  { label: 'Hitam Tinta', hex: '#0F172A' },
];

export const SUBTITLE_COLOR_SWATCHES: ColorSwatchOption[] = [
  { label: 'Ikuti Tema', hex: '' },
  { label: 'Hijau Editorial', hex: '#047857' },
  { label: 'Biru Aksen', hex: '#1D4ED8' },
  { label: 'Emas Gelap', hex: '#92400E' },
  { label: 'Abu Arang', hex: '#475569' },
  { label: 'Hitam Pekat', hex: '#0F172A' },
];

export const BODY_COLOR_SWATCHES: ColorSwatchOption[] = [
  { label: 'Bawaan', hex: '' },
  { label: 'Hitam Pekat', hex: '#0F172A' },
  { label: 'Arang Gelap', hex: '#1E293B' },
  { label: 'Abu Tinta', hex: '#334155' },
  { label: 'Sepia Gelap', hex: '#292524' },
  { label: 'Hijau Gelap', hex: '#064E3B' },
];

export function getFontCssClass(family: TypographyFontFamily): string {
  switch (family) {
    case 'editorial-serif':
      return 'font-print-display';
    case 'clean-sans':
      return 'font-print-sans';
    case 'classic-serif':
    default:
      return 'font-print-serif';
  }
}

export function getDocxFontName(family: TypographyFontFamily): string {
  switch (family) {
    case 'clean-sans':
      return 'Calibri';
    case 'editorial-serif':
    case 'classic-serif':
    default:
      return 'Georgia';
  }
}

const TITLE_PT_MAP: Record<TypographySize, { normal: number; compact: number }> = {
  sm: { normal: 15, compact: 12.5 },
  md: { normal: 17.5, compact: 13.5 },
  lg: { normal: 20, compact: 15.5 },
  xl: { normal: 23, compact: 17.5 },
};

const SUBTITLE_INTRO_PT_MAP: Record<TypographySize, { normal: number; compact: number }> = {
  sm: { normal: 8.8, compact: 8.0 },
  md: { normal: 9.8, compact: 8.8 },
  lg: { normal: 11.0, compact: 9.8 },
  xl: { normal: 12.2, compact: 10.8 },
};

const SUBTITLE_HEADING_PT_MAP: Record<TypographySize, { normal: number; compact: number }> = {
  sm: { normal: 10.2, compact: 9.2 },
  md: { normal: 11.5, compact: 10.0 },
  lg: { normal: 13.0, compact: 11.2 },
  xl: { normal: 14.5, compact: 12.4 },
};

const BODY_PT_MAP: Record<
  TypographySize,
  { normal: number; compact: number; threeCols: number; wisdom: number; wisdomCompact: number }
> = {
  sm: { normal: 9.0, compact: 8.4, threeCols: 8.5, wisdom: 8.3, wisdomCompact: 7.8 },
  md: { normal: 10.0, compact: 9.2, threeCols: 9.3, wisdom: 9.1, wisdomCompact: 8.4 },
  lg: { normal: 11.0, compact: 10.0, threeCols: 10.1, wisdom: 9.8, wisdomCompact: 9.0 },
  xl: { normal: 12.0, compact: 10.8, threeCols: 11.0, wisdom: 10.6, wisdomCompact: 9.6 },
};

export function normalizeHexColor(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  if (/^#[0-9A-Fa-f]{6}$/.test(withHash)) {
    return withHash.toUpperCase();
  }
  return '';
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return null;
  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16),
  };
}

function relativeLuminance(hex: string): number | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

/**
 * Mengukur rasio kontras WCAG antara warna teks dan warna kertas untuk memberi saran bila terlalu pudar.
 */
export function getContrastRatio(textHex: string, backgroundHex: string): number | null {
  const l1 = relativeLuminance(textHex);
  const l2 = relativeLuminance(backgroundHex);
  if (l1 === null || l2 === null) return null;
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ResolvedBulletinTypography {
  title: {
    config: SectionTypographyConfig;
    cssClass: string;
    docxFont: string;
    color: string;
    sizePt: (compact: boolean) => number;
  };
  subtitle: {
    config: SectionTypographyConfig;
    cssClass: string;
    docxFont: string;
    introColor: string;
    headingColor: string;
    introSizePt: (compact: boolean) => number;
    headingSizePt: (compact: boolean, threeCols: boolean) => number;
  };
  body: {
    config: SectionTypographyConfig;
    cssClass: string;
    docxFont: string;
    color: string;
    sizePt: (compact: boolean, threeCols: boolean) => number;
    wisdomSizePt: (compact: boolean) => number;
  };
}

export function resolveBulletinTypography(data: BulletinData): ResolvedBulletinTypography {
  const palette = THEME_PALETTES[data.theme];
  const fallbackSans = data.typography === 'sans';

  const titleConfig: SectionTypographyConfig = {
    fontFamily: data.titleStyle?.fontFamily ?? (fallbackSans ? 'clean-sans' : 'editorial-serif'),
    fontSize: data.titleStyle?.fontSize ?? 'md',
    color: data.titleStyle?.color ?? '',
  };

  const subtitleConfig: SectionTypographyConfig = {
    fontFamily: data.subtitleStyle?.fontFamily ?? (fallbackSans ? 'clean-sans' : 'classic-serif'),
    fontSize: data.subtitleStyle?.fontSize ?? 'md',
    color: data.subtitleStyle?.color ?? '',
  };

  const bodyConfig: SectionTypographyConfig = {
    fontFamily: data.bodyStyle?.fontFamily ?? (fallbackSans ? 'clean-sans' : 'classic-serif'),
    fontSize: data.bodyStyle?.fontSize ?? 'md',
    color: data.bodyStyle?.color ?? '',
  };

  const customTitleColor = normalizeHexColor(titleConfig.color);
  const customSubtitleColor = normalizeHexColor(subtitleConfig.color);
  const customBodyColor = normalizeHexColor(bodyConfig.color);

  return {
    title: {
      config: titleConfig,
      cssClass: getFontCssClass(titleConfig.fontFamily),
      docxFont: getDocxFontName(titleConfig.fontFamily),
      color: customTitleColor || palette.primaryText,
      sizePt: (compact) =>
        compact ? TITLE_PT_MAP[titleConfig.fontSize].compact : TITLE_PT_MAP[titleConfig.fontSize].normal,
    },
    subtitle: {
      config: subtitleConfig,
      cssClass: getFontCssClass(subtitleConfig.fontFamily),
      docxFont: getDocxFontName(subtitleConfig.fontFamily),
      introColor: customSubtitleColor || '#475569',
      headingColor: customSubtitleColor || palette.primaryText,
      introSizePt: (compact) =>
        compact
          ? SUBTITLE_INTRO_PT_MAP[subtitleConfig.fontSize].compact
          : SUBTITLE_INTRO_PT_MAP[subtitleConfig.fontSize].normal,
      headingSizePt: (compact, threeCols) => {
        const base = SUBTITLE_HEADING_PT_MAP[subtitleConfig.fontSize];
        if (compact) return base.compact;
        return threeCols ? Math.max(9.5, base.normal - 1) : base.normal;
      },
    },
    body: {
      config: bodyConfig,
      cssClass: getFontCssClass(bodyConfig.fontFamily),
      docxFont: getDocxFontName(bodyConfig.fontFamily),
      color: customBodyColor || '#1E293B',
      sizePt: (compact, threeCols) => {
        const map = BODY_PT_MAP[bodyConfig.fontSize];
        if (compact) return map.compact;
        if (threeCols) return map.threeCols;
        return map.normal;
      },
      wisdomSizePt: (compact) => {
        const map = BODY_PT_MAP[bodyConfig.fontSize];
        return compact ? map.wisdomCompact : map.wisdom;
      },
    },
  };
}
