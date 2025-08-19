/**
 * Unit tests for data model validation
 * Tests Zod schemas and validation functions
 */

import { describe, it, expect } from 'vitest'
import {
  AirportSchema,
  AirlineSchema,
  CoordinatesSchema,
  AdditionalDetailsSchema,
  FlightDataSchema,
  Step1Schema,
  Step2Schema,
  Step3Schema,
  validateCompleteFlightData,
  validateWizardStep,
  isValidAirport,
  isValidAirline,
  isValidFlightData
} from '@/lib/validation'
import { ProblemType, CompensationLaw, Currency } from '@/types/flight'

describe('Coordinates Validation', () => {
  it('should validate valid coordinates', () => {
    const validCoordinates = {
      latitude: 52.5200,
      longitude: 13.4050
    }
    
    const result = CoordinatesSchema.safeParse(validCoordinates)
    expect(result.success).toBe(true)
  })

  it('should reject invalid latitude', () => {
    const invalidCoordinates = {
      latitude: 91, // Invalid: > 90
      longitude: 13.4050
    }
    
    const result = CoordinatesSchema.safeParse(invalidCoordinates)
    expect(result.success).toBe(false)
  })

  it('should reject invalid longitude', () => {
    const invalidCoordinates = {
      latitude: 52.5200,
      longitude: 181 // Invalid: > 180
    }
    
    const result = CoordinatesSchema.safeParse(invalidCoordinates)
    expect(result.success).toBe(false)
  })
})

describe('Airport Validation', () => {
  const validAirport = {
    iataCode: 'BER',
    name: 'Berlin Brandenburg Airport',
    city: 'Berlin',
    country: 'Germany',
    coordinates: {
      latitude: 52.3667,
      longitude: 13.5033
    }
  }

  it('should validate valid airport', () => {
    const result = AirportSchema.safeParse(validAirport)
    expect(result.success).toBe(true)
  })

  it('should reject invalid IATA code length', () => {
    const invalidAirport = {
      ...validAirport,
      iataCode: 'BERL' // Invalid: 4 characters
    }
    
    const result = AirportSchema.safeParse(invalidAirport)
    expect(result.success).toBe(false)
  })

  it('should reject non-uppercase IATA code', () => {
    const invalidAirport = {
      ...validAirport,
      iataCode: 'ber' // Invalid: lowercase
    }
    
    const result = AirportSchema.safeParse(invalidAirport)
    expect(result.success).toBe(false)
  })

  it('should reject empty airport name', () => {
    const invalidAirport = {
      ...validAirport,
      name: '' // Invalid: empty
    }
    
    const result = AirportSchema.safeParse(invalidAirport)
    expect(result.success).toBe(false)
  })
})

describe('Airline Validation', () => {
  const validAirline = {
    iataCode: 'LH',
    name: 'Lufthansa',
    country: 'Germany'
  }

  it('should validate valid airline', () => {
    const result = AirlineSchema.safeParse(validAirline)
    expect(result.success).toBe(true)
  })

  it('should reject invalid IATA code length', () => {
    const invalidAirline = {
      ...validAirline,
      iataCode: 'LHG' // Invalid: 3 characters
    }
    
    const result = AirlineSchema.safeParse(invalidAirline)
    expect(result.success).toBe(false)
  })

  it('should accept numeric airline codes', () => {
    const validNumericAirline = {
      ...validAirline,
      iataCode: '4U' // Valid: alphanumeric
    }
    
    const result = AirlineSchema.safeParse(validNumericAirline)
    expect(result.success).toBe(true)
  })
})

describe('Additional Details Validation', () => {
  it('should validate valid delay details', () => {
    const validDetails = {
      delayDuration: 3,
      foodHotelProvided: true
    }
    
    const result = AdditionalDetailsSchema.safeParse(validDetails)
    expect(result.success).toBe(true)
  })

  it('should validate valid baggage details', () => {
    const validDetails = {
      baggageDelayDays: 5
    }
    
    const result = AdditionalDetailsSchema.safeParse(validDetails)
    expect(result.success).toBe(true)
  })

  it('should reject negative delay duration', () => {
    const invalidDetails = {
      delayDuration: -1 // Invalid: negative
    }
    
    const result = AdditionalDetailsSchema.safeParse(invalidDetails)
    expect(result.success).toBe(false)
  })

  it('should reject excessive delay duration', () => {
    const invalidDetails = {
      delayDuration: 50 // Invalid: > 48 hours
    }
    
    const result = AdditionalDetailsSchema.safeParse(invalidDetails)
    expect(result.success).toBe(false)
  })
})

describe('Step 1 Validation', () => {
  const validStep1Data = {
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
      iataCode: 'LH',
      name: 'Lufthansa',
      country: 'Germany'
    }
  }

  it('should validate valid step 1 data', () => {
    const result = Step1Schema.safeParse(validStep1Data)
    expect(result.success).toBe(true)
  })

  it('should reject future flight date', () => {
    const futureDate = new Date()
    futureDate.setDate(futureDate.getDate() + 1)
    
    const invalidData = {
      ...validStep1Data,
      flightDate: futureDate
    }
    
    const result = Step1Schema.safeParse(invalidData)
    expect(result.success).toBe(false)
  })
})

describe('Step 2 Validation', () => {
  it('should validate valid problem type', () => {
    const validStep2Data = {
      problemType: ProblemType.DELAY
    }
    
    const result = Step2Schema.safeParse(validStep2Data)
    expect(result.success).toBe(true)
  })

  it('should reject invalid problem type', () => {
    const invalidStep2Data = {
      problemType: 'invalid-problem' // Invalid enum value
    }
    
    const result = Step2Schema.safeParse(invalidStep2Data)
    expect(result.success).toBe(false)
  })
})

describe('Validation Helper Functions', () => {
  const validFlightData = {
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
      iataCode: 'LH',
      name: 'Lufthansa',
      country: 'Germany'
    },
    problemType: ProblemType.DELAY,
    additionalDetails: {
      delayDuration: 3,
      foodHotelProvided: false
    }
  }

  it('should validate flight data successfully', () => {
    const result = validateCompleteFlightData(validFlightData)
    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
  })

  it('should return errors for invalid flight data', () => {
    const invalidData = {
      ...validFlightData,
      departureAirport: {
        ...validFlightData.departureAirport,
        iataCode: 'INVALID' // Invalid IATA code
      }
    }
    
    const result = validateCompleteFlightData(invalidData)
    expect(result.success).toBe(false)
    expect(result.errors).toBeDefined()
  })

  it('should validate wizard step 1', () => {
    const step1Data = {
      departureAirport: validFlightData.departureAirport,
      arrivalAirport: validFlightData.arrivalAirport,
      flightDate: validFlightData.flightDate,
      airline: validFlightData.airline
    }
    
    const result = validateWizardStep(1, step1Data)
    expect(result.success).toBe(true)
  })

  it('should validate wizard step 2', () => {
    const step2Data = {
      problemType: ProblemType.DELAY
    }
    
    const result = validateWizardStep(2, step2Data)
    expect(result.success).toBe(true)
  })
})

describe('Type Guards', () => {
  const validAirport = {
    iataCode: 'BER',
    name: 'Berlin Brandenburg Airport',
    city: 'Berlin',
    country: 'Germany',
    coordinates: { latitude: 52.3667, longitude: 13.5033 }
  }

  const validAirline = {
    iataCode: 'LH',
    name: 'Lufthansa',
    country: 'Germany'
  }

  it('should correctly identify valid airport', () => {
    expect(isValidAirport(validAirport)).toBe(true)
  })

  it('should correctly identify invalid airport', () => {
    const invalidAirport = { ...validAirport, iataCode: 'INVALID' }
    expect(isValidAirport(invalidAirport)).toBe(false)
  })

  it('should correctly identify valid airline', () => {
    expect(isValidAirline(validAirline)).toBe(true)
  })

  it('should correctly identify invalid airline', () => {
    const invalidAirline = { ...validAirline, iataCode: 'INVALID' }
    expect(isValidAirline(invalidAirline)).toBe(false)
  })
})