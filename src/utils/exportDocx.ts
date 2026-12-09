import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  PageOrientation,
  Paragraph,
  ShadingType,
  TextRun,
} from 'docx';
import { THEME_PALETTES } from '../data/presets';
import { BulletinData, PaperSize } from '../types/bulletin';
import { parseArticleBlocks } from './articleParser';
import { resolveBulletinTypography } from './typography';

const MM_TO_TWIP = 56.692913;

const PAPER_MM: Record<PaperSize, { width: number; height: number }> = {
  a4: { width: 210, height: 297 },
  a5: { width: 148, height: 210 },
  f4: { width: 215, height: 330 },
  letter: { width: 215.9, height: 279.4 },
};

function mmToTwips(mm: number): number {
  return Math.round(mm * MM_TO_TWIP);
}

function stripHash(hex: string): string {
  return hex.replace('#', '').toUpperCase();
}

function buildSafeDocxFilename(data: BulletinData): string {
  const baseTitle =
    data.articleTitle.trim() || data.bulletinName.trim() || 'Buletin-Dakwah';
  const cleaned = baseTitle
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90);
  return `${cleaned || 'Buletin-Dakwah'}.docx`;
}

export async function exportBulletinToDocx(data: BulletinData): Promise<void> {
  const palette = THEME_PALETTES[data.theme];
  const resolvedTypo = resolveBulletinTypography(data);
  const primaryColor = stripHash(palette.primaryText);
  const titleColorHex = stripHash(resolvedTypo.title.color);
  const subtitleIntroColorHex = stripHash(resolvedTypo.subtitle.introColor);
  const subtitleHeadingColorHex = stripHash(resolvedTypo.subtitle.headingColor);
  const bodyColorHex = stripHash(resolvedTypo.body.color);
  const borderColor = stripHash(palette.headerBorder);
  const accentBg = stripHash(palette.accentBg);
  const wisdomBg = stripHash(palette.wisdomBg);
  const subtleColor = stripHash(palette.subtleText);

  const mastheadFont = resolvedTypo.title.docxFont;
  const titleFont = resolvedTypo.title.docxFont;
  const subtitleFont = resolvedTypo.subtitle.docxFont;
  const bodyFont = resolvedTypo.body.docxFont;
  const titleSizeHalfPt = Math.round(resolvedTypo.title.sizePt(false) * 2);
  const subtitleIntroSizeHalfPt = Math.round(resolvedTypo.subtitle.introSizePt(false) * 2);
  const subtitleHeadingSizeHalfPt = Math.round(resolvedTypo.subtitle.headingSizePt(false, false) * 2);
  const bodySizeHalfPt = Math.round(resolvedTypo.body.sizePt(false, false) * 2);
  const wisdomSizeHalfPt = Math.round(resolvedTypo.body.wisdomSizePt(false) * 2);
  const blocks = parseArticleBlocks(data.articleBody);

  const dims = PAPER_MM[data.paperSize];
  const isLandscape = data.orientation === 'landscape';
  const marginTwips = mmToTwips(data.marginMm);

  const children: Paragraph[] = [];

  // 1. Identitas Lembaga & Edisi / Tanggal
  if (data.organizationName.trim()) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: data.organizationName.trim().toUpperCase(),
            font: mastheadFont,
            size: 18,
            bold: true,
            color: subtleColor,
          }),
        ],
      })
    );
  }

  // 2. Nama Buletin (Masthead)
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      border: {
        top: { style: BorderStyle.SINGLE, size: 18, color: borderColor },
        bottom: { style: BorderStyle.SINGLE, size: 8, color: borderColor },
      },
      children: [
        new TextRun({
          text: data.bulletinName.trim() || 'Buletin Dakwah',
          font: mastheadFont,
          size: 40,
          bold: true,
          color: primaryColor,
        }),
      ],
    })
  );

  // Baris Edisi, Tanggal Masehi & Hijriah
  const dateParts = [
    data.editionNumber.trim(),
    data.gregorianDate.trim(),
    data.hijriDate.trim(),
  ].filter(Boolean);

  if (dateParts.length > 0) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: data.contactInfo.trim() ? 40 : 200 },
        children: [
          new TextRun({
            text: dateParts.join(' · '),
            font: bodyFont,
            size: 19,
            color: '475569',
          }),
        ],
      })
    );
  }

  if (data.contactInfo.trim()) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 220 },
        children: [
          new TextRun({
            text: data.contactInfo.trim(),
            font: bodyFont,
            size: 17,
            color: '64748B',
          }),
        ],
      })
    );
  }

  // 3. Judul Utama Artikel
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 80, after: 100 },
      children: [
        new TextRun({
          text: data.articleTitle.trim() || 'Judul Artikel Utama Buletin',
          font: titleFont,
          size: titleSizeHalfPt,
          bold: true,
          color: titleColorHex,
        }),
      ],
    })
  );

  // 4. Subjudul / Pengantar Singkat
  if (data.articleSubtitle.trim()) {
    children.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: data.articleSubtitle.trim(),
            font: subtitleFont,
            size: subtitleIntroSizeHalfPt,
            italics: true,
            color: subtitleIntroColorHex,
          }),
        ],
      })
    );
  }

  // 5. Nama Penulis / Tim Redaksi
  if (data.authorName.trim()) {
    children.push(
      new Paragraph({
        spacing: { after: 220 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
        },
        children: [
          new TextRun({
            text: `Oleh: ${data.authorName.trim()}`,
            font: bodyFont,
            size: 19,
            bold: true,
            color: '475569',
          }),
        ],
      })
    );
  }

  // 6. Isi Artikel Utama beserta subjudul ##
  for (const block of blocks) {
    if (block.type === 'heading') {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          keepNext: true,
          spacing: { before: 220, after: 90 },
          children: [
            new TextRun({
              text: block.text,
              font: subtitleFont,
              size: subtitleHeadingSizeHalfPt,
              bold: true,
              color: subtitleHeadingColorHex,
            }),
          ],
        })
      );
    } else {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 150, line: 276 },
          children: [
            new TextRun({
              text: block.text,
              font: bodyFont,
              size: bodySizeHalfPt,
              color: bodyColorHex,
            }),
          ],
        })
      );
    }
  }

  // 7. Kotak Dalil Utama (jika diisi)
  if (data.arabicQuote.trim() || data.quoteTranslation.trim()) {
    if (data.arabicQuote.trim()) {
      children.push(
        new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.RIGHT,
          spacing: { before: 200, after: 80, line: 340 },
          shading: {
            type: ShadingType.CLEAR,
            color: 'auto',
            fill: accentBg,
          },
          children: [
            new TextRun({
              text: data.arabicQuote.trim(),
              font: 'Amiri',
              size: 28,
              color: primaryColor,
              rightToLeft: true,
            }),
          ],
        })
      );
    }

    if (data.quoteTranslation.trim()) {
      children.push(
        new Paragraph({
          spacing: { before: data.arabicQuote.trim() ? 0 : 180, after: 60 },
          shading: {
            type: ShadingType.CLEAR,
            color: 'auto',
            fill: accentBg,
          },
          children: [
            new TextRun({
              text: `"${data.quoteTranslation.trim()}"`,
              font: bodyFont,
              size: wisdomSizeHalfPt,
              italics: true,
              color: bodyColorHex,
            }),
          ],
        })
      );
    }

    if (data.quoteSource.trim()) {
      children.push(
        new Paragraph({
          spacing: { after: 200 },
          shading: {
            type: ShadingType.CLEAR,
            color: 'auto',
            fill: accentBg,
          },
          children: [
            new TextRun({
              text: `— ${data.quoteSource.trim()}`,
              font: bodyFont,
              size: 19,
              bold: true,
              color: subtleColor,
            }),
          ],
        })
      );
    }
  }

  // 8. Rubrik Pojok Hikmah (jika diaktifkan & memiliki konten)
  if (data.showWisdomBox && (data.wisdomTitle.trim() || data.wisdomContent.trim())) {
    if (data.wisdomTitle.trim()) {
      children.push(
        new Paragraph({
          keepNext: true,
          spacing: { before: 180, after: 60 },
          shading: {
            type: ShadingType.CLEAR,
            color: 'auto',
            fill: wisdomBg,
          },
          children: [
            new TextRun({
              text: data.wisdomTitle.trim(),
              font: subtitleFont,
              size: Math.max(18, subtitleHeadingSizeHalfPt - 2),
              bold: true,
              color: subtitleHeadingColorHex,
            }),
          ],
        })
      );
    }

    if (data.wisdomContent.trim()) {
      children.push(
        new Paragraph({
          spacing: { after: 200, line: 264 },
          shading: {
            type: ShadingType.CLEAR,
            color: 'auto',
            fill: wisdomBg,
          },
          children: [
            new TextRun({
              text: data.wisdomContent.trim(),
              font: bodyFont,
              size: wisdomSizeHalfPt,
              color: bodyColorHex,
            }),
          ],
        })
      );
    }
  }

  // 9. Info Kegiatan & Rekening Donasi / Footer
  if (data.footerInfo.trim()) {
    children.push(
      new Paragraph({
        spacing: { before: 240, after: 80 },
        border: {
          top: { style: BorderStyle.SINGLE, size: 10, color: borderColor },
        },
        children: [
          new TextRun({
            text: data.footerInfo.trim(),
            font: bodyFont,
            size: 18,
            color: '475569',
          }),
        ],
      })
    );
  }

  const doc = new Document({
    title: data.articleTitle.trim() || data.bulletinName.trim(),
    creator: data.authorName.trim() || data.organizationName.trim(),
    sections: [
      {
        properties: {
          page: {
            size: {
              width: mmToTwips(isLandscape ? dims.height : dims.width),
              height: mmToTwips(isLandscape ? dims.width : dims.height),
              orientation: isLandscape
                ? PageOrientation.LANDSCAPE
                : PageOrientation.PORTRAIT,
            },
            margin: {
              top: marginTwips,
              right: marginTwips,
              bottom: marginTwips,
              left: marginTwips,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildSafeDocxFilename(data);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
