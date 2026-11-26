'use client';

import { useEffect, useState } from 'react';

export default function StorageNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleStorageError = () => setVisible(true);
    window.addEventListener('app-storage-error', handleStorageError);
    return () => window.removeEventListener('app-storage-error', handleStorageError);
  }, []);

  if (!visible) return null;

  return (
    <div role="alert" className="flex items-center justify-between gap-3 border-b border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <p>Penyimpanan lokal tidak tersedia. Perubahan mungkin hilang saat halaman dimuat ulang. Periksa pengaturan browser atau unduh salinan dokumen.</p>
      <button type="button" onClick={() => setVisible(false)} className="min-h-11 min-w-11 shrink-0 rounded px-2 font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-800" aria-label="Tutup pemberitahuan penyimpanan">Tutup</button>
    </div>
  );
}
