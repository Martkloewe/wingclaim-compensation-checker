'use client';

import { useCallback } from 'react';
import { useWizardContext } from '@/contexts/WizardContext';
import { FlightData, Airport, Airline, ProblemType, AdditionalDetails, EligibilityResult, CompensationLaw } from '@/types/flight';

export function useWizardData() {
  const { state, dispatch } = useWizardContext();

  const updateFlightData = useCallback((data: Partial<FlightData>) => {
    dispatch({ type: 'UPDATE_FLIGHT_DATA', payload: data });
  }, [dispatch]);

  const setDepartureAirport = useCallback((airport: Airport) => {
    updateFlightData({ departureAirport: airport });
  }, [updateFlightData]);

  const setArrivalAirport = useCallback((airport: Airport) => {
    updateFlightData({ arrivalAirport: airport });
  }, [updateFlightData]);

  const setFlightDate = useCallback((date: Date) => {
    updateFlightData({ flightDate: date });
  }, [updateFlightData]);

  const setAirline = useCallback((airline: Airline) => {
    updateFlightData({ airline });
  }, [updateFlightData]);

  const setProblemType = useCallback((problemType: ProblemType) => {
    updateFlightData({ problemType });
  }, [updateFlightData]);

  const setAdditionalDetails = useCallback((details: Partial<AdditionalDetails>) => {
    const currentDetails = state.flightData.additionalDetails || {};
    updateFlightData({ 
      additionalDetails: { ...currentDetails, ...details } 
    });
  }, [state.flightData.additionalDetails, updateFlightData]);

  const updateAdditionalDetails = useCallback((details: Partial<AdditionalDetails>) => {
    setAdditionalDetails(details);
  }, [setAdditionalDetails]);

  const setDistance = useCallback((distance: number) => {
    dispatch({ type: 'SET_DISTANCE', payload: distance });
  }, [dispatch]);

  const setApplicableLaw = useCallback((law: CompensationLaw) => {
    dispatch({ type: 'SET_APPLICABLE_LAW', payload: law });
  }, [dispatch]);

  const setEligibilityResult = useCallback((result: EligibilityResult) => {
    dispatch({ type: 'SET_ELIGIBILITY_RESULT', payload: result });
  }, [dispatch]);

  const setLoading = useCallback((loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, [dispatch]);

  const setPaymentStatus = useCallback((status: 'idle' | 'processing' | 'success' | 'error') => {
    dispatch({ type: 'SET_PAYMENT_STATUS', payload: status });
  }, [dispatch]);

  // Computed properties
  const isComplete = useCallback(() => {
    const { flightData } = state;
    return !!(
      flightData.departureAirport &&
      flightData.arrivalAirport &&
      flightData.flightDate &&
      flightData.airline &&
      flightData.problemType &&
      state.distance &&
      state.applicableLaw &&
      state.eligibilityResult
    );
  }, [state]);

  const getProgressPercentage = useCallback(() => {
    return Math.round((state.currentStep / 6) * 100);
  }, [state.currentStep]);

  return {
    // State
    flightData: state.flightData,
    distance: state.distance,
    applicableLaw: state.applicableLaw,
    eligibilityResult: state.eligibilityResult,
    isLoading: state.isLoading,
    paymentStatus: state.paymentStatus,
    
    // Actions
    updateFlightData,
    setDepartureAirport,
    setArrivalAirport,
    setFlightDate,
    setAirline,
    setProblemType,
    setAdditionalDetails,
    updateAdditionalDetails,
    setDistance,
    setApplicableLaw,
    setEligibilityResult,
    setLoading,
    setPaymentStatus,
    
    // Computed
    isComplete,
    getProgressPercentage,
  };
}