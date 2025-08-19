/**
 * Unit Tests für SevDesk Integration Utilities
 * Testet die Hilfsfunktionen für die SevDesk Integration
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  createInvoiceDataFromFlight,
  generateClaimReference,
  validateFlightDataForInvoice,
  formatCompensationAmount,
  createCompensationSummary,
  calculateServiceFee,
  createInvoiceDataWithCustomFee
} from '../utils/sevdeskIntegration';
import { FlightData } from '../types/flight';

describe('SevDesk Integration Utilities', () => {
  const mockFlightData: FlightData = {
    flightNumber: 'LH123',
    airline: 'Lufthansa',
    departureAirport: 'FRA',
    arrivalAirport: 'JFK',
    departureDate: '2024-01-15',
    arrivalDate: '2024-01-15',
    departureTime: '10:00',
    arrivalTime: '14:00',
    passengers: [
      {
        title: 'Mr',
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1980-01-01',
        email: 'john.doe@example.com',
        phone: '+49123456789',
        address: {
          street: 'Musterstraße 123',
          city: 'Berlin',
          postalCode: '10115',
          country: 'Germany'
        }
      }
    ],
    bookingReference: 'ABC123',
    ticketNumbers: ['1234567890123'],
    delayMinutes: 180,
    cancellationReason: '',
    compensationAmount: 600,
    currency: 'EUR',
    flightDistance: 6000,
    regulation: 'EU261'
  };

  describe('createInvoiceDataFromFlight', () => {
    it('sollte Flugdaten korrekt in Rechnungsdaten konvertieren', () => {
      const claimReference = 'WC-2024-001';
      const result = createInvoiceDataFromFlight(mockFlightData, claimReference);

      expect(result.customerData.firstName).toBe('John');
      expect(result.customerData.lastName).toBe('Doe');
      expect(result.customerData.email).toBe('john.doe@example.com');
      expect(result.customerData.phone).toBe('+49123456789');
      expect(result.customerData.address.street).toBe('Musterstraße 123');
      expect(result.customerData.address.zip).toBe('10115');
      expect(result.customerData.address.city).toBe('Berlin');
      expect(result.customerData.address.country).toBe('Germany');

      expect(result.flightData).toEqual(mockFlightData);
      expect(result.compensationAmount).toBe(600);
      expect(result.serviceFee).toBe(150); // 25% of 600
      expect(result.totalAmount).toBe(750);
      expect(result.claimReference).toBe(claimReference);
    });

    it('sollte benutzerdefinierten Servicegebühr-Prozentsatz verwenden', () => {
      const claimReference = 'WC-2024-002';
      const result = createInvoiceDataFromFlight(mockFlightData, claimReference, 0.30); // 30%

      expect(result.serviceFee).toBe(180); // 30% of 600
      expect(result.totalAmount).toBe(780);
    });

    it('sollte mit null Entschädigungsbetrag umgehen', () => {
      const flightDataWithoutCompensation = {
        ...mockFlightData,
        compensationAmount: 0
      };

      const result = createInvoiceDataFromFlight(flightDataWithoutCompensation, 'WC-2024-003');

      expect(result.compensationAmount).toBe(0);
      expect(result.serviceFee).toBe(0);
      expect(result.totalAmount).toBe(0);
    });
  });

  describe('generateClaimReference', () => {
    it('sollte eindeutige Claim-Referenz generieren', async () => {
      const ref1 = generateClaimReference();
      // Wait a small amount to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 1));
      const ref2 = generateClaimReference();

      expect(ref1).toMatch(/^WC-\d{8}-\d{6}$/);
      expect(ref2).toMatch(/^WC-\d{8}-\d{6}$/);
      expect(ref1).not.toBe(ref2); // Should be different due to timestamp
    });

    it('sollte aktuelles Datum in Referenz enthalten', () => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const expectedPrefix = `WC-${year}${month}${day}`;

      const reference = generateClaimReference();

      expect(reference).toContain(expectedPrefix);
    });
  });

  describe('validateFlightDataForInvoice', () => {
    it('sollte vollständige Flugdaten als gültig validieren', () => {
      const result = validateFlightDataForInvoice(mockFlightData);

      expect(result.isValid).toBe(true);
      expect(result.missingFields).toHaveLength(0);
    });

    it('sollte fehlende Flugfelder erkennen', () => {
      const incompleteFlightData = {
        ...mockFlightData,
        flightNumber: '',
        airline: '',
        compensationAmount: 0
      };

      const result = validateFlightDataForInvoice(incompleteFlightData);

      expect(result.isValid).toBe(false);
      expect(result.missingFields).toContain('flightNumber');
      expect(result.missingFields).toContain('airline');
      expect(result.missingFields).toContain('compensationAmount');
    });

    it('sollte fehlende Passagierdaten erkennen', () => {
      const flightDataWithoutPassenger = {
        ...mockFlightData,
        passengers: []
      };

      const result = validateFlightDataForInvoice(flightDataWithoutPassenger);

      expect(result.isValid).toBe(false);
      expect(result.missingFields).toContain('passengers');
    });

    it('sollte unvollständige Passagieradresse erkennen', () => {
      const flightDataWithIncompleteAddress = {
        ...mockFlightData,
        passengers: [{
          ...mockFlightData.passengers[0],
          address: {
            street: '',
            city: 'Berlin',
            postalCode: '',
            country: 'Germany'
          }
        }]
      };

      const result = validateFlightDataForInvoice(flightDataWithIncompleteAddress);

      expect(result.isValid).toBe(false);
      expect(result.missingFields).toContain('passenger.address.street');
      expect(result.missingFields).toContain('passenger.address.postalCode');
    });
  });

  describe('formatCompensationAmount', () => {
    it('sollte Betrag korrekt in EUR formatieren', () => {
      const result = formatCompensationAmount(600);
      expect(result).toContain('600');
      expect(result).toContain('€');
    });

    it('sollte Betrag in anderer Währung formatieren', () => {
      const result = formatCompensationAmount(600, 'USD');
      expect(result).toContain('600');
      expect(result).toContain('$');
    });

    it('sollte Dezimalbeträge korrekt formatieren', () => {
      const result = formatCompensationAmount(599.99);
      expect(result).toContain('599');
      expect(result).toContain('€');
    });
  });

  describe('createCompensationSummary', () => {
    it('sollte Zusammenfassung für verspäteten Flug erstellen', () => {
      const result = createCompensationSummary(mockFlightData);
      expect(result).toBe('Verspätung: 180 Minuten - Entschädigung nach EU261');
    });

    it('sollte Zusammenfassung für annullierten Flug erstellen', () => {
      const cancelledFlightData = {
        ...mockFlightData,
        delayMinutes: 0,
        cancellationReason: 'Technischer Defekt'
      };

      const result = createCompensationSummary(cancelledFlightData);
      expect(result).toBe('Annullierung: Technischer Defekt - Entschädigung nach EU261');
    });

    it('sollte Standard-Zusammenfassung für unbekanntes Problem erstellen', () => {
      const unknownProblemFlightData = {
        ...mockFlightData,
        delayMinutes: 0,
        cancellationReason: '',
        regulation: undefined
      };

      const result = createCompensationSummary(unknownProblemFlightData);
      expect(result).toBe('Flugproblem - Entschädigung nach EU261');
    });
  });

  describe('calculateServiceFee', () => {
    it('sollte Standard-Servicegebühr berechnen (25%)', () => {
      const result = calculateServiceFee(600);
      expect(result).toBe(150); // 25% of 600
    });

    it('sollte benutzerdefinierte Servicegebühr berechnen', () => {
      const result = calculateServiceFee(600, { percentage: 0.30 });
      expect(result).toBe(180); // 30% of 600
    });

    it('sollte Mindestgebühr anwenden', () => {
      const result = calculateServiceFee(100, { percentage: 0.25, minimum: 50 });
      expect(result).toBe(50); // 25% of 100 = 25, but minimum is 50
    });

    it('sollte Höchstgebühr anwenden', () => {
      const result = calculateServiceFee(1000, { percentage: 0.25, maximum: 200 });
      expect(result).toBe(200); // 25% of 1000 = 250, but maximum is 200
    });

    it('sollte Mindest- und Höchstgebühr kombiniert anwenden', () => {
      const feeStructure = { percentage: 0.25, minimum: 50, maximum: 200 };
      
      // Test minimum
      expect(calculateServiceFee(100, feeStructure)).toBe(50);
      
      // Test normal calculation
      expect(calculateServiceFee(400, feeStructure)).toBe(100);
      
      // Test maximum
      expect(calculateServiceFee(1000, feeStructure)).toBe(200);
    });
  });

  describe('createInvoiceDataWithCustomFee', () => {
    it('sollte Rechnungsdaten mit benutzerdefinierter Gebührenstruktur erstellen', () => {
      const claimReference = 'WC-2024-004';
      const feeStructure = { percentage: 0.30, minimum: 100, maximum: 300 };

      const result = createInvoiceDataWithCustomFee(mockFlightData, claimReference, feeStructure);

      expect(result.compensationAmount).toBe(600);
      expect(result.serviceFee).toBe(180); // 30% of 600
      expect(result.totalAmount).toBe(780);
      expect(result.claimReference).toBe(claimReference);
      expect(result.description).toContain('Verspätung: 180 Minuten');
    });

    it('sollte Mindestgebühr in benutzerdefinierten Daten anwenden', () => {
      const lowCompensationFlightData = {
        ...mockFlightData,
        compensationAmount: 200
      };

      const feeStructure = { percentage: 0.25, minimum: 100 };
      const result = createInvoiceDataWithCustomFee(
        lowCompensationFlightData, 
        'WC-2024-005', 
        feeStructure
      );

      expect(result.compensationAmount).toBe(200);
      expect(result.serviceFee).toBe(100); // 25% of 200 = 50, but minimum is 100
      expect(result.totalAmount).toBe(300);
    });
  });

  describe('Edge Cases', () => {
    it('sollte mit undefined compensationAmount umgehen', () => {
      const flightDataWithUndefinedCompensation = {
        ...mockFlightData,
        compensationAmount: undefined as any
      };

      const result = createInvoiceDataFromFlight(flightDataWithUndefinedCompensation, 'WC-2024-006');

      expect(result.compensationAmount).toBe(0);
      expect(result.serviceFee).toBe(0);
      expect(result.totalAmount).toBe(0);
    });

    it('sollte mit leeren Passagierdaten umgehen', () => {
      const flightDataWithEmptyPassenger = {
        ...mockFlightData,
        passengers: [{
          title: '',
          firstName: '',
          lastName: '',
          dateOfBirth: '',
          email: '',
          phone: '',
          address: {
            street: '',
            city: '',
            postalCode: '',
            country: ''
          }
        }]
      };

      const validation = validateFlightDataForInvoice(flightDataWithEmptyPassenger);

      expect(validation.isValid).toBe(false);
      expect(validation.missingFields.length).toBeGreaterThan(0);
    });
  });
});