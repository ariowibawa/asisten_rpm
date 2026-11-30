/**
 * Document Template Service
 * 
 * Defines the structure, formatting rules, and rendering for
 * semester learning plan documents in Bahasa Indonesia professional education language.
 * 
 * References:
 * - Requirements 9.2, 19.1, 19.2, 19.3
 * - Appendix B: 14 Document Sections
 */

import type { 
  FormData, 
  GuruIdentity, 
  LearningComponents, 
  StudentCharacteristics, 
  DeepLearningDesign,
  CapaianPembelajaran 
} from '@/types';

// ============================================================
// Document Section Types
// ============================================================

/**
 * Represents a single section in the semester learning plan document
 */
export interface SemesterDocumentSection {
  id: SectionId;
  title: string;
  order: number;
  content: string | SectionContent;
  formatting: SectionFormatting;
}

/**
 * Unique identifier for each document section
 */
export type SectionId = 
  | 'halaman-judul'
  | 'identitas-guru'
  | 'kalender-pendidikan'
  | 'struktur-kurikulum'
  | 'capaian-pembelajaran'
  | 'tujuan-pembelajaran'
  | 'materi-pembelajaran'
  | 'metode-pembelajaran'
  | 'media-pembelajaran'
  | 'sumber-belajar'
  | 'karakteristik-peserta-didik'
  | 'desain-pembelajaran-mendalam'
  | 'rencana-penilaian'
  | 'ruang-tanda-tangan';

/**
 * Content structure for sections with multiple fields
 */
export interface SectionContent {
  subtitle?: string;
  items: SectionItem[];
}

/**
 * Individual item within a section
 */
export interface SectionItem {
  label: string;
  value: string | string[];
  type: 'text' | 'list' | 'table' | 'cp-list';
}

/**
 * Formatting rules for each section
 */
export interface SectionFormatting {
  pageBreakBefore: boolean;
  pageBreakAfter: boolean;
  headingLevel: 1 | 2 | 3;
  indentation: 'none' | 'small' | 'medium' | 'large';
  borderTop?: boolean;
  borderBottom?: boolean;
  backgroundColor?: string;
  textAlign: 'left' | 'center' | 'justify';
}

/**
 * Complete document template structure
 */
export interface DocumentTemplate {
  sections: SemesterDocumentSection[];
  metadata: DocumentMetadata;
}

/**
 * Document metadata
 */
export interface DocumentMetadata {
  version: string;
  lastUpdated: string;
  language: 'id-ID';
  format: 'A4';
  orientation: 'portrait';
}

// ============================================================
// Section Definitions (14 Sections per Appendix B)
// ============================================================

/**
 * All 14 document sections with their formatting rules
 * in order as specified in requirements Appendix B
 */
export const DOCUMENT_SECTIONS: SemesterDocumentSection[] = [
  {
    id: 'halaman-judul',
    title: 'HALAMAN JUDUL',
    order: 1,
    content: '',
    formatting: {
      pageBreakBefore: true,
      pageBreakAfter: true,
      headingLevel: 1,
      indentation: 'none',
      textAlign: 'center',
      borderBottom: true,
    },
  },
  {
    id: 'identitas-guru',
    title: 'IDENTITAS GURU',
    order: 2,
    content: '',
    formatting: {
      pageBreakBefore: false,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
    },
  },
  {
    id: 'kalender-pendidikan',
    title: 'KALENDER PENDIDIKAN',
    order: 3,
    content: '',
    formatting: {
      pageBreakBefore: false,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
    },
  },
  {
    id: 'struktur-kurikulum',
    title: 'STRUKTUR KURIKULUM',
    order: 4,
    content: '',
    formatting: {
      pageBreakBefore: false,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
    },
  },
  {
    id: 'capaian-pembelajaran',
    title: 'CAPAIAN PEMBELAJARAN (CP)',
    order: 5,
    content: '',
    formatting: {
      pageBreakBefore: false,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
      borderTop: true,
    },
  },
  {
    id: 'tujuan-pembelajaran',
    title: 'TUJUAN PEMBELAJARAN',
    order: 6,
    content: '',
    formatting: {
      pageBreakBefore: false,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
    },
  },
  {
    id: 'materi-pembelajaran',
    title: 'MATERI PEMBELAJARAN',
    order: 7,
    content: '',
    formatting: {
      pageBreakBefore: false,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
    },
  },
  {
    id: 'metode-pembelajaran',
    title: 'METODE PEMBELAJARAN',
    order: 8,
    content: '',
    formatting: {
      pageBreakBefore: false,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
    },
  },
  {
    id: 'media-pembelajaran',
    title: 'MEDIA PEMBELAJARAN',
    order: 9,
    content: '',
    formatting: {
      pageBreakBefore: false,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
    },
  },
  {
    id: 'sumber-belajar',
    title: 'SUMBER BELAJAR',
    order: 10,
    content: '',
    formatting: {
      pageBreakBefore: false,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
    },
  },
  {
    id: 'karakteristik-peserta-didik',
    title: 'IDENTIFIKASI KARAKTERISTIK PESERTA DIDIK',
    order: 11,
    content: '',
    formatting: {
      pageBreakBefore: true,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
    },
  },
  {
    id: 'desain-pembelajaran-mendalam',
    title: 'DESAIN PEMBELAJARAN MENDALAM',
    order: 12,
    content: '',
    formatting: {
      pageBreakBefore: false,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
      borderTop: true,
    },
  },
  {
    id: 'rencana-penilaian',
    title: 'RENCANA PENILAIAN',
    order: 13,
    content: '',
    formatting: {
      pageBreakBefore: false,
      pageBreakAfter: false,
      headingLevel: 2,
      indentation: 'medium',
      textAlign: 'left',
    },
  },
  {
    id: 'ruang-tanda-tangan',
    title: 'RUANG TANDA TANGAN',
    order: 14,
    content: '',
    formatting: {
      pageBreakBefore: true,
      pageBreakAfter: true,
      headingLevel: 2,
      indentation: 'none',
      textAlign: 'center',
      borderTop: true,
    },
  },
];

// ============================================================
// Template Rendering Functions
// ============================================================

/**
 * Generate the complete document HTML from form data
 */
export function generateDocumentFromFormData(formData: FormData): string {
  const sections = generateAllSections(formData);
  return renderDocumentHTML(sections, formData.guru);
}

/**
 * Generate all 14 sections from form data
 */
function generateAllSections(formData: FormData): SemesterDocumentSection[] {
  return [
    generateHalamanJudulSection(formData.guru),
    generateIdentitasGuruSection(formData.guru),
    generateKalenderPendidikanSection(formData.guru),
    generateStrukturKurikulumSection(formData.guru),
    generateCapaianPembelajaranSection(formData.cpList),
    generateTujuanPembelajaranSection(formData.komponen),
    generateMateriPembelajaranSection(formData.komponen),
    generateMetodePembelajaranSection(formData.komponen),
    generateMediaPembelajaranSection(formData.komponen),
    generateSumberBelajarSection(formData.komponen),
    generateKarakteristikPesertaDidikSection(formData.karakteristik),
    generateDesainPembelajaranMendalamSection(formData.desain),
    generateRencanaPenilaianSection(formData.desain),
    generateRuangTandaTanganSection(formData.guru),
  ];
}

// Section generators - each returns a SemesterDocumentSection with populated content

function generateHalamanJudulSection(guru: GuruIdentity): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'halaman-judul')!;
  
  return {
    ...section,
    content: {
      subtitle: `Rencana Pembelajaran Semester`,
      items: [
        { label: 'Mata Pelajaran', value: guru.mataPelajaran, type: 'text' },
        { label: 'Tingkat Kelas', value: `Kelas ${guru.tingkatKelas}`, type: 'text' },
        { label: 'Semester', value: guru.semester, type: 'text' },
        { label: 'Sekolah', value: guru.sekolah, type: 'text' },
      ],
    },
  };
}

function generateIdentitasGuruSection(guru: GuruIdentity): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'identitas-guru')!;
  
  return {
    ...section,
    content: {
      subtitle: 'Identitas Guru',
      items: [
        { label: 'Nama Guru', value: guru.namaGuru, type: 'text' },
        { label: 'NUPTK', value: guru.nuptk || '—', type: 'text' },
        { label: 'Sekolah', value: guru.sekolah, type: 'text' },
        { label: 'Alamat Sekolah', value: guru.alamatSekolah, type: 'text' },
        { label: 'Mata Pelajaran', value: guru.mataPelajaran, type: 'text' },
        { label: 'Tingkat Kelas', value: `Kelas ${guru.tingkatKelas}`, type: 'text' },
        { label: 'Semester', value: guru.semester, type: 'text' },
      ],
    },
  };
}

function generateKalenderPendidikanSection(guru: GuruIdentity): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'kalender-pendidikan')!;
  const isGanjil = guru.semester === 'Ganjil';
  
  // Generate standard calendar entries based on semester
  const months = isGanjil 
    ? ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
    : ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'];
  
  return {
    ...section,
    content: {
      subtitle: 'Kalender Pendidikan Semester',
      items: [
        { 
          label: 'Periode Semester', 
          value: isGanjil 
            ? 'Semester Ganjil; tahun pelajaran mengikuti kalender pendidikan daerah/sekolah'
            : 'Semester Genap; tahun pelajaran mengikuti kalender pendidikan daerah/sekolah', 
          type: 'text' 
        },
        { 
          label: 'Bulan Pelaksanaan', 
          value: months, 
          type: 'list' 
        },
        { 
          label: 'Jumlah Minggu Efektif', 
          value: '16-18 Minggu', 
          type: 'text' 
        },
      ],
    },
  };
}

function generateStrukturKurikulumSection(guru: GuruIdentity): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'struktur-kurikulum')!;
  
  return {
    ...section,
    content: {
      subtitle: 'Struktur Kurikulum Kurikulum Merdeka',
      items: [
        { 
          label: 'Fase', 
          value: 'Fase D', 
          type: 'text' 
        },
        { 
          label: 'Mata Pelajaran', 
          value: guru.mataPelajaran, 
          type: 'text' 
        },
        { 
          label: 'Alokasi Waktu', 
          value: 'Disesuaikan dengan struktur kurikulum operasional satuan pendidikan', 
          type: 'text' 
        },
      ],
    },
  };
}

function generateCapaianPembelajaranSection(cpList: CapaianPembelajaran[]): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'capaian-pembelajaran')!;
  
  return {
    ...section,
    content: {
      subtitle: 'Capaian Pembelajaran (CP) per Fase',
      items: [
        { 
          label: 'Capaian Pembelajaran yang Dicapai', 
          value: cpList.map(cp => `${cp.kode}: ${cp.deskripsi}`), 
          type: 'cp-list' 
        },
      ],
    },
  };
}

function generateTujuanPembelajaranSection(komponen: LearningComponents): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'tujuan-pembelajaran')!;
  
  return {
    ...section,
    content: {
      subtitle: 'Tujuan Pembelajaran',
      items: [
        { 
          label: 'Tujuan Pembelajaran', 
          value: komponen.tujuanPembelajaran, 
          type: 'text' 
        },
      ],
    },
  };
}

function generateMateriPembelajaranSection(komponen: LearningComponents): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'materi-pembelajaran')!;
  
  return {
    ...section,
    content: {
      subtitle: 'Materi Pembelajaran',
      items: [
        { 
          label: 'Materi Pokok', 
          value: komponen.materiPembelajaran, 
          type: 'text' 
        },
      ],
    },
  };
}

function generateMetodePembelajaranSection(komponen: LearningComponents): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'metode-pembelajaran')!;
  
  return {
    ...section,
    content: {
      subtitle: 'Metode Pembelajaran',
      items: [
        { 
          label: 'Metode yang Digunakan', 
          value: komponen.metodePembelajaran, 
          type: 'text' 
        },
      ],
    },
  };
}

function generateMediaPembelajaranSection(komponen: LearningComponents): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'media-pembelajaran')!;
  
  return {
    ...section,
    content: {
      subtitle: 'Media Pembelajaran',
      items: [
        { 
          label: 'Media Pembelajaran', 
          value: komponen.mediaPembelajaran, 
          type: 'text' 
        },
      ],
    },
  };
}

function generateSumberBelajarSection(komponen: LearningComponents): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'sumber-belajar')!;
  
  return {
    ...section,
    content: {
      subtitle: 'Sumber Belajar',
      items: [
        { 
          label: 'Sumber Belajar', 
          value: komponen.sumberBelajar, 
          type: 'text' 
        },
      ],
    },
  };
}

function generateKarakteristikPesertaDidikSection(karakteristik: StudentCharacteristics): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'karakteristik-peserta-didik')!;
  
  const items: SectionItem[] = [
    { 
      label: 'Jumlah Peserta Didik', 
      value: karakteristik.jumlahPesertaDidik.toString(), 
      type: 'text' 
    },
    { 
      label: 'Tingkat Perkembangan Kognitif', 
      value: karakteristik.tingkatPerkembanganKognitif, 
      type: 'text' 
    },
    { 
      label: 'Gaya Belajar Dominan', 
      value: karakteristik.gayaBelajarDominan, 
      type: 'text' 
    },
  ];

  if (karakteristik.identifikasiMurid) {
    items.push({ label: 'Identifikasi Murid', value: karakteristik.identifikasiMurid, type: 'text' });
  }
  if (karakteristik.karakteristikMateri) {
    items.push({ label: 'Karakteristik Materi', value: karakteristik.karakteristikMateri, type: 'text' });
  }

  if (karakteristik.kebutuhanKhusus) {
    items.push({ 
      label: 'Kebutuhan Khusus', 
      value: karakteristik.kebutuhanKhusus, 
      type: 'text' 
    });
  }

  if (karakteristik.kondisiSosialEkonomi) {
    items.push({ 
      label: 'Kondisi Sosial Ekonomi', 
      value: karakteristik.kondisiSosialEkonomi, 
      type: 'text' 
    });
  }
  
  return {
    ...section,
    content: {
      subtitle: 'Identifikasi Karakteristik Peserta Didik',
      items,
    },
  };
}

function generateDesainPembelajaranMendalamSection(desain: DeepLearningDesign): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'desain-pembelajaran-mendalam')!;
  
  return {
    ...section,
    content: {
      subtitle: 'Desain Pembelajaran Mendalam',
      items: [
        { 
          label: 'Strategi Pembelajaran Mendalam', 
          value: desain.strategiPembelajaranMendalam, 
          type: 'text' 
        },
        { 
          label: 'Keterampilan Berpikir Tingkat Tinggi (HOTS)', 
          value: desain.habilidadesBerpikirTingkatTinggi, 
          type: 'text' 
        },
        { 
          label: 'Pembelajaran Diferensiasi', 
          value: desain.pembelajaranDiferensiasi, 
          type: 'text' 
        },
        { 
          label: 'Penilaian Autentik', 
          value: desain.penilaianAutentik, 
          type: 'text' 
        },
        { 
          label: 'Refleksi Pembelajaran', 
          value: desain.refleksiPembelajaran, 
          type: 'text' 
        },
      ],
    },
  };
}

function generateRencanaPenilaianSection(desain: DeepLearningDesign): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'rencana-penilaian')!;
  
  return {
    ...section,
    content: {
      subtitle: 'Rencana Penilaian',
      items: [
        { 
          label: 'Teknik Penilaian', 
          value: desain.penilaianAutentik, 
          type: 'text' 
        },
        { 
          label: 'Instrumen Penilaian', 
          value: ['Tes Tertulis', 'Observasi', 'Portofolio', 'Penilaian Diri'], 
          type: 'list' 
        },
        { 
          label: 'Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)', 
          value: 'Ditetapkan guru berdasarkan tujuan pembelajaran dan hasil asesmen; tidak menggunakan ambang universal.', 
          type: 'text' 
        },
      ],
    },
  };
}

function generateRuangTandaTanganSection(guru: GuruIdentity): SemesterDocumentSection {
  const section = DOCUMENT_SECTIONS.find(s => s.id === 'ruang-tanda-tangan')!;
  return {
    ...section,
    content: `<p>Tempat, tanggal: ................................................</p>
      <div class="signature-grid">
        <div class="signature-block"><p>Mengetahui,<br>Kepala Sekolah</p><div class="signature-space"></div><p><u>${escapeHTML(guru.sekolah)}</u></p><p>Cap sekolah (opsional)</p></div>
        <div class="signature-block"><p>Guru Mata Pelajaran</p><div class="signature-space"></div><p><u>${escapeHTML(guru.namaGuru)}</u></p>${guru.nuptk?.trim() ? `<p>NUPTK: ${escapeHTML(guru.nuptk)}</p>` : ''}</div>
      </div>`,
  };
}

// ============================================================
// HTML Rendering
// ============================================================

/**
 * Render the complete document as HTML
 */
function escapeHTML(value: string): string {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] || character);
}

function renderDocumentHTML(sections: SemesterDocumentSection[], guru: GuruIdentity): string {
  const title = `RPS ${guru.mataPelajaran} Kelas ${guru.tingkatKelas} ${guru.semester}`;
  
  const html = `<!DOCTYPE html>
<html lang="id-ID">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHTML(title)}</title>
  <style>
    ${getDocumentStyles()}
  </style>
</head>
<body>
  <div class="document">
    ${sections.map(section => renderSectionHTML(section)).join('\n')}
  </div>
</body>
</html>`;

  return html;
}

/**
 * Render a single section as HTML
 */
function renderSectionHTML(section: SemesterDocumentSection): string {
  const format = section.formatting;
  const pageBreakBefore = format.pageBreakBefore ? 'page-break-before: always;' : '';
  const pageBreakAfter = format.pageBreakAfter ? 'page-break-after: always;' : '';
  const borderTop = format.borderTop ? ' border-top: 2px solid #333;' : '';
  const borderBottom = format.borderBottom ? ' border-bottom: 2px solid #333;' : '';
  
  let contentHTML = '';
  
  if (typeof section.content === 'string') {
    contentHTML = section.content;
  } else {
    const content = section.content as SectionContent;
    
    // Render subtitle if exists
    if (content.subtitle) {
      contentHTML += `<p class="section-subtitle">${escapeHTML(content.subtitle)}</p>`;
    }
    
    // Render items
    contentHTML += '<table class="section-table">';
    
    for (const item of content.items) {
      contentHTML += renderItemHTML(item);
    }
    
    contentHTML += '</table>';
  }
  
  return `
    <section id="${section.id}" class="document-section" style="${pageBreakBefore}${pageBreakAfter}">
      <h${format.headingLevel} class="section-title${borderTop ? ' border-top' : ''}${borderBottom ? ' border-bottom' : ''}">
        ${escapeHTML(section.title)}
      </h${format.headingLevel}>
      ${contentHTML}
    </section>
  `;
}

/**
 * Render a section item as HTML
 */
function renderItemHTML(item: SectionItem): string {
  let valueHTML = '';
  
  switch (item.type) {
    case 'text':
      valueHTML = `<p class="item-value">${escapeHTML(String(item.value))}</p>`;
      break;
    case 'list': {
      const list = Array.isArray(item.value)
        ? item.value
        : typeof item.value === 'string'
          ? item.value.split(',').map(v => v.trim()).filter(Boolean)
          : [];
      valueHTML = `<ul class="item-list">
        ${list.map(v => `<li>${escapeHTML(v)}</li>`).join('')}
      </ul>`;
      break;
    }
    case 'cp-list': {
      const cpItems = Array.isArray(item.value)
        ? item.value
        : typeof item.value === 'string'
          ? (item.value.trim() ? [item.value.trim()] : [])
          : [];
      valueHTML = `<ul class="item-cp-list">
        ${cpItems.map(v => `<li class="cp-item">${escapeHTML(v)}</li>`).join('')}
      </ul>`;
      break;
    }
    case 'table':
      valueHTML = `<table class="item-table">${item.value}</table>`;
      break;
  }
  
  return `
    <tr class="section-item">
      <td class="item-label">${escapeHTML(item.label)}</td>
      <td class="item-content">${valueHTML}</td>
    </tr>
  `;
}

/**
 * Get CSS styles for document rendering
 */
function getDocumentStyles(): string {
  return `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 12pt;
      line-height: 1.5;
      color: #000;
    }
    
    .document {
      max-width: 210mm;
      margin: 0 auto;
      padding: 20mm;
      background: #fff;
    }
    
    .document-section {
      margin-bottom: 20px;
    }
    
    .section-title {
      font-size: 14pt;
      font-weight: bold;
      text-align: center;
      margin-bottom: 20px;
      padding-bottom: 10px;
    }
    
    .section-title.border-top {
      padding-top: 15px;
      border-top: 2px solid #333;
    }
    
    .section-title.border-bottom {
      padding-bottom: 10px;
      border-bottom: 2px solid #333;
    }
    
    .section-subtitle {
      font-size: 12pt;
      font-weight: bold;
      margin-bottom: 15px;
      margin-top: 10px;
    }
    
    .section-table {
      width: 100%;
      border-collapse: collapse;
    }
    
    .section-item {
      vertical-align: top;
    }
    
    .item-label {
      width: 35%;
      padding: 8px 10px 8px 0;
      font-weight: bold;
      vertical-align: top;
    }
    
    .item-content {
      padding: 8px 0;
      vertical-align: top;
    }
    
    .item-value {
      margin: 0;
    }
    
    .item-list, .item-cp-list {
      margin: 0;
      padding-left: 20px;
    }
    
    .item-list li, .item-cp-list li {
      margin-bottom: 5px;
    }
    
    .cp-item {
      margin-bottom: 8px;
      line-height: 1.4;
    }
    
    /* Signature section styles */
    #ruang-tanda-tangan .section-table {
      margin-top: 30px;
    }
    
    .signature-box {
      border: 1px solid #ccc;
      padding: 20px;
      margin-top: 30px;
      min-height: 150px;
    }
    
    .signature-line {
      border-top: 1px solid #000;
      width: 200px;
      margin-top: 60px;
      margin-left: auto;
      padding-top: 5px;
      text-align: center;
    }
    
    .signature-grid { display: flex; justify-content: space-between; gap: 32px; margin-top: 24px; }
    .signature-block { width: 46%; text-align: center; }
    .signature-space { height: 72px; }
    .signature-label {
      font-size: 10pt;
      text-align: center;
    }
    
    /* Print styles */
    @media print {
      body {
        margin: 0;
        padding: 0;
      }
      
      .document {
        padding: 0;
      }
      
      .document-section {
        page-break-inside: avoid;
      }
    }
  `;
}

// ============================================================
// Utility Functions
// ============================================================

/**
 * Get section by ID
 */
export function getSectionById(id: SectionId): SemesterDocumentSection | undefined {
  return DOCUMENT_SECTIONS.find(s => s.id === id);
}

/**
 * Get all section titles in order
 */
export function getAllSectionTitles(): string[] {
  return DOCUMENT_SECTIONS.map(s => s.title);
}

/**
 * Get section count
 */
export function getSectionCount(): number {
  return DOCUMENT_SECTIONS.length;
}

/**
 * Validate form data for document generation
 */
export function validateFormDataForDocument(formData: FormData): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Validate guru identity
  if (!formData.guru.namaGuru?.trim()) errors.push('Nama Guru wajib diisi');
  if (!formData.guru.sekolah?.trim()) errors.push('Sekolah wajib diisi');
  if (!formData.guru.mataPelajaran?.trim()) errors.push('Mata Pelajaran wajib diisi');
  
  // Validate learning components
  if (!formData.komponen.tujuanPembelajaran?.trim()) errors.push('Tujuan Pembelajaran wajib diisi');
  if (!formData.komponen.materiPembelajaran?.trim()) errors.push('Materi Pembelajaran wajib diisi');
  if (!formData.komponen.metodePembelajaran?.trim()) errors.push('Metode Pembelajaran wajib diisi');
  if (!formData.komponen.mediaPembelajaran?.trim()) errors.push('Media Pembelajaran wajib diisi');
  if (!formData.komponen.sumberBelajar?.trim()) errors.push('Sumber Belajar wajib diisi');
  
  // Validate student characteristics
  if (!formData.karakteristik.jumlahPesertaDidik || formData.karakteristik.jumlahPesertaDidik <= 0) {
    errors.push('Jumlah Peserta Didik wajib diisi dengan angka positif');
  }
  if (!formData.karakteristik.tingkatPerkembanganKognitif?.trim()) {
    errors.push('Tingkat Perkembangan Kognitif wajib diisi');
  }
  if (!formData.karakteristik.gayaBelajarDominan?.trim()) {
    errors.push('Gaya Belajar Dominan wajib diisi');
  }
  
  // Validate deep learning design
  if (!formData.desain.strategiPembelajaranMendalam?.trim()) {
    errors.push('Strategi Pembelajaran Mendalam wajib diisi');
  }
  if (!formData.desain.habilidadesBerpikirTingkatTinggi?.trim()) {
    errors.push('Keterampilan Berpikir Tingkat Tinggi wajib diisi');
  }
  if (!formData.desain.pembelajaranDiferensiasi?.trim()) {
    errors.push('Pembelajaran Diferensiasi wajib diisi');
  }
  if (!formData.desain.penilaianAutentik?.trim()) {
    errors.push('Penilaian Autentik wajib diisi');
  }
  if (!formData.desain.refleksiPembelajaran?.trim()) {
    errors.push('Refleksi Pembelajaran wajib diisi');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Generate a filename for the document
 */
export function generateDocumentFilename(guru: GuruIdentity): string {
  const sanitizedName = guru.namaGuru.replace(/[^a-zA-Z0-9]/g, '');
  const sanitizedSubject = guru.mataPelajaran.replace(/[^a-zA-Z0-9]/g, '');
  const kelas = guru.tingkatKelas;
  const semester = guru.semester;
  
  return `${sanitizedName}_${sanitizedSubject}_${kelas}_${semester}.pdf`;
}

// ============================================================
// Exports
// ============================================================

const documentTemplate = {
  DOCUMENT_SECTIONS,
  generateDocumentFromFormData,
  getSectionById,
  getAllSectionTitles,
  getSectionCount,
  validateFormDataForDocument,
  generateDocumentFilename,
};

export default documentTemplate;
