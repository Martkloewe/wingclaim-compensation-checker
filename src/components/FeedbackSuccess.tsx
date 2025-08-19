'use client';

import React from 'react';

interface FeedbackSuccessProps {
  onClose: () => void;
  onDownloadPDF: () => void;
  hasFreeReward: boolean;
  message: string;
}

export const FeedbackSuccess: React.FC<FeedbackSuccessProps> = ({
  onClose,
  onDownloadPDF,
  hasFreeReward,
  message
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <svg
                className="h-6 w-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Vielen Dank für Ihr Feedback!
            </h2>
            
            <p className="text-gray-600 mb-4">
              {message}
            </p>
            
            {hasFreeReward && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-5 w-5 text-yellow-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">
                      Kostenlose PDF-Belohnung verfügbar!
                    </h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      Als Dankeschön für Ihr wertvolles Feedback können Sie jetzt eine kostenlose PDF-Datei herunterladen.
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="space-y-3">
              {hasFreeReward && (
                <button
                  onClick={onDownloadPDF}
                  className="w-full px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition-colors font-medium"
                >
                  Kostenlose PDF herunterladen
                </button>
              )}
              
              <button
                onClick={onClose}
                className="w-full px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Schließen
              </button>
            </div>
            
            <div className="mt-4 text-xs text-gray-500">
              <p>
                Ihr Feedback hilft uns dabei, WingClaim zu verbessern und anderen Passagieren zu helfen.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};