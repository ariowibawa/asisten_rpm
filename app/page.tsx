'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getQuotaManager } from '@/lib/quota';
import { DAILY_QUOTA } from '@/constants';

const usageSteps = [
  {
    number: 1,
    title: 'Isi Formulir',
    description: 'Lengkapi data identitas guru, komponen pembelajaran, karakteristik peserta didik dan desain pembelajaran',
  },
  {
    number: 2,
    title: 'Dapatkan Rekomendasi CP',
    description: 'Gunakan fitur rekomendasi AI untuk mendapatkan Capaian Pembelajaran yang relevan.',
  },
  {
    number: 3,
    title: 'Generate Dokumen',
    description: 'AI akan membuat dokumen perencanaan pembelajaran semester secara otomatis.',
  },
  {
    number: 4,
    title: 'Edit & Download',
    description: 'Edit dokumen jika perlu, lalu unduh dalam format PDF siap cetak.',
  },
];

export default function LandingPage() {
  const [quota, setQuota] = useState(DAILY_QUOTA);

  useEffect(() => {
    fetch('/api/quota', { cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(state => {
        if (!state) return;
        const quotaManager = getQuotaManager();
        quotaManager.setQuotaState(state.remaining, state.resetAt);
        setQuota(state.remaining);
      })
      .catch(() => undefined);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-indigo-50 to-white">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              AI Semester Learning Plan Assistant
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Asisten digital untuk membantu guru SMP di Indonesia menyusun dokumen 
              perencanaan pembelajaran semester yang sesuai dengan Kurikulum Merdeka
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/form" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition-all duration-200 hover:bg-indigo-700 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
                Mulai Menyusun Dokumen
              </Link>
              <Link href="/form" className="inline-flex min-h-11 items-center justify-center rounded-lg border-2 border-indigo-600 px-6 py-3 text-lg font-semibold text-indigo-700 transition-colors hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">
                Lihat Contoh
              </Link>
            </div>
          </div>
        </section>

        {/* Quota Banner */}
        {quota <= 2 && (
          <section className="bg-amber-50 border-y border-amber-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
              <div className="flex items-center justify-center gap-2 text-amber-800">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-sm font-medium">
                  Kuota AI tersisa {quota}/{DAILY_QUOTA} kali penggunaan hari ini
                </span>
              </div>
            </div>
          </section>
        )}

        {/* Features Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-12">
            Fitur Utama
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Dokumen Otomatis
              </h3>
              <p className="text-gray-600">
                Hasilkan dokumen perencanaan semester lengkap dalam hitungan detik dengan teknologi AI
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Rekomendasi Capaian Pembelajaran
              </h3>
              <p className="text-gray-600">
                Dapatkan rekomendasi CP berbasis AI yang relevan dengan mata pelajaran dan tingkat kelas
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Export PDF
              </h3>
              <p className="text-gray-600">
                Unduh dokumen dalam format PDF siap cetak dengan ruang tanda tangan
              </p>
            </div>
          </div>
        </section>

        {/* Usage Guide Section */}
        <section className="bg-gray-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-12">
              Cara Menggunakan
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {usageSteps.map((step) => (
                <div key={step.number} className="relative">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl font-bold mb-4">
                      {step.number}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {step.title}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {step.description}
                    </p>
                  </div>
                  {step.number < 4 && (
                    <div className="hidden lg:block absolute top-6 left-1/2 w-full h-0.5 bg-gray-200 -z-10" style={{ transform: 'translateX(50%)' }} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-indigo-600 rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Siapkan Dokumen Pembelajaran Anda
            </h2>
            <p className="text-indigo-100 mb-8 max-w-2xl mx-auto">
              Mulai sekarang dan buat dokumen perencanaan pembelajaran semester yang profesional 
              dan sesuai dengan Kurikulum Merdeka
            </p>
            <Link href="/form" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-white px-6 py-3 text-lg font-semibold text-indigo-600 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-600">
              Mulai Sekarang
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-gray-500">
            <p>AI Semester Learning Plan Assistant © 2025</p>
            <p className="mt-1">Membantu guru SMP Indonesia dalam penyusunan dokumen pembelajaran</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
