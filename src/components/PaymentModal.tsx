/**
 * PaymentModal Component
 * Handles PayPal payment processing for PDF purchase
 */

import React, { useState } from 'react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { PaymentErrorBoundary } from './PaymentErrorBoundary';
import { useErrorHandler } from '@/hooks/useErrorHandler';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  amount: number; // in cents
  currency: string;
  customerEmail?: string;
}

interface PayPalOrderData {
  orderID: string;
}

interface PayPalOnApproveData {
  orderID: string;
  payerID?: string;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  amount,
  currency,
  customerEmail
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [email, setEmail] = useState(customerEmail || '');
  const { isOffline } = useOnlineStatus();
  const { 
    error, 
    userMessage, 
    retryCount, 
    handleError, 
    retry, 
    clearError 
  } = useErrorHandler({
    defaultContext: {
      component: 'PaymentModal',
      action: 'payment_processing',
    },
  });

  if (!isOpen) return null;

  const paypalOptions = {
    clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || 'AaAJK5c-pUPVHSVcHPZAJ1OA3JTroaJlRd26sRQkMkmX4yFgKTAX7wQoSrmvAbjd1jhPS7rCVTRECSGX',
    currency: currency,
    intent: 'capture'
  };

  const createOrder = (data: any, actions: any) => {
    return actions.order.create({
      purchase_units: [
        {
          amount: {
            value: (amount / 100).toFixed(2), // Convert cents to euros
            currency_code: currency
          },
          description: 'WingClaim Professional Claim Letter PDF'
        }
      ],
      application_context: {
        shipping_preference: 'NO_SHIPPING'
      }
    });
  };

  const onApprove = async (data: PayPalOnApproveData, actions: any) => {
    setIsProcessing(true);
    clearError();

    try {
      await retry(async () => {
        const order = await actions.order.capture();
        
        // Send payment confirmation to our backend
        const response = await fetch('/api/paypal-webhook', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderID: data.orderID,
            payerID: data.payerID,
            customerEmail: email,
            order: order
          }),
        });

        if (!response.ok) {
          throw new Error(`Payment confirmation failed: ${response.status} ${response.statusText}`);
        }

        return response;
      });

      onSuccess();
    } catch (err) {
      console.error('PayPal payment error:', err);
      await handleError(err as Error, {
        action: 'paypal_payment',
        additionalData: {
          orderID: data.orderID,
          payerID: data.payerID,
          email,
        },
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const onError = async (err: any) => {
    console.error('PayPal error:', err);
    await handleError(new Error(`PayPal error: ${err.message || 'Unknown PayPal error'}`), {
      action: 'paypal_error',
      additionalData: { paypalError: err },
    });
  };

  const onCancel = (data: any) => {
    console.log('PayPal payment cancelled:', data);
    // Don't treat cancellation as an error, just clear any existing errors
    clearError();
  };

  const handleRetry = () => {
    clearError();
    setIsProcessing(false);
  };

  return (
    <PaymentErrorBoundary onRetryPayment={handleRetry}>
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" 
        role="dialog" 
        aria-modal="true" 
        aria-labelledby="payment-modal-title"
      >
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900" id="payment-modal-title">
              Purchase Claim Letter
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2 rounded-md p-1"
              disabled={isProcessing}
              aria-label="Close payment modal"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Professional Claim Letter PDF</span>
                <span className="font-semibold">€{(amount / 100).toFixed(2)}</span>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Instant download after successful payment
              </p>
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address (for receipt) *
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-navy focus:border-transparent"
              placeholder="your@email.com"
              disabled={isProcessing}
              aria-describedby="email-help"
              aria-invalid="false"
            />
            <p className="text-sm text-gray-500 mt-1" id="email-help">
              We'll send your receipt and PDF download link to this email address
            </p>
          </div>

          {isOffline && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4" role="alert">
              <p className="text-yellow-700 text-sm">
                Sie sind offline. Zahlungen sind nicht möglich. Bitte stellen Sie eine Internetverbindung her.
              </p>
            </div>
          )}

          {userMessage && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4" role="alert" aria-live="polite">
              <p className="text-red-600 text-sm">{userMessage}</p>
              {retryCount > 0 && retryCount < 3 && (
                <button
                  onClick={handleRetry}
                  className="mt-2 text-sm text-red-700 hover:text-red-900 underline focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded-md"
                >
                  Erneut versuchen
                </button>
              )}
            </div>
          )}

          {isProcessing && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4" role="status" aria-live="polite">
              <p className="text-blue-600 text-sm">Processing payment...</p>
            </div>
          )}

          <div className="mb-4">
            {isOffline ? (
              <div className="bg-gray-100 rounded-lg p-4 text-center">
                <p className="text-gray-600 text-sm">
                  Zahlung nicht verfügbar (offline)
                </p>
              </div>
            ) : (
              <PayPalScriptProvider options={paypalOptions}>
                <PayPalButtons
                  createOrder={createOrder}
                  onApprove={onApprove}
                  onError={onError}
                  onCancel={onCancel}
                  disabled={!email || isProcessing}
                  style={{
                    layout: 'vertical',
                    color: 'blue',
                    shape: 'rect',
                    label: 'paypal'
                  }}
                />
              </PayPalScriptProvider>
            )}
          </div>

          <div className="text-center">
            <button
              onClick={onClose}
              className="text-gray-600 hover:text-gray-800 transition-colors text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2 rounded-md px-2 py-1"
              disabled={isProcessing}
            >
              Cancel
            </button>
          </div>
          </div>
        </div>
      </div>
    </PaymentErrorBoundary>
  );
};