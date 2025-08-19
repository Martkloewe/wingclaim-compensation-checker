/**
 * StepSix Component
 * Final results display with compensation summary and PDF purchase option
 */

import React, { useState } from 'react';
import { useWizardData } from '@/hooks/useWizardData';
import { useWizardNavigation } from '@/hooks/useWizardNavigation';
import { CompensationLaw, DistanceBand } from '@/types/flight';
import { PaymentModal } from '@/components/PaymentModal';
import { generatePDF } from '@/services/pdfGenerator';

export const StepSix: React.FC = () => {
  const { flightData, distance, applicableLaw, eligibilityResult } = useWizardData();
  const { previousStep } = useWizardNavigation();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Check if we have all required data
  const hasCompleteData = flightData.departureAirport && 
                         flightData.arrivalAirport && 
                         flightData.airline && 
                         flightData.problemType &&
                         distance &&
                         applicableLaw &&
                         eligibilityResult;

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getDistanceBandDescription = (band?: DistanceBand): string => {
    switch (band) {
      case DistanceBand.SHORT:
        return 'Short-haul (≤250 km)';
      case DistanceBand.MEDIUM:
        return 'Medium-haul (250-1,500 km)';
      case DistanceBand.LONG:
        return 'Long-haul (>1,500 km)';
      default:
        return 'Unknown distance';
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

  const handlePurchasePDF = () => {
    setPaymentError(null);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = async () => {
    setIsPaymentModalOpen(false);
    setIsGeneratingPDF(true);
    
    try {
      // Generate PDF with flight data
      const pdfBytes = await generatePDF({
        flightData,
        distance,
        applicableLaw,
        eligibilityResult
      });

      // Create download link
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `wingclaim-compensation-letter-${flightData.airline?.iataCode || 'flight'}-${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      // Show success message
      alert('Payment successful! Your claim letter PDF has been downloaded.');
    } catch (error) {
      console.error('PDF generation failed:', error);
      setPaymentError('Failed to generate PDF. Please contact support.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handlePaymentClose = () => {
    setIsPaymentModalOpen(false);
    setPaymentError(null);
  };

  const handleStartNewClaim = () => {
    // Reset wizard and start over
    window.location.href = '/';
  };

  if (!hasCompleteData) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center py-8">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-brand-navy mb-4">
            Incomplete Analysis
          </h2>
          <p className="text-gray-600 mb-6">
            We need to complete the full analysis before showing results.
          </p>
          <button
            onClick={previousStep}
            className="bg-brand-navy text-white px-6 py-3 rounded-lg hover:bg-opacity-90 transition-colors font-medium"
          >
            ← Back to Complete Analysis
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="mb-8">
        <div className="text-center mb-6">
          <div className="text-6xl mb-4">
            {eligibilityResult.eligible ? '🎉' : '📋'}
          </div>
          <h2 className="text-3xl font-bold text-brand-navy mb-2">
            Your Compensation Analysis
          </h2>
          <p className="text-gray-600">
            Complete analysis of your flight compensation claim
          </p>
        </div>

        {/* Main Result Card */}
        <div className={`border-2 rounded-xl p-8 mb-8 ${
          eligibilityResult.eligible 
            ? 'border-green-300 bg-green-50' 
            : 'border-yellow-300 bg-yellow-50'
        }`}>
          <div className="text-center mb-6">
            <h3 className={`text-2xl font-bold mb-4 ${
              eligibilityResult.eligible ? 'text-green-800' : 'text-yellow-800'
            }`}>
              {eligibilityResult.eligible ? 'You Are Eligible for Compensation!' : 'Analysis Complete'}
            </h3>
            
            {eligibilityResult.eligible && eligibilityResult.compensationAmount && (
              <div className="mb-4">
                <div className="text-5xl font-bold text-brand-navy mb-2">
                  {eligibilityResult.compensationAmount.toLocaleString()} {eligibilityResult.currency}
                </div>
                <div className="text-lg text-gray-600">
                  Estimated compensation amount
                </div>
              </div>
            )}
          </div>

          <div className={`bg-white rounded-lg p-6 ${
            eligibilityResult.eligible ? 'border border-green-200' : 'border border-yellow-200'
          }`}>
            <h4 className={`font-semibold mb-3 ${
              eligibilityResult.eligible ? 'text-green-800' : 'text-yellow-800'
            }`}>
              Analysis Summary
            </h4>
            <p className={`text-sm leading-relaxed ${
              eligibilityResult.eligible ? 'text-green-700' : 'text-yellow-700'
            }`}>
              {eligibilityResult.reasoning}
            </p>
          </div>
        </div>

        {/* Flight Details Summary */}
        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-brand-navy mb-4">Flight Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div>
                <div className="text-sm text-gray-500">Route</div>
                <div className="font-semibold">
                  {flightData.departureAirport.city} ({flightData.departureAirport.iataCode}) → {' '}
                  {flightData.arrivalAirport.city} ({flightData.arrivalAirport.iataCode})
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Airline</div>
                <div className="font-semibold">{flightData.airline.name}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Flight Date</div>
                <div className="font-semibold">
                  {flightData.flightDate ? formatDate(flightData.flightDate) : 'Not specified'}
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <div className="text-sm text-gray-500">Problem Type</div>
                <div className="font-semibold capitalize">
                  {flightData.problemType?.replace('-', ' ')}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Distance</div>
                <div className="font-semibold">
                  {distance.toLocaleString()} km ({getDistanceBandDescription(eligibilityResult.distanceBand)})
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Applicable Law</div>
                <div className="font-semibold flex items-center">
                  <span className="mr-2">{getLawIcon(applicableLaw)}</span>
                  {applicableLaw}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Details */}
        {flightData.additionalDetails && Object.keys(flightData.additionalDetails).length > 0 && (
          <div className="bg-blue-50 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-blue-800 mb-4">Additional Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {flightData.additionalDetails.delayDuration !== undefined && (
                <div>
                  <div className="text-blue-600">Delay Duration</div>
                  <div className="font-semibold">{flightData.additionalDetails.delayDuration} hours</div>
                </div>
              )}
              {flightData.additionalDetails.foodHotelProvided !== undefined && (
                <div>
                  <div className="text-blue-600">Food/Hotel Provided</div>
                  <div className="font-semibold">
                    {flightData.additionalDetails.foodHotelProvided ? 'Yes' : 'No'}
                  </div>
                </div>
              )}
              {flightData.additionalDetails.baggageDelayDays !== undefined && (
                <div>
                  <div className="text-blue-600">Baggage Delay</div>
                  <div className="font-semibold">{flightData.additionalDetails.baggageDelayDays} days</div>
                </div>
              )}
              {flightData.additionalDetails.advanceNotice !== undefined && (
                <div>
                  <div className="text-blue-600">Advance Notice</div>
                  <div className="font-semibold">{flightData.additionalDetails.advanceNotice} days</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Extraordinary Circumstances Disclaimer */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-orange-800 mb-3">
            ⚠️ Important Disclaimer
          </h3>
          <p className="text-orange-700 text-sm leading-relaxed">
            This analysis is based on the information provided and standard compensation regulations. 
            Airlines may deny compensation claims citing "extraordinary circumstances" such as severe weather, 
            air traffic control strikes, or security issues. Our professional claim letter addresses these 
            common defenses and maximizes your chances of success.
          </p>
        </div>

        {/* Payment Error Display */}
        {paymentError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <div className="text-red-600 mr-2">❌</div>
              <p className="text-red-700 text-sm">{paymentError}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-4">
          <div className="bg-brand-navy rounded-lg p-6 text-white text-center">
            <h3 className="text-xl font-semibold mb-3">
              Get Your Professional Claim Letter
            </h3>
            <p className="text-gray-200 mb-4 text-sm">
              Our legally-formatted claim letter includes all your flight details, applicable regulations, 
              and addresses common airline defenses. Professionally written to maximize your success rate.
            </p>
            <div className="flex items-center justify-center mb-4">
              <div className="text-3xl font-bold">€3.99</div>
              <div className="ml-2 text-gray-300">
                <div className="text-sm">One-time payment</div>
                <div className="text-xs">Instant PDF download</div>
              </div>
            </div>
            <button
              onClick={handlePurchasePDF}
              disabled={isGeneratingPDF}
              className="bg-brand-yellow text-brand-navy px-8 py-3 rounded-lg font-semibold text-lg hover:bg-yellow-400 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGeneratingPDF ? 'Generating PDF...' : 'Purchase Claim Letter PDF'}
            </button>
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={previousStep}
              className="text-gray-600 hover:text-brand-navy transition-colors"
            >
              ← Back to Rules Analysis
            </button>
            
            <button
              onClick={handleStartNewClaim}
              className="text-brand-navy hover:underline"
            >
              Check Another Flight →
            </button>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={handlePaymentClose}
        onSuccess={handlePaymentSuccess}
        amount={399} // €3.99 in cents
        currency="EUR"
      />
    </div>
  );
};