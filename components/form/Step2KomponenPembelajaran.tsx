'use client';

import { useState } from 'react';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import type { LearningComponents, CapaianPembelajaran, GuruIdentity } from '@/types';
import { METODE_PEMBELAJARAN, MEDIA_PEMBELAJARAN, SUMBER_BELAJAR } from '@/constants';
import { getCPRecommendationsWithErrorHandling, RAG_ERROR_MESSAGES } from '@/services/rag';
import { useQuota } from '@/lib/useQuota';

interface Step2Props {
  guru: GuruIdentity;
  data: LearningComponents;
  cpList: CapaianPembelajaran[];
  onChange: (data: LearningComponents) => void;
  onCPChange: (cpList: CapaianPembelajaran[]) => void;
  errors: Record<string, string>;
}

export default function Step2KomponenPembelajaran({ 
  guru,
  data, 
  cpList, 
  onChange, 
  onCPChange, 
  errors 
}: Step2Props) {
  const [isLoadingCP, setIsLoadingCP] = useState(false);
  const [cpError, setCPError] = useState<string | null>(null);
  const [cpSource, setCPSource] = useState<{ label: string; warning?: string; documents: { title: string; url: string }[] } | null>(null);
  const [manualCPInput, setManualCPInput] = useState('');
  const [manualCPKode, setManualCPKode] = useState('CP Manual');
  const [editingCPId, setEditingCPId] = useState<string | null>(null);
  const { isExhausted, formattedResetTime } = useQuota();

  const handleChange = (field: keyof LearningComponents, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const handleGetCPRecommendations = async () => {
    // Check if subject and grade are selected in Identity section
    if (!guru.mataPelajaran || !guru.tingkatKelas) {
      setCPError('Silakan pilih mata pelajaran dan tingkat kelas pada bagian Identitas Guru terlebih dahulu');
      return;
    }

    setIsLoadingCP(true);
    setCPError(null);
    setCPSource(null);

    try {
      const result = await getCPRecommendationsWithErrorHandling({
        mataPelajaran: guru.mataPelajaran,
        tingkatKelas: guru.tingkatKelas,
      });

      if (result.success) {
        onCPChange([...cpList, ...result.recommendations.filter(recommendation => !cpList.some(cp => cp.id === recommendation.id))]);
        setCPSource({ label: result.sourceLabel, warning: result.warning, documents: result.sourceDocuments });
      } else {
        // Handle error with user-friendly message
        setCPError(result.error.message);
        // Show manual entry option when RAG fails
        setShowManualCPEntry(true);
      }
    } catch (error) {
      console.error('Error getting CP recommendations:', error);
      setCPError(RAG_ERROR_MESSAGES.FALLBACK_MESSAGE);
      // Show manual entry option when RAG fails
      setShowManualCPEntry(true);
    } finally {
      setIsLoadingCP(false);
    }
  };

  const handleManualCPEntry = () => {
    if (!manualCPInput.trim()) {
      setCPError('Silakan masukkan deskripsi CP.');
      return;
    }

    const newCP: CapaianPembelajaran = {
      id: `cp-manual-${Date.now()}`,
      kode: manualCPKode.trim() || 'CP Manual',
      deskripsi: manualCPInput.trim(),
      fase: 'Fase',
      mataPelajaran: guru.mataPelajaran,
      tingkatKelas: guru.tingkatKelas,
    };

    onCPChange([...cpList, newCP]);
    setManualCPInput('');
    setCPError(null);
  };

  const handleRemoveCP = (cpId: string) => {
    onCPChange(cpList.filter(cp => cp.id !== cpId));
  };

  const handleEditCP = (cpId: string, field: 'kode' | 'deskripsi', value: string) => {
    onCPChange(cpList.map(cp => cp.id === cpId ? { ...cp, [field]: value } : cp));
  };

  const metodeOptions = METODE_PEMBELAJARAN.map((method) => ({
    value: method,
    label: method,
  }));

  const mediaOptions = MEDIA_PEMBELAJARAN.map((media) => ({
    value: media,
    label: media,
  }));

  const sumberOptions = SUMBER_BELAJAR.map((sumber) => ({
    value: sumber,
    label: sumber,
  }));

  return (
    <div className="space-y-6">
      {/* CP Recommendation Section */}
      <Card className="bg-indigo-50 border-indigo-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="font-semibold text-gray-900">Capaian Pembelajaran (CP)</h3>
            <p className="text-sm text-gray-600 mt-1">
              Cari CP pada basis data Kurikulum Merdeka berdasarkan mata pelajaran dan kelas.
            </p>
          </div>
          <Button
            onClick={handleGetCPRecommendations}
            isLoading={isLoadingCP}
            variant="outline"
            size="sm"
          >
            {isLoadingCP ? 'Mengambil...' : 'Dapatkan Rekomendasi CP'}
          </Button>
        </div>
        {isExhausted && (
          <p className="mt-2 text-xs text-gray-600">
            Kuota AI habis hingga {formattedResetTime}. Rekomendasi CP dari data contoh lokal tetap tersedia.
          </p>
        )}

        {cpSource && (
          <div className={`mt-3 rounded-lg border p-3 ${cpSource.documents.length ? 'border-green-200 bg-green-50' : 'border-amber-300 bg-amber-50'}`}>
            <p className={`text-sm font-semibold ${cpSource.documents.length ? 'text-green-800' : 'text-amber-900'}`}>{cpSource.label}</p>
            {cpSource.warning && <p className="mt-1 text-sm text-amber-800">{cpSource.warning}</p>}
            {cpSource.documents.length > 0 && (
              <ul className="mt-2 list-inside list-disc text-sm text-green-900">
                {cpSource.documents.map((source) => <li key={source.url}><a className="underline" href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}
              </ul>
            )}
          </div>
        )}

        {cpError && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{cpError}</p>
          </div>
        )}

        <div className="mt-4 rounded-lg border border-indigo-200 bg-white p-4">
          <h4 className="font-medium text-gray-900 mb-2">Isi CP secara manual</h4>
          <label htmlFor="manual-cp-code" className="mb-1 block text-sm font-medium text-gray-700">Kode CP</label>
          <input
            id="manual-cp-code"
            value={manualCPKode}
            onChange={(e) => setManualCPKode(e.target.value)}
            placeholder="Contoh: CP 1"
            className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <Textarea
            id="manual-cp-description"
            label="Deskripsi CP"
            value={manualCPInput}
            onChange={(e) => setManualCPInput(e.target.value)}
            placeholder="Tuliskan capaian pembelajaran di sini"
            rows={3}
          />
          <Button onClick={handleManualCPEntry} size="sm" className="mt-3" disabled={!manualCPInput.trim()}>
            Tambah CP
          </Button>
          </div>

        {cpList.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-sm font-medium text-gray-700">
              CP yang dipilih ({cpList.length}):
            </p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {cpList.map((cp) => (
                <div
                  key={cp.id}
                  className="flex items-center justify-between bg-white p-3 rounded-lg border border-indigo-200"
                >
                  <div className="min-w-0 flex-1">
                    {editingCPId === cp.id ? (
                      <div className="space-y-2 pr-3">
                        <input aria-label={`Kode ${cp.kode}`} value={cp.kode} onChange={(e) => handleEditCP(cp.id, 'kode', e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1 text-sm font-medium" />
                        <Textarea aria-label={`Deskripsi ${cp.kode}`} value={cp.deskripsi} onChange={(e) => handleEditCP(cp.id, 'deskripsi', e.target.value)} rows={3} />
                        <button type="button" onClick={() => setEditingCPId(null)} className="text-sm text-indigo-700 underline">Selesai mengedit</button>
                      </div>
                    ) : (
                      <>
                        <span className="font-medium text-indigo-700">{cp.kode}</span>
                        <p className="text-sm text-gray-600 mt-1">{cp.deskripsi}</p>
                      </>
                    )}
                  </div>
                  <button type="button" onClick={() => setEditingCPId(editingCPId === cp.id ? null : cp.id)} className="mr-2 text-sm text-indigo-600 hover:text-indigo-800">{editingCPId === cp.id ? 'Tutup' : 'Edit'}</button>
                  <button
                    type="button"
                    onClick={() => handleRemoveCP(cp.id)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Tujuan Pembelajaran */}
      <Textarea
        id="tujuanPembelajaran"
        name="tujuanPembelajaran"
        label="Tujuan Pembelajaran"
        value={data.tujuanPembelajaran}
        onChange={(e) => handleChange('tujuanPembelajaran', e.target.value)}
        error={errors.tujuanPembelajaran}
        placeholder="Contoh: Setelah mengikuti pembelajaran ini, siswa dapat..."
        helperText="Tuliskan tujuan pembelajaran yang spesifik, terukur, dan relevan"
        required
      />

      {/* Materi Pembelajaran */}
      <Textarea
        id="materiPembelajaran"
        name="materiPembelajaran"
        label="Materi Pembelajaran"
        value={data.materiPembelajaran}
        onChange={(e) => handleChange('materiPembelajaran', e.target.value)}
        error={errors.materiPembelajaran}
        placeholder="Contoh: Bilangan bulat, operasi hitung, sifat-sifat bilangan..."
        helperText="Pisahkan materi dengan koma atau bullet point"
        required
      />

      {/* Metode Pembelajaran */}
      <Select
        id="metodePembelajaran"
        name="metodePembelajaran"
        label="Metode Pembelajaran"
        value={data.metodePembelajaran}
        onChange={(e) => handleChange('metodePembelajaran', e.target.value)}
        error={errors.metodePembelajaran}
        options={metodeOptions}
        required
        helperText="Pilih metode yang paling sesuai dengan karakteristik peserta didik"
      />

      {/* Media Pembelajaran */}
      <Select
        id="mediaPembelajaran"
        name="mediaPembelajaran"
        label="Media Pembelajaran"
        value={data.mediaPembelajaran}
        onChange={(e) => handleChange('mediaPembelajaran', e.target.value)}
        error={errors.mediaPembelajaran}
        options={mediaOptions}
        required
        helperText="Pilih media yang akan digunakan dalam pembelajaran"
      />

      {/* Sumber Belajar */}
      <Select
        id="sumberBelajar"
        name="sumberBelajar"
        label="Sumber Belajar"
        value={data.sumberBelajar}
        onChange={(e) => handleChange('sumberBelajar', e.target.value)}
        error={errors.sumberBelajar}
        options={sumberOptions}
        required
        helperText="Pilih sumber belajar yang akan digunakan"
      />

      <div className="bg-blue-50 p-4 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Tips:</strong> Untuk mendapatkan rekomendasi Capaian Pembelajaran (CP) yang akurat, 
          pastikan Anda telah mengisi data mata pelajaran dan tingkat kelas dengan benar pada bagian Identitas Guru di atas.
        </p>
      </div>
    </div>
  );
}
