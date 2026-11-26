import { NextResponse } from 'next/server';
import { getRAGConfig } from '@/lib/rag-config';
import { queryOfficialCP } from '@/services/rag-backend';

export async function GET() {
  const config = getRAGConfig();
  if (!config.enabled || !config.apiEndpoint) {
    return NextResponse.json({ status: 'demo', configured: false, message: 'RAG sumber resmi belum dikonfigurasi.' }, { status: 503 });
  }

  try {
    const result = await queryOfficialCP({ mataPelajaran: 'IPS', tingkatKelas: 7, keyword: 'Capaian Pembelajaran fase D' });
    const sourceVerified = result.sourceDocuments.length > 0;
    return NextResponse.json({
      status: sourceVerified ? 'connected' : 'no_official_sources',
      configured: true,
      returnedRecommendations: result.recommendations.length,
      sourceDocuments: result.sourceDocuments,
      message: sourceVerified ? 'Layanan merespons dan mengembalikan tautan dari domain resmi Kemdikbud.' : 'Layanan merespons, tetapi belum memberikan tautan sumber dari domain resmi Kemdikbud.',
    }, { status: sourceVerified ? 200 : 502 });
  } catch (error) {
    console.error('RAG status probe failed:', error);
    return NextResponse.json({ status: 'error', configured: true, message: 'Layanan RAG atau validasi sumber resminya gagal.' }, { status: 502 });
  }
}
