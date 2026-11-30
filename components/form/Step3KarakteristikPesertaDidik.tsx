'use client';

import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import type { StudentCharacteristics } from '@/types';
import { TINGKAT_PERKEMBANGAN, GAYA_BELAJAR } from '@/constants';

interface Step3Props {
  data: StudentCharacteristics;
  onChange: (data: StudentCharacteristics) => void;
  errors: Record<string, string>;
}

export default function Step3KarakteristikPesertaDidik({ data, onChange, errors }: Step3Props) {
  const handleChange = (field: keyof StudentCharacteristics, value: string | number) => {
    onChange({ ...data, [field]: value });
  };

  const perkembanganOptions = TINGKAT_PERKEMBANGAN.map((option) => ({
    value: option,
    label: option,
  }));

  const gayaBelajarOptions = GAYA_BELAJAR.map((gaya) => ({
    value: gaya,
    label: gaya,
  }));

  const addSuggestion = (field: 'identifikasiMurid' | 'karakteristikMateri', suggestion: string) => {
    const current = data[field] || '';
    handleChange(field, current ? `${current}\n${suggestion}` : suggestion);
  };

  return (
    <div className="space-y-6">
      {/* Jumlah Peserta Didik */}
      <Input
        id="jumlahPesertaDidik"
        name="jumlahPesertaDidik"
        label="Jumlah Peserta Didik"
        type="number"
        value={data.jumlahPesertaDidik || ''}
        onChange={(e) => handleChange('jumlahPesertaDidik', parseInt(e.target.value) || 0)}
        error={errors.jumlahPesertaDidik}
        placeholder="Masukkan jumlah siswa"
        min={1}
        required
        helperText="Masukkan jumlah peserta didik dalam satu kelas"
      />

      {/* Tingkat Perkembangan Kognitif */}
      <Select
        id="tingkatPerkembanganKognitif"
        name="tingkatPerkembanganKognitif"
        label="Tingkat Perkembangan Kognitif"
        value={data.tingkatPerkembanganKognitif}
        onChange={(e) => handleChange('tingkatPerkembanganKognitif', e.target.value)}
        error={errors.tingkatPerkembanganKognitif}
        options={perkembanganOptions}
        required
        helperText="Pilih berdasarkan teori perkembangan kognitif Piaget"
      />

      {/* Gaya Belajar Dominan */}
      <Select
        id="gayaBelajarDominan"
        name="gayaBelajarDominan"
        label="Gaya Belajar Dominan"
        value={data.gayaBelajarDominan}
        onChange={(e) => handleChange('gayaBelajarDominan', e.target.value)}
        error={errors.gayaBelajarDominan}
        options={gayaBelajarOptions}
        required
        helperText="Pilih gaya belajar yang paling banyak digunakan peserta didik"
      />

      {/* Kebutuhan Khusus (Optional) */}
      <Textarea
        id="kebutuhanKhusus"
        name="kebutuhanKhusus"
        label="Kebutuhan Khusus (Opsional)"
        value={data.kebutuhanKhusus || ''}
        onChange={(e) => handleChange('kebutuhanKhusus', e.target.value)}
        error={errors.kebutuhanKhusus}
        placeholder="Contoh: Disleksia, ADHD, tunanetra, dll."
        helperText="Isi jika ada peserta didik dengan kebutuhan khusus"
      />

      {/* Kondisi Sosial Ekonomi (Optional) */}
      <Textarea
        id="kondisiSosialEkonomi"
        name="kondisiSosialEkonomi"
        label="Kondisi Sosial Ekonomi (Opsional)"
        value={data.kondisiSosialEkonomi || ''}
        onChange={(e) => handleChange('kondisiSosialEkonomi', e.target.value)}
        error={errors.kondisiSosialEkonomi}
        placeholder="Contoh: Sebagian besar dari keluarga ekonomi menengah..."
        helperText="Informasi ini membantu dalam diferensiasi pembelajaran"
      />

      <Textarea id="identifikasiMurid" name="identifikasiMurid" label="Identifikasi Murid (Opsional)" value={data.identifikasiMurid || ''} onChange={(e) => handleChange('identifikasiMurid', e.target.value)} placeholder="Jelaskan kesiapan, minat, atau kebutuhan belajar murid" />
      <div className="flex flex-wrap gap-2">
        {[
          'Mayoritas murid memiliki gaya belajar visual dan kinestetik, menyukai aktivitas langsung, dan membutuhkan contoh konkret sebelum memahami teori.',
          'Kesiapan belajar murid beragam; sebagian memahami materi dasar secara mandiri, sebagian memerlukan bimbingan bertahap dan dukungan visual.',
          'Murid antusias dengan teknologi dan permainan edukatif, serta aktif saat berdiskusi dan bekerja dalam kelompok kecil.',
        ].map((suggestion) => (
          <button key={suggestion} type="button" onClick={() => addSuggestion('identifikasiMurid', suggestion)} className="rounded-full border border-indigo-200 bg-white px-3 py-2 text-left text-xs text-indigo-800 hover:bg-indigo-50">+ {suggestion}</button>
        ))}
      </div>
      <Textarea id="karakteristikMateri" name="karakteristikMateri" label="Karakteristik Materi (Opsional)" value={data.karakteristikMateri || ''} onChange={(e) => handleChange('karakteristikMateri', e.target.value)} placeholder="Jelaskan sifat, konteks, atau tingkat abstraksi materi" />
      <div className="flex flex-wrap gap-2">
        {[
          'Materi memuat konsep abstrak yang terbantu dengan alat peraga atau simulasi dan kaitan dengan kehidupan sehari-hari.',
          'Materi berfokus pada pemecahan masalah kontekstual, analisis kritis, dan kolaborasi kelompok.',
          'Materi bersifat eksploratif dan kreatif, dengan ruang bagi murid menghasilkan karya sesuai minat dan bakat.',
        ].map((suggestion) => (
          <button key={suggestion} type="button" onClick={() => addSuggestion('karakteristikMateri', suggestion)} className="rounded-full border border-indigo-200 bg-white px-3 py-2 text-left text-xs text-indigo-800 hover:bg-indigo-50">+ {suggestion}</button>
        ))}
      </div>

      <div className="bg-indigo-50 p-4 rounded-lg">
        <h4 className="font-medium text-indigo-900 mb-2">Mengapa data ini penting?</h4>
        <ul className="text-sm text-indigo-800 space-y-1 list-disc list-inside">
          <li>Jumlah siswa menentukan strategi pengelompokan</li>
          <li>Tingkat perkembangan kognitif menentukan kompleksitas materi</li>
          <li>Gaya belajar membantu pemilihan metode yang tepat</li>
          <li>Kebutuhan khusus dan kondisi sosial ekonomi mendukung pembelajaran diferensiasi</li>
        </ul>
      </div>
    </div>
  );
}
