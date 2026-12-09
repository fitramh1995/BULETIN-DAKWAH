import { GenerateContentParameters, GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  ArticleLengthOption,
  AudienceOption,
  PaperSize,
  ToneOption,
} from '../types/bulletin';
import { extractHeadings } from '../utils/articleParser';

// Urutan model Gemini Flash terbaru yang aktif dan kompatibel dengan @google/genai
const MODEL_FALLBACK_CHAIN = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;

// Batas output token tinggi agar naskah panjang / bab mendalam tidak terpotong terlalu dini
const MAX_OUTPUT_TOKENS = 24576;

export interface GeneratedDraft {
  title: string;
  subtitle: string;
  articleBody: string;
  arabicQuote: string;
  quoteTranslation: string;
  quoteSource: string;
  wisdomTitle: string;
  wisdomContent: string;
}

export interface ContinuedSectionResult {
  continuationBody: string;
}

export interface CondensedResult {
  title: string;
  subtitle: string;
  articleBody: string;
}

const LENGTH_GUIDANCE: Record<
  ArticleLengthOption,
  { wordTarget: string; structureRule: string }
> = {
  ringkas: {
    wordTarget: '350 hingga 500 kata',
    structureRule:
      'Bagi menjadi 3 hingga 4 paragraf utuh dipisahkan dua baris baru (\\n\\n). Boleh menyisipkan 1–2 sub-judul singkat diawali "## ".',
  },
  sedang: {
    wordTarget: '800 hingga 1.200 kata',
    structureRule:
      'Bagi menjadi 6 hingga 9 paragraf mendalam yang mengalir, disusun dalam 2–3 sub-judul tematik diawali "## " agar nyaman dibaca.',
  },
  panjang: {
    wordTarget: '1.500 hingga 2.500 kata',
    structureRule:
      'Susun sebagai artikel kajian komprehensif dalam 4–5 bagian/sub-judul (diawali "## "), masing-masing berisi 2–3 paragraf kaya uraian tafsir, konteks kehidupan nyata, dan aplikasi amalan. Pisahkan setiap paragraf dan sub-judul dengan dua baris baru (\\n\\n).',
  },
  mendalam: {
    wordTarget: '1.800 hingga 2.500 kata untuk Bagian Pembuka (Bagian 1)',
    structureRule:
      'Susun Bagian 1 dari Edisi Kajian Mendalam bersambung. Buka dengan pengantar tematik yang kuat, lalu uraikan 3–4 sub-bab awal (diawali "## Bagian 1: ..." atau "## 1. ...") secara mendalam dan bernas. Jangan terburu-buru menutup kesimpulan akhir karena naskah ini dapat dilanjutkan ke bagian-bagian berikutnya.',
  },
};

function getGeminiApiKey(): string | undefined {
  const viteKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim();
  if (viteKey && viteKey !== 'MY_GEMINI_API_KEY') {
    return viteKey;
  }

  const fallbackKey =
    typeof process !== 'undefined' ? process.env?.GEMINI_API_KEY?.trim() : undefined;
  if (fallbackKey && fallbackKey !== 'MY_GEMINI_API_KEY') {
    return fallbackKey;
  }

  return undefined;
}

function createGeminiClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      'Kunci API Gemini belum tersedia. Tambahkan VITE_GEMINI_API_KEY pada pengaturan environment Vercel atau file .env Anda.'
    );
  }

  return new GoogleGenAI({ apiKey });
}

function isAuthError(error: unknown): boolean {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const lower = rawMessage.toLowerCase();
  return (
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('403') ||
    lower.includes('401')
  );
}

function mapGeminiError(error: unknown, attemptedModels: string[]): Error {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const lower = rawMessage.toLowerCase();

  if (isAuthError(error)) {
    return new Error(
      'Kunci API Gemini tidak valid atau belum aktif. Periksa nilai VITE_GEMINI_API_KEY Anda.'
    );
  }

  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return new Error(
      'Kuota permintaan Gemini API sedang penuh di seluruh model yang dicoba. Silakan tunggu beberapa saat sebelum mencoba lagi.'
    );
  }

  if (lower.includes('not_found') || lower.includes('404')) {
    return new Error(
      `Model yang dicoba (${attemptedModels.join(', ')}) tidak ditemukan atau sedang tidak tersedia untuk kunci API ini.`
    );
  }

  if (lower.includes('kunci api gemini belum tersedia')) {
    return new Error(rawMessage);
  }

  return new Error(
    'Terjadi kendala saat menghubungi layanan Gemini API dari browser. Periksa koneksi internet dan kunci API Anda.'
  );
}

async function generateWithModelFallback(
  ai: GoogleGenAI,
  request: Omit<GenerateContentParameters, 'model'>
): Promise<string> {
  const attemptedModels: string[] = [];
  let lastError: unknown = null;

  for (const modelName of MODEL_FALLBACK_CHAIN) {
    attemptedModels.push(modelName);
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        ...request,
        config: {
          ...request.config,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = (response.text ?? '').trim();
      if (!text) {
        throw new Error(`Respons kosong dari model ${modelName}.`);
      }

      return text;
    } catch (error) {
      lastError = error;
      if (isAuthError(error)) {
        break;
      }
      console.warn(`Model ${modelName} gagal diakses, beralih ke model cadangan berikutnya.`, error);
    }
  }

  throw mapGeminiError(lastError, attemptedModels);
}

export async function generateBulletinDraft(params: {
  topic: string;
  audience: AudienceOption;
  tone: ToneOption;
  lengthOption: ArticleLengthOption;
}): Promise<GeneratedDraft> {
  const ai = createGeminiClient();
  const guide = LENGTH_GUIDANCE[params.lengthOption];

  const prompt = `Susunlah naskah Buletin Dakwah / kajian Islami berbahasa Indonesia yang santun, sahih, mendalam, dan siap cetak.

Topik/Tema Kajian: ${params.topic.trim()}
Target Pembaca: ${params.audience}
Nada Bahasa: ${params.tone}
Target Panjang Artikel: ${guide.wordTarget}

Panduan penyusunan:
1. "title": Judul artikel utama yang kuat, puitis namun lugas (maksimal 11 kata).
2. "subtitle": Pengantar singkat 1–2 kalimat (14–28 kata) yang merangkum urgensi tema.
3. "articleBody": Isi artikel sepanjang ${guide.wordTarget}. ${guide.structureRule} Jangan gunakan tanda markdown tebal/miring seperti ** atau * atau bullet list; tuliskan dalam prosa paragraf yang rapi dan sub-judul diawali "## ".
4. "arabicQuote": Satu kutipan ayat Al-Qur'an atau hadis sahih yang relevan dengan topik dalam tulisan Arab berharakat lengkap. Pastikan kutipan Arab benar dan akurat.
5. "quoteTranslation": Terjemahan bahasa Indonesia yang rapi dan mudah dipahami untuk kutipan dalil tersebut.
6. "quoteSource": Sumber rujukan yang jelas (contoh: "QS. Al-Hujurat: 12" atau "HR. Bukhari no. 6018").
7. "wisdomTitle": Judul singkat untuk kotak rubrik Pojok Hikmah (misalnya "Pojok Hikmah: Langkah Praktis").
8. "wisdomContent": Poin hikmah penutup yang singkat, hangat, dan mudah diamalkan pembaca (2–3 kalimat, sekitar 40–60 kata).`;

  const rawText = await generateWithModelFallback(ai, {
    contents: prompt,
    config: {
      systemInstruction:
        `Anda adalah redaktur dan penulis senior kajian dakwah Islami berbahasa Indonesia dengan pemahaman mendalam terhadap kaidah penulisan media cetak masjid dan adab dakwah Ahlus Sunnah. Penuhi target panjang tulisan (${guide.wordTarget}) secara utuh, bernas, tidak dangkal, dan tanpa simbol markdown tebal/miring (** atau *).`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'Judul utama artikel buletin dakwah.',
          },
          subtitle: {
            type: Type.STRING,
            description: 'Pengantar singkat di bawah judul utama.',
          },
          articleBody: {
            type: Type.STRING,
            description: `Isi artikel sepanjang ${guide.wordTarget}, dipisahkan \\n\\n, sub-judul diawali ## .`,
          },
          arabicQuote: {
            type: Type.STRING,
            description: 'Teks Arab Al-Quran atau Hadis terkait dengan harakat.',
          },
          quoteTranslation: {
            type: Type.STRING,
            description: 'Terjemahan bahasa Indonesia dari dalil.',
          },
          quoteSource: {
            type: Type.STRING,
            description: 'Rujukan surat/ayat atau perawi hadis.',
          },
          wisdomTitle: {
            type: Type.STRING,
            description: 'Judul kotak rubrik pojok hikmah.',
          },
          wisdomContent: {
            type: Type.STRING,
            description: 'Isi ringkas poin hikmah penutup.',
          },
        },
        required: [
          'title',
          'subtitle',
          'articleBody',
          'arabicQuote',
          'quoteTranslation',
          'quoteSource',
          'wisdomTitle',
          'wisdomContent',
        ],
      },
    },
  });

  return JSON.parse(rawText) as GeneratedDraft;
}

export async function continueBulletinDraft(params: {
  title: string;
  existingBody: string;
  audience: AudienceOption;
  tone: ToneOption;
  lengthOption: ArticleLengthOption;
  nextFocus?: string;
}): Promise<ContinuedSectionResult> {
  const ai = createGeminiClient();

  const existingHeadings = extractHeadings(params.existingBody);
  const tailExcerpt = params.existingBody.trim().slice(-2800);
  const targetWords =
    params.lengthOption === 'ringkas'
      ? '500 hingga 800 kata'
      : params.lengthOption === 'sedang'
        ? '900 hingga 1.300 kata'
        : '1.400 hingga 2.200 kata';

  const headingsSummary =
    existingHeadings.length > 0
      ? `Sub-judul yang SUDAH dibahas (JANGAN ulangi sub-judul atau isi bagian ini):\n- ${existingHeadings.join('\n- ')}`
      : 'Belum ada sub-judul pada teks sebelumnya.';

  const focusNote = params.nextFocus?.trim()
    ? `Arah / Fokus Khusus untuk Bagian Lanjutan Ini: ${params.nextFocus.trim()}`
    : 'Lanjutkan ke pembahasan/bab berikutnya yang paling logis dan memperkaya pemahaman pembaca (misalnya pendalaman makna, kisah teladan salaf/sahabat, tantangan zaman modern, atau amalan praktis).';

  const prompt = `Tugas Anda adalah MELANJUTKAN naskah buletin/kajian dakwah yang sedang disusun secara runtut ke bagian/bab berikutnya.

Judul Artikel: ${params.title || 'Kajian Dakwah'}
Target Pembaca: ${params.audience}
Nada Bahasa: ${params.tone}
Target Panjang Tambahan Bagian Ini: ${targetWords}

${headingsSummary}

Cuplikan Akhir Naskah Saat Ini (lanjutkan tepat setelah alur ini):
"""
${tailExcerpt}
"""

${focusNote}

ATURAN WAJIB:
1. JANGAN mengulang kalimat pembukaan, salam pembuka, judul artikel, ataupun mengulang poin yang sudah ditulis pada bagian sebelumnya.
2. Mulailah langsung dengan sub-judul bagian baru diawali "## " (contoh: "## Bagian Berikutnya: ..." atau sub-judul tematik yang melanjutkan penomoran/alur sebelumnya), lalu diikuti paragraf-paragraf lanjutan yang mengalir mulus dari paragraf terakhir di atas.
3. Tulis sepanjang ${targetWords} dalam 2–4 sub-judul baru dan beberapa paragraf mendalam (pisahkan antar paragraf dan sub-judul dengan dua baris baru \\n\\n).
4. Jangan gunakan simbol markdown tebal/miring (** atau *) atau bullet list.`;

  const rawText = await generateWithModelFallback(ai, {
    contents: prompt,
    config: {
      systemInstruction:
        `Anda adalah penulis senior kajian dakwah Islami berbahasa Indonesia yang sedang menyambung naskah buku/buletin kajian berseri. Hasilkan hanya bagian lanjutan terbaru sepanjang ${targetWords} tanpa mengulang isi yang sudah ada, dengan gaya bahasa konsisten dan bebas simbol markdown (** atau *).`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          continuationBody: {
            type: Type.STRING,
            description: `Teks bagian lanjutan baru sepanjang ${targetWords}, dimulai dengan sub-judul ## dan paragraf-paragraf lanjutan dipisahkan \\n\\n.`,
          },
        },
        required: ['continuationBody'],
      },
    },
  });

  return JSON.parse(rawText) as ContinuedSectionResult;
}

export async function condenseBulletinArticle(params: {
  title: string;
  subtitle: string;
  articleBody: string;
  paperSize: PaperSize;
}): Promise<CondensedResult> {
  const ai = createGeminiClient();

  const targetWordCount =
    params.paperSize === 'a5'
      ? '260 hingga 310 kata'
      : params.paperSize === 'f4'
        ? '340 hingga 400 kata'
        : '310 hingga 360 kata';

  const prompt = `Rapikan dan padatkan naskah buletin dakwah berikut agar muat sempurna di 1 halaman cetak tanpa kehilangan ruh pesan, dalil, atau alur paragrafnya.

Judul Saat Ini: ${params.title}
Pengantar Saat Ini: ${params.subtitle}
Isi Artikel Saat Ini:
${params.articleBody}

Instruksi:
1. Pertahankan inti pesan dakwah, kehangatan bahasa, dan ketepatan makna.
2. Padatkan panjang "articleBody" menjadi sekitar ${targetWordCount} dalam 3 paragraf yang mengalir rapi (pisahkan antar paragraf dengan \\n\\n, boleh mempertahankan maksimal 1 sub-judul diawali "## ").
3. Jangan gunakan tanda markdown seperti ** atau *.
4. Kembalikan juga "subtitle" yang ringkas (1 kalimat padat, 10-18 kata) dan "title" yang tetap kuat.`;

  const rawText = await generateWithModelFallback(ai, {
    contents: prompt,
    config: {
      systemInstruction:
        'Anda adalah penyunting senior media cetak dakwah yang ahli memadatkan naskah panjang menjadi edisi buletin yang padat, bernas, dan pas dengan ruang kolom cetak.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'Judul artikel yang rapi.',
          },
          subtitle: {
            type: Type.STRING,
            description: 'Pengantar singkat 1 kalimat.',
          },
          articleBody: {
            type: Type.STRING,
            description: 'Isi artikel yang telah dirapikan dan dipadatkan.',
          },
        },
        required: ['title', 'subtitle', 'articleBody'],
      },
    },
  });

  return JSON.parse(rawText) as CondensedResult;
}
