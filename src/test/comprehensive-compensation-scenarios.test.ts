/**
 * Umfassende Tests für alle Entschädigungsszenarien
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { DistanceCalculator } from '@/services/distanceCalculator';
import { CompensationRulesEngine } from '@/services/compensationRulesEngine';

describe('Umfassende Entschädigungsszenarien', () => {
  beforeEach(() => {
    // Setup für jeden Test
  });

  describe('EU261 Szenarien', () => {
    it('sollte EU261 Testfälle korrekt verarbeiten', () => {
      // Test mit Frankfurt -> JFK Flug
      const testCase = {
        departureAirport: {
          iataCode: 'FRA',
          name: 'Frankfurt Airport',
          city: 'Frankfurt',
          country: 'Germany',
          coordinates: { latitude: 50.0379, longitude: 8.5622 }
        },
        arrivalAirport: {
          iataCode: 'JFK',
          name: 'John F. Kennedy International Airport',
          city: 'New York',
          country: 'United States',
          coordinates: { latitude: 40.6413, longitude: -73.7781 }
        },
        airline: {
          iataCode: 'LH',
          name: 'Lufthansa',
          country: 'Germany'
        },
        flightDate: '2024-01-15',
        problemType: 'delay',
        additionalDetails: {
          delayDuration: 5,
          foodHotelProvided: false
        },
        expectedLaw: 'EU261',
        expectedEligible: true,
        expectedCompensation: 600,
        expectedCurrency: 'EUR',
        expectedDistanceBand: 'long',
        expectedDistance: 6200
      };

      const calculatedDistance = DistanceCalculator.calculateHaversineDistance(
        testCase.departureAirport.coordinates,
        testCase.arrivalAirport.coordinates
      );

      expect(calculatedDistance).toBeCloseTo(testCase.expectedDistance, -1);

      const applicableLaw = CompensationRulesEngine.determineApplicableLaw(
        testCase.airline,
        {
          departure: testCase.departureAirport,
          arrival: testCase.arrivalAirport
        }
      );

      expect(applicableLaw).toBe(testCase.expectedLaw);

      const flightData = {
        departureAirport: testCase.departureAirport,
        arrivalAirport: testCase.arrivalAirport,
        airline: testCase.airline,
        flightDate: new Date(testCase.flightDate),
        problemType: testCase.problemType as any,
        additionalDetails: testCase.additionalDetails,
        distance: calculatedDistance,
        applicableLaw: applicableLaw as any
      };

      const result = CompensationRulesEngine.calculateCompensation(flightData);

      expect(result.eligible).toBe(testCase.expectedEligible);
      if (testCase.expectedEligible && testCase.expectedCompensation) {
        expect(result.compensationAmount).toBe(testCase.expectedCompensation);
      }
      expect(result.currency).toBe(testCase.expectedCurrency);
    });

    it('sollte Entfernungsbänder korrekt kategorisieren', () => {
      const testFlightData = {
        departureAirport: {
          iataCode: 'FRA',
          name: 'Frankfurt Airport',
          city: 'Frankfurt',
          country: 'Germany',
          coordinates: { latitude: 50.0379, longitude: 8.5622 }
        },
        arrivalAirport: {
          iataCode: 'BCN',
          name: 'Barcelona Airport',
          city: 'Barcelona',
          country: 'Spain',
          coordinates: { latitude: 41.2971, longitude: 2.0833 }
        },
        airline: {
          iataCode: 'LH',
          name: 'Lufthansa',
          country: 'Germany'
        },
        flightDate: new Date('2024-01-15'),
        problemType: 'delay' as const,
        additionalDetails: { delayDuration: 4 },
        distance: 2000, // Medium distance
        applicableLaw: 'EU261' as const
      };

      const result = CompensationRulesEngine.calculateCompensation(testFlightData);
      expect(result.distanceBand).toBe('medium');
    });
  });

  describe('Grundlegende Funktionalität', () => {
    it('sollte Entfernungsberechnung korrekt durchführen', () => {
      const distance = DistanceCalculator.calculateHaversineDistance(
        { latitude: 50.0379, longitude: 8.5622 }, // Frankfurt
        { latitude: 40.6413, longitude: -73.7781 } // JFK
      );

      expect(distance).toBeGreaterThan(6000);
      expect(distance).toBeLessThan(6500);
    });

    it('sollte Gesetzesbestimmung korrekt durchführen', () => {
      const law = CompensationRulesEngine.determineApplicableLaw(
        { iataCode: 'LH', name: 'Lufthansa', country: 'Germany' },
        {
          departure: { country: 'Germany' },
          arrival: { country: 'United States' }
        } as any
      );

      expect(law).toBe('EU261');
    });

    it('sollte Entschädigungsberechnung korrekt durchführen', () => {
      const flightData = {
        departureAirport: {
          iataCode: 'FRA',
          name: 'Frankfurt Airport',
          city: 'Frankfurt',
          country: 'Germany',
          coordinates: { latitude: 50.0379, longitude: 8.5622 }
        },
        arrivalAirport: {
          iataCode: 'JFK',
          name: 'John F. Kennedy International Airport',
          city: 'New York',
          country: 'United States',
          coordinates: { latitude: 40.6413, longitude: -73.7781 }
        },
        airline: {
          iataCode: 'LH',
          name: 'Lufthansa',
          country: 'Germany'
        },
        flightDate: new Date('2024-01-15'),
        problemType: 'delay' as const,
        additionalDetails: { delayDuration: 5 },
        distance: 6200,
        applicableLaw: 'EU261' as const
      };

      const result = CompensationRulesEngine.calculateCompensation(flightData);

      expect(result.eligible).toBe(true);
      expect(result.compensationAmount).toBe(600);
      expect(result.currency).toBe('EUR');
      expect(result.distanceBand).toBe('long');
    });
  });

  describe('Negative Testfälle', () => {
    it('sollte kurze Verspätungen als nicht berechtigt erkennen', () => {
      const flightData = {
        departureAirport: {
          iataCode: 'FRA',
          name: 'Frankfurt Airport',
          city: 'Frankfurt',
          country: 'Germany',
          coordinates: { latitude: 50.0379, longitude: 8.5622 }
        },
        arrivalAirport: {
          iataCode: 'MUC',
          name: 'Munich Airport',
          city: 'Munich',
          country: 'Germany',
          coordinates: { latitude: 48.3538, longitude: 11.7861 }
        },
        airline: {
          iataCode: 'LH',
          name: 'Lufthansa',
          country: 'Germany'
        },
        flightDate: new Date('2024-01-15'),
        problemType: 'delay' as const,
        additionalDetails: { delayDuration: 2 }, // Unter 3h Schwellenwert
        distance: 300,
        applicableLaw: 'EU261' as const
      };

      const result = CompensationRulesEngine.calculateCompensation(flightData);

      expect(result.eligible).toBe(false);
      expect(result.compensationAmount).toBeUndefined();
    });
  });
});