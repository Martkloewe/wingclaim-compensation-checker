/**
 * PayPal Configuration Tests
 * Tests for PayPal configuration and utility functions
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { PAYPAL_CONFIG, PDF_PRICE, PaymentResult } from '@/lib/paypal';

describe('PayPal Configuration', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('has correct default configuration', () => {
    expect(PAYPAL_CONFIG.currency).toBe('EUR');
    expect(PAYPAL_CONFIG.intent).toBe('capture');
    expect(PDF_PRICE).toBe(3.99);
  });

  it('uses test client ID when not in production', () => {
    process.env.NODE_ENV = 'development';
    process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID = undefined;
    
    expect(PAYPAL_CONFIG.clientId).toBe('test');
  });

  it('uses sandbox environment in development', () => {
    process.env.NODE_ENV = 'development';
    
    expect(PAYPAL_CONFIG.environment).toBe('sandbox');
  });

  it('uses live environment in production', () => {
    process.env.NODE_ENV = 'production';
    
    expect(PAYPAL_CONFIG.environment).toBe('live');
  });

  it('uses provided client ID when available', () => {
    process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID = 'test-client-id';
    
    // Re-import to get updated config
    const { PAYPAL_CONFIG: updatedConfig } = require('@/lib/paypal');
    expect(updatedConfig.clientId).toBe('test-client-id');
  });
});

describe('PaymentResult Interface', () => {
  it('accepts valid success result', () => {
    const result: PaymentResult = {
      success: true,
      orderID: 'test-order-123'
    };

    expect(result.success).toBe(true);
    expect(result.orderID).toBe('test-order-123');
    expect(result.error).toBeUndefined();
  });

  it('accepts valid error result', () => {
    const result: PaymentResult = {
      success: false,
      error: 'Payment failed'
    };

    expect(result.success).toBe(false);
    expect(result.error).toBe('Payment failed');
    expect(result.orderID).toBeUndefined();
  });

  it('accepts result with both orderID and error', () => {
    const result: PaymentResult = {
      success: false,
      orderID: 'failed-order-123',
      error: 'Payment processing failed'
    };

    expect(result.success).toBe(false);
    expect(result.orderID).toBe('failed-order-123');
    expect(result.error).toBe('Payment processing failed');
  });
});