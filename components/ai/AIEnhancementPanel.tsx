'use client';

import { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';
import { DAILY_QUOTA } from '@/constants';

// Document sections available for enhancement (aligned with document-template SectionId)
const DOCUMENT_SECTIONS = [
  { id: 'halaman-judul', label: 'Halaman Judul' },
  { id: 'identitas-guru', label: 'Identitas Guru' },
  { id: 'kalender-pendidikan', label: 'Kalender Pendidikan' },
  { id: 'struktur-kurikulum', label: 'Struktur Kurikulum' },
  { id: 'capaian-pembelajaran', label: 'Capaian Pembelajaran (CP)' },
  { id: 'tujuan-pembelajaran', label: 'Tujuan Pembelajaran' },
  { id: 'materi-pembelajaran', label: 'Materi Pembelajaran' },
  { id: 'metode-pembelajaran', label: 'Metode Pembelajaran' },
  { id: 'media-pembelajaran', label: 'Media Pembelajaran' },
  { id: 'sumber-belajar', label: 'Sumber Belajar' },
  { id: 'karakteristik-peserta-didik', label: 'Karakteristik Peserta Didik' },
  { id: 'desain-pembelajaran-mendalam', label: 'Desain Pembelajaran Mendalam' },
  { id: 'rencana-penilaian', label: 'Rencana Penilaian' },
  { id: 'ruang-tanda-tangan', label: 'Ruang Tanda Tangan' },
];

interface AIEnhancementPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onEnhanceSection: (sectionId: string) => Promise<void>;
  onEnhanceFull: () => Promise<void>;
  isEnhancing: boolean;
  quotaRemaining: number;
  canUseAI: boolean;
  formattedResetTime?: string;
}

export default function AIEnhancementPanel({
  isOpen,
  onClose,
  onEnhanceSection,
  onEnhanceFull,
  isEnhancing,
  quotaRemaining,
  canUseAI,
  formattedResetTime,
}: AIEnhancementPanelProps) {
  const [selectedSection, setSelectedSection] = useState<string>(DOCUMENT_SECTIONS[0]?.id || '');
  const [enhanceMode, setEnhanceMode] = useState<'section' | 'full'>('section');

  // Reset section selection when panel opens
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedSection(DOCUMENT_SECTIONS[0].id);
      setEnhanceMode('section');
    }
  }, [isOpen]);

  // Calculate quota percentage
  const quotaPercentage = (quotaRemaining / DAILY_QUOTA) * 100;
  const isLowQuota = quotaRemaining <= 2;
  const isExhausted = quotaRemaining === 0;

  // Get current section label
  const currentSectionLabel = DOCUMENT_SECTIONS.find(s => s.id === selectedSection)?.label || '';

  const handleEnhanceSection = async () => {
    if (!selectedSection || isEnhancing || !canUseAI) return;
    await onEnhanceSection(selectedSection);
  };

  const handleEnhanceFull = async () => {
    if (isEnhancing || !canUseAI) return;
    await onEnhanceFull();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-white shadow-xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            AI Penyempurnaan
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Tutup panel"
          >
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Quota Display */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Kuota AI</span>
              <span className={`text-sm font-bold ${
                isExhausted ? 'text-red-600' : isLowQuota ? 'text-amber-600' : 'text-green-600'
              }`}>
                {quotaRemaining}/{DAILY_QUOTA}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  isExhausted ? 'bg-red-500' : isLowQuota ? 'bg-amber-500' : 'bg-green-500'
                }`}
                style={{ width: `${quotaPercentage}%` }}
              />
            </div>
            {isExhausted && formattedResetTime && (
              <p className="mt-2 text-xs text-red-600">
                Kuota akan reset pada jam {formattedResetTime}
              </p>
            )}
          </div>

          {/* Mode Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pilih mode penyempurnaan:
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setEnhanceMode('section')}
                className={`flex-1 px-3 py-2 text-sm rounded-lg border transition-colors ${
                  enhanceMode === 'section'
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Bagian Tertentu
              </button>
              <button
                onClick={() => setEnhanceMode('full')}
                className={`flex-1 px-3 py-2 text-sm rounded-lg border transition-colors ${
                  enhanceMode === 'full'
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Seluruh Dokumen
              </button>
            </div>
          </div>

          {/* Section Selector */}
          {enhanceMode === 'section' && (
            <div className="mb-4">
              <label
                htmlFor="section-select"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Pilih Bagian Dokumen:
              </label>
              <select
                id="section-select"
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                disabled={isEnhancing || !canUseAI}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                {DOCUMENT_SECTIONS.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-gray-500">
                Bagian yang dipilih akan disempurnakan oleh AI dengan mempertimbangkan konteks dokumen secara keseluruhan.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            {enhanceMode === 'section' ? (
              <Button
                onClick={handleEnhanceSection}
                disabled={isEnhancing || !canUseAI || !selectedSection}
                isLoading={isEnhancing}
                className="w-full"
              >
                {isEnhancing
                  ? 'Menyempurnakan...'
                  : `Sempurnakan: ${currentSectionLabel}`}
              </Button>
            ) : (
              <Button
                onClick={handleEnhanceFull}
                disabled={isEnhancing || !canUseAI}
                isLoading={isEnhancing}
                className="w-full"
              >
                {isEnhancing
                  ? 'Menyempurnakan...'
                  : 'Sempurnakan Seluruh Dokumen'}
              </Button>
            )}

            {!canUseAI && (
              <p className="text-sm text-red-600 text-center">
                Kuota AI telah habis. Coba lagi besok.
              </p>
            )}

            {canUseAI && quotaRemaining <= 2 && (
              <p className="text-xs text-amber-600 text-center">
                Perhatian: Kuota AI tersisa sedikit ({quotaRemaining}x)
              </p>
            )}
          </div>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
            <h4 className="text-sm font-medium text-blue-800 mb-1">
              💡 Tips Penggunaan AI
            </h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• Gunakan &quot;Sempurnakan Bagian&quot; untuk memperbaiki bagian tertentu saja</li>
              <li>• Gunakan &quot;Sempurnakan Seluruh&quot; untuk perbaikan menyeluruh</li>
              <li>• Setiap penyempurnaan menggunakan 1 kuota AI</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}