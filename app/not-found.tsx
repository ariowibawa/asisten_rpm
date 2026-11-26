import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-gray-900">Halaman tidak ditemukan</h1>
      <p className="mt-3 text-gray-600">Alamat mungkin sudah berubah atau tidak tersedia.</p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-indigo-700 px-5 py-2 font-semibold text-white hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">Kembali ke beranda</Link>
    </main>
  );
}
