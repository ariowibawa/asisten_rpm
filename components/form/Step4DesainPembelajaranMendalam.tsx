'use client';

import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import type { DeepLearningDesign } from '@/types';
import { KETERAMPILAN_BERPIKIR, JENIS_PENILAIAN } from '@/constants';

interface Step4Props {
  data: DeepLearningDesign;
  onChange: (data: DeepLearningDesign) => void;
  errors: Record<string, string>;
}

export default function Step4DesainPembelajaranMendalam({ data, onChange, errors }: Step4Props) {
  const handleChange = (field: keyof DeepLearningDesign, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const hotsOptions = KETERAMPILAN_BERPIKIR.map((skill) => ({
    value: skill,
    label: skill,
  }));

  const penilaianOptions = JENIS_PENILAIAN.map((jenis) => ({
    value: jenis,
    label: jenis,
  }));

  return (
    <div className="space-y-6">
      {/* Pengantar tentang Pembelajaran Mendalam */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
        <h3 className="font-semibold text-indigo-900 mb-2">
          Pembelajaran Mendalam (Deep Learning)
        </h3>
        <p className="text-sm text-indigo-800">
          Pembelajaran Mendalam adalah pendekatan pembelajaran yang mendorong peserta didik untuk 
          memahami konsep secara mendalam, berpikir kritis, dan menghubungkan pengetahuan dengan 
          kehidupan nyata. Pendekatan ini mengembangkan keterampilan berpikir tingkat tinggi (HOTS).
        </p>
      </div>

      {/* Strategi Pembelajaran Mendalam */}
      <Textarea
        id="strategiPembelajaranMendalam"
        name="strategiPembelajaranMendalam"
        label="Strategi Pembelajaran Mendalam"
        value={data.strategiPembelajaranMendalam}
        onChange={(e) => handleChange('strategiPembelajaranMendalam', e.target.value)}
        error={errors.strategiPembelajaranMendalam}
        placeholder="Contoh: Menggunakan pendekatan Inquiry yang mendorong siswa untuk menemukan sendiri konsep..."
        helperText="Jelaskan strategi yang akan digunakan untuk mendorong pembelajaran mendalam"
        required
      />

      {/* Keterampilan Berpikir Tingkat Tinggi (HOTS) */}
      <Select
        id="habilidadesBerpikirTingkatTinggi"
        name="habilidadesBerpikirTingkatTinggi"
        label="Keterampilan Berpikir Tingkat Tinggi (HOTS)"
        value={data.habilidadesBerpikirTingkatTinggi}
        onChange={(e) => handleChange('habilidadesBerpikirTingkatTinggi', e.target.value)}
        error={errors.habilidadesBerpikirTingkatTinggi}
        options={hotsOptions}
        required
        helperText="Pilih keterampilan berpikir yang akan dikembangkan"
      />

      {/* Pembelajaran Diferensiasi */}
      <Textarea
        id="pembelajaranDiferensiasi"
        name="pembelajaranDiferensiasi"
        label="Pembelajaran Diferensiasi"
        value={data.pembelajaranDiferensiasi}
        onChange={(e) => handleChange('pembelajaranDiferensiasi', e.target.value)}
        error={errors.pembelajaranDiferensiasi}
        placeholder="Contoh: Memberikan tugas berbeda berdasarkan tingkat kemampuan siswa..."
        helperText="Jelaskan bagaimana Anda akan melakukan diferensiasi untuk memenuhi kebutuhan beragam peserta didik"
        required
      />

      {/* Penilaian Autentik */}
      <Select
        id="penilaianAutentik"
        name="penilaianAutentik"
        label="Penilaian Autentik"
        value={data.penilaianAutentik}
        onChange={(e) => handleChange('penilaianAutentik', e.target.value)}
        error={errors.penilaianAutentik}
        options={penilaianOptions}
        required
        helperText="Pilih jenis penilaian yang akan digunakan untuk mengukur kompetensi peserta didik"
      />

      {/* Refleksi Pembelajaran */}
      <Textarea
        id="refleksiPembelajaran"
        name="refleksiPembelajaran"
        label="Refleksi Pembelajaran"
        value={data.refleksiPembelajaran}
        onChange={(e) => handleChange('refleksiPembelajaran', e.target.value)}
        error={errors.refleksiPembelajaran}
        placeholder="Contoh: Apakah tujuan pembelajaran tercapai? Apa yang perlu diperbaiki?..."
        helperText="Tuliskan rencana refleksi setelah pembelajaran selesai"
        required
      />

      {/* Panduan Tambahan */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">Panduan Pembelajaran Mendalam</h4>
        <div className="space-y-3">
          <div>
            <h5 className="text-sm font-semibold text-gray-700">1. Keterampilan Berpikir Tingkat Tinggi (HOTS)</h5>
            <p className="text-sm text-gray-600">
              Fokus pada analisis (C4), evaluasi (C5), dan kreasi (C6) - bukan hanya hafalan.
            </p>
          </div>
          <div>
            <h5 className="text-sm font-semibold text-gray-700">2. Pembelajaran Diferensiasi</h5>
            <p className="text-sm text-gray-600">
              Sesuaikan konten, proses, produk, dan lingkungan belajar dengan kebutuhan peserta didik.
            </p>
          </div>
          <div>
            <h5 className="text-sm font-semibold text-gray-700">3. Penilaian Autentik</h5>
            <p className="text-sm text-gray-600">
              Gunakan penilaian yang mencerminkan pembelajaran autentik dan nyata, bukan hanya tes tertulis.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}