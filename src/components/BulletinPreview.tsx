import React, { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, ZoomIn, ZoomOut } from 'lucide-react';
import { THEME_PALETTES } from '../data/presets';
import { BulletinColumns, BulletinData, PaperSize, ThemePalette } from '../types/bulletin';
import {
  ArticleBlock,
  paginateBulletinBlocks,
  parseArticleBlocks,
} from '../utils/articleParser';
import {
  SponsorBannerRow,
  chunkSponsorRowsForPages,
  estimateSponsorSectionRatio,
  groupSponsorBannersIntoRows,
} from '../utils/sponsorLayout';
import { resolveBulletinTypography } from '../utils/typography';

interface BulletinPreviewProps {
  data: BulletinData;
}

// Konversi milimeter ke piksel standar CSS 96 DPI (1mm = 3.7795275591px)
const MM_TO_PX = 96 / 25.4;

const PAPER_DIMENSIONS: Record<PaperSize, { widthMm: number; heightMm: number; label: string }> = {
  a4: { widthMm: 210, heightMm: 297, label: 'A4' },
  a5: { widthMm: 148, heightMm: 210, label: 'A5 Booklet' },
  f4: { widthMm: 215, heightMm: 330, label: 'F4 / Folio' },
  letter: { widthMm: 215.9, heightMm: 279.4, label: 'Letter' },
};

const ZOOM_STEPS = [0.6, 0.75, 0.85, 1];

function getColumnsClass(columns: BulletinColumns, isCompact: boolean): string {
  if (columns === 1) return 'columns-1';
  if (columns === 3) return isCompact ? 'columns-3 gap-3' : 'columns-3 gap-4';
  return isCompact ? 'columns-2 gap-4' : 'columns-2 gap-6';
}

export const BulletinPreview: React.FC<BulletinPreviewProps> = ({ data }) => {
  const palette = THEME_PALETTES[data.theme];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const page1ContentRef = useRef<HTMLDivElement | null>(null);

  const [zoom, setZoom] = useState<number>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      return Number(Math.min(1, Math.max(0.35, (window.innerWidth - 28) / 794)).toFixed(2));
    }
    return 0.75;
  });
  const [userAdjustedZoom, setUserAdjustedZoom] = useState(false);
  const [densityStatus, setDensityStatus] = useState<{
    isOverflowing: boolean;
    fillPercentage: number;
  }>({
    isOverflowing: false,
    fillPercentage: 0,
  });

  const deferredArticleBody = useDeferredValue(data.articleBody);
  const blocks = useMemo(() => parseArticleBlocks(deferredArticleBody), [deferredArticleBody]);

  const hasDalil = Boolean(data.arabicQuote.trim() || data.quoteTranslation.trim());
  const hasWisdom = Boolean(
    data.showWisdomBox && (data.wisdomTitle.trim() || data.wisdomContent.trim())
  );

  const resolvedTypo = useMemo(() => resolveBulletinTypography(data), [data]);

  const sponsorBanners = data.sponsorBanners ?? [];
  const hasSponsorTitle = Boolean(data.sponsorSectionTitle?.trim());
  const sponsorRows = useMemo(
    () => groupSponsorBannersIntoRows(sponsorBanners),
    [sponsorBanners]
  );
  const totalSponsorRatio = useMemo(
    () => estimateSponsorSectionRatio(sponsorRows, data.paperSize, hasSponsorTitle),
    [sponsorRows, data.paperSize, hasSponsorTitle]
  );

  const inlineSponsorThreshold = data.paperSize === 'a5' ? 0.36 : 0.44;
  const shouldUseDedicatedSponsorPages =
    data.sponsorPlacement === 'last-page' &&
    sponsorRows.length > 0 &&
    totalSponsorRatio > inlineSponsorThreshold;

  const dedicatedSponsorPages = useMemo(
    () =>
      shouldUseDedicatedSponsorPages
        ? chunkSponsorRowsForPages(sponsorRows, data.paperSize, hasSponsorTitle)
        : [],
    [shouldUseDedicatedSponsorPages, sponsorRows, data.paperSize, hasSponsorTitle]
  );

  const articlePages = useMemo(
    () =>
      paginateBulletinBlocks(blocks, {
        paperSize: data.paperSize,
        orientation: data.orientation,
        marginMm: data.marginMm,
        columns: data.columns,
        hasDalil,
        hasWisdom,
        imageCount: data.images?.length ?? 0,
        bodyFontSize: resolvedTypo.body.config.fontSize,
        lastPageReservedRatio:
          data.sponsorPlacement === 'last-page' &&
          sponsorRows.length > 0 &&
          !shouldUseDedicatedSponsorPages
            ? totalSponsorRatio
            : 0,
        eachPageReservedRatio:
          data.sponsorPlacement === 'each-page-bottom' && sponsorRows.length > 0
            ? Math.min(0.4, totalSponsorRatio)
            : 0,
      }),
    [
      blocks,
      data.paperSize,
      data.orientation,
      data.marginMm,
      data.columns,
      hasDalil,
      hasWisdom,
      data.images,
      resolvedTypo.body.config.fontSize,
      data.sponsorPlacement,
      sponsorRows.length,
      shouldUseDedicatedSponsorPages,
      totalSponsorRatio,
    ]
  );

  const totalPages = articlePages.length + dedicatedSponsorPages.length;
  const isMultiPage = totalPages > 1;

  const baseDims = PAPER_DIMENSIONS[data.paperSize];
  const effectiveWidthMm = data.orientation === 'landscape' ? baseDims.heightMm : baseDims.widthMm;
  const effectiveHeightMm = data.orientation === 'landscape' ? baseDims.widthMm : baseDims.heightMm;

  const baseWidthPx = effectiveWidthMm * MM_TO_PX;
  const baseHeightPx = effectiveHeightMm * MM_TO_PX;

  // Sesuaikan zoom otomatis agar pas di panel kanan maupun layar Android tanpa terpotong
  useEffect(() => {
    if (userAdjustedZoom) return;

    const updateFitZoom = () => {
      const el = containerRef.current;
      if (!el || el.clientWidth === 0) return;
      const horizontalPad = el.clientWidth < 640 ? 24 : 48;
      const availableWidth = el.clientWidth - horizontalPad;
      if (availableWidth <= 0) return;
      const ideal = Math.min(1, Math.max(0.34, availableWidth / baseWidthPx));
      setZoom(Number(ideal.toFixed(2)));
    };

    updateFitZoom();
    const observer = new ResizeObserver(updateFitZoom);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, [baseWidthPx, userAdjustedZoom]);

  // Ukur kepadatan halaman pertama bila edisi 1 halaman; aman untuk naskah multi-halaman
  useLayoutEffect(() => {
    const measure = () => {
      if (isMultiPage) {
        setDensityStatus({ isOverflowing: false, fillPercentage: 100 });
        return;
      }

      const p1 = page1ContentRef.current;
      if (!p1) return;

      const p1Overflow = p1.scrollHeight > p1.clientHeight + 4;
      const p1Ratio = p1.clientHeight > 0 ? Math.round((p1.scrollHeight / p1.clientHeight) * 100) : 0;

      setDensityStatus({
        isOverflowing: p1Overflow,
        fillPercentage: Math.min(p1Ratio, 150),
      });
    };

    measure();
    const timer = window.setTimeout(measure, 120);
    return () => window.clearTimeout(timer);
  }, [data, blocks, zoom, isMultiPage]);

  const titleFontClass = resolvedTypo.title.cssClass;
  const subtitleFontClass = resolvedTypo.subtitle.cssClass;
  const bodyFontClass = resolvedTypo.body.cssClass;

  const handleZoomStep = (direction: 'in' | 'out') => {
    setUserAdjustedZoom(true);
    setZoom((prev) => {
      const next = direction === 'in' ? prev + 0.1 : prev - 0.1;
      return Number(Math.min(1.15, Math.max(0.35, next)).toFixed(2));
    });
  };

  const handleSelectZoom = (val: number) => {
    setUserAdjustedZoom(true);
    setZoom(val);
  };

  const handleFitScreen = () => {
    setUserAdjustedZoom(false);
    const el = containerRef.current;
    if (!el || el.clientWidth === 0) return;
    const horizontalPad = el.clientWidth < 640 ? 24 : 48;
    const ideal = Math.min(1, Math.max(0.34, (el.clientWidth - horizontalPad) / baseWidthPx));
    setZoom(Number(ideal.toFixed(2)));
  };

  const renderImagesList = () => {
    if (!data.images || data.images.length === 0) return null;

    return data.images.map((img) => {
      const widthClass =
        img.widthPercent === 25
          ? 'w-1/4'
          : img.widthPercent === 33
            ? 'w-1/3'
            : img.widthPercent === 50
              ? 'w-1/2'
              : img.widthPercent === 75
                ? 'w-3/4'
                : 'w-full';

      const alignClass =
        img.alignment === 'left'
          ? 'mr-auto text-left'
          : img.alignment === 'right'
            ? 'ml-auto text-right'
            : 'mx-auto text-center';

      const aspectClass =
        img.aspectRatio === '1:1'
          ? 'aspect-square'
          : img.aspectRatio === '3:4'
            ? 'aspect-[3/4]'
            : img.aspectRatio === '4:3'
              ? 'aspect-[4/3]'
              : 'aspect-video';

      return (
        <div key={img.id} className={`my-3 break-inside-avoid ${widthClass} ${alignClass}`}>
          <div className={`overflow-hidden rounded-md border border-slate-200 bg-slate-100 ${aspectClass}`}>
            <img
              src={img.url}
              alt={img.caption || 'Ilustrasi buletin'}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          {img.caption && (
            <p className="mt-1 text-[8pt] italic text-slate-500">{img.caption}</p>
          )}
        </div>
      );
    });
  };

  const renderArticleBlocks = (
    items: ArticleBlock[],
    withDropCap: boolean,
    compactMode: boolean
  ) => {
    if (items.length === 0) {
      return (
        <p className="italic text-slate-400">
          Belum ada isi artikel. Ketik atau tempel naskah di tab Isi Konten untuk melihat pratinjau.
        </p>
      );
    }

    let firstParagraphRendered = false;
    const isThreeCols = data.columns === 3;

    return items.map((block, index) => {
      if (block.type === 'heading') {
        const headingPt = resolvedTypo.subtitle.headingSizePt(compactMode, isThreeCols);
        return (
          <h3
            key={`h-${index}`}
            className={`${subtitleFontClass} font-bold break-after-avoid ${
              compactMode ? 'mt-2.5 mb-1' : 'mt-3.5 mb-1.5'
            }`}
            style={{
              color: resolvedTypo.subtitle.headingColor,
              fontSize: `${headingPt}pt`,
              lineHeight: 1.28,
            }}
          >
            {block.text}
          </h3>
        );
      }

      const applyDropCap = withDropCap && !firstParagraphRendered;
      firstParagraphRendered = true;
      const bodyPt = resolvedTypo.body.sizePt(compactMode, isThreeCols);

      return (
        <p
          key={`p-${index}`}
          className={`${applyDropCap ? 'bulletin-dropcap' : ''} ${
            compactMode ? 'mb-2 leading-[1.5]' : 'mb-2.5 leading-[1.56]'
          } text-justify`}
          style={{
            color: resolvedTypo.body.color,
            fontSize: `${bodyPt}pt`,
          }}
        >
          {block.text}
        </p>
      );
    });
  };

  const renderDalilBox = (compactMode: boolean) => {
    if (!hasDalil) {
      return null;
    }

    const dalilTextPt = Math.max(8, resolvedTypo.body.wisdomSizePt(compactMode) + 0.2);

    return (
      <div
        className={`break-inside-avoid rounded-md border ${
          compactMode ? 'px-3.5 py-2 my-2' : 'px-4 py-3 my-3'
        }`}
        style={{
          backgroundColor: palette.accentBg,
          borderColor: palette.accentBorder,
        }}
      >
        {data.arabicQuote.trim() && (
          <p
            dir="rtl"
            className={`font-arabic text-right font-normal ${
              compactMode ? 'text-[13pt] leading-[1.85]' : 'text-[15pt] leading-[2]'
            }`}
            style={{ color: palette.primaryText }}
          >
            {data.arabicQuote}
          </p>
        )}
        {data.quoteTranslation.trim() && (
          <p
            className={`${bodyFontClass} italic ${
              compactMode ? 'mt-1.5 leading-[1.45]' : 'mt-2 leading-[1.5]'
            }`}
            style={{
              color: resolvedTypo.body.color,
              fontSize: `${dalilTextPt}pt`,
            }}
          >
            &ldquo;{data.quoteTranslation}&rdquo;
          </p>
        )}
        {data.quoteSource.trim() && (
          <p
            className={`mt-1 font-semibold ${compactMode ? 'text-[7.8pt]' : 'text-[8.5pt]'}`}
            style={{ color: palette.subtleText }}
          >
            — {data.quoteSource}
          </p>
        )}
      </div>
    );
  };

  const renderWisdomBox = (compactMode: boolean) => {
    if (!hasWisdom) {
      return null;
    }

    const wisdomTitlePt = Math.max(
      8.8,
      resolvedTypo.subtitle.headingSizePt(compactMode, false) - 1.2
    );
    const wisdomBodyPt = resolvedTypo.body.wisdomSizePt(compactMode);

    return (
      <div
        className={`break-inside-avoid rounded-md border ${
          compactMode ? 'px-3 py-2 mt-2' : 'px-4 py-2.5 mt-3'
        }`}
        style={{
          backgroundColor: palette.wisdomBg,
          borderColor: palette.wisdomBorder,
        }}
      >
        {data.wisdomTitle.trim() && (
          <h4
            className={`${subtitleFontClass} font-bold`}
            style={{
              color: resolvedTypo.subtitle.headingColor,
              fontSize: `${wisdomTitlePt}pt`,
              lineHeight: 1.3,
            }}
          >
            {data.wisdomTitle}
          </h4>
        )}
        {data.wisdomContent.trim() && (
          <p
            className={`${bodyFontClass} mt-1 ${
              compactMode ? 'leading-[1.45]' : 'leading-[1.5]'
            }`}
            style={{
              color: resolvedTypo.body.color,
              fontSize: `${wisdomBodyPt}pt`,
            }}
          >
            {data.wisdomContent}
          </p>
        )}
      </div>
    );
  };

  const renderMasthead = (compactMode: boolean) => (
    <header className={compactMode ? 'mb-2.5' : 'mb-4'}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 text-[8pt] font-medium tracking-wide text-slate-600 tabular-nums">
        <span className="uppercase font-semibold" style={{ color: palette.subtleText }}>
          {data.organizationName || 'Nama Lembaga / Masjid'}
        </span>
        <div className="flex items-center gap-1.5">
          <span>{data.editionNumber || 'Edisi'}</span>
          <span aria-hidden="true">·</span>
          <span>{data.gregorianDate}</span>
          {data.hijriDate && (
            <>
              <span aria-hidden="true">/</span>
              <span>{data.hijriDate}</span>
            </>
          )}
        </div>
      </div>

      <div
        className={
          compactMode
            ? 'border-t-[2.5px] border-b py-1.5 text-center'
            : 'border-t-[3px] border-b py-2.5 text-center'
        }
        style={{ borderColor: palette.headerBorder }}
      >
        <h1
          className={`${titleFontClass} font-bold tracking-tight ${
            compactMode ? 'text-[17pt] leading-tight' : 'text-[22pt] leading-tight'
          }`}
          style={{ color: palette.primaryText }}
        >
          {data.bulletinName || 'Nama Buletin Dakwah'}
        </h1>
        {data.contactInfo && (
          <p className="mt-1 text-[7.6pt] text-slate-500">{data.contactInfo}</p>
        )}
      </div>
    </header>
  );

  const renderArticleHeadline = (compactMode: boolean) => (
    <div className={compactMode ? 'mb-2' : 'mb-3'}>
      <h2
        className={`${titleFontClass} font-bold text-balance leading-[1.18]`}
        style={{
          color: resolvedTypo.title.color,
          fontSize: `${resolvedTypo.title.sizePt(compactMode)}pt`,
        }}
      >
        {data.articleTitle || 'Judul Artikel Utama Buletin'}
      </h2>
      {data.articleSubtitle && (
        <p
          className={`${subtitleFontClass} mt-1 italic ${
            compactMode ? 'leading-[1.4]' : 'leading-[1.45]'
          }`}
          style={{
            color: resolvedTypo.subtitle.introColor,
            fontSize: `${resolvedTypo.subtitle.introSizePt(compactMode)}pt`,
          }}
        >
          {data.articleSubtitle}
        </p>
      )}
      {data.authorName && (
        <div className="mt-1.5 flex items-center gap-2 text-[8.2pt] font-medium text-slate-500">
          <span>Oleh: {data.authorName}</span>
        </div>
      )}
      <div
        className="mt-2 h-px w-full opacity-35"
        style={{ backgroundColor: palette.headerBorder }}
      />
      {renderDalilBox(compactMode)}
    </div>
  );

  const getSponsorBannerHeightClass = (
    size: 'compact' | 'standard' | 'large',
    compactPaper: boolean,
    dedicatedFullPage: boolean
  ): string => {
    if (dedicatedFullPage) {
      if (size === 'compact') return compactPaper ? 'h-[24mm]' : 'h-[32mm]';
      if (size === 'large') return compactPaper ? 'h-[42mm]' : 'h-[58mm]';
      return compactPaper ? 'h-[32mm]' : 'h-[44mm]';
    }
    if (size === 'compact') return compactPaper ? 'h-[15mm]' : 'h-[20mm]';
    if (size === 'large') return compactPaper ? 'h-[28mm]' : 'h-[38mm]';
    return compactPaper ? 'h-[21mm]' : 'h-[29mm]';
  };

  const renderSponsorRows = (
    rows: SponsorBannerRow[],
    compactPaper: boolean,
    showSectionTitle: boolean,
    dedicatedFullPage: boolean
  ) => {
    if (rows.length === 0) return null;

    return (
      <div
        className={`break-inside-avoid rounded-md border ${
          compactPaper ? 'px-2.5 py-2 mt-2' : 'px-3 py-2.5 mt-2.5'
        }`}
        style={{
          borderColor: palette.accentBorder,
          backgroundColor: '#FFFFFF',
        }}
      >
        {showSectionTitle && data.sponsorSectionTitle?.trim() && (
          <div className="mb-2 flex items-center justify-between gap-2 border-b pb-1" style={{ borderColor: palette.columnRuleColor }}>
            <span
              className="text-[7.5pt] font-bold uppercase tracking-wider"
              style={{ color: palette.subtleText }}
            >
              {data.sponsorSectionTitle.trim()}
            </span>
          </div>
        )}

        <div className={compactPaper ? 'space-y-1.5' : 'space-y-2'}>
          {rows.map((row, rowIdx) => {
            const isTwoCol = row.items.length === 2;
            return (
              <div
                key={`sponsor-row-${rowIdx}`}
                className={
                  isTwoCol
                    ? `grid grid-cols-2 ${compactPaper ? 'gap-2' : 'gap-2.5'}`
                    : 'flex justify-center'
                }
              >
                {row.items.map((banner) => {
                  const singleHalfWidth = !isTwoCol && banner.widthPercent === 50;
                  const heightClass = getSponsorBannerHeightClass(
                    banner.size,
                    compactPaper,
                    dedicatedFullPage
                  );
                  return (
                    <div
                      key={banner.id}
                      className={`${
                        singleHalfWidth ? 'w-1/2' : 'w-full'
                      } overflow-hidden rounded border border-slate-200 bg-slate-50/60`}
                    >
                      <div className={`flex w-full items-center justify-center bg-white p-1 ${heightClass}`}>
                        <img
                          src={banner.imageUrl}
                          alt={banner.title || 'Banner Sponsor Produk'}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      {banner.title.trim() && (
                        <p
                          className="truncate border-t border-slate-100 bg-slate-50 px-2 py-0.5 text-center font-medium text-slate-700"
                          style={{ fontSize: compactPaper ? '6.8pt' : '7.4pt' }}
                        >
                          {banner.title.trim()}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderFooter = (paletteObj: ThemePalette, pageLabel?: string) => (
    <footer className="pt-2 border-t-2" style={{ borderColor: paletteObj.headerBorder }}>
      <div
        className="rounded px-3 py-1.5 text-[7.9pt] leading-[1.42] text-slate-700"
        style={{ backgroundColor: paletteObj.footerBg }}
      >
        <p>{data.footerInfo}</p>
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[7.3pt] text-slate-500 tabular-nums">
        <span>{data.organizationName}</span>
        <span>{pageLabel ? `${data.bulletinName} · ${pageLabel}` : data.bulletinName}</span>
      </div>
    </footer>
  );

  const renderPageBackgroundStyle = () => {
    if (!data.bgEnabled) {
      return { backgroundColor: '#ffffff' };
    }

    if (data.bgType === 'color') {
      return { backgroundColor: data.bgColor || '#ffffff' };
    }

    if (data.bgType === 'image' && data.bgImageUrl) {
      const repeatStyle = data.bgFit === 'tile' ? 'repeat' : 'no-repeat';
      const sizeStyle =
        data.bgFit === 'contain' ? 'contain' : data.bgFit === 'cover' ? 'cover' : 'auto';
      return {
        backgroundColor: '#ffffff',
        backgroundImage: `url("${data.bgImageUrl}")`,
        backgroundRepeat: repeatStyle,
        backgroundSize: sizeStyle,
        backgroundPosition: 'center',
      };
    }

    return { backgroundColor: '#ffffff' };
  };

  const isCompactPaper = data.paperSize === 'a5' || data.orientation === 'landscape';
  const orientationLabel = data.orientation === 'landscape' ? 'Lanskap' : 'Potret';

  const renderPageSheet = (
    pageNumber: number,
    contentRef: React.RefObject<HTMLDivElement | null> | undefined,
    children: React.ReactNode
  ) => (
    <div
      key={`sheet-${pageNumber}`}
      className="bulletin-sheet-frame mx-auto shrink-0"
      style={{
        width: `${baseWidthPx * zoom}px`,
        height: `${baseHeightPx * zoom}px`,
      }}
    >
      <article
        className={`bulletin-sheet ${
          isMultiPage ? 'bulletin-sheet-break' : ''
        } relative text-slate-900 shadow-lg ring-1 ring-slate-900/5 overflow-hidden`}
        style={{
          width: `${effectiveWidthMm}mm`,
          height: `${effectiveHeightMm}mm`,
          transform: `scale(${zoom})`,
          transformOrigin: 'top left',
          ...renderPageBackgroundStyle(),
        }}
      >
        {data.bgEnabled && data.bgType === 'image' && data.bgImageUrl && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundColor: '#ffffff',
              opacity: 1 - data.bgOpacity,
            }}
          />
        )}

        <div className="relative z-10 h-full w-full" style={{ padding: `${data.marginMm}mm` }}>
          <div
            ref={contentRef}
            className="bulletin-margin-guide flex h-full w-full flex-col overflow-hidden border border-dashed border-slate-200/75 p-[1.5mm]"
          >
            {children}
          </div>
        </div>
      </article>
      {isMultiPage && (
        <p className="no-print mt-1.5 text-center text-[11px] font-medium text-slate-500 tabular-nums">
          Halaman {pageNumber} dari {totalPages} ({baseDims.label} {orientationLabel})
        </p>
      )}
    </div>
  );

  return (
    <section
      ref={containerRef}
      className="bulletin-preview-section flex flex-1 min-w-0 flex-col bg-[#E8EAEF] lg:h-[calc(100dvh-61px)] lg:w-[55%]"
    >
      {/* Pengaturan Dinamis Ukuran & Orientasi Kertas @page Saat Cetak serta Warna Drop Cap */}
      <style>{`
        .bulletin-dropcap::first-letter {
          color: ${resolvedTypo.title.color || palette.dropCapColor};
        }
        @media print {
          @page {
            size: ${effectiveWidthMm}mm ${effectiveHeightMm}mm;
            margin: 0;
          }
        }
      `}</style>

      {/* Toolbar Preview & Indikator Kepadatan */}
      <div className="no-print border-b border-slate-200/80 bg-white/90 px-3 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs text-slate-600 tabular-nums">
            <span className="font-semibold text-slate-800">Pratinjau</span>
            <span aria-hidden="true">·</span>
            <span>
              {baseDims.label} {orientationLabel} ({Math.round(effectiveWidthMm)} ×{' '}
              {Math.round(effectiveHeightMm)} mm)
            </span>
            <span aria-hidden="true">·</span>
            <span>{data.columns} Kolom</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-slate-800">
              {totalPages} Hal
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleZoomStep('out')}
              aria-label="Perkecil pratinjau"
              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <div className="hidden sm:flex items-center rounded-md border border-slate-200 bg-slate-50 p-0.5">
              {ZOOM_STEPS.map((step) => {
                const isClose = Math.abs(zoom - step) < 0.03;
                return (
                  <button
                    key={step}
                    type="button"
                    onClick={() => handleSelectZoom(step)}
                    className={`rounded px-2 py-1 text-[11px] font-medium tabular-nums transition-colors cursor-pointer ${
                      isClose
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {Math.round(step * 100)}%
                  </button>
                );
              })}
            </div>

            <span className="sm:hidden text-xs font-medium text-slate-700 tabular-nums px-1">
              {Math.round(zoom * 100)}%
            </span>

            <button
              type="button"
              onClick={() => handleZoomStep('in')}
              aria-label="Perbesar pratinjau"
              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {userAdjustedZoom && (
              <button
                type="button"
                onClick={handleFitScreen}
                className="min-h-[34px] rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800 active:bg-emerald-100 cursor-pointer"
              >
                Pas Layar
              </button>
            )}
          </div>
        </div>

        {/* Indikator Kepadatan Teks / Info Multi-Halaman */}
        <div className="mt-2.5">
          {isMultiPage ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>
                  Tata letak multi-halaman otomatis · {totalPages} halaman siap dicetak tanpa terpotong
                </span>
              </div>
              <span className="tabular-nums text-[11px] text-slate-500">
                {baseDims.label} {orientationLabel}
              </span>
            </div>
          ) : densityStatus.isOverflowing ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">Teks padat di batas halaman</strong>. Ringkas
                  beberapa kalimat atau sesuaikan ukuran huruf dan margin agar muat lega dalam 1 lembar.
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>
                  Kepadatan teks proporsional · Muat sempurna dalam 1 halaman cetak
                </span>
              </div>
              <span className="tabular-nums text-[11px] text-slate-500">
                Terisi ~{densityStatus.fillPercentage}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Kanvas Kertas Print-Ready (Mendukung 1 Halaman hingga Banyak Halaman) */}
      <div
        id="bulletin-print-viewport"
        className="overflow-x-auto touch-pan-x touch-pan-y px-3 py-4 sm:px-8 sm:py-8 lg:flex-1 lg:overflow-auto"
      >
        <div id="bulletin-zoom-wrapper" className="flex flex-col items-center gap-6 sm:gap-8">
          {articlePages.map((pageBlocks, pageIndex) => {
            const pageNumber = pageIndex + 1;
            const isFirstPage = pageIndex === 0;
            const isLastArticlePage = pageIndex === articlePages.length - 1;
            const isAbsoluteLastPage = pageIndex === totalPages - 1;
            const effectiveColumns =
              isFirstPage && data.paperSize === 'a5' && data.columns === 3 ? 2 : data.columns;

            const showInlineLastPageSponsors =
              data.sponsorPlacement === 'last-page' &&
              isLastArticlePage &&
              !shouldUseDedicatedSponsorPages &&
              sponsorRows.length > 0;

            const showEachPageBottomSponsors =
              data.sponsorPlacement === 'each-page-bottom' && sponsorRows.length > 0;

            return renderPageSheet(
              pageNumber,
              isFirstPage ? page1ContentRef : undefined,
              <div className={`flex min-h-full flex-col ${bodyFontClass} text-slate-800`}>
                {isFirstPage ? (
                  <>
                    {renderMasthead(isCompactPaper)}
                    {renderArticleHeadline(isCompactPaper)}
                    {renderImagesList()}
                  </>
                ) : (
                  <div
                    className="mb-3 flex items-center justify-between border-b pb-1.5 text-[7.8pt] font-medium text-slate-500 tabular-nums"
                    style={{ borderColor: palette.headerBorder }}
                  >
                    <span className="font-semibold" style={{ color: palette.primaryText }}>
                      {data.bulletinName}
                    </span>
                    <span>
                      {data.editionNumber} · {data.gregorianDate}
                    </span>
                  </div>
                )}

                <div
                  className={getColumnsClass(effectiveColumns, isCompactPaper)}
                  style={
                    effectiveColumns > 1
                      ? { columnRule: `1px solid ${palette.columnRuleColor}` }
                      : undefined
                  }
                >
                  {renderArticleBlocks(pageBlocks, isFirstPage, isCompactPaper)}
                </div>

                {isLastArticlePage && renderWisdomBox(isCompactPaper)}

                <div className="mt-auto pt-2 shrink-0">
                  {showInlineLastPageSponsors &&
                    renderSponsorRows(sponsorRows, isCompactPaper, true, false)}
                  {showEachPageBottomSponsors &&
                    renderSponsorRows(sponsorRows, isCompactPaper, isFirstPage, false)}

                  {isAbsoluteLastPage ? (
                    renderFooter(
                      palette,
                      isMultiPage ? `Halaman ${pageNumber} / ${totalPages}` : undefined
                    )
                  ) : (
                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[7.5pt] italic text-slate-500">
                      <span>
                        {isLastArticlePage && dedicatedSponsorPages.length > 0
                          ? 'Bersambung ke Halaman Sponsor & Produk'
                          : 'Bersambung ke halaman berikutnya'}
                      </span>
                      <span className="not-italic font-medium tabular-nums">
                        Halaman {pageNumber} / {totalPages}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {dedicatedSponsorPages.map((sponsorPageRows, sIdx) => {
            const pageNumber = articlePages.length + sIdx + 1;
            const isAbsoluteLastPage = pageIndexIsLast(pageNumber, totalPages);

            return renderPageSheet(
              pageNumber,
              undefined,
              <div className={`flex min-h-full flex-col ${bodyFontClass} text-slate-800`}>
                <div
                  className="mb-3 flex items-center justify-between border-b pb-1.5 text-[7.8pt] font-medium text-slate-500 tabular-nums"
                  style={{ borderColor: palette.headerBorder }}
                >
                  <span className="font-semibold" style={{ color: palette.primaryText }}>
                    {data.bulletinName}
                  </span>
                  <span>
                    {data.editionNumber} · {data.gregorianDate}
                  </span>
                </div>

                <div className="flex-1">
                  {renderSponsorRows(sponsorPageRows, isCompactPaper, sIdx === 0, true)}
                </div>

                <div className="mt-auto pt-2 shrink-0">
                  {isAbsoluteLastPage ? (
                    renderFooter(palette, `Halaman ${pageNumber} / ${totalPages}`)
                  ) : (
                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[7.5pt] italic text-slate-500">
                      <span>Bersambung ke halaman sponsor berikutnya</span>
                      <span className="not-italic font-medium tabular-nums">
                        Halaman {pageNumber} / {totalPages}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

function pageIndexIsLast(pageNumber: number, totalPages: number): boolean {
  return pageNumber === totalPages;
}
