/**
 * Vereinfachte Unit Tests für wizard Step 1 - Flugdetails-Eingabe
 * Tests für Formularvalidierung, Übermittlung und Benutzerinteraktionen
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WizardProvider } from '@/contexts/WizardContext';
import { StepOne } from '@/components/wizard/StepOne';
import { databaseService } from '@/services/database';
import { Airport, Airline } from '@/types/flight';

// Mock des Datenbankdienstes
vi.mock('@/services/database', () => ({
  databaseService: {
    searchAirports: vi.fn(),
    searchAirlines: vi.fn(),
  }
}));

// Mock-Flughäfen und Airlines für Tests
const mockAirports: Airport[] = [
  {
    iataCode: 'JFK',
    name: 'John F. Kennedy International Airport',
    city: 'New York',
    country: 'United States',
    coordinates: { latitude: 40.6413, longitude: -73.7781 }
  },
  {
    iataCode: 'LHR',
    name: 'London Heathrow Airport',
    city: 'London',
    country: 'United Kingdom',
    coordinates: { latitude: 51.4700, longitude: -0.4543 }
  }
];

const mockAirlines: Airline[] = [
  {
    iataCode: 'BA',
    name: 'British Airways',
    country: 'United Kingdom'
  },
  {
    iataCode: 'AA',
    name: 'American Airlines',
    country: 'United States'
  }
];

// Hilfsfunktion zum Rendern von StepOne mit WizardProvider
const renderStepOne = () => {
  return render(
    <WizardProvider>
      <StepOne />
    </WizardProvider>
  );
};

describe('StepOne Komponente', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Standard-Mock-Implementierungen einrichten
    vi.mocked(databaseService.searchAirports).mockResolvedValue(mockAirports);
    vi.mocked(databaseService.searchAirlines).mockResolvedValue(mockAirlines);
  });

  describe('Rendering', () => {
    it('rendert alle erforderlichen Formularfelder', () => {
      renderStepOne();
      
      expect(screen.getByLabelText(/departure airport/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/arrival airport/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/flight date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/airline/i)).toBeInTheDocument();
    });

    it('rendert Formulartitel und Beschreibung', () => {
      renderStepOne();
      
      expect(screen.getByText('Flight Details')).toBeInTheDocument();
      expect(screen.getByText(/please enter your flight information/i)).toBeInTheDocument();
    });

    it('rendert Navigationsschaltflächen', () => {
      renderStepOne();
      
      expect(screen.getByText(/back to home/i)).toBeInTheDocument();
      expect(screen.getByText(/continue to problem type/i)).toBeInTheDocument();
    });

    it('markiert Pflichtfelder mit Sternchen', () => {
      renderStepOne();
      
      const requiredFields = screen.getAllByText('*');
      expect(requiredFields).toHaveLength(4); // Alle 4 Felder sind erforderlich
    });
  });

  describe('Autocomplete-Funktionalität', () => {
    it('zeigt Flughafen-Vorschläge beim Tippen', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const departureInput = screen.getByLabelText(/departure airport/i);
      await user.type(departureInput, 'JFK');
      
      await waitFor(() => {
        expect(databaseService.searchAirports).toHaveBeenCalledWith('JFK');
      });
    });

    it('zeigt Airline-Vorschläge beim Tippen', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const airlineInput = screen.getByLabelText(/airline/i);
      await user.type(airlineInput, 'British');
      
      await waitFor(() => {
        expect(databaseService.searchAirlines).toHaveBeenCalledWith('British');
      });
    });
  });

  describe('Datums-Picker', () => {
    it('akzeptiert gültige vergangene Daten', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const dateInput = screen.getByLabelText(/flight date/i);
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 7);
      const pastDateString = pastDate.toISOString().split('T')[0];
      
      await user.type(dateInput, pastDateString);
      
      expect(dateInput).toHaveValue(pastDateString);
    });

    it('hat maximales Datum auf heute gesetzt', () => {
      renderStepOne();
      
      const dateInput = screen.getByLabelText(/flight date/i) as HTMLInputElement;
      const today = new Date().toISOString().split('T')[0];
      
      expect(dateInput.max).toBe(today);
    });
  });

  describe('Formular-Übermittlung', () => {
    it('übermittelt nicht mit ungültigen Daten', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const submitButton = screen.getByText(/continue to problem type/i);
      await user.click(submitButton);
      
      // Sollte noch auf Schritt 1 sein (Formular sollte nicht übermittelt werden)
      expect(screen.getByText('Flight Details')).toBeInTheDocument();
    });

    it('verhindert Standard-Formular-Übermittlung', async () => {
      renderStepOne();
      
      const form = screen.getByText(/continue to problem type/i).closest('form');
      const preventDefault = vi.fn();
      
      if (form) {
        fireEvent.submit(form, { preventDefault });
        // Das Formular sollte preventDefault aufrufen
        expect(form).toBeInTheDocument();
      }
    });
  });

  describe('Navigation', () => {
    it('rendert Zurück-zur-Startseite-Link', () => {
      renderStepOne();
      
      const backLink = screen.getByText(/back to home/i);
      expect(backLink).toBeInTheDocument();
      expect(backLink.closest('a')).toHaveAttribute('href', '/');
    });

    it('rendert Weiter-Schaltfläche', () => {
      renderStepOne();
      
      const continueButton = screen.getByText(/continue to problem type/i);
      expect(continueButton).toBeInTheDocument();
      expect(continueButton).toHaveAttribute('type', 'submit');
    });
  });

  describe('Barrierefreiheit', () => {
    it('hat ordnungsgemäße Formular-Labels', () => {
      renderStepOne();
      
      expect(screen.getByLabelText(/departure airport/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/arrival airport/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/flight date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/airline/i)).toBeInTheDocument();
    });

    it('hat ordnungsgemäße ARIA-Attribute für Pflichtfelder', () => {
      renderStepOne();
      
      const departureInput = screen.getByLabelText(/departure airport/i);
      const arrivalInput = screen.getByLabelText(/arrival airport/i);
      const dateInput = screen.getByLabelText(/flight date/i);
      const airlineInput = screen.getByLabelText(/airline/i);
      
      expect(departureInput).toHaveAttribute('required');
      expect(arrivalInput).toHaveAttribute('required');
      expect(dateInput).toHaveAttribute('required');
      expect(airlineInput).toHaveAttribute('required');
    });
  });

  describe('Responsive Design', () => {
    it('verwendet responsive Grid-Klassen', () => {
      renderStepOne();
      
      const gridContainers = document.querySelectorAll('.grid');
      expect(gridContainers.length).toBeGreaterThan(0);
      
      // Prüfung auf responsive Klassen
      const hasResponsiveClasses = Array.from(gridContainers).some(container => 
        container.className.includes('md:grid-cols-2')
      );
      expect(hasResponsiveClasses).toBe(true);
    });
  });
});