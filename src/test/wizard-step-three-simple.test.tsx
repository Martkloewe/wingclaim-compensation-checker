/**
 * StepThree Simple Component Tests
 * Basic tests for conditional field validation
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StepThree } from '@/components/wizard/StepThree';
import { WizardProvider } from '@/contexts/WizardContext';
import { ProblemType } from '@/types/flight';

// Simple mock implementations
const mockFlightData = {
  problemType: ProblemType.DELAY,
  additionalDetails: { delayDuration: 4, foodHotelProvided: false }
};

const mockUpdateAdditionalDetails = vi.fn();
const mockValidateStep3 = vi.fn(() => true);
const mockGetError = vi.fn(() => null);
const mockClearError = vi.fn();
const mockNextStep = vi.fn();
const mockPreviousStep = vi.fn();

// Mock all hooks with simple implementations
vi.mock('@/hooks/useWizardData', () => ({
  useWizardData: () => ({
    flightData: mockFlightData,
    updateAdditionalDetails: mockUpdateAdditionalDetails
  })
}));

vi.mock('@/hooks/useWizardValidation', () => ({
  useWizardValidation: () => ({
    validateStep3: mockValidateStep3,
    getError: mockGetError,
    clearError: mockClearError
  })
}));

vi.mock('@/hooks/useWizardNavigation', () => ({
  useWizardNavigation: () => ({
    nextStep: mockNextStep,
    previousStep: mockPreviousStep
  })
}));

const renderStepThree = () => {
  return render(
    <WizardProvider>
      <StepThree />
    </WizardProvider>
  );
};

describe('StepThree Simple Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders delay form fields correctly', () => {
    renderStepThree();
    
    expect(screen.getByText('Delay Details')).toBeInTheDocument();
    expect(screen.getByLabelText(/How long was your flight delayed/)).toBeInTheDocument();
    expect(screen.getByText(/Did the airline provide food or hotel/)).toBeInTheDocument();
  });

  it('updates delay duration on input change', () => {
    renderStepThree();
    
    const delayInput = screen.getByLabelText(/How long was your flight delayed/);
    fireEvent.change(delayInput, { target: { value: '6' } });
    
    expect(mockUpdateAdditionalDetails).toHaveBeenCalledWith({ delayDuration: 6 });
    expect(mockClearError).toHaveBeenCalledWith('delayDuration');
  });

  it('updates food/hotel provision on radio selection', () => {
    renderStepThree();
    
    const yesRadio = screen.getByLabelText(/Yes, food and\/or hotel was provided/);
    fireEvent.click(yesRadio);
    
    expect(mockUpdateAdditionalDetails).toHaveBeenCalledWith({ foodHotelProvided: true });
    expect(mockClearError).toHaveBeenCalledWith('foodHotelProvided');
  });

  it('submits form and proceeds to next step', () => {
    renderStepThree();
    
    const continueButton = screen.getByText(/Continue to Distance Calculation/);
    fireEvent.click(continueButton);
    
    expect(mockValidateStep3).toHaveBeenCalled();
    expect(mockNextStep).toHaveBeenCalled();
  });

  it('navigates back to previous step', () => {
    renderStepThree();
    
    const backButton = screen.getByText('← Back to Problem Type');
    fireEvent.click(backButton);
    
    expect(mockPreviousStep).toHaveBeenCalled();
  });

  it('shows existing values in form fields', () => {
    renderStepThree();
    
    const delayInput = screen.getByLabelText(/How long was your flight delayed/) as HTMLInputElement;
    expect(delayInput.value).toBe('4');
    
    const noRadio = screen.getByLabelText(/No, nothing was provided/) as HTMLInputElement;
    expect(noRadio.checked).toBe(true);
  });
});

describe('StepThree Baggage Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock baggage problem type
    vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
      flightData: {
        problemType: ProblemType.BAGGAGE,
        additionalDetails: { baggageDelayDays: 2 }
      },
      updateAdditionalDetails: mockUpdateAdditionalDetails
    });
  });

  it('renders baggage form fields correctly', () => {
    renderStepThree();
    
    expect(screen.getByText('Baggage Issue Details')).toBeInTheDocument();
    expect(screen.getByLabelText(/How many days was your baggage delayed/)).toBeInTheDocument();
  });

  it('updates baggage delay days on input change', () => {
    renderStepThree();
    
    const baggageInput = screen.getByLabelText(/How many days was your baggage delayed/);
    fireEvent.change(baggageInput, { target: { value: '5' } });
    
    expect(mockUpdateAdditionalDetails).toHaveBeenCalledWith({ baggageDelayDays: 5 });
    expect(mockClearError).toHaveBeenCalledWith('baggageDelayDays');
  });
});

describe('StepThree Cancellation Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock cancellation problem type
    vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
      flightData: {
        problemType: ProblemType.CANCELLATION,
        additionalDetails: { advanceNotice: 1 }
      },
      updateAdditionalDetails: mockUpdateAdditionalDetails
    });
  });

  it('renders cancellation form fields correctly', () => {
    renderStepThree();
    
    expect(screen.getByText('Cancellation Details')).toBeInTheDocument();
    expect(screen.getByLabelText(/How many days in advance were you notified/)).toBeInTheDocument();
  });

  it('updates advance notice on input change', () => {
    renderStepThree();
    
    const advanceNoticeInput = screen.getByLabelText(/How many days in advance were you notified/);
    fireEvent.change(advanceNoticeInput, { target: { value: '14' } });
    
    expect(mockUpdateAdditionalDetails).toHaveBeenCalledWith({ advanceNotice: 14 });
    expect(mockClearError).toHaveBeenCalledWith('advanceNotice');
  });
});

describe('StepThree No Additional Details Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock denied boarding problem type
    vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
      flightData: {
        problemType: ProblemType.DENIED_BOARDING,
        additionalDetails: {}
      },
      updateAdditionalDetails: mockUpdateAdditionalDetails
    });
  });

  it('renders no additional details message for denied boarding', () => {
    renderStepThree();
    
    expect(screen.getByText('Denied Boarding')).toBeInTheDocument();
    expect(screen.getByText('No Additional Details Required')).toBeInTheDocument();
    expect(screen.getByText(/For denied boarding cases/)).toBeInTheDocument();
  });

  it('allows proceeding without additional input', () => {
    renderStepThree();
    
    const continueButton = screen.getByText(/Continue to Distance Calculation/);
    fireEvent.click(continueButton);
    
    expect(mockValidateStep3).toHaveBeenCalled();
    expect(mockNextStep).toHaveBeenCalled();
  });
});