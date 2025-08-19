/**
 * StepFour Component
 * Automatic distance calculation and display
 */

import React, { useEffect, useState } from 'react';
import { useWizardData } from '@/hooks/useWizardData';
import { useWizardNavigation } from '@/hooks/useWizardNavigation';
import { DistanceCalculator } from '@/services/distanceCalculator';
import { DistanceBand } from '@/types/flight';
import { CardSkeleton } from '@/components/LoadingSkeletons';
import { usePerformanceMonitoring } from '@/hooks/usePerformanceMonitoring';

export const StepFour: React.FC = () => {
  const { flightData, setDistance } = useWizardData();
  const { nextStep, previousStep } = useWizardNavigation();
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationError, setCalculationError] = useState<string | null>(null);
  const [calculatedDistance, setCalculatedDistance] = useState<number | null>(null);
  const [distanceBand, setDistanceBand] = useState<DistanceBand | null>(null);

  // Performance monitoring
  const { measureAsync, trackInteraction } = usePerformanceMonitoring('StepFour', {
    trackRender: true,
    trackInteractions: true,
  });

  // Check if we have the required data
  const hasRequiredData = flightData.departureAirport && flightData.arrivalAirport;

  useEffect(() => {
    if (hasRequiredData && !calculatedDistance) {
      calculateDistance();
    }
  }, [hasRequiredData, calculatedDistance]);

  const calculateDistance = async () => {
    if (!flightData.departureAirport || !flightData.arrivalAirport) {
      setCalculationError('Missing airport information');
      return;
    }

    setIsCalculating(true);
    setCalculationError(null);

    try {
      await measureAsync('distance-calculation', async () => {
        // Simulate a brief loading time for better UX
        await new Promise(resolve => setTimeout(resolve, 1000));

        const departureCoords = flightData.departureAirport!.coordinates;
        const arrivalCoords = flightData.arrivalAirport!.coordinates;

        // Validate coordinates
        if (!DistanceCalculator.validateCoordinates(departureCoords) || 
            !DistanceCalculator.validateCoordinates(arrivalCoords)) {
          throw new Error('Invalid airport coordinates');
        }

        const result = DistanceCalculator.calculateDistanceWithBand(
          departureCoords,
          arrivalCoords
        );

        setCalculatedDistance(result.distance);
        setDistanceBand(result.distanceBand);
        setDistance(result.distance);
      });
    } catch (error) {
      console.error('Distance calculation error:', error);
      setCalculationError('Failed to calculate flight distance. Please try again.');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleRetryCalculation = () => {
    setCalculatedDistance(null);
    setDistanceBand(null);
    setCalculationError(null);
    calculateDistance();
  };

  const handleContinue = () => {
    const endInteraction = trackInteraction('continue-to-rules');
    if (calculatedDistance !== null) {
      nextStep();
    }
    endInteraction();
  };

  const getDistanceBandDescription = (band: DistanceBand): string => {
    switch (band) {
      case DistanceBand.SHORT:
        return 'Short-haul flight (≤250 km)';
      case DistanceBand.MEDIUM:
        return 'Medium-haul flight (250-1,500 km)';
      case DistanceBand.LONG:
        return 'Long-haul flight (>1,500 km)';
      default:
        return '';
    }
  };

  const getDistanceBandIcon = (band: DistanceBand): string => {
    switch (band) {
      case DistanceBand.SHORT:
        return '🛩️';
      case DistanceBand.MEDIUM:
        return '✈️';
      case DistanceBand.LONG:
        return '🛫';
      default:
        return '✈️';
    }
  };

  if (!hasRequiredData) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center py-8">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-brand-navy mb-4">
            Missing Flight Information
          </h2>
          <p className="text-gray-600 mb-6">
            We need your departure and arrival airports to calculate the flight distance.
          </p>
          <button
            onClick={previousStep}
            className="bg-brand-navy text-white px-6 py-3 rounded-lg hover:bg-opacity-90 transition-colors font-medium"
          >
            ← Back to Complete Flight Details
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-brand-navy mb-2">
          Flight Distance Calculation
        </h2>
        <p className="text-gray-600">
          We're calculating the distance between your departure and arrival airports to determine compensation eligibility.
        </p>
      </div>

      <div className="space-y-6">
        {/* Flight Route Display */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-brand-navy mb-4">Flight Route</h3>
          <div className="flex items-center justify-between">
            <div className="text-center">
              <div className="text-2xl font-bold text-brand-navy">
                {flightData.departureAirport.iataCode}
              </div>
              <div className="text-sm text-gray-600">
                {flightData.departureAirport.city}
              </div>
              <div className="text-xs text-gray-500">
                {flightData.departureAirport.name}
              </div>
            </div>
            
            <div className="flex-1 mx-6">
              <div className="relative">
                <div className="h-0.5 bg-gray-300"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2">
                  ✈️
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-brand-navy">
                {flightData.arrivalAirport.iataCode}
              </div>
              <div className="text-sm text-gray-600">
                {flightData.arrivalAirport.city}
              </div>
              <div className="text-xs text-gray-500">
                {flightData.arrivalAirport.name}
              </div>
            </div>
          </div>
        </div>

        {/* Calculation Status */}
        {isCalculating && (
          <CardSkeleton lines={4} />
        )}

        {/* Calculation Error */}
        {calculationError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <div className="text-4xl mb-4">❌</div>
            <h3 className="text-lg font-semibold text-red-800 mb-2">
              Calculation Error
            </h3>
            <p className="text-red-600 mb-4">{calculationError}</p>
            <button
              onClick={handleRetryCalculation}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Calculation Results */}
        {calculatedDistance !== null && distanceBand && !isCalculating && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <div className="text-center mb-6">
              <div className="text-4xl mb-4">{getDistanceBandIcon(distanceBand)}</div>
              <h3 className="text-2xl font-bold text-green-800 mb-2">
                Distance Calculated Successfully
              </h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-brand-navy mb-2">
                  {calculatedDistance.toLocaleString()} km
                </div>
                <div className="text-sm text-gray-600">
                  Great-circle distance
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-semibold text-brand-navy mb-2">
                  {getDistanceBandDescription(distanceBand)}
                </div>
                <div className="text-sm text-gray-600">
                  Distance category for compensation
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">
                Why Distance Matters
              </h4>
              <p className="text-blue-700 text-sm">
                Flight distance determines compensation amounts under EU261 and UK261 regulations. 
                Different distance bands have different compensation thresholds and amounts.
              </p>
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
          ← Back to Additional Details
        </button>
        
        <button
          onClick={handleContinue}
          disabled={calculatedDistance === null || isCalculating}
          className={`px-6 py-3 rounded-lg font-medium transition-colors ${
            calculatedDistance !== null && !isCalculating
              ? 'bg-brand-navy text-white hover:bg-opacity-90'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Continue to Rules Application →
        </button>
      </div>
    </div>
  );
};