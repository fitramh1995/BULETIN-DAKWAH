import { GenerateContentParameters, GoogleGenAI, Type } from '@google/genai';
import { AudienceOption, PaperSize, ToneOption } from '../types/bulletin';

// Urutan model Gemini Flash terbaru yang kompatibel dengan @google/genai beserta cadangan otomatis
const MODEL_FALLBACK_CHAIN = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;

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

export interface CondensedResult {
  title: string;
  subtitle: string;
  articleBody: string;
}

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
      'Kunci API Gemini belum dikonfigurasi. Tambahkan VITE_GEMINI_API_KEY pada pengaturan environment Vercel atau file .env Anda.'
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

  if (lower.includes('kunci api gemini belum dikonfigurasi')) {
    return new Error(rawMessage);
  }

  return new Error(
    'Terjadi kendala saat menghubungi layanan Gemini API. Periksa koneksi internet dan kunci API Anda.'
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
      });

      const text = (response.text ?? '').trim();
      if (!text) {
        throw new Error(`Respons kosong dari model ${modelName}.`);
      }

      return text;
    } catch (error) {
      lastError = error;
      // Jika kesalahan kunci API/otorisasi, langsung hentikan tanpa mencoba model cadangan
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
}): Promise<GeneratedDraft> {
  const ai = createGeminiClient();

  const prompt = `Susunlah draf lengkap Buletin Dakwah Jumat / kajian mingguan berbahasa Indonesia yang santun, sahih, dan siap cetak.

Topik/Tema Kajian: ${params.topic.trim()}
Target Pembaca: ${params.audience}
Nada Bahasa: ${params.tone}

Panduan penyusunan:
1. "title": Judul artikel utama yang kuat, puitis namun lugas (maksimal 9 kata).
2. "subtitle": Pengantar singkat 1 kalimat (12-22 kata) yang merangkum urgensi tema.
3. "articleBody": Isi artikel utama sekitar 350 hingga 430 kata, dibagi menjadi 3 sampai 4 paragraf utuh yang dipisahkan oleh dua baris baru (\\n\\n). Boleh menyisipkan 1 atau 2 sub-judul singkat di antara paragraf dengan format diawali "## " (contoh: "## Menjaga Keberkahan Hati"). Jangan pakai format markdown lain seperti ** atau *.
4. "arabicQuote": Satu kutipan ayat Al-Qur'an atau hadis sahih yang relevan dengan topik dalam tulisan Arab berharakat lengkap. Pastikan kutipan Arab benar dan akurat.
5. "quoteTranslation": Terjemahan bahasa Indonesia yang rapi dan mudah dipahami untuk kutipan dalil tersebut.
6. "quoteSource": Sumber rujukan yang jelas (contoh: "QS. Al-Hujurat: 12" atau "HR. Bukhari no. 6018").
7. "wisdomTitle": Judul singkat untuk kotak rubrik Pojok Hikmah (misalnya "Pojok Hikmah: Tiga Langkah Praktis").
8. "wisdomContent": Poin hikmah penutup yang singkat, hangat, dan mudah diamalkan pembaca (2-3 kalimat, sekitar 35-55 kata).`;

  const rawText = await generateWithModelFallback(ai, {
    contents: prompt,
    config: {
      systemInstruction:
        'Anda adalah redaktur ahli buletin dakwah Islami berbahasa Indonesia dengan pemahaman mendalam terhadap kaidah penulisan media cetak masjid, adab dakwah Ahlus Sunnah, serta kerapian tata letak satu halaman cetak. Tulis seluruh teks dalam bahasa Indonesia yang baku, mengalir, dan menyentuh hati tanpa simbol markdown tebal/miring.',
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
            description:
              'Isi artikel utama 350-430 kata dalam 3-4 paragraf dipisahkan \\n\\n, opsional sub-judul diawali ## .',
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

  const prompt = `Rapikan dan padatkan naskah buletin dakwah berikut agar muat sempurna di halaman cetak tanpa kehilangan ruh pesan, dalil, atau alur paragrafnya.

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
