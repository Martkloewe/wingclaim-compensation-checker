/**
 * StepTwo Component
 * Problem type selection interface with radio buttons
 */

import React from 'react';
import { useWizardData } from '@/hooks/useWizardData';
import { useWizardValidation } from '@/hooks/useWizardValidation';
import { useWizardNavigation } from '@/hooks/useWizardNavigation';
import { ProblemType } from '@/types/flight';

// Problem type options with descriptions
const problemTypeOptions = [
  {
    value: ProblemType.DELAY,
    label: 'Flight Delay',
    description: 'Your flight was delayed by more than 3 hours',
    icon: '⏰'
  },
  {
    value: ProblemType.CANCELLATION,
    label: 'Flight Cancellation',
    description: 'Your flight was cancelled by the airline',
    icon: '❌'
  },
  {
    value: ProblemType.DENIED_BOARDING,
    label: 'Denied Boarding',
    description: 'You were denied boarding despite having a valid ticket',
    icon: '🚫'
  },
  {
    value: ProblemType.DOWNGRADE,
    label: 'Class Downgrade',
    description: 'You were moved to a lower class than booked',
    icon: '⬇️'
  },
  {
    value: ProblemType.BAGGAGE,
    label: 'Baggage Issues',
    description: 'Your baggage was lost, delayed, or damaged',
    icon: '🧳'
  }
];

export const StepTwo: React.FC = () => {
  const { flightData, setProblemType } = useWizardData();
  const { validateStep2, getError, clearError } = useWizardValidation();
  const { nextStep, previousStep } = useWizardNavigation();

  const handleProblemTypeChange = (problemType: ProblemType) => {
    setProblemType(problemType);
    clearError('problemType');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateStep2()) {
      nextStep();
    }
  };

  const selectedProblemType = flightData.problemType;
  const error = getError('problemType');

  return (
    <div className="bg-white rounded-lg shadow-lg p-8" role="main">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-brand-navy mb-2" id="step-title">
          What Problem Occurred?
        </h1>
        <p className="text-gray-600" id="step-description">
          Please select the type of problem you experienced with your flight.
        </p>
      </div>

      <form 
        onSubmit={handleSubmit} 
        className="space-y-6"
        aria-labelledby="step-title"
        aria-describedby="step-description"
        noValidate
      >
        <fieldset className="space-y-4">
          <legend className="sr-only">Select the type of flight problem you experienced</legend>
          {problemTypeOptions.map((option, index) => (
            <label
              key={option.value}
              className={`
                block p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 focus-within:ring-2 focus-within:ring-brand-navy focus-within:ring-offset-2
                ${selectedProblemType === option.value
                  ? 'border-brand-navy bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }
                ${error ? 'border-red-300' : ''}
              `}
            >
              <div className="flex items-start space-x-4">
                <input
                  type="radio"
                  name="problemType"
                  value={option.value}
                  checked={selectedProblemType === option.value}
                  onChange={() => handleProblemTypeChange(option.value)}
                  className="mt-1 w-4 h-4 text-brand-navy border-gray-300 focus:ring-brand-navy focus:ring-2"
                  id={`problem-${option.value}`}
                  aria-describedby={`problem-${option.value}-description`}
                />
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl" role="img" aria-label={`${option.label} icon`}>
                      {option.icon}
                    </span>
                    <div>
                      <div className={`font-semibold ${
                        selectedProblemType === option.value 
                          ? 'text-brand-navy' 
                          : 'text-gray-900'
                      }`}>
                        {option.label}
                      </div>
                      <p className="text-sm text-gray-600 mt-1" id={`problem-${option.value}-description`}>
                        {option.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </label>
          ))}
        </fieldset>

        {error && (
          <div className="text-red-600 text-sm mt-2" role="alert" aria-live="polite">
            {error}
          </div>
        )}

        <div className="flex justify-between items-center pt-6">
          <button
            type="button"
            onClick={previousStep}
            className="text-gray-600 hover:text-brand-navy transition-colors focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2 rounded-md px-2 py-1"
            aria-label="Go back to flight details step"
          >
            ← Back to Flight Details
          </button>
          
          <button
            type="submit"
            className="bg-brand-navy text-white px-6 py-3 rounded-lg hover:bg-opacity-90 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2"
            aria-describedby="continue-help"
          >
            Continue to Additional Details →
          </button>
        </div>
        
        {/* Hidden help text for screen readers */}
        <div className="sr-only">
          <div id="continue-help">Proceed to the next step to provide additional details about your flight problem</div>
        </div>
      </form>
    </div>
  );
};