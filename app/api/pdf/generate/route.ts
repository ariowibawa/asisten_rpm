import { NextRequest, NextResponse } from 'next/server';
import { chromium } from 'playwright';
import type { SemesterDocument, GuruIdentity } from '@/types';


function generateFilename(guru: GuruIdentity): string {
  const safePart = (value: string) => value.trim().replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'dokumen';
  return `${safePart(guru.namaGuru)}_${safePart(guru.mataPelajaran)}_${guru.tingkatKelas}_${guru.semester}.pdf`;
}

function isSemesterDocument(value: unknown): value is SemesterDocument {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<SemesterDocument>;
  return typeof candidate.content === 'string'
    && !!candidate.formData
    && !!candidate.formData.guru
    && typeof candidate.formData.guru.namaGuru === 'string'
    && typeof candidate.formData.guru.mataPelajaran === 'string';
}

export async function POST(request: NextRequest) {
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;

  try {
    const body: unknown = await request.json();
    const document = (body as { document?: unknown } | null)?.document;

    if (!isSemesterDocument(document)) {
      return NextResponse.json({ error: 'Dokumen tidak valid atau belum lengkap.' }, { status: 400 });
    }

    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
    });
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      deviceScaleFactor: 1,
    });
    await page.setContent(document.content, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.emulateMedia({ media: 'print' });
    await page.addStyleTag({ content: `
      @page { size: A4; margin: 18mm 16mm; }
      html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      body { box-sizing: border-box; padding: 0 !important; margin: 0 !important; }
      table { break-inside: auto; }
      tr, img { break-inside: avoid; }
      h1, h2, h3 { break-after: avoid; }
      .section, .signature-section, .signature-box { break-inside: avoid; }
      .signature-section { page-break-inside: avoid; }
    ` });
    await page.evaluate(() => window.document.fonts.ready);

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
      margin: { top: '18mm', right: '16mm', bottom: '18mm', left: '16mm' },
    });
    const pdfBuffer = Buffer.from(pdf);
    const signature = pdfBuffer.subarray(0, 5).toString('ascii');
    const trailer = pdfBuffer.subarray(Math.max(0, pdfBuffer.length - 2048)).toString('latin1');

    if (signature !== '%PDF-' || !trailer.includes('%%EOF')) {
      throw new Error('PDF renderer returned an invalid PDF file.');
    }

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Length': String(pdfBuffer.length),
        'Content-Disposition': `attachment; filename="${generateFilename(document.formData.guru)}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    return NextResponse.json(
      { error: 'Gagal menghasilkan PDF. Pastikan browser Chromium tersedia di server, lalu coba lagi.' },
      { status: 500 },
    );
  } finally {
    await browser?.close();
  }
}

