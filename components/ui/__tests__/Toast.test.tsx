import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ToastProvider, useToast } from '../Toast';

function TestConsumer() {
  const toast = useToast();
  return (
    <div>
      <button onClick={() => toast.success('Berhasil disimpan!', { title: 'Sukses' })}>
        Trigger Success
      </button>
      <button onClick={() => toast.warning('Harap periksa kolom!', { title: 'Peringatan' })}>
        Trigger Warning
      </button>
      <button onClick={() => toast.error('Terjadi kesalahan!', { title: 'Error' })}>
        Trigger Error
      </button>
      <button onClick={() => toast.info('Informasi baru', { title: 'Info' })}>
        Trigger Info
      </button>
    </div>
  );
}

describe('Toast Component & Provider', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders children correctly', () => {
    render(
      <ToastProvider>
        <div>Konten Aplikasi</div>
      </ToastProvider>
    );

    expect(screen.getByText('Konten Aplikasi')).toBeInTheDocument();
  });

  it('displays a warning toast with title and message when triggered', () => {
    render(
      <ToastProvider>
        <TestConsumer />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Trigger Warning'));

    expect(screen.getByText('Peringatan')).toBeInTheDocument();
    expect(screen.getByText('Harap periksa kolom!')).toBeInTheDocument();
  });

  it('displays a success toast and dismisses it when close button is clicked', () => {
    render(
      <ToastProvider>
        <TestConsumer />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Trigger Success'));

    expect(screen.getByText('Sukses')).toBeInTheDocument();
    expect(screen.getByText('Berhasil disimpan!')).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: /Tutup pemberitahuan/i });
    fireEvent.click(closeBtn);

    expect(screen.queryByText('Sukses')).not.toBeInTheDocument();
  });

  it('auto-dismisses toast after timer expires', () => {
    render(
      <ToastProvider>
        <TestConsumer />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Trigger Info'));

    expect(screen.getByText('Info')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(screen.queryByText('Info')).not.toBeInTheDocument();
  });
});
