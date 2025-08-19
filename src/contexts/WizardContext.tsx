'use client';

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { FlightData, EligibilityResult, CompensationLaw } from '@/types/flight';
import { errorHandler } from '@/services/errorHandler';

// Wizard state interface
export interface WizardState {
  currentStep: number;
  flightData: Partial<FlightData>;
  isLoading: boolean;
  errors: Record<string, string>;
  paymentStatus: 'idle' | 'processing' | 'success' | 'error';
  eligibilityResult?: EligibilityResult;
  distance?: number;
  applicableLaw?: CompensationLaw;
  lastError?: Error;
  retryCount: number;
  isRecovering: boolean;
}

// Wizard action types
export type WizardAction = 
  | { type: 'SET_STEP'; payload: number }
  | { type: 'UPDATE_FLIGHT_DATA'; payload: Partial<FlightData> }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: { field: string; message: string } }
  | { type: 'CLEAR_ERRORS' }
  | { type: 'CLEAR_ERROR'; payload: string }
  | { type: 'SET_PAYMENT_STATUS'; payload: WizardState['paymentStatus'] }
  | { type: 'SET_ELIGIBILITY_RESULT'; payload: EligibilityResult }
  | { type: 'SET_DISTANCE'; payload: number }
  | { type: 'SET_APPLICABLE_LAW'; payload: CompensationLaw }
  | { type: 'RESET_WIZARD' }
  | { type: 'LOAD_FROM_STORAGE'; payload: Partial<WizardState> }
  | { type: 'SET_LAST_ERROR'; payload: Error | undefined }
  | { type: 'INCREMENT_RETRY_COUNT' }
  | { type: 'RESET_RETRY_COUNT' }
  | { type: 'SET_RECOVERING'; payload: boolean };

// Initial state
const initialState: WizardState = {
  currentStep: 1,
  flightData: {},
  isLoading: false,
  errors: {},
  paymentStatus: 'idle',
  retryCount: 0,
  isRecovering: false,
};

// Storage key for localStorage
const WIZARD_STORAGE_KEY = 'wingclaim_wizard_state';

// Wizard reducer
function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SET_STEP':
      return {
        ...state,
        currentStep: action.payload,
        isLoading: false,
      };

    case 'UPDATE_FLIGHT_DATA':
      return {
        ...state,
        flightData: {
          ...state.flightData,
          ...action.payload,
        },
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        errors: {
          ...state.errors,
          [action.payload.field]: action.payload.message,
        },
      };

    case 'CLEAR_ERRORS':
      return {
        ...state,
        errors: {},
      };

    case 'CLEAR_ERROR':
      const { [action.payload]: _, ...remainingErrors } = state.errors;
      return {
        ...state,
        errors: remainingErrors,
      };

    case 'SET_PAYMENT_STATUS':
      return {
        ...state,
        paymentStatus: action.payload,
      };

    case 'SET_ELIGIBILITY_RESULT':
      return {
        ...state,
        eligibilityResult: action.payload,
      };

    case 'SET_DISTANCE':
      return {
        ...state,
        distance: action.payload,
      };

    case 'SET_APPLICABLE_LAW':
      return {
        ...state,
        applicableLaw: action.payload,
      };

    case 'RESET_WIZARD':
      return {
        ...initialState,
      };

    case 'LOAD_FROM_STORAGE':
      return {
        ...state,
        ...action.payload,
      };

    case 'SET_LAST_ERROR':
      return {
        ...state,
        lastError: action.payload,
      };

    case 'INCREMENT_RETRY_COUNT':
      return {
        ...state,
        retryCount: state.retryCount + 1,
      };

    case 'RESET_RETRY_COUNT':
      return {
        ...state,
        retryCount: 0,
      };

    case 'SET_RECOVERING':
      return {
        ...state,
        isRecovering: action.payload,
      };

    default:
      return state;
  }
}

// Context interface
interface WizardContextType {
  state: WizardState;
  dispatch: React.Dispatch<WizardAction>;
}

// Create context
const WizardContext = createContext<WizardContextType | undefined>(undefined);

// Context provider props
interface WizardProviderProps {
  children: ReactNode;
}

// Context provider component
export function WizardProvider({ children }: WizardProviderProps) {
  const [state, dispatch] = useReducer(wizardReducer, initialState);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const savedState = localStorage.getItem(WIZARD_STORAGE_KEY);
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        // Only load if the saved state is recent (within 24 hours)
        const savedTimestamp = parsedState.timestamp;
        const now = Date.now();
        const twentyFourHours = 24 * 60 * 60 * 1000;
        
        if (savedTimestamp && (now - savedTimestamp) < twentyFourHours) {
          delete parsedState.timestamp;
          dispatch({ type: 'LOAD_FROM_STORAGE', payload: parsedState });
        } else {
          // Clear expired state
          localStorage.removeItem(WIZARD_STORAGE_KEY);
        }
      }
    } catch (error) {
      console.warn('Failed to load wizard state from localStorage:', error);
      localStorage.removeItem(WIZARD_STORAGE_KEY);
    }
  }, []);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    try {
      const stateToSave = {
        ...state,
        timestamp: Date.now(),
        // Don't persist loading states, payment status, or error states
        isLoading: false,
        paymentStatus: 'idle' as const,
        lastError: undefined,
        retryCount: 0,
        isRecovering: false,
      };
      localStorage.setItem(WIZARD_STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (error) {
      console.warn('Failed to save wizard state to localStorage:', error);
      // Handle storage quota exceeded
      errorHandler.handleError(error as Error, {
        context: {
          component: 'WizardContext',
          action: 'save_to_storage',
        },
        showUserMessage: false,
      });
    }
  }, [state]);

  return (
    <WizardContext.Provider value={{ state, dispatch }}>
      {children}
    </WizardContext.Provider>
  );
}

// Hook to use wizard context
export function useWizardContext() {
  const context = useContext(WizardContext);
  if (context === undefined) {
    throw new Error('useWizardContext must be used within a WizardProvider');
  }
  return context;
}