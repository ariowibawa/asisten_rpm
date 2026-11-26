import { NextRequest, NextResponse } from 'next/server';
import { attachQuotaCookies, consumeQuota, readQuotaState } from '@/lib/quota-state';
import { enhanceSemesterPlan } from '@/services/llm-workflows';
import { isLLMConfigured } from '@/services/llm-client';

export async function POST(request: NextRequest) {
  const currentQuota = readQuotaState(request);
  try {
    const body = await request.json() as {
      documentId?: string;
      documentContent?: string;
      section?: string;
      enhanceFull?: boolean;
      sessionId?: string;
    };

    if (!body.documentId || typeof body.documentContent !== 'string' || !body.documentContent.trim()) {
      return NextResponse.json({ error: 'Dokumen yang akan disempurnakan wajib disertakan.' }, { status: 400 });
    }
    if (body.documentContent.length > 150_000) {
      return NextResponse.json({ error: 'Ukuran dokumen terlalu besar untuk disempurnakan.' }, { status: 413 });
    }
    if (!body.enhanceFull && !body.section?.trim()) {
      return NextResponse.json({ error: 'Pilih bagian dokumen yang akan disempurnakan.' }, { status: 400 });
    }
    if (!isLLMConfigured()) {
      return NextResponse.json({ error: 'Layanan AI belum dikonfigurasi. Periksa LLM_PROVIDER, LLM_MODEL, dan API key server.' }, { status: 503 });
    }

    if (currentQuota.remaining <= 0) {
      const response = NextResponse.json({
        error: 'Kuota AI hari ini telah habis.',
        quotaRemaining: 0,
        quotaResetAt: currentQuota.resetAt.toISOString(),
        quotaExhausted: true,
      }, { status: 429 });
      return attachQuotaCookies(response, currentQuota);
    }

    const enhanced = await enhanceSemesterPlan(body.documentContent, body.section, body.enhanceFull);
    const quota = consumeQuota(request);
    const response = NextResponse.json({
      enhanced,
      quotaRemaining: quota.state.remaining,
      quotaResetAt: quota.state.resetAt.toISOString(),
    });
    return attachQuotaCookies(response, quota.state);
  } catch (error) {
    console.error('Error enhancing document:', error);
    const message = error instanceof Error && error.message
      ? error.message
      : 'AI gagal menyempurnakan dokumen. Periksa koneksi dan konfigurasi layanan AI, lalu coba lagi.';
    const response = NextResponse.json(
      {
        error: message,
        quotaRemaining: currentQuota.remaining,
        quotaResetAt: currentQuota.resetAt.toISOString(),
      },
      { status: 502 },
    );
    return attachQuotaCookies(response, currentQuota);
  }
}
