/**
 * StepFive Component
 * Rules engine application and law determination
 */

import React, { useEffect, useState } from 'react';
import { useWizardData } from '@/hooks/useWizardData';
import { useWizardNavigation } from '@/hooks/useWizardNavigation';
import { CompensationRulesEngine } from '@/services/compensationRulesEngine';
import { CompensationLaw, EligibilityResult } from '@/types/flight';

export const StepFive: React.FC = () => {
  const { flightData, distance, setApplicableLaw, setEligibilityResult } = useWizardData();
  const { nextStep, previousStep } = useWizardNavigation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingError, setProcessingError] = useState<string | null>(null);
  const [applicableLaw, setLocalApplicableLaw] = useState<CompensationLaw | null>(null);
  const [eligibilityResult, setLocalEligibilityResult] = useState<EligibilityResult | null>(null);

  // Check if we have the required data
  const hasRequiredData = flightData.departureAirport && 
                         flightData.arrivalAirport && 
                         flightData.airline && 
                         flightData.problemType &&
                         distance;

  useEffect(() => {
    if (hasRequiredData && !eligibilityResult) {
      processRulesEngine();
    }
  }, [hasRequiredData, eligibilityResult]);

  const processRulesEngine = async () => {
    if (!hasRequiredData) {
      setProcessingError('Missing required flight information');
      return;
    }

    setIsProcessing(true);
    setProcessingError(null);

    try {
      // Simulate processing time for better UX
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Determine applicable law
      const route = {
        departure: flightData.departureAirport!,
        arrival: flightData.arrivalAirport!,
        distance: distance!
      };

      const determinedLaw = CompensationRulesEngine.determineApplicableLaw(
        flightData.airline!,
        route
      );

      setLocalApplicableLaw(determinedLaw);
      setApplicableLaw(determinedLaw);

      // Calculate compensation
      const completeFlightData = {
        ...flightData,
        distance,
        applicableLaw: determinedLaw
      };

      const result = CompensationRulesEngine.calculateCompensation(completeFlightData);
      
      setLocalEligibilityResult(result);
      setEligibilityResult(result);

    } catch (error) {
      console.error('Rules engine processing error:', error);
      setProcessingError('Failed to process compensation rules. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetryProcessing = () => {
    setLocalApplicableLaw(null);
    setLocalEligibilityResult(null);
    setProcessingError(null);
    processRulesEngine();
  };

  const handleContinue = () => {
    if (eligibilityResult) {
      nextStep();
    }
  };

  const getLawDescription = (law: CompensationLaw): string => {
    switch (law) {
      case CompensationLaw.EU261:
        return 'European Union Regulation 261/2004 - Comprehensive passenger rights for EU flights';
      case CompensationLaw.UK261:
        return 'UK Regulation 261 - UK passenger rights following Brexit';
      case CompensationLaw.MONTREAL:
        return 'Montreal Convention - International treaty for aviation liability';
      case CompensationLaw.US_DOT:
        return 'US Department of Transportation - American aviation consumer protection';
      default:
        return 'Unknown regulation';
    }
  };

  const getLawIcon = (law: CompensationLaw): string => {
    switch (law) {
      case CompensationLaw.EU261:
        return '🇪🇺';
      case CompensationLaw.UK261:
        return '🇬🇧';
      case CompensationLaw.MONTREAL:
        return '🌍';
      case CompensationLaw.US_DOT:
        return '🇺🇸';
      default:
        return '⚖️';
    }
  };

  if (!hasRequiredData) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center py-8">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-brand-navy mb-4">
            Incomplete Information
          </h2>
          <p className="text-gray-600 mb-6">
            We need complete flight information to determine applicable compensation laws.
          </p>
          <button
            onClick={previousStep}
            className="bg-brand-navy text-white px-6 py-3 rounded-lg hover:bg-opacity-90 transition-colors font-medium"
          >
            ← Back to Complete Information
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-brand-navy mb-2">
          Compensation Rules Analysis
        </h2>
        <p className="text-gray-600">
          We're analyzing your flight details to determine which compensation laws apply and calculate your eligibility.
        </p>
      </div>

      <div className="space-y-6">
        {/* Flight Summary */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-brand-navy mb-4">Flight Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-500">Route</div>
              <div className="font-semibold">
                {flightData.departureAirport?.iataCode} → {flightData.arrivalAirport?.iataCode}
              </div>
            </div>
            <div>
              <div className="text-gray-500">Airline</div>
              <div className="font-semibold">{flightData.airline?.name}</div>
            </div>
            <div>
              <div className="text-gray-500">Distance</div>
              <div className="font-semibold">{distance?.toLocaleString()} km</div>
            </div>
            <div>
              <div className="text-gray-500">Problem</div>
              <div className="font-semibold capitalize">{flightData.problemType?.replace('-', ' ')}</div>
            </div>
          </div>
        </div>

        {/* Processing Status */}
        {isProcessing && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-navy mb-4"></div>
            <h3 className="text-lg font-semibold text-brand-navy mb-2">
              Analyzing Compensation Rules...
            </h3>
            <p className="text-gray-600">
              Determining applicable laws and calculating your compensation eligibility
            </p>
          </div>
        )}

        {/* Processing Error */}
        {processingError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <div className="text-4xl mb-4">❌</div>
            <h3 className="text-lg font-semibold text-red-800 mb-2">
              Processing Error
            </h3>
            <p className="text-red-600 mb-4">{processingError}</p>
            <button
              onClick={handleRetryProcessing}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Results */}
        {applicableLaw && eligibilityResult && !isProcessing && (
          <div className="space-y-6">
            {/* Applicable Law */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="text-center mb-4">
                <div className="text-4xl mb-2">{getLawIcon(applicableLaw)}</div>
                <h3 className="text-xl font-bold text-blue-800 mb-2">
                  Applicable Law Determined
                </h3>
                <div className="text-lg font-semibold text-brand-navy">
                  {applicableLaw}
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-4">
                <p className="text-blue-700 text-sm">
                  {getLawDescription(applicableLaw)}
                </p>
              </div>
            </div>

            {/* Eligibility Result */}
            <div className={`border rounded-lg p-6 ${
              eligibilityResult.eligible 
                ? 'bg-green-50 border-green-200' 
                : 'bg-yellow-50 border-yellow-200'
            }`}>
              <div className="text-center mb-4">
                <div className="text-4xl mb-2">
                  {eligibilityResult.eligible ? '✅' : '⚠️'}
                </div>
                <h3 className={`text-xl font-bold mb-2 ${
                  eligibilityResult.eligible ? 'text-green-800' : 'text-yellow-800'
                }`}>
                  {eligibilityResult.eligible ? 'Compensation Eligible' : 'Not Eligible for Compensation'}
                </h3>
              </div>

              {eligibilityResult.eligible && eligibilityResult.compensationAmount && (
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-brand-navy mb-2">
                    {eligibilityResult.compensationAmount.toLocaleString()} {eligibilityResult.currency}
                  </div>
                  <div className="text-sm text-gray-600">
                    Estimated compensation amount
                  </div>
                </div>
              )}

              <div className="bg-white rounded-lg p-4">
                <h4 className={`font-semibold mb-2 ${
                  eligibilityResult.eligible ? 'text-green-800' : 'text-yellow-800'
                }`}>
                  Analysis Details
                </h4>
                <p className={`text-sm ${
                  eligibilityResult.eligible ? 'text-green-700' : 'text-yellow-700'
                }`}>
                  {eligibilityResult.reasoning}
                </p>
              </div>

              {!eligibilityResult.eligible && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-800 mb-2">
                    Still Worth Checking
                  </h4>
                  <p className="text-blue-700 text-sm">
                    Even if automatic compensation isn't available, you may still have rights to refunds, 
                    rebooking, or care provisions. Our professional claim letter can help you pursue all available options.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center pt-6">
        <button
          onClick={previousStep}
          className="text-gray-600 hover:text-brand-navy transition-colors"
        >
          ← Back to Distance Calculation
        </button>
        
        <button
          onClick={handleContinue}
          disabled={!eligibilityResult || isProcessing}
          className={`px-6 py-3 rounded-lg font-medium transition-colors ${
            eligibilityResult && !isProcessing
              ? 'bg-brand-navy text-white hover:bg-opacity-90'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Continue to Results →
        </button>
      </div>
    </div>
  );
};