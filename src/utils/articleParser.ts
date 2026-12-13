import {
  BulletinColumns,
  PaperOrientation,
  PaperSize,
  TypographySize,
} from '../types/bulletin';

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
  bodyFontSize?: TypographySize;
  lastPageReservedRatio?: number;
  eachPageReservedRatio?: number;
}

/**
 * Membagi blok artikel menjadi halaman-halaman cetak secara aman dan proporsional.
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

  // Estimasi kapasitas karakter per halaman berdasarkan luas area cetak dan ukuran huruf isi
  const areaFactor = (printableWidth * printableHeight) / (184 * 271); // relatif terhadap A4 standar
  const columnBonus = options.columns === 3 ? 1.08 : options.columns === 2 ? 1.0 : 0.94;
  const fontScale =
    options.bodyFontSize === 'sm'
      ? 1.12
      : options.bodyFontSize === 'lg'
        ? 0.88
        : options.bodyFontSize === 'xl'
          ? 0.78
          : 1.0;
  const fullPageCharCapacity = Math.max(
    820,
    Math.round(3500 * areaFactor * columnBonus * fontScale)
  );

  // Halaman 1 memiliki Kop Buletin + Judul + Penulis (+ opsional Gambar / Dalil)
  const mastheadOverheadRatio = options.paperSize === 'a5' ? 0.36 : 0.27;
  const imageOverheadRatio = Math.min(0.45, options.imageCount * 0.22);
  const dalilOverheadRatio = options.hasDalil ? (options.paperSize === 'a5' ? 0.2 : 0.14) : 0;
  const eachPageReserved = Math.min(0.42, Math.max(0, options.eachPageReservedRatio ?? 0));
  const lastPageReserved = Math.min(0.5, Math.max(0, options.lastPageReservedRatio ?? 0));

  // Hitung perkiraan total teks untuk mengetahui apakah ini edisi 1 halaman atau multi-halaman
  const totalChars = blocks.reduce(
    (sum, b) => sum + b.text.length + (b.type === 'heading' ? 60 : 40),
    0
  );
  const singlePageBudget = Math.max(
    220,
    Math.round(
      fullPageCharCapacity *
        Math.max(
          0.14,
          1 -
            mastheadOverheadRatio -
            imageOverheadRatio -
            dalilOverheadRatio -
            (options.hasWisdom ? 0.12 : 0) -
            Math.max(eachPageReserved, lastPageReserved) -
            0.1
        )
    )
  );

  // Jika seluruh naskah muat di 1 halaman (kecuali A5 booklet multi-halaman)
  if (totalChars <= singlePageBudget && options.paperSize !== 'a5') {
    return [blocks];
  }

  const getCapacityForPage = (pageNumber: number): number => {
    if (pageNumber === 1) {
      const p1Ratio = Math.max(
        0.16,
        1 - mastheadOverheadRatio - imageOverheadRatio - dalilOverheadRatio - eachPageReserved
      );
      return Math.max(240, Math.round(fullPageCharCapacity * p1Ratio));
    }

    const baseSubsequent = Math.max(0.25, 0.87 - eachPageReserved);
    return Math.max(280, Math.round(fullPageCharCapacity * baseSubsequent));
  };

  const maxSingleParaChars = Math.max(420, Math.round(getCapacityForPage(2) * 0.72));

  // Pecah paragraf yang sangat panjang agar tidak meluap dari satu halaman
  const normalizedBlocks: ArticleBlock[] = [];
  for (const block of blocks) {
    if (block.type === 'paragraph' && block.text.length > maxSingleParaChars) {
      const parts = splitLongParagraph(block.text, maxSingleParaChars);
      parts.forEach((part) => normalizedBlocks.push({ type: 'paragraph', text: part }));
    } else {
      normalizedBlocks.push(block);
    }
  }

  const paginateWithFactor = (capacityMultiplier: number): ArticleBlock[][] => {
    const pages: ArticleBlock[][] = [];
    let currentPage: ArticleBlock[] = [];
    let currentUsedChars = 0;
    let currentPageNumber = 1;
    let pageCapacity = Math.round(getCapacityForPage(1) * capacityMultiplier);

    const pushCurrentPage = () => {
      pages.push(currentPage);
      currentPage = [];
      currentUsedChars = 0;
      currentPageNumber += 1;
      pageCapacity = Math.round(getCapacityForPage(currentPageNumber) * capacityMultiplier);
    };

    for (let i = 0; i < normalizedBlocks.length; i++) {
      const block = normalizedBlocks[i];
      const blockCost = block.text.length + (block.type === 'heading' ? 85 : 55);

      // Jangan biarkan sub-judul tertinggal sendirian di dasar halaman
      if (block.type === 'heading' && currentPage.length > 0) {
        const nextBlock = normalizedBlocks[i + 1];
        const previewNextCost = nextBlock ? Math.min(200, nextBlock.text.length) : 0;
        if (currentUsedChars + blockCost + previewNextCost > pageCapacity && pages.length < 300) {
          pushCurrentPage();
        }
      } else if (
        currentPage.length > 0 &&
        currentUsedChars + blockCost > pageCapacity &&
        pages.length < 300
      ) {
        pushCurrentPage();
      }

      currentPage.push(block);
      currentUsedChars += blockCost;
    }

    if (currentPage.length > 0) {
      pages.push(currentPage);
    }

    return pages;
  };

  let finalPages = paginateWithFactor(1);

  // Pada mode A5 Booklet minimal 2 halaman bila naskah memiliki > 1 blok
  if (
    options.paperSize === 'a5' &&
    finalPages.length === 1 &&
    normalizedBlocks.length > 1
  ) {
    const split = splitBlocksForA5Booklet(normalizedBlocks);
    finalPages = [split.page1Blocks, split.page2Blocks];
  }

  // Sisakan ruang di halaman terakhir bila banner sponsor digabung dengan halaman teks terakhir
  if (lastPageReserved > 0 && finalPages.length > 0 && finalPages.length < 300) {
    const lastIdx = finalPages.length - 1;
    const lastPage = finalPages[lastIdx];
    const lastPageNumber = finalPages.length;
    const wisdomReserve = options.hasWisdom ? 0.11 : 0;
    const baseLastRatio =
      lastPageNumber === 1
        ? 1 - mastheadOverheadRatio - imageOverheadRatio - dalilOverheadRatio
        : 0.87;
    const allowedLastRatio = Math.max(
      0.14,
      baseLastRatio - eachPageReserved - wisdomReserve - lastPageReserved
    );
    const allowedLastChars = Math.max(160, Math.round(fullPageCharCapacity * allowedLastRatio));

    const getBlockCost = (b: ArticleBlock) => b.text.length + (b.type === 'heading' ? 85 : 55);
    let lastPageCost = lastPage.reduce((sum, b) => sum + getBlockCost(b), 0);

    if (lastPageCost > allowedLastChars && lastPage.length > 1) {
      let cutIndex = lastPage.length;
      while (cutIndex > 1 && lastPageCost > allowedLastChars) {
        cutIndex -= 1;
        lastPageCost -= getBlockCost(lastPage[cutIndex]);
      }
      // Jangan tinggalkan sub-judul sendirian di dasar halaman sebelumnya
      while (cutIndex > 1 && lastPage[cutIndex - 1]?.type === 'heading') {
        cutIndex -= 1;
      }

      if (cutIndex < lastPage.length && cutIndex >= 1) {
        finalPages = [
          ...finalPages.slice(0, lastIdx),
          lastPage.slice(0, cutIndex),
          lastPage.slice(cutIndex),
        ];
      }
    }
  }

  return finalPages.length > 0 ? finalPages : [[]];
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
