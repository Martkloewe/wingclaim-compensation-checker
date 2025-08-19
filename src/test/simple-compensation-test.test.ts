/**
 * Einfache Tests für Entschädigungsszenarien
 */
import { describe, it, expect } from 'vitest';
import { DistanceCalculator } from '@/services/distanceCalculator';
import { CompensationRulesEngine } from '@/services/compensationRulesEngine';

describe('Entschädigungsszenarien Tests', () => {
  it('sollte EU261 Entschädigung korrekt berechnen', () => {
    // Frankfurt -> JFK Flug mit 5h Verspätung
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
      { iataCode: 'LH', name: 'Lufthansa', country: 'DE' }, // ISO-Code verwenden
      {
        departure: { country: 'DE' },
        arrival: { country: 'US' }
      } as any
    );

    expect(law).toBe('EU261');
  });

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