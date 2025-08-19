'use client';

import { useCallback } from 'react';
import { useWizardContext } from '@/contexts/WizardContext';
import { validateFlightData, validateProblemType, validateAdditionalDetails } from '@/lib/validation';
import { ProblemType } from '@/types/flight';

export function useWizardValidation() {
  const { state, dispatch } = useWizardContext();

  const setError = useCallback((field: string, message: string) => {
    dispatch({ type: 'SET_ERROR', payload: { field, message } });
  }, [dispatch]);

  const clearError = useCallback((field: string) => {
    dispatch({ type: 'CLEAR_ERROR', payload: field });
  }, [dispatch]);

  const clearAllErrors = useCallback(() => {
    dispatch({ type: 'CLEAR_ERRORS' });
  }, [dispatch]);

  const validateStep1 = useCallback(() => {
    clearAllErrors();
    
    const { flightData } = state;
    const validation = validateFlightData({
      departureAirport: flightData.departureAirport,
      arrivalAirport: flightData.arrivalAirport,
      flightDate: flightData.flightDate,
      airline: flightData.airline,
    });

    if (!validation.isValid) {
      validation.errors.forEach(error => {
        setError(error.field, error.message);
      });
      return false;
    }

    return true;
  }, [state, clearAllErrors, setError]);

  const validateStep2 = useCallback(() => {
    clearAllErrors();
    
    const { flightData } = state;
    const validation = validateProblemType(flightData.problemType);

    if (!validation.isValid) {
      validation.errors.forEach(error => {
        setError(error.field, error.message);
      });
      return false;
    }

    return true;
  }, [state, clearAllErrors, setError]);

  const validateStep3 = useCallback(() => {
    clearAllErrors();
    
    const { flightData } = state;
    if (!flightData.problemType) {
      setError('problemType', 'Problem type is required');
      return false;
    }

    const validation = validateAdditionalDetails(
      flightData.problemType as ProblemType,
      flightData.additionalDetails
    );

    if (!validation.isValid) {
      validation.errors.forEach(error => {
        setError(error.field, error.message);
      });
      return false;
    }

    return true;
  }, [state, clearAllErrors, setError]);

  const validateCurrentStep = useCallback(() => {
    switch (state.currentStep) {
      case 1:
        return validateStep1();
      case 2:
        return validateStep2();
      case 3:
        return validateStep3();
      case 4:
      case 5:
      case 6:
        // These steps don't require validation as they are automatic or display-only
        return true;
      default:
        return false;
    }
  }, [state.currentStep, validateStep1, validateStep2, validateStep3]);

  const hasErrors = Object.keys(state.errors).length > 0;
  const getError = useCallback((field: string) => state.errors[field], [state.errors]);

  return {
    validateStep1,
    validateStep2,
    validateStep3,
    validateCurrentStep,
    setError,
    clearError,
    clearAllErrors,
    hasErrors,
    getError,
    errors: state.errors,
  };
}