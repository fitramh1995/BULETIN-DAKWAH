import { PaperSize, SponsorBannerItem, SponsorBannerSize } from '../types/bulletin';

export interface SponsorBannerRow {
  items: SponsorBannerItem[];
  rowSize: SponsorBannerSize;
}

const SIZE_RANK: Record<SponsorBannerSize, number> = {
  compact: 1,
  standard: 2,
  large: 3,
};

function maxBannerSize(a: SponsorBannerSize, b: SponsorBannerSize): SponsorBannerSize {
  return SIZE_RANK[a] >= SIZE_RANK[b] ? a : b;
}

/**
 * Mengelompokkan daftar banner sponsor ke baris tata letak:
 * - Banner lebar 50% yang berurutan dipasangkan 2 kolom sejajar.
 * - Banner lebar 100% menempati satu baris penuh.
 */
export function groupSponsorBannersIntoRows(banners: SponsorBannerItem[]): SponsorBannerRow[] {
  const rows: SponsorBannerRow[] = [];
  let pendingHalf: SponsorBannerItem | null = null;

  for (const banner of banners) {
    if (banner.widthPercent === 100) {
      if (pendingHalf) {
        rows.push({ items: [pendingHalf], rowSize: pendingHalf.size });
        pendingHalf = null;
      }
      rows.push({ items: [banner], rowSize: banner.size });
    } else {
      if (pendingHalf) {
        rows.push({
          items: [pendingHalf, banner],
          rowSize: maxBannerSize(pendingHalf.size, banner.size),
        });
        pendingHalf = null;
      } else {
        pendingHalf = banner;
      }
    }
  }

  if (pendingHalf) {
    rows.push({ items: [pendingHalf], rowSize: pendingHalf.size });
  }

  return rows;
}

export function getSponsorRowHeightRatio(row: SponsorBannerRow, paperSize: PaperSize): number {
  const isA5 = paperSize === 'a5';
  const baseRatio =
    row.rowSize === 'compact'
      ? isA5
        ? 0.13
        : 0.105
      : row.rowSize === 'large'
        ? isA5
          ? 0.225
          : 0.185
        : isA5
          ? 0.17
          : 0.14;

  const hasCaption = row.items.some((item) => item.title.trim().length > 0);
  return baseRatio + (hasCaption ? (isA5 ? 0.022 : 0.016) : 0);
}

export function estimateSponsorSectionRatio(
  rows: SponsorBannerRow[],
  paperSize: PaperSize,
  hasSectionTitle: boolean
): number {
  if (rows.length === 0) return 0;
  const headerOverhead = hasSectionTitle
    ? paperSize === 'a5'
      ? 0.055
      : 0.042
    : paperSize === 'a5'
      ? 0.028
      : 0.022;

  const rowsTotal = rows.reduce((sum, row) => sum + getSponsorRowHeightRatio(row, paperSize), 0);
  return headerOverhead + rowsTotal;
}

export function chunkSponsorRowsForPages(
  rows: SponsorBannerRow[],
  paperSize: PaperSize,
  hasSectionTitle: boolean
): SponsorBannerRow[][] {
  if (rows.length === 0) return [];

  const maxPageRatio = 0.78;
  const pages: SponsorBannerRow[][] = [];
  let currentRows: SponsorBannerRow[] = [];
  let currentRatio = hasSectionTitle
    ? paperSize === 'a5'
      ? 0.06
      : 0.045
    : paperSize === 'a5'
      ? 0.03
      : 0.024;

  for (const row of rows) {
    const rowRatio = getSponsorRowHeightRatio(row, paperSize);
    if (currentRows.length > 0 && currentRatio + rowRatio > maxPageRatio) {
      pages.push(currentRows);
      currentRows = [row];
      currentRatio = (paperSize === 'a5' ? 0.03 : 0.024) + rowRatio;
    } else {
      currentRows.push(row);
      currentRatio += rowRatio;
    }
  }

  if (currentRows.length > 0) {
    pages.push(currentRows);
  }

  return pages;
}
