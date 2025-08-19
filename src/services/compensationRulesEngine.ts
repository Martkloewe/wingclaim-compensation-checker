/**
 * Compensation Rules Engine
 * Determines applicable law and calculates compensation based on international aviation regulations
 */

import {
  FlightData,
  EligibilityResult,
  CompensationLaw,
  ProblemType,
  DistanceBand,
  Currency,
  Route,
  Airline
} from '../types/flight';

// EU261/UK261 compensation amounts in EUR
const EU261_COMPENSATION = {
  [DistanceBand.SHORT]: 250,   // ≤1500km
  [DistanceBand.MEDIUM]: 400,  // 1500-3500km  
  [DistanceBand.LONG]: 600     // >3500km
} as const;

// Montreal Convention SDR (Special Drawing Rights) limits
const MONTREAL_SDR_RATES = {
  BAGGAGE_LIMIT_SDR: 1288,     // SDR limit for baggage
  SDR_TO_USD_RATE: 1.35,      // Approximate conversion rate
  SDR_TO_EUR_RATE: 1.25       // Approximate conversion rate
} as const;

// US DOT compensation limits in USD
const US_DOT_COMPENSATION = {
  DENIED_BOARDING_VOLUNTARY: 0,
  DENIED_BOARDING_INVOLUNTARY_1_2_HOURS: 400,
  DENIED_BOARDING_INVOLUNTARY_2_PLUS_HOURS: 800,
  TARMAC_DELAY_DOMESTIC_3_HOURS: 0,  // Right to deplane
  TARMAC_DELAY_INTERNATIONAL_4_HOURS: 0  // Right to deplane
} as const;

export class CompensationRulesEngine {
  /**
   * Determines which compensation law applies based on airline and route
   */
  static determineApplicableLaw(airline: Airline, route: Route): CompensationLaw {
    const { departure, arrival } = route;
    
    // EU261 applies to:
    // 1. Flights departing from EU/EEA/UK operated by any airline
    // 2. Flights arriving in EU/EEA operated by EU/EEA airline
    const euCountries = [
      'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 
      'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
      'IS', 'LI', 'NO', 'CH'  // EEA countries
    ];
    
    const isEuDeparture = euCountries.includes(departure.country);
    const isEuArrival = euCountries.includes(arrival.country);
    const isEuAirline = euCountries.includes(airline.country);
    
    // UK261 applies to flights departing from UK or arriving in UK with UK airline
    const isUkDeparture = departure.country === 'GB';
    const isUkArrival = arrival.country === 'GB';
    const isUkAirline = airline.country === 'GB';
    
    // US DOT applies to flights within US or involving US airlines
    const isUsDeparture = departure.country === 'US';
    const isUsArrival = arrival.country === 'US';
    const isUsAirline = airline.country === 'US';
    
    // Priority order: EU261 > UK261 > US_DOT > Montreal Convention
    if (isEuDeparture || (isEuArrival && isEuAirline)) {
      return CompensationLaw.EU261;
    }
    
    if (isUkDeparture || (isUkArrival && isUkAirline)) {
      return CompensationLaw.UK261;
    }
    
    if (isUsDeparture || isUsArrival || isUsAirline) {
      return CompensationLaw.US_DOT;
    }
    
    // Default to Montreal Convention for international flights
    return CompensationLaw.MONTREAL;
  }

  /**
   * Calculates compensation based on flight data and applicable law
   */
  static calculateCompensation(flightData: FlightData): EligibilityResult {
    if (!flightData.distance || !flightData.applicableLaw) {
      throw new Error('Distance and applicable law must be determined before calculating compensation');
    }

    const law = flightData.applicableLaw;
    
    switch (law) {
      case CompensationLaw.EU261:
      case CompensationLaw.UK261:
        return this.applyEU261Rules(flightData);
      
      case CompensationLaw.MONTREAL:
        return this.applyMontrealRules(flightData);
      
      case CompensationLaw.US_DOT:
        return this.applyUSDOTRules(flightData);
      
      default:
        throw new Error(`Unsupported compensation law: ${law}`);
    }
  }

  /**
   * Apply EU261/UK261 compensation rules
   */
  private static applyEU261Rules(flightData: FlightData): EligibilityResult {
    const { problemType, additionalDetails, distance } = flightData;
    const distanceBand = this.getDistanceBand(distance!);
    const law = flightData.applicableLaw!;
    
    let eligible = false;
    let compensationAmount = 0;
    let reasoning = '';

    switch (problemType) {
      case ProblemType.DELAY:
        const delayHours = additionalDetails.delayDuration || 0;
        const delayThreshold = distanceBand === DistanceBand.SHORT ? 3 : 
                              distanceBand === DistanceBand.MEDIUM ? 3 : 4;
        
        if (delayHours >= delayThreshold) {
          eligible = true;
          compensationAmount = EU261_COMPENSATION[distanceBand];
          reasoning = `Flight delayed ${delayHours} hours, exceeding ${delayThreshold}-hour threshold for ${distanceBand}-haul flights under ${law}`;
        } else {
          reasoning = `Flight delayed ${delayHours} hours, below ${delayThreshold}-hour threshold for ${distanceBand}-haul flights under ${law}`;
        }
        break;

      case ProblemType.CANCELLATION:
        const advanceNotice = additionalDetails.advanceNotice || 0;
        
        if (advanceNotice < 14) {
          eligible = true;
          compensationAmount = EU261_COMPENSATION[distanceBand];
          reasoning = `Flight cancelled with ${advanceNotice} days notice (less than 14 days required) under ${law}`;
        } else {
          reasoning = `Flight cancelled with ${advanceNotice} days notice (14+ days notice exempts compensation) under ${law}`;
        }
        break;

      case ProblemType.DENIED_BOARDING:
        eligible = true;
        compensationAmount = EU261_COMPENSATION[distanceBand];
        reasoning = `Denied boarding compensation under ${law} for ${distanceBand}-haul flight`;
        break;

      case ProblemType.DOWNGRADE:
        eligible = true;
        // Downgrade compensation is 30%, 50%, or 75% of normal compensation
        compensationAmount = Math.round(EU261_COMPENSATION[distanceBand] * 0.5);
        reasoning = `Class downgrade compensation (50% of delay compensation) under ${law}`;
        break;

      case ProblemType.BAGGAGE:
        // EU261 doesn't cover baggage - falls under Montreal Convention
        reasoning = `Baggage issues not covered under ${law} - Montreal Convention applies`;
        break;
    }

    return {
      eligible,
      compensationAmount: eligible ? compensationAmount : undefined,
      currency: Currency.EUR,
      reasoning,
      distanceBand,
      applicableLaw: law
    };
  }

  /**
   * Apply Montreal Convention rules (primarily for baggage and damage claims)
   */
  private static applyMontrealRules(flightData: FlightData): EligibilityResult {
    const { problemType, additionalDetails } = flightData;
    
    let eligible = false;
    let compensationAmount = 0;
    let reasoning = '';

    switch (problemType) {
      case ProblemType.BAGGAGE:
        eligible = true;
        const maxCompensationUSD = MONTREAL_SDR_RATES.BAGGAGE_LIMIT_SDR * MONTREAL_SDR_RATES.SDR_TO_USD_RATE;
        compensationAmount = Math.round(maxCompensationUSD);
        reasoning = `Baggage claim eligible under Montreal Convention with maximum limit of ${MONTREAL_SDR_RATES.BAGGAGE_LIMIT_SDR} SDR (~$${compensationAmount})`;
        break;

      case ProblemType.DELAY:
      case ProblemType.CANCELLATION:
      case ProblemType.DENIED_BOARDING:
        reasoning = `${problemType} claims under Montreal Convention require proof of damages and are limited to actual losses`;
        break;

      case ProblemType.DOWNGRADE:
        reasoning = `Class downgrade under Montreal Convention requires proof of fare difference and actual damages`;
        break;
    }

    return {
      eligible,
      compensationAmount: eligible ? compensationAmount : undefined,
      currency: Currency.USD,
      reasoning,
      applicableLaw: CompensationLaw.MONTREAL
    };
  }

  /**
   * Apply US DOT rules for domestic and international flights
   */
  private static applyUSDOTRules(flightData: FlightData): EligibilityResult {
    const { problemType, additionalDetails } = flightData;
    
    let eligible = false;
    let compensationAmount: number | undefined = undefined;
    let reasoning = '';

    switch (problemType) {
      case ProblemType.DENIED_BOARDING:
        eligible = true;
        const delayHours = additionalDetails.delayDuration || 0;
        
        if (delayHours >= 2) {
          compensationAmount = US_DOT_COMPENSATION.DENIED_BOARDING_INVOLUNTARY_2_PLUS_HOURS;
          reasoning = `Involuntary denied boarding with ${delayHours}+ hour delay - $${compensationAmount} compensation under US DOT rules`;
        } else if (delayHours >= 1) {
          compensationAmount = US_DOT_COMPENSATION.DENIED_BOARDING_INVOLUNTARY_1_2_HOURS;
          reasoning = `Involuntary denied boarding with 1-2 hour delay - $${compensationAmount} compensation under US DOT rules`;
        } else {
          compensationAmount = 0;
          reasoning = `Involuntary denied boarding with less than 1 hour delay - no compensation required under US DOT rules`;
        }
        break;

      case ProblemType.DELAY:
        const delayDuration = additionalDetails.delayDuration || 0;
        if (delayDuration >= 3) {
          reasoning = `Significant delay (${delayDuration} hours) - entitled to refund under US DOT rules, but no fixed compensation amount`;
        } else {
          reasoning = `Delay of ${delayDuration} hours - below 3-hour threshold for US DOT refund rights`;
        }
        break;

      case ProblemType.CANCELLATION:
        eligible = true;
        compensationAmount = undefined; // No fixed amount, just refund rights
        reasoning = `Flight cancellation - entitled to full refund under US DOT rules`;
        break;

      case ProblemType.BAGGAGE:
        eligible = true;
        compensationAmount = 3800; // US DOT domestic baggage liability limit
        reasoning = `Baggage claim under US DOT rules - maximum liability $3,800 for domestic flights`;
        break;

      case ProblemType.DOWNGRADE:
        reasoning = `Class downgrade - entitled to refund of fare difference under US DOT rules`;
        break;
    }

    return {
      eligible,
      compensationAmount: eligible ? compensationAmount : undefined,
      currency: Currency.USD,
      reasoning,
      applicableLaw: CompensationLaw.US_DOT
    };
  }

  /**
   * Determine distance band based on flight distance
   * EU261/UK261 uses different thresholds than the design document suggested
   */
  private static getDistanceBand(distance: number): DistanceBand {
    if (distance <= 1500) {
      return DistanceBand.SHORT;
    } else if (distance <= 3500) {
      return DistanceBand.MEDIUM;
    } else {
      return DistanceBand.LONG;
    }
  }

  /**
   * Complete compensation calculation including law determination
   */
  static calculateFullCompensation(flightData: FlightData): EligibilityResult {
    if (!flightData.distance) {
      throw new Error('Flight distance must be calculated before determining compensation');
    }

    // Determine applicable law
    const route = {
      departure: flightData.departureAirport,
      arrival: flightData.arrivalAirport,
      distance: flightData.distance
    };
    
    const applicableLaw = this.determineApplicableLaw(flightData.airline, route);
    
    // Update flight data with applicable law
    const updatedFlightData = {
      ...flightData,
      applicableLaw
    };
    
    // Calculate compensation
    return this.calculateCompensation(updatedFlightData);
  }
}