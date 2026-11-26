import type { SemesterDocument, GuruIdentity } from '@/types';
import { API_ENDPOINTS } from '@/constants';

export interface PDFGenerationOptions {
  document: SemesterDocument;
}

export interface PDFGenerationResult {
  blob: Blob;
  filename: string;
}

function generateFilename(guru: GuruIdentity): string {
  const safePart = (value: string) => value.trim().replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'dokumen';
  return `${safePart(guru.namaGuru)}_${safePart(guru.mataPelajaran)}_${guru.tingkatKelas}_${guru.semester}.pdf`;
}

async function isValidPDF(blob: Blob): Promise<boolean> {
  if (blob.size < 20) return false;

  const bytes = new Uint8Array(await blob.arrayBuffer());
  const header = new TextDecoder('ascii').decode(bytes.subarray(0, 5));
  const tail = new TextDecoder('ascii').decode(bytes.subarray(Math.max(0, bytes.length - 2048)));
  return header === '%PDF-' && tail.includes('%%EOF');
}

export async function generatePDF(options: PDFGenerationOptions): Promise<PDFGenerationResult> {
  let response: Response;
  try {
    response = await fetch(API_ENDPOINTS.PDF_GENERATE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(options),
    });
  } catch {
    throw new Error('Koneksi internet terputus. Periksa koneksi Anda, lalu coba lagi.');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error || error?.message || 'Gagal menghasilkan PDF.');
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/pdf')) {
    throw new Error('Server tidak mengembalikan file PDF. Silakan coba lagi.');
  }

  const blob = await response.blob();
  if (!(await isValidPDF(blob))) {
    throw new Error('File yang diterima bukan PDF yang valid. Silakan coba lagi.');
  }

  return {
    blob,
    filename: generateFilename(options.document.formData.guru),
  };
}

export function downloadPDF(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
