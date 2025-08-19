/**
 * Vereinfachte E2E Tests für die komplette Benutzerreise
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WizardProvider } from '@/contexts/WizardContext';
import ClaimPage from '@/app/claim/page';

// Mock der Services
vi.mock('@/services/database', () => ({
  DatabaseService: {
    initialize: vi.fn().mockResolvedValue(true),
    searchAirports: vi.fn().mockResolvedValue([
      { iataCode: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany', coordinates: { latitude: 50.0379, longitude: 8.5622 } }
    ]),
    searchAirlines: vi.fn().mockResolvedValue([
      { iataCode: 'LH', name: 'Lufthansa', country: 'Germany' }
    ])
  }
}));

vi.mock('@/services/distanceCalculator', () => ({
  DistanceCalculator: {
    calculateHaversineDistance: vi.fn().mockReturnValue(6200)
  }
}));

vi.mock('@/services/compensationRulesEngine', () => ({
  CompensationRulesEngine: {
    determineApplicableLaw: vi.fn().mockReturnValue('EU261'),
    calculateCompensation: vi.fn().mockReturnValue({
      eligible: true,
      compensationAmount: 600,
      currency: 'EUR',
      reasoning: 'Flug über 1500km mit mehr als 3 Stunden Verspätung',
      distanceBand: 'long'
    })
  }
}));

describe('E2E: Vereinfachte Benutzerreise', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn(),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn()
      }
    });
  });

  it('sollte grundlegende Wizard-Navigation funktionieren', async () => {
    render(
      <WizardProvider>
        <ClaimPage />
      </WizardProvider>
    );

    // Schritt 1: Grundlegende Elemente prüfen
    expect(screen.getByText(/Schritt 1 von 6/i)).toBeInTheDocument();
    
    // Abflughafen eingeben
    const departureInput = screen.getByLabelText(/abflughafen/i);
    await user.type(departureInput, 'FRA');
    
    // Warten auf Autocomplete
    await waitFor(() => {
      expect(screen.getByText('Frankfurt Airport')).toBeInTheDocument();
    }, { timeout: 5000 });
    
    await user.click(screen.getByText('Frankfurt Airport'));
    expect(departureInput).toHaveValue('FRA');
  });

  it('sollte Formvalidierung funktionieren', async () => {
    render(
      <WizardProvider>
        <ClaimPage />
      </WizardProvider>
    );

    // Versuchen ohne Eingaben weiterzugehen - Submit Button verwenden
    const submitButton = screen.getByRole('button', { name: /continue to problem type/i });
    await user.click(submitButton);
    
    // Fehlermeldungen sollten angezeigt werden
    await waitFor(() => {
      expect(screen.getByText(/departure airport.*required/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('sollte grundlegende UI-Elemente anzeigen', async () => {
    render(
      <WizardProvider>
        <ClaimPage />
      </WizardProvider>
    );

    // Grundlegende UI-Elemente prüfen
    expect(screen.getByText('Flight Compensation Claim Wizard')).toBeInTheDocument();
    expect(screen.getByText('Flight Details')).toBeInTheDocument();
    expect(screen.getByLabelText(/departure airport/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/arrival airport/i)).toBeInTheDocument();
  });
});