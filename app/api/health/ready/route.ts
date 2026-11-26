import { existsSync } from 'node:fs';
import { NextResponse } from 'next/server';
import { chromium } from 'playwright';
import { isLLMConfigured } from '@/services/llm-client';
import { isRAGEnabled } from '@/lib/rag-config';

export async function GET() {
  let pdfBinaryFound = false;
  try {
    pdfBinaryFound = existsSync(chromium.executablePath());
  } catch {
    pdfBinaryFound = false;
  }

  const checks = {
    llmConfigured: isLLMConfigured(),
    quotaSecretConfigured: process.env.NODE_ENV !== 'production' || (process.env.QUOTA_SECRET?.length ?? 0) >= 32,
    officialRagConfigured: isRAGEnabled(),
    pdfChromiumBinaryFound: pdfBinaryFound,
  };
  const ready = Object.values(checks).every(Boolean);

  return NextResponse.json({
    status: ready ? 'ready' : 'not_ready',
    checks,
    note: 'Pemeriksaan ini memvalidasi konfigurasi dan keberadaan Chromium; tidak memanggil model atau layanan RAG.',
  }, { status: ready ? 200 : 503, headers: { 'Cache-Control': 'no-store' } });
}
