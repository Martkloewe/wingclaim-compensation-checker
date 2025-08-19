/**
 * StepThree Component Tests
 * Tests for conditional form fields based on problem type selection
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StepThree } from '@/components/wizard/StepThree';
import { WizardProvider } from '@/contexts/WizardContext';
import { ProblemType } from '@/types/flight';

// Mock the hooks
const mockUpdateAdditionalDetails = vi.fn();
const mockValidateStep3 = vi.fn();
const mockGetError = vi.fn();
const mockClearError = vi.fn();
const mockNextStep = vi.fn();
const mockPreviousStep = vi.fn();

vi.mock('@/hooks/useWizardData', () => ({
  useWizardData: () => ({
    flightData: {
      problemType: ProblemType.DELAY,
      additionalDetails: {}
    },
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

describe('StepThree Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetError.mockReturnValue(null);
  });

  describe('Delay Problem Type', () => {
    beforeEach(() => {
      vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
        flightData: {
          problemType: ProblemType.DELAY,
          additionalDetails: {}
        },
        updateAdditionalDetails: mockUpdateAdditionalDetails
      });
    });

    it('renders delay duration input field', () => {
      renderStepThree();
      
      expect(screen.getByText('Delay Details')).toBeInTheDocument();
      expect(screen.getByLabelText(/How long was your flight delayed/)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter delay duration')).toBeInTheDocument();
    });

    it('renders food/hotel provision radio buttons', () => {
      renderStepThree();
      
      expect(screen.getByText(/Did the airline provide food or hotel/)).toBeInTheDocument();
      expect(screen.getByLabelText(/Yes, food and\/or hotel was provided/)).toBeInTheDocument();
      expect(screen.getByLabelText(/No, nothing was provided/)).toBeInTheDocument();
    });

    it('updates delay duration when input changes', async () => {
      renderStepThree();
      
      const delayInput = screen.getByLabelText(/How long was your flight delayed/);
      fireEvent.change(delayInput, { target: { value: '5.5' } });
      
      expect(mockUpdateAdditionalDetails).toHaveBeenCalledWith({ delayDuration: 5.5 });
      expect(mockClearError).toHaveBeenCalledWith('delayDuration');
    });

    it('updates food/hotel provision when radio button is selected', () => {
      renderStepThree();
      
      const yesRadio = screen.getByLabelText(/Yes, food and\/or hotel was provided/);
      fireEvent.click(yesRadio);
      
      expect(mockUpdateAdditionalDetails).toHaveBeenCalledWith({ foodHotelProvided: true });
      expect(mockClearError).toHaveBeenCalledWith('foodHotelProvided');
    });

    it('displays validation error for delay duration', () => {
      mockGetError.mockImplementation((field) => 
        field === 'delayDuration' ? 'Delay duration is required' : null
      );
      
      renderStepThree();
      
      expect(screen.getByText('Delay duration is required')).toBeInTheDocument();
    });

    it('validates and proceeds to next step on form submission', async () => {
      mockValidateStep3.mockReturnValue(true);
      renderStepThree();
      
      const form = screen.getByRole('form');
      fireEvent.submit(form);
      
      expect(mockValidateStep3).toHaveBeenCalled();
      expect(mockNextStep).toHaveBeenCalled();
    });

    it('does not proceed if validation fails', async () => {
      mockValidateStep3.mockReturnValue(false);
      renderStepThree();
      
      const form = screen.getByRole('form');
      fireEvent.submit(form);
      
      expect(mockValidateStep3).toHaveBeenCalled();
      expect(mockNextStep).not.toHaveBeenCalled();
    });
  });

  describe('Baggage Problem Type', () => {
    beforeEach(() => {
      vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
        flightData: {
          problemType: ProblemType.BAGGAGE,
          additionalDetails: {}
        },
        updateAdditionalDetails: mockUpdateAdditionalDetails
      });
    });

    it('renders baggage delay duration input field', () => {
      renderStepThree();
      
      expect(screen.getByText('Baggage Issue Details')).toBeInTheDocument();
      expect(screen.getByLabelText(/How many days was your baggage delayed/)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter number of days')).toBeInTheDocument();
    });

    it('updates baggage delay days when input changes', () => {
      renderStepThree();
      
      const baggageInput = screen.getByLabelText(/How many days was your baggage delayed/);
      fireEvent.change(baggageInput, { target: { value: '3' } });
      
      expect(mockUpdateAdditionalDetails).toHaveBeenCalledWith({ baggageDelayDays: 3 });
      expect(mockClearError).toHaveBeenCalledWith('baggageDelayDays');
    });

    it('displays validation error for baggage delay days', () => {
      mockGetError.mockImplementation((field) => 
        field === 'baggageDelayDays' ? 'Baggage delay duration is required' : null
      );
      
      renderStepThree();
      
      expect(screen.getByText('Baggage delay duration is required')).toBeInTheDocument();
    });
  });

  describe('Cancellation Problem Type', () => {
    beforeEach(() => {
      vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
        flightData: {
          problemType: ProblemType.CANCELLATION,
          additionalDetails: {}
        },
        updateAdditionalDetails: mockUpdateAdditionalDetails
      });
    });

    it('renders advance notice input field', () => {
      renderStepThree();
      
      expect(screen.getByText('Cancellation Details')).toBeInTheDocument();
      expect(screen.getByLabelText(/How many days in advance were you notified/)).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter number of days')).toBeInTheDocument();
    });

    it('updates advance notice when input changes', () => {
      renderStepThree();
      
      const advanceNoticeInput = screen.getByLabelText(/How many days in advance were you notified/);
      fireEvent.change(advanceNoticeInput, { target: { value: '7' } });
      
      expect(mockUpdateAdditionalDetails).toHaveBeenCalledWith({ advanceNotice: 7 });
      expect(mockClearError).toHaveBeenCalledWith('advanceNotice');
    });

    it('displays validation error for advance notice', () => {
      mockGetError.mockImplementation((field) => 
        field === 'advanceNotice' ? 'Advance notice is required' : null
      );
      
      renderStepThree();
      
      expect(screen.getByText('Advance notice is required')).toBeInTheDocument();
    });
  });

  describe('Denied Boarding Problem Type', () => {
    beforeEach(() => {
      vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
        flightData: {
          problemType: ProblemType.DENIED_BOARDING,
          additionalDetails: {}
        },
        updateAdditionalDetails: mockUpdateAdditionalDetails
      });
    });

    it('renders no additional details message', () => {
      renderStepThree();
      
      expect(screen.getByText('Denied Boarding')).toBeInTheDocument();
      expect(screen.getByText('No Additional Details Required')).toBeInTheDocument();
      expect(screen.getByText(/For denied boarding cases/)).toBeInTheDocument();
    });

    it('allows proceeding without additional input', async () => {
      mockValidateStep3.mockReturnValue(true);
      renderStepThree();
      
      const continueButton = screen.getByText(/Continue to Distance Calculation/);
      fireEvent.click(continueButton);
      
      expect(mockValidateStep3).toHaveBeenCalled();
      expect(mockNextStep).toHaveBeenCalled();
    });
  });

  describe('Downgrade Problem Type', () => {
    beforeEach(() => {
      vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
        flightData: {
          problemType: ProblemType.DOWNGRADE,
          additionalDetails: {}
        },
        updateAdditionalDetails: mockUpdateAdditionalDetails
      });
    });

    it('renders no additional details message', () => {
      renderStepThree();
      
      expect(screen.getByText('Class Downgrade')).toBeInTheDocument();
      expect(screen.getByText('No Additional Details Required')).toBeInTheDocument();
      expect(screen.getByText(/For class downgrade cases/)).toBeInTheDocument();
    });
  });

  describe('No Problem Type Selected', () => {
    beforeEach(() => {
      vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
        flightData: {
          problemType: undefined,
          additionalDetails: {}
        },
        updateAdditionalDetails: mockUpdateAdditionalDetails
      });
    });

    it('renders message to select problem type first', () => {
      renderStepThree();
      
      expect(screen.getByText('Please select a problem type first.')).toBeInTheDocument();
      expect(screen.getByText('← Back to Problem Selection')).toBeInTheDocument();
    });

    it('navigates back when back button is clicked', () => {
      renderStepThree();
      
      const backButton = screen.getByText('← Back to Problem Selection');
      fireEvent.click(backButton);
      
      expect(mockPreviousStep).toHaveBeenCalled();
    });
  });

  describe('Navigation', () => {
    beforeEach(() => {
      vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
        flightData: {
          problemType: ProblemType.DELAY,
          additionalDetails: {}
        },
        updateAdditionalDetails: mockUpdateAdditionalDetails
      });
    });

    it('navigates to previous step when back button is clicked', () => {
      renderStepThree();
      
      const backButton = screen.getByText('← Back to Problem Type');
      fireEvent.click(backButton);
      
      expect(mockPreviousStep).toHaveBeenCalled();
    });

    it('has correct continue button text', () => {
      renderStepThree();
      
      expect(screen.getByText('Continue to Distance Calculation →')).toBeInTheDocument();
    });
  });

  describe('Form Accessibility', () => {
    beforeEach(() => {
      vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
        flightData: {
          problemType: ProblemType.DELAY,
          additionalDetails: {}
        },
        updateAdditionalDetails: mockUpdateAdditionalDetails
      });
    });

    it('has proper form structure', () => {
      renderStepThree();
      
      const form = screen.getByRole('form');
      expect(form).toBeInTheDocument();
    });

    it('has proper labels for input fields', () => {
      renderStepThree();
      
      const delayInput = screen.getByLabelText(/How long was your flight delayed/);
      expect(delayInput).toHaveAttribute('id', 'delayDuration');
    });

    it('displays error messages with proper role', () => {
      mockGetError.mockImplementation((field) => 
        field === 'delayDuration' ? 'Delay duration is required' : null
      );
      
      renderStepThree();
      
      const errorMessage = screen.getByRole('alert');
      expect(errorMessage).toHaveTextContent('Delay duration is required');
    });
  });

  describe('Input Validation', () => {
    beforeEach(() => {
      vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
        flightData: {
          problemType: ProblemType.DELAY,
          additionalDetails: {}
        },
        updateAdditionalDetails: mockUpdateAdditionalDetails
      });
    });

    it('handles invalid delay duration input', () => {
      renderStepThree();
      
      const delayInput = screen.getByLabelText(/How long was your flight delayed/);
      fireEvent.change(delayInput, { target: { value: 'invalid' } });
      
      expect(mockUpdateAdditionalDetails).toHaveBeenCalledWith({ delayDuration: 0 });
    });

    it('handles empty delay duration input', () => {
      renderStepThree();
      
      const delayInput = screen.getByLabelText(/How long was your flight delayed/);
      fireEvent.change(delayInput, { target: { value: '' } });
      
      expect(mockUpdateAdditionalDetails).toHaveBeenCalledWith({ delayDuration: 0 });
    });

    it('respects min and max attributes for delay duration', () => {
      renderStepThree();
      
      const delayInput = screen.getByLabelText(/How long was your flight delayed/);
      expect(delayInput).toHaveAttribute('min', '0');
      expect(delayInput).toHaveAttribute('max', '48');
      expect(delayInput).toHaveAttribute('step', '0.5');
    });

    it('respects min and max attributes for baggage delay days', () => {
      vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
        flightData: {
          problemType: ProblemType.BAGGAGE,
          additionalDetails: {}
        },
        updateAdditionalDetails: mockUpdateAdditionalDetails
      });
      
      renderStepThree();
      
      const baggageInput = screen.getByLabelText(/How many days was your baggage delayed/);
      expect(baggageInput).toHaveAttribute('min', '0');
      expect(baggageInput).toHaveAttribute('max', '365');
    });
  });
});