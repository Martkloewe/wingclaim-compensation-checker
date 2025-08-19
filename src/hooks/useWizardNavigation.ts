'use client';

import { useCallback } from 'react';
import { useWizardContext } from '@/contexts/WizardContext';

export function useWizardNavigation() {
  const { state, dispatch } = useWizardContext();

  const goToStep = useCallback((step: number) => {
    if (step >= 1 && step <= 6) {
      dispatch({ type: 'SET_STEP', payload: step });
    }
  }, [dispatch]);

  const nextStep = useCallback(() => {
    if (state.currentStep < 6) {
      dispatch({ type: 'SET_STEP', payload: state.currentStep + 1 });
    }
  }, [state.currentStep, dispatch]);

  const previousStep = useCallback(() => {
    if (state.currentStep > 1) {
      dispatch({ type: 'SET_STEP', payload: state.currentStep - 1 });
    }
  }, [state.currentStep, dispatch]);

  const resetWizard = useCallback(() => {
    dispatch({ type: 'RESET_WIZARD' });
    // Clear localStorage
    try {
      localStorage.removeItem('wingclaim_wizard_state');
    } catch (error) {
      console.warn('Failed to clear wizard state from localStorage:', error);
    }
  }, [dispatch]);

  const canGoNext = useCallback(() => {
    return state.currentStep < 6;
  }, [state.currentStep]);

  const canGoPrevious = useCallback(() => {
    return state.currentStep > 1;
  }, [state.currentStep]);

  const isFirstStep = state.currentStep === 1;
  const isLastStep = state.currentStep === 6;

  return {
    currentStep: state.currentStep,
    goToStep,
    nextStep,
    previousStep,
    resetWizard,
    canGoNext,
    canGoPrevious,
    isFirstStep,
    isLastStep,
  };
}