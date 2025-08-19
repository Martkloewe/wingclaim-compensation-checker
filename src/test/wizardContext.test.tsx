import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ReactNode } from 'react';
import { WizardProvider, useWizardContext, WizardState, WizardAction } from '@/contexts/WizardContext';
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

describe('WizardContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  describe('Initial State', () => {
    it('should initialize with default state', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      expect(result.current.state).toEqual({
        currentStep: 1,
        flightData: {},
        isLoading: false,
        errors: {},
        paymentStatus: 'idle',
      });
    });

    it('should throw error when used outside provider', () => {
      expect(() => {
        renderHook(() => useWizardContext());
      }).toThrow('useWizardContext must be used within a WizardProvider');
    });
  });

  describe('Step Navigation', () => {
    it('should set step correctly', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      act(() => {
        result.current.dispatch({ type: 'SET_STEP', payload: 3 });
      });

      expect(result.current.state.currentStep).toBe(3);
      expect(result.current.state.isLoading).toBe(false);
    });
  });

  describe('Flight Data Updates', () => {
    it('should update flight data correctly', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      const mockAirport = {
        iataCode: 'JFK',
        name: 'John F. Kennedy International Airport',
        city: 'New York',
        country: 'United States',
        coordinates: { latitude: 40.6413, longitude: -73.7781 },
      };

      act(() => {
        result.current.dispatch({
          type: 'UPDATE_FLIGHT_DATA',
          payload: { departureAirport: mockAirport },
        });
      });

      expect(result.current.state.flightData.departureAirport).toEqual(mockAirport);
    });

    it('should merge flight data updates', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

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

      act(() => {
        result.current.dispatch({
          type: 'UPDATE_FLIGHT_DATA',
          payload: { departureAirport: mockDepartureAirport },
        });
      });

      act(() => {
        result.current.dispatch({
          type: 'UPDATE_FLIGHT_DATA',
          payload: { arrivalAirport: mockArrivalAirport },
        });
      });

      expect(result.current.state.flightData.departureAirport).toEqual(mockDepartureAirport);
      expect(result.current.state.flightData.arrivalAirport).toEqual(mockArrivalAirport);
    });
  });

  describe('Loading State', () => {
    it('should set loading state correctly', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      act(() => {
        result.current.dispatch({ type: 'SET_LOADING', payload: true });
      });

      expect(result.current.state.isLoading).toBe(true);

      act(() => {
        result.current.dispatch({ type: 'SET_LOADING', payload: false });
      });

      expect(result.current.state.isLoading).toBe(false);
    });
  });

  describe('Error Management', () => {
    it('should set error correctly', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      act(() => {
        result.current.dispatch({
          type: 'SET_ERROR',
          payload: { field: 'departureAirport', message: 'Required field' },
        });
      });

      expect(result.current.state.errors.departureAirport).toBe('Required field');
    });

    it('should clear specific error', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      act(() => {
        result.current.dispatch({
          type: 'SET_ERROR',
          payload: { field: 'departureAirport', message: 'Required field' },
        });
        result.current.dispatch({
          type: 'SET_ERROR',
          payload: { field: 'arrivalAirport', message: 'Another error' },
        });
      });

      act(() => {
        result.current.dispatch({ type: 'CLEAR_ERROR', payload: 'departureAirport' });
      });

      expect(result.current.state.errors.departureAirport).toBeUndefined();
      expect(result.current.state.errors.arrivalAirport).toBe('Another error');
    });

    it('should clear all errors', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      act(() => {
        result.current.dispatch({
          type: 'SET_ERROR',
          payload: { field: 'departureAirport', message: 'Required field' },
        });
        result.current.dispatch({
          type: 'SET_ERROR',
          payload: { field: 'arrivalAirport', message: 'Another error' },
        });
      });

      act(() => {
        result.current.dispatch({ type: 'CLEAR_ERRORS' });
      });

      expect(result.current.state.errors).toEqual({});
    });
  });

  describe('Payment Status', () => {
    it('should set payment status correctly', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      act(() => {
        result.current.dispatch({ type: 'SET_PAYMENT_STATUS', payload: 'processing' });
      });

      expect(result.current.state.paymentStatus).toBe('processing');
    });
  });

  describe('Eligibility and Results', () => {
    it('should set eligibility result correctly', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      const mockResult = {
        eligible: true,
        compensationAmount: 600,
        currency: 'EUR' as const,
        reasoning: 'Flight delayed more than 3 hours',
        distanceBand: 'long' as const,
        applicableLaw: CompensationLaw.EU261,
      };

      act(() => {
        result.current.dispatch({ type: 'SET_ELIGIBILITY_RESULT', payload: mockResult });
      });

      expect(result.current.state.eligibilityResult).toEqual(mockResult);
    });

    it('should set distance correctly', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      act(() => {
        result.current.dispatch({ type: 'SET_DISTANCE', payload: 5500 });
      });

      expect(result.current.state.distance).toBe(5500);
    });

    it('should set applicable law correctly', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      act(() => {
        result.current.dispatch({ type: 'SET_APPLICABLE_LAW', payload: CompensationLaw.EU261 });
      });

      expect(result.current.state.applicableLaw).toBe(CompensationLaw.EU261);
    });
  });

  describe('Wizard Reset', () => {
    it('should reset wizard to initial state', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      // Set some state
      act(() => {
        result.current.dispatch({ type: 'SET_STEP', payload: 4 });
        result.current.dispatch({
          type: 'UPDATE_FLIGHT_DATA',
          payload: { problemType: ProblemType.DELAY },
        });
        result.current.dispatch({ type: 'SET_LOADING', payload: true });
      });

      // Reset
      act(() => {
        result.current.dispatch({ type: 'RESET_WIZARD' });
      });

      expect(result.current.state).toEqual({
        currentStep: 1,
        flightData: {},
        isLoading: false,
        errors: {},
        paymentStatus: 'idle',
      });
    });
  });

  describe('LocalStorage Integration', () => {
    it('should save state to localStorage', () => {
      const { result } = renderHook(() => useWizardContext(), { wrapper });

      act(() => {
        result.current.dispatch({ type: 'SET_STEP', payload: 2 });
      });

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'wingclaim_wizard_state',
        expect.stringContaining('"currentStep":2')
      );
    });

    it('should load valid state from localStorage', () => {
      const savedState = {
        currentStep: 3,
        flightData: { problemType: ProblemType.DELAY },
        isLoading: false,
        errors: {},
        paymentStatus: 'idle',
        timestamp: Date.now(),
      };

      localStorageMock.getItem.mockReturnValue(JSON.stringify(savedState));

      const { result } = renderHook(() => useWizardContext(), { wrapper });

      expect(result.current.state.currentStep).toBe(3);
      expect(result.current.state.flightData.problemType).toBe(ProblemType.DELAY);
    });

    it('should not load expired state from localStorage', () => {
      const expiredState = {
        currentStep: 3,
        flightData: { problemType: ProblemType.DELAY },
        isLoading: false,
        errors: {},
        paymentStatus: 'idle',
        timestamp: Date.now() - (25 * 60 * 60 * 1000), // 25 hours ago
      };

      localStorageMock.getItem.mockReturnValue(JSON.stringify(expiredState));

      const { result } = renderHook(() => useWizardContext(), { wrapper });

      expect(result.current.state.currentStep).toBe(1); // Should be initial state
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('wingclaim_wizard_state');
    });

    it('should handle invalid localStorage data gracefully', () => {
      localStorageMock.getItem.mockReturnValue('invalid json');

      const { result } = renderHook(() => useWizardContext(), { wrapper });

      expect(result.current.state.currentStep).toBe(1); // Should be initial state
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('wingclaim_wizard_state');
    });
  });
});