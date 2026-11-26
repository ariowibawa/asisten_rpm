/**
 * Navigation Component Tests
 * Validates: Requirements 1.3, 15.1
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';
import Navigation from '../Navigation';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  usePathname: jest.fn(() => '/'),
}));

// Mock QuotaDisplay component
jest.mock('../QuotaDisplay', () => {
  return function MockQuotaDisplay() {
    return <div data-testid="quota-display">Kuota: 5/5</div>;
  };
});

describe('Navigation Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders logo with correct text', () => {
    render(<Navigation />);
    
    expect(screen.getByText('AI RPM')).toBeInTheDocument();
    expect(screen.getByTestId('quota-display')).toBeInTheDocument();
  });

  it('renders navigation links', () => {
    render(<Navigation />);
    
    expect(screen.getByText('Beranda')).toBeInTheDocument();
    expect(screen.getByText('Buat Dokumen')).toBeInTheDocument();
  });

  it('shows mobile menu when hamburger is clicked', async () => {
    render(<Navigation />);
    
    const user = userEvent.setup();
    const hamburgerButton = screen.getByLabelText('Buka menu');
    
    // Click hamburger to open mobile menu
    await user.click(hamburgerButton);
    
    // Mobile menu should now be visible
    const mobileMenu = document.querySelector('#mobile-navigation');
    expect(mobileMenu).toBeInTheDocument();
    expect(screen.getByLabelText('Tutup menu')).toBeInTheDocument();
  });

  it('toggles mobile menu correctly', async () => {
    render(<Navigation />);
    
    const user = userEvent.setup();
    const hamburgerButton = screen.getByLabelText('Buka menu');
    
    // Open mobile menu
    await user.click(hamburgerButton);
    const mobileMenu = document.querySelector('#mobile-navigation');
    expect(mobileMenu).toBeInTheDocument();
    
    // Click hamburger again to close
    const closeButton = screen.getByLabelText('Tutup menu');
    await user.click(closeButton);
    expect(document.querySelector('#mobile-navigation')).not.toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<Navigation />);
    
    const hamburgerButton = screen.getByLabelText('Buka menu');
    expect(hamburgerButton).toHaveAttribute('aria-label', 'Buka menu');
    expect(hamburgerButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('applies active state to current page', () => {
    jest.mocked(usePathname).mockReturnValue('/');
    
    render(<Navigation />);
    
    const berandaLink = screen.getByText('Beranda');
    expect(berandaLink).toHaveClass('text-indigo-600');
  });
});