/**
 * WizardContainer Component
 * Main container managing step progression and wizard state
 */

import React, { Suspense } from 'react';
import { StepIndicator } from './StepIndicator';
import { useWizardNavigation } from '@/hooks/useWizardNavigation';
import { WizardErrorBoundary } from '@/components/WizardErrorBoundary';
import { OfflineErrorBoundary } from '@/components/OfflineErrorBoundary';
import { useWizardContext } from '@/contexts/WizardContext';
import { useFormRecovery } from '@/hooks/useFormRecovery';

// Lazy load wizard steps for better performance
const StepOne = React.lazy(() => import('./StepOne').then(module => ({ default: module.StepOne })));
const StepTwo = React.lazy(() => import('./StepTwo').then(module => ({ default: module.StepTwo })));
const StepThree = React.lazy(() => import('./StepThree').then(module => ({ default: module.StepThree })));
const StepFour = React.lazy(() => import('./StepFour').then(module => ({ default: module.StepFour })));
const StepFive = React.lazy(() => import('./StepFive').then(module => ({ default: module.StepFive })));
const StepSix = React.lazy(() => import('./StepSix').then(module => ({ default: module.StepSix })));

// Loading skeleton component for wizard steps
const StepLoadingSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow-lg p-8 animate-pulse">
    <div className="space-y-6">
      <div className="h-6 bg-gray-200 rounded w-3/4"></div>
      <div className="space-y-4">
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        <div className="h-10 bg-gray-200 rounded w-full"></div>
      </div>
      <div className="flex justify-between pt-6">
        <div className="h-10 bg-gray-200 rounded w-20"></div>
        <div className="h-10 bg-gray-200 rounded w-20"></div>
      </div>
    </div>
  </div>
);

export const WizardContainer: React.FC = () => {
  const { currentStep } = useWizardNavigation();
  const { state, dispatch } = useWizardContext();
  
  // Form recovery for wizard data
  const { hasRecoveryData, loadFormData, clearFormData } = useFormRecovery(
    state.flightData,
    {
      formId: 'wizard',
      autoSave: true,
      saveInterval: 3000, // Save every 3 seconds
    }
  );

  const handleRecoverData = React.useCallback(() => {
    try {
      dispatch({ type: 'SET_RECOVERING', payload: true });
      
      const recoveredData = loadFormData();
      if (recoveredData) {
        dispatch({ 
          type: 'UPDATE_FLIGHT_DATA', 
          payload: recoveredData 
        });
      }
      
      setTimeout(() => {
        dispatch({ type: 'SET_RECOVERING', payload: false });
      }, 1000);
    } catch (error) {
      console.error('Failed to recover wizard data:', error);
      dispatch({ type: 'SET_RECOVERING', payload: false });
    }
  }, [dispatch, loadFormData]);

  const handleWizardError = React.useCallback((error: Error) => {
    dispatch({ type: 'SET_LAST_ERROR', payload: error });
    dispatch({ type: 'INCREMENT_RETRY_COUNT' });
  }, [dispatch]);

  const renderCurrentStep = () => {
    const StepComponent = React.useMemo(() => {
      switch (currentStep) {
        case 1:
          return StepOne;
        case 2:
          return StepTwo;
        case 3:
          return StepThree;
        case 4:
          return StepFour;
        case 5:
          return StepFive;
        case 6:
          return StepSix;
        default:
          return () => (
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="text-center py-16">
                <h2 className="text-xl font-semibold text-brand-navy mb-4">
                  Invalid Step
                </h2>
                <p className="text-gray-600">
                  Please return to step 1.
                </p>
              </div>
            </div>
          );
      }
    }, [currentStep]);

    return (
      <Suspense fallback={<StepLoadingSkeleton />}>
        <StepComponent />
      </Suspense>
    );
  };

  return (
    <OfflineErrorBoundary>
      <WizardErrorBoundary 
        onError={handleWizardError}
        onRecoverData={handleRecoverData}
      >
        <div className="min-h-screen bg-gray-50">
          <div className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-brand-navy mb-4">
                  Flight Compensation Claim Wizard
                </h1>
                <p className="text-gray-600">
                  Check your eligibility for flight compensation under international regulations
                </p>
              </div>
              
              {/* Show recovery notification if data is available */}
              {hasRecoveryData() && !state.isRecovering && (
                <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <svg
                        className="h-5 w-5 text-blue-400 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p className="text-blue-700 text-sm">
                        Gespeicherte Daten gefunden. Möchten Sie Ihre vorherigen Eingaben wiederherstellen?
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleRecoverData}
                        className="text-blue-700 hover:text-blue-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded px-2 py-1"
                      >
                        Wiederherstellen
                      </button>
                      <button
                        onClick={clearFormData}
                        className="text-gray-500 hover:text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 rounded px-2 py-1"
                      >
                        Verwerfen
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Show recovery in progress */}
              {state.isRecovering && (
                <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6">
                  <div className="flex items-center">
                    <svg
                      className="animate-spin h-5 w-5 text-green-400 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      />
                    </svg>
                    <p className="text-green-700 text-sm">
                      Daten werden wiederhergestellt...
                    </p>
                  </div>
                </div>
              )}
              
              <StepIndicator currentStep={currentStep} />
              
              {renderCurrentStep()}
            </div>
          </div>
        </div>
      </WizardErrorBoundary>
    </OfflineErrorBoundary>
  );
};