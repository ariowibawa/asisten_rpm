import type { CapaianPembelajaran } from '@/types';
import { API_ENDPOINTS } from '@/constants';

export interface RAGQueryOptions {
  mataPelajaran: string;
  tingkatKelas: number;
  semester?: string;
  keyword?: string;
}

export interface RAGSourceDocument {
  title: string;
  url: string;
}

export interface CPRecommendationsResult {
  recommendations: CapaianPembelajaran[];
  source: 'official-rag' | 'demo';
  sourceLabel: string;
  warning?: string;
  sourceDocuments: RAGSourceDocument[];
}

export class RAGError extends Error {
  constructor(message: string, public code: 'CONNECTION_ERROR' | 'API_ERROR' | 'TIMEOUT_ERROR' | 'PARSE_ERROR' | 'UNKNOWN_ERROR', public retryable = true) {
    super(message);
    this.name = 'RAGError';
  }
}

export const RAG_ERROR_MESSAGES = {
  CONNECTION_ERROR: 'Tidak dapat terhubung ke layanan rekomendasi. Silakan coba lagi.',
  API_ERROR: 'Layanan RAG gagal memvalidasi hasil atau sumber CP. Silakan input CP secara manual.',
  TIMEOUT_ERROR: 'Layanan rekomendasi tidak merespons. Silakan coba lagi.',
  PARSE_ERROR: 'Respons layanan rekomendasi tidak sesuai format.',
  UNKNOWN_ERROR: 'Terjadi kesalahan saat mengambil rekomendasi CP.',
  FALLBACK_MESSAGE: 'Terjadi kesalahan saat mengambil rekomendasi CP. Silakan input manual CP.',
} as const;

async function requestRecommendations(options: RAGQueryOptions): Promise<CPRecommendationsResult> {
  const response = await fetch(API_ENDPOINTS.CP_RECOMMEND, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new RAGError(payload?.message || payload?.error || RAG_ERROR_MESSAGES.API_ERROR, 'API_ERROR', response.status >= 500);
  }
  if (!payload || !Array.isArray(payload.recommendations) || !['official-rag', 'demo'].includes(payload.source)) {
    throw new RAGError(RAG_ERROR_MESSAGES.PARSE_ERROR, 'PARSE_ERROR', false);
  }
  return {
    recommendations: payload.recommendations,
    source: payload.source,
    sourceLabel: payload.sourceLabel || (payload.source === 'demo' ? 'DATA CONTOH LOKAL — BUKAN CP RESMI' : 'Sumber RAG resmi'),
    warning: payload.warning,
    sourceDocuments: Array.isArray(payload.sourceDocuments) ? payload.sourceDocuments : [],
  };
}

export async function getCPRecommendations(options: RAGQueryOptions): Promise<CapaianPembelajaran[]> {
  return (await requestRecommendations(options)).recommendations;
}

export async function getCPRecommendationsWithErrorHandling(
  options: RAGQueryOptions,
): Promise<{ success: true } & CPRecommendationsResult | { success: false; error: RAGError }> {
  try {
    return { success: true, ...await requestRecommendations(options) };
  } catch (error) {
    if (error instanceof RAGError) return { success: false, error };
    const timeout = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    return { success: false, error: new RAGError(timeout ? RAG_ERROR_MESSAGES.TIMEOUT_ERROR : RAG_ERROR_MESSAGES.CONNECTION_ERROR, timeout ? 'TIMEOUT_ERROR' : 'CONNECTION_ERROR') };
  }
}

export async function getCPRecommendationsLocal(options: RAGQueryOptions): Promise<CapaianPembelajaran[]> {
  return getCPRecommendations(options);
}

export async function searchCPByKeyword(mataPelajaran: string, tingkatKelas: number, keyword: string): Promise<CapaianPembelajaran[]> {
  return getCPRecommendations({ mataPelajaran, tingkatKelas, keyword });
}

export async function getAllCPData(): Promise<CapaianPembelajaran[]> {
  return getCPRecommendations({ mataPelajaran: 'all', tingkatKelas: 0 });
}
