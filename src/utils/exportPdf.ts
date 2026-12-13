import { toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { BulletinData, PaperSize } from '../types/bulletin';

const MM_TO_PX = 96 / 25.4;

const PAPER_MM: Record<PaperSize, { width: number; height: number }> = {
  a4: { width: 210, height: 297 },
  a5: { width: 148, height: 210 },
  f4: { width: 215, height: 330 },
  letter: { width: 215.9, height: 279.4 },
};

const TRANSPARENT_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

function buildSafePdfFilename(data: BulletinData): string {
  const baseTitle =
    data.articleTitle.trim() || data.bulletinName.trim() || 'Buletin-Dakwah';
  const cleaned = baseTitle
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90);
  return `${cleaned || 'Buletin-Dakwah'}.pdf`;
}

async function captureSheetCanvas(
  sheet: HTMLElement,
  widthPx: number,
  heightPx: number,
  pixelRatio: number
): Promise<HTMLCanvasElement> {
  const commonOptions = {
    width: widthPx,
    height: heightPx,
    pixelRatio,
    backgroundColor: '#ffffff',
    cacheBust: false,
    imagePlaceholder: TRANSPARENT_PIXEL,
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      margin: '0',
      boxShadow: 'none',
    },
  };

  try {
    return await toCanvas(sheet, commonOptions);
  } catch {
    // Fallback jika stylesheet eksternal menolak pembacaan CSS rules
    return await toCanvas(sheet, {
      ...commonOptions,
      skipFonts: true,
    });
  }
}

export async function exportBulletinToPdf(data: BulletinData): Promise<void> {
  const zoomWrapper = document.getElementById('bulletin-zoom-wrapper');
  const sheets = Array.from(
    document.querySelectorAll<HTMLElement>('#bulletin-zoom-wrapper .bulletin-sheet')
  );

  if (sheets.length === 0) {
    throw new Error('Halaman pratinjau buletin tidak ditemukan.');
  }

  const baseDims = PAPER_MM[data.paperSize];
  const isLandscape = data.orientation === 'landscape';
  const effectiveWidthMm = isLandscape ? baseDims.height : baseDims.width;
  const effectiveHeightMm = isLandscape ? baseDims.width : baseDims.height;

  const fallbackWidthPx = Math.round(effectiveWidthMm * MM_TO_PX);
  const fallbackHeightPx = Math.round(effectiveHeightMm * MM_TO_PX);

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  zoomWrapper?.classList.add('exporting-pdf');

  try {
    const pdf = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: [effectiveWidthMm, effectiveHeightMm],
      compress: true,
    });

    const isMobileDevice = typeof window !== 'undefined' && window.innerWidth < 1024;
    const targetPixelRatio =
      isMobileDevice && sheets.length > 6 ? 1.5 : sheets.length > 15 ? 1.5 : 2;

    for (let i = 0; i < sheets.length; i++) {
      const sheet = sheets[i];
      const sheetWidthPx = sheet.offsetWidth > 0 ? sheet.offsetWidth : fallbackWidthPx;
      const sheetHeightPx = sheet.offsetHeight > 0 ? sheet.offsetHeight : fallbackHeightPx;

      const canvas = await captureSheetCanvas(
        sheet,
        sheetWidthPx,
        sheetHeightPx,
        targetPixelRatio
      );
      const imageDataUrl = canvas.toDataURL('image/jpeg', 0.94);

      if (i > 0) {
        pdf.addPage([effectiveWidthMm, effectiveHeightMm], isLandscape ? 'landscape' : 'portrait');
      }

      pdf.addImage(
        imageDataUrl,
        'JPEG',
        0,
        0,
        effectiveWidthMm,
        effectiveHeightMm,
        undefined,
        'FAST'
      );

      // Bebaskan memori kanvas segera agar perangkat Android RAM terbatas tetap lancar
      canvas.width = 0;
      canvas.height = 0;

      if ((i + 1) % 3 === 0) {
        await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      }
    }

    pdf.save(buildSafePdfFilename(data));
  } finally {
    zoomWrapper?.classList.remove('exporting-pdf');
  }
}
