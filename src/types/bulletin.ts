export type PaperSize = 'a4' | 'a5' | 'f4' | 'letter';

export type PaperOrientation = 'portrait' | 'landscape';

export type BulletinColumns = 1 | 2 | 3;

export type BulletinTheme = 'emerald' | 'navy' | 'amber-gold' | 'monochrome';

export type BulletinTypography = 'serif' | 'sans';

export type TypographyFontFamily = 'editorial-serif' | 'classic-serif' | 'clean-sans';

export type TypographySize = 'sm' | 'md' | 'lg' | 'xl';

export interface SectionTypographyConfig {
  fontFamily: TypographyFontFamily;
  fontSize: TypographySize;
  color: string; // '' = ikuti tema / bawaan, atau kode hex '#RRGGBB'
}

export type ImageFitMode = 'cover' | 'contain' | 'tile';

export type SponsorBannerSize = 'compact' | 'standard' | 'large';

export type SponsorBannerPlacement = 'last-page' | 'each-page-bottom';

export interface SponsorBannerItem {
  id: string;
  imageUrl: string;
  title: string;
  size: SponsorBannerSize;
  widthPercent: 50 | 100;
  naturalWidth?: number;
  naturalHeight?: number;
}

export interface BulletinImageItem {
  id: string;
  url: string;
  caption: string;
  widthPercent: number; // 25 hingga 100%
  alignment: 'left' | 'center' | 'right';
  aspectRatio: '16:9' | '4:3' | '1:1' | '3:4';
}

export interface BulletinData {
  // Identitas & Pengaturan Layout
  bulletinName: string;
  organizationName: string;
  contactInfo: string;
  editionNumber: string;
  gregorianDate: string;
  hijriDate: string;
  paperSize: PaperSize;
  orientation: PaperOrientation;
  marginMm: number;
  columns: BulletinColumns;
  theme: BulletinTheme;
  typography: BulletinTypography;
  titleStyle: SectionTypographyConfig;
  subtitleStyle: SectionTypographyConfig;
  bodyStyle: SectionTypographyConfig;

  // Latar Belakang (Background) & Gambar
  bgEnabled: boolean;
  bgType: 'color' | 'image';
  bgColor: string; // Hex atau rgba
  bgImageUrl: string;
  bgOpacity: number; // 0.05 hingga 0.40
  bgFit: ImageFitMode;

  // Koleksi Gambar Ilustrasi di Buletin
  images: BulletinImageItem[];

  // Space Iklan / Banner Sponsor Produk
  sponsorBanners: SponsorBannerItem[];
  sponsorPlacement: SponsorBannerPlacement;
  sponsorSectionTitle: string;

  // Isi Konten Buletin
  articleTitle: string;
  articleSubtitle: string;
  authorName: string;
  articleBody: string;

  // Dalil Utama
  arabicQuote: string;
  quoteTranslation: string;
  quoteSource: string;

  // Rubrik Pojok Hikmah
  showWisdomBox: boolean;
  wisdomTitle: string;
  wisdomContent: string;

  // Footer
  footerInfo: string;
}

export interface ThemePalette {
  id: BulletinTheme;
  name: string;
  subtitle: string;
  swatchHex: string;
  primaryText: string;
  headerBorder: string;
  accentBg: string;
  accentBorder: string;
  subtleText: string;
  dropCapColor: string;
  columnRuleColor: string;
  wisdomBg: string;
  wisdomBorder: string;
  footerBg: string;
}
