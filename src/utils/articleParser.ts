import { BulletinColumns, PaperOrientation, PaperSize } from '../types/bulletin';

export interface ArticleBlock {
  type: 'heading' | 'paragraph';
  text: string;
}

export function parseArticleBlocks(rawText: string): ArticleBlock[] {
  if (!rawText.trim()) {
    return [];
  }

  const rawBlocks = rawText
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  const result: ArticleBlock[] = [];

  for (const chunk of rawBlocks) {
    const lines = chunk
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    let paragraphBuffer: string[] = [];

    for (const line of lines) {
      if (line.startsWith('## ')) {
        if (paragraphBuffer.length > 0) {
          result.push({ type: 'paragraph', text: paragraphBuffer.join(' ') });
          paragraphBuffer = [];
        }
        result.push({ type: 'heading', text: line.replace(/^##\s+/, '').trim() });
      } else {
        paragraphBuffer.push(line);
      }
    }

    if (paragraphBuffer.length > 0) {
      result.push({ type: 'paragraph', text: paragraphBuffer.join(' ') });
    }
  }

  return result;
}

export function countWords(text: string): number {
  const cleaned = text.replace(/^##\s+/gm, '').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function extractHeadings(rawText: string): string[] {
  return rawText
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('## '))
    .map((line) => line.replace(/^##\s+/, '').trim())
    .filter(Boolean);
}

const BASE_PAPER_MM: Record<PaperSize, { width: number; height: number }> = {
  a4: { width: 210, height: 297 },
  a5: { width: 148, height: 210 },
  f4: { width: 215, height: 330 },
  letter: { width: 215.9, height: 279.4 },
};

function splitLongParagraph(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text];
  const words = text.split(/\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      chunks.push(current);
      current = word;
    }
  }

  if (current) {
    chunks.push(current);
  }
  return chunks;
}

export interface PaginateOptions {
  paperSize: PaperSize;
  orientation: PaperOrientation;
  marginMm: number;
  columns: BulletinColumns;
  hasDalil: boolean;
  hasWisdom: boolean;
  imageCount: number;
}

/**
 * Membagi blok artikel menjadi halaman-halaman cetak secara aman dan proporsional
 * sehingga naskah panjang (ribuan kata / banyak halaman) tidak terpotong di pratinjau maupun saat cetak.
 */
export function paginateBulletinBlocks(
  blocks: ArticleBlock[],
  options: PaginateOptions
): ArticleBlock[][] {
  if (blocks.length === 0) {
    return [[]];
  }

  const base = BASE_PAPER_MM[options.paperSize];
  const widthMm = options.orientation === 'landscape' ? base.height : base.width;
  const heightMm = options.orientation === 'landscape' ? base.width : base.height;

  const printableWidth = Math.max(80, widthMm - options.marginMm * 2);
  const printableHeight = Math.max(90, heightMm - options.marginMm * 2);

  // Estimasi kapasitas karakter per halaman berdasarkan luas area cetak
  const areaFactor = (printableWidth * printableHeight) / (184 * 271); // relatif terhadap A4 standar
  const columnBonus = options.columns === 3 ? 1.08 : options.columns === 2 ? 1.0 : 0.94;
  const fullPageCharCapacity = Math.max(950, Math.round(3500 * areaFactor * columnBonus));

  // Halaman 1 memiliki Kop Buletin + Judul + Penulis (+ opsional Gambar / Dalil)
  const mastheadOverheadRatio = options.paperSize === 'a5' ? 0.36 : 0.27;
  const imageOverheadRatio = Math.min(0.45, options.imageCount * 0.22);
  const dalilOverheadRatio = options.hasDalil ? (options.paperSize === 'a5' ? 0.2 : 0.14) : 0;

  // Hitung perkiraan total teks untuk mengetahui apakah ini edisi 1 halaman atau multi-halaman
  const totalChars = blocks.reduce((sum, b) => sum + b.text.length + (b.type === 'heading' ? 60 : 40), 0);
  const singlePageBudget = Math.max(
    450,
    Math.round(
      fullPageCharCapacity *
        Math.max(
          0.25,
          1 - mastheadOverheadRatio - imageOverheadRatio - dalilOverheadRatio - (options.hasWisdom ? 0.12 : 0) - 0.1
        )
    )
  );

  // Jika seluruh naskah muat di 1 halaman (kecuali A5 booklet minimal 2 halaman bila cukup panjang)
  if (totalChars <= singlePageBudget && options.paperSize !== 'a5') {
    return [blocks];
  }

  const page1CharCapacity = Math.max(
    420,
    Math.round(
      fullPageCharCapacity *
        Math.max(0.24, 1 - mastheadOverheadRatio - imageOverheadRatio - dalilOverheadRatio)
    )
  );
  const subsequentPageCharCapacity = Math.max(
    800,
    Math.round(fullPageCharCapacity * 0.86)
  );

  // Pecah paragraf yang sangat panjang agar tidak meluap dari satu halaman
  const normalizedBlocks: ArticleBlock[] = [];
  const maxSingleParaChars = Math.max(500, Math.round(subsequentPageCharCapacity * 0.72));
  for (const block of blocks) {
    if (block.type === 'paragraph' && block.text.length > maxSingleParaChars) {
      const parts = splitLongParagraph(block.text, maxSingleParaChars);
      parts.forEach((part) => normalizedBlocks.push({ type: 'paragraph', text: part }));
    } else {
      normalizedBlocks.push(block);
    }
  }

  const pages: ArticleBlock[][] = [];
  let currentPage: ArticleBlock[] = [];
  let currentUsedChars = 0;
  let pageCapacity = page1CharCapacity;

  const pushCurrentPage = () => {
    pages.push(currentPage);
    currentPage = [];
    currentUsedChars = 0;
    pageCapacity = subsequentPageCharCapacity;
  };

  for (let i = 0; i < normalizedBlocks.length; i++) {
    const block = normalizedBlocks[i];
    const blockCost = block.text.length + (block.type === 'heading' ? 85 : 55);

    // Jangan biarkan sub-judul tertinggal sendirian di dasar halaman
    if (block.type === 'heading' && currentPage.length > 0) {
      const nextBlock = normalizedBlocks[i + 1];
      const previewNextCost = nextBlock ? Math.min(220, nextBlock.text.length) : 0;
      if (currentUsedChars + blockCost + previewNextCost > pageCapacity) {
        pushCurrentPage();
      }
    } else if (
      currentPage.length > 0 &&
      currentUsedChars + blockCost > pageCapacity &&
      pages.length < 120
    ) {
      pushCurrentPage();
    }

    currentPage.push(block);
    currentUsedChars += blockCost;
  }

  if (currentPage.length > 0) {
    pages.push(currentPage);
  }

  // Pada mode A5 Booklet minimal 2 halaman bila naskah memiliki > 1 blok
  if (options.paperSize === 'a5' && pages.length === 1 && normalizedBlocks.length > 1) {
    const split = splitBlocksForA5Booklet(normalizedBlocks);
    return [split.page1Blocks, split.page2Blocks];
  }

  return pages.length > 0 ? pages : [[]];
}

export function splitBlocksForA5Booklet(blocks: ArticleBlock[]): {
  page1Blocks: ArticleBlock[];
  page2Blocks: ArticleBlock[];
} {
  if (blocks.length === 0) {
    return { page1Blocks: [], page2Blocks: [] };
  }

  if (blocks.length === 1) {
    return { page1Blocks: blocks, page2Blocks: [] };
  }

  const totalChars = blocks.reduce((sum, b) => sum + b.text.length, 0);
  const targetPage1Chars = totalChars * 0.36;

  let accumulated = 0;
  let splitIndex = 1;

  for (let i = 0; i < blocks.length - 1; i++) {
    accumulated += blocks[i].text.length;
    splitIndex = i + 1;
    if (accumulated >= targetPage1Chars && blocks[i].type !== 'heading') {
      break;
    }
  }

  return {
    page1Blocks: blocks.slice(0, splitIndex),
    page2Blocks: blocks.slice(splitIndex),
  };
}
