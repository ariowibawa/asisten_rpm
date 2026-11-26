'use client';

import { useEffect } from 'react';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center" role="alert">
      <h1 className="text-2xl font-bold text-gray-900">Halaman mengalami kendala</h1>
      <p className="mt-3 text-gray-600">Data yang tersimpan di browser tetap tersedia. Silakan coba muat ulang bagian ini.</p>
      <button type="button" onClick={reset} className="mt-6 min-h-11 rounded-lg bg-indigo-700 px-5 py-2 font-semibold text-white hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">Coba lagi</button>
    </main>
  );
}
