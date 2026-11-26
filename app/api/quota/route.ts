import { NextRequest, NextResponse } from 'next/server';
import { attachQuotaCookies, consumeQuota, readQuotaState } from '@/lib/quota-state';

export async function GET(request: NextRequest) {
  try {
    const state = readQuotaState(request);
    return attachQuotaCookies(NextResponse.json({ remaining: state.remaining, resetAt: state.resetAt.toISOString() }), state);
  } catch (error) {
    console.error('Quota configuration error:', error);
    return NextResponse.json({ error: 'Kuota belum dikonfigurasi dengan aman di server.' }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const result = consumeQuota(request);
    const response = NextResponse.json({
      remaining: result.state.remaining,
      resetAt: result.state.resetAt.toISOString(),
      success: result.success,
      ...(result.success ? {} : { message: 'Kuota AI hari ini telah habis.' }),
    }, { status: result.success ? 200 : 429 });
    return attachQuotaCookies(response, result.state);
  } catch (error) {
    console.error('Quota configuration error:', error);
    return NextResponse.json({ error: 'Kuota belum dikonfigurasi dengan aman di server.' }, { status: 503 });
  }
}
