/**
 * SevDesk Integration Types
 * Type definitions for SevDesk API integration with WingClaim
 */

import { FlightData } from './flight';

// Re-export SevDesk types from service
export type {
  SevDeskContact,
  SevDeskContactAddress,
  SevDeskInvoice,
  SevDeskInvoicePos,
  SevDeskApiResponse,
  SevDeskApiError
} from '../services/sevdeskService';

// WingClaim specific SevDesk integration types
export interface WingClaimInvoiceData {
  customerData: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    address: {
      street: string;
      zip: string;
      city: string;
      country: string;
    };
  };
  flightData: FlightData;
  compensationAmount: number;
  serviceFee: number;
  totalAmount: number;
  claimReference: string;
  description?: string;
}

export interface SevDeskInvoiceCreationResult {
  success: boolean;
  invoiceId?: number;
  invoiceNumber?: string;
  contactId?: number;
  error?: string;
  details?: {
    invoice: any;
    positions: any[];
    contact: any;
  };
}

export interface SevDeskContactCreationData {
  name: string;
  familyname?: string;
  customerNumber?: string;
  description?: string;
  email?: string;
  phone?: string;
  address?: {
    street: string;
    zip: string;
    city: string;
    countryId: number; // SevDesk country ID
  };
}

// SevDesk Constants
export const SEVDESK_CONSTANTS = {
  // Contact Categories
  CONTACT_CATEGORIES: {
    CUSTOMER: 3, // Standard customer category
    SUPPLIER: 1,
    EMPLOYEE: 2
  },
  
  // Address Categories  
  ADDRESS_CATEGORIES: {
    BILLING: 47, // Billing address
    DELIVERY: 48, // Delivery address
    MAIN: 49 // Main address
  },
  
  // Countries (common ones)
  COUNTRIES: {
    GERMANY: 1,
    AUSTRIA: 2,
    SWITZERLAND: 3,
    FRANCE: 4,
    ITALY: 5,
    SPAIN: 6,
    NETHERLANDS: 7,
    BELGIUM: 8,
    UNITED_KINGDOM: 9,
    UNITED_STATES: 10
  },
  
  // Unity (units for invoice positions)
  UNITY: {
    PIECE: 1, // Stück
    HOUR: 2, // Stunde
    DAY: 3, // Tag
    MONTH: 4, // Monat
    YEAR: 5, // Jahr
    SERVICE: 6 // Dienstleistung
  },
  
  // Invoice Status
  INVOICE_STATUS: {
    DRAFT: 100,
    OPEN: 200,
    PAID: 1000
  },
  
  // Tax Rates (Germany)
  TAX_RATES: {
    STANDARD: 19, // 19% MwSt
    REDUCED: 7,   // 7% MwSt
    EXEMPT: 0     // 0% MwSt
  }
} as const;

// Helper function to map country names to SevDesk country IDs
export function getCountryId(countryName: string): number {
  const countryMap: Record<string, number> = {
    'Germany': SEVDESK_CONSTANTS.COUNTRIES.GERMANY,
    'Deutschland': SEVDESK_CONSTANTS.COUNTRIES.GERMANY,
    'Austria': SEVDESK_CONSTANTS.COUNTRIES.AUSTRIA,
    'Österreich': SEVDESK_CONSTANTS.COUNTRIES.AUSTRIA,
    'Switzerland': SEVDESK_CONSTANTS.COUNTRIES.SWITZERLAND,
    'Schweiz': SEVDESK_CONSTANTS.COUNTRIES.SWITZERLAND,
    'France': SEVDESK_CONSTANTS.COUNTRIES.FRANCE,
    'Frankreich': SEVDESK_CONSTANTS.COUNTRIES.FRANCE,
    'Italy': SEVDESK_CONSTANTS.COUNTRIES.ITALY,
    'Italien': SEVDESK_CONSTANTS.COUNTRIES.ITALY,
    'Spain': SEVDESK_CONSTANTS.COUNTRIES.SPAIN,
    'Spanien': SEVDESK_CONSTANTS.COUNTRIES.SPAIN,
    'Netherlands': SEVDESK_CONSTANTS.COUNTRIES.NETHERLANDS,
    'Niederlande': SEVDESK_CONSTANTS.COUNTRIES.NETHERLANDS,
    'Belgium': SEVDESK_CONSTANTS.COUNTRIES.BELGIUM,
    'Belgien': SEVDESK_CONSTANTS.COUNTRIES.BELGIUM,
    'United Kingdom': SEVDESK_CONSTANTS.COUNTRIES.UNITED_KINGDOM,
    'UK': SEVDESK_CONSTANTS.COUNTRIES.UNITED_KINGDOM,
    'Vereinigtes Königreich': SEVDESK_CONSTANTS.COUNTRIES.UNITED_KINGDOM,
    'United States': SEVDESK_CONSTANTS.COUNTRIES.UNITED_STATES,
    'USA': SEVDESK_CONSTANTS.COUNTRIES.UNITED_STATES,
    'Vereinigte Staaten': SEVDESK_CONSTANTS.COUNTRIES.UNITED_STATES
  };
  
  return countryMap[countryName] || SEVDESK_CONSTANTS.COUNTRIES.GERMANY; // Default to Germany
}