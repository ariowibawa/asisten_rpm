'use client';

import FormWizard from '@/components/form/FormWizard';

export default function FormPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Buat Dokumen Perencanaan Pembelajaran Semester
            </h1>
            <p className="text-gray-600 mt-2">
              Lengkapi seluruh data berikut dalam satu formulir untuk menyusun dokumen perencanaan pembelajaran Kurikulum Merdeka secara praktis dan efisien
            </p>
          </div>

          <FormWizard />
        </div>
      </main>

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
