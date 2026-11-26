// Application Constants

export const APP_NAME = 'AI Semester Learning Plan Assistant';
export const APP_VERSION = '1.0.0';

// Quota Constants
export const DAILY_QUOTA = 5;
export const QUOTA_RESET_HOURS = 24;
export const AI_REQUEST_TIMEOUT_MS = 100_000;

// Subject Lists (Indonesian SMP Curriculum - 14 subjects per Appendix A)
export const MATA_PELAJARAN = [
  'Bahasa Indonesia',
  'Bahasa Inggris',
  'Matematika',
  'IPA',
  'IPS',
  'Pendidikan Kewarganegaraan',
  'Pendidikan Agama Islam',
  'Pendidikan Agama Kristen',
  'Pendidikan Agama Katolik',
  'Pendidikan Agama Hindu',
  'Pendidikan Agama Buddha',
  'PJOK',
  'Seni Budaya',
  'Prakarya',
] as const;

export type MataPelajaran = (typeof MATA_PELAJARAN)[number];

// Grade Levels
export const TINGKAT_KELAS = [7, 8, 9] as const;
export type TingkatKelas = (typeof TINGKAT_KELAS)[number];

// Semesters
export const SEMESTER = ['Ganjil', 'Genap'] as const;
export type Semester = (typeof SEMESTER)[number];

// Cognitive Development Stages (according to Piaget)
export const TINGKAT_PERKEMBANGAN = [
  'Concrete Operational (Usia 7-11 tahun)',
  'Formal Operational (Usia 11+ tahun)',
] as const;

// Learning Styles
export const GAYA_BELAJAR = [
  'Visual',
  'Auditori',
  'Kinestetik',
  'Reading/Writing',
  'Multimodal',
] as const;

// Teaching Methods
export const METODE_PEMBELAJARAN = [
  'Ekspositori',
  'Inquiry',
  'Problem-Based Learning (PBL)',
  'Project-Based Learning',
  'Discovery Learning',
  'Cooperative Learning',
  'Direct Instruction',
  'Demonstrasi',
  'Diskusi',
  'Tanya Jawab',
] as const;

// Learning Media
export const MEDIA_PEMBELAJARAN = [
  'Buku Teks',
  'Lembar Kerja Peserta Didik (LKPD)',
  'Media Audio Visual',
  'Simulasi/Animasi',
  'Bahan Manipulatif',
  'Platform Digital/E-Learning',
  'Modul Pembelajaran',
] as const;

// Learning Sources
export const SUMBER_BELAJAR = [
  'Buku Paket',
  'Buku Referensi',
  'Internet/Website Edukasi',
  'Video Pembelajaran',
  'Jurnal Ilmiah',
  'Modul dari Kemdikbud',
  'Bahan dari Guru',
] as const;

// High Order Thinking Skills (HOTS)
export const KETERAMPILAN_BERPIKIR = [
  'Menganalisis (C4)',
  'Mengevaluasi (C5)',
  'Mencipta (C6)',
  'Berpikir Kritis',
  'Berpikir Kreatif',
  'Pemecahan Masalah',
  'Pengambilan Keputusan',
] as const;

// Differentiation Strategies
export const STRATEGI_DIFERENSIASI = [
  'Diferensiasi Konten',
  'Diferensiasi Proses',
  'Diferensiasi Produk',
  'Diferensiasi Lingkungan',
] as const;

// Assessment Types
export const JENIS_PENILAIAN = [
  'Tes Tertulis',
  'Tes Lisan',
  'Observasi',
  'Penugasan',
  'Portofolio',
  'Proyek',
  'Penilaian Diri',
  'Penilaian Teman Sebaya',
] as const;

// Form Sections
export const FORM_SECTIONS = [
  { id: 1, title: 'Identitas Guru', description: 'Data pribadi guru dan satuan pendidikan' },
  { id: 2, title: 'Komponen Pembelajaran', description: 'Tujuan, materi, metode, media, sumber belajar, dan CP' },
  { id: 3, title: 'Karakteristik Peserta Didik', description: 'Jumlah, perkembangan kognitif, gaya belajar, dan kebutuhan khusus' },
  { id: 4, title: 'Desain Pembelajaran Mendalam', description: 'Strategi HOTS, diferensiasi, penilaian autentik, dan refleksi' },
] as const;

export const FORM_STEPS = FORM_SECTIONS;

// API Endpoints
export const API_ENDPOINTS = {
  SESSION: '/api/session',
  QUOTA: '/api/quota',
  CP_RECOMMEND: '/api/cp/recommend',
  DOCUMENT_GENERATE: '/api/document/generate',
  DOCUMENT_ENHANCE: '/api/document/enhance',
  PDF_GENERATE: '/api/pdf/generate',
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  SESSION_ID: 'ai_rpm_session_id',
  SESSION_DATA: 'ai_rpm_session_data',
  QUOTA: 'ai_rpm_quota',
  FORM_DATA: 'ai_rpm_form_data',
  DOCUMENT: 'ai_rpm_document',
} as const;

// Colors (from design document)
export const COLORS = {
  PRIMARY: '#4F46E5',
  PRIMARY_HOVER: '#4338CA',
  SECONDARY: '#0D9488',
  BACKGROUND: '#FFFFFF',
  SURFACE: '#F9FAFB',
  TEXT_PRIMARY: '#111827',
  TEXT_SECONDARY: '#4B5563',
  ERROR: '#DC2626',
  SUCCESS: '#16A34A',
  WARNING: '#F59E0B',
} as const;

// Validation Messages (Bahasa Indonesia)
export const VALIDATION_MESSAGES = {
  REQUIRED: 'Field ini wajib diisi',
  MIN_LENGTH: 'Minimal {min} karakter',
  MAX_LENGTH: 'Maksimal {max} karakter',
  INVALID_FORMAT: 'Format tidak valid',
  NUMPTK_LENGTH: 'NUPTK harus 16 digit',
} as const;

// Document Structure Constants (Appendix B)
export const DOKUMEN_STRUKTUR = [
  'Halaman Judul',
  'Identitas Guru',
  'Kalender Pendidikan',
  'Struktur Kurikulum',
  'Capaian Pembelajaran (CP)',
  'Tujuan Pembelajaran',
  'Materi Pembelajaran',
  'Metode Pembelajaran',
  'Media Pembelajaran',
  'Sumber Belajar',
  'Identifikasi Karakteristik Peserta Didik',
  'Desain Pembelajaran Mendalam',
  'Rencana Penilaian',
  'Ruang Tanda Tangan',
] as const;

// Grade Level Display Names (Roman numerals for display)
export const TINGKAT_KELAS_DISPLAY: Record<TingkatKelas, string> = {
  7: 'VII',
  8: 'VIII',
  9: 'IX',
} as const;
