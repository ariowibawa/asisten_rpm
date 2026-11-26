import { render, screen, fireEvent } from '@testing-library/react';
import FormWizard from '../FormWizard';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('FormWizard (Single Page Form)', () => {
  beforeEach(() => {
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  it('renders all four sections simultaneously on one page', () => {
    render(<FormWizard />);

    // Section 1
    expect(screen.getByText('Identitas Guru & Satuan Pendidikan')).toBeInTheDocument();
    expect(screen.getByLabelText(/Nama Guru/i)).toBeInTheDocument();

    // Section 2
    expect(screen.getByText(/Komponen Pembelajaran & Capaian Pembelajaran/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tujuan Pembelajaran/i)).toBeInTheDocument();

    // Section 3
    expect(screen.getByText('Karakteristik Peserta Didik')).toBeInTheDocument();
    expect(screen.getByLabelText(/Jumlah Peserta Didik/i)).toBeInTheDocument();

    // Section 4
    expect(screen.getByText('Desain Pembelajaran Mendalam (Deep Learning)')).toBeInTheDocument();
    expect(screen.getByLabelText(/Strategi Pembelajaran Mendalam/i)).toBeInTheDocument();
  });

  it('does NOT render progress or navigation bar above the form', () => {
    render(<FormWizard />);

    expect(screen.queryByText(/Kelengkapan Formulir/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /1\. Identitas Guru/i })).not.toBeInTheDocument();
  });

  it('does NOT render multi-step pagination buttons (Sebelumnya / Selanjutnya)', () => {
    render(<FormWizard />);

    expect(screen.queryByRole('button', { name: /^Sebelumnya$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Selanjutnya$/i })).not.toBeInTheDocument();
  });

  it('renders Generate Dokumen Perencanaan and Reset buttons', () => {
    render(<FormWizard />);

    expect(screen.getByRole('button', { name: /Generate Dokumen Perencanaan/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reset Formulir/i })).toBeInTheDocument();
  });

  it('displays validation errors across all sections when submitted empty', () => {
    render(<FormWizard />);

    const generateBtn = screen.getByRole('button', { name: /Generate Dokumen Perencanaan/i });
    fireEvent.click(generateBtn);

    const alerts = screen.getAllByRole('alert');
    expect(alerts.length).toBeGreaterThan(0);
    expect(screen.getByText(/kolom wajib yang belum diisi/i)).toBeInTheDocument();
  });

  it('retains Section 1 values when Section 2 is edited', () => {
    render(<FormWizard />);

    const namaGuruInput = screen.getByLabelText(/Nama Guru/i) as HTMLInputElement;
    fireEvent.change(namaGuruInput, { target: { value: 'Budi Santoso' } });
    expect(namaGuruInput.value).toBe('Budi Santoso');

    const tujuanInput = screen.getByLabelText(/Tujuan Pembelajaran/i) as HTMLTextAreaElement;
    fireEvent.change(tujuanInput, { target: { value: 'Siswa dapat memahami konsep' } });

    expect(namaGuruInput.value).toBe('Budi Santoso');
    expect(tujuanInput.value).toBe('Siswa dapat memahami konsep');
  });
});
