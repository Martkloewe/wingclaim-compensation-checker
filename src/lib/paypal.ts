/**
 * PayPal Configuration
 * Configuration for PayPal payment processing
 */

export const PAYPAL_CONFIG = {
  clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || 'test',
  currency: 'EUR',
  intent: 'capture',
  // Use sandbox for development, live for production
  environment: process.env.NODE_ENV === 'production' ? 'live' : 'sandbox'
} as const;

export const PDF_PRICE = 3.99;

export interface PayPalOrderData {
  orderID: string;
  payerID?: string;
  paymentID?: string;
}

export interface PaymentResult {
  success: boolean;
  orderID?: string;
  error?: string;
}