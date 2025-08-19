/**
 * StepThree Component
 * Additional details collection based on problem type selection
 */

import React from 'react';
import { useWizardData } from '@/hooks/useWizardData';
import { useWizardValidation } from '@/hooks/useWizardValidation';
import { useWizardNavigation } from '@/hooks/useWizardNavigation';
import { ProblemType } from '@/types/flight';

export const StepThree: React.FC = () => {
  const { flightData, updateAdditionalDetails } = useWizardData();
  const { validateStep3, getError, clearError } = useWizardValidation();
  const { nextStep, previousStep } = useWizardNavigation();

  const problemType = flightData.problemType;
  const additionalDetails = flightData.additionalDetails || {};

  const handleInputChange = (field: string, value: number | boolean) => {
    updateAdditionalDetails({ [field]: value });
    clearError(field);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateStep3()) {
      nextStep();
    }
  };

  // Don't render if no problem type is selected
  if (!problemType) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center">
          <p className="text-gray-600">Please select a problem type first.</p>
          <button
            onClick={previousStep}
            className="mt-4 text-brand-navy hover:underline"
          >
            ← Back to Problem Selection
          </button>
        </div>
      </div>
    );
  }

  const renderDelayFields = () => (
    <fieldset className="space-y-6">
      <legend className="sr-only">Flight Delay Details</legend>
      <div>
        <label htmlFor="delayDuration" className="block text-sm font-medium text-gray-700 mb-2">
          How long was your flight delayed? *
        </label>
        <div className="relative">
          <input
            type="number"
            id="delayDuration"
            min="0"
            max="48"
            step="0.5"
            value={additionalDetails.delayDuration || ''}
            onChange={(e) => handleInputChange('delayDuration', parseFloat(e.target.value) || 0)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-brand-navy focus:border-transparent ${
              getError('delayDuration') ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Enter delay duration"
            aria-describedby="delayDuration-help delayDuration-error"
            aria-invalid={getError('delayDuration') ? 'true' : 'false'}
            required
          />
          <span className="absolute right-3 top-3 text-gray-500" aria-hidden="true">hours</span>
        </div>
        {getError('delayDuration') && (
          <p className="text-red-600 text-sm mt-1" role="alert" id="delayDuration-error" aria-live="polite">
            {getError('delayDuration')}
          </p>
        )}
        <p className="text-sm text-gray-600 mt-1" id="delayDuration-help">
          Enter the total delay duration in hours (e.g., 3.5 for 3 hours 30 minutes)
        </p>
      </div>

      <div>
        <fieldset>
          <legend className="block text-sm font-medium text-gray-700 mb-3">
            Did the airline provide food or hotel accommodation during the delay?
          </legend>
          <div className="space-y-2" role="radiogroup" aria-describedby="foodHotel-help">
            <label className="flex items-center">
              <input
                type="radio"
                name="foodHotelProvided"
                value="true"
                checked={additionalDetails.foodHotelProvided === true}
                onChange={() => handleInputChange('foodHotelProvided', true)}
                className="w-4 h-4 text-brand-navy border-gray-300 focus:ring-brand-navy focus:ring-2"
                id="foodHotel-yes"
              />
              <span className="ml-2 text-gray-700">Yes, food and/or hotel was provided</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="foodHotelProvided"
                value="false"
                checked={additionalDetails.foodHotelProvided === false}
                onChange={() => handleInputChange('foodHotelProvided', false)}
                className="w-4 h-4 text-brand-navy border-gray-300 focus:ring-brand-navy focus:ring-2"
                id="foodHotel-no"
              />
              <span className="ml-2 text-gray-700">No, nothing was provided</span>
            </label>
          </div>
          <p className="text-sm text-gray-600 mt-2" id="foodHotel-help">
            This information helps determine if the airline fulfilled their care obligations
          </p>
        </fieldset>
      </div>
    </fieldset>
  );

  const renderBaggageFields = () => (
    <fieldset>
      <legend className="sr-only">Baggage Issue Details</legend>
      <div>
        <label htmlFor="baggageDelayDays" className="block text-sm font-medium text-gray-700 mb-2">
          How many days was your baggage delayed? *
        </label>
        <div className="relative">
          <input
            type="number"
            id="baggageDelayDays"
            min="0"
            max="365"
            value={additionalDetails.baggageDelayDays || ''}
            onChange={(e) => handleInputChange('baggageDelayDays', parseInt(e.target.value) || 0)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-brand-navy focus:border-transparent ${
              getError('baggageDelayDays') ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Enter number of days"
            aria-describedby="baggageDelayDays-help baggageDelayDays-error"
            aria-invalid={getError('baggageDelayDays') ? 'true' : 'false'}
            required
          />
          <span className="absolute right-3 top-3 text-gray-500" aria-hidden="true">days</span>
        </div>
        {getError('baggageDelayDays') && (
          <p className="text-red-600 text-sm mt-1" role="alert" id="baggageDelayDays-error" aria-live="polite">
            {getError('baggageDelayDays')}
          </p>
        )}
        <p className="text-sm text-gray-600 mt-1" id="baggageDelayDays-help">
          Enter 0 if your baggage was lost permanently or damaged
        </p>
      </div>
    </fieldset>
  );

  const renderCancellationFields = () => (
    <fieldset>
      <legend className="sr-only">Cancellation Details</legend>
      <div>
        <label htmlFor="advanceNotice" className="block text-sm font-medium text-gray-700 mb-2">
          How many days in advance were you notified of the cancellation? *
        </label>
        <div className="relative">
          <input
            type="number"
            id="advanceNotice"
            min="0"
            max="365"
            value={additionalDetails.advanceNotice || ''}
            onChange={(e) => handleInputChange('advanceNotice', parseInt(e.target.value) || 0)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-brand-navy focus:border-transparent ${
              getError('advanceNotice') ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Enter number of days"
            aria-describedby="advanceNotice-help advanceNotice-error"
            aria-invalid={getError('advanceNotice') ? 'true' : 'false'}
            required
          />
          <span className="absolute right-3 top-3 text-gray-500" aria-hidden="true">days</span>
        </div>
        {getError('advanceNotice') && (
          <p className="text-red-600 text-sm mt-1" role="alert" id="advanceNotice-error" aria-live="polite">
            {getError('advanceNotice')}
          </p>
        )}
        <p className="text-sm text-gray-600 mt-1" id="advanceNotice-help">
          Enter 0 if you were notified on the day of travel or at the airport
        </p>
      </div>
    </fieldset>
  );

  const renderNoAdditionalDetails = () => (
    <div className="text-center py-8">
      <div className="text-6xl mb-4">✅</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        No Additional Details Required
      </h3>
      <p className="text-gray-600">
        For {problemType === ProblemType.DENIED_BOARDING ? 'denied boarding' : 'class downgrade'} cases,
        we have all the information needed to calculate your compensation.
      </p>
    </div>
  );

  const getStepTitle = () => {
    switch (problemType) {
      case ProblemType.DELAY:
        return 'Delay Details';
      case ProblemType.BAGGAGE:
        return 'Baggage Issue Details';
      case ProblemType.CANCELLATION:
        return 'Cancellation Details';
      case ProblemType.DENIED_BOARDING:
        return 'Denied Boarding';
      case ProblemType.DOWNGRADE:
        return 'Class Downgrade';
      default:
        return 'Additional Details';
    }
  };

  const getStepDescription = () => {
    switch (problemType) {
      case ProblemType.DELAY:
        return 'Please provide details about your flight delay to help us calculate your compensation.';
      case ProblemType.BAGGAGE:
        return 'Please provide details about your baggage issue to determine your compensation rights.';
      case ProblemType.CANCELLATION:
        return 'Please provide details about when you were notified of the cancellation.';
      case ProblemType.DENIED_BOARDING:
        return 'We have all the information needed for denied boarding compensation.';
      case ProblemType.DOWNGRADE:
        return 'We have all the information needed for class downgrade compensation.';
      default:
        return 'Please provide additional details about your flight issue.';
    }
  };

  const renderFields = () => {
    switch (problemType) {
      case ProblemType.DELAY:
        return renderDelayFields();
      case ProblemType.BAGGAGE:
        return renderBaggageFields();
      case ProblemType.CANCELLATION:
        return renderCancellationFields();
      case ProblemType.DENIED_BOARDING:
      case ProblemType.DOWNGRADE:
        return renderNoAdditionalDetails();
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8" role="main">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-brand-navy mb-2" id="step-title">
          {getStepTitle()}
        </h1>
        <p className="text-gray-600" id="step-description">
          {getStepDescription()}
        </p>
      </div>

      <form 
        onSubmit={handleSubmit} 
        className="space-y-6"
        aria-labelledby="step-title"
        aria-describedby="step-description"
        noValidate
      >
        {renderFields()}

        <div className="flex justify-between items-center pt-6">
          <button
            type="button"
            onClick={previousStep}
            className="text-gray-600 hover:text-brand-navy transition-colors focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2 rounded-md px-2 py-1"
            aria-label="Go back to problem type selection"
          >
            ← Back to Problem Type
          </button>
          
          <button
            type="submit"
            className="bg-brand-navy text-white px-6 py-3 rounded-lg hover:bg-opacity-90 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2"
            aria-describedby="continue-help"
          >
            Continue to Distance Calculation →
          </button>
        </div>
        
        {/* Hidden help text for screen readers */}
        <div className="sr-only">
          <div id="continue-help">Proceed to the next step for automatic distance calculation</div>
        </div>
      </form>
    </div>
  );
};