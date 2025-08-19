/**
 * Vereinfachte Unit Tests für DatePicker Komponente
 * Tests für Datum-Eingabe, Validierung und Benutzerinteraktionen
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DatePicker } from '@/components/wizard/DatePicker';

describe('DatePicker Komponente', () => {
  const mockOnChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('rendert Datum-Eingabefeld', () => {
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByDisplayValue('');
      expect(dateInput).toBeInTheDocument();
      expect(dateInput).toHaveAttribute('type', 'date');
    });

    it('rendert mit Label wenn bereitgestellt', () => {
      render(<DatePicker value={null} onChange={mockOnChange} label="Flugdatum" />);
      
      expect(screen.getByLabelText('Flugdatum')).toBeInTheDocument();
    });

    it('zeigt Pflichtfeld-Sternchen wenn erforderlich', () => {
      render(<DatePicker value={null} onChange={mockOnChange} label="Flugdatum" required />);
      
      expect(screen.getByText('*')).toBeInTheDocument();
    });
  });

  describe('Wert-Behandlung', () => {
    it('zeigt formatiertes Datum an', () => {
      const testDate = new Date('2024-01-15');
      render(<DatePicker value={testDate} onChange={mockOnChange} />);
      
      const dateInput = screen.getByDisplayValue('2024-01-15') as HTMLInputElement;
      expect(dateInput.value).toBe('2024-01-15');
    });

    it('zeigt leeren Wert bei null', () => {
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByDisplayValue('') as HTMLInputElement;
      expect(dateInput.value).toBe('');
    });
  });

  describe('Validierung', () => {
    it('setzt maximales Datum auf heute', () => {
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByDisplayValue('') as HTMLInputElement;
      const heute = new Date().toISOString().split('T')[0];
      expect(dateInput.max).toBe(heute);
    });

    it('zeigt Fehlermeldung wenn bereitgestellt', () => {
      render(<DatePicker value={null} onChange={mockOnChange} error="Datum ist erforderlich" />);
      
      expect(screen.getByText('Datum ist erforderlich')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    it('wendet Fehler-Styling an wenn Fehler vorhanden', () => {
      render(<DatePicker value={null} onChange={mockOnChange} error="Datum ist erforderlich" />);
      
      const dateInput = screen.getByDisplayValue('');
      expect(dateInput).toHaveClass('border-red-500');
    });
  });

  describe('Deaktivierter Zustand', () => {
    it('deaktiviert Eingabe wenn disabled prop true ist', () => {
      render(<DatePicker value={null} onChange={mockOnChange} disabled />);
      
      const dateInput = screen.getByDisplayValue('');
      expect(dateInput).toBeDisabled();
    });

    it('wendet deaktiviertes Styling an', () => {
      render(<DatePicker value={null} onChange={mockOnChange} disabled />);
      
      const dateInput = screen.getByDisplayValue('');
      expect(dateInput).toHaveClass('bg-gray-100', 'cursor-not-allowed');
    });
  });

  describe('Pflichtfeld', () => {
    it('setzt required Attribut wenn erforderlich', () => {
      render(<DatePicker value={null} onChange={mockOnChange} required />);
      
      const dateInput = screen.getByDisplayValue('');
      expect(dateInput).toHaveAttribute('required');
    });

    it('setzt kein required Attribut wenn nicht erforderlich', () => {
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByDisplayValue('');
      expect(dateInput).not.toHaveAttribute('required');
    });
  });

  describe('Barrierefreiheit', () => {
    it('hat ordnungsgemäße Label-Zuordnung', () => {
      render(<DatePicker value={null} onChange={mockOnChange} label="Flugdatum" />);
      
      const dateInput = screen.getByLabelText('Flugdatum');
      expect(dateInput).toBeInTheDocument();
    });

    it('verwendet bereitgestellte ID', () => {
      render(<DatePicker value={null} onChange={mockOnChange} id="custom-date" label="Datum" />);
      
      const dateInput = screen.getByLabelText('Datum');
      expect(dateInput).toHaveAttribute('id', 'custom-date');
      
      const label = screen.getByText('Datum');
      expect(label).toHaveAttribute('for', 'custom-date');
    });
  });
});