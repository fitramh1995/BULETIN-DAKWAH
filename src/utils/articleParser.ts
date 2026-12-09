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
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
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

  // Halaman 1 memuat Kop + Judul + Dalil + sekitar 35-40% awal artikel
  const totalChars = blocks.reduce((sum, b) => sum + b.text.length, 0);
  const targetPage1Chars = totalChars * 0.36;

  let accumulated = 0;
  let splitIndex = 1;

  for (let i = 0; i < blocks.length - 1; i++) {
    accumulated += blocks[i].text.length;
    splitIndex = i + 1;
    // Jangan biarkan sub-judul menggantung di akhir halaman 1
    if (accumulated >= targetPage1Chars && blocks[i].type !== 'heading') {
      break;
    }
  }

  return {
    page1Blocks: blocks.slice(0, splitIndex),
    page2Blocks: blocks.slice(splitIndex),
  };
}
