/**
 * Unit tests for DatePicker component
 * Tests date input, validation, and user interactions
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DatePicker } from '@/components/wizard/DatePicker';

describe('DatePicker Component', () => {
  const mockOnChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders date input field', () => {
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).toBeInTheDocument();
      expect(dateInput).toHaveAttribute('type', 'date');
    });

    it('renders with label when provided', () => {
      render(<DatePicker value={null} onChange={mockOnChange} label="Flight Date" />);
      
      expect(screen.getByLabelText('Flight Date')).toBeInTheDocument();
    });

    it('renders without label when not provided', () => {
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).toBeInTheDocument();
      // Should not have a label element
      expect(screen.queryByText(/\*/)).not.toBeInTheDocument();
    });

    it('shows required asterisk when required', () => {
      render(<DatePicker value={null} onChange={mockOnChange} label="Flight Date" required />);
      
      expect(screen.getByText('*')).toBeInTheDocument();
    });

    it('uses custom placeholder when provided', () => {
      render(<DatePicker value={null} onChange={mockOnChange} placeholder="Select your date" />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).toHaveAttribute('placeholder', 'Select your date');
    });

    it('uses default placeholder when not provided', () => {
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).toHaveAttribute('placeholder', 'Select flight date');
    });
  });

  describe('Value Handling', () => {
    it('displays formatted date value', () => {
      const testDate = new Date('2024-01-15');
      render(<DatePicker value={testDate} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox') as HTMLInputElement;
      expect(dateInput.value).toBe('2024-01-15');
    });

    it('displays empty value when null', () => {
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox') as HTMLInputElement;
      expect(dateInput.value).toBe('');
    });

    it('handles date change correctly', async () => {
      const user = userEvent.setup();
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox');
      await user.type(dateInput, '2024-01-15');
      
      expect(mockOnChange).toHaveBeenCalledWith(new Date('2024-01-15'));
    });

    it('handles clearing date', async () => {
      const user = userEvent.setup();
      const testDate = new Date('2024-01-15');
      render(<DatePicker value={testDate} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox');
      await user.clear(dateInput);
      
      expect(mockOnChange).toHaveBeenCalledWith(null);
    });
  });

  describe('Validation', () => {
    it('sets max date to today', () => {
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox') as HTMLInputElement;
      const today = new Date().toISOString().split('T')[0];
      expect(dateInput.max).toBe(today);
    });

    it('displays error message when provided', () => {
      render(<DatePicker value={null} onChange={mockOnChange} error="Date is required" />);
      
      expect(screen.getByText('Date is required')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    it('applies error styling when error is present', () => {
      render(<DatePicker value={null} onChange={mockOnChange} error="Date is required" />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).toHaveClass('border-red-500');
    });

    it('applies normal styling when no error', () => {
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).toHaveClass('border-gray-300');
      expect(dateInput).not.toHaveClass('border-red-500');
    });
  });

  describe('Disabled State', () => {
    it('disables input when disabled prop is true', () => {
      render(<DatePicker value={null} onChange={mockOnChange} disabled />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).toBeDisabled();
    });

    it('applies disabled styling when disabled', () => {
      render(<DatePicker value={null} onChange={mockOnChange} disabled />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).toHaveClass('bg-gray-100', 'cursor-not-allowed');
    });

    it('does not call onChange when disabled', async () => {
      const user = userEvent.setup();
      render(<DatePicker value={null} onChange={mockOnChange} disabled />);
      
      const dateInput = screen.getByRole('textbox');
      await user.type(dateInput, '2024-01-15');
      
      expect(mockOnChange).not.toHaveBeenCalled();
    });
  });

  describe('Required Field', () => {
    it('sets required attribute when required', () => {
      render(<DatePicker value={null} onChange={mockOnChange} required />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).toHaveAttribute('required');
    });

    it('does not set required attribute when not required', () => {
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).not.toHaveAttribute('required');
    });
  });

  describe('ID and Accessibility', () => {
    it('uses provided id', () => {
      render(<DatePicker value={null} onChange={mockOnChange} id="custom-date" label="Date" />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).toHaveAttribute('id', 'custom-date');
      
      const label = screen.getByText('Date');
      expect(label).toHaveAttribute('for', 'custom-date');
    });

    it('uses default id when not provided', () => {
      render(<DatePicker value={null} onChange={mockOnChange} label="Date" />);
      
      const dateInput = screen.getByRole('textbox');
      expect(dateInput).toHaveAttribute('id', 'date-picker');
      
      const label = screen.getByText('Date');
      expect(label).toHaveAttribute('for', 'date-picker');
    });

    it('has proper label association', () => {
      render(<DatePicker value={null} onChange={mockOnChange} label="Flight Date" />);
      
      const dateInput = screen.getByLabelText('Flight Date');
      expect(dateInput).toBeInTheDocument();
    });
  });

  describe('Date Formatting', () => {
    it('formats date correctly for input value', () => {
      const testDate = new Date('2024-01-15T10:30:00Z');
      render(<DatePicker value={testDate} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox') as HTMLInputElement;
      expect(dateInput.value).toBe('2024-01-15');
    });

    it('handles invalid dates gracefully', async () => {
      const user = userEvent.setup();
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox');
      
      // Simulate typing an invalid date
      fireEvent.change(dateInput, { target: { value: 'invalid-date' } });
      
      // Should not call onChange with invalid date
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('handles edge case dates correctly', () => {
      const leapYearDate = new Date('2024-02-29');
      render(<DatePicker value={leapYearDate} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox') as HTMLInputElement;
      expect(dateInput.value).toBe('2024-02-29');
    });
  });

  describe('Focus and Blur', () => {
    it('handles focus events', async () => {
      const user = userEvent.setup();
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox');
      await user.click(dateInput);
      
      expect(dateInput).toHaveFocus();
    });

    it('applies focus styling', async () => {
      const user = userEvent.setup();
      render(<DatePicker value={null} onChange={mockOnChange} />);
      
      const dateInput = screen.getByRole('textbox');
      await user.click(dateInput);
      
      expect(dateInput).toHaveClass('focus:ring-2', 'focus:ring-blue-500', 'focus:border-blue-500');
    });
  });
});