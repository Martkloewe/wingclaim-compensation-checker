/**
 * Simplified unit tests for Autocomplete components
 * Tests basic functionality, accessibility, and user interactions
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { AirportAutocomplete, AirlineAutocomplete } from '../components';
import { Airport, Airline } from '../types/flight';
import { databaseService } from '../services/database';

// Mock the database service
vi.mock('../services/database', () => ({
  databaseService: {
    searchAirports: vi.fn(),
    searchAirlines: vi.fn(),
  }
}));

const mockDatabaseService = vi.mocked(databaseService);

// Sample test data
const mockAirports: Airport[] = [
  {
    iataCode: 'LHR',
    name: 'London Heathrow Airport',
    city: 'London',
    country: 'United Kingdom',
    coordinates: { latitude: 51.4700, longitude: -0.4543 }
  },
  {
    iataCode: 'CDG',
    name: 'Charles de Gaulle Airport',
    city: 'Paris',
    country: 'France',
    coordinates: { latitude: 49.0097, longitude: 2.5479 }
  }
];

const mockAirlines: Airline[] = [
  {
    iataCode: 'LH',
    name: 'Lufthansa',
    country: 'Germany'
  },
  {
    iataCode: 'BA',
    name: 'British Airways',
    country: 'United Kingdom'
  }
];

describe('AirportAutocomplete', () => {
  const mockOnChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockDatabaseService.searchAirports.mockResolvedValue([]);
  });

  it('renders with correct label and placeholder', () => {
    render(
      <AirportAutocomplete
        value={null}
        onChange={mockOnChange}
        label="Abflughafen"
        placeholder="Flughafen eingeben..."
      />
    );

    expect(screen.getByLabelText('Abflughafen')).toBeDefined();
    expect(screen.getByPlaceholderText('Flughafen eingeben...')).toBeDefined();
  });

  it('displays selected airport value correctly', () => {
    const selectedAirport = mockAirports[0];
    
    render(
      <AirportAutocomplete
        value={selectedAirport}
        onChange={mockOnChange}
      />
    );

    const input = screen.getByRole('combobox') as HTMLInputElement;
    expect(input.value).toBe('London Heathrow Airport (LHR) - London, United Kingdom');
  });

  it('shows error message when provided', () => {
    render(
      <AirportAutocomplete
        value={null}
        onChange={mockOnChange}
        error="Bitte wählen Sie einen Flughafen aus"
      />
    );

    expect(screen.getByRole('alert').textContent).toBe('Bitte wählen Sie einen Flughafen aus');
    expect(screen.getByRole('combobox')).toHaveClass('border-red-500');
  });

  it('handles disabled state correctly', () => {
    render(
      <AirportAutocomplete
        value={null}
        onChange={mockOnChange}
        disabled={true}
      />
    );

    const input = screen.getByRole('combobox') as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(input).toHaveClass('bg-gray-100', 'cursor-not-allowed');
  });

  it('has proper accessibility attributes', () => {
    render(<AirportAutocomplete value={null} onChange={mockOnChange} />);
    
    const input = screen.getByRole('combobox');
    
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.getAttribute('aria-haspopup')).toBe('listbox');
    expect(input.getAttribute('aria-autocomplete')).toBe('list');
  });

  it('shows required indicator when required prop is true', () => {
    render(
      <AirportAutocomplete
        value={null}
        onChange={mockOnChange}
        label="Abflughafen"
        required={true}
      />
    );

    expect(screen.getByText('*')).toBeDefined();
    expect(screen.getByRole('combobox').getAttribute('required')).toBe('');
  });

  it('calls onChange with null when input is cleared', () => {
    const selectedAirport = mockAirports[0];
    
    render(
      <AirportAutocomplete
        value={selectedAirport}
        onChange={mockOnChange}
      />
    );

    const input = screen.getByRole('combobox');
    
    // Clear the input
    fireEvent.change(input, { target: { value: '' } });
    
    expect(mockOnChange).toHaveBeenCalledWith(null);
  });

  it('handles keyboard events without errors', () => {
    render(<AirportAutocomplete value={null} onChange={mockOnChange} />);
    
    const input = screen.getByRole('combobox');
    
    // Test various keyboard events
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.keyDown(input, { key: 'Escape' });
    fireEvent.keyDown(input, { key: 'Tab' });
    
    // Should not throw any errors
    expect(input).toBeDefined();
  });
});

describe('AirlineAutocomplete', () => {
  const mockOnChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockDatabaseService.searchAirlines.mockResolvedValue([]);
  });

  it('renders with correct label and placeholder', () => {
    render(
      <AirlineAutocomplete
        value={null}
        onChange={mockOnChange}
        label="Fluggesellschaft"
        placeholder="Airline eingeben..."
      />
    );

    expect(screen.getByLabelText('Fluggesellschaft')).toBeDefined();
    expect(screen.getByPlaceholderText('Airline eingeben...')).toBeDefined();
  });

  it('displays selected airline value correctly', () => {
    const selectedAirline = mockAirlines[0];
    
    render(
      <AirlineAutocomplete
        value={selectedAirline}
        onChange={mockOnChange}
      />
    );

    const input = screen.getByRole('combobox') as HTMLInputElement;
    expect(input.value).toBe('Lufthansa (LH) - Germany');
  });

  it('handles input changes correctly', () => {
    render(<AirlineAutocomplete value={null} onChange={mockOnChange} />);
    
    const input = screen.getByRole('combobox');
    
    fireEvent.change(input, { target: { value: 'Lufthansa' } });
    
    expect((input as HTMLInputElement).value).toBe('Lufthansa');
  });

  it('clears selection when input is modified', () => {
    const selectedAirline = mockAirlines[0];
    
    render(
      <AirlineAutocomplete
        value={selectedAirline}
        onChange={mockOnChange}
      />
    );

    const input = screen.getByRole('combobox');
    
    // Modify the input to something that doesn't match the selected airline
    fireEvent.change(input, { target: { value: 'Different airline' } });
    
    expect(mockOnChange).toHaveBeenCalledWith(null);
  });

  it('handles focus and blur events', () => {
    render(<AirlineAutocomplete value={null} onChange={mockOnChange} />);
    
    const input = screen.getByRole('combobox');
    
    fireEvent.focus(input);
    fireEvent.blur(input);
    
    // Should not throw any errors
    expect(input).toBeDefined();
  });

  it('has proper ARIA attributes', () => {
    render(<AirlineAutocomplete value={null} onChange={mockOnChange} />);
    
    const input = screen.getByRole('combobox');
    
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.getAttribute('aria-haspopup')).toBe('listbox');
    expect(input.getAttribute('aria-autocomplete')).toBe('list');
  });

  it('handles error state correctly', () => {
    render(
      <AirlineAutocomplete
        value={null}
        onChange={mockOnChange}
        error="Fehler beim Laden der Airlines"
      />
    );

    expect(screen.getByRole('alert').textContent).toBe('Fehler beim Laden der Airlines');
    expect(screen.getByRole('combobox')).toHaveClass('border-red-500');
  });
});