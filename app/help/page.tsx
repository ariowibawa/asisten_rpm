import Link from 'next/link';

const questions = [
  {
    question: 'Bagaimana cara membuat dokumen?',
    answer: 'Pilih Buat Dokumen, lengkapi data perencanaan pembelajaran dalam satu formulir, lalu pilih Generate Dokumen. Kolom bertanda bintang wajib diisi. Anda dapat langsung mengedit bagian mana pun secara bebas dalam satu halaman.',
  },
  {
    question: 'Apakah isian saya tersimpan?',
    answer: 'Draf formulir dan dokumen disimpan di penyimpanan browser pada perangkat ini. Data tersebut tidak tersedia di perangkat lain. Hindari memakai mode privat, dan jangan hapus data situs sebelum mengunduh hasil yang diperlukan.',
  },
  {
    question: 'Bagaimana kuota AI dihitung?',
    answer: 'Setiap perangkat mendapat lima penggunaan AI dalam jendela 24 jam. Pembuatan dan penyempurnaan dokumen memakai kuota; rekomendasi CP memakai kuota saat layanan RAG resmi aktif. Melihat data contoh lokal tidak memakai kuota. Kuota melekat pada cookie browser dan dapat mulai kembali jika data browser dihapus.',
  },
  {
    question: 'Apakah rekomendasi CP selalu resmi?',
    answer: 'Rekomendasi resmi hanya tersedia ketika layanan RAG sekolah telah dikonfigurasi dan sumbernya ditampilkan. Jika aplikasi menampilkan label DATA CONTOH LOKAL — BUKAN CP RESMI, data tersebut hanya contoh dan perlu diganti atau diverifikasi dengan dokumen resmi.',
  },
  {
    question: 'Apakah hasil AI perlu diperiksa?',
    answer: 'Ya. Periksa kesesuaian kalender pendidikan, CP, tujuan, jadwal, asesmen, serta kebijakan sekolah. AI dapat membuat kekeliruan dan hasilnya perlu disesuaikan dengan konteks kelas Anda.',
  },
  {
    question: 'Bagaimana mengedit dan mengunduh dokumen?',
    answer: 'Setelah dokumen dibuat, Anda dapat mengedit teks di editor. Gunakan Unduh PDF untuk menyimpan salinan siap cetak, lalu buka file tersebut untuk memastikan isinya sesuai.',
  },
  {
    question: 'Apa yang perlu dilakukan jika permintaan gagal?',
    answer: 'Pastikan koneksi internet tersedia, tunggu sebentar, lalu coba lagi. Jika kuota habis, tunggu waktu reset yang ditampilkan. Jika kegagalan berulang, simpan atau salin draf lokal sebelum memuat ulang halaman.',
  },
  {
    question: 'Perangkat dan browser apa yang didukung?',
    answer: 'Aplikasi dirancang untuk ponsel, tablet, dan desktop dengan browser modern Chrome, Firefox, Safari, atau Edge. Untuk pengalaman terbaik, gunakan versi browser terbaru dan layar minimal 320 piksel.',
  },
];

export default function HelpPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8 sm:mb-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-indigo-700">Pusat bantuan</p>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Panduan dan pertanyaan umum</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-gray-600">Petunjuk singkat untuk menyusun, menyimpan, dan mengunduh rencana pembelajaran semester.</p>
      </header>

      <section aria-labelledby="steps-title" className="mb-10 rounded-2xl border border-indigo-100 bg-indigo-50 p-5 sm:p-7">
        <h2 id="steps-title" className="text-xl font-semibold text-gray-900">Langkah penggunaan</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-2">
          {['Isi identitas guru dan informasi pembelajaran.', 'Tambahkan CP resmi atau masukkan CP secara manual.', 'Lengkapi karakteristik peserta didik dan desain pembelajaran.', 'Buat dokumen, periksa hasilnya, lalu unduh PDF.'].map((step, index) => (
            <li key={step} className="flex gap-3 text-sm leading-6 text-gray-700">
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white">{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <Link href="/form" className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">Mulai menyusun dokumen</Link>
      </section>

      <section aria-labelledby="faq-title">
        <h2 id="faq-title" className="mb-4 text-xl font-semibold text-gray-900">Pertanyaan umum</h2>
        <div className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
          {questions.map(({ question, answer }) => (
            <details key={question} className="group p-4 sm:p-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-medium text-gray-900 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 [&::-webkit-details-marker]:hidden">
                <span>{question}</span>
                <span aria-hidden="true" className="text-xl text-indigo-700 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-3xl pt-3 pr-8 text-sm leading-6 text-gray-600">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
