import { NextRequest, NextResponse } from 'next/server';
import type { CapaianPembelajaran } from '@/types';
import { getRAGConfig } from '@/lib/rag-config';
import { queryOfficialCP } from '@/services/rag-backend';
import { attachQuotaCookies, consumeQuota, readQuotaState } from '@/lib/quota-state';

/**
 * Mock CP data for all SMP subjects
 * 
 * This is the default data source that aligns with Requirement 16.3:
 * "THE System SHALL tidak menyimpan data pribadi ke server eksternal
 * (semua data tersimpan lokal di perangkat pengguna)"
 * 
 * For production, you can optionally configure an external RAG API
 * by setting RAG_ENABLED=true and providing RAG_API_ENDPOINT in .env
 */
const mockCPData: CapaianPembelajaran[] = [
  // Matematika - Fase VII (Kelas 7)
  { id: 'cp-mat-7-1', kode: 'CP 3.1', deskripsi: 'Membandingkan dan mengurutkan berbagai jenis bilangan bulat dan pecahan', fase: 'Fase D', mataPelajaran: 'Matematika', tingkatKelas: 7 },
  { id: 'cp-mat-7-2', kode: 'CP 3.2', deskripsi: 'Melakukan operasi hitung bilangan bulat dan pecahan dengan memperhatikan sifat-sifatnya', fase: 'Fase D', mataPelajaran: 'Matematika', tingkatKelas: 7 },
  { id: 'cp-mat-7-3', kode: 'CP 3.3', deskripsi: 'Menyelesaikan masalah yang melibatkan bilangan bulat dan pecahan dalam konteks kehidupan sehari-hari', fase: 'Fase D', mataPelajaran: 'Matematika', tingkatKelas: 7 },
  { id: 'cp-mat-7-4', kode: 'CP 4.1', deskripsi: 'Menggunakan aljabar untuk memecahkan masalah yang melibatkan pola dan hubungan', fase: 'Fase D', mataPelajaran: 'Matematika', tingkatKelas: 7 },
  // Matematika - Fase VIII (Kelas 8)
  { id: 'cp-mat-8-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep aljabar termasuk operasi bentuk aljabar dan persamaan linear satu variabel', fase: 'Fase D', mataPelajaran: 'Matematika', tingkatKelas: 8 },
  { id: 'cp-mat-8-2', kode: 'CP 3.2', deskripsi: 'Menyelesaikan persamaan dan pertidaksamaan linear satu variabel dalam konteks masalah nyata', fase: 'Fase D', mataPelajaran: 'Matematika', tingkatKelas: 8 },
  { id: 'cp-mat-8-3', kode: 'CP 4.1', deskripsi: 'Memahami fungsi dan grafiknya dalam koordinat Cartesian', fase: 'Fase D', mataPelajaran: 'Matematika', tingkatKelas: 8 },
  // Matematika - Fase IX (Kelas 9)
  { id: 'cp-mat-9-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep bilangan berpangkat, akar, dan logaritma serta penggunaannya dalam pemecahan masalah', fase: 'Fase D', mataPelajaran: 'Matematika', tingkatKelas: 9 },
  { id: 'cp-mat-9-2', kode: 'CP 3.2', deskripsi: 'Memahami teorema Pythagoras dan menggunakannya dalam pemecahan masalah', fase: 'Fase D', mataPelajaran: 'Matematika', tingkatKelas: 9 },
  { id: 'cp-mat-9-3', kode: 'CP 4.1', deskripsi: 'Memahami konsep kesebangunan dan kekongruenan bangun datar', fase: 'Fase D', mataPelajaran: 'Matematika', tingkatKelas: 9 },
  
  // Bahasa Indonesia - Fase VII (Kelas 7)
  { id: 'cp-bindo-7-1', kode: 'CP 3.1', deskripsi: 'Memahami informasi dalam teks nonsastra dengan mempertimbangkan kesantunan dan keakuratan', fase: 'Fase D', mataPelajaran: 'Bahasa Indonesia', tingkatKelas: 7 },
  { id: 'cp-bindo-7-2', kode: 'CP 3.2', deskripsi: 'Menghasilkan teks nonsastra berdasarkan pemahaman informasi dengan memperhatikan struktur dan kebahasaan', fase: 'Fase D', mataPelajaran: 'Bahasa Indonesia', tingkatKelas: 7 },
  { id: 'cp-bindo-7-3', kode: 'CP 4.1', deskripsi: 'Memahami struktur dan kebahasaan teks puisi', fase: 'Fase D', mataPelajaran: 'Bahasa Indonesia', tingkatKelas: 7 },
  // Bahasa Indonesia - Fase VIII (Kelas 8)
  { id: 'cp-bindo-8-1', kode: 'CP 3.1', deskripsi: 'Memahami struktur dan kebahasaan teks eksplanasi kompleks', fase: 'Fase D', mataPelajaran: 'Bahasa Indonesia', tingkatKelas: 8 },
  { id: 'cp-bindo-8-2', kode: 'CP 3.2', deskripsi: 'Menghasilkan teks eksplanasi yang logis dan koheren', fase: 'Fase D', mataPelajaran: 'Bahasa Indonesia', tingkatKelas: 8 },
  // Bahasa Indonesia - Fase IX (Kelas 9)
  { id: 'cp-bindo-9-1', kode: 'CP 3.1', deskripsi: 'Memahami karakteristik teks argumentasi dan teks persuasif', fase: 'Fase D', mataPelajaran: 'Bahasa Indonesia', tingkatKelas: 9 },
  { id: 'cp-bindo-9-2', kode: 'CP 3.2', deskripsi: 'Menghasilkan teks argumentasi yang logis dan meyakinkan', fase: 'Fase D', mataPelajaran: 'Bahasa Indonesia', tingkatKelas: 9 },
  
  // Bahasa Inggris - Fase VII (Kelas 7)
  { id: 'cp-bing-7-1', kode: 'CP 3.1', deskripsi: 'Memahami tujuan dan informasi dari teks lisan dan tulis sederhana tentang tema terdekat', fase: 'Fase D', mataPelajaran: 'Bahasa Inggris', tingkatKelas: 7 },
  { id: 'cp-bing-7-2', kode: 'CP 4.1', deskripsi: 'Mengidentifikasi makna dalam teks lisan dan tulis sederhana', fase: 'Fase D', mataPelajaran: 'Bahasa Inggris', tingkatKelas: 7 },
  // Bahasa Inggris - Fase VIII (Kelas 8)
  { id: 'cp-bing-8-1', kode: 'CP 3.1', deskripsi: 'Memahami pesan dalam teks tulis dan lisan tentang tema yang lebih luas', fase: 'Fase D', mataPelajaran: 'Bahasa Inggris', tingkatKelas: 8 },
  { id: 'cp-bing-8-2', kode: 'CP 4.1', deskripsi: 'Menemukan informasi tersurat dan tersirat dalam teks', fase: 'Fase D', mataPelajaran: 'Bahasa Inggris', tingkatKelas: 8 },
  // Bahasa Inggris - Fase IX (Kelas 9)
  { id: 'cp-bing-9-1', kode: 'CP 3.1', deskripsi: 'Memahami informasi tersirat dalam teks tulis dan lisan tentang tema global', fase: 'Fase D', mataPelajaran: 'Bahasa Inggris', tingkatKelas: 9 },
  { id: 'cp-bing-9-2', kode: 'CP 4.1', deskripsi: 'Memahami makna kompleks dalam teks terkait tema global', fase: 'Fase D', mataPelajaran: 'Bahasa Inggris', tingkatKelas: 9 },
  
  // IPA - Fase VII (Kelas 7)
  { id: 'cp-ipa-7-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep pengukuran dan pentingnya satuan baku dalam kehidupan sehari-hari', fase: 'Fase D', mataPelajaran: 'IPA', tingkatKelas: 7 },
  { id: 'cp-ipa-7-2', kode: 'CP 3.2', deskripsi: 'Menganalisis sifat-sifat zat berdasarkan konsep partikel zat', fase: 'Fase D', mataPelajaran: 'IPA', tingkatKelas: 7 },
  { id: 'cp-ipa-7-3', kode: 'CP 4.1', deskripsi: 'Melakukan percobaan sederhana tentang perubahan wujud zat', fase: 'Fase D', mataPelajaran: 'IPA', tingkatKelas: 7 },
  // IPA - Fase VIII (Kelas 8)
  { id: 'cp-ipa-8-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep gerak dan gaya serta penerapannya dalam kehidupan sehari-hari', fase: 'Fase D', mataPelajaran: 'IPA', tingkatKelas: 8 },
  { id: 'cp-ipa-8-2', kode: 'CP 3.2', deskripsi: 'Menganalisis konsep tekanan dan hukum Newton dalam kehidupan', fase: 'Fase D', mataPelajaran: 'IPA', tingkatKelas: 8 },
  // IPA - Fase IX (Kelas 9)
  { id: 'cp-ipa-9-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep listrik statis, dinamis, dan magnet serta penerapannya', fase: 'Fase D', mataPelajaran: 'IPA', tingkatKelas: 9 },
  { id: 'cp-ipa-9-2', kode: 'CP 3.2', deskripsi: 'Memahami konsep induksi elektromagnetik dan penggunaannya', fase: 'Fase D', mataPelajaran: 'IPA', tingkatKelas: 9 },
  
  // IPS - Fase VII (Kelas 7)
  { id: 'cp-ips-7-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep waktu, ruang, dan perubahan sosial dalam sejarah', fase: 'Fase D', mataPelajaran: 'IPS', tingkatKelas: 7 },
  { id: 'cp-ips-7-2', kode: 'CP 4.1', deskripsi: 'Menganalisis keanekaragaman sosial dan budaya di Indonesia', fase: 'Fase D', mataPelajaran: 'IPS', tingkatKelas: 7 },
  // IPS - Fase VIII (Kelas 8)
  { id: 'cp-ips-8-1', kode: 'CP 3.1', deskripsi: 'Menganalisis interaksi antara manusia dengan lingkungan geografis', fase: 'Fase D', mataPelajaran: 'IPS', tingkatKelas: 8 },
  { id: 'cp-ips-8-2', kode: 'CP 4.1', deskripsi: 'Memahami konsep pembangunan ekonomi dan dampak globalisasi', fase: 'Fase D', mataPelajaran: 'IPS', tingkatKelas: 8 },
  // IPS - Fase IX (Kelas 9)
  { id: 'cp-ips-9-1', kode: 'CP 3.1', deskripsi: 'Memahami perkembangan teknologi dan dampaknya terhadap perubahan sosial', fase: 'Fase D', mataPelajaran: 'IPS', tingkatKelas: 9 },
  
  // Pendidikan Kewarganegaraan - Fase VII (Kelas 7)
  { id: 'cp-pkn-7-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep dasar negara dan konstitusi dalam konteks Indonesia', fase: 'Fase D', mataPelajaran: 'Pendidikan Kewarganegaraan', tingkatKelas: 7 },
  { id: 'cp-pkn-7-2', kode: 'CP 4.1', deskripsi: 'Menganalisis semangat kebhinekaan dalam kehidupan bermasyarakat', fase: 'Fase D', mataPelajaran: 'Pendidikan Kewarganegaraan', tingkatKelas: 7 },
  // Pendidikan Kewarganegaraan - Fase VIII (Kelas 8)
  { id: 'cp-pkn-8-1', kode: 'CP 3.1', deskripsi: 'Menganalisis sistem pemerintahan dan demokrasi di Indonesia', fase: 'Fase D', mataPelajaran: 'Pendidikan Kewarganegaraan', tingkatKelas: 8 },
  // Pendidikan Kewarganegaraan - Fase IX (Kelas 9)
  { id: 'cp-pkn-9-1', kode: 'CP 3.1', deskripsi: 'Memahami hak dan kewajiban warga negara serta partisipasi dalam pemerintahan', fase: 'Fase D', mataPelajaran: 'Pendidikan Kewarganegaraan', tingkatKelas: 9 },
  
  // PJOK - Fase VII (Kelas 7)
  { id: 'cp-pjok-7-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep gerakan dasar aktivitas jasmani dan kesehatan', fase: 'Fase D', mataPelajaran: 'PJOK', tingkatKelas: 7 },
  { id: 'cp-pjok-7-2', kode: 'CP 4.1', deskripsi: 'Melakukan aktivitas jasmani yang melatih koordinasi dan keseimbangan', fase: 'Fase D', mataPelajaran: 'PJOK', tingkatKelas: 7 },
  // PJOK - Fase VIII (Kelas 8)
  { id: 'cp-pjok-8-1', kode: 'CP 3.1', deskripsi: 'Melakukan berbagai aktivitas jasmani untuk mengembangkan kebugaran jasmani', fase: 'Fase D', mataPelajaran: 'PJOK', tingkatKelas: 8 },
  // PJOK - Fase IX (Kelas 9)
  { id: 'cp-pjok-9-1', kode: 'CP 3.1', deskripsi: 'Memahami prinsip-prinsip keselamatan dan kesehatan dalam aktivitas jasmani', fase: 'Fase D', mataPelajaran: 'PJOK', tingkatKelas: 9 },
  
  // Seni Budaya - Fase VII (Kelas 7)
  { id: 'cp-sbd-7-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep dan teknik berbagai seni budaya lokal dan nasional', fase: 'Fase D', mataPelajaran: 'Seni Budaya', tingkatKelas: 7 },
  { id: 'cp-sbd-7-2', kode: 'CP 4.1', deskripsi: 'Menghasilkan karya seni budaya dengan teknik yang benar', fase: 'Fase D', mataPelajaran: 'Seni Budaya', tingkatKelas: 7 },
  // Seni Budaya - Fase VIII (Kelas 8)
  { id: 'cp-sbd-8-1', kode: 'CP 3.1', deskripsi: 'Menghasilkan karya seni budaya dengan menerapkan teknik yang tepat', fase: 'Fase D', mataPelajaran: 'Seni Budaya', tingkatKelas: 8 },
  // Seni Budaya - Fase IX (Kelas 9)
  { id: 'cp-sbd-9-1', kode: 'CP 3.1', deskripsi: 'Menganalisis hubungan antara seni budaya dengan konteks sosial dan budaya', fase: 'Fase D', mataPelajaran: 'Seni Budaya', tingkatKelas: 9 },
  
  // Prakarya - Fase VII (Kelas 7)
  { id: 'cp-prak-7-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep dan teknik kerajinan berbasis bahan alam', fase: 'Fase D', mataPelajaran: 'Prakarya', tingkatKelas: 7 },
  { id: 'cp-prak-7-2', kode: 'CP 4.1', deskripsi: 'Merancang dan membuat produk kerajinan dari bahan alam', fase: 'Fase D', mataPelajaran: 'Prakarya', tingkatKelas: 7 },
  // Prakarya - Fase VIII (Kelas 8)
  { id: 'cp-prak-8-1', kode: 'CP 3.1', deskripsi: 'Merancang dan membuat produk kerajinan dengan memperhatikan estetika', fase: 'Fase D', mataPelajaran: 'Prakarya', tingkatKelas: 8 },
  // Prakarya - Fase IX (Kelas 9)
  { id: 'cp-prak-9-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep entrepreneurship dan wirausaha dalam konteks kerajinan', fase: 'Fase D', mataPelajaran: 'Prakarya', tingkatKelas: 9 },
  
  // Pendidikan Agama Islam - Fase VII (Kelas 7)
  { id: 'cp-pai-7-1', kode: 'CP 3.1', deskripsi: 'Memahami al-Quran tentang aspek keimanan dan akhlak', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Islam', tingkatKelas: 7 },
  { id: 'cp-pai-7-2', kode: 'CP 4.1', deskripsi: 'Menunjukkan perilaku jujur dan amanah dalam kehidupan sehari-hari', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Islam', tingkatKelas: 7 },
  // Pendidikan Agama Islam - Fase VIII (Kelas 8)
  { id: 'cp-pai-8-1', kode: 'CP 3.1', deskripsi: 'Memahami perintah Allah dalam al-Quran tentang muamalah', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Islam', tingkatKelas: 8 },
  // Pendidikan Agama Islam - Fase IX (Kelas 9)
  { id: 'cp-pai-9-1', kode: 'CP 3.1', deskripsi: 'Memahami kepemimpinan dalam Islam dan implementasinya', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Islam', tingkatKelas: 9 },
  
  // Pendidikan Agama Kristen - Fase VII (Kelas 7)
  { id: 'cp-pak-7-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep Allah Tritunggal dan rencana keselamatan dalam Alkitab', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Kristen', tingkatKelas: 7 },
  { id: 'cp-pak-7-2', kode: 'CP 4.1', deskripsi: 'Menunjukkan perilaku kasih dan pelayanan dalam kehidupan sehari-hari', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Kristen', tingkatKelas: 7 },
  // Pendidikan Agama Kristen - Fase VIII (Kelas 8)
  { id: 'cp-pak-8-1', kode: 'CP 3.1', deskripsi: 'Memahami kisah teladan dari tokoh-tokoh Alkitab dan implementasinya', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Kristen', tingkatKelas: 8 },
  // Pendidikan Agama Kristen - Fase IX (Kelas 9)
  { id: 'cp-pak-9-1', kode: 'CP 3.1', deskripsi: 'Memahami gereja sebagai komunitas orang beriman dan pengharapan', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Kristen', tingkatKelas: 9 },
  
  // Pendidikan Agama Katolik - Fase VII (Kelas 7)
  { id: 'cp-pakt-7-1', kode: 'CP 3.1', deskripsi: 'MemahamiAllah Tritunggal dan pesan keselamatan dalam tradisi Katolik', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Katolik', tingkatKelas: 7 },
  { id: 'cp-pakt-7-2', kode: 'CP 4.1', deskripsi: 'Berpartisipasi dalam liturgi dan doa dengan khidmat', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Katolik', tingkatKelas: 7 },
  // Pendidikan Agama Katolik - Fase VIII (Kelas 8)
  { id: 'cp-pakt-8-1', kode: 'CP 3.1', deskripsi: 'Memahami perintah cinta kasih dan implementasinya dalam kehidupan', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Katolik', tingkatKelas: 8 },
  // Pendidikan Agama Katolik - Fase IX (Kelas 9)
  { id: 'cp-pakt-9-1', kode: 'CP 3.1', deskripsi: 'Memahami kehidupan menggereja dan panggilan disciple', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Katolik', tingkatKelas: 9 },
  
  // Pendidikan Agama Hindu - Fase VII (Kelas 7)
  { id: 'cp-pah-7-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep Tri Sila dan Panca Sila dalam Hindu', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Hindu', tingkatKelas: 7 },
  { id: 'cp-pah-7-2', kode: 'CP 4.1', deskripsi: 'Melaksanakan praktik worship dan puja sesuai tradisi Hindu', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Hindu', tingkatKelas: 7 },
  // Pendidikan Agama Hindu - Fase VIII (Kelas 8)
  { id: 'cp-pah-8-1', kode: 'CP 3.1', deskripsi: 'Memahami kisah-kisah Ramayana dan Bhisma dalam Hindu', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Hindu', tingkatKelas: 8 },
  // Pendidikan Agama Hindu - Fase IX (Kelas 9)
  { id: 'cp-pah-9-1', kode: 'CP 3.1', deskripsi: 'Memahami sistem kasta dan nilai kesetaraan dalam Hindu modern', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Hindu', tingkatKelas: 9 },
  
  // Pendidikan Agama Buddha - Fase VII (Kelas 7)
  { id: 'cp-pab-7-1', kode: 'CP 3.1', deskripsi: 'Memahami kehidupan Buddha Gautama dan jalan menuju nibbana', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Buddha', tingkatKelas: 7 },
  { id: 'cp-pab-7-2', kode: 'CP 4.1', deskripsi: 'Mempraktikkan meditasi dan perilaku sesuai sila', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Buddha', tingkatKelas: 7 },
  // Pendidikan Agama Buddha - Fase VIII (Kelas 8)
  { id: 'cp-pab-8-1', kode: 'CP 3.1', deskripsi: 'Memahami konsep karma dan rebirth dalam Buddhism', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Buddha', tingkatKelas: 8 },
  // Pendidikan Agama Buddha - Fase IX (Kelas 9)
  { id: 'cp-pab-9-1', kode: 'CP 3.1', deskripsi: 'Memahami empat kebenaran mulya dan delapan jalan tengah', fase: 'Fase D', mataPelajaran: 'Pendidikan Agama Buddha', tingkatKelas: 9 },
];

export async function POST(request: NextRequest) {
  const currentQuota = readQuotaState(request);
  try {
    const body = await request.json() as { mataPelajaran?: unknown; tingkatKelas?: unknown; keyword?: unknown };
    const mataPelajaran = typeof body.mataPelajaran === 'string' ? body.mataPelajaran.trim() : '';
    const tingkatKelas = Number(body.tingkatKelas);
    const keyword = typeof body.keyword === 'string' ? body.keyword.trim().slice(0, 200) : undefined;

    const config = getRAGConfig();
    const requestAllDemo = mataPelajaran === 'all' && tingkatKelas === 0 && !config.enabled;
    if ((!mataPelajaran || ![7, 8, 9].includes(tingkatKelas)) && !requestAllDemo) {
      return NextResponse.json({ error: 'Pilih mata pelajaran dan kelas VII, VIII, atau IX.' }, { status: 400 });
    }

    if (config.enabled && !config.apiEndpoint) {
      return NextResponse.json({ error: 'RAG_ENABLED aktif, tetapi RAG_API_ENDPOINT belum diatur.' }, { status: 503 });
    }

    if (config.enabled) {
      if (currentQuota.remaining <= 0) {
        const response = NextResponse.json({
          error: 'Kuota AI hari ini telah habis.',
          quotaRemaining: 0,
          quotaResetAt: currentQuota.resetAt.toISOString(),
          quotaExhausted: true,
        }, { status: 429 });
        return attachQuotaCookies(response, currentQuota);
      }

      const result = await queryOfficialCP({ mataPelajaran, tingkatKelas, keyword });
      const quota = consumeQuota(request);
      const response = NextResponse.json({
        recommendations: result.recommendations,
        source: 'official-rag',
        sourceLabel: 'Sumber RAG dari domain resmi Kemdikbud',
        sourceDocuments: result.sourceDocuments,
        quotaRemaining: quota.state.remaining,
        quotaResetAt: quota.state.resetAt.toISOString(),
        warning: result.recommendations.length ? undefined : 'Tidak ada CP yang cocok dari sumber resmi. Anda dapat memasukkan CP secara manual.',
      });
      return attachQuotaCookies(response, quota.state);
    }

    const recommendations = mataPelajaran === 'all' && tingkatKelas === 0
      ? mockCPData
      : mockCPData.filter(cp => cp.mataPelajaran === mataPelajaran && cp.tingkatKelas === tingkatKelas);

    return NextResponse.json({
      recommendations,
      source: 'demo',
      sourceLabel: 'DATA CONTOH LOKAL — BUKAN CP RESMI',
      warning: 'RAG sumber resmi belum dikonfigurasi. Data ini hanya untuk demonstrasi dan tidak boleh dianggap sebagai Capaian Pembelajaran resmi.',
      sourceDocuments: [],
    });
  } catch (error) {
    console.error('Error in CP recommendation:', error);
    const message = error instanceof Error && error.name === 'TimeoutError'
      ? 'Layanan RAG tidak merespons sebelum batas waktu.'
      : 'Layanan RAG gagal. Data contoh tidak digunakan sebagai pengganti hasil resmi.';
    const response = NextResponse.json({
      error: message,
      source: 'official-rag',
      quotaRemaining: currentQuota.remaining,
      quotaResetAt: currentQuota.resetAt.toISOString(),
    }, { status: 502 });
    return attachQuotaCookies(response, currentQuota);
  }
}
