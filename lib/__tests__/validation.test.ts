import { 
  validateGuruIdentity, 
  validateLearningComponents, 
  validateStudentCharacteristics, 
  validateDeepLearningDesign,
  validateAllFormData 
} from '../validation';
import type { FormData } from '@/types';

describe('Validation Helpers', () => {
  const completeFormData: FormData = {
    guru: {
      namaGuru: 'Budi Santoso',
      nuptk: '1234567890123456',
      sekolah: 'SMP Negeri 1 Jakarta',
      alamatSekolah: 'Jl. Merdeka No. 1',
      mataPelajaran: 'Matematika',
      tingkatKelas: 7,
      semester: 'Ganjil',
    },
    komponen: {
      tujuanPembelajaran: 'Siswa dapat memahami konsep bilangan bulat',
      materiPembelajaran: 'Bilangan bulat dan operasinya',
      metodePembelajaran: 'Problem-Based Learning (PBL)',
      mediaPembelajaran: 'Buku Teks',
      sumberBelajar: 'Buku Paket',
    },
    karakteristik: {
      jumlahPesertaDidik: 32,
      tingkatPerkembanganKognitif: 'Formal Operational (Usia 11+ tahun)',
      gayaBelajarDominan: 'Visual',
      kebutuhanKhusus: '',
      kondisiSosialEkonomi: '',
    },
    desain: {
      strategiPembelajaranMendalam: 'Inquiry learning dengan studi kasus kontekstual',
      habilidadesBerpikirTingkatTinggi: 'Menganalisis (C4)',
      pembelajaranDiferensiasi: 'Diferensiasi proses dan produk',
      penilaianAutentik: 'Observasi',
      refleksiPembelajaran: 'Evaluasi mingguan pemahaman siswa',
    },
    cpList: [],
  };

  it('validates a completely filled form successfully', () => {
    const result = validateAllFormData(completeFormData);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('flags errors across multiple sections at once for a single-step form', () => {
    const emptyFormData: FormData = {
      guru: {
        namaGuru: '',
        nuptk: '',
        sekolah: '',
        alamatSekolah: '',
        mataPelajaran: '',
        tingkatKelas: 7,
        semester: '' as unknown as 'Ganjil',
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

    const result = validateAllFormData(emptyFormData);
    expect(result.isValid).toBe(false);

    // Verify error fields from all 4 sections are returned together
    const errorFields = result.errors.map(e => e.field);
    expect(errorFields).toContain('namaGuru');
    expect(errorFields).toContain('sekolah');
    expect(errorFields).toContain('tujuanPembelajaran');
    expect(errorFields).toContain('materiPembelajaran');
    expect(errorFields).toContain('jumlahPesertaDidik');
    expect(errorFields).toContain('tingkatPerkembanganKognitif');
    expect(errorFields).toContain('strategiPembelajaranMendalam');
    expect(errorFields).toContain('penilaianAutentik');
  });

  it('validates invalid NUPTK length when provided', () => {
    const data = {
      ...completeFormData,
      guru: {
        ...completeFormData.guru,
        nuptk: '123', // Invalid length
      },
    };
    const result = validateAllFormData(data);
    expect(result.isValid).toBe(false);
    expect(result.errors.find(e => e.field === 'nuptk')).toBeDefined();
  });
});
