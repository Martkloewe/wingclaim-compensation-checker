/**
 * StepOne Component
 * Flight details input form with autocomplete fields and date picker
 */

import React, { useState, useEffect } from 'react';
import { AirportAutocomplete } from '../AirportAutocomplete';
import { AirlineAutocomplete } from '../AirlineAutocomplete';
import { DatePicker } from './DatePicker';
import { FeedbackForm } from '../FeedbackForm';
import { FeedbackSuccess } from '../FeedbackSuccess';
import { useWizardData } from '@/hooks/useWizardData';
import { useWizardValidation } from '@/hooks/useWizardValidation';
import { useWizardNavigation } from '@/hooks/useWizardNavigation';
import { Airport, Airline } from '@/types/flight';
import { PDFGenerator } from '@/services/pdfGenerator';

export const StepOne: React.FC = () => {
  const { flightData, setDepartureAirport, setArrivalAirport, setFlightDate, setAirline } = useWizardData();
  const { validateStep1, getError, clearError } = useWizardValidation();
  const { nextStep } = useWizardNavigation();
  
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [showFeedbackSuccess, setShowFeedbackSuccess] = useState(false);
  const [feedbackResult, setFeedbackResult] = useState<{hasFreeReward: boolean, message: string}>({
    hasFreeReward: false,
    message: ''
  });
  const [missingAirportTerm, setMissingAirportTerm] = useState('');

  const handleDepartureAirportChange = (airport: Airport | null) => {
    if (airport) {
      setDepartureAirport(airport);
      clearError('departureAirport');
    }
  };

  const handleArrivalAirportChange = (airport: Airport | null) => {
    if (airport) {
      setArrivalAirport(airport);
      clearError('arrivalAirport');
    }
  };

  const handleFlightDateChange = (date: Date | null) => {
    if (date) {
      setFlightDate(date);
      clearError('flightDate');
    }
  };

  const handleAirlineChange = (airline: Airline | null) => {
    if (airline) {
      setAirline(airline);
      clearError('airline');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateStep1()) {
      nextStep();
    }
  };

  // Handle airport not found event
  useEffect(() => {
    const handleAirportNotFound = (event: CustomEvent) => {
      setMissingAirportTerm(event.detail.searchTerm);
      setShowFeedbackForm(true);
    };

    document.addEventListener('airport-not-found', handleAirportNotFound as EventListener);
    
    return () => {
      document.removeEventListener('airport-not-found', handleAirportNotFound as EventListener);
    };
  }, []);

  const handleFeedbackSuccess = (hasFreeReward: boolean, message: string) => {
    setFeedbackResult({ hasFreeReward, message });
    setShowFeedbackForm(false);
    setShowFeedbackSuccess(true);
  };

  const handleDownloadFreePDF = async () => {
    try {
      // Create a sample flight data for the free PDF
      const sampleFlightData = {
        departureAirport: { name: 'Sample Airport', iataCode: 'XXX', city: 'Sample City', country: 'Sample Country' },
        arrivalAirport: { name: 'Sample Airport', iataCode: 'YYY', city: 'Sample City', country: 'Sample Country' },
        flightDate: new Date(),
        airline: { name: 'Sample Airline', iataCode: 'XX' },
        problemType: 'delay' as const,
        additionalDetails: { delayDuration: 3 },
        distance: 1000,
        applicableLaw: 'EU261' as const,
        eligibility: {
          eligible: true,
          compensationAmount: 250,
          currency: 'EUR',
          reasoning: 'Sample compensation claim for feedback reward',
          distanceBand: 'medium' as const
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(sampleFlightData);
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = 'wingclaim-feedback-reward.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setShowFeedbackSuccess(false);
    } catch (error) {
      console.error('Fehler beim Generieren der kostenlosen PDF:', error);
      alert('Fehler beim Generieren der PDF. Bitte versuchen Sie es später erneut.');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8" role="main">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-brand-navy mb-2" id="step-title">
          Flight Details
        </h1>
        <p className="text-gray-600" id="step-description">
          Please enter your flight information to check your compensation eligibility.
        </p>
      </div>

      <form 
        onSubmit={handleSubmit} 
        className="space-y-6"
        aria-labelledby="step-title"
        aria-describedby="step-description"
        noValidate
      >
        <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <legend className="sr-only">Airport Selection</legend>
          <AirportAutocomplete
            value={flightData.departureAirport || null}
            onChange={handleDepartureAirportChange}
            label="Departure Airport"
            placeholder="Search departure airport..."
            required
            error={getError('departureAirport')}
            id="departure-airport"
            aria-describedby="departure-airport-help departure-airport-error"
          />

          <AirportAutocomplete
            value={flightData.arrivalAirport || null}
            onChange={handleArrivalAirportChange}
            label="Arrival Airport"
            placeholder="Search arrival airport..."
            required
            error={getError('arrivalAirport')}
            id="arrival-airport"
            aria-describedby="arrival-airport-help"
          />
        </fieldset>

        <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <legend className="sr-only">Flight Information</legend>
          <DatePicker
            value={flightData.flightDate || null}
            onChange={handleFlightDateChange}
            label="Flight Date"
            required
            error={getError('flightDate')}
            id="flight-date"
            aria-describedby="flight-date-help"
          />

          <AirlineAutocomplete
            value={flightData.airline || null}
            onChange={handleAirlineChange}
            label="Airline"
            placeholder="Search airline..."
            required
            error={getError('airline')}
            id="airline"
            aria-describedby="airline-help"
          />
        </fieldset>

        <div className="flex justify-between items-center pt-6">
          <a 
            href="/"
            className="text-gray-600 hover:text-brand-navy transition-colors focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2 rounded-md px-2 py-1"
            aria-label="Go back to home page"
          >
            ← Back to Home
          </a>
          
          <button
            type="submit"
            className="bg-brand-navy text-white px-6 py-3 rounded-lg hover:bg-opacity-90 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2"
            aria-describedby="continue-help"
          >
            Continue to Problem Type →
          </button>
        </div>
        
        {/* Hidden help text for screen readers */}
        <div className="sr-only">
          <div id="departure-airport-help">Select the airport where your flight departed from</div>
          <div id="arrival-airport-help">Select the airport where your flight was scheduled to arrive</div>
          <div id="flight-date-help">Select the date of your flight</div>
          <div id="airline-help">Select the airline that operated your flight</div>
          <div id="continue-help">Proceed to the next step to select your flight problem type</div>
        </div>
      </form>
      
      {showFeedbackForm && (
        <FeedbackForm
          onClose={() => setShowFeedbackForm(false)}
          onSuccess={(hasFreeReward) => handleFeedbackSuccess(hasFreeReward, 
            hasFreeReward 
              ? 'Vielen Dank für Ihr Feedback! Sie erhalten eine kostenlose PDF als Dankeschön.'
              : 'Vielen Dank für Ihr Feedback! Sie haben bereits eine Belohnung für ähnliches Feedback erhalten.'
          )}
          missingAirport={missingAirportTerm}
        />
      )}
      
      {showFeedbackSuccess && (
        <FeedbackSuccess
          onClose={() => setShowFeedbackSuccess(false)}
          onDownloadPDF={handleDownloadFreePDF}
          hasFreeReward={feedbackResult.hasFreeReward}
          message={feedbackResult.message}
        />
      )}
    </div>
  );
};