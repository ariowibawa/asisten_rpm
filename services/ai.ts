import type { FormData, SemesterDocument } from '@/types';
import { API_ENDPOINTS } from '@/constants';

export interface AIGenerationOptions {
  formData: FormData;
  sessionId: string;
}

export interface AIEnhancementOptions {
  documentId: string;
  documentContent?: string;
  section?: string;
  enhanceFull?: boolean;
  sessionId: string;
}

// API Client Functions (for client-side usage via API routes)
// These maintain backwards compatibility with existing components
// ============================================================

async function requestDocumentAPI<T>(endpoint: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Koneksi internet terputus. Periksa koneksi Anda, lalu coba lagi.');
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.error || payload?.message || 'Layanan AI gagal memproses permintaan. Silakan coba lagi.');
  }
  if (!payload || typeof payload !== 'object') {
    throw new Error('Respons layanan AI tidak sesuai format. Silakan coba lagi.');
  }
  return payload as T;
}

/**
 * Client-side function to call document generation API
 * This handles quota check and decrement on the server side
 * Use this for client-side document generation (calls /api/document/generate)
 */
export async function generateDocument(options: AIGenerationOptions): Promise<{
  document: SemesterDocument;
  quotaRemaining: number;
  quotaResetAt?: string;
}> {
  return requestDocumentAPI(API_ENDPOINTS.DOCUMENT_GENERATE, options);
}

/**
 * Client-side function to call document enhancement API
 * Use this for client-side document enhancement (calls /api/document/enhance)
 */
export async function enhanceDocument(options: AIEnhancementOptions): Promise<{
  enhanced: string;
  quotaRemaining: number;
  quotaResetAt?: string;
}> {
  // If documentContent is provided, include it in the request
  const requestBody = {
    documentId: options.documentId,
    section: options.section,
    enhanceFull: options.enhanceFull,
    sessionId: options.sessionId,
    documentContent: options.documentContent,
  };

  return requestDocumentAPI(API_ENDPOINTS.DOCUMENT_ENHANCE, requestBody);
}

/**
 * Convenience function for section enhancement via API
 */
export async function enhanceSection(
  documentId: string,
  section: string,
  sessionId: string,
  documentContent: string
): Promise<{ enhanced: string; quotaRemaining: number }> {
  return enhanceDocument({
    documentId,
    documentContent,
    section,
    enhanceFull: false,
    sessionId,
  });
}

/**
 * Convenience function for full document enhancement via API
 */
export async function enhanceFullDocument(
  documentId: string,
  sessionId: string,
  documentContent: string
): Promise<{ enhanced: string; quotaRemaining: number }> {
  return enhanceDocument({
    documentId,
    documentContent,
    enhanceFull: true,
    sessionId,
  });
}



// ============================================================
// Utility: Parse AI response into document sections
// ============================================================

export interface DocumentSection {
  title: string;
  content: string;
  order: number;
}

/**
 * Parse AI-generated HTML content into structured sections
 */
export function parseDocumentSections(htmlContent: string): DocumentSection[] {
  const sectionTitles = [
    'Halaman Judul',
    'Identitas Guru',
    'Kalender Pendidikan',
    'Struktur Kurikulum',
    'Capaian Pembelajaran',
    'Tujuan Pembelajaran',
    'Materi Pembelajaran',
    'Metode Pembelajaran',
    'Media Pembelajaran',
    'Sumber Belajar',
    'Karakteristik Peserta Didik',
    'Desain Pembelajaran Mendalam',
    'Rencana Penilaian',
    'Ruang Tanda Tangan',
  ];

  const headings = [...htmlContent.matchAll(/<h[2-3]\b[^>]*>[\s\S]*?<\/h[2-3]>/gi)];
  const sections: DocumentSection[] = [];

  headings.forEach((heading, index) => {
    const headingText = heading[0].replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ').replace(/\s+/g, ' ').trim().toLocaleLowerCase('id-ID');
    const title = sectionTitles.find(candidate => headingText.includes(candidate.toLocaleLowerCase('id-ID')));
    if (!title) return;

    const start = heading.index!;
    const nextSection = headings.slice(index + 1).find(nextHeading => {
      const text = nextHeading[0].replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ').replace(/\s+/g, ' ').trim().toLocaleLowerCase('id-ID');
      return sectionTitles.some(candidate => text.includes(candidate.toLocaleLowerCase('id-ID')));
    });
    const end = nextSection?.index ?? htmlContent.length;
    sections.push({ title, content: htmlContent.slice(start, end).trim(), order: sectionTitles.indexOf(title) + 1 });
  });

  return sections;
}

/**
 * Extract plain text from HTML for editing
 */
export function htmlToPlainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Convert plain text to basic HTML paragraphs
 */
export function plainTextToHtml(text: string): string {
  return text
    .split('\n\n')
    .map(para => `<p>${para.replace(/\n/g, '<br>')}</p>`)
    .join('\n');
}
