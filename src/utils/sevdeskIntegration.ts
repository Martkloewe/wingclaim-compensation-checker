/**
 * SevDesk Integration Utilities
 * Helper functions to integrate SevDesk with WingClaim workflow
 */

import { FlightData } from '../types/flight';
import { WingClaimInvoiceData } from '../types/sevdesk';

/**
 * Converts WingClaim flight data to SevDesk invoice data format
 */
export function createInvoiceDataFromFlight(
  flightData: FlightData,
  claimReference: string,
  serviceFeePercentage: number = 0.25 // 25% service fee by default
): WingClaimInvoiceData {
  const passenger = flightData.passengers[0]; // Use first passenger as primary contact
  const compensationAmount = flightData.compensationAmount || 0;
  const serviceFee = Math.round(compensationAmount * serviceFeePercentage);
  const totalAmount = compensationAmount + serviceFee;

  return {
    customerData: {
      firstName: passenger.firstName,
      lastName: passenger.lastName,
      email: passenger.email,
      phone: passenger.phone,
      address: {
        street: passenger.address.street,
        zip: passenger.address.postalCode,
        city: passenger.address.city,
        country: passenger.address.country
      }
    },
    flightData,
    compensationAmount,
    serviceFee,
    totalAmount,
    claimReference,
    description: `Flugentschädigung für ${flightData.flightNumber} - ${flightData.departureDate}`
  };
}

/**
 * Generates a unique claim reference
 */
export function generateClaimReference(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const timestamp = now.getTime().toString().slice(-6); // Last 6 digits of timestamp
  
  return `WC-${year}${month}${day}-${timestamp}`;
}

/**
 * Validates if flight data is complete for SevDesk invoice creation
 */
export function validateFlightDataForInvoice(flightData: FlightData): {
  isValid: boolean;
  missingFields: string[];
} {
  const missingFields: string[] = [];
  
  // Check required flight fields
  if (!flightData.flightNumber) missingFields.push('flightNumber');
  if (!flightData.airline) missingFields.push('airline');
  if (!flightData.departureDate) missingFields.push('departureDate');
  if (!flightData.departureAirport) missingFields.push('departureAirport');
  if (!flightData.arrivalAirport) missingFields.push('arrivalAirport');
  if (!flightData.compensationAmount || flightData.compensationAmount <= 0) {
    missingFields.push('compensationAmount');
  }
  
  // Check passenger data
  if (!flightData.passengers || flightData.passengers.length === 0) {
    missingFields.push('passengers');
  } else {
    const passenger = flightData.passengers[0];
    if (!passenger.firstName) missingFields.push('passenger.firstName');
    if (!passenger.lastName) missingFields.push('passenger.lastName');
    if (!passenger.email) missingFields.push('passenger.email');
    
    // Check address
    if (!passenger.address) {
      missingFields.push('passenger.address');
    } else {
      if (!passenger.address.street) missingFields.push('passenger.address.street');
      if (!passenger.address.city) missingFields.push('passenger.address.city');
      if (!passenger.address.postalCode) missingFields.push('passenger.address.postalCode');
      if (!passenger.address.country) missingFields.push('passenger.address.country');
    }
  }
  
  return {
    isValid: missingFields.length === 0,
    missingFields
  };
}

/**
 * Formats compensation amount for display
 */
export function formatCompensationAmount(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: currency
  }).format(amount);
}

/**
 * Creates a summary text for the compensation case
 */
export function createCompensationSummary(flightData: FlightData): string {
  const delayText = flightData.delayMinutes 
    ? `Verspätung: ${flightData.delayMinutes} Minuten`
    : flightData.cancellationReason 
    ? `Annullierung: ${flightData.cancellationReason}`
    : 'Flugproblem';
    
  return `${delayText} - Entschädigung nach ${flightData.regulation || 'EU261'}`;
}

/**
 * Determines service fee based on compensation amount
 */
export function calculateServiceFee(compensationAmount: number, feeStructure?: {
  percentage?: number;
  minimum?: number;
  maximum?: number;
}): number {
  const defaultFee = feeStructure || { percentage: 0.25, minimum: 50, maximum: 200 };
  
  let serviceFee = Math.round(compensationAmount * (defaultFee.percentage || 0.25));
  
  if (defaultFee.minimum && serviceFee < defaultFee.minimum) {
    serviceFee = defaultFee.minimum;
  }
  
  if (defaultFee.maximum && serviceFee > defaultFee.maximum) {
    serviceFee = defaultFee.maximum;
  }
  
  return serviceFee;
}

/**
 * Creates invoice data with custom service fee calculation
 */
export function createInvoiceDataWithCustomFee(
  flightData: FlightData,
  claimReference: string,
  feeStructure?: {
    percentage?: number;
    minimum?: number;
    maximum?: number;
  }
): WingClaimInvoiceData {
  const compensationAmount = flightData.compensationAmount || 0;
  const serviceFee = calculateServiceFee(compensationAmount, feeStructure);
  const totalAmount = compensationAmount + serviceFee;
  
  const passenger = flightData.passengers[0];

  return {
    customerData: {
      firstName: passenger.firstName,
      lastName: passenger.lastName,
      email: passenger.email,
      phone: passenger.phone,
      address: {
        street: passenger.address.street,
        zip: passenger.address.postalCode,
        city: passenger.address.city,
        country: passenger.address.country
      }
    },
    flightData,
    compensationAmount,
    serviceFee,
    totalAmount,
    claimReference,
    description: createCompensationSummary(flightData)
  };
}