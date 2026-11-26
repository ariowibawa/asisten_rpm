'use client';

import { useState, useEffect, useRef } from 'react';
import Button from '@/components/ui/Button';
import QuotaDisplay from '@/components/ui/QuotaDisplay';
import { AI_REQUEST_TIMEOUT_MS } from '@/constants';

interface GenerationLoadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRetry: () => void;
  onSuccess?: () => void;
  onContinueWithDraft?: () => void;
  error?: string | null;
  isSuccess?: boolean;
  quotaRemaining?: number;
  startedAt: number;
}

export default function GenerationLoadingModal({
  isOpen,
  onClose,
  onRetry,
  onSuccess,
  onContinueWithDraft,
  error,
  isSuccess,
  quotaRemaining,
  startedAt,
}: GenerationLoadingModalProps) {
  const [clockNow, setClockNow] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => setClockNow(Date.now()), 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () => Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'));
    (focusable()[0] ?? dialog).focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'Tab') {
        const items = focusable();
        if (!items.length) {
          event.preventDefault();
          dialog.focus();
        } else if (event.shiftKey && document.activeElement === items[0]) {
          event.preventDefault();
          items[items.length - 1].focus();
        } else if (!event.shiftKey && document.activeElement === items[items.length - 1]) {
          event.preventDefault();
          items[0].focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen, onClose]);

  const elapsedSeconds = Math.max(0, Math.floor((clockNow - startedAt) / 1000));
  const timeoutSeconds = Math.ceil(AI_REQUEST_TIMEOUT_MS / 1000);
  const timeRemaining = Math.max(0, timeoutSeconds - elapsedSeconds);

  // Determine modal state
  const isError = !!error;
  const isTimeout = timeRemaining === 0 && !isError;
  const showSuccess = isSuccess && !isError && !isTimeout;
  
  // Auto-close on success after a brief delay
  useEffect(() => {
    if (isOpen && showSuccess && onSuccess) {
      const timer = setTimeout(() => {
        onSuccess();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, showSuccess, onSuccess]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* Modal Content */}
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="generation-modal-title" tabIndex={-1} className="relative bg-white rounded-2xl shadow-2xl p-5 sm:p-8 max-w-md w-full mx-4 transform transition-all">
        {showSuccess ? (
          <>
            {/* Success State */}
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>

              <h3 id="generation-modal-title" className="text-xl font-bold text-gray-900 mb-2">
                Dokumen Berhasil Dibuat!
              </h3>

              <p className="text-gray-600 mb-4">
                Dokumen perencanaan pembelajaran semester Anda telah siap.
              </p>

              {/* Quota Display */}
              {quotaRemaining !== undefined && quotaRemaining !== null && (
                <div className="flex justify-center mb-6">
                  <QuotaDisplay showLabel showResetTime />
                </div>
              )}

              <div className="flex gap-3 justify-center">
                <Button onClick={onSuccess}>
                  Lihat Dokumen
                </Button>
              </div>
            </div>
          </>
        ) : isError || isTimeout ? (
          <>
            {/* Error/Timeout State */}
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>

              <h3 id="generation-modal-title" className="text-xl font-bold text-gray-900 mb-2">
                {isTimeout ? 'Waktu Habis' : 'Terjadi Kesalahan'}
              </h3>

              <p role="alert" className="text-gray-600 mb-4">
                {isTimeout
                  ? 'Waktu habis. Silakan coba lagi.'
                  : error}
              </p>

              {/* Quota Display */}
              {quotaRemaining !== undefined && quotaRemaining !== null && (
                <div className="flex justify-center mb-6">
                  <QuotaDisplay showLabel showResetTime />
                </div>
              )}

              <div className="flex flex-wrap gap-3 justify-center">
                <Button variant="outline" onClick={onClose}>
                  Tutup
                </Button>
                {onContinueWithDraft && (
                  <Button variant="outline" onClick={onContinueWithDraft}>
                    Lanjutkan ke Editor
                  </Button>
                )}
                <Button onClick={onRetry}>
                  Coba Lagi
                </Button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Loading State */}
            <div className="text-center">
              {/* Animated Spinner */}
              <div className="relative w-20 h-20 mx-auto mb-4">
                <div className="absolute inset-0 border-4 border-gray-200 rounded-full" />
                <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin" />
                <div className="absolute inset-2 border-4 border-indigo-200 rounded-full border-t-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
              </div>

              <h3 id="generation-modal-title" className="text-xl font-bold text-gray-900 mb-2">
                Sedang Menghasilkan Dokumen...
              </h3>

              <p className="text-gray-600 mb-4">
                Mohon tunggu, dokumen Anda sedang dibuat dengan AI.
              </p>

              {/* Estimated Time */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="text-sm text-gray-500 mb-1">Estimasi waktu tersisa</div>
                <div role="status" aria-live="off" className="text-2xl font-bold text-indigo-600">
                  {timeRemaining} detik
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-4">
                <div
                  className="h-full bg-indigo-600 transition-all duration-1000 ease-linear"
                  style={{ width: `${((timeoutSeconds - timeRemaining) / timeoutSeconds) * 100}%` }}
                />
              </div>

              {/* Quota Display */}
              {quotaRemaining !== undefined && quotaRemaining !== null && (
                <div className="flex justify-center">
                  <QuotaDisplay showLabel showResetTime />
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
