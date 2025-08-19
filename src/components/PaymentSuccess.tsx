/**
 * PaymentSuccess Component
 * Success confirmation after successful payment and PDF generation
 */

import React from 'react';
import { PaymentResult } from '@/lib/paypal';

interface PaymentSuccessProps {
  isOpen: boolean;
  onClose: () => void;
  paymentResult: PaymentResult;
  onStartNewClaim: () => void;
}

export const PaymentSuccess: React.FC<PaymentSuccessProps> = ({
  isOpen,
  onClose,
  paymentResult,
  onStartNewClaim
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6 text-center">
          {/* Success Icon */}
          <div className="text-6xl mb-4">✅</div>
          
          {/* Success Message */}
          <h2 className="text-2xl font-bold text-green-600 mb-4">
            Payment Successful!
          </h2>
          
          <div className="text-gray-600 mb-6 space-y-2">
            <p>
              Your claim letter PDF has been generated and downloaded automatically.
            </p>
            <p className="text-sm">
              Order ID: <span className="font-mono text-xs">{paymentResult.orderID}</span>
            </p>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold text-blue-800 mb-2">Next Steps:</h3>
            <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
              <li>Check your Downloads folder for the PDF file</li>
              <li>Review the claim letter for accuracy</li>
              <li>Submit the letter to your airline</li>
              <li>Keep a copy for your records</li>
            </ol>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={onStartNewClaim}
              className="w-full bg-brand-navy text-white py-3 px-6 rounded-lg hover:bg-opacity-90 transition-colors font-medium"
            >
              Check Another Flight
            </button>
            
            <button
              onClick={onClose}
              className="w-full text-gray-600 py-2 px-6 rounded-lg hover:text-brand-navy transition-colors"
            >
              Close
            </button>
          </div>

          {/* Support Note */}
          <div className="mt-6 text-xs text-gray-500">
            <p>
              Need help? Contact our support team with your Order ID.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};