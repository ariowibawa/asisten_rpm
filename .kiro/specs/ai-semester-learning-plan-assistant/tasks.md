# Implementation Plan: AI Semester Learning Plan Assistant

## Overview

This implementation plan provides a structured task list for building the AI Semester Learning Plan Assistant - a responsive web application that helps Indonesian SMP teachers create semester learning plan documents using AI assistance.

The application follows a modular architecture with Next.js 14+, React 18, Tailwind CSS, and integrates with AI services (LLM + RAG) for document generation and enhancement.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4", "1.5"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "2.4"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6"] },
    { "id": 3, "tasks": ["4.1", "4.2", "4.3", "4.4", "4.5", "4.6"] },
    { "id": 4, "tasks": ["5.1", "5.2", "5.3", "5.4", "5.5"] },
    { "id": 5, "tasks": ["6.1", "6.2", "6.3", "6.4"] },
    { "id": 6, "tasks": ["7.1", "7.2", "7.3", "7.4"] },
    { "id": 7, "tasks": ["8.1", "8.2", "8.3", "8.4"] },
    { "id": 8, "tasks": ["9.1", "9.2", "9.3"] }
  ]
}
```

## Tasks

### Phase 1: Foundation

**Objective:** Set up project infrastructure, configuration, and core utilities.

- [x] 1.1 Set up Next.js 14+ project with TypeScript and Tailwind CSS
  - Initialize Next.js project with `npx create-next-app@latest`
  - Configure TypeScript and Tailwind CSS
  - Verify project runs without errors
  - _Requirements: 15.1, 15.2, 15.3_

- [x] 1.2 Configure project structure according to design
  - Create directory structure: app/, components/, lib/, services/, types/, constants/
  - Set up API route directories
  - Create subdirectories for form, editor, and AI components
  - _Requirements: 15.1_

- [x] 1.3 Set up global styles and Tailwind configuration
  - Configure Tailwind with custom colors (Primary: #4F46E5, Secondary: #0D9488)
  - Set up typography with Inter font family
  - Define responsive breakpoints (mobile <640px, tablet 640-1024px, desktop >1024px)
  - _Requirements: 15.1, 15.2_

- [x] 1.4 Implement TypeScript type definitions
  - Create types/index.ts with all interfaces (Session, QuotaState, FormData, GuruIdentity, LearningComponents, StudentCharacteristics, DeepLearningDesign, CapaianPembelajaran, SemesterDocument)
  - Define all union types and enums
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 1.5 Create constants and subject lists
  - Create constants/index.ts with subject list (14 SMP subjects per Appendix A)
  - Add grade levels (VII, VIII, IX), semester options (Ganjil, Genap)
  - Define document structure constants
  - _Requirements: 14.1, 14.2_

### Phase 2: Landing Page & Session Management

**Objective:** Build landing page, navigation, session management, and quota display.

- [x] 2.1 Implement landing page (/app/page.tsx)
  - Create hero section with app description in Bahasa Indonesia
  - Add "Mulai Menyusun Dokumen" button
  - Include usage guide carousel
  - Display quota information banner
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 2.2 Create navigation component
  - Build reusable Navigation component
  - Include logo, menu items, and quota indicator
  - Add responsive hamburger menu for mobile
  - _Requirements: 1.3, 15.1_

- [x] 2.3 Implement session manager (lib/session.ts)
  - Generate unique session ID on first visit
  - Store session in localStorage
  - Track session creation and last active timestamps
  - Implement session restoration logic
  - _Requirements: 2.4, 2.5_

- [x] 2.4 Implement quota manager (lib/quota.ts)
  - Initialize quota with 5 uses per 24-hour period
  - Implement decrement logic with quota check
  - Add reset logic when 24 hours expired
  - Provide getRemaining() and getResetTime() methods
  - _Requirements: 2.1, 2.2, 2.3, 2.6_

- [x] 2.5 Create quota display component
  - Display remaining quota in navigation
  - Show "Kuota AI: X/5" indicator
  - Disable AI features when quota = 0
  - Show reset time when quota exhausted
  - _Requirements: 2.3, 2.6_

### Phase 3: Form System - Basic Setup

**Objective:** Build multi-step form wizard infrastructure and Step 1.

- [x] 3.1 Create multi-step form wizard infrastructure
  - Build FormWizard component with progress indicator
  - Implement step navigation (Next/Previous)
  - Add step validation before proceeding
  - Implement auto-save to localStorage on step change
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 3.2 Implement Step 1: Identitas Guru form
  - Create form fields: Nama Guru, NUPTK (16 digit), Sekolah, Alamat Sekolah
  - Add Mata Pelajaran dropdown (14 subjects)
  - Add Tingkat Kelas dropdown (VII, VIII, IX)
  - Add Semester dropdown (Ganjil, Genap)
  - Implement NUPTK format validation (16 digits)
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 3.3 Implement Step 2: Komponen Pembelajaran form
  - Create form fields: Tujuan Pembelajaran (textarea), Materi Pembelajaran (textarea)
  - Add Metode Pembelajaran dropdown/input
  - Add Media Pembelajaran input
  - Add Sumber Belajar input
  - Integrate CP recommendation feature
  - _Requirements: 5.1, 5.2_

- [x] 3.4 Implement Step 3: Karakteristik Peserta Didik form
  - Create form fields: Jumlah Peserta Didik (number), Tingkat Perkembangan Kognitif
  - Add Gaya Belajar Dominant dropdown
  - Add Kebutuhan Khusus textarea (optional)
  - Add Kondisi Sosial Ekonomi input
  - Validate positive number for participant count
  - _Requirements: 6.1, 6.2, 6.3_

- [x] 3.5 Implement Step 4: Desain Pembelajaran Mendalam form
  - Create form fields: Strategi Pembelajaran Mendalam (textarea)
  - Add Keterampilan Berpikir Tingkat Tinggi (HOTS) input
  - Add Pembelajaran Diferensiasi textarea
  - Add Penilaian Autentik textarea
  - Add Refleksi Pembelajaran textarea
  - Include brief guide about Deep Learning approach
  - _Requirements: 7.1, 7.2, 7.3_

- [x] 3.6 Add form validation and local storage persistence
  - Implement validation for all required fields
  - Show inline error messages in Bahasa Indonesia
  - Auto-save form data to localStorage
  - Restore data on page refresh
  - _Requirements: 3.4, 3.5, 16.1, 16.2, 16.3_

### Phase 4: RAG & CP Recommendation

**Objective:** Implement RAG pipeline and CP recommendation feature.

- [x] 4.1 Set up PostgreSQL database with pgvector
  - Configure PostgreSQL 15+ with pgvector extension
  - Create database schema for CP (Capaian Pembelajaran)
  - Set up vector embedding table
  - _Requirements: 8.1, 8.2_

- [x] 4.2 Implement RAG service (services/rag.ts)
  - Create embedding generation service
  - Implement similarity search for CP retrieval
  - Add filter by subject and grade level
  - _Requirements: 8.1, 8.2_

- [x] 4.3 Create CP recommendation API endpoint
  - Implement POST /api/cp/recommend
  - Accept mataPelajaran and tingkatKelas parameters
  - Return ranked list of relevant CPs
  - _Requirements: 8.3, 8.4, 8.5_

- [x] 4.4 Implement CP recommendation UI component
  - Create "Rekomendasi CP" button in Komponen Pembelajaran step
  - Display loading state during retrieval
  - Show CP list in selectable format
  - Add selected CP to form state
  - _Requirements: 5.3, 5.4, 8.3, 8.4_

- [x] 4.5 Seed CP data from Kurikulum Merdeka
  - Import CP data for all 14 subjects
  - Include fase information for each CP
  - Generate vector embeddings for all CPs
  - _Requirements: 8.2_

- [x] 4.6 Add RAG error handling and fallback
  - Handle vector DB connection errors
  - Provide fallback manual CP entry
  - Show user-friendly error messages
  - _Requirements: 8.5_

### Phase 5: AI Document Generation

**Objective:** Implement AI service, document generation, and API endpoints.

- [x] 5.1 Set up AI service client (services/ai.ts)
  - Configure LLM API connection (OpenAI GPT-4 / Claude 3)
  - Create prompt templates for document generation
  - Implement request/response handling
  - Add error handling and retry logic
  - _Requirements: 9.1, 9.3, 9.4_

- [x] 5.2 Implement document generation API endpoint
  - Create POST /api/document/generate
  - Accept FormData as request body
  - Generate complete semester document (14 sections)
  - Return formatted document content
  - _Requirements: 9.1, 9.2, 9.3, 9.4_

- [x] 5.3 Create document template structure
  - Define all 14 document sections (per Appendix B)
  - Create formatting rules for each section
  - Implement Bahasa Indonesia professional education language
  - _Requirements: 9.2, 19.1, 19.2, 19.3_

- [x] 5.4 Implement quota check in document generation
  - Check quota before generation
  - Decrement quota on successful generation
  - Return error if quota exhausted
  - Update quota display after generation
  - _Requirements: 2.2, 2.6_

- [x] 5.5 Add document generation loading state
  - Show progress indicator during generation
  - Display estimated time remaining
  - Handle timeout gracefully (30 second limit)
  - Show success/error state after completion
  - _Requirements: 9.4_

### Phase 6: Document Editor

**Objective:** Build document editor with rich text editing and auto-save.

- [x] 6.1 Create document editor page (/app/editor/page.tsx)
  - Implement route for editor
  - Load generated document content
  - Initialize editor with document data
  - _Requirements: 10.1, 10.2_

- [x] 6.2 Implement rich text editor component
  - Use TipTap or Quill for WYSIWYG editing
  - Support formatting: bold, italic, underline, headings
  - Implement section-based navigation
  - Add toolbar with formatting buttons
  - _Requirements: 10.1, 10.2, 10.4_

- [x] 6.3 Implement auto-save functionality
  - Save to localStorage every 30 seconds
  - Show "Tersimpan" indicator
  - Restore on page reload
  - Warn before closing with unsaved changes
  - _Requirements: 10.3, 16.1, 16.2_

- [x] 6.4 Add section management
  - Create collapsible sections for 14 document parts
  - Enable adding/removing sections
  - Implement drag-and-drop reordering (optional)
  - _Requirements: 10.5_

### Phase 7: AI Enhancement

**Objective:** Implement AI document enhancement features.

- [x] 7.1 Create AI enhancement panel component
  - Add side panel for AI actions
  - Include "Sempurnakan Bagian" and "Sempurnakan Seluruh" buttons
  - Show quota usage indicator
  - _Requirements: 11.1, 11.2, 11.3_

- [x] 7.2 Implement document enhancement API endpoint
  - Create POST /api/document/enhance
  - Support section-specific enhancement
  - Support full document enhancement
  - Return enhanced content
  - _Requirements: 11.1, 11.2, 11.4, 11.5_

- [x] 7.3 Implement accept/reject workflow
  - Show original vs enhanced comparison
  - Highlight changes in enhanced version
  - Accept button replaces content
  - Reject button keeps original
  - _Requirements: 11.4, 11.5_

- [x] 7.4 Add quota decrement for enhancement
  - Decrement quota on enhance request
  - Prevent enhancement when quota = 0
  - Show quota remaining after enhancement
  - _Requirements: 2.2, 11.3_

### Phase 8: PDF Generation

**Objective:** Implement PDF generation with signature section.

- [ ] 8.1 Set up PDF generation service (services/pdf.ts)
  - Configure Playwright for PDF generation
  - Create HTML-to-PDF conversion service
  - Implement styling for print output
  - _Requirements: 12.1, 12.2, 12.3_

- [ ] 8.2 Implement PDF template
  - Create HTML template matching document structure
  - Apply proper margins, fonts, and spacing
  - Ensure page breaks between sections
  - Include all 14 document sections
  - _Requirements: 12.2, 12.3, 12.4_

- [ ] 8.3 Implement signature section
  - Add Ruang Tangan at end of document
  - Include: Nama Guru, NIP/NUPTK, Tempat Tanggal
  - Add Tanda Tangan line/box
  - Add Cap Sekolah (optional)
  - _Requirements: 13.1, 13.2, 13.3, 13.4_

- [ ] 8.4 Implement PDF download functionality
  - Create download button in editor
  - Generate filename: [NamaGuru]_[MataPelajaran]_[Kelas]_[Semester].pdf
  - Trigger browser download
  - Show success message after download
  - _Requirements: 12.5, 12.6_

### Phase 9: Polish & Testing

**Objective:** Complete final improvements, testing, and deployment readiness.

- [ ] 9.1 Implement responsive design testing
  - Test on mobile (320px minimum)
  - Test on tablet (640px-1024px)
  - Test on desktop (>1024px)
  - Fix layout issues for all breakpoints
  - _Requirements: 15.1, 15.2, 15.4_

- [ ] 9.2 Implement cross-browser compatibility
  - Test on Chrome, Firefox, Safari, Edge
  - Fix browser-specific issues
  - Ensure consistent rendering
  - _Requirements: 15.3, 15.4_

- [ ] 9.3 Add tooltips and help guides
  - Add tooltip to each form field
  - Create help/FAQ page
  - Include panduan singkat on landing page
  - _Requirements: 17.1, 17.2, 17.3_

## Notes

- All user-facing text must be in Bahasa Indonesia Baku Pendidikan (Requirement 19)
- Quota system stores data in localStorage per device session (Requirements 2.4, 2.5)
- Document follows 14-section structure per Appendix B (Requirement 9.2)
- AI features disabled when quota = 0 (Requirement 2.3)
- Form auto-saves to prevent data loss (Requirements 16.1, 16.2)
- Testing strategy focuses on unit tests, integration tests, and E2E with Playwright
- No server storage - all data stays in browser localStorage (Security Requirement)