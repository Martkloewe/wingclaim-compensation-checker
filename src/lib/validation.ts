/**
 * Zod validation schemas for WingClaim data models
 * Provides runtime type validation and parsing
 */

import { z } from 'zod';
import { ProblemType, CompensationLaw, DistanceBand, Currency } from '@/types/flight';

// Enum schemas
export const ProblemTypeSchema = z.nativeEnum(ProblemType);
export const CompensationLawSchema = z.nativeEnum(CompensationLaw);
export const DistanceBandSchema = z.nativeEnum(DistanceBand);
export const CurrencySchema = z.nativeEnum(Currency);

// Coordinates schema
export const CoordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180)
});

// Airport schema
export const AirportSchema = z.object({
  iataCode: z.string().length(3).regex(/^[A-Z]{3}$/, 'IATA code must be 3 uppercase letters'),
  name: z.string().min(1, 'Airport name is required'),
  city: z.string().min(1, 'City is required'),
  country: z.string().min(1, 'Country is required'),
  coordinates: CoordinatesSchema
});

// Airline schema
export const AirlineSchema = z.object({
  iataCode: z.string().length(2).regex(/^[A-Z0-9]{2}$/, 'Airline IATA code must be 2 characters'),
  name: z.string().min(1, 'Airline name is required'),
  country: z.string().min(1, 'Country is required')
});

// Additional details schema with conditional validation
export const AdditionalDetailsSchema = z.object({
  delayDuration: z.number().min(0).max(48).optional(),
  foodHotelProvided: z.boolean().optional(),
  baggageDelayDays: z.number().min(0).max(365).optional(),
  advanceNotice: z.number().min(0).max(365).optional()
});

// Eligibility result schema
export const EligibilityResultSchema = z.object({
  eligible: z.boolean(),
  compensationAmount: z.number().min(0).optional(),
  currency: CurrencySchema,
  reasoning: z.string().min(1, 'Reasoning is required'),
  distanceBand: DistanceBandSchema.optional(),
  applicableLaw: CompensationLawSchema
});

// Flight data schema
export const FlightDataSchema = z.object({
  departureAirport: AirportSchema,
  arrivalAirport: AirportSchema,
  flightDate: z.date().max(new Date(), 'Flight date cannot be in the future'),
  airline: AirlineSchema,
  problemType: ProblemTypeSchema,
  additionalDetails: AdditionalDetailsSchema,
  distance: z.number().min(0).optional(),
  applicableLaw: CompensationLawSchema.optional(),
  eligibility: EligibilityResultSchema.optional()
});

// Partial flight data schema for wizard steps
export const PartialFlightDataSchema = FlightDataSchema.partial();

// Route schema
export const RouteSchema = z.object({
  departure: AirportSchema,
  arrival: AirportSchema,
  distance: z.number().min(0)
});

// Wizard state schema
export const WizardStateSchema = z.object({
  currentStep: z.number().min(1).max(6),
  flightData: PartialFlightDataSchema,
  isLoading: z.boolean(),
  errors: z.record(z.string()),
  paymentStatus: z.enum(['idle', 'processing', 'success', 'error'])
});

// Form validation schemas for each wizard step
export const Step1Schema = z.object({
  departureAirport: AirportSchema,
  arrivalAirport: AirportSchema,
  flightDate: z.date().max(new Date(), 'Flight date cannot be in the future'),
  airline: AirlineSchema
});

export const Step2Schema = z.object({
  problemType: ProblemTypeSchema
});

export const Step3Schema = z.object({
  problemType: ProblemTypeSchema,
  additionalDetails: AdditionalDetailsSchema
}).refine((data) => {
  // Conditional validation based on problem type
  if (data.problemType === ProblemType.DELAY) {
    return data.additionalDetails.delayDuration !== undefined;
  }
  if (data.problemType === ProblemType.BAGGAGE) {
    return data.additionalDetails.baggageDelayDays !== undefined;
  }
  if (data.problemType === ProblemType.CANCELLATION) {
    return data.additionalDetails.advanceNotice !== undefined;
  }
  // For denied boarding and downgrade, no additional details are required
  return true;
}, {
  message: 'Required additional details are missing for the selected problem type',
  path: ['additionalDetails']
});

// Validation helper functions
export function validateCompleteFlightData(data: unknown): { success: boolean; data?: any; errors?: z.ZodError } {
  try {
    const result = FlightDataSchema.parse(data);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error };
    }
    throw error;
  }
}

export function validatePartialFlightData(data: unknown): { success: boolean; data?: any; errors?: z.ZodError } {
  try {
    const result = PartialFlightDataSchema.parse(data);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error };
    }
    throw error;
  }
}

export function validateWizardStep(step: number, data: unknown): { success: boolean; data?: any; errors?: z.ZodError } {
  let schema: z.ZodSchema;
  
  switch (step) {
    case 1:
      schema = Step1Schema;
      break;
    case 2:
      schema = Step2Schema;
      break;
    case 3:
      schema = Step3Schema;
      break;
    default:
      throw new Error(`No validation schema defined for step ${step}`);
  }
  
  try {
    const result = schema.parse(data);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error };
    }
    throw error;
  }
}

// Validation functions for wizard hooks
export function validateFlightData(data: {
  departureAirport?: unknown;
  arrivalAirport?: unknown;
  flightDate?: unknown;
  airline?: unknown;
}): { isValid: boolean; errors: Array<{ field: string; message: string }> } {
  const errors: Array<{ field: string; message: string }> = [];

  if (!data.departureAirport) {
    errors.push({ field: 'departureAirport', message: 'Departure airport is required' });
  }

  if (!data.arrivalAirport) {
    errors.push({ field: 'arrivalAirport', message: 'Arrival airport is required' });
  }

  if (!data.flightDate) {
    errors.push({ field: 'flightDate', message: 'Flight date is required' });
  } else if (!(data.flightDate instanceof Date) || data.flightDate > new Date()) {
    errors.push({ field: 'flightDate', message: 'Flight date cannot be in the future' });
  }

  if (!data.airline) {
    errors.push({ field: 'airline', message: 'Airline is required' });
  }

  return { isValid: errors.length === 0, errors };
}

export function validateProblemType(problemType: unknown): { isValid: boolean; errors: Array<{ field: string; message: string }> } {
  const errors: Array<{ field: string; message: string }> = [];

  if (!problemType) {
    errors.push({ field: 'problemType', message: 'Problem type is required' });
  } else if (!Object.values(ProblemType).includes(problemType as ProblemType)) {
    errors.push({ field: 'problemType', message: 'Invalid problem type' });
  }

  return { isValid: errors.length === 0, errors };
}

export function validateAdditionalDetails(
  problemType: ProblemType,
  additionalDetails?: unknown
): { isValid: boolean; errors: Array<{ field: string; message: string }> } {
  const errors: Array<{ field: string; message: string }> = [];
  const details = additionalDetails as any;

  switch (problemType) {
    case ProblemType.DELAY:
      if (!details?.delayDuration && details?.delayDuration !== 0) {
        errors.push({ field: 'delayDuration', message: 'Delay duration is required' });
      } else if (typeof details.delayDuration !== 'number' || details.delayDuration < 0 || details.delayDuration > 48) {
        errors.push({ field: 'delayDuration', message: 'Delay duration must be between 0 and 48 hours' });
      }
      break;

    case ProblemType.BAGGAGE:
      if (!details?.baggageDelayDays && details?.baggageDelayDays !== 0) {
        errors.push({ field: 'baggageDelayDays', message: 'Baggage delay duration is required' });
      } else if (typeof details.baggageDelayDays !== 'number' || details.baggageDelayDays < 0 || details.baggageDelayDays > 365) {
        errors.push({ field: 'baggageDelayDays', message: 'Baggage delay must be between 0 and 365 days' });
      }
      break;

    case ProblemType.CANCELLATION:
      if (!details?.advanceNotice && details?.advanceNotice !== 0) {
        errors.push({ field: 'advanceNotice', message: 'Advance notice is required' });
      } else if (typeof details.advanceNotice !== 'number' || details.advanceNotice < 0 || details.advanceNotice > 365) {
        errors.push({ field: 'advanceNotice', message: 'Advance notice must be between 0 and 365 days' });
      }
      break;

    case ProblemType.DENIED_BOARDING:
    case ProblemType.DOWNGRADE:
      // No additional details required for these problem types
      break;

    default:
      errors.push({ field: 'problemType', message: 'Invalid problem type' });
  }

  return { isValid: errors.length === 0, errors };
}

// Type guards
export function isValidAirport(data: unknown): data is z.infer<typeof AirportSchema> {
  return AirportSchema.safeParse(data).success;
}

export function isValidAirline(data: unknown): data is z.infer<typeof AirlineSchema> {
  return AirlineSchema.safeParse(data).success;
}

export function isValidFlightData(data: unknown): data is z.infer<typeof FlightDataSchema> {
  return FlightDataSchema.safeParse(data).success;
}