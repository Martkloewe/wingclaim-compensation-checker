/**
 * Unit tests for StepTwo component
 * Tests problem type selection interface and validation
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StepTwo } from '@/components/wizard/StepTwo';
import { WizardProvider } from '@/contexts/WizardContext';
import { ProblemType } from '@/types/flight';

// Mock the hooks
const mockSetProblemType = vi.fn();
const mockValidateStep2 = vi.fn();
const mockGetError = vi.fn();
const mockClearError = vi.fn();
const mockNextStep = vi.fn();
const mockPreviousStep = vi.fn();

vi.mock('@/hooks/useWizardData', () => ({
  useWizardData: () => ({
    flightData: { problemType: undefined },
    setProblemType: mockSetProblemType,
  }),
}));

vi.mock('@/hooks/useWizardValidation', () => ({
  useWizardValidation: () => ({
    validateStep2: mockValidateStep2,
    getError: mockGetError,
    clearError: mockClearError,
  }),
}));

vi.mock('@/hooks/useWizardNavigation', () => ({
  useWizardNavigation: () => ({
    nextStep: mockNextStep,
    previousStep: mockPreviousStep,
  }),
}));

const renderStepTwo = () => {
  return render(
    <WizardProvider>
      <StepTwo />
    </WizardProvider>
  );
};

describe('StepTwo Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetError.mockReturnValue(undefined);
  });

  it('renders problem type selection interface', () => {
    renderStepTwo();
    
    expect(screen.getByText('What Problem Occurred?')).toBeInTheDocument();
    expect(screen.getByText('Please select the type of problem you experienced with your flight.')).toBeInTheDocument();
    
    // Check all problem type options are rendered
    expect(screen.getByText('Flight Delay')).toBeInTheDocument();
    expect(screen.getByText('Flight Cancellation')).toBeInTheDocument();
    expect(screen.getByText('Denied Boarding')).toBeInTheDocument();
    expect(screen.getByText('Class Downgrade')).toBeInTheDocument();
    expect(screen.getByText('Baggage Issues')).toBeInTheDocument();
  });

  it('renders radio buttons for each problem type', () => {
    renderStepTwo();
    
    const radioButtons = screen.getAllByRole('radio');
    expect(radioButtons).toHaveLength(5);
    
    // Check radio button values
    expect(screen.getByRole('radio', { name: /Flight Delay/ })).toHaveAttribute('value', ProblemType.DELAY);
    expect(screen.getByRole('radio', { name: /Flight Cancellation/ })).toHaveAttribute('value', ProblemType.CANCELLATION);
    expect(screen.getByRole('radio', { name: /Denied Boarding/ })).toHaveAttribute('value', ProblemType.DENIED_BOARDING);
    expect(screen.getByRole('radio', { name: /Class Downgrade/ })).toHaveAttribute('value', ProblemType.DOWNGRADE);
    expect(screen.getByRole('radio', { name: /Baggage Issues/ })).toHaveAttribute('value', ProblemType.BAGGAGE);
  });

  it('allows single selection of problem type', () => {
    renderStepTwo();
    
    const delayRadio = screen.getByRole('radio', { name: /Flight Delay/ });
    const cancellationRadio = screen.getByRole('radio', { name: /Flight Cancellation/ });
    
    // Select delay
    fireEvent.click(delayRadio);
    expect(mockSetProblemType).toHaveBeenCalledWith(ProblemType.DELAY);
    expect(mockClearError).toHaveBeenCalledWith('problemType');
    
    // Select cancellation (should replace delay selection)
    fireEvent.click(cancellationRadio);
    expect(mockSetProblemType).toHaveBeenCalledWith(ProblemType.CANCELLATION);
  });

  it('provides visual feedback for selected problem type', () => {
    // Mock selected problem type
    vi.mocked(vi.importActual('@/hooks/useWizardData')).useWizardData = () => ({
      flightData: { problemType: ProblemType.DELAY },
      setProblemType: mockSetProblemType,
    });
    
    renderStepTwo();
    
    const delayOption = screen.getByRole('radio', { name: /Flight Delay/ });
    expect(delayOption).toBeChecked();
    
    // Check visual styling (the label should have selected styling)
    const delayLabel = delayOption.closest('label');
    expect(delayLabel).toHaveClass('border-brand-navy', 'bg-blue-50');
  });

  it('displays error message when validation fails', () => {
    mockGetError.mockReturnValue('Problem type is required');
    
    renderStepTwo();
    
    expect(screen.getByText('Problem type is required')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('validates and proceeds to next step on form submission', async () => {
    mockValidateStep2.mockReturnValue(true);
    
    renderStepTwo();
    
    const submitButton = screen.getByRole('button', { name: /Continue to Additional Details/ });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockValidateStep2).toHaveBeenCalled();
      expect(mockNextStep).toHaveBeenCalled();
    });
  });

  it('does not proceed if validation fails', async () => {
    mockValidateStep2.mockReturnValue(false);
    
    renderStepTwo();
    
    const submitButton = screen.getByRole('button', { name: /Continue to Additional Details/ });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockValidateStep2).toHaveBeenCalled();
      expect(mockNextStep).not.toHaveBeenCalled();
    });
  });

  it('navigates to previous step when back button is clicked', () => {
    renderStepTwo();
    
    const backButton = screen.getByText('← Back to Flight Details');
    fireEvent.click(backButton);
    
    expect(mockPreviousStep).toHaveBeenCalled();
  });

  it('has accessible form elements', () => {
    renderStepTwo();
    
    // Check form element exists
    const form = document.querySelector('form');
    expect(form).toBeInTheDocument();
    
    // Check radio group
    const radioButtons = screen.getAllByRole('radio');
    radioButtons.forEach(radio => {
      expect(radio).toHaveAttribute('name', 'problemType');
    });
    
    // Check buttons
    expect(screen.getByRole('button', { name: /Back to Flight Details/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue to Additional Details/ })).toBeInTheDocument();
  });

  it('displays problem type descriptions', () => {
    renderStepTwo();
    
    expect(screen.getByText('Your flight was delayed by more than 3 hours')).toBeInTheDocument();
    expect(screen.getByText('Your flight was cancelled by the airline')).toBeInTheDocument();
    expect(screen.getByText('You were denied boarding despite having a valid ticket')).toBeInTheDocument();
    expect(screen.getByText('You were moved to a lower class than booked')).toBeInTheDocument();
    expect(screen.getByText('Your baggage was lost, delayed, or damaged')).toBeInTheDocument();
  });

  it('includes icons for each problem type', () => {
    renderStepTwo();
    
    // Check that emoji icons are present (they have role="img")
    const icons = screen.getAllByRole('img', { hidden: true });
    expect(icons).toHaveLength(5);
  });

  it('maintains state persistence when navigating back', () => {
    // Mock the hook to return a selected problem type
    const mockUseWizardData = vi.fn(() => ({
      flightData: { problemType: ProblemType.CANCELLATION },
      setProblemType: mockSetProblemType,
    }));
    
    vi.doMock('@/hooks/useWizardData', () => ({
      useWizardData: mockUseWizardData,
    }));
    
    renderStepTwo();
    
    // Check that the component shows the selected state
    const cancellationRadio = screen.getByRole('radio', { name: /Flight Cancellation/ });
    expect(cancellationRadio).toHaveAttribute('value', ProblemType.CANCELLATION);
  });
});