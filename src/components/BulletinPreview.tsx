import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import { THEME_PALETTES } from '../data/presets';
import { BulletinColumns, BulletinData, PaperSize, ThemePalette } from '../types/bulletin';
import {
  ArticleBlock,
  parseArticleBlocks,
  splitBlocksForA5Booklet,
} from '../utils/articleParser';

interface BulletinPreviewProps {
  data: BulletinData;
  onOverflowChange: (overflow: boolean) => void;
  onOpenAssistant: () => void;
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

export const BulletinPreview: React.FC<BulletinPreviewProps> = ({
  data,
  onOverflowChange,
  onOpenAssistant,
}) => {
  const palette = THEME_PALETTES[data.theme];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const page1ContentRef = useRef<HTMLDivElement | null>(null);
  const page2ContentRef = useRef<HTMLDivElement | null>(null);

  const [zoom, setZoom] = useState<number>(0.75);
  const [userAdjustedZoom, setUserAdjustedZoom] = useState(false);
  const [densityStatus, setDensityStatus] = useState<{
    isOverflowing: boolean;
    fillPercentage: number;
    overflowPageLabel: string;
  }>({
    isOverflowing: false,
    fillPercentage: 0,
    overflowPageLabel: '',
  });

  const blocks = useMemo(() => parseArticleBlocks(data.articleBody), [data.articleBody]);
  const a5Split = useMemo(() => splitBlocksForA5Booklet(blocks), [blocks]);

  const baseDims = PAPER_DIMENSIONS[data.paperSize];
  const effectiveWidthMm = data.orientation === 'landscape' ? baseDims.heightMm : baseDims.widthMm;
  const effectiveHeightMm = data.orientation === 'landscape' ? baseDims.widthMm : baseDims.heightMm;

  const baseWidthPx = effectiveWidthMm * MM_TO_PX;
  const baseHeightPx = effectiveHeightMm * MM_TO_PX;

  // Sesuaikan zoom otomatis agar pas di panel kanan tanpa scroll horizontal saat ukuran/orientasi berubah
  useEffect(() => {
    if (userAdjustedZoom) return;

    const updateFitZoom = () => {
      const el = containerRef.current;
      if (!el) return;
      const availableWidth = el.clientWidth - 48;
      if (availableWidth <= 0) return;
      const ideal = Math.min(1, Math.max(0.38, availableWidth / baseWidthPx));
      setZoom(Number(ideal.toFixed(2)));
    };

    updateFitZoom();
    const observer = new ResizeObserver(updateFitZoom);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, [baseWidthPx, userAdjustedZoom]);

  // Ukur tinggi konten aktual terhadap batas halaman cetak
  useLayoutEffect(() => {
    const measure = () => {
      const p1 = page1ContentRef.current;
      const p2 = page2ContentRef.current;

      if (!p1) return;

      const p1Overflow = p1.scrollHeight > p1.clientHeight + 3;
      const p1Ratio = p1.clientHeight > 0 ? Math.round((p1.scrollHeight / p1.clientHeight) * 100) : 0;

      if (data.paperSize !== 'a5') {
        const result = {
          isOverflowing: p1Overflow,
          fillPercentage: Math.min(p1Ratio, 150),
          overflowPageLabel: p1Overflow ? `Halaman ${baseDims.label}` : '',
        };
        setDensityStatus(result);
        onOverflowChange(result.isOverflowing);
      } else {
        const p2Overflow = p2 ? p2.scrollHeight > p2.clientHeight + 3 : false;
        const p2Ratio =
          p2 && p2.clientHeight > 0 ? Math.round((p2.scrollHeight / p2.clientHeight) * 100) : 0;
        const maxRatio = Math.max(p1Ratio, p2Ratio);
        const overflowing = p1Overflow || p2Overflow;

        let label = '';
        if (p1Overflow && p2Overflow) label = 'Halaman 1 & 2';
        else if (p1Overflow) label = 'Halaman 1';
        else if (p2Overflow) label = 'Halaman 2';

        const result = {
          isOverflowing: overflowing,
          fillPercentage: Math.min(maxRatio, 150),
          overflowPageLabel: label,
        };
        setDensityStatus(result);
        onOverflowChange(result.isOverflowing);
      }
    };

    measure();
    const timer = window.setTimeout(measure, 120);
    return () => window.clearTimeout(timer);
  }, [data, blocks, zoom, baseDims.label, onOverflowChange]);

  const bodyFontClass = data.typography === 'serif' ? 'font-print-serif' : 'font-print-sans';
  const headingFontClass = data.typography === 'serif' ? 'font-print-display' : 'font-print-sans';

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
          Belum ada isi artikel. Ketik naskah di tab Isi Konten atau gunakan Asisten AI untuk membuat draf.
        </p>
      );
    }

    let firstParagraphRendered = false;
    const isThreeCols = data.columns === 3;

    return items.map((block, index) => {
      if (block.type === 'heading') {
        return (
          <h3
            key={`h-${index}`}
            className={`${headingFontClass} font-bold break-after-avoid ${
              compactMode
                ? 'mt-2.5 mb-1 text-[10pt]'
                : isThreeCols
                  ? 'mt-3 mb-1 text-[10.5pt]'
                  : 'mt-3.5 mb-1.5 text-[11.5pt]'
            }`}
            style={{ color: palette.primaryText }}
          >
            {block.text}
          </h3>
        );
      }

      const applyDropCap = withDropCap && !firstParagraphRendered;
      firstParagraphRendered = true;

      return (
        <p
          key={`p-${index}`}
          className={`${applyDropCap ? 'bulletin-dropcap' : ''} ${
            compactMode
              ? 'mb-2 text-[9.2pt] leading-[1.5]'
              : isThreeCols
                ? 'mb-2 text-[9.3pt] leading-[1.52]'
                : 'mb-2.5 text-[10pt] leading-[1.56]'
          } text-justify`}
        >
          {block.text}
        </p>
      );
    });
  };

  const renderDalilBox = (compactMode: boolean) => {
    if (!data.arabicQuote.trim() && !data.quoteTranslation.trim()) {
      return null;
    }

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
            className={`${bodyFontClass} italic text-slate-700 ${
              compactMode ? 'mt-1.5 text-[8.6pt] leading-[1.45]' : 'mt-2 text-[9.4pt] leading-[1.5]'
            }`}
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
    if (!data.showWisdomBox || (!data.wisdomTitle.trim() && !data.wisdomContent.trim())) {
      return null;
    }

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
            className={`${headingFontClass} font-bold ${
              compactMode ? 'text-[9pt]' : 'text-[10pt]'
            }`}
            style={{ color: palette.primaryText }}
          >
            {data.wisdomTitle}
          </h4>
        )}
        {data.wisdomContent.trim() && (
          <p
            className={`${bodyFontClass} mt-1 text-slate-700 ${
              compactMode ? 'text-[8.4pt] leading-[1.45]' : 'text-[9.1pt] leading-[1.5]'
            }`}
          >
            {data.wisdomContent}
          </p>
        )}
      </div>
    );
  };

  const renderMasthead = (compactMode: boolean) => (
    <header className={compactMode ? 'mb-2.5' : 'mb-4'}>
      {/* Baris Identitas Lembaga & Tanggal */}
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

      {/* Bingkai Garis Khas Media Cetak Islami */}
      <div
        className={compactMode ? 'border-t-[2.5px] border-b py-1.5 text-center' : 'border-t-[3px] border-b py-2.5 text-center'}
        style={{ borderColor: palette.headerBorder }}
      >
        <h1
          className={`${headingFontClass} font-bold tracking-tight ${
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
        className={`${headingFontClass} font-bold text-balance ${
          compactMode ? 'text-[13.5pt] leading-[1.2]' : 'text-[17.5pt] leading-[1.18]'
        }`}
        style={{ color: palette.primaryText }}
      >
        {data.articleTitle || 'Judul Artikel Utama Buletin'}
      </h2>
      {data.articleSubtitle && (
        <p
          className={`${bodyFontClass} mt-1 italic text-slate-600 ${
            compactMode ? 'text-[8.8pt] leading-[1.4]' : 'text-[9.8pt] leading-[1.45]'
          }`}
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
    </div>
  );

  const renderFooter = (paletteObj: ThemePalette, pageLabel?: string) => (
    <footer
      className="mt-auto pt-2 border-t-2"
      style={{ borderColor: paletteObj.headerBorder }}
    >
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
      const sizeStyle = data.bgFit === 'contain' ? 'contain' : data.bgFit === 'cover' ? 'cover' : 'auto';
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

  const renderPageSheet = (
    pageNumber: 1 | 2,
    contentRef: React.RefObject<HTMLDivElement | null>,
    children: React.ReactNode
  ) => (
    <div
      className="mx-auto shrink-0"
      style={{
        width: `${baseWidthPx * zoom}px`,
        height: `${baseHeightPx * zoom}px`,
      }}
    >
      <article
        className={`bulletin-sheet ${
          data.paperSize === 'a5' ? 'bulletin-sheet-a5' : ''
        } relative text-slate-900 shadow-lg ring-1 ring-slate-900/5 overflow-hidden`}
        style={{
          width: `${effectiveWidthMm}mm`,
          height: `${effectiveHeightMm}mm`,
          transform: `scale(${zoom})`,
          transformOrigin: 'top left',
          ...renderPageBackgroundStyle(),
        }}
      >
        {/* Lapisan Transparansi Background Image */}
        {data.bgEnabled && data.bgType === 'image' && data.bgImageUrl && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundColor: '#ffffff',
              opacity: 1 - data.bgOpacity,
            }}
          />
        )}

        {/* Area Margin Cetak Sesuai Pengaturan marginMm */}
        <div
          className="relative z-10 h-full w-full"
          style={{ padding: `${data.marginMm}mm` }}
        >
          {/* Garis Panduan Margin Tipis di Layar (Otomatis Hilang Saat Print) */}
          <div
            ref={contentRef}
            className="bulletin-margin-guide flex h-full w-full flex-col overflow-hidden border border-dashed border-slate-200/75 p-[1.5mm]"
          >
            {children}
          </div>
        </div>
      </article>
      {data.paperSize === 'a5' && (
        <p className="no-print mt-1.5 text-center text-[11px] font-medium text-slate-500 tabular-nums">
          Halaman {pageNumber} dari 2 (A5 {data.orientation === 'landscape' ? 'Lanskap' : 'Potret'})
        </p>
      )}
    </div>
  );

  const isCompactPaper = data.paperSize === 'a5' || data.orientation === 'landscape';
  const orientationLabel = data.orientation === 'landscape' ? 'Lanskap' : 'Potret';

  return (
    <section
      ref={containerRef}
      className="flex flex-1 flex-col bg-[#E8EAEF] lg:h-[calc(100vh-61px)] lg:w-[55%]"
    >
      {/* Pengaturan Dinamis Ukuran & Orientasi Kertas @page Saat Cetak serta Warna Drop Cap */}
      <style>{`
        .bulletin-dropcap::first-letter {
          color: ${palette.dropCapColor};
        }
        @media print {
          @page {
            size: ${effectiveWidthMm}mm ${effectiveHeightMm}mm;
            margin: 0;
          }
        }
      `}</style>

      {/* Toolbar Preview & Indikator Kepadatan */}
      <div className="no-print border-b border-slate-200/80 bg-white/90 px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Ringkasan Format Kertas */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 tabular-nums">
            <span className="font-semibold text-slate-800">Pratinjau Kertas</span>
            <span aria-hidden="true">·</span>
            <span>
              {baseDims.label} {orientationLabel} ({Math.round(effectiveWidthMm)} ×{' '}
              {Math.round(effectiveHeightMm)} mm)
            </span>
            <span aria-hidden="true">·</span>
            <span>Margin {data.marginMm} mm</span>
            <span aria-hidden="true">·</span>
            <span>{data.columns} Kolom</span>
          </div>

          {/* Kontrol Zoom */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleZoomStep('out')}
              aria-label="Perkecil pratinjau"
              className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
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
              className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Indikator Kepadatan Teks */}
        <div className="mt-2.5">
          {densityStatus.isOverflowing ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">Teks melebihi batas halaman</strong> (
                  {densityStatus.overflowPageLabel}). Sebagian naskah berisiko terpotong saat dicetak.
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenAssistant}
                className="inline-flex items-center gap-1 rounded-md bg-amber-800 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-amber-900 whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Padatkan di Asisten AI</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>
                  Kepadatan teks proporsional · Muat sempurna dalam batas halaman cetak
                </span>
              </div>
              <span className="tabular-nums text-[11px] text-slate-500">
                Terisi ~{densityStatus.fillPercentage}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Kanvas Kertas Print-Ready */}
      <div
        id="bulletin-print-viewport"
        className="flex-1 overflow-auto px-4 py-6 sm:px-8 sm:py-8"
      >
        <div
          id="bulletin-zoom-wrapper"
          className="flex flex-col items-center gap-8"
        >
          {data.paperSize !== 'a5' ? (
            renderPageSheet(
              1,
              page1ContentRef,
              <div className={`flex min-h-full flex-col ${bodyFontClass} text-slate-800`}>
                {renderMasthead(data.orientation === 'landscape')}
                {renderArticleHeadline(data.orientation === 'landscape')}

                {/* Gambar / Ilustrasi yang Disisipkan */}
                {renderImagesList()}

                {/* Isi Artikel Sesuai Jumlah Kolom */}
                <div
                  className={getColumnsClass(data.columns, data.orientation === 'landscape')}
                  style={
                    data.columns > 1
                      ? { columnRule: `1px solid ${palette.columnRuleColor}` }
                      : undefined
                  }
                >
                  {renderArticleBlocks(blocks, true, data.orientation === 'landscape')}
                </div>

                {/* Kotak Dalil Utama */}
                {renderDalilBox(data.orientation === 'landscape')}

                {/* Kotak Pojok Hikmah */}
                {renderWisdomBox(data.orientation === 'landscape')}

                {/* Footer Info Kegiatan & Donasi */}
                {renderFooter(palette)}
              </div>
            )
          ) : (
            <>
              {/* Halaman 1 A5: Muka Depan */}
              {renderPageSheet(
                1,
                page1ContentRef,
                <div className={`flex min-h-full flex-col ${bodyFontClass} text-slate-800`}>
                  {renderMasthead(true)}
                  {renderArticleHeadline(true)}
                  {renderImagesList()}
                  {renderDalilBox(true)}
                  <div
                    className={`mt-1 flex-1 ${getColumnsClass(
                      data.columns === 3 ? 2 : data.columns,
                      isCompactPaper
                    )}`}
                    style={
                      data.columns > 1
                        ? { columnRule: `1px solid ${palette.columnRuleColor}` }
                        : undefined
                    }
                  >
                    {renderArticleBlocks(a5Split.page1Blocks, true, true)}
                  </div>
                  <div className="mt-auto pt-2 border-t border-slate-200 flex items-center justify-between text-[7.5pt] italic text-slate-500">
                    <span>Bersambung ke halaman berikutnya</span>
                    <span className="not-italic font-medium tabular-nums">Halaman 1 / 2</span>
                  </div>
                </div>
              )}

              {/* Halaman 2 A5: Lanjutan, Hikmah & Footer */}
              {renderPageSheet(
                2,
                page2ContentRef,
                <div className={`flex min-h-full flex-col ${bodyFontClass} text-slate-800`}>
                  <div
                    className="mb-2.5 flex items-center justify-between border-b pb-1.5 text-[7.8pt] font-medium text-slate-500 tabular-nums"
                    style={{ borderColor: palette.headerBorder }}
                  >
                    <span className="font-semibold" style={{ color: palette.primaryText }}>
                      {data.bulletinName}
                    </span>
                    <span>
                      {data.editionNumber} · {data.gregorianDate}
                    </span>
                  </div>

                  <div
                    className={getColumnsClass(data.columns, true)}
                    style={
                      data.columns > 1
                        ? { columnRule: `1px solid ${palette.columnRuleColor}` }
                        : undefined
                    }
                  >
                    {a5Split.page2Blocks.length > 0 ? (
                      renderArticleBlocks(a5Split.page2Blocks, false, true)
                    ) : (
                      <p className="italic text-[8.8pt] text-slate-400">
                        Lanjutan artikel akan tampil di halaman kedua saat naskah bertambah panjang.
                      </p>
                    )}
                  </div>

                  {renderWisdomBox(true)}
                  {renderFooter(palette, 'Halaman 2 / 2')}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
