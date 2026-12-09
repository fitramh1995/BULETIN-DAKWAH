import {
  ArticleLengthOption,
  AudienceOption,
  PaperSize,
  ToneOption,
} from '../types/bulletin';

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

async function postJson<TResponse>(url: string, body: unknown): Promise<TResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => ({}))) as TResponse & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(
      payload.error || 'Terjadi kendala saat menghubungi layanan penulisan di server.'
    );
  }

  return payload;
}

export async function generateBulletinDraft(params: {
  topic: string;
  audience: AudienceOption;
  tone: ToneOption;
  lengthOption: ArticleLengthOption;
}): Promise<GeneratedDraft> {
  return postJson<GeneratedDraft>('/api/bulletin/generate', params);
}

export async function continueBulletinDraft(params: {
  title: string;
  existingBody: string;
  audience: AudienceOption;
  tone: ToneOption;
  lengthOption: ArticleLengthOption;
  nextFocus?: string;
}): Promise<ContinuedSectionResult> {
  return postJson<ContinuedSectionResult>('/api/bulletin/continue', params);
}

export async function condenseBulletinArticle(params: {
  title: string;
  subtitle: string;
  articleBody: string;
  paperSize: PaperSize;
}): Promise<CondensedResult> {
  return postJson<CondensedResult>('/api/bulletin/condense', params);
}
