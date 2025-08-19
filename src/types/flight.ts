/**
 * Core data models and TypeScript interfaces for WingClaim
 * Flight compensation checker application
 */

// Enums for problem types and compensation laws
export enum ProblemType {
  DELAY = 'delay',
  CANCELLATION = 'cancellation',
  DENIED_BOARDING = 'denied-boarding',
  DOWNGRADE = 'downgrade',
  BAGGAGE = 'baggage'
}

export enum CompensationLaw {
  EU261 = 'EU261',
  UK261 = 'UK261',
  MONTREAL = 'MONTREAL',
  US_DOT = 'US_DOT'
}

export enum DistanceBand {
  SHORT = 'short',    // ≤250km
  MEDIUM = 'medium',  // 250-1500km
  LONG = 'long'       // >1500km
}

export enum Currency {
  EUR = 'EUR',
  USD = 'USD',
  GBP = 'GBP'
}

// Core interfaces
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Airport {
  iataCode: string;
  name: string;
  city: string;
  country: string;
  coordinates: Coordinates;
}

export interface Airline {
  iataCode: string;
  name: string;
  country: string;
}

export interface AdditionalDetails {
  delayDuration?: number;
  foodHotelProvided?: boolean;
  baggageDelayDays?: number;
  advanceNotice?: number;
}

export interface EligibilityResult {
  eligible: boolean;
  compensationAmount?: number;
  currency: Currency;
  reasoning: string;
  distanceBand?: DistanceBand;
  applicableLaw: CompensationLaw;
}

export interface FlightData {
  departureAirport: Airport;
  arrivalAirport: Airport;
  flightDate: Date;
  airline: Airline;
  problemType: ProblemType;
  additionalDetails: AdditionalDetails;
  distance?: number;
  applicableLaw?: CompensationLaw;
  eligibility?: EligibilityResult;
}

// Route interface for law determination
export interface Route {
  departure: Airport;
  arrival: Airport;
  distance: number;
}

// Wizard state interfaces
export interface WizardState {
  currentStep: number;
  flightData: Partial<FlightData>;
  isLoading: boolean;
  errors: Record<string, string>;
  paymentStatus: 'idle' | 'processing' | 'success' | 'error';
}

export type WizardAction = 
  | { type: 'SET_STEP'; payload: number }
  | { type: 'UPDATE_FLIGHT_DATA'; payload: Partial<FlightData> }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: { field: string; message: string } }
  | { type: 'CLEAR_ERRORS' }
  | { type: 'SET_PAYMENT_STATUS'; payload: WizardState['paymentStatus'] };

// Form validation interfaces
export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}