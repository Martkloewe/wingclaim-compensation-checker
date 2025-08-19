/**
 * Unit tests for CompensationRulesEngine
 * Tests all compensation scenarios across different laws and problem types
 */

import { describe, it, expect } from 'vitest';
import { CompensationRulesEngine } from '../services/compensationRulesEngine';
import {
  FlightData,
  CompensationLaw,
  ProblemType,
  DistanceBand,
  Currency,
  Airport,
  Airline,
  Route
} from '../types/flight';

// Test data setup
const mockAirports = {
  LHR: {
    iataCode: 'LHR',
    name: 'London Heathrow',
    city: 'London',
    country: 'GB',
    coordinates: { latitude: 51.4700, longitude: -0.4543 }
  } as Airport,
  CDG: {
    iataCode: 'CDG',
    name: 'Charles de Gaulle',
    city: 'Paris',
    country: 'FR',
    coordinates: { latitude: 49.0097, longitude: 2.5479 }
  } as Airport,
  JFK: {
    iataCode: 'JFK',
    name: 'John F Kennedy Intl',
    city: 'New York',
    country: 'US',
    coordinates: { latitude: 40.6413, longitude: -73.7781 }
  } as Airport,
  NRT: {
    iataCode: 'NRT',
    name: 'Narita International',
    city: 'Tokyo',
    country: 'JP',
    coordinates: { latitude: 35.7720, longitude: 140.3929 }
  } as Airport
};

const mockAirlines = {
  BA: { iataCode: 'BA', name: 'British Airways', country: 'GB' } as Airline,
  AF: { iataCode: 'AF', name: 'Air France', country: 'FR' } as Airline,
  AA: { iataCode: 'AA', name: 'American Airlines', country: 'US' } as Airline,
  JL: { iataCode: 'JL', name: 'Japan Airlines', country: 'JP' } as Airline
};

describe('CompensationRulesEngine', () => {
  describe('determineApplicableLaw', () => {
    it('should apply EU261 for flights departing from EU', () => {
      const route: Route = {
        departure: mockAirports.CDG,
        arrival: mockAirports.JFK,
        distance: 5837
      };
      
      const law = CompensationRulesEngine.determineApplicableLaw(mockAirlines.AA, route);
      expect(law).toBe(CompensationLaw.EU261);
    });

    it('should apply EU261 for flights arriving in EU with EU airline', () => {
      const route: Route = {
        departure: mockAirports.JFK,
        arrival: mockAirports.CDG,
        distance: 5837
      };
      
      const law = CompensationRulesEngine.determineApplicableLaw(mockAirlines.AF, route);
      expect(law).toBe(CompensationLaw.EU261);
    });

    it('should not apply EU261 for flights arriving in EU with non-EU airline', () => {
      const route: Route = {
        departure: mockAirports.JFK,
        arrival: mockAirports.CDG,
        distance: 5837
      };
      
      const law = CompensationRulesEngine.determineApplicableLaw(mockAirlines.AA, route);
      expect(law).toBe(CompensationLaw.US_DOT);
    });

    it('should apply UK261 for flights departing from UK', () => {
      const route: Route = {
        departure: mockAirports.LHR,
        arrival: mockAirports.JFK,
        distance: 5585
      };
      
      const law = CompensationRulesEngine.determineApplicableLaw(mockAirlines.AA, route);
      expect(law).toBe(CompensationLaw.UK261);
    });

    it('should apply US_DOT for US domestic flights', () => {
      const route: Route = {
        departure: mockAirports.JFK,
        arrival: mockAirports.JFK, // Simulating domestic
        distance: 500
      };
      
      const law = CompensationRulesEngine.determineApplicableLaw(mockAirlines.AA, route);
      expect(law).toBe(CompensationLaw.US_DOT);
    });

    it('should apply Montreal Convention for international flights with no EU/UK/US connection', () => {
      const route: Route = {
        departure: mockAirports.NRT,
        arrival: mockAirports.NRT, // Simulating Japan domestic with international airline
        distance: 1000
      };
      
      const law = CompensationRulesEngine.determineApplicableLaw(mockAirlines.JL, route);
      expect(law).toBe(CompensationLaw.MONTREAL);
    });
  });

  describe('EU261/UK261 Rules', () => {
    const createEU261FlightData = (
      problemType: ProblemType,
      distance: number,
      additionalDetails: any = {}
    ): FlightData => ({
      departureAirport: mockAirports.CDG,
      arrivalAirport: mockAirports.LHR,
      flightDate: new Date('2024-01-15'),
      airline: mockAirlines.AF,
      problemType,
      additionalDetails,
      distance,
      applicableLaw: CompensationLaw.EU261
    });

    describe('Delay compensation', () => {
      it('should compensate for short-haul delay >= 3 hours', () => {
        const flightData = createEU261FlightData(ProblemType.DELAY, 400, {
          delayDuration: 4
        });
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(true);
        expect(result.compensationAmount).toBe(250);
        expect(result.currency).toBe(Currency.EUR);
        expect(result.distanceBand).toBe(DistanceBand.SHORT);
        expect(result.reasoning).toContain('4 hours');
        expect(result.reasoning).toContain('3-hour threshold');
      });

      it('should not compensate for short-haul delay < 3 hours', () => {
        const flightData = createEU261FlightData(ProblemType.DELAY, 400, {
          delayDuration: 2
        });
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(false);
        expect(result.compensationAmount).toBeUndefined();
        expect(result.reasoning).toContain('below 3-hour threshold');
      });

      it('should compensate for medium-haul delay >= 3 hours', () => {
        const flightData = createEU261FlightData(ProblemType.DELAY, 2000, {
          delayDuration: 3.5
        });
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(true);
        expect(result.compensationAmount).toBe(400);
        expect(result.distanceBand).toBe(DistanceBand.MEDIUM);
      });

      it('should compensate for long-haul delay >= 4 hours', () => {
        const flightData = createEU261FlightData(ProblemType.DELAY, 6000, {
          delayDuration: 5
        });
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(true);
        expect(result.compensationAmount).toBe(600);
        expect(result.distanceBand).toBe(DistanceBand.LONG);
        expect(result.reasoning).toContain('4-hour threshold');
      });

      it('should not compensate for long-haul delay < 4 hours', () => {
        const flightData = createEU261FlightData(ProblemType.DELAY, 6000, {
          delayDuration: 3
        });
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(false);
      });
    });

    describe('Cancellation compensation', () => {
      it('should compensate for cancellation with < 14 days notice', () => {
        const flightData = createEU261FlightData(ProblemType.CANCELLATION, 2000, {
          advanceNotice: 7
        });
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(true);
        expect(result.compensationAmount).toBe(400);
        expect(result.reasoning).toContain('7 days notice');
        expect(result.reasoning).toContain('less than 14 days');
      });

      it('should not compensate for cancellation with >= 14 days notice', () => {
        const flightData = createEU261FlightData(ProblemType.CANCELLATION, 2000, {
          advanceNotice: 20
        });
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(false);
        expect(result.reasoning).toContain('20 days notice');
        expect(result.reasoning).toContain('14+ days notice exempts');
      });
    });

    describe('Denied boarding compensation', () => {
      it('should always compensate for denied boarding', () => {
        const flightData = createEU261FlightData(ProblemType.DENIED_BOARDING, 1200);
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(true);
        expect(result.compensationAmount).toBe(250);
        expect(result.reasoning).toContain('Denied boarding compensation');
      });
    });

    describe('Downgrade compensation', () => {
      it('should compensate 50% for class downgrade', () => {
        const flightData = createEU261FlightData(ProblemType.DOWNGRADE, 3000);
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(true);
        expect(result.compensationAmount).toBe(200); // 50% of 400 EUR
        expect(result.reasoning).toContain('50% of delay compensation');
      });
    });

    describe('Baggage under EU261', () => {
      it('should not cover baggage issues under EU261', () => {
        const flightData = createEU261FlightData(ProblemType.BAGGAGE, 1000);
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(false);
        expect(result.reasoning).toContain('not covered under EU261');
        expect(result.reasoning).toContain('Montreal Convention applies');
      });
    });
  });

  describe('Montreal Convention Rules', () => {
    const createMontrealFlightData = (
      problemType: ProblemType,
      additionalDetails: any = {}
    ): FlightData => ({
      departureAirport: mockAirports.NRT,
      arrivalAirport: mockAirports.JFK,
      flightDate: new Date('2024-01-15'),
      airline: mockAirlines.JL,
      problemType,
      additionalDetails,
      distance: 6760,
      applicableLaw: CompensationLaw.MONTREAL
    });

    it('should handle baggage claims with SDR limits', () => {
      const flightData = createMontrealFlightData(ProblemType.BAGGAGE, {
        baggageDelayDays: 3
      });
      
      const result = CompensationRulesEngine.calculateCompensation(flightData);
      
      expect(result.eligible).toBe(true);
      expect(result.compensationAmount).toBe(1739); // 1288 SDR * 1.35 USD rate
      expect(result.currency).toBe(Currency.USD);
      expect(result.reasoning).toContain('1288 SDR');
      expect(result.reasoning).toContain('Montreal Convention');
    });

    it('should require proof of damages for delays', () => {
      const flightData = createMontrealFlightData(ProblemType.DELAY, {
        delayDuration: 8
      });
      
      const result = CompensationRulesEngine.calculateCompensation(flightData);
      
      expect(result.eligible).toBe(false);
      expect(result.reasoning).toContain('require proof of damages');
      expect(result.reasoning).toContain('actual losses');
    });

    it('should require proof of damages for cancellations', () => {
      const flightData = createMontrealFlightData(ProblemType.CANCELLATION);
      
      const result = CompensationRulesEngine.calculateCompensation(flightData);
      
      expect(result.eligible).toBe(false);
      expect(result.reasoning).toContain('require proof of damages');
    });
  });

  describe('US DOT Rules', () => {
    const createUSDOTFlightData = (
      problemType: ProblemType,
      additionalDetails: any = {}
    ): FlightData => ({
      departureAirport: mockAirports.JFK,
      arrivalAirport: mockAirports.JFK, // Domestic flight
      flightDate: new Date('2024-01-15'),
      airline: mockAirlines.AA,
      problemType,
      additionalDetails,
      distance: 500,
      applicableLaw: CompensationLaw.US_DOT
    });

    describe('Denied boarding compensation', () => {
      it('should compensate $800 for 2+ hour delay', () => {
        const flightData = createUSDOTFlightData(ProblemType.DENIED_BOARDING, {
          delayDuration: 3
        });
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(true);
        expect(result.compensationAmount).toBe(800);
        expect(result.currency).toBe(Currency.USD);
        expect(result.reasoning).toContain('3+ hour delay');
        expect(result.reasoning).toContain('$800');
      });

      it('should compensate $400 for 1-2 hour delay', () => {
        const flightData = createUSDOTFlightData(ProblemType.DENIED_BOARDING, {
          delayDuration: 1.5
        });
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(true);
        expect(result.compensationAmount).toBe(400);
        expect(result.reasoning).toContain('1-2 hour delay');
        expect(result.reasoning).toContain('$400');
      });

      it('should not compensate for < 1 hour delay', () => {
        const flightData = createUSDOTFlightData(ProblemType.DENIED_BOARDING, {
          delayDuration: 0.5
        });
        
        const result = CompensationRulesEngine.calculateCompensation(flightData);
        
        expect(result.eligible).toBe(true);
        expect(result.compensationAmount).toBe(0);
        expect(result.reasoning).toContain('less than 1 hour delay');
        expect(result.reasoning).toContain('no compensation required');
      });
    });

    it('should handle cancellations with refund rights', () => {
      const flightData = createUSDOTFlightData(ProblemType.CANCELLATION);
      
      const result = CompensationRulesEngine.calculateCompensation(flightData);
      
      expect(result.eligible).toBe(true);
      expect(result.compensationAmount).toBeUndefined();
      expect(result.reasoning).toContain('entitled to full refund');
    });

    it('should handle baggage claims with $3,800 limit', () => {
      const flightData = createUSDOTFlightData(ProblemType.BAGGAGE);
      
      const result = CompensationRulesEngine.calculateCompensation(flightData);
      
      expect(result.eligible).toBe(true);
      expect(result.compensationAmount).toBe(3800);
      expect(result.reasoning).toContain('maximum liability $3,800');
    });

    it('should handle significant delays with refund rights', () => {
      const flightData = createUSDOTFlightData(ProblemType.DELAY, {
        delayDuration: 4
      });
      
      const result = CompensationRulesEngine.calculateCompensation(flightData);
      
      expect(result.eligible).toBe(false);
      expect(result.reasoning).toContain('entitled to refund');
      expect(result.reasoning).toContain('no fixed compensation amount');
    });
  });

  describe('calculateFullCompensation', () => {
    it('should determine law and calculate compensation in one call', () => {
      const flightData: FlightData = {
        departureAirport: mockAirports.CDG,
        arrivalAirport: mockAirports.LHR,
        flightDate: new Date('2024-01-15'),
        airline: mockAirlines.AF,
        problemType: ProblemType.DELAY,
        additionalDetails: { delayDuration: 4 },
        distance: 344 // Paris to London
      };
      
      const result = CompensationRulesEngine.calculateFullCompensation(flightData);
      
      expect(result.applicableLaw).toBe(CompensationLaw.EU261);
      expect(result.eligible).toBe(true);
      expect(result.compensationAmount).toBe(250);
      expect(result.distanceBand).toBe(DistanceBand.SHORT);
    });

    it('should throw error if distance is not provided', () => {
      const flightData: FlightData = {
        departureAirport: mockAirports.CDG,
        arrivalAirport: mockAirports.LHR,
        flightDate: new Date('2024-01-15'),
        airline: mockAirlines.AF,
        problemType: ProblemType.DELAY,
        additionalDetails: { delayDuration: 4 }
        // distance missing
      };
      
      expect(() => {
        CompensationRulesEngine.calculateFullCompensation(flightData);
      }).toThrow('Flight distance must be calculated');
    });
  });

  describe('Error handling', () => {
    it('should throw error for unsupported compensation law', () => {
      const flightData: FlightData = {
        departureAirport: mockAirports.CDG,
        arrivalAirport: mockAirports.LHR,
        flightDate: new Date('2024-01-15'),
        airline: mockAirlines.AF,
        problemType: ProblemType.DELAY,
        additionalDetails: { delayDuration: 4 },
        distance: 344,
        applicableLaw: 'INVALID_LAW' as CompensationLaw
      };
      
      expect(() => {
        CompensationRulesEngine.calculateCompensation(flightData);
      }).toThrow('Unsupported compensation law: INVALID_LAW');
    });

    it('should throw error if distance and law are not determined', () => {
      const flightData: FlightData = {
        departureAirport: mockAirports.CDG,
        arrivalAirport: mockAirports.LHR,
        flightDate: new Date('2024-01-15'),
        airline: mockAirlines.AF,
        problemType: ProblemType.DELAY,
        additionalDetails: { delayDuration: 4 }
        // distance and applicableLaw missing
      };
      
      expect(() => {
        CompensationRulesEngine.calculateCompensation(flightData);
      }).toThrow('Distance and applicable law must be determined');
    });
  });
});