/**
 * StepIndicator Component
 * Visual progress indicator for the wizard showing current step (1-6)
 */

import React from 'react';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps?: number;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  totalSteps = 6
}) => {
  const progressPercentage = Math.round((currentStep / totalSteps) * 100);
  
  return (
    <div className="mb-8" role="progressbar" aria-valuenow={currentStep} aria-valuemin={1} aria-valuemax={totalSteps} aria-label={`Step ${currentStep} of ${totalSteps}, ${progressPercentage}% complete`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-600" id="step-counter">
          Step {currentStep} of {totalSteps}
        </span>
        <span className="text-sm font-medium text-gray-600" id="progress-percentage">
          {progressPercentage}%
        </span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-2" role="presentation">
        <div 
          className="bg-brand-navy h-2 rounded-full transition-all duration-300 ease-in-out"
          style={{ width: `${progressPercentage}%` }}
          aria-hidden="true"
        />
      </div>
      
      <div className="flex justify-between mt-2" role="list" aria-label="Step indicators">
        {Array.from({ length: totalSteps }, (_, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          
          let ariaLabel = `Step ${stepNumber}`;
          if (isCompleted) ariaLabel += ' completed';
          else if (isCurrent) ariaLabel += ' current';
          else ariaLabel += ' not started';
          
          return (
            <div
              key={stepNumber}
              className={`
                w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium
                ${isCompleted 
                  ? 'bg-brand-navy text-white' 
                  : isCurrent 
                    ? 'bg-brand-yellow text-brand-navy border-2 border-brand-navy' 
                    : 'bg-gray-200 text-gray-500'
                }
              `}
              role="listitem"
              aria-label={ariaLabel}
              aria-current={isCurrent ? 'step' : undefined}
            >
              {stepNumber}
            </div>
          );
        })}
      </div>
    </div>
  );
};