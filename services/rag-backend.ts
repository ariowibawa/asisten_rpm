import 'server-only';
import { getRAGConfig } from '@/lib/rag-config';
import type { CapaianPembelajaran } from '@/types';

export interface RAGSourceDocument {
  title: string;
  url: string;
}

export interface OfficialCPResult {
  recommendations: CapaianPembelajaran[];
  sourceDocuments: RAGSourceDocument[];
}

const OFFICIAL_HOSTS = ['kurikulum.kemdikbud.go.id', 'kemendikdasmen.go.id'];

function getOfficialSource(value: unknown): RAGSourceDocument | null {
  if (typeof value === 'string') value = { url: value };
  if (!value || typeof value !== 'object') return null;
  const source = value as Record<string, unknown>;
  const rawUrl = source.url ?? source.source_url ?? source.document_url;
  if (typeof rawUrl !== 'string') return null;

  try {
    const url = new URL(rawUrl);
    if (url.protocol !== 'https:' || !OFFICIAL_HOSTS.some(host => url.hostname.toLowerCase() === host || url.hostname.toLowerCase().endsWith(`.${host}`))) return null;
    const title = source.title ?? source.source_title ?? source.document_title;
    return { title: typeof title === 'string' && title.trim() ? title.trim() : 'Dokumen CP resmi', url: url.toString() };
  } catch {
    return null;
  }
}

function normalizeSubject(value: string): string {
  const normalized = value.toLocaleLowerCase('id-ID').replace(/[^a-z0-9]/g, '');
  if (['ips', 'ilmupengetahuansosial'].includes(normalized)) return 'ips';
  if (['ipa', 'ilmupengetahuanalam'].includes(normalized)) return 'ipa';
  if (['pkn', 'ppkn', 'pendidikankewarganegaraan', 'pendidikanpancasila'].includes(normalized)) return 'pkn';
  if (['pjok', 'pendidikanjasmaniolahragadankesehatan'].includes(normalized)) return 'pjok';
  return normalized;
}

export async function queryOfficialCP(input: {
  mataPelajaran: string;
  tingkatKelas: number;
  keyword?: string;
}): Promise<OfficialCPResult> {
  const config = getRAGConfig();
  if (!config.enabled || !config.apiEndpoint) throw new Error('Layanan RAG belum dikonfigurasi.');

  let endpoint: URL;
  try {
    endpoint = new URL(config.apiEndpoint);
  } catch {
    throw new Error('RAG_API_ENDPOINT bukan URL yang valid.');
  }
  if (!['https:', 'http:'].includes(endpoint.protocol) || (endpoint.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(endpoint.hostname))) {
    throw new Error('RAG_API_ENDPOINT harus menggunakan HTTPS (HTTP hanya diizinkan untuk localhost).');
  }

  const phase = 'D';
  const query = [input.mataPelajaran, `Fase ${phase}`, `kelas ${input.tingkatKelas}`, input.keyword].filter(Boolean).join(' ');
  const headers = new Headers({ 'Content-Type': 'application/json', 'Accept': 'application/json' });
  if (config.apiKey) headers.set('Authorization', `Bearer ${config.apiKey}`);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      query,
      subject: input.mataPelajaran,
      grade: input.tingkatKelas,
      phase,
      top_k: config.maxRecommendations,
    }),
    signal: AbortSignal.timeout(config.timeout),
  });
  if (!response.ok) throw new Error(`RAG service returned HTTP ${response.status}.`);

  const payload = await response.json() as { results?: unknown; recommendations?: unknown };
  const rawResults = payload.results ?? payload.recommendations;
  if (!Array.isArray(rawResults)) throw new Error('Respons RAG tidak memiliki array results.');

  const sourceDocuments = new Map<string, RAGSourceDocument>();
  const recommendations: CapaianPembelajaran[] = [];
  for (const raw of rawResults.slice(0, config.maxRecommendations)) {
    if (!raw || typeof raw !== 'object') throw new Error('Item rekomendasi RAG tidak valid.');
    const item = raw as Record<string, unknown>;
    const description = item.deskripsi ?? item.description ?? item.text;
    if (typeof description !== 'string' || !description.trim()) throw new Error('Rekomendasi RAG tidak memiliki deskripsi CP.');

    const phaseValue = item.fase ?? item.phase;
    if (phaseValue && !/^(?:fase\s*)?d\b/i.test(String(phaseValue).trim())) continue;

    const itemSubject = item.mataPelajaran ?? item.subject;
    if (typeof itemSubject === 'string' && normalizeSubject(itemSubject) !== normalizeSubject(input.mataPelajaran)) continue;

    const officialSource = getOfficialSource(item.source ?? item.source_document ?? item);
    if (!officialSource) throw new Error('Hasil RAG tidak menyertakan tautan sumber resmi Kemdikbud yang valid.');
    sourceDocuments.set(officialSource.url, officialSource);

    recommendations.push({
      id: String(item.id ?? `cp-rag-${recommendations.length + 1}`),
      kode: String(item.kode ?? item.code ?? 'CP'),
      deskripsi: description.trim(),
      fase: 'Fase D',
      mataPelajaran: input.mataPelajaran,
      tingkatKelas: input.tingkatKelas,
    });
  }

  return { recommendations, sourceDocuments: [...sourceDocuments.values()] };
}
