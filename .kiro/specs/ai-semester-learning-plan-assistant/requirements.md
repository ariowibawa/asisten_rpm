# Requirements Document

## AI Semester Learning Plan Assistant

## Introduction

### Background

Penyusunan dokumen perencanaan pembelajaran semester merupakan tugas administratif yang kompleks dan memakan waktu bagi guru SMP di Indonesia. Guru harus menyusun berbagai komponen pembelajaran termasuk Identitas Guru, Komponen Pembelajaran Utama, Identifikasi Karakteristik Peserta Didik, dan Desain Pembelajaran Mendalam berdasarkan Kurikulum Merdeka. Proses ini membutuhkan keahlian pedagogis yang mendalam serta pemahaman tentang karakteristik peserta didik agar pembelajaran dapat berjalan secara efektif.

Aplikasi AI Semester Learning Plan Assistant hadir untuk membantu guru SMP dalam menyusun dokumen perencanaan pembelajaran semester secara efisien dengan memanfaatkan teknologi AI. Aplikasi ini dirancang untuk menghasilkan dokumen yang sesuai dengan standar Kurikulum Merdeka dan pendekatan Pembelajaran Mendalam (Deep Learning).

### Vision

Menjadi asisten digital terpercaya bagi guru SMP di Indonesia dalam menyusun dokumen perencanaan pembelajaran semester yang berkualitas, efisien, dan sesuai dengan Kurikulum Merdeka.

### Goals

1. Mempermudah proses penyusunan dokumen perencanaan pembelajaran semester bagi guru SMP
2. Menghasilkan dokumen yang sesuai dengan standar Kurikulum Merdeka dan pendekatan Pembelajaran Mendalam
3. Mengurangi waktu dan beban kerja administratif guru dalam menyusun perencanaan pembelajaran
4. Memberikan akses pendidikan yang merata bagi guru SMP di seluruh Indonesia tanpa biaya

## Glossary

- **AI Assistant**: Sistem kecerdasan buatan yang menghasilkan dan menyempurnakan dokumen perencanaan pembelajaran
- **CP (Capaian Pembelajaran)**: Tujuan pembelajaran yang harus dicapai oleh peserta didik
- **Dokumen Semester**: Dokumen perencanaan pembelajaran untuk satu semester yang mencakup seluruh komponen pembelajaran
- **Formulir Empat Aspek**: Formulir input yang terdiri dari Identitas Guru, Komponen Pembelajaran Utama, Identifikasi Karakteristik Peserta Didik, dan Desain Pembelajaran Mendalam
- **Kurikulum Merdeka**: Kurikulum pendidikan di Indonesia yang menekankan fleksibilitas dan kebebasan dalam proses pembelajaran
- **Pembelajaran Mendalam**: Pendekatan pembelajaran yang mendorong pemahaman konseptual, berpikir kritis, dan koneksi antar materi
- **Peserta Didik**: Siswa SMP yang menjadi fokus perencanaan pembelajaran
- **RAG (Retrieval-Augmented Generation)**: Teknologi AI yang menggabungkan pengambilan data dengan generasi teks
- **Sesi Perangkat**: Sesi penggunaan aplikasi pada satu perangkat yang diidentifikasi melalui cookies atau local storage
- **Tanda Tangan Manual**: Ruang kosong pada dokumen untuk diisi tanda tangan secara manual oleh guru

## Requirements

### Requirement 1: Landing Page Tanpa Login

**User Story:** Sebagai guru SMP, saya ingin dapat mengakses aplikasi tanpa harus login, sehingga saya dapat segera memulai penyusunan dokumen perencanaan pembelajaran.

#### Acceptance Criteria

1. THE Landing_Page SHALL dapat diakses oleh pengguna tanpa memerlukan proses autentikasi
2. WHEN pengguna membuka URL aplikasi, THE System SHALL menampilkan halaman utama dengan informasi lengkap tentang aplikasi
3. THE Landing_Page SHALL menampilkan tombol atau menu untuk memulai penyusunan dokumen baru
4. THE Landing_Page SHALL menampilkan panduan singkat penggunaan aplikasi dalam Bahasa Indonesia
5. THE Landing_Page SHALL menampilkan informasi mengenai batasan penggunaan AI (kuota 5 kali per sesi perangkat per hari)

---

### Requirement 2: Kuota AI Harian

**User Story:** Sebagai pengguna aplikasi, saya ingin batasan penggunaan AI yang jelas, sehingga aplikasi dapat tersedia secara gratis untuk semua guru.

#### Acceptance Criteria

1. WHEN pengguna memulai sesi baru, THE System SHALL menginisialisasi cuota AI dengan nilai 5
2. WHEN pengguna meminta generasi dokumen atau penyempurnaan dokumen, THE System SHALL decrement nilai cuota AI sebesar 1
3. WHEN nilai cuota AI mencapai 0, THE System SHALL menampilkan pesan bahwa quota telah habis dan menonaktifkan fitur yang menggunakan AI
4. THE System SHALL menyimpan hitungan cuota pada local storage atau cookies sesi perangkat
5. WHEN pengguna menutup browser atau mengakhiri sesi, THE System SHALL mempertahankan nilai cuota hingga batas waktu 24 jam atau hingga pengguna membersihkan data browser
6. THE System SHALL menampilkan sisa quota AI kepada pengguna pada antarmuka aplikasi

---

### Requirement 3: Formulir Input Empat Aspek

**User Story:** Sebagai guru SMP, saya ingin mengisi formulir dengan empat aspek utama, sehingga data yang diperlukan untuk生成 dokumen dapat terkumpul dengan lengkap.

#### Acceptance Criteria

1. THE Formulir_Input SHALL terbagi menjadi empat bagian yang jelas: Identitas Guru, Komponen Pembelajaran Utama, Identifikasi Karakteristik Peserta Didik, dan Desain Pembelajaran Mendalam
2. WHEN pengguna mengakses formulir, THE Formulir_Input SHALL menampilkan semua kolom isian yang diperlukan untuk setiap aspek
3. WHEN pengguna mengisi kolom isian, THE System SHALL menyimpan data sementara secara otomatis untuk mencegah kehilangan data
4. THE Formulir_Input SHALL memvalidasi bahwa semua kolom wajib terisi sebelum pengguna dapat melanjutkan ke generasi dokumen
5. THE Formulir_Input SHALL menyediakan opsi pemilihan untuk data standar (misalnya: tingkat kelas VII, VIII, IX)
6. THE Formulir_Input SHALL menyediakan opsi pemilihan untuk seluruh mata pelajaran SMP yang tersedia di Indonesia

---

### Requirement 4: Aspek Identitas Guru

**User Story:** Sebagai guru SMP, saya ingin mengisi data identitas saya seperti nama dan mata pelajaran, sehingga sistem dapat menghasilkan dokumen yang正确的.

#### Acceptance Criteria

1. THE Identitas_Guru_Form SHALL menerima input untuk: Nama Guru, NUPTK (Nomor UKG Tugas), Sekolah, Alamat Sekolah, Mata Pelajaran, Tingkat Kelas (VII, VIII, atau IX), dan Semester (Ganjil atau Genap)
2. WHEN pengguna memilih Tingkat Kelas, THE System SHALL memvalidasi bahwa pilihan terbatas pada VII, VIII, atau IX
3. WHEN pengguna memilih Mata Pelajaran, THE System SHALL menampilkan daftar lengkap mata pelajaran SMP sesuai Kurikulum Merdeka
4. THE Identitas_Guru_Form SHALL memvalidasi format NUPTK sesuai standar yang berlaku (16 digit)

---

### Requirement 5: Aspek Komponen Pembelajaran Utama

**User Story:** Sebagai guru SMP, saya ingin填写 komponen pembelajaran utama 包括学习目标，这样 sistem 就能 membantu saya menyusun materi pembelajaran.

#### Acceptance Criteria

1. THE Komponen_Pembelajaran_Form SHALL menerima input untuk: Tujuan Pembelajaran, Materi Pembelajaran, Metode Pembelajaran, Media Pembelajaran, dan Sumber Belajar
2. THE Komponen_Pembelajaran_Form SHALL menyediakan fitur input manual untuk Capaian Pembelajaran (CP)
3. WHERE pengguna memilih fitur rekomendasi AI, THE AI_Assistant SHALL menampilkan rekomendasi CP berbasis RAG yang relevan dengan mata pelajaran dan tingkat kelas yang dipilih
4. WHEN pengguna memilih rekomendasi CP dari AI, THE System SHALL menambahkan CP tersebut ke dalam daftar CP yang akan digunakan dalam generasi dokumen

---

### Requirement 6: Aspek Identifikasi Karakteristik Peserta Didik

**User Story:** Sebagai guru SMP, saya ingin填写学生特征信息，包括他们的学习需求，这样 sistem 就能 membantu saya membuat pembelajaran yang شخصibel.

#### Acceptance Criteria

1. THE Karakteristik_Peserta_Didik_Form SHALL menerima input untuk: Jumlah Peserta Didik, Tingkat Perkembangan Kognitif, Gaya Belajar Dominan, Kebutuhan Khusus (jika ada), dan Kondisi Sosial Ekonomi
2. THE Karakteristik_Peserta_Didik_Form SHALL menyediakan opsi pilihan ganda untuk karakteristik umum dan opsi input teks untuk detail tambahan
3. THE Karakteristik_Peserta_Didik_Form SHALL memvalidasi bahwa input jumlah pesertaDidik berupa angka positif

---

### Requirement 7: Aspek Desain Pembelajaran Mendalam

**User Story:**Sebagai guru SMP, saya ingin填写深入学习设计信息，这样 sistem 就能帮助 saya创建一个能够促进深度学习的教学计划.

#### Acceptance Criteria

1. THE Desain_Pembelajaran_Mendalam_Form SHALL menerima input untuk: Strategi Pembelajaran Mendalam, Keterampilan Berpikir Tingkat Tinggi (HOTS), Pembelajaran Diferensiasi, Penilaian Autentik, dan Refleksi Pembelajaran
2. THE Desain_Pembelajaran_Mendalam_Form SHALL menyediakan panduan ringkas tentang pendekatan Pembelajaran Mendalam dalam Bahasa Indonesia
3. WHERE pengguna membutuhkan bantuan, THE AI_Assistant SHALL dapat memberikan rekomendasi desain pembelajaran berdasarkan input sebelumnya

---

### Requirement 8: Rekomendasi CP Berbasis RAG

**User Story:** Sebagai guru SMP, saya ingin mendapatkan rekomendasi Capaian Pembelajaran (CP) dari AI berbasis RAG, sehingga saya dapat memilih CP yang relevan dengan mudah.

#### Acceptance Criteria

1. WHERE pengguna meminta rekomendasi CP, THE AI_Assistant SHALL menghasilkan daftar CP yang relevan berdasarkan mata pelajaran dan tingkat kelas yang dipilih
2. THE AI_Assistant SHALL menggunakan basis data RAG yang berisi CP dari Kurikulum Merdeka untuk menghasilkan rekomendasi
3. WHEN pengguna menerima rekomendasi CP, THE System SHALL menampilkan daftar CP dalam format yang mudah dibaca dan dipilih
4. WHEN pengguna memilih satu atau lebih CP dari rekomendasi, THE System SHALL menambahkan CP tersebut ke daftar CP yang akan digunakan
5. THE AI_Assistant SHALL menghasilkan rekomendasi dalam Bahasa Indonesia yang sesuai dengan standar pendidikan

---

### Requirement 9: Generasi Dokumen Semester

**User Story:** Sebagai guru SMP, saya ingin aplikasi可以根据我填写的信息生成完整的学期教学计划文档，这样我就能够节省时间.

#### Acceptance Criteria

1. WHEN pengguna telah menyelesaikan semua aspek input dan mengklik tombol生成, THE AI_Assistant SHALL menghasilkan dokumen perencanaan pembelajaran semester yang lengkap
2. THE Dokumen_Semester SHALL terdiri dari: Halaman Judul, Identitas Guru, Kalender Pendidikan, Struktur Kurikulum, Capaian Pembelajaran (CP), Tujuan Pembelajaran, Materi Pembelajaran, Metode Pembelajaran, Media Pembelajaran, Sumber Belajar, Identifikasi Karakteristik Peserta Didik, Desain Pembelajaran Mendalam, Rencana Penilaian, dan Ruang Tanda Tangan
3. THE Dokumen_Semester SHALL disusun dalam format yang sesuai dengan standar dokumen perencanaan pembelajaran di Indonesia
4. WHEN generasi dokumen berhasil, THE System SHALL menampilkan dokumen dalam format yang dapat diedit
5. THE AI_Assistant SHALL menghasilkan dokumen dalam Bahasa Indonesia Baku Pendidikan

---

### Requirement 10: Editor Dokumen Hasil AI

**User Story:** Sebagai guru, saya想要能够编辑AI生成的文档，这样我就能够根据我的具体需求进行定制.

#### Acceptance Criteria

1. THE Document_Editor SHALL memungkinkan pengguna untuk mengedit seluruh konten dokumen yang dihasilkan AI
2. THE Document_Editor SHALL menyediakan antarmuka editing yang intuitif dan user-friendly
3. WHEN pengguna mengedit dokumen, THE System SHALL menyimpan perubahan secara otomatis
4. THE Document_Editor SHALL mendukung pemformatan teks dasar (bold, italic, underline, heading)
5. THE Document_Editor SHALL memungkinkan pengguna untuk menambah atau menghapus bagian dokumen
6. THE Document_Editor SHALL menampilkan perubahan yang disimpan dengan indikator visual

---

### Requirement 11: Penyempurnaan Dokumen dengan AI

**User Story:**Sebagai guru SMP, saya想要能够使用AI来改进我文档的特定部分，这样我就能够提高文档的质量.

#### Acceptance Criteria

1. WHERE pengguna menyeleksi bagian dokumen tertentu, THE AI_Assistant SHALL dapat menyempurnakan bagian tersebut berdasarkan konteks keseluruhan dokumen
2. WHERE pengguna meminta penyempurnaan umum, THE AI_Assistant SHALL menyempurnakan seluruh dokumen
3. WHEN pengguna meminta penyempurnaan, THE System SHALL decrement quota AI sebesar 1
4. WHEN pengguna menerima hasil penyempurnaan, THE System SHALL menggantikan bagian yang dipilih dengan versi yang disempurnakan
5. WHERE pengguna tidak menerima hasil penyempurnaan, THE System SHALL mempertahankan dokumen asli
6. THE AI_Assistant SHALL menghasilkan penyempurnaan dalam Bahasa Indonesia Baku Pendidikan yang sesuai dengan konteks pendidikan Indonesia

---

### Requirement 12: Pembuatan dan Unduh PDF

**User Story:**Sebagai guru SMP, saya想要能够将文档下载为PDF格式，这样我就能够打印或提交给学校管理层.

#### Acceptance Criteria

1. THE System SHALL menyediakan fitur untuk mengkonversi dokumen menjadi format PDF
2. WHEN pengguna mengklik tombol unduh PDF, THE System SHALL menghasilkan file PDF yang sesuai dengan tampilan dokumen di editor
3. THE PDF_Output SHALL mempertahankan format dokumen termasuk struktur, heading, dan tata letak
4. THE PDF_Output SHALL menyertakan semua bagian dokumen yang telah diisi termasuk ruang tanda tangan manual
5. WHEN pengguna mengklik tombol unduh, THE System SHALL mengunduh file PDF dengan nama file yang informatif (format: [NamaGuru]_[MataPelajaran]_[Kelas]_[Semester].pdf)
6. THE PDF_Output SHALL dapat dibuka dengan pembaca PDF standar

---

### Requirement 13: Ruang Tanda Tangan Manual

**User Story:**Sebagai guru SMP, saya想要在文档中有一个手动签名的空间，这样我就能够在打印后签名.

#### Acceptance Criteria

1. THE Dokumen_Semester SHALL menyediakan ruang tanda tangan di bagian akhir dokumen yang mencakup: Nama Guru, NIP/NUPTK, Tempat Tanggal, Tanda Tangan, dan Cap Sekolah (opsional)
2. THE Ruang_Tanda_Tangan SHALL memiliki format yang sesuai dengan standar dokumen resmi di Indonesia
3. THE PDF_Output SHALL menampilkan ruang tanda tangan dengan garis atau box yang jelas sebagai panduan penulisan
4. THE Ruang_Tanda_Tangan SHALL kosong dan siap untuk ditandatangani secara manual setelah dokumen dicetak

---

### Requirement 14: Dukungan Multi-Level dan Multi-Mata Pelajaran

**User Story:**Sebagai guru SMP, saya想要应用程序能够支持所有年级(VII、VIII、IX)和所有科目，这样无论我教什么科目都能够使用这个应用程序.

#### Acceptance Criteria

1. THE System SHALL menyediakan opsi untuk tingkat kelas VII, VIII, dan IX
2. THE System SHALL menyediakan opsi untuk seluruh mata pelajaran SMP sesuai Kurikulum Merdeka termasuk: Bahasa Indonesia, Bahasa Inggris, Matematika, IPA, IPS, PKn, Agama, PJOK, Seni Budaya, dan Prakarya
3. THE AI_Assistant SHALL menghasilkan konten yang relevan berdasarkan kombinasi tingkat kelas dan mata pelajaran yang dipilih
4. WHERE pengguna mengganti tingkat kelas atau mata pelajaran, THE System SHALL menyesuaikan rekomendasi CP dan konten dokumen yang dihasilkan

---

### Requirement 15: Antarmuka Responsif

**User Story:**Sebagai guru SMP, saya想要应用程序能够在各种设备上良好运行，包括电脑、平板和手机，这样我就能够随时随地使用它.

#### Acceptance Criteria

1. THE Application SHALL dapat diakses melalui browser web pada perangkat desktop, tablet, dan smartphone
2. WHEN pengguna mengakses aplikasi pada layar kecil, THE System SHALL menyesuaikan tata letak antarmuka agar tetap mudah digunakan
3. THE Application SHALL kompatibel dengan browser modern termasuk Chrome, Firefox, Safari, dan Edge
4. THE Application SHALL memuat dengan benar pada resolusi layar minimum 320px (lebar)

---

### Requirement 16: Penyimpanan Data Lokal

**User Story:**Sebagai guru, saya想要应用程序能够自动保存我的输入数据，这样如果页面刷新或关闭，我的输入就不会丢失.

#### Acceptance Criteria

1. THE System SHALL menyimpan data formulir secara otomatis ke local storage browser
2. WHEN pengguna menutup browser dan kembali dalam sesi yang sama, THE System SHALL mengembalikan data yang tersimpan ke formulir
3. WHERE pengguna memulai dokumen baru, THE System SHALL menghapus data lama dari local storage
4. THE System SHALL tidak menyimpan data pribadi ke server eksternal (semua data tersimpan lokal di perangkat pengguna)

---

### Requirement 17: Panduan dan Tooltips

**User Story:**Sebagai guru SMP yang mungkin baru pertama kali使用这个应用，我希望应用能提供清晰的指南和提示，这样我就能够理解每个字段的用途.

#### Acceptance Criteria

1. THE Formulir_Input SHALL menampilkan tooltip atau panduan untuk setiap kolom isian yang memerlukan penjelasan
2. THE Application SHALL menyediakan halaman bantuan atau FAQ yang menjawab pertanyaan umum
3. WHERE pengguna mengarahkan kursor ke elemen yang memerlukan penjelasan, THE System SHALL menampilkan tooltip dalam Bahasa Indonesia

---

### Requirement 18: Manajemen Satu Dokumen per Sesi

**User Story:**Sebagai guru, saya想要一次只处理一个文档，这样界面就能够保持简洁有序.

#### Acceptance Criteria

1. THE Application SHALL dirancang untuk menangani satu dokumen dalam satu sesi
2. WHERE pengguna memulai dokumen baru, THE System SHALL meminta konfirmasi jika ada dokumen yang sedang dalam proses
3. THE System SHALL tidak menyediakan fitur untuk menyimpan atau membuka beberapa dokumen secara bersamaan

---

### Requirement 19: Bahasa Indonesia Baku Pendidikan

**User Story:**Sebagai guru SMP di Indonesia, saya想要应用程序使用标准的印尼教育语言，这样生成的文档看起来就很专业.

#### Acceptance Criteria

1. THE Application SHALL seluruh antarmuka pengguna dalam Bahasa Indonesia Baku
2. THE AI_Assistant SHALL menghasilkan dokumen dalam Bahasa Indonesia Baku Pendidikan yang sesuai dengan terminologi Kurikulum Merdeka
3. THE System SHALL tidak menggunakan kata-kata kasar, slang, atau bahasa yang tidak formal dalam antarmuka atau dokumen yang dihasilkan

---

## Non-Functional Requirements

### Performance Requirements

1. THE System SHALL memuat halaman utama dalam waktu kurang dari 3 detik pada koneksi internet standar (3G)
2. THE AI_Assistant SHALL menghasilkan dokumen lengkap dalam waktu kurang dari 30 detik
3. THE Application SHALL responsif terhadap input pengguna dengan latency kurang dari 100ms untuk operasi non-AI

### Security Requirements

1. THE System SHALL tidak mengirim data pribadi pengguna ke server eksternal tanpa persetujuan eksplisit
2. THE System SHALL menggunakan protokol HTTPS untuk semua komunikasi
3. THE System SHALL tidak menyimpan informasi kartu kredit atau data pembayaran lainnya

### Usability Requirements

1. THE Application SHALL memiliki skor usability yang baik dengan antarmuka yang intuitif dan mudah dipahami
2. THE Application SHALL menyediakan feedback yang jelas untuk setiap tindakan pengguna
3. THE Application SHALL menangani error dengan pesan yang informatif dan solusi yang jelas dalam Bahasa Indonesia

### Compatibility Requirements

1. THE Application SHALL kompatibel dengan browser Chrome (versi terbaru dan 2 versi sebelumnya)
2. THE Application SHALL kompatibel dengan browser Firefox (versi terbaru dan 2 versi sebelumnya)
3. THE Application SHALL kompatibel dengan browser Safari (versi terbaru dan 2 versi sebelumnya)
4. THE Application SHALL kompatibel dengan browser Edge (versi terbaru dan 2 versi sebelumnya)
5. THE Application SHALL berfungsi pada perangkat mobile dengan sistem operasi iOS dan Android

### Accessibility Requirements

1. THE Application SHALL memenuhi standar WCAG 2.1 Level A untuk aksesibilitas web
2. THE Application SHALL menyediakan teks alternatif untuk semua elemen visual yang penting
3. THE Application SHALL memungkinkan navigasi menggunakan keyboard

### Maintainability Requirements

1. THE Application SHALL memiliki struktur kode yang terdokumentasi dengan baik
2. THE Application SHALL menggunakan pola desain yang konsisten untuk memudahkan pemeliharaan
3. THE System SHALL memiliki log yang jelas untuk memudahkan debugging

### Availability Requirements

1. THE Application SHALL tersedia 24 jam sehari, 7 hari seminggu
2. THE System SHALL memiliki waktu uptime minimal 99% per bulan (tidak termasuk pemeliharaan yang terjadwal)
3. THE System SHALL menyediakan pemberitahuan pemeliharaan yang terjadwal kepada pengguna

## Appendix A: Daftar Mata Pelajaran SMP

1. Bahasa Indonesia
2. Bahasa Inggris
3. Matematika
4. IPA (Ilmu Pengetahuan Alam)
5. IPS (Ilmu Pengetahuan Sosial)
6. PKn (Pendidikan Kewarganegaraan)
7. Pendidikan Agama Islam
8. Pendidikan Agama Kristen
9. Pendidikan Agama Katolik
10. Pendidikan Agama Hindu
11. Pendidikan Agama Buddha
12. PJOK (Pendidikan Jasmani, Olah Raga, dan Kesehatan)
13. Seni Budaya
14. Prakarya

## Appendix B: Struktur Dokumen Semester

1. Halaman Judul
2. Identitas Guru
3. Kalender Pendidikan
4. Struktur Kurikulum
5. Capaian Pembelajaran (CP)
6. Tujuan Pembelajaran
7. Materi Pembelajaran
8. Metode Pembelajaran
9. Media Pembelajaran
10. Sumber Belajar
11. Identifikasi Karakteristik Peserta Didik
12. Desain Pembelajaran Mendalam
13. Rencana Penilaian
14. Ruang Tanda Tangan

---

**Dokumen ini merupakan spesifikasi kebutuhan untuk proyek AI Semester Learning Plan Assistant.**