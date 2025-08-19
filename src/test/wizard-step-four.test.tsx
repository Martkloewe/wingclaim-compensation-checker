/**
 * StepFour Component Tests
 * Tests for automatic distance calculation functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StepFour } from '@/components/wizard/StepFour';
import { WizardProvider } from '@/contexts/WizardContext';
import { DistanceBand } from '@/types/flight';

// Mock the DistanceCalculator
vi.mock('@/services/distanceCalculator', () => ({
  DistanceCalculator: {
    validateCoordinates: vi.fn(() => true),
    calculateDistanceWithBand: vi.fn(() => ({
      distance: 1234.56,
      distanceBand: DistanceBand.MEDIUM
    }))
  }
}));

// Mock the hooks
const mockSetDistance = vi.fn();
const mockNextStep = vi.fn();
const mockPreviousStep = vi.fn();

const mockFlightDataComplete = {
  departureAirport: {
    iataCode: 'LAX',
    name: 'Los Angeles International Airport',
    city: 'Los Angeles',
    country: 'United States',
    coordinates: { latitude: 33.9425, longitude: -118.4081 }
  },
  arrivalAirport: {
    iataCode: 'JFK',
    name: 'John F. Kennedy International Airport',
    city: 'New York',
    country: 'United States',
    coordinates: { latitude: 40.6413, longitude: -73.7781 }
  }
};

const mockFlightDataIncomplete = {
  departureAirport: null,
  arrivalAirport: null
};

vi.mock('@/hooks/useWizardData', () => ({
  useWizardData: () => ({
    flightData: mockFlightDataComplete,
    setDistance: mockSetDistance
  })
}));

vi.mock('@/hooks/useWizardNavigation', () => ({
  useWizardNavigation: () => ({
    nextStep: mockNextStep,
    previousStep: mockPreviousStep
  })
}));

const renderStepFour = () => {
  return render(
    <WizardProvider>
      <StepFour />
    </WizardProvider>
  );
};

describe('StepFour Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('With Complete Flight Data', () => {
    it('renders distance calculation interface', () => {
      renderStepFour();
      
      expect(screen.getByText('Flight Distance Calculation')).toBeInTheDocument();
      expect(screen.getByText(/calculating the distance between/)).toBeInTheDocument();
    });

    it('displays flight route information', () => {
      renderStepFour();
      
      expect(screen.getByText('LAX')).toBeInTheDocument();
      expect(screen.getByText('Los Angeles')).toBeInTheDocument();
      expect(screen.getByText('JFK')).toBeInTheDocument();
      expect(screen.getByText('New York')).toBeInTheDocument();
    });

    it('shows calculating state initially', () => {
      renderStepFour();
      
      expect(screen.getByText('Calculating Distance...')).toBeInTheDocument();
      expect(screen.getByText(/Using precise coordinates/)).toBeInTheDocument();
    });

    it('displays calculation results after completion', async () => {
      renderStepFour();
      
      await waitFor(() => {
        expect(screen.getByText('Distance Calculated Successfully')).toBeInTheDocument();
      });
      
      expect(screen.getByText('1,235 km')).toBeInTheDocument();
      expect(screen.getByText('Medium-haul flight (250-1,500 km)')).toBeInTheDocument();
    });

    it('calls setDistance with calculated value', async () => {
      renderStepFour();
      
      await waitFor(() => {
        expect(mockSetDistance).toHaveBeenCalledWith(1234.56);
      });
    });

    it('enables continue button after successful calculation', async () => {
      renderStepFour();
      
      await waitFor(() => {
        const continueButton = screen.getByText(/Continue to Rules Application/);
        expect(continueButton).not.toBeDisabled();
      });
    });

    it('navigates to next step when continue is clicked', async () => {
      renderStepFour();
      
      await waitFor(() => {
        const continueButton = screen.getByText(/Continue to Rules Application/);
        fireEvent.click(continueButton);
      });
      
      expect(mockNextStep).toHaveBeenCalled();
    });

    it('navigates to previous step when back is clicked', () => {
      renderStepFour();
      
      const backButton = screen.getByText('← Back to Additional Details');
      fireEvent.click(backButton);
      
      expect(mockPreviousStep).toHaveBeenCalled();
    });
  });

  describe('With Incomplete Flight Data', () => {
    beforeEach(() => {
      vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
        flightData: mockFlightDataIncomplete,
        setDistance: mockSetDistance
      });
    });

    it('shows missing information message', () => {
      renderStepFour();
      
      expect(screen.getByText('Missing Flight Information')).toBeInTheDocument();
      expect(screen.getByText(/We need your departure and arrival airports/)).toBeInTheDocument();
    });

    it('provides navigation back to complete details', () => {
      renderStepFour();
      
      const backButton = screen.getByText('← Back to Complete Flight Details');
      fireEvent.click(backButton);
      
      expect(mockPreviousStep).toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      // Mock DistanceCalculator to throw an error
      vi.mocked(require('@/services/distanceCalculator').DistanceCalculator.calculateDistanceWithBand)
        .mockImplementation(() => {
          throw new Error('Calculation failed');
        });
    });

    it('displays error message when calculation fails', async () => {
      renderStepFour();
      
      await waitFor(() => {
        expect(screen.getByText('Calculation Error')).toBeInTheDocument();
        expect(screen.getByText(/Failed to calculate flight distance/)).toBeInTheDocument();
      });
    });

    it('provides retry functionality', async () => {
      renderStepFour();
      
      await waitFor(() => {
        const retryButton = screen.getByText('Try Again');
        expect(retryButton).toBeInTheDocument();
        fireEvent.click(retryButton);
      });
      
      // Should attempt calculation again
      expect(screen.getByText('Calculating Distance...')).toBeInTheDocument();
    });
  });

  describe('Distance Band Display', () => {
    it('shows correct icon and description for medium-haul flight', async () => {
      renderStepFour();
      
      await waitFor(() => {
        expect(screen.getByText('✈️')).toBeInTheDocument();
        expect(screen.getByText('Medium-haul flight (250-1,500 km)')).toBeInTheDocument();
      });
    });

    it('displays educational information about distance importance', async () => {
      renderStepFour();
      
      await waitFor(() => {
        expect(screen.getByText('Why Distance Matters')).toBeInTheDocument();
        expect(screen.getByText(/Flight distance determines compensation amounts/)).toBeInTheDocument();
      });
    });
  });

  describe('Loading States', () => {
    it('disables continue button during calculation', () => {
      renderStepFour();
      
      const continueButton = screen.getByText(/Continue to Rules Application/);
      expect(continueButton).toBeDisabled();
    });

    it('shows loading spinner during calculation', () => {
      renderStepFour();
      
      const spinner = document.querySelector('.animate-spin');
      expect(spinner).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper heading structure', () => {
      renderStepFour();
      
      const mainHeading = screen.getByRole('heading', { level: 2 });
      expect(mainHeading).toHaveTextContent('Flight Distance Calculation');
    });

    it('provides descriptive text for screen readers', () => {
      renderStepFour();
      
      expect(screen.getByText(/We're calculating the distance between/)).toBeInTheDocument();
    });
  });
});