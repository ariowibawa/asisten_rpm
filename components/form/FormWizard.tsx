'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import GenerationLoadingModal from '@/components/ui/GenerationLoadingModal';
import { useToast } from '@/components/ui/Toast';
import { AI_REQUEST_TIMEOUT_MS, STORAGE_KEYS } from '@/constants';
import { getQuotaManager } from '@/lib/quota';
import type { FormData, CapaianPembelajaran, SemesterDocument } from '@/types';
import { saveFormData, loadFormData, clearFormData, saveDocument } from '@/lib/storage';
import { validateAllFormData } from '@/lib/validation';
import { generateDocumentFromFormData } from '@/services/document-template';
import Step1IdentitasGuru from './Step1IdentitasGuru';
import Step2KomponenPembelajaran from './Step2KomponenPembelajaran';
import Step3KarakteristikPesertaDidik from './Step3KarakteristikPesertaDidik';
import Step4DesainPembelajaranMendalam from './Step4DesainPembelajaranMendalam';

const initialFormData: FormData = {
  guru: {
    namaGuru: '',
    nuptk: '',
    sekolah: '',
    alamatSekolah: '',
    mataPelajaran: '',
    tingkatKelas: 7,
    semester: 'Ganjil',
  },
  komponen: {
    tujuanPembelajaran: '',
    materiPembelajaran: '',
    metodePembelajaran: '',
    mediaPembelajaran: '',
    sumberBelajar: '',
  },
  karakteristik: {
    jumlahPesertaDidik: 0,
    tingkatPerkembanganKognitif: '',
    gayaBelajarDominan: '',
    kebutuhanKhusus: '',
    kondisiSosialEkonomi: '',
  },
  desain: {
    strategiPembelajaranMendalam: '',
    habilidadesBerpikirTingkatTinggi: '',
    pembelajaranDiferensiasi: '',
    penilaianAutentik: '',
    refleksiPembelajaran: '',
  },
  cpList: [],
};

const fieldLabels: Record<string, string> = {
  namaGuru: 'Nama Guru',
  nuptk: 'NUPTK',
  sekolah: 'Nama Sekolah',
  alamatSekolah: 'Alamat Sekolah',
  mataPelajaran: 'Mata Pelajaran',
  tingkatKelas: 'Tingkat Kelas',
  semester: 'Semester',
  tujuanPembelajaran: 'Tujuan Pembelajaran',
  materiPembelajaran: 'Materi Pembelajaran',
  metodePembelajaran: 'Metode Pembelajaran',
  mediaPembelajaran: 'Media Pembelajaran',
  sumberBelajar: 'Sumber Belajar',
  jumlahPesertaDidik: 'Jumlah Peserta Didik',
  tingkatPerkembanganKognitif: 'Tingkat Perkembangan Kognitif',
  gayaBelajarDominan: 'Gaya Belajar Dominan',
  kebutuhanKhusus: 'Kebutuhan Khusus',
  kondisiSosialEkonomi: 'Kondisi Sosial Ekonomi',
  strategiPembelajaranMendalam: 'Strategi Pembelajaran Mendalam',
  habilidadesBerpikirTingkatTinggi: 'Keterampilan Berpikir Tingkat Tinggi',
  pembelajaranDiferensiasi: 'Pembelajaran Diferensiasi',
  penilaianAutentik: 'Penilaian Autentik',
  refleksiPembelajaran: 'Refleksi Pembelajaran',
};

interface FormWizardProps {
  onComplete?: (data: FormData) => void;
}

export default function FormWizard({ onComplete }: FormWizardProps) {
  const router = useRouter();
  const toast = useToast();
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  // Document generation state
  const [showGenerationModal, setShowGenerationModal] = useState(false);
  const [generationStartedAt, setGenerationStartedAt] = useState(0);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [isGenerationSuccess, setIsGenerationSuccess] = useState(false);
  const [quotaRemaining, setQuotaRemaining] = useState<number | null>(null);

  // Use ref to store formData for use in submit handler
  const formDataRef = useRef(formData);

  // Keep ref in sync via effect
  useEffect(() => {
    formDataRef.current = formData;
  }, [formData]);

  // Load saved form data on mount safely without overwriting live user inputs
  useEffect(() => {
    const savedData = loadFormData();
    if (savedData && typeof savedData === 'object') {
      setFormData(prev => {
        const cleanNonEmpty = (obj: object | undefined): Record<string, unknown> => {
          const res: Record<string, unknown> = {};
          if (!obj || typeof obj !== 'object') return res;
          for (const [k, v] of Object.entries(obj)) {
            if (typeof v === 'string' && v.trim() !== '') res[k] = v;
            else if (typeof v === 'number' && v > 0) res[k] = v;
          }
          return res;
        };

        return {
          guru: {
            ...prev.guru,
            ...(savedData.guru || {}),
            ...cleanNonEmpty(prev.guru),
          },
          komponen: {
            ...prev.komponen,
            ...(savedData.komponen || {}),
            ...cleanNonEmpty(prev.komponen),
          },
          karakteristik: {
            ...prev.karakteristik,
            ...(savedData.karakteristik || {}),
            ...cleanNonEmpty(prev.karakteristik),
          },
          desain: {
            ...prev.desain,
            ...(savedData.desain || {}),
            ...cleanNonEmpty(prev.desain),
          },
          cpList: (savedData.cpList && Array.isArray(savedData.cpList) && savedData.cpList.length > 0)
            ? savedData.cpList
            : prev.cpList,
        };
      });
      setLastSaved(new Date());
    }
    setIsInitialized(true);
  }, []);

  // Auto-save to localStorage debounced backup
  useEffect(() => {
    if (isDirty && isInitialized) {
      const timeout = setTimeout(() => {
        saveFormData(formDataRef.current);
        setLastSaved(new Date());
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [formData, isDirty, isInitialized]);

  const updateFormData = useCallback(<K extends keyof FormData>(section: K, data: FormData[K]) => {
    setFormData(prev => {
      const currentSection = prev[section];
      const updatedSection = (typeof data === 'object' && data !== null && !Array.isArray(data))
        ? { ...(currentSection as unknown as Record<string, unknown>), ...(data as unknown as Record<string, unknown>) }
        : data;
      const updated = { ...prev, [section]: updatedSection };
      // Persist immediately to prevent any state loss across sections or reloads
      saveFormData(updated);
      return updated;
    });
    setIsDirty(true);
    setLastSaved(new Date());

    // Clear errors only for fields that have been filled / changed to non-empty
    setErrors(prev => {
      const newErrors = { ...prev };
      if (typeof data === 'object' && data !== null) {
        Object.entries(data).forEach(([key, val]) => {
          if (typeof val === 'string' && val.trim() !== '') {
            delete newErrors[key];
          } else if (typeof val === 'number' && val > 0) {
            delete newErrors[key];
          }
        });
      }
      return newErrors;
    });
  }, []);

  const updateCPList = useCallback((cpList: CapaianPembelajaran[]) => {
    setFormData(prev => {
      const updated = { ...prev, cpList };
      saveFormData(updated);
      return updated;
    });
    setIsDirty(true);
    setLastSaved(new Date());
  }, []);

  const scrollToField = useCallback((field: string) => {
    let targetElement: HTMLElement | null = document.getElementById(field) ||
      document.querySelector<HTMLElement>(`[name="${field}"]`);
    if (!targetElement) {
      targetElement = document.querySelector<HTMLElement>('[aria-invalid="true"]');
    }
    if (!targetElement) {
      targetElement = document.querySelector<HTMLElement>('[role="alert"]');
    }
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetElement.focus?.({ preventScroll: true });
      // Visual highlight animation so the user immediately notices the field
      targetElement.classList.add('ring-4', 'ring-red-400', 'transition-all');
      setTimeout(() => {
        targetElement?.classList.remove('ring-4', 'ring-red-400');
      }, 2500);
    }
  }, []);

  const handleSubmit = useCallback(async () => {
    if (isSubmitting) return;

    setGenerationStartedAt(Date.now());
    setIsSubmitting(true);
    setGenerationError(null);
    setQuotaRemaining(null);
    setShowGenerationModal(true);
    
    // Save final form data first
    saveFormData(formDataRef.current);
    
    // Get session ID
    let sessionId = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.SESSION_ID) : null;
    if (!sessionId) {
      sessionId = `session_${Date.now()}`;
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.SESSION_ID, sessionId);
      }
    }
    
    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), AI_REQUEST_TIMEOUT_MS);
    
    try {
      const response = await fetch('/api/document/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          formData: formDataRef.current,
          sessionId,
        }),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => null);
      if (!data || typeof data !== 'object') {
        const errMsg = 'Server mengirim respons yang tidak dapat dibaca. Silakan coba lagi.';
        setGenerationError(errMsg);
        toast.error(errMsg, { title: 'Gagal Memproses' });
        return;
      }
      
      if (!response.ok) {
        let errMsg = 'Terjadi kesalahan. Silakan coba lagi.';
        if (data.quotaExhausted) {
          errMsg = 'Kuota AI hari ini telah habis';
        } else if (data.error) {
          errMsg = data.error;
        }
        setGenerationError(errMsg);
        toast.error(errMsg, { title: 'Gagal Menyusun Dokumen' });
        setQuotaRemaining(data.quotaRemaining ?? null);
        if (typeof data.quotaRemaining === 'number' && data.quotaResetAt) {
          getQuotaManager().setQuotaState(data.quotaRemaining, data.quotaResetAt);
        }
        return;
      }
      
      // Success - save document and show success state in modal first
      if (!data.document || typeof data.document.content !== 'string' || !data.document.content.trim()) {
        const errMsg = 'Dokumen belum berhasil dibuat. Silakan coba lagi.';
        setGenerationError(errMsg);
        toast.error(errMsg, { title: 'Dokumen Kosong' });
        return;
      }

      saveDocument(data.document);
      setQuotaRemaining(data.quotaRemaining ?? null);
      if (typeof data.quotaRemaining === 'number' && data.quotaResetAt) {
        getQuotaManager().setQuotaState(data.quotaRemaining, data.quotaResetAt);
      }

      setIsGenerationSuccess(true);
      toast.success('Dokumen perencanaan semester berhasil disusun!', { title: 'Berhasil' });
    } catch (error) {
      let errMsg = 'Koneksi internet terputus. Periksa koneksi Anda, lalu coba lagi.';
      if (error instanceof Error && error.name === 'AbortError') {
        errMsg = 'Waktu habis. Silakan coba lagi.';
      }
      setGenerationError(errMsg);
      toast.error(errMsg, { title: 'Kesalahan Sistem' });
    } finally {
      clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  }, [isSubmitting, toast]);

  const handleValidateAndSubmit = useCallback(() => {
    const result = validateAllFormData(formDataRef.current);
    if (!result.isValid) {
      const errorMap: Record<string, string> = {};
      result.errors.forEach(err => {
        errorMap[err.field] = err.message;
      });
      setErrors(errorMap);

      const firstError = result.errors[0];
      const firstFieldLabel = firstError ? (fieldLabels[firstError.field] || firstError.field) : '';
      const count = result.errors.length;

      // Display informative toast notification immediately
      toast.warning(
        `Terdapat ${count} kolom wajib yang belum lengkap. Mengarahkan ke: ${firstFieldLabel}`,
        { title: 'Formulir Belum Lengkap', duration: 5000 }
      );
      
      // Smooth scroll to the first invalid field
      setTimeout(() => {
        const firstErrorField = result.errors[0]?.field;
        if (firstErrorField) {
          scrollToField(firstErrorField);
        }
      }, 100);
      return;
    }

    setErrors({});
    toast.info('Data valid. Memulai penyusunan dokumen dengan AI...', { title: 'Memproses Dokumen' });
    handleSubmit();
  }, [handleSubmit, scrollToField, toast]);

  const handleReset = useCallback(() => {
    if (confirm('Apakah Anda yakin ingin memulai ulang? Semua data yang sudah diisi akan dihapus.')) {
      setFormData(initialFormData);
      setErrors({});
      setIsDirty(false);
      clearFormData();
      setLastSaved(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast.info('Formulir berhasil direset ke kondisi awal.', { title: 'Formulir Direset' });
    }
  }, [toast]);

  const handleQuickExample = useCallback((subject: string) => {
    const examples: Record<string, Partial<FormData>> = {
      'Matematika': {
        guru: { ...initialFormData.guru, mataPelajaran: 'Matematika', tingkatKelas: 7 },
        komponen: { tujuanPembelajaran: 'Peserta didik mampu membandingkan dan melakukan operasi bilangan bulat dalam konteks kehidupan sehari-hari.', materiPembelajaran: 'Bilangan bulat, garis bilangan, operasi penjumlahan dan pengurangan', metodePembelajaran: 'Problem-Based Learning (PBL)', mediaPembelajaran: 'Bahan Manipulatif', sumberBelajar: 'Buku Paket' },
      },
      'IPA': {
        guru: { ...initialFormData.guru, mataPelajaran: 'IPA', tingkatKelas: 7 },
        komponen: { tujuanPembelajaran: 'Peserta didik mampu menjelaskan interaksi makhluk hidup dengan lingkungannya melalui pengamatan.', materiPembelajaran: 'Ekosistem, komponen biotik dan abiotik, rantai makanan', metodePembelajaran: 'Inquiry', mediaPembelajaran: 'Simulasi/Animasi', sumberBelajar: 'Buku Paket' },
      },
      'Bahasa Indonesia': {
        guru: { ...initialFormData.guru, mataPelajaran: 'Bahasa Indonesia', tingkatKelas: 7 },
        komponen: { tujuanPembelajaran: 'Peserta didik mampu mengidentifikasi informasi dan menyajikan kembali isi teks deskripsi secara runtut.', materiPembelajaran: 'Teks deskripsi, gagasan utama, kosakata konkret, struktur teks', metodePembelajaran: 'Cooperative Learning', mediaPembelajaran: 'Lembar Kerja Peserta Didik (LKPD)', sumberBelajar: 'Buku Paket' },
      },
    };
    const sample = examples[subject];
    if (!sample) return;
    const next = {
      ...initialFormData,
      ...sample,
      karakteristik: { ...initialFormData.karakteristik, jumlahPesertaDidik: 32, tingkatPerkembanganKognitif: 'Formal Operational (Usia 11+ tahun)', gayaBelajarDominan: 'Multimodal' },
      desain: { strategiPembelajaranMendalam: 'Murid memahami konsep melalui eksplorasi masalah kontekstual, bekerja sama, lalu merefleksikan strategi dan hasil belajarnya.', habilidadesBerpikirTingkatTinggi: 'Berpikir Kritis', pembelajaranDiferensiasi: 'Sediakan pilihan tingkat tantangan dan dukungan visual atau contoh bertahap sesuai kesiapan murid.', penilaianAutentik: 'Proyek', refleksiPembelajaran: 'Murid menuliskan hal yang dipahami, strategi yang berhasil, dan pertanyaan yang masih dimiliki.' },
    } as FormData;
    setFormData(next);
    formDataRef.current = next;
    saveFormData(next);
    setErrors({});
    setIsDirty(true);
    setLastSaved(new Date());
    toast.info(`Contoh ${subject} sudah dimasukkan. Lengkapi identitas sekolah sebelum generate.`, { title: 'Contoh Form Siap' });
  }, [toast]);

  const handleClearForm = useCallback(() => {
    setFormData(initialFormData);
    formDataRef.current = initialFormData;
    setErrors({});
    setIsDirty(false);
    clearFormData();
    setLastSaved(null);
    toast.info('Semua isian formulir sudah dikosongkan.', { title: 'Formulir Dikosongkan' });
  }, [toast]);

  const handleGenerationSuccess = useCallback(() => {
    setShowGenerationModal(false);
    setIsGenerationSuccess(false);
    if (onComplete) {
      onComplete(formDataRef.current);
    } else {
      router.push('/editor');
    }
  }, [onComplete, router]);

  const handleCloseGenerationModal = useCallback(() => {
    setShowGenerationModal(false);
    setIsGenerationSuccess(false);
    setGenerationError(null);
  }, []);

  const handleContinueWithDraft = useCallback(() => {
    setShowGenerationModal(false);
    setIsGenerationSuccess(false);
    setGenerationError(null);
    const draftHtml = generateDocumentFromFormData(formDataRef.current);
    const draftDoc: SemesterDocument = {
      id: `doc_${Date.now()}`,
      sessionId: typeof window !== 'undefined' ? (localStorage.getItem(STORAGE_KEYS.SESSION_ID) || `session_${Date.now()}`) : `session_${Date.now()}`,
      content: draftHtml,
      formData: formDataRef.current,
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    saveDocument(draftDoc);
    if (onComplete) {
      onComplete(formDataRef.current);
    } else {
      router.push('/editor');
    }
  }, [onComplete, router]);

  const errorCount = Object.keys(errors).length;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="rounded-xl border border-indigo-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">Mulai lebih cepat</h2>
            <p className="text-sm text-gray-600">Masukkan contoh untuk disesuaikan, atau kosongkan seluruh isian.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['Matematika', 'IPA', 'Bahasa Indonesia'].map(subject => (
              <Button key={subject} type="button" variant="outline" size="sm" onClick={() => handleQuickExample(subject)}>Contoh {subject}</Button>
            ))}
            <Button type="button" variant="ghost" size="sm" onClick={handleClearForm}>Kosongkan Form</Button>
          </div>
        </div>
      </div>
      {/* Bagian 1: Identitas Guru */}
      <section 
        id="section-guru" 
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8 scroll-mt-20"
      >
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0">
            1
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Identitas Guru & Satuan Pendidikan
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Data diri pengampu, satuan pendidikan, mata pelajaran, tingkat kelas, dan semester
            </p>
          </div>
        </div>

        <Step1IdentitasGuru
          data={formData.guru}
          onChange={(data) => updateFormData('guru', data)}
          errors={errors}
        />
      </section>

      {/* Bagian 2: Komponen Pembelajaran */}
      <section 
        id="section-komponen" 
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8 scroll-mt-20"
      >
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0">
            2
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Komponen Pembelajaran & Capaian Pembelajaran (CP)
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Tujuan pembelajaran, materi ajar, metode, media, sumber belajar, dan rekomendasi CP
            </p>
          </div>
        </div>

        <Step2KomponenPembelajaran
          guru={formData.guru}
          data={formData.komponen}
          cpList={formData.cpList}
          onChange={(data) => updateFormData('komponen', data)}
          onCPChange={updateCPList}
          errors={errors}
        />
      </section>

      {/* Bagian 3: Karakteristik Peserta Didik */}
      <section 
        id="section-karakteristik" 
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8 scroll-mt-20"
      >
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0">
            3
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Karakteristik Peserta Didik
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Jumlah siswa, perkembangan kognitif, gaya belajar dominan, dan kebutuhan khusus
            </p>
          </div>
        </div>

        <Step3KarakteristikPesertaDidik
          data={formData.karakteristik}
          onChange={(data) => updateFormData('karakteristik', data)}
          errors={errors}
        />
      </section>

      {/* Bagian 4: Desain Pembelajaran Mendalam */}
      <section 
        id="section-desain" 
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8 scroll-mt-20"
      >
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0">
            4
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Desain Pembelajaran Mendalam (Deep Learning)
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Strategi pembelajaran mendalam, pengembangan HOTS, diferensiasi, asesmen autentik, dan refleksi
            </p>
          </div>
        </div>

        <Step4DesainPembelajaranMendalam
          data={formData.desain}
          onChange={(data) => updateFormData('desain', data)}
          errors={errors}
        />
      </section>

      {/* Error Summary Banner if any */}
      {errorCount > 0 && (
        <div 
          role="alert" 
          className="rounded-xl border border-red-200 bg-red-50 p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 text-red-800 font-semibold mb-2">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Terdapat {errorCount} kolom wajib yang belum diisi atau perlu diperbaiki:</span>
          </div>
          <p className="text-sm text-red-700 mb-3">
            Klik nama kolom di bawah untuk langsung menuju kolom yang perlu diperbaiki:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            {Object.entries(errors).map(([field, message]) => (
              <button
                key={field}
                type="button"
                onClick={() => scrollToField(field)}
                className="flex items-center gap-1.5 text-left text-red-800 hover:text-red-950 hover:underline p-1.5 rounded hover:bg-red-100/60 transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                <span className="font-medium">{fieldLabels[field] || field}:</span>
                <span className="text-red-700 truncate">{message}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Form Submission Action Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <Button
            type="button"
            variant="ghost"
            onClick={handleReset}
            className="text-red-600 hover:bg-red-50 w-full sm:w-auto"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Reset Formulir
          </Button>

          {lastSaved && (
            <div className="hidden sm:flex items-center text-xs text-green-700 bg-green-50 px-2.5 py-1 rounded-full border border-green-200">
              <svg className="w-3.5 h-3.5 mr-1 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Draf tersimpan otomatis
            </div>
          )}
        </div>

        <Button
          type="button"
          onClick={handleValidateAndSubmit}
          isLoading={isSubmitting}
          className="w-full sm:w-auto px-8 py-3 text-base font-semibold shadow-md hover:shadow-lg transition-all"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Generate Dokumen Perencanaan
        </Button>
      </div>

      {/* Document Generation Loading Modal */}
      <GenerationLoadingModal
        isOpen={showGenerationModal}
        onClose={handleCloseGenerationModal}
        onRetry={() => {
          setGenerationError(null);
          setIsGenerationSuccess(false);
          handleSubmit();
        }}
        onSuccess={handleGenerationSuccess}
        onContinueWithDraft={handleContinueWithDraft}
        error={generationError}
        isSuccess={isGenerationSuccess}
        quotaRemaining={quotaRemaining ?? undefined}
        startedAt={generationStartedAt}
      />
    </div>
  );
}

// Alias export for clarity
export { FormWizard as SinglePageForm };
