/**
 * E2E Test für die komplette Benutzerreise von der Landingpage bis zum PDF-Download
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WizardProvider } from '@/contexts/WizardContext';
import LandingPage from '@/app/page';
import ClaimPage from '@/app/claim/page';

// Mock der Services
vi.mock('@/services/database', () => ({
  DatabaseService: {
    initialize: vi.fn().mockResolvedValue(true),
    searchAirports: vi.fn().mockResolvedValue([
      { iataCode: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany', coordinates: { latitude: 50.0379, longitude: 8.5622 } },
      { iataCode: 'JFK', name: 'John F. Kennedy International Airport', city: 'New York', country: 'United States', coordinates: { latitude: 40.6413, longitude: -73.7781 } }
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

vi.mock('@/services/pdfGenerator', () => ({
  PDFGenerator: {
    generateClaimPDF: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3, 4]))
  }
}));

// Mock für Stripe
vi.mock('@stripe/stripe-js', () => ({
  loadStripe: vi.fn().mockResolvedValue({
    elements: vi.fn().mockReturnValue({
      create: vi.fn().mockReturnValue({
        mount: vi.fn(),
        on: vi.fn()
      })
    }),
    confirmPayment: vi.fn().mockResolvedValue({
      paymentIntent: { status: 'succeeded' }
    })
  })
}));

describe('E2E: Komplette Benutzerreise', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock für localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn(),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn()
      }
    });
  });

  it('sollte die komplette Reise von Landingpage bis PDF-Download durchführen', async () => {
    // 1. Landingpage rendern
    render(<LandingPage />);
    
    expect(screen.getByText(/WingClaim/i)).toBeInTheDocument();
    expect(screen.getByText(/Entschädigung prüfen/i)).toBeInTheDocument();
    
    // 2. Zum Wizard navigieren
    const startButton = screen.getByRole('button', { name: /jetzt prüfen/i });
    await user.click(startButton);

    // 3. Wizard rendern
    render(
      <WizardProvider>
        <ClaimPage />
      </WizardProvider>
    );

    // 4. Schritt 1: Flugdetails eingeben
    expect(screen.getByText(/Schritt 1 von 6/i)).toBeInTheDocument();
    
    // Abflughafen eingeben
    const departureInput = screen.getByLabelText(/abflughafen/i);
    await user.type(departureInput, 'FRA');
    await waitFor(() => {
      expect(screen.getByText('Frankfurt Airport')).toBeInTheDocument();
    });
    await user.click(screen.getByText('Frankfurt Airport'));

    // Ankunftshafen eingeben
    const arrivalInput = screen.getByLabelText(/ankunftshafen/i);
    await user.type(arrivalInput, 'JFK');
    await waitFor(() => {
      expect(screen.getByText('John F. Kennedy International Airport')).toBeInTheDocument();
    });
    await user.click(screen.getByText('John F. Kennedy International Airport'));

    // Flugdatum eingeben
    const dateInput = screen.getByLabelText(/flugdatum/i);
    await user.type(dateInput, '2024-01-15');

    // Fluggesellschaft eingeben
    const airlineInput = screen.getByLabelText(/fluggesellschaft/i);
    await user.type(airlineInput, 'LH');
    await waitFor(() => {
      expect(screen.getByText('Lufthansa')).toBeInTheDocument();
    });
    await user.click(screen.getByText('Lufthansa'));

    // Weiter zu Schritt 2
    const nextButton = screen.getByRole('button', { name: /weiter/i });
    await user.click(nextButton);

    // 5. Schritt 2: Problemtyp auswählen
    await waitFor(() => {
      expect(screen.getByText(/Schritt 2 von 6/i)).toBeInTheDocument();
    });
    
    const delayOption = screen.getByLabelText(/verspätung/i);
    await user.click(delayOption);
    
    const nextButton2 = screen.getByRole('button', { name: /weiter/i });
    await user.click(nextButton2);

    // 6. Schritt 3: Zusätzliche Details
    await waitFor(() => {
      expect(screen.getByText(/Schritt 3 von 6/i)).toBeInTheDocument();
    });
    
    const delayDurationInput = screen.getByLabelText(/verspätungsdauer/i);
    await user.type(delayDurationInput, '4');
    
    const foodProvidedNo = screen.getByLabelText(/nein.*verpflegung/i);
    await user.click(foodProvidedNo);
    
    const nextButton3 = screen.getByRole('button', { name: /weiter/i });
    await user.click(nextButton3);

    // 7. Schritt 4: Entfernungsberechnung (automatisch)
    await waitFor(() => {
      expect(screen.getByText(/Schritt 4 von 6/i)).toBeInTheDocument();
      expect(screen.getByText(/6200.*km/i)).toBeInTheDocument();
    });
    
    const nextButton4 = screen.getByRole('button', { name: /weiter/i });
    await user.click(nextButton4);

    // 8. Schritt 5: Regelanwendung (automatisch)
    await waitFor(() => {
      expect(screen.getByText(/Schritt 5 von 6/i)).toBeInTheDocument();
      expect(screen.getByText(/EU261/i)).toBeInTheDocument();
    });
    
    const nextButton5 = screen.getByRole('button', { name: /weiter/i });
    await user.click(nextButton5);

    // 9. Schritt 6: Ergebnisse anzeigen
    await waitFor(() => {
      expect(screen.getByText(/Schritt 6 von 6/i)).toBeInTheDocument();
      expect(screen.getByText(/600.*EUR/i)).toBeInTheDocument();
      expect(screen.getByText(/berechtigt/i)).toBeInTheDocument();
    });

    // 10. PDF kaufen
    const buyPdfButton = screen.getByRole('button', { name: /pdf.*kaufen/i });
    await user.click(buyPdfButton);

    // 11. Zahlungsmodal sollte erscheinen
    await waitFor(() => {
      expect(screen.getByText(/zahlung/i)).toBeInTheDocument();
      expect(screen.getByText(/3,99.*EUR/i)).toBeInTheDocument();
    });

    // 12. Zahlung simulieren
    const payButton = screen.getByRole('button', { name: /bezahlen/i });
    await user.click(payButton);

    // 13. Erfolgsmeldung und PDF-Download
    await waitFor(() => {
      expect(screen.getByText(/erfolgreich/i)).toBeInTheDocument();
    });
  });

  it('sollte Offline-Funktionalität während der Reise unterstützen', async () => {
    // Service Worker Mock
    Object.defineProperty(navigator, 'serviceWorker', {
      value: {
        register: vi.fn().mockResolvedValue({}),
        ready: Promise.resolve({
          active: { postMessage: vi.fn() }
        })
      }
    });

    // Online/Offline Status Mock
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: false
    });

    render(
      <WizardProvider>
        <ClaimPage />
      </WizardProvider>
    );

    // Offline-Benachrichtigung sollte angezeigt werden
    expect(screen.getByText(/offline/i)).toBeInTheDocument();
    
    // Wizard sollte trotzdem funktionieren (außer Zahlung)
    const departureInput = screen.getByLabelText(/abflughafen/i);
    await user.type(departureInput, 'FRA');
    
    // Lokale Daten sollten verfügbar sein
    await waitFor(() => {
      expect(screen.getByText('Frankfurt Airport')).toBeInTheDocument();
    });
  });

  it('sollte Fehlerbehandlung während der Reise testen', async () => {
    // Mock für Fehler in der Entfernungsberechnung
    vi.mocked(require('@/services/distanceCalculator').DistanceCalculator.calculateHaversineDistance)
      .mockImplementation(() => {
        throw new Error('Entfernungsberechnung fehlgeschlagen');
      });

    render(
      <WizardProvider>
        <ClaimPage />
      </WizardProvider>
    );

    // Bis Schritt 4 navigieren
    // ... (Schritte 1-3 wie oben)

    // Fehler sollte abgefangen und angezeigt werden
    await waitFor(() => {
      expect(screen.getByText(/fehler.*entfernung/i)).toBeInTheDocument();
    });

    // Retry-Button sollte verfügbar sein
    const retryButton = screen.getByRole('button', { name: /erneut versuchen/i });
    expect(retryButton).toBeInTheDocument();
  });
});