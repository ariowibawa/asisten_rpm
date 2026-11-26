import { NextRequest, NextResponse } from 'next/server';
import { attachQuotaCookies, consumeQuota, readQuotaState } from '@/lib/quota-state';
import { validateFormDataForDocument } from '@/services/document-template';
import { generateSemesterPlan } from '@/services/llm-workflows';
import { isLLMConfigured } from '@/services/llm-client';
import type { FormData } from '@/types';

function isFormData(value: unknown): value is FormData {
  if (!value || typeof value !== 'object') return false;
  const data = value as Partial<FormData>;
  return !!data.guru && !!data.komponen && !!data.karakteristik && !!data.desain && Array.isArray(data.cpList);
}

export async function POST(request: NextRequest) {
  const currentQuota = readQuotaState(request);
  try {
    const body = await request.json() as { formData?: unknown; sessionId?: string };
    if (!isFormData(body.formData)) {
      return NextResponse.json({ error: 'Data formulir tidak lengkap atau tidak valid.' }, { status: 400 });
    }

    const validation = validateFormDataForDocument(body.formData);
    if (!validation.valid) {
      return NextResponse.json({ error: `Mohon lengkapi data berikut: ${validation.errors.join(', ')}.` }, { status: 400 });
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

    const document = await generateSemesterPlan(body.formData, currentQuota.sessionId);
    const quota = consumeQuota(request);
    const response = NextResponse.json({
      document,
      quotaRemaining: quota.state.remaining,
      quotaResetAt: quota.state.resetAt.toISOString(),
    });
    return attachQuotaCookies(response, quota.state);
  } catch (error) {
    console.error('Error generating document:', error);
    const response = NextResponse.json(
      {
        error: 'AI gagal menyusun dokumen. Periksa koneksi dan konfigurasi layanan AI, lalu coba lagi.',
        quotaRemaining: currentQuota.remaining,
        quotaResetAt: currentQuota.resetAt.toISOString(),
      },
      { status: 502 },
    );
    return attachQuotaCookies(response, currentQuota);
  }
}
