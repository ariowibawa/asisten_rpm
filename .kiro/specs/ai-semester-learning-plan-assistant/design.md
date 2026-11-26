# Design Document

## AI Semester Learning Plan Assistant

---

## Overview

### Purpose

This design document specifies the technical architecture, components, data models, and implementation guidelines for the AI Semester Learning Plan Assistant — a responsive web application that helps Indonesian SMP teachers create semester learning plan documents using AI assistance.

### Scope

The application provides:
- A landing page accessible without authentication
- A 4-aspect input form (Guru Identity, Learning Components, Student Characteristics, Deep Learning Design)
- AI-powered CP (Capaian Pembelajaran) recommendations via RAG
- Full semester document generation
- In-browser document editing
- AI-powered document refinement
- PDF export with manual signature space
- Daily AI quota management (5 uses per device session)

### Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend Framework | Next.js 14+ / React 18 |
| Styling | Tailwind CSS 3.4+ |
| State Management | React Context + useReducer |
| Local Storage | Browser SessionStorage / LocalStorage |
| Backend API | Next.js API Routes (or separate Express/NestJS) |
| Database (Metadata) | PostgreSQL 15+ |
| Vector Database | pgvector (PostgreSQL extension) |
| AI/LLM Service | OpenAI GPT-4 / Claude 3 / Custom LLM |
| PDF Generation | Playwright + @spaiter/html-pdf-node |
| Session Identification | Browser Cookies + fingerprinting |

---

## Architecture

### System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Frontend (Browser)"]
        UI[Next.js/React App]
        State[State Manager]
        Store[(Session Storage)]
    end

    subgraph Backend["Backend API Layer"]
        API[API Routes / Express]
        Auth[Session Manager]
        Quota[Quota Manager]
    end

    subgraph AIService["AI Orchestration Service"]
        LLM[LLM Gateway]
        Prompt[Prompt Templates]
    end

    subgraph RAGService["RAG Retrieval Service"]
        Vector[(pgvector)]
        Embed[Embedding Model]
        KB[Curriculum KB]
    end

    subgraph DocService["Document Service"]
        Editor[Document Editor]
        PDF[PDF Generator]
    end

    UI -->|HTTP| API
    API -->|Validate| Auth
    API -->|Check/Update| Quota
    API -->|Generate| LLM
    API -->|Retrieve| Vector
    LLM -->|Query| RAGService
    UI -->|Edit| Editor
    Editor -->|Export| PDF
    API -->|Read/Write| Store

    style UI fill:#e1f5fe
    style API fill:#e8f5e9
    style AIService fill:#fff3e0
    style RAGService fill:#f3e5f5
    style DocService fill:#ffebee
```

### Component Architecture

```mermaid
flowchart LR
    subgraph Pages
        LP[Landing Page]
        F1[Form - Identitas Guru]
        F2[Form - Komponen Pembelajaran]
        F3[Form - Karakteristik PD]
        F4[Form - Desain Mendalam]
        D[Document Editor]
    end

    subgraph Components
        Nav[Navigation]
        Qdisp[Quota Display]
        Form[Multi-step Form]
        AIChat[AI Assistant Panel]
        PDFExp[PDF Exporter]
    end

    subgraph Services
        QS[Quota Service]
        RAG[RAG Service]
        DocGen[Document Generator]
        PDFSvc[PDF Service]
    end

    LP --> Nav
    F1 & F2 & F3 & F4 --> Form
    Form --> QS
    Form --> RAG
    Form --> DocGen
    DocGen --> D
    D --> AIChat
    D --> PDFExp
    PDFExp --> PDFSvc
```

---

## Components and Interfaces

### 1. Landing Page (`/`)

**Description:** Entry point without authentication requirement.

**Components:**
- Hero section with app description
- Quick start button ("Mulai Menyusun Dokumen")
- Usage guide carousel
- Quota information banner

**Interface:**
```typescript
interface LandingPageProps {
  onStart: () => void;
  quotaRemaining: number;
}
```

### 2. Form Wizard (`/form`)

**Description:** Multi-step form with 4 aspects.

**Steps:**
1. Identitas Guru (Teacher Identity)
2. Komponen Pembelajaran (Learning Components)
3. Karakteristik Peserta Didik (Student Characteristics)
4. Desain Pembelajaran Mendalam (Deep Learning Design)

**State Management:**
```typescript
interface FormState {
  currentStep: number;
  guru: GuruIdentity;
  komponen: LearningComponents;
  karakteristik: StudentCharacteristics;
  desain: DeepLearningDesign;
  cpList: CapaianPembelajaran[];
  isDirty: boolean;
}
```

### 3. CP Recommendation Panel

**Description:** RAG-based CP suggestion component.

**Flow:**
1. User clicks "Rekomendasi CP"
2. System queries vector DB with subject + grade
3. Returns ranked list of relevant CPs
4. User selects desired CPs
5. Selected CPs added to form state

**Interface:**
```typescript
interface CPRecommendationService {
  getRecommendations(subject: string, grade: 7|8|9): Promise<CapaianPembelajaran[]>;
  selectCP(cp: CapaianPembelajaran): void;
  removeCP(cpId: string): void;
}
```

### 4. Document Editor (`/editor`)

**Description:** Rich text editor for AI-generated content.

**Features:**
- WYSIWYG editing (TipTap/Quill)
- Auto-save to session storage
- Section-based navigation
- Track changes indicator

**Interface:**
```typescript
interface DocumentEditorProps {
  initialContent: string;
  onChange: (content: string) => void;
  onAIEnhance: (section: string) => Promise<string>;
  onExportPDF: () => Promise<Blob>;
}
```

### 5. AI Refinement Panel

**Description:** Side panel for AI-powered document improvement.

**Features:**
- Section selection
- Full document enhancement
- Real-time preview
- Accept/Reject workflow

**Interface:**
```typescript
interface AIEnhancementService {
  enhanceSection(document: string, section: string): Promise<EnhancedContent>;
  enhanceFull(document: string): Promise<EnhancedContent>;
  accept(): void;
  reject(): void;
}
```

### 6. PDF Generator

**Description:** Client-side PDF generation using Playwright.

**Features:**
- Maintains document formatting
- Includes signature section
- Custom filename format

**Output filename:** `[NamaGuru]_[MataPelajaran]_[Kelas]_[Semester].pdf`

### 7. Quota Manager

**Description:** Manages daily AI usage quota per device session.

**Rules:**
- 5 uses per 24-hour period
- Stored in localStorage with timestamp
- Decremented on: document generation, section enhancement, full document enhancement

**Interface:**
```typescript
interface QuotaManager {
  getRemaining(): number;
  decrement(): boolean; // returns false if quota exhausted
  resetIfExpired(): void;
  getResetTime(): Date;
}
```

### 8. Session Manager

**Description:** Identifies device session for quota tracking.

**Implementation:**
- Generate unique session ID on first visit
- Store in localStorage
- Use as key for quota tracking

---

## Data Models

### Entity Relationship

```mermaid
erDiagram
    Session ||--o{ Quota : has
    Session ||--o{ Document : creates
    Document ||--o{ FormData : contains
    Document ||--o{ CapaianPembelajaran : includes
    FormData ||--|| GuruIdentity : belongs_to
    FormData ||--|| LearningComponents : belongs_to
    FormData ||--|| StudentCharacteristics : belongs_to
    FormData ||--|| DeepLearningDesign : belongs_to

    Session {
        string id PK
        timestamp created_at
        timestamp last_active
    }

    Quota {
        int remaining
        timestamp reset_at
    }

    Document {
        string id PK
        string session_id FK
        json content
        string status
        timestamp created_at
        timestamp updated_at
    }

    GuruIdentity {
        string nama_guru
        string nuptk
        string sekolah
        string alamat_sekolah
        string mata_pelajaran
        int tingkat_kelas
        string semester
    }

    LearningComponents {
        text tujuan_pembelajaran
        text materi_pembelajaran
        string metode_pembelajaran
        string media_pembelajaran
        string sumber_belajar
    }

    StudentCharacteristics {
        int jumlah_peserta_didik
        string tingkat_perkembangan
        string gaya_belajar
        text kebutuhan_khusus
        string kondisi_sosial_ekonomi
    }

    DeepLearningDesign {
        string strategi_mendalam
        string hotz
        string diferensiasi
        string penilaian_autentik
        string refleksi
    }

    CapaianPembelajaran {
        string id
        string kode
        text deskripsi
        string fase
        string mata_pelajaran
    }
```

### TypeScript Interfaces

```typescript
// Session & Quota
interface Session {
  id: string;
  createdAt: Date;
  lastActive: Date;
}

interface QuotaState {
  remaining: number;
  resetAt: Date;
}

// Form Data
interface GuruIdentity {
  namaGuru: string;
  nuptk: string;
  sekolah: string;
  alamatSekolah: string;
  mataPelajaran: string;
  tingkatKelas: 7 | 8 | 9;
  semester: 'Ganjil' | 'Genap';
}

interface LearningComponents {
  tujuanPembelajaran: string;
  materiPembelajaran: string;
  metodePembelajaran: string;
  mediaPembelajaran: string;
  sumberBelajar: string;
}

interface StudentCharacteristics {
  jumlahPesertaDidik: number;
  tingkatPerkembanganKognitif: string;
  gayaBelajarDominan: string;
  kebutuhanKhusus?: string;
  kondisiSosialEkonomi?: string;
}

interface DeepLearningDesign {
  strategiPembelajaranMendalam: string;
  habilidadesBerpikirTingkatTinggi: string;
  pembelajaranDiferensiasi: string;
  penilaianAutentik: string;
  refleksiPembelajaran: string;
}

interface FormData {
  guru: GuruIdentity;
  komponen: LearningComponents;
  karakteristik: StudentCharacteristics;
  desain: DeepLearningDesign;
  cpList: CapaianPembelajaran[];
}

// Curriculum
interface CapaianPembelajaran {
  id: string;
  kode: string;
  deskripsi: string;
  fase: string;
  mataPelajaran: string;
  tingkatKelas: number;
}

// Document
interface SemesterDocument {
  id: string;
  sessionId: string;
  content: string; // HTML content
  formData: FormData;
  status: 'draft' | 'completed' | 'exported';
  createdAt: Date;
  updatedAt: Date;
}
```

---

## API Contracts

Since this may use a separate backend,以下是API contracts:

### Authentication & Session

```
GET /api/session
Response: { sessionId: string, quota: QuotaState }

POST /api/session/reset
Response: { success: boolean, quota: QuotaState }
```

### Quota Management

```
GET /api/quota
Response: { remaining: number, resetAt: string }

POST /api/quota/use
Response: { remaining: number, success: boolean }
```

### CP Recommendations (RAG)

```
POST /api/cp/recommend
Body: { mataPelajaran: string, tingkatKelas: number }
Response: { recommendations: CapaianPembelajaran[] }
```

### Document Generation

```
POST /api/document/generate
Body: { formData: FormData }
Response: { document: SemesterDocument }

POST /api/document/enhance
Body: { documentId: string, section?: string, enhanceFull: boolean }
Response: { enhanced: string, quotaRemaining: number }
```

### PDF Export

```
POST /api/pdf/generate
Body: { document: SemesterDocument }
Response: { pdf: Buffer, filename: string }
```

---

## User Flows

### Main User Journey

```mermaid
sequenceDiagram
    participant User
    participant Landing
    participant Form
    participant RAG
    participant AI
    participant Editor
    participant PDF

    User->>Landing: Buka aplikasi
    Landing->>User: Tampilkan landing page
    
    User->>Landing: Klik "Mulai"
    Landing->>Form: Navigasi ke form
    
    Form->>User: Tampilkan Step 1: Identitas Guru
    User->>Form: Isi data guru
    
    Form->>User: Tampilkan Step 2: Komponen Pembelajaran
    User->>Form: Isi komponen pembelajaran
    User->>RAG: Minta rekomendasi CP
    RAG->>User: Tampilkan daftar CP
    User->>Form: Pilih CP yang diinginkan
    
    Form->>User: Tampilkan Step 3: Karakteristik PD
    User->>Form: Isi karakteristik peserta did
    
    Form->>User: Tampilkan Step 4: Desain Mendalam
    User->>Form: Isi desain pembelajaran
    
    User->>Form: Klik "Generate Dokumen"
    Form->>AI: Panggil AI generation (kuota -1)
    AI->>Form: Retourkan dokumen lengkap
    
    Form->>Editor: Buka editor dengan dokumen
    User->>Editor: Edit dokumen jika perlu
    
    User->>AI: Minta penyempurnaan bagian
    AI->>Editor: Retourkan versi disempurnakan (kuota -1)
    
    User->>PDF: Klik "Unduh PDF"
    PDF->>User: Download PDF dengan tanda tangan
```

### Quota Flow

```mermaid
flowchart TD
    A[User Action Requires AI] --> B{Check Quota}
    B -->|Quota > 0| C[Decrement Quota]
    B -->|Quota = 0| D[Show Quota Exceeded Message]
    C --> E[Perform AI Action]
    E --> F[Save Quota to LocalStorage]
    D --> G[Disable AI Features]
```

---

## UI/UX Design Guidelines

### Design Principles

1. **Simplicity**: Clean, uncluttered interface suitable for users of all technical levels
2. **Clarity**: Clear labels and instructions in Bahasa Indonesia
3. **Efficiency**: Minimize steps to complete document generation
4. **Accessibility**: WCAG 2.1 Level A compliant

### Color Scheme

| Purpose | Color | Hex |
|---------|-------|-----|
| Primary | Indigo | #4F46E5 |
| Primary Hover | Dark Indigo | #4338CA |
| Secondary | Teal | #0D9488 |
| Background | White | #FFFFFF |
| Surface | Light Gray | #F9FAFB |
| Text Primary | Gray 900 | #111827 |
| Text Secondary | Gray 600 | #4B5563 |
| Error | Red 600 | #DC2626 |
| Success | Green 600 | #16A34A |
| Warning | Amber 500 | #F59E0B |

### Typography

| Element | Font | Size | Weight |
|---------|------|------|--------|
| Headings | Inter | 24-32px | 700 |
| Subheadings | Inter | 18-20px | 600 |
| Body | Inter | 14-16px | 400 |
| Labels | Inter | 12-14px | 500 |
| Buttons | Inter | 14-16px | 600 |

### Responsive Breakpoints

| Breakpoint | Width | Layout |
|------------|-------|--------|
| Mobile | < 640px | Single column, stacked |
| Tablet | 640-1024px | Two columns where appropriate |
| Desktop | > 1024px | Full multi-column layout |

### Component States

- **Default**: Normal appearance
- **Hover**: Slight background change, cursor pointer
- **Active/Pressed**: Darker shade, slight scale
- **Disabled**: 50% opacity, no pointer events
- **Focus**: Visible focus ring (2px indigo)
- **Error**: Red border, error message below

### Accessibility Guidelines

- All form inputs have associated labels
- Color is not the only indicator of state
- Keyboard navigation is fully supported
- Minimum touch target size: 44x44px
- Focus indicators are visible
- Error messages are announced to screen readers

---

## Error Handling

### Error Categories

| Category | Examples | User Message |
|----------|----------|--------------|
| Validation | Empty required field, invalid NUPTK format | "Mohon lengkapi [nama field]" |
| Quota | Daily quota exhausted | "Kuota AI hari ini telah habis. Coba lagi besok." |
| AI Generation | LLM timeout, invalid response | "Terjadi kesalahan generasi. Silakan coba lagi." |
| Storage | localStorage full, disabled | "Penyimpanan lokal tidak tersedia. Data mungkin hilang saat refresh." |
| PDF | Generation failed | "Gagal menghasilkan PDF. Silakan coba lagi." |
| Network | Offline, timeout | "Koneksi internet terputus. Periksa koneksi Anda." |

### Error Display

```typescript
interface AppError {
  code: string;
  message: string; // Bahasa Indonesia
  details?: Record<string, unknown>;
  severity: 'info' | 'warning' | 'error';
  retryable: boolean;
}
```

### Error Recovery Strategies

1. **Validation Errors**: Highlight field, show inline message
2. **Quota Errors**: Show countdown to reset, disable AI features
3. **Network Errors**: Show retry button, offer offline mode where possible
4. **Storage Errors**: Warn user, offer data export
5. **AI Errors**: Offer retry with exponential backoff

---

## Security Considerations

### Data Privacy

- **No Server Storage**: All form data stays in browser localStorage
- **No Personal Data Transmission**: Data not sent to external servers (except AI API when explicitly used)
- **Session Isolation**: Each device/browser gets unique session
- **Data Expiry**: Auto-clear after 24 hours or manual clear

### Network Security

- **HTTPS Only**: All traffic over TLS 1.2+
- **API Key Protection**: LLM API keys stored server-side only
- **Input Sanitization**: Prevent XSS in document editor
- **Rate Limiting**: Prevent abuse of AI generation

### Client-Side Security

```typescript
// Content Security Policy (next.config.ts)
{
  headers: {
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "connect-src 'self' https://api.openai.com https://api.anthropic.com",
    ].join('; ')
  }
}
```

### AI Safety

- **Prompt Injection Prevention**: Sanitize user inputs before sending to LLM
- **Output Filtering**: Review AI output for inappropriate content
- **Content Guidelines**: System prompts emphasize educational, appropriate content

---

## Correctness Properties

This application is **NOT suitable for property-based testing** due to its nature as:

- A UI/Form-driven web application
- A system integrating with external AI services
- A document rendering system
- A session-based state management system

The primary logic involves:
- Form validation (example-based unit tests)
- AI service integration (integration tests with mocks)
- Document rendering (snapshot tests)
- Responsive UI layout (visual regression tests)
- Session state management (example-based tests)

Since there are no complex pure functions with meaningful input variation that would benefit from running 100+ iterations with randomized inputs, property-based testing is not the appropriate testing strategy.

For completeness, we document the single invariant property that applies to this system:

### Property 1: Form Data Preservation

*For any* user session with saved form data, when the page is refreshed or reloaded, the form SHALL restore all previously entered data

**Validates: Requirements 16.1, 16.2**

Note: This property is tested via example-based unit tests rather than property-based tests, as the state space is finite (4 form steps with discrete input fields) and well-suited to traditional unit testing.

---

## Testing Strategy

### Overview

This application is NOT suitable for property-based testing. Instead, we use a combination of:

### Test Types

| Test Type | Coverage | Tools |
|-----------|----------|-------|
| Unit Tests | Form validation, quota logic, utilities | Jest + React Testing Library |
| Integration Tests | API routes, AI services (mocked) | Jest + MSW |
| Snapshot Tests | PDF output, document structure | Jest |
| Visual Regression | Responsive layouts | Playwright + Chromatic |
| E2E Tests | Full user flows | Playwright |
| Smoke Tests | Critical paths | Playwright |

### Unit Testing Focus

```typescript
// Example: Quota Manager Tests
describe('QuotaManager', () => {
  test('should initialize with 5 quota', () => {
    const manager = new QuotaManager();
    expect(manager.getRemaining()).toBe(5);
  });

  test('should decrement when useAI is called', () => {
    const manager = new QuotaManager();
    manager.useAI();
    expect(manager.getRemaining()).toBe(4);
  });

  test('should return false when quota exhausted', () => {
    const manager = new QuotaManager();
    for (let i = 0; i < 5; i++) manager.useAI();
    expect(manager.useAI()).toBe(false);
  });

  test('should reset after 24 hours', () => {
    const manager = new QuotaManager();
    // Simulate 24 hours passed
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 24 * 60 * 60 * 1000);
    manager.checkAndReset();
    expect(manager.getRemaining()).toBe(5);
  });
});
```

### Integration Testing (AI Services)

```typescript
// Mock AI API for testing
const mockLLMResponse = {
  choices: [{ message: { content: 'Generated document...' } }]
};

// Use MSW to intercept API calls
beforeAll(() => {
  server.use(
    rest.post('/api/document/generate', (req, res, ctx) => {
      return res(ctx.json({ document: mockGeneratedDoc }));
    })
  );
});
```

### Snapshot Testing (PDF/Documents)

```typescript
// PDF output snapshot
test('PDF matches expected structure', async () => {
  const pdf = await generatePDF(sampleDocument);
  expect(pdf).toMatchSnapshot();
  
  // Or compare specific elements
  expect(pdf).toContain('Halaman Judul');
  expect(pdf).toContain('Ruang Tanda Tangan');
});
```

### E2E Testing (Critical Paths)

```typescript
// Playwright test
test('complete document generation flow', async ({ page }) => {
  await page.goto('/');
  await page.click('text=Mulai Menyusun Dokumen');
  
  // Fill form steps
  await fillGuruIdentity(page, sampleGuru);
  await fillLearningComponents(page, sampleComponents);
  await fillStudentCharacteristics(page, sampleChars);
  await fillDeepLearningDesign(page, sampleDesign);
  
  // Generate document
  await page.click('text=Generate Dokumen');
  
  // Verify document appears
  await expect(page.locator('.document-content')).toBeVisible();
  
  // Export PDF
  await page.click('text=Unduh PDF');
  
  // Verify download
  const download = await page.waitForEvent('download');
  expect(download.suggestedFilename()).toContain('TestGuru_Matematika_VII_Ganjil');
});
```

### Smoke Tests

```typescript
// Quick smoke tests for CI
const smokeTests = [
  { name: 'Landing page loads', fn: () => page.goto('/') },
  { name: 'Form navigation works', fn: () => navigateToForm() },
  { name: 'PDF export works', fn: () => exportPDF() },
];
```

### Testing Infrastructure

```json
// package.json scripts
{
  "test": "jest",
  "test:watch": "jest --watch",
  "test:e2e": "playwright test",
  "test:smoke": "playwright test --grep @smoke",
  "test:visual": "playwright test --grep @visual"
}
```

---

## Appendix A: Implementation Checklist

### Phase 1: Foundation
- [ ] Set up Next.js project with Tailwind CSS
- [ ] Configure project structure
- [ ] Set up logging and error handling
- [ ] Configure CSP headers

### Phase 2: Landing Page & Navigation
- [ ] Implement landing page
- [ ] Create navigation component
- [ ] Set up session management
- [ ] Implement quota display

### Phase 3: Form System
- [ ] Create multi-step form wizard
- [ ] Implement Step 1: Identitas Guru
- [ ] Implement Step 2: Komponen Pembelajaran
- [ ] Add CP recommendation integration
- [ ] Implement Step 3: Karakteristik Peserta Didik
- [ ] Implement Step 4: Desain Pembelajaran Mendalam
- [ ] Add form validation
- [ ] Add local storage persistence

### Phase 4: AI Integration
- [ ] Set up RAG pipeline with pgvector
- [ ] Implement CP recommendation endpoint
- [ ] Implement document generation endpoint
- [ ] Implement document enhancement endpoint

### Phase 5: Document Editor
- [ ] Implement rich text editor
- [ ] Add auto-save functionality
- [ ] Implement section navigation
- [ ] Add AI enhancement panel

### Phase 6: PDF Generation
- [ ] Set up Playwright for PDF generation
- [ ] Implement PDF template
- [ ] Add signature section
- [ ] Implement download functionality

### Phase 7: Polish & Testing
- [ ] Responsive design testing
- [ ] Cross-browser testing
- [ ] Accessibility audit
- [ ] Performance optimization
- [ ] E2E test coverage

---

## Appendix B: File Structure

```
app/
├── layout.tsx
├── page.tsx                    # Landing page
├── globals.css
├── form/
│   └── page.tsx                # Form wizard
├── editor/
│   └── page.tsx                # Document editor
├── api/
│   ├── session/
│   │   └── route.ts
│   ├── quota/
│   │   └── route.ts
│   ├── cp/
│   │   └── recommend/
│   │       └── route.ts
│   ├── document/
│   │   ├── generate/
│   │   │   └── route.ts
│   │   └── enhance/
│   │       └── route.ts
│   └── pdf/
│       └── generate/
│           └── route.ts
├── components/
│   ├── ui/                     # Reusable UI components
│   ├── form/                   # Form step components
│   ├── editor/                 # Editor components
│   └── ai/                     # AI interaction components
├── lib/
│   ├── quota.ts                # Quota manager
│   ├── session.ts              # Session manager
│   ├── storage.ts              # Local storage utilities
│   └── validation.ts           # Form validation
├── services/
│   ├── ai.ts                   # AI service client
│   ├── rag.ts                  # RAG service
│   └── pdf.ts                  # PDF generation
├── types/
│   └── index.ts                # TypeScript types
└── constants/
    └── index.ts                # Constants, subject lists
```

---

**Document Version:** 1.0  
**Last Updated:** January 2025  
**Status:** Design Specification