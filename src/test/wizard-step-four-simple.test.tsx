/**
 * StepFour Simple Integration Tests
 * Basic tests for distance calculation functionality
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StepFour } from '@/components/wizard/StepFour';
import { WizardProvider } from '@/contexts/WizardContext';
import { DistanceBand } from '@/types/flight';

// Mock DistanceCalculator with simple implementation
vi.mock('@/services/distanceCalculator', () => ({
  DistanceCalculator: {
    validateCoordinates: vi.fn(() => true),
    calculateDistanceWithBand: vi.fn(() => ({
      distance: 500.25,
      distanceBand: DistanceBand.MEDIUM
    }))
  }
}));

// Simple mock implementations
const mockSetDistance = vi.fn();
const mockNextStep = vi.fn();
const mockPreviousStep = vi.fn();

const mockCompleteFlightData = {
  departureAirport: {
    iataCode: 'FRA',
    name: 'Frankfurt Airport',
    city: 'Frankfurt',
    country: 'Germany',
    coordinates: { latitude: 50.0379, longitude: 8.5622 }
  },
  arrivalAirport: {
    iataCode: 'CDG',
    name: 'Charles de Gaulle Airport',
    city: 'Paris',
    country: 'France',
    coordinates: { latitude: 49.0097, longitude: 2.5479 }
  }
};

// Mock hooks with simple implementations
vi.mock('@/hooks/useWizardData', () => ({
  useWizardData: () => ({
    flightData: mockCompleteFlightData,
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

describe('StepFour Simple Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the distance calculation interface', () => {
    renderStepFour();
    
    expect(screen.getByText('Flight Distance Calculation')).toBeInTheDocument();
    expect(screen.getByText('Flight Route')).toBeInTheDocument();
  });

  it('displays airport information correctly', () => {
    renderStepFour();
    
    expect(screen.getByText('FRA')).toBeInTheDocument();
    expect(screen.getByText('Frankfurt')).toBeInTheDocument();
    expect(screen.getByText('CDG')).toBeInTheDocument();
    expect(screen.getByText('Paris')).toBeInTheDocument();
  });

  it('shows calculating state initially', () => {
    renderStepFour();
    
    expect(screen.getByText('Calculating Distance...')).toBeInTheDocument();
  });

  it('displays results after calculation completes', async () => {
    renderStepFour();
    
    await waitFor(() => {
      expect(screen.getByText('Distance Calculated Successfully')).toBeInTheDocument();
    }, { timeout: 2000 });
    
    expect(screen.getByText('500.25 km')).toBeInTheDocument();
    expect(screen.getByText('Medium-haul flight (250-1,500 km)')).toBeInTheDocument();
  });

  it('calls setDistance with calculated value', async () => {
    renderStepFour();
    
    await waitFor(() => {
      expect(mockSetDistance).toHaveBeenCalledWith(500.25);
    }, { timeout: 2000 });
  });

  it('has navigation buttons', () => {
    renderStepFour();
    
    expect(screen.getByText('← Back to Additional Details')).toBeInTheDocument();
    expect(screen.getByText(/Continue to Rules Application/)).toBeInTheDocument();
  });

  it('shows educational information', async () => {
    renderStepFour();
    
    await waitFor(() => {
      expect(screen.getByText('Why Distance Matters')).toBeInTheDocument();
    }, { timeout: 2000 });
  });
});

describe('StepFour Missing Data Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock incomplete flight data
    vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
      flightData: {
        departureAirport: null,
        arrivalAirport: null
      },
      setDistance: mockSetDistance
    });
  });

  it('shows missing data message when airports are not provided', () => {
    renderStepFour();
    
    expect(screen.getByText('Missing Flight Information')).toBeInTheDocument();
    expect(screen.getByText(/We need your departure and arrival airports/)).toBeInTheDocument();
  });

  it('provides back navigation for missing data', () => {
    renderStepFour();
    
    expect(screen.getByText('← Back to Complete Flight Details')).toBeInTheDocument();
  });
});