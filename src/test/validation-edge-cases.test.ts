/**
 * Edge case tests for data model validation
 * Tests boundary conditions and complex validation scenarios
 */

import { describe, it, expect } from 'vitest'
import {
  Step3Schema,
  FlightDataSchema,
  validateWizardStep
} from '@/lib/validation'
import { ProblemType, CompensationLaw, Currency } from '@/types/flight'

describe('Step 3 Conditional Validation', () => {
  const baseStep3Data = {
    additionalDetails: {}
  }

  it('should require delay duration for delay problem type', () => {
    const delayData = {
      problemType: ProblemType.DELAY,
      additionalDetails: {
        foodHotelProvided: true
        // Missing delayDuration
      }
    }
    
    const result = Step3Schema.safeParse(delayData)
    expect(result.success).toBe(false)
  })

  it('should accept delay data with duration', () => {
    const delayData = {
      problemType: ProblemType.DELAY,
      additionalDetails: {
        delayDuration: 4,
        foodHotelProvided: true
      }
    }
    
    const result = Step3Schema.safeParse(delayData)
    expect(result.success).toBe(true)
  })

  it('should require baggage delay days for baggage problem', () => {
    const baggageData = {
      problemType: ProblemType.BAGGAGE,
      additionalDetails: {
        // Missing baggageDelayDays
      }
    }
    
    const result = Step3Schema.safeParse(baggageData)
    expect(result.success).toBe(false)
  })

  it('should accept baggage data with delay days', () => {
    const baggageData = {
      problemType: ProblemType.BAGGAGE,
      additionalDetails: {
        baggageDelayDays: 3
      }
    }
    
    const result = Step3Schema.safeParse(baggageData)
    expect(result.success).toBe(true)
  })

  it('should require advance notice for cancellation', () => {
    const cancellationData = {
      problemType: ProblemType.CANCELLATION,
      additionalDetails: {
        // Missing advanceNotice
      }
    }
    
    const result = Step3Schema.safeParse(cancellationData)
    expect(result.success).toBe(false)
  })

  it('should accept cancellation data with advance notice', () => {
    const cancellationData = {
      problemType: ProblemType.CANCELLATION,
      additionalDetails: {
        advanceNotice: 7
      }
    }
    
    const result = Step3Schema.safeParse(cancellationData)
    expect(result.success).toBe(true)
  })

  it('should not require additional details for denied boarding', () => {
    const deniedBoardingData = {
      problemType: ProblemType.DENIED_BOARDING,
      additionalDetails: {}
    }
    
    const result = Step3Schema.safeParse(deniedBoardingData)
    expect(result.success).toBe(true)
  })

  it('should not require additional details for downgrade', () => {
    const downgradeData = {
      problemType: ProblemType.DOWNGRADE,
      additionalDetails: {}
    }
    
    const result = Step3Schema.safeParse(downgradeData)
    expect(result.success).toBe(true)
  })
})

describe('Boundary Value Testing', () => {
  it('should accept minimum delay duration (0 hours)', () => {
    const data = {
      problemType: ProblemType.DELAY,
      additionalDetails: {
        delayDuration: 0
      }
    }
    
    const result = Step3Schema.safeParse(data)
    expect(result.success).toBe(true)
  })

  it('should accept maximum delay duration (48 hours)', () => {
    const data = {
      problemType: ProblemType.DELAY,
      additionalDetails: {
        delayDuration: 48
      }
    }
    
    const result = Step3Schema.safeParse(data)
    expect(result.success).toBe(true)
  })

  it('should accept minimum baggage delay (0 days)', () => {
    const data = {
      problemType: ProblemType.BAGGAGE,
      additionalDetails: {
        baggageDelayDays: 0
      }
    }
    
    const result = Step3Schema.safeParse(data)
    expect(result.success).toBe(true)
  })

  it('should accept maximum baggage delay (365 days)', () => {
    const data = {
      problemType: ProblemType.BAGGAGE,
      additionalDetails: {
        baggageDelayDays: 365
      }
    }
    
    const result = Step3Schema.safeParse(data)
    expect(result.success).toBe(true)
  })

  it('should accept minimum advance notice (0 days)', () => {
    const data = {
      problemType: ProblemType.CANCELLATION,
      additionalDetails: {
        advanceNotice: 0
      }
    }
    
    const result = Step3Schema.safeParse(data)
    expect(result.success).toBe(true)
  })

  it('should accept maximum advance notice (365 days)', () => {
    const data = {
      problemType: ProblemType.CANCELLATION,
      additionalDetails: {
        advanceNotice: 365
      }
    }
    
    const result = Step3Schema.safeParse(data)
    expect(result.success).toBe(true)
  })
})

describe('Complete Flight Data Validation', () => {
  const completeFlightData = {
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
    },
    distance: 6194,
    applicableLaw: CompensationLaw.EU261,
    eligibility: {
      eligible: true,
      compensationAmount: 600,
      currency: Currency.EUR,
      reasoning: 'Flight delayed more than 3 hours on long-haul route under EU261',
      distanceBand: 'long' as const,
      applicableLaw: CompensationLaw.EU261
    }
  }

  it('should validate complete flight data', () => {
    const result = FlightDataSchema.safeParse(completeFlightData)
    expect(result.success).toBe(true)
  })

  it('should validate flight data with minimal required fields', () => {
    const minimalData = {
      departureAirport: completeFlightData.departureAirport,
      arrivalAirport: completeFlightData.arrivalAirport,
      flightDate: completeFlightData.flightDate,
      airline: completeFlightData.airline,
      problemType: completeFlightData.problemType,
      additionalDetails: completeFlightData.additionalDetails
    }
    
    const result = FlightDataSchema.safeParse(minimalData)
    expect(result.success).toBe(true)
  })
})

describe('Error Handling in Validation Functions', () => {
  it('should handle invalid step number in validateWizardStep', () => {
    expect(() => {
      validateWizardStep(99, {})
    }).toThrow('No validation schema defined for step 99')
  })

  it('should handle null data gracefully', () => {
    const result = validateWizardStep(1, null)
    expect(result.success).toBe(false)
    expect(result.errors).toBeDefined()
  })

  it('should handle undefined data gracefully', () => {
    const result = validateWizardStep(2, undefined)
    expect(result.success).toBe(false)
    expect(result.errors).toBeDefined()
  })
})

describe('Real-world Airport and Airline Codes', () => {
  const realWorldAirports = [
    { iataCode: 'LAX', name: 'Los Angeles International Airport' },
    { iataCode: 'CDG', name: 'Charles de Gaulle Airport' },
    { iataCode: 'NRT', name: 'Narita International Airport' },
    { iataCode: 'SYD', name: 'Sydney Kingsford Smith Airport' }
  ]

  const realWorldAirlines = [
    { iataCode: 'AA', name: 'American Airlines' },
    { iataCode: 'BA', name: 'British Airways' },
    { iataCode: 'JL', name: 'Japan Airlines' },
    { iataCode: '4U', name: 'Germanwings' }, // Alphanumeric code
    { iataCode: '9W', name: 'Jet Airways' }   // Numeric code
  ]

  realWorldAirports.forEach(airport => {
    it(`should accept real airport code ${airport.iataCode}`, () => {
      const airportData = {
        iataCode: airport.iataCode,
        name: airport.name,
        city: 'Test City',
        country: 'Test Country',
        coordinates: { latitude: 0, longitude: 0 }
      }
      
      const result = validateWizardStep(1, {
        departureAirport: airportData,
        arrivalAirport: { ...airportData, iataCode: 'TST' },
        flightDate: new Date('2024-01-15'),
        airline: { iataCode: 'AA', name: 'Test Airline', country: 'Test' }
      })
      
      expect(result.success).toBe(true)
    })
  })

  realWorldAirlines.forEach(airline => {
    it(`should accept real airline code ${airline.iataCode}`, () => {
      const airlineData = {
        iataCode: airline.iataCode,
        name: airline.name,
        country: 'Test Country'
      }
      
      const result = validateWizardStep(1, {
        departureAirport: {
          iataCode: 'DEP',
          name: 'Departure Airport',
          city: 'Departure City',
          country: 'Test Country',
          coordinates: { latitude: 0, longitude: 0 }
        },
        arrivalAirport: {
          iataCode: 'ARR',
          name: 'Arrival Airport',
          city: 'Arrival City',
          country: 'Test Country 2',
          coordinates: { latitude: 1, longitude: 1 }
        },
        flightDate: new Date('2024-01-15'),
        airline: airlineData
      })
      
      expect(result.success).toBe(true)
    })
  })
})