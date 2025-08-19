/**
 * StepFive Simple Integration Tests
 * Basic tests for rules engine application functionality
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StepFive } from '@/components/wizard/StepFive';
import { WizardProvider } from '@/contexts/WizardContext';
import { CompensationLaw, Currency, ProblemType } from '@/types/flight';

// Mock CompensationRulesEngine with simple implementation
vi.mock('@/services/compensationRulesEngine', () => ({
  CompensationRulesEngine: {
    determineApplicableLaw: vi.fn(() => CompensationLaw.EU261),
    calculateCompensation: vi.fn(() => ({
      eligible: true,
      compensationAmount: 400,
      currency: Currency.EUR,
      reasoning: 'Flight delayed 4 hours, exceeding 3-hour threshold for medium-haul flights under EU261',
      applicableLaw: CompensationLaw.EU261
    }))
  }
}));

// Simple mock implementations
const mockSetApplicableLaw = vi.fn();
const mockSetEligibilityResult = vi.fn();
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
  },
  airline: {
    iataCode: 'LH',
    name: 'Lufthansa',
    country: 'Germany'
  },
  problemType: ProblemType.DELAY,
  additionalDetails: {
    delayDuration: 4
  }
};

// Mock hooks with simple implementations
vi.mock('@/hooks/useWizardData', () => ({
  useWizardData: () => ({
    flightData: mockCompleteFlightData,
    distance: 500,
    setApplicableLaw: mockSetApplicableLaw,
    setEligibilityResult: mockSetEligibilityResult
  })
}));

vi.mock('@/hooks/useWizardNavigation', () => ({
  useWizardNavigation: () => ({
    nextStep: mockNextStep,
    previousStep: mockPreviousStep
  })
}));

const renderStepFive = () => {
  return render(
    <WizardProvider>
      <StepFive />
    </WizardProvider>
  );
};

describe('StepFive Simple Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the rules analysis interface', () => {
    renderStepFive();
    
    expect(screen.getByText('Compensation Rules Analysis')).toBeInTheDocument();
    expect(screen.getByText('Flight Summary')).toBeInTheDocument();
  });

  it('displays flight summary correctly', () => {
    renderStepFive();
    
    expect(screen.getByText('FRA → CDG')).toBeInTheDocument();
    expect(screen.getByText('Lufthansa')).toBeInTheDocument();
    expect(screen.getByText('500 km')).toBeInTheDocument();
    expect(screen.getByText('delay')).toBeInTheDocument();
  });

  it('shows processing state initially', () => {
    renderStepFive();
    
    expect(screen.getByText('Analyzing Compensation Rules...')).toBeInTheDocument();
  });

  it('displays results after processing completes', async () => {
    renderStepFive();
    
    await waitFor(() => {
      expect(screen.getByText('Applicable Law Determined')).toBeInTheDocument();
    }, { timeout: 3000 });
    
    expect(screen.getByText('EU261')).toBeInTheDocument();
    expect(screen.getByText('Compensation Eligible')).toBeInTheDocument();
    expect(screen.getByText('400 EUR')).toBeInTheDocument();
  });

  it('calls setApplicableLaw and setEligibilityResult', async () => {
    renderStepFive();
    
    await waitFor(() => {
      expect(mockSetApplicableLaw).toHaveBeenCalledWith(CompensationLaw.EU261);
    }, { timeout: 3000 });
    
    expect(mockSetEligibilityResult).toHaveBeenCalledWith(
      expect.objectContaining({
        eligible: true,
        compensationAmount: 400,
        currency: Currency.EUR
      })
    );
  });

  it('has navigation buttons', () => {
    renderStepFive();
    
    expect(screen.getByText('← Back to Distance Calculation')).toBeInTheDocument();
    expect(screen.getByText(/Continue to Results/)).toBeInTheDocument();
  });

  it('shows law description', async () => {
    renderStepFive();
    
    await waitFor(() => {
      expect(screen.getByText(/European Union Regulation 261\/2004/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('shows reasoning for the decision', async () => {
    renderStepFive();
    
    await waitFor(() => {
      expect(screen.getByText(/Flight delayed 4 hours, exceeding 3-hour threshold/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });
});

describe('StepFive Missing Data Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock incomplete flight data
    vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
      flightData: {
        departureAirport: null,
        arrivalAirport: null,
        airline: null,
        problemType: null
      },
      distance: null,
      setApplicableLaw: mockSetApplicableLaw,
      setEligibilityResult: mockSetEligibilityResult
    });
  });

  it('shows incomplete information message when data is missing', () => {
    renderStepFive();
    
    expect(screen.getByText('Incomplete Information')).toBeInTheDocument();
    expect(screen.getByText(/We need complete flight information/)).toBeInTheDocument();
  });

  it('provides back navigation for incomplete data', () => {
    renderStepFive();
    
    expect(screen.getByText('← Back to Complete Information')).toBeInTheDocument();
  });
});

describe('StepFive Not Eligible Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock not eligible result
    vi.mocked(require('@/services/compensationRulesEngine').CompensationRulesEngine.calculateCompensation)
      .mockReturnValue({
        eligible: false,
        compensationAmount: undefined,
        currency: Currency.EUR,
        reasoning: 'Flight delayed 2 hours, below 3-hour threshold for medium-haul flights under EU261',
        applicableLaw: CompensationLaw.EU261
      });
  });

  it('shows not eligible message correctly', async () => {
    renderStepFive();
    
    await waitFor(() => {
      expect(screen.getByText('Not Eligible for Compensation')).toBeInTheDocument();
    }, { timeout: 3000 });
    
    expect(screen.getByText(/Flight delayed 2 hours, below 3-hour threshold/)).toBeInTheDocument();
  });

  it('shows still worth checking message for not eligible cases', async () => {
    renderStepFive();
    
    await waitFor(() => {
      expect(screen.getByText('Still Worth Checking')).toBeInTheDocument();
    }, { timeout: 3000 });
    
    expect(screen.getByText(/Even if automatic compensation isn't available/)).toBeInTheDocument();
  });
});