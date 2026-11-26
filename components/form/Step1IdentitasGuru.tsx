'use client';

import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import type { GuruIdentity } from '@/types';
import { MATA_PELAJARAN, TINGKAT_KELAS, SEMESTER } from '@/constants';

interface Step1Props {
  data: GuruIdentity;
  onChange: (data: GuruIdentity) => void;
  errors: Record<string, string>;
}

export default function Step1IdentitasGuru({ data, onChange, errors }: Step1Props) {
  const handleChange = (field: keyof GuruIdentity, value: string | number) => {
    onChange({ ...data, [field]: value });
  };

  const gradeOptions = TINGKAT_KELAS.map((grade) => ({
    value: grade.toString(),
    label: `Kelas ${grade}`,
  }));

  const semesterOptions = SEMESTER.map((semester) => ({
    value: semester,
    label: semester,
  }));

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <Input
          id="namaGuru"
          name="namaGuru"
          label="Nama Guru"
          value={data.namaGuru}
          onChange={(e) => handleChange('namaGuru', e.target.value)}
          error={errors.namaGuru}
          placeholder="Masukkan nama lengkap Anda"
          required
        />

        <Input
          id="nuptk"
          name="nuptk"
          label="NUPTK"
          value={data.nuptk}
          onChange={(e) => handleChange('nuptk', e.target.value)}
          error={errors.nuptk}
          placeholder="Masukkan 16 digit NUPTK (opsional)"
          maxLength={16}
          helperText="Opsional. Jika diisi, masukkan 16 digit NUPTK."
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Input
          id="sekolah"
          name="sekolah"
          label="Nama Sekolah"
          value={data.sekolah}
          onChange={(e) => handleChange('sekolah', e.target.value)}
          error={errors.sekolah}
          placeholder="Masukkan nama sekolah"
          required
        />

        <Input
          id="alamatSekolah"
          name="alamatSekolah"
          label="Alamat Sekolah"
          value={data.alamatSekolah}
          onChange={(e) => handleChange('alamatSekolah', e.target.value)}
          error={errors.alamatSekolah}
          placeholder="Masukkan alamat sekolah"
          required
        />
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Input
          id="mataPelajaran"
          name="mataPelajaran"
          label="Mata Pelajaran"
          value={data.mataPelajaran}
          onChange={(e) => handleChange('mataPelajaran', e.target.value)}
          error={errors.mataPelajaran}
          list="mata-pelajaran-options"
          placeholder="Pilih atau ketik mata pelajaran"
          helperText="Pilih dari daftar atau masukkan mata pelajaran lain."
          required
        />
        <datalist id="mata-pelajaran-options">
          {MATA_PELAJARAN.map((subject) => <option key={subject} value={subject} />)}
        </datalist>

        <Select
          id="tingkatKelas"
          name="tingkatKelas"
          label="Tingkat Kelas"
          value={data.tingkatKelas ? data.tingkatKelas.toString() : ''}
          onChange={(e) => handleChange('tingkatKelas', parseInt(e.target.value, 10) || 7)}
          error={errors.tingkatKelas}
          options={gradeOptions}
          required
        />

        <Select
          id="semester"
          name="semester"
          label="Semester"
          value={data.semester}
          onChange={(e) => handleChange('semester', e.target.value as 'Ganjil' | 'Genap')}
          error={errors.semester}
          options={semesterOptions}
          required
        />
      </div>

      <div className="bg-blue-50 p-4 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Catatan:</strong> Pastikan data yang Anda masukkan benar karena data ini 
          akan digunakan untuk menyusun dokumen perencanaan pembelajaran semester.
        </p>
      </div>
    </div>
  );
}
