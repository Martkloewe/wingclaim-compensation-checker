/**
 * StepSix Simple Integration Tests
 * Basic tests for results display functionality
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StepSix } from '@/components/wizard/StepSix';
import { WizardProvider } from '@/contexts/WizardContext';
import { CompensationLaw, Currency, ProblemType, DistanceBand } from '@/types/flight';

// Simple mock implementations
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
  flightDate: new Date('2024-01-15'),
  problemType: ProblemType.DELAY,
  additionalDetails: {
    delayDuration: 4,
    foodHotelProvided: false
  }
};

const mockEligibilityResult = {
  eligible: true,
  compensationAmount: 400,
  currency: Currency.EUR,
  reasoning: 'Flight delayed 4 hours, exceeding 3-hour threshold for medium-haul flights under EU261',
  distanceBand: DistanceBand.MEDIUM,
  applicableLaw: CompensationLaw.EU261
};

// Mock hooks with simple implementations
vi.mock('@/hooks/useWizardData', () => ({
  useWizardData: () => ({
    flightData: mockCompleteFlightData,
    distance: 500,
    applicableLaw: CompensationLaw.EU261,
    eligibilityResult: mockEligibilityResult
  })
}));

vi.mock('@/hooks/useWizardNavigation', () => ({
  useWizardNavigation: () => ({
    previousStep: mockPreviousStep
  })
}));

const renderStepSix = () => {
  return render(
    <WizardProvider>
      <StepSix />
    </WizardProvider>
  );
};

describe('StepSix Simple Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the results display interface', () => {
    renderStepSix();
    
    expect(screen.getByText('Your Compensation Analysis')).toBeInTheDocument();
    expect(screen.getByText('Complete analysis of your flight compensation claim')).toBeInTheDocument();
  });

  it('displays eligible result correctly', () => {
    renderStepSix();
    
    expect(screen.getByText('You Are Eligible for Compensation!')).toBeInTheDocument();
    expect(screen.getByText('400 EUR')).toBeInTheDocument();
    expect(screen.getByText('Estimated compensation amount')).toBeInTheDocument();
  });

  it('shows flight details summary', () => {
    renderStepSix();
    
    expect(screen.getByText('Flight Details')).toBeInTheDocument();
    expect(screen.getByText('Frankfurt (FRA) → Paris (CDG)')).toBeInTheDocument();
    expect(screen.getByText('Lufthansa')).toBeInTheDocument();
    expect(screen.getByText('January 15, 2024')).toBeInTheDocument();
  });

  it('displays problem type and distance information', () => {
    renderStepSix();
    
    expect(screen.getByText('delay')).toBeInTheDocument();
    expect(screen.getByText('500 km (Medium-haul (250-1,500 km))')).toBeInTheDocument();
    expect(screen.getByText('EU261')).toBeInTheDocument();
  });

  it('shows additional details section', () => {
    renderStepSix();
    
    expect(screen.getByText('Additional Details')).toBeInTheDocument();
    expect(screen.getByText('4 hours')).toBeInTheDocument();
    expect(screen.getByText('No')).toBeInTheDocument(); // Food/Hotel provided
  });

  it('displays analysis reasoning', () => {
    renderStepSix();
    
    expect(screen.getByText(/Flight delayed 4 hours, exceeding 3-hour threshold/)).toBeInTheDocument();
  });

  it('shows extraordinary circumstances disclaimer', () => {
    renderStepSix();
    
    expect(screen.getByText('⚠️ Important Disclaimer')).toBeInTheDocument();
    expect(screen.getByText(/Airlines may deny compensation claims citing/)).toBeInTheDocument();
  });

  it('displays PDF purchase section', () => {
    renderStepSix();
    
    expect(screen.getByText('Get Your Professional Claim Letter')).toBeInTheDocument();
    expect(screen.getByText('€3.99')).toBeInTheDocument();
    expect(screen.getByText('Purchase Claim Letter PDF')).toBeInTheDocument();
  });

  it('has navigation buttons', () => {
    renderStepSix();
    
    expect(screen.getByText('← Back to Rules Analysis')).toBeInTheDocument();
    expect(screen.getByText('Check Another Flight →')).toBeInTheDocument();
  });

  it('handles PDF purchase button click', () => {
    // Mock window.alert
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    
    renderStepSix();
    
    const purchaseButton = screen.getByText('Purchase Claim Letter PDF');
    fireEvent.click(purchaseButton);
    
    expect(alertSpy).toHaveBeenCalledWith('PDF purchase functionality will be implemented in the next task!');
    
    alertSpy.mockRestore();
  });

  it('handles back navigation', () => {
    renderStepSix();
    
    const backButton = screen.getByText('← Back to Rules Analysis');
    fireEvent.click(backButton);
    
    expect(mockPreviousStep).toHaveBeenCalled();
  });

  it('shows correct law icon', () => {
    renderStepSix();
    
    expect(screen.getByText('🇪🇺')).toBeInTheDocument();
  });
});

describe('StepSix Not Eligible Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock not eligible result
    vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
      flightData: mockCompleteFlightData,
      distance: 500,
      applicableLaw: CompensationLaw.EU261,
      eligibilityResult: {
        eligible: false,
        compensationAmount: undefined,
        currency: Currency.EUR,
        reasoning: 'Flight delayed 2 hours, below 3-hour threshold for medium-haul flights under EU261',
        distanceBand: DistanceBand.MEDIUM,
        applicableLaw: CompensationLaw.EU261
      }
    });
  });

  it('displays not eligible result correctly', () => {
    renderStepSix();
    
    expect(screen.getByText('Analysis Complete')).toBeInTheDocument();
    expect(screen.getByText(/Flight delayed 2 hours, below 3-hour threshold/)).toBeInTheDocument();
    expect(screen.queryByText('400 EUR')).not.toBeInTheDocument();
  });

  it('still shows PDF purchase option for not eligible cases', () => {
    renderStepSix();
    
    expect(screen.getByText('Get Your Professional Claim Letter')).toBeInTheDocument();
    expect(screen.getByText('€3.99')).toBeInTheDocument();
  });
});

describe('StepSix Missing Data Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock incomplete data
    vi.mocked(require('@/hooks/useWizardData').useWizardData).mockReturnValue({
      flightData: {
        departureAirport: null,
        arrivalAirport: null
      },
      distance: null,
      applicableLaw: null,
      eligibilityResult: null
    });
  });

  it('shows incomplete analysis message when data is missing', () => {
    renderStepSix();
    
    expect(screen.getByText('Incomplete Analysis')).toBeInTheDocument();
    expect(screen.getByText(/We need to complete the full analysis/)).toBeInTheDocument();
  });

  it('provides back navigation for incomplete data', () => {
    renderStepSix();
    
    expect(screen.getByText('← Back to Complete Analysis')).toBeInTheDocument();
  });
});