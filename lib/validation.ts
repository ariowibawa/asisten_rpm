import type { 
  GuruIdentity, 
  LearningComponents, 
  StudentCharacteristics, 
  DeepLearningDesign,
  FormData
} from '@/types';
import { VALIDATION_MESSAGES } from '@/constants';

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export function validateGuruIdentity(data?: GuruIdentity): ValidationResult {
  const errors: ValidationError[] = [];
  const safeData = data || ({} as Partial<GuruIdentity>);

  if (!safeData.namaGuru?.trim()) {
    errors.push({ field: 'namaGuru', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (safeData.nuptk?.trim() && !/^\d{16}$/.test(safeData.nuptk.trim())) {
    errors.push({ field: 'nuptk', message: VALIDATION_MESSAGES.NUMPTK_LENGTH });
  }

  if (!safeData.sekolah?.trim()) {
    errors.push({ field: 'sekolah', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.alamatSekolah?.trim()) {
    errors.push({ field: 'alamatSekolah', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.mataPelajaran?.trim()) {
    errors.push({ field: 'mataPelajaran', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.tingkatKelas) {
    errors.push({ field: 'tingkatKelas', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.semester?.trim()) {
    errors.push({ field: 'semester', message: VALIDATION_MESSAGES.REQUIRED });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function validateLearningComponents(data?: LearningComponents): ValidationResult {
  const errors: ValidationError[] = [];
  const safeData = data || ({} as Partial<LearningComponents>);

  if (!safeData.tujuanPembelajaran?.trim()) {
    errors.push({ field: 'tujuanPembelajaran', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.materiPembelajaran?.trim()) {
    errors.push({ field: 'materiPembelajaran', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.metodePembelajaran?.trim()) {
    errors.push({ field: 'metodePembelajaran', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.mediaPembelajaran?.trim()) {
    errors.push({ field: 'mediaPembelajaran', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.sumberBelajar?.trim()) {
    errors.push({ field: 'sumberBelajar', message: VALIDATION_MESSAGES.REQUIRED });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function validateStudentCharacteristics(data?: StudentCharacteristics): ValidationResult {
  const errors: ValidationError[] = [];
  const safeData = data || ({} as Partial<StudentCharacteristics>);

  if (!safeData.jumlahPesertaDidik || safeData.jumlahPesertaDidik < 1) {
    errors.push({ field: 'jumlahPesertaDidik', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.tingkatPerkembanganKognitif?.trim()) {
    errors.push({ field: 'tingkatPerkembanganKognitif', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.gayaBelajarDominan?.trim()) {
    errors.push({ field: 'gayaBelajarDominan', message: VALIDATION_MESSAGES.REQUIRED });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function validateDeepLearningDesign(data?: DeepLearningDesign): ValidationResult {
  const errors: ValidationError[] = [];
  const safeData = data || ({} as Partial<DeepLearningDesign>);

  if (!safeData.strategiPembelajaranMendalam?.trim()) {
    errors.push({ field: 'strategiPembelajaranMendalam', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.habilidadesBerpikirTingkatTinggi?.trim()) {
    errors.push({ field: 'habilidadesBerpikirTingkatTinggi', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.pembelajaranDiferensiasi?.trim()) {
    errors.push({ field: 'pembelajaranDiferensiasi', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.penilaianAutentik?.trim()) {
    errors.push({ field: 'penilaianAutentik', message: VALIDATION_MESSAGES.REQUIRED });
  }

  if (!safeData.refleksiPembelajaran?.trim()) {
    errors.push({ field: 'refleksiPembelajaran', message: VALIDATION_MESSAGES.REQUIRED });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function validateAllFormData(formData?: FormData): ValidationResult {
  const g = validateGuruIdentity(formData?.guru);
  const k = validateLearningComponents(formData?.komponen);
  const s = validateStudentCharacteristics(formData?.karakteristik);
  const d = validateDeepLearningDesign(formData?.desain);

  const errors = [...g.errors, ...k.errors, ...s.errors, ...d.errors];
  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^(\+62|62|0)[0-9]{9,12}$/;
  return phoneRegex.test(phone.replace(/[\s-]/g, ''));
}
