import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ReactNode } from 'react';
import { WizardProvider } from '@/contexts/WizardContext';
import { useWizardNavigation, useWizardValidation, useWizardData } from '@/hooks';
import { ProblemType, CompensationLaw } from '@/types/flight';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Test wrapper component
const wrapper = ({ children }: { children: ReactNode }) => (
  <WizardProvider>{children}</WizardProvider>
);

describe('Wizard Hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  describe('useWizardNavigation', () => {
    it('should provide navigation functions', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      expect(result.current.currentStep).toBe(1);
      expect(result.current.isFirstStep).toBe(true);
      expect(result.current.isLastStep).toBe(false);
      expect(result.current.canGoNext()).toBe(true);
      expect(result.current.canGoPrevious()).toBe(false);
    });

    it('should navigate to next step', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      act(() => {
        result.current.nextStep();
      });

      expect(result.current.currentStep).toBe(2);
      expect(result.current.isFirstStep).toBe(false);
      expect(result.current.canGoPrevious()).toBe(true);
    });

    it('should navigate to previous step', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      // Go to step 2 first
      act(() => {
        result.current.nextStep();
      });

      // Then go back
      act(() => {
        result.current.previousStep();
      });

      expect(result.current.currentStep).toBe(1);
    });

    it('should navigate to specific step', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      act(() => {
        result.current.goToStep(4);
      });

      expect(result.current.currentStep).toBe(4);
    });

    it('should not navigate beyond step boundaries', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      // Try to go to step 0
      act(() => {
        result.current.goToStep(0);
      });
      expect(result.current.currentStep).toBe(1);

      // Try to go to step 7
      act(() => {
        result.current.goToStep(7);
      });
      expect(result.current.currentStep).toBe(1);

      // Go to last step
      act(() => {
        result.current.goToStep(6);
      });
      expect(result.current.isLastStep).toBe(true);
      expect(result.current.canGoNext()).toBe(false);

      // Try to go next from last step
      act(() => {
        result.current.nextStep();
      });
      expect(result.current.currentStep).toBe(6);
    });

    it('should reset wizard', () => {
      const { result } = renderHook(() => useWizardNavigation(), { wrapper });

      // Navigate to step 3
      act(() => {
        result.current.goToStep(3);
      });

      // Reset
      act(() => {
        result.current.resetWizard();
      });

      expect(result.current.currentStep).toBe(1);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('wingclaim_wizard_state');
    });
  });

  describe('useWizardData', () => {
    it('should provide data management functions', () => {
      const { result } = renderHook(() => useWizardData(), { wrapper });

      expect(result.current.flightData).toEqual({});
      expect(result.current.isLoading).toBe(false);
      expect(result.current.paymentStatus).toBe('idle');
      expect(result.current.getProgressPercentage()).toBe(Math.round((1 / 6) * 100));
    });

    it('should update flight data', () => {
      const { result } = renderHook(() => useWizardData(), { wrapper });

      const mockAirport = {
        iataCode: 'JFK',
        name: 'John F. Kennedy International Airport',
        city: 'New York',
        country: 'United States',
        coordinates: { latitude: 40.6413, longitude: -73.7781 },
      };

      act(() => {
        result.current.setDepartureAirport(mockAirport);
      });

      expect(result.current.flightData.departureAirport).toEqual(mockAirport);
    });

    it('should set problem type', () => {
      const { result } = renderHook(() => useWizardData(), { wrapper });

      act(() => {
        result.current.setProblemType(ProblemType.DELAY);
      });

      expect(result.current.flightData.problemType).toBe(ProblemType.DELAY);
    });

    it('should update additional details', () => {
      const { result } = renderHook(() => useWizardData(), { wrapper });

      act(() => {
        result.current.setAdditionalDetails({ delayDuration: 4 });
      });

      expect(result.current.flightData.additionalDetails?.delayDuration).toBe(4);

      // Should merge with existing details
      act(() => {
        result.current.setAdditionalDetails({ foodHotelProvided: true });
      });

      expect(result.current.flightData.additionalDetails?.delayDuration).toBe(4);
      expect(result.current.flightData.additionalDetails?.foodHotelProvided).toBe(true);
    });

    it('should set distance and applicable law', () => {
      const { result } = renderHook(() => useWizardData(), { wrapper });

      act(() => {
        result.current.setDistance(5500);
        result.current.setApplicableLaw(CompensationLaw.EU261);
      });

      expect(result.current.distance).toBe(5500);
      expect(result.current.applicableLaw).toBe(CompensationLaw.EU261);
    });

    it('should calculate progress percentage correctly', () => {
      const { result } = renderHook(() => {
        const nav = useWizardNavigation();
        const data = useWizardData();
        return { nav, data };
      }, { wrapper });

      expect(result.current.data.getProgressPercentage()).toBe(Math.round((1 / 6) * 100));

      act(() => {
        result.current.nav.goToStep(3);
      });

      expect(result.current.data.getProgressPercentage()).toBe(Math.round((3 / 6) * 100));
    });

    it('should determine completion status', () => {
      const { result } = renderHook(() => useWizardData(), { wrapper });

      expect(result.current.isComplete()).toBe(false);

      // Set all required data
      const mockDepartureAirport = {
        iataCode: 'JFK',
        name: 'John F. Kennedy International Airport',
        city: 'New York',
        country: 'United States',
        coordinates: { latitude: 40.6413, longitude: -73.7781 },
      };

      const mockArrivalAirport = {
        iataCode: 'LAX',
        name: 'Los Angeles International Airport',
        city: 'Los Angeles',
        country: 'United States',
        coordinates: { latitude: 33.9425, longitude: -118.4081 },
      };

      const mockAirline = {
        iataCode: 'AA',
        name: 'American Airlines',
        country: 'United States',
      };

      const mockEligibilityResult = {
        eligible: true,
        compensationAmount: 600,
        currency: 'EUR' as const,
        reasoning: 'Flight delayed more than 3 hours',
        distanceBand: 'long' as const,
        applicableLaw: CompensationLaw.EU261,
      };

      act(() => {
        result.current.setDepartureAirport(mockDepartureAirport);
        result.current.setArrivalAirport(mockArrivalAirport);
        result.current.setFlightDate(new Date('2024-01-15'));
        result.current.setAirline(mockAirline);
        result.current.setProblemType(ProblemType.DELAY);
        result.current.setDistance(5500);
        result.current.setApplicableLaw(CompensationLaw.EU261);
        result.current.setEligibilityResult(mockEligibilityResult);
      });

      expect(result.current.isComplete()).toBe(true);
    });
  });

  describe('useWizardValidation', () => {
    it('should provide validation functions', () => {
      const { result } = renderHook(() => useWizardValidation(), { wrapper });

      expect(result.current.hasErrors).toBe(false);
      expect(result.current.errors).toEqual({});
    });

    it('should validate step 1 with missing data', () => {
      const { result } = renderHook(() => useWizardValidation(), { wrapper });

      act(() => {
        const isValid = result.current.validateStep1();
        expect(isValid).toBe(false);
      });

      expect(result.current.hasErrors).toBe(true);
      expect(result.current.getError('departureAirport')).toBe('Departure airport is required');
      expect(result.current.getError('arrivalAirport')).toBe('Arrival airport is required');
      expect(result.current.getError('flightDate')).toBe('Flight date is required');
      expect(result.current.getError('airline')).toBe('Airline is required');
    });

    it('should validate step 1 with valid data', () => {
      const { result } = renderHook(() => {
        const validation = useWizardValidation();
        const data = useWizardData();
        return { validation, data };
      }, { wrapper });

      const mockDepartureAirport = {
        iataCode: 'JFK',
        name: 'John F. Kennedy International Airport',
        city: 'New York',
        country: 'United States',
        coordinates: { latitude: 40.6413, longitude: -73.7781 },
      };

      const mockArrivalAirport = {
        iataCode: 'LAX',
        name: 'Los Angeles International Airport',
        city: 'Los Angeles',
        country: 'United States',
        coordinates: { latitude: 33.9425, longitude: -118.4081 },
      };

      const mockAirline = {
        iataCode: 'AA',
        name: 'American Airlines',
        country: 'United States',
      };

      act(() => {
        result.current.data.setDepartureAirport(mockDepartureAirport);
        result.current.data.setArrivalAirport(mockArrivalAirport);
        result.current.data.setFlightDate(new Date('2024-01-15'));
        result.current.data.setAirline(mockAirline);
      });

      act(() => {
        const isValid = result.current.validation.validateStep1();
        expect(isValid).toBe(true);
      });

      expect(result.current.validation.hasErrors).toBe(false);
    });

    it('should validate step 2', () => {
      const { result } = renderHook(() => {
        const validation = useWizardValidation();
        const data = useWizardData();
        return { validation, data };
      }, { wrapper });

      // Test without problem type
      act(() => {
        const isValid = result.current.validation.validateStep2();
        expect(isValid).toBe(false);
      });

      expect(result.current.validation.getError('problemType')).toBe('Problem type is required');

      // Test with valid problem type
      act(() => {
        result.current.data.setProblemType(ProblemType.DELAY);
      });

      act(() => {
        const isValid = result.current.validation.validateStep2();
        expect(isValid).toBe(true);
      });

      expect(result.current.validation.hasErrors).toBe(false);
    });

    it('should validate step 3 for delay problem', () => {
      const { result } = renderHook(() => {
        const validation = useWizardValidation();
        const data = useWizardData();
        return { validation, data };
      }, { wrapper });

      act(() => {
        result.current.data.setProblemType(ProblemType.DELAY);
      });

      // Test without delay duration
      act(() => {
        const isValid = result.current.validation.validateStep3();
        expect(isValid).toBe(false);
      });

      expect(result.current.validation.getError('delayDuration')).toBe('Delay duration is required');

      // Test with valid delay duration
      act(() => {
        result.current.data.setAdditionalDetails({ delayDuration: 4 });
      });

      act(() => {
        const isValid = result.current.validation.validateStep3();
        expect(isValid).toBe(true);
      });

      expect(result.current.validation.hasErrors).toBe(false);
    });

    it('should manage errors correctly', () => {
      const { result } = renderHook(() => useWizardValidation(), { wrapper });

      act(() => {
        result.current.setError('testField', 'Test error message');
      });

      expect(result.current.getError('testField')).toBe('Test error message');
      expect(result.current.hasErrors).toBe(true);

      act(() => {
        result.current.clearError('testField');
      });

      expect(result.current.getError('testField')).toBeUndefined();
      expect(result.current.hasErrors).toBe(false);
    });

    it('should validate current step correctly', () => {
      const { result } = renderHook(() => {
        const validation = useWizardValidation();
        const nav = useWizardNavigation();
        return { validation, nav };
      }, { wrapper });

      // Step 1 validation
      act(() => {
        const isValid = result.current.validation.validateCurrentStep();
        expect(isValid).toBe(false); // Should fail due to missing data
      });

      // Steps 4, 5, 6 should always be valid (automatic/display steps)
      act(() => {
        result.current.nav.goToStep(4);
      });

      act(() => {
        const isValid = result.current.validation.validateCurrentStep();
        expect(isValid).toBe(true);
      });
    });
  });
});