/**
 * Type-level tests for TypeScript interfaces
 * Ensures type safety and interface compatibility
 */

import { describe, it, expect } from 'vitest'
import type {
  FlightData,
  Airport,
  Airline,
  Coordinates,
  AdditionalDetails,
  EligibilityResult,
  WizardState,
  WizardAction,
  Route,
  ValidationError,
  ValidationResult
} from '@/types/flight'
import {
  ProblemType,
  CompensationLaw,
  DistanceBand,
  Currency
} from '@/types/flight'

describe('TypeScript Interface Compatibility', () => {
  it('should create valid Airport object', () => {
    const airport: Airport = {
      iataCode: 'BER',
      name: 'Berlin Brandenburg Airport',
      city: 'Berlin',
      country: 'Germany',
      coordinates: {
        latitude: 52.3667,
        longitude: 13.5033
      }
    }
    
    expect(airport.iataCode).toBe('BER')
    expect(airport.coordinates.latitude).toBe(52.3667)
  })

  it('should create valid Airline object', () => {
    const airline: Airline = {
      iataCode: 'LH',
      name: 'Lufthansa',
      country: 'Germany'
    }
    
    expect(airline.iataCode).toBe('LH')
    expect(airline.name).toBe('Lufthansa')
  })

  it('should create valid Coordinates object', () => {
    const coordinates: Coordinates = {
      latitude: 40.6413,
      longitude: -73.7781
    }
    
    expect(coordinates.latitude).toBe(40.6413)
    expect(coordinates.longitude).toBe(-73.7781)
  })

  it('should create valid AdditionalDetails object', () => {
    const details: AdditionalDetails = {
      delayDuration: 4,
      foodHotelProvided: true,
      baggageDelayDays: 2,
      advanceNotice: 7
    }
    
    expect(details.delayDuration).toBe(4)
    expect(details.foodHotelProvided).toBe(true)
  })

  it('should create valid EligibilityResult object', () => {
    const result: EligibilityResult = {
      eligible: true,
      compensationAmount: 600,
      currency: Currency.EUR,
      reasoning: 'Flight delayed more than 3 hours under EU261',
      distanceBand: DistanceBand.LONG,
      applicableLaw: CompensationLaw.EU261
    }
    
    expect(result.eligible).toBe(true)
    expect(result.compensationAmount).toBe(600)
    expect(result.currency).toBe(Currency.EUR)
  })

  it('should create valid FlightData object', () => {
    const flightData: FlightData = {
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
      flightDate: new Date('2024-01-15'),
      airline: {
        iataCode: 'LH',
        name: 'Lufthansa',
        country: 'Germany'
      },
      problemType: ProblemType.DELAY,
      additionalDetails: {
        delayDuration: 5,
        foodHotelProvided: true
      }
    }
    
    expect(flightData.problemType).toBe(ProblemType.DELAY)
    expect(flightData.departureAirport.iataCode).toBe('FRA')
  })

  it('should create valid WizardState object', () => {
    const wizardState: WizardState = {
      currentStep: 1,
      flightData: {},
      isLoading: false,
      errors: {},
      paymentStatus: 'idle'
    }
    
    expect(wizardState.currentStep).toBe(1)
    expect(wizardState.paymentStatus).toBe('idle')
  })

  it('should create valid WizardAction objects', () => {
    const setStepAction: WizardAction = {
      type: 'SET_STEP',
      payload: 2
    }
    
    const updateDataAction: WizardAction = {
      type: 'UPDATE_FLIGHT_DATA',
      payload: { problemType: ProblemType.CANCELLATION }
    }
    
    const setLoadingAction: WizardAction = {
      type: 'SET_LOADING',
      payload: true
    }
    
    const setErrorAction: WizardAction = {
      type: 'SET_ERROR',
      payload: { field: 'airline', message: 'Airline is required' }
    }
    
    const clearErrorsAction: WizardAction = {
      type: 'CLEAR_ERRORS'
    }
    
    const setPaymentStatusAction: WizardAction = {
      type: 'SET_PAYMENT_STATUS',
      payload: 'processing'
    }
    
    expect(setStepAction.type).toBe('SET_STEP')
    expect(updateDataAction.type).toBe('UPDATE_FLIGHT_DATA')
    expect(setLoadingAction.type).toBe('SET_LOADING')
    expect(setErrorAction.type).toBe('SET_ERROR')
    expect(clearErrorsAction.type).toBe('CLEAR_ERRORS')
    expect(setPaymentStatusAction.type).toBe('SET_PAYMENT_STATUS')
  })

  it('should create valid Route object', () => {
    const route: Route = {
      departure: {
        iataCode: 'BER',
        name: 'Berlin Brandenburg Airport',
        city: 'Berlin',
        country: 'Germany',
        coordinates: { latitude: 52.3667, longitude: 13.5033 }
      },
      arrival: {
        iataCode: 'LHR',
        name: 'London Heathrow Airport',
        city: 'London',
        country: 'United Kingdom',
        coordinates: { latitude: 51.4700, longitude: -0.4543 }
      },
      distance: 932
    }
    
    expect(route.distance).toBe(932)
    expect(route.departure.iataCode).toBe('BER')
  })

  it('should create valid ValidationError object', () => {
    const validationError: ValidationError = {
      field: 'departureAirport',
      message: 'Departure airport is required'
    }
    
    expect(validationError.field).toBe('departureAirport')
    expect(validationError.message).toBe('Departure airport is required')
  })

  it('should create valid ValidationResult object', () => {
    const validationResult: ValidationResult = {
      isValid: false,
      errors: [
        { field: 'airline', message: 'Airline is required' },
        { field: 'flightDate', message: 'Flight date is required' }
      ]
    }
    
    expect(validationResult.isValid).toBe(false)
    expect(validationResult.errors).toHaveLength(2)
  })
})

describe('Enum Values', () => {
  it('should have correct ProblemType enum values', () => {
    expect(ProblemType.DELAY).toBe('delay')
    expect(ProblemType.CANCELLATION).toBe('cancellation')
    expect(ProblemType.DENIED_BOARDING).toBe('denied-boarding')
    expect(ProblemType.DOWNGRADE).toBe('downgrade')
    expect(ProblemType.BAGGAGE).toBe('baggage')
  })

  it('should have correct CompensationLaw enum values', () => {
    expect(CompensationLaw.EU261).toBe('EU261')
    expect(CompensationLaw.UK261).toBe('UK261')
    expect(CompensationLaw.MONTREAL).toBe('MONTREAL')
    expect(CompensationLaw.US_DOT).toBe('US_DOT')
  })

  it('should have correct DistanceBand enum values', () => {
    expect(DistanceBand.SHORT).toBe('short')
    expect(DistanceBand.MEDIUM).toBe('medium')
    expect(DistanceBand.LONG).toBe('long')
  })

  it('should have correct Currency enum values', () => {
    expect(Currency.EUR).toBe('EUR')
    expect(Currency.USD).toBe('USD')
    expect(Currency.GBP).toBe('GBP')
  })
})

describe('Optional Properties', () => {
  it('should allow partial FlightData objects', () => {
    const partialFlightData: Partial<FlightData> = {
      problemType: ProblemType.DELAY
    }
    
    expect(partialFlightData.problemType).toBe(ProblemType.DELAY)
    expect(partialFlightData.departureAirport).toBeUndefined()
  })

  it('should allow optional properties in AdditionalDetails', () => {
    const minimalDetails: AdditionalDetails = {}
    const delayDetails: AdditionalDetails = {
      delayDuration: 3
    }
    const fullDetails: AdditionalDetails = {
      delayDuration: 4,
      foodHotelProvided: true,
      baggageDelayDays: 2,
      advanceNotice: 14
    }
    
    expect(minimalDetails).toBeDefined()
    expect(delayDetails.delayDuration).toBe(3)
    expect(fullDetails.advanceNotice).toBe(14)
  })

  it('should allow optional properties in EligibilityResult', () => {
    const basicResult: EligibilityResult = {
      eligible: false,
      currency: Currency.EUR,
      reasoning: 'Flight not eligible for compensation',
      applicableLaw: CompensationLaw.EU261
    }
    
    const detailedResult: EligibilityResult = {
      eligible: true,
      compensationAmount: 250,
      currency: Currency.EUR,
      reasoning: 'Flight delayed more than 3 hours',
      distanceBand: DistanceBand.MEDIUM,
      applicableLaw: CompensationLaw.EU261
    }
    
    expect(basicResult.eligible).toBe(false)
    expect(basicResult.compensationAmount).toBeUndefined()
    expect(detailedResult.compensationAmount).toBe(250)
  })
})

describe('Type Compatibility', () => {
  it('should allow FlightData to be used in WizardState', () => {
    const flightData: FlightData = {
      departureAirport: {
        iataCode: 'BER',
        name: 'Berlin Brandenburg Airport',
        city: 'Berlin',
        country: 'Germany',
        coordinates: { latitude: 52.3667, longitude: 13.5033 }
      },
      arrivalAirport: {
        iataCode: 'LHR',
        name: 'London Heathrow Airport',
        city: 'London',
        country: 'United Kingdom',
        coordinates: { latitude: 51.4700, longitude: -0.4543 }
      },
      flightDate: new Date('2024-01-15'),
      airline: {
        iataCode: 'BA',
        name: 'British Airways',
        country: 'United Kingdom'
      },
      problemType: ProblemType.DELAY,
      additionalDetails: {
        delayDuration: 4
      }
    }
    
    const wizardState: WizardState = {
      currentStep: 6,
      flightData: flightData,
      isLoading: false,
      errors: {},
      paymentStatus: 'success'
    }
    
    expect(wizardState.flightData.problemType).toBe(ProblemType.DELAY)
  })

  it('should allow Airport to be used in Route', () => {
    const airport1: Airport = {
      iataCode: 'CDG',
      name: 'Charles de Gaulle Airport',
      city: 'Paris',
      country: 'France',
      coordinates: { latitude: 49.0097, longitude: 2.5479 }
    }
    
    const airport2: Airport = {
      iataCode: 'FCO',
      name: 'Leonardo da Vinci International Airport',
      city: 'Rome',
      country: 'Italy',
      coordinates: { latitude: 41.8003, longitude: 12.2389 }
    }
    
    const route: Route = {
      departure: airport1,
      arrival: airport2,
      distance: 1105
    }
    
    expect(route.departure.city).toBe('Paris')
    expect(route.arrival.city).toBe('Rome')
  })
})