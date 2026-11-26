import { NextRequest, NextResponse } from 'next/server';
import { attachQuotaCookies, readQuotaState } from '@/lib/quota-state';

export async function GET(request: NextRequest) {
  try {
    const state = readQuotaState(request);
    const response = NextResponse.json({
      sessionId: state.sessionId,
      quota: { remaining: state.remaining, resetAt: state.resetAt.toISOString() },
    });
    return attachQuotaCookies(response, state);
  } catch (error) {
    console.error('Session configuration error:', error);
    return NextResponse.json({ error: 'Sesi kuota belum dikonfigurasi dengan aman di server.' }, { status: 503 });
  }
}

export async function POST() {
  return NextResponse.json({ error: 'Kuota tidak dapat direset melalui API.' }, { status: 405 });
}
