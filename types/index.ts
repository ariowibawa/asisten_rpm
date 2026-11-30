// Session & Quota
export interface Session {
  id: string;
  createdAt: Date;
  lastActive: Date;
}

export interface QuotaState {
  remaining: number;
  resetAt: Date;
}

// Form Data
export interface GuruIdentity {
  namaGuru: string;
  nuptk: string;
  sekolah: string;
  alamatSekolah: string;
  mataPelajaran: string;
  tingkatKelas: 7 | 8 | 9;
  semester: 'Ganjil' | 'Genap';
}

export interface LearningComponents {
  tujuanPembelajaran: string;
  materiPembelajaran: string;
  metodePembelajaran: string;
  mediaPembelajaran: string;
  sumberBelajar: string;
}

export interface StudentCharacteristics {
  jumlahPesertaDidik: number;
  tingkatPerkembanganKognitif: string;
  gayaBelajarDominan: string;
  identifikasiMurid?: string;
  karakteristikMateri?: string;
  kebutuhanKhusus?: string;
  kondisiSosialEkonomi?: string;
}

export interface DeepLearningDesign {
  strategiPembelajaranMendalam: string;
  habilidadesBerpikirTingkatTinggi: string;
  pembelajaranDiferensiasi: string;
  penilaianAutentik: string;
  refleksiPembelajaran: string;
}

// Curriculum
export interface CapaianPembelajaran {
  id: string;
  kode: string;
  deskripsi: string;
  fase: string;
  mataPelajaran: string;
  tingkatKelas: number;
}

export interface FormData {
  guru: GuruIdentity;
  komponen: LearningComponents;
  karakteristik: StudentCharacteristics;
  desain: DeepLearningDesign;
  cpList: CapaianPembelajaran[];
}

// Document
export interface SemesterDocument {
  id: string;
  sessionId: string;
  content: string;
  formData: FormData;
  status: 'draft' | 'completed' | 'exported';
  createdAt: Date;
  updatedAt: Date;
}

// App Error
export interface AppError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  severity: 'info' | 'warning' | 'error';
  retryable: boolean;
}

// API Response types
export interface SessionResponse {
  sessionId: string;
  quota: QuotaState;
}

export interface QuotaResponse {
  remaining: number;
  resetAt: string;
  success?: boolean;
}

export interface CPRecommendationResponse {
  recommendations: CapaianPembelajaran[];
}

export interface DocumentGenerationResponse {
  document: SemesterDocument;
}

export interface DocumentEnhancementResponse {
  enhanced: string;
  quotaRemaining: number;
}

export interface PDFGenerationResponse {
  pdf: Buffer;
  filename: string;
}
