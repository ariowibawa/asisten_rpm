import 'server-only';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { DAILY_QUOTA, QUOTA_RESET_HOURS } from '@/constants';

export const QUOTA_COOKIE = 'ai_rpm_quota';
export const SESSION_COOKIE = 'sessionId';

export interface DurableQuotaState {
  sessionId: string;
  remaining: number;
  resetAt: Date;
}

export interface QuotaConsumption {
  success: boolean;
  state: DurableQuotaState;
}

function getSigningSecret(): string {
  const configured = process.env.QUOTA_SECRET;
  if (configured && configured.length >= 32) return configured;
  if (process.env.NODE_ENV !== 'production') return 'local-development-quota-secret-change-before-deploy';
  throw new Error('QUOTA_SECRET must be configured with at least 32 characters.');
}

function createSessionId(): string {
  return `session_${randomUUID()}`;
}

function createFreshState(sessionId: string, now = Date.now()): DurableQuotaState {
  return { sessionId, remaining: DAILY_QUOTA, resetAt: new Date(now + QUOTA_RESET_HOURS * 60 * 60 * 1000) };
}

function signPayload(payload: string): string {
  return createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
}

function encodeState(state: DurableQuotaState): string {
  const payload = Buffer.from(JSON.stringify({
    sessionId: state.sessionId,
    remaining: state.remaining,
    resetAt: state.resetAt.getTime(),
  })).toString('base64url');
  return `${payload}.${signPayload(payload)}`;
}

function decodeState(value: string | undefined, sessionId: string): DurableQuotaState | null {
  if (!value) return null;
  const [payload, signature, extra] = value.split('.');
  if (!payload || !signature || extra) return null;

  try {
    const expected = Buffer.from(signPayload(payload));
    const received = Buffer.from(signature);
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sessionId?: unknown;
      remaining?: unknown;
      resetAt?: unknown;
    };
    if (data.sessionId !== sessionId || !Number.isInteger(data.remaining) || Number(data.remaining) < 0 || Number(data.remaining) > DAILY_QUOTA || typeof data.resetAt !== 'number') return null;
    if (data.resetAt <= Date.now()) return null;
    return { sessionId, remaining: Number(data.remaining), resetAt: new Date(data.resetAt) };
  } catch {
    return null;
  }
}

export function readQuotaState(request: NextRequest): DurableQuotaState {
  const existingSessionId = request.cookies.get(SESSION_COOKIE)?.value;
  const sessionId = existingSessionId && /^session_[a-zA-Z0-9-]{8,80}$/.test(existingSessionId)
    ? existingSessionId
    : createSessionId();
  return decodeState(request.cookies.get(QUOTA_COOKIE)?.value, sessionId) ?? createFreshState(sessionId);
}

export function consumeQuota(request: NextRequest): QuotaConsumption {
  const state = readQuotaState(request);
  if (state.remaining <= 0) return { success: false, state };
  return { success: true, state: { ...state, remaining: state.remaining - 1 } };
}

export function attachQuotaCookies(response: NextResponse, state: DurableQuotaState): NextResponse {
  const maxAge = Math.max(0, Math.floor((state.resetAt.getTime() - Date.now()) / 1000));
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
  response.cookies.set(SESSION_COOKIE, state.sessionId, cookieOptions);
  response.cookies.set(QUOTA_COOKIE, encodeState(state), cookieOptions);
  return response;
}
