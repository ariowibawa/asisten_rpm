'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { RichTextEditor } from '@/components/editor';
import AIEnhancementPanel from '@/components/ai/AIEnhancementPanel';
import ComparisonModal from '@/components/ai/ComparisonModal';
import { loadFormData, loadDocument, saveDocument, clearFormData } from '@/lib/storage';
import { useQuota } from '@/lib/useQuota';
import { getQuotaManager } from '@/lib/quota';
import { generateDocument, enhanceDocument } from '@/services/ai';
import { generatePDF, downloadPDF } from '@/services/pdf';
import type { FormData, SemesterDocument, GuruIdentity } from '@/types';
import { DAILY_QUOTA } from '@/constants';

export default function EditorPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData | null>(null);
  const [document, setDocument] = useState<SemesterDocument | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { canUseAI, remainingQuota: quota, formattedResetTime, isExhausted } = useQuota();
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [editedContent, setEditedContent] = useState<string>('');
  const [hasChanges, setHasChanges] = useState(false);
  const [isAIEnhancementPanelOpen, setIsAIEnhancementPanelOpen] = useState(false);
  
  // Enhancement comparison state (Requirement 11.4, 11.5)
  const [originalContent, setOriginalContent] = useState<string>('');
  const [enhancedContent, setEnhancedContent] = useState<string>('');
  const [showComparison, setShowComparison] = useState(false);

  // Load form data and document on mount
  useEffect(() => {
    const savedFormData = loadFormData();
    const savedDocument = loadDocument();

    if (!savedFormData) {
      router.push('/form');
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormData(savedFormData);

    if (savedDocument) {
      setDocument(savedDocument);
      setEditedContent(savedDocument.content);
    }
  }, [router]);

  // Auto-save edited content
  useEffect(() => {
    if (hasChanges && document) {
      const timeout = setTimeout(() => {
        const updatedDoc = { ...document, content: editedContent, updatedAt: new Date() };
        setDocument(updatedDoc);
        saveDocument(updatedDoc);
        setHasChanges(false);
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [editedContent, hasChanges, document]);

  const handleGenerateDocument = async () => {
    if (!formData) return;

    if (!canUseAI) {
      setMessage({ type: 'error', text: `Kuota AI hari ini telah habis. Reset pada jam ${formattedResetTime}.` });
      return;
    }

    setIsGenerating(true);
    setMessage(null);

    try {
      const response = await generateDocument({
        formData,
        sessionId: localStorage.getItem('ai_rpm_session_id') || 'unknown',
      });

      // Update local quota from server response
      if (response.quotaRemaining !== undefined) {
        // Update the quota manager with server's remaining quota
        const quotaManager = getQuotaManager();
        quotaManager.setQuotaState(response.quotaRemaining, response.quotaResetAt || quotaManager.getResetTime());
      }

      setDocument(response.document);
      setEditedContent(response.document.content);
      saveDocument(response.document);
      setMessage({ type: 'success', text: 'Dokumen berhasil dibuat!' });
    } catch (error) {
      console.error('Error generating document:', error);
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Gagal membuat dokumen. Silakan coba lagi.' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEnhance = async (section?: string) => {
    if (!document) return;

    if (!canUseAI) {
      setMessage({ type: 'error', text: `Kuota AI hari ini telah habis. Reset pada jam ${formattedResetTime}.` });
      return;
    }

    setIsAIEnhancementPanelOpen(false);
    setIsEnhancing(true);
    setMessage(null);

    try {
      // Store original content before enhancement (Requirement 11.5)
      setOriginalContent(editedContent);

      const result = await enhanceDocument({
        documentId: document.id,
        documentContent: editedContent,
        section,
        enhanceFull: !section,
        sessionId: localStorage.getItem('ai_rpm_session_id') || 'unknown',
      });

      // Store enhanced content for comparison (Requirement 11.4)
      setEnhancedContent(result.enhanced);
      
      // Update local quota from server response (Requirement 11.3)
      if (result.quotaRemaining !== undefined) {
        const quotaManager = getQuotaManager();
        quotaManager.setQuotaState(result.quotaRemaining, result.quotaResetAt || quotaManager.getResetTime());
      }

      // Show comparison modal instead of immediately replacing content
      setShowComparison(true);
      setMessage({ type: 'success', text: section ? `Bagian berhasil disempurnakan!` : 'Dokumen berhasil disempurnakan!' });
    } catch (error) {
      console.error('Error enhancing document:', error);
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Gagal menyempurnakan dokumen. Silakan coba lagi.' });
    } finally {
      setIsEnhancing(false);
    }
  };

  // Handle accept - replace original with enhanced content (Requirement 11.4)
  const handleAcceptEnhancement = () => {
    setEditedContent(enhancedContent);
    setHasChanges(true);
    setShowComparison(false);
    setOriginalContent('');
    setEnhancedContent('');
    setMessage({ type: 'success', text: 'Penyempurnaan telah diterapkan!' });
  };

  // Handle reject - keep original content (Requirement 11.5)
  const handleRejectEnhancement = () => {
    setShowComparison(false);
    setOriginalContent('');
    setEnhancedContent('');
    setMessage({ type: 'info', text: 'Dokumen asli tetap dipertahankan.' });
  };

  const handleExportPDF = async () => {
    if (!document) return;

    setIsExporting(true);
    setMessage(null);

    try {
      const updatedDoc = { ...document, content: editedContent };
      const result = await generatePDF({ document: updatedDoc });
      downloadPDF(result.blob, result.filename);
      setMessage({ type: 'success', text: 'PDF berhasil diunduh!' });
    } catch (error) {
      console.error('Error exporting PDF:', error);
      setMessage({ type: 'error', text: 'Gagal mengekspor PDF. Silakan coba lagi.' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleNewDocument = () => {
    if (confirm('Apakah Anda yakin ingin membuat dokumen baru? Data saat ini akan hilang.')) {
      clearFormData();
      localStorage.removeItem('ai_rpm_document');
      router.push('/form');
    }
  };

  const generateFilename = (guru: GuruIdentity): string => {
    const namaGuru = guru.namaGuru.replace(/[^a-zA-Z0-9]/g, '_');
    const mataPelajaran = guru.mataPelajaran.replace(/[^a-zA-Z0-9]/g, '_');
    return `${namaGuru}_${mataPelajaran}_${guru.tingkatKelas}_${guru.semester}.html`;
  };

  const handleDownloadHTML = () => {
    if (!formData) return;
    const blob = new Blob([editedContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = generateFilename(formData.guru);
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!formData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Editor Dokumen
              </h1>
              <p className="text-gray-600">
                {formData.guru.namaGuru} - {formData.guru.mataPelajaran} Kelas {formData.guru.tingkatKelas}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {!document && (
                <Button
                  onClick={handleGenerateDocument}
                  isLoading={isGenerating}
                  disabled={quota <= 0}
                >
                  {isGenerating ? 'Membuat...' : 'Generate Dokumen'}
                </Button>
              )}

              {document && (
                <>
                  <Button
                    onClick={() => setIsAIEnhancementPanelOpen(true)}
                    variant="outline"
                    isLoading={isEnhancing}
                    disabled={quota <= 0}
                  >
                    AI Penyempurnaan
                  </Button>

                  <Button
                    onClick={handleExportPDF}
                    variant="secondary"
                    isLoading={isExporting}
                  >
                    Unduh PDF
                  </Button>

                  <Button
                    onClick={handleDownloadHTML}
                    variant="outline"
                  >
                    Unduh HTML
                  </Button>
                </>
              )}

              <Button
                onClick={handleNewDocument}
                variant="ghost"
              >
                Dokumen Baru
              </Button>
            </div>
          </div>

          {/* Message */}
          {message && (
            <div
              role={message.type === 'error' ? 'alert' : 'status'}
              aria-live={message.type === 'error' ? 'assertive' : 'polite'}
              className={`mb-6 p-4 rounded-lg ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : message.type === 'info'
                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Quota Warning */}
          {isExhausted && (
            <div className="mb-6 p-4 bg-red-50 rounded-lg border border-red-200">
              <p className="text-red-800">
                <strong>Kuota Habis:</strong> Kuota AI hari ini telah habis. Reset pada jam {formattedResetTime}.
              </p>
            </div>
          )}
          {!isExhausted && quota <= 2 && (
            <div className="mb-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
              <p className="text-amber-800">
                <strong>Perhatian:</strong> Kuota AI tersisa {quota}/{DAILY_QUOTA} kali penggunaan.
                Gunakan dengan bijak.
              </p>
            </div>
          )}

          {/* Document Content */}
          {document ? (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Konten Dokumen</h2>
                {hasChanges && (
                  <span className="text-sm text-amber-600">● Tersimpan otomatis</span>
                )}
              </div>
              
              {/* Rich Text Editor */}
              <RichTextEditor
                content={editedContent}
                onChange={(content) => {
                  setEditedContent(content);
                  setHasChanges(true);
                }}
              />

              {/* Document Preview */}
              <div className="mt-6">
                <h3 className="font-semibold text-gray-900 mb-4">Pratinjau Dokumen</h3>
                <div 
                  className="border border-gray-200 rounded-lg p-6 bg-white prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: editedContent }}
                />
              </div>
            </Card>
          ) : (
            <Card className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Dokumen Belum Dibuat
              </h3>
              <p className="text-gray-600 mb-6">
                Klik tombol &quot;Generate Dokumen&quot; untuk membuat dokumen perencanaan pembelajaran semester
              </p>
              <Button
                onClick={handleGenerateDocument}
                isLoading={isGenerating}
                disabled={quota <= 0}
              >
                {isGenerating ? 'Membuat...' : 'Generate Dokumen'}
              </Button>
              {quota <= 0 && (
                <p className="mt-3 text-sm text-red-600">
                  Kuota AI telah habis. Coba lagi besok.
                </p>
              )}
            </Card>
          )}
        </div>
      </main>

      {/* AI Enhancement Panel */}
      {document && (
        <AIEnhancementPanel
          isOpen={isAIEnhancementPanelOpen}
          onClose={() => setIsAIEnhancementPanelOpen(false)}
          onEnhanceSection={handleEnhance}
          onEnhanceFull={() => handleEnhance()}
          isEnhancing={isEnhancing}
          quotaRemaining={quota}
          canUseAI={canUseAI}
          formattedResetTime={formattedResetTime}
        />
      )}

      {/* Comparison Modal - shows original vs enhanced (Requirements 11.4, 11.5) */}
      <ComparisonModal
        isOpen={showComparison}
        originalContent={originalContent}
        enhancedContent={enhancedContent}
        onAccept={handleAcceptEnhancement}
        onReject={handleRejectEnhancement}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500">
            AI Semester Learning Plan Assistant © 2025
          </p>
        </div>
      </footer>
    </div>
  );
}
