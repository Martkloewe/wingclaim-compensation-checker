/**
 * Unit tests for wizard Step 1 - Flight details input
 * Tests form validation, submission, and user interactions
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WizardProvider } from '@/contexts/WizardContext';
import { StepOne } from '@/components/wizard/StepOne';
import { databaseService } from '@/services/database';
import { Airport, Airline } from '@/types/flight';

// Mock the database service
vi.mock('@/services/database', () => ({
  databaseService: {
    searchAirports: vi.fn(),
    searchAirlines: vi.fn(),
  }
}));

// Mock airports and airlines for testing
const mockAirports: Airport[] = [
  {
    iataCode: 'JFK',
    name: 'John F. Kennedy International Airport',
    city: 'New York',
    country: 'United States',
    coordinates: { latitude: 40.6413, longitude: -73.7781 }
  },
  {
    iataCode: 'LHR',
    name: 'London Heathrow Airport',
    city: 'London',
    country: 'United Kingdom',
    coordinates: { latitude: 51.4700, longitude: -0.4543 }
  }
];

const mockAirlines: Airline[] = [
  {
    iataCode: 'BA',
    name: 'British Airways',
    country: 'United Kingdom'
  },
  {
    iataCode: 'AA',
    name: 'American Airlines',
    country: 'United States'
  }
];

// Helper function to render StepOne with WizardProvider
const renderStepOne = () => {
  return render(
    <WizardProvider>
      <StepOne />
    </WizardProvider>
  );
};

describe('StepOne Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Setup default mock implementations
    vi.mocked(databaseService.searchAirports).mockResolvedValue(mockAirports);
    vi.mocked(databaseService.searchAirlines).mockResolvedValue(mockAirlines);
  });

  describe('Rendering', () => {
    it('renders all required form fields', () => {
      renderStepOne();
      
      expect(screen.getByLabelText(/departure airport/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/arrival airport/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/flight date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/airline/i)).toBeInTheDocument();
    });

    it('renders form title and description', () => {
      renderStepOne();
      
      expect(screen.getByText('Flight Details')).toBeInTheDocument();
      expect(screen.getByText(/please enter your flight information/i)).toBeInTheDocument();
    });

    it('renders navigation buttons', () => {
      renderStepOne();
      
      expect(screen.getByText(/back to home/i)).toBeInTheDocument();
      expect(screen.getByText(/continue to problem type/i)).toBeInTheDocument();
    });

    it('marks required fields with asterisk', () => {
      renderStepOne();
      
      const requiredFields = screen.getAllByText('*');
      expect(requiredFields).toHaveLength(4); // All 4 fields are required
    });
  });

  describe('Form Validation', () => {
    it('shows validation errors when submitting empty form', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const submitButton = screen.getByText(/continue to problem type/i);
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText(/departure airport is required/i)).toBeInTheDocument();
        expect(screen.getByText(/arrival airport is required/i)).toBeInTheDocument();
        expect(screen.getByText(/flight date is required/i)).toBeInTheDocument();
        expect(screen.getByText(/airline is required/i)).toBeInTheDocument();
      });
    });

    it('validates flight date cannot be in the future', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const dateInput = screen.getByLabelText(/flight date/i);
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);
      const futureDateString = futureDate.toISOString().split('T')[0];
      
      await user.type(dateInput, futureDateString);
      
      const submitButton = screen.getByText(/continue to problem type/i);
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText(/flight date cannot be in the future/i)).toBeInTheDocument();
      });
    });

    it('clears validation errors when fields are filled', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      // First trigger validation errors
      const submitButton = screen.getByText(/continue to problem type/i);
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText(/departure airport is required/i)).toBeInTheDocument();
      });
      
      // Then fill in departure airport
      const departureInput = screen.getByLabelText(/departure airport/i);
      await user.type(departureInput, 'JFK');
      
      await waitFor(() => {
        expect(screen.queryByText(/departure airport is required/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Autocomplete Functionality', () => {
    it('shows airport suggestions when typing', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const departureInput = screen.getByLabelText(/departure airport/i);
      await user.type(departureInput, 'JFK');
      
      await waitFor(() => {
        expect(databaseService.searchAirports).toHaveBeenCalledWith('JFK');
      });
    });

    it('shows airline suggestions when typing', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const airlineInput = screen.getByLabelText(/airline/i);
      await user.type(airlineInput, 'British');
      
      await waitFor(() => {
        expect(databaseService.searchAirlines).toHaveBeenCalledWith('British');
      });
    });

    it('handles autocomplete selection for airports', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const departureInput = screen.getByLabelText(/departure airport/i);
      await user.type(departureInput, 'JFK');
      
      await waitFor(() => {
        const suggestion = screen.getByText(/John F. Kennedy International Airport/);
        expect(suggestion).toBeInTheDocument();
      });
    });

    it('handles autocomplete selection for airlines', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const airlineInput = screen.getByLabelText(/airline/i);
      await user.type(airlineInput, 'British');
      
      await waitFor(() => {
        const suggestion = screen.getByText(/British Airways/);
        expect(suggestion).toBeInTheDocument();
      });
    });
  });

  describe('Date Picker', () => {
    it('accepts valid past dates', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const dateInput = screen.getByLabelText(/flight date/i);
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 7);
      const pastDateString = pastDate.toISOString().split('T')[0];
      
      await user.type(dateInput, pastDateString);
      
      expect(dateInput).toHaveValue(pastDateString);
    });

    it('has max date set to today', () => {
      renderStepOne();
      
      const dateInput = screen.getByLabelText(/flight date/i) as HTMLInputElement;
      const today = new Date().toISOString().split('T')[0];
      
      expect(dateInput.max).toBe(today);
    });
  });

  describe('Form Submission', () => {
    it('does not submit with invalid data', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const submitButton = screen.getByText(/continue to problem type/i);
      await user.click(submitButton);
      
      // Should still be on step 1 (form should not submit)
      expect(screen.getByText('Flight Details')).toBeInTheDocument();
    });

    it('prevents default form submission', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const form = screen.getByText(/continue to problem type/i).closest('form');
      const preventDefault = vi.fn();
      
      if (form) {
        fireEvent.submit(form, { preventDefault });
        expect(preventDefault).toHaveBeenCalled();
      }
    });
  });

  describe('Navigation', () => {
    it('renders back to home link', () => {
      renderStepOne();
      
      const backLink = screen.getByText(/back to home/i);
      expect(backLink).toBeInTheDocument();
      expect(backLink.closest('a')).toHaveAttribute('href', '/');
    });

    it('renders continue button', () => {
      renderStepOne();
      
      const continueButton = screen.getByText(/continue to problem type/i);
      expect(continueButton).toBeInTheDocument();
      expect(continueButton).toHaveAttribute('type', 'submit');
    });
  });

  describe('Accessibility', () => {
    it('has proper form labels', () => {
      renderStepOne();
      
      expect(screen.getByLabelText(/departure airport/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/arrival airport/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/flight date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/airline/i)).toBeInTheDocument();
    });

    it('has proper ARIA attributes for required fields', () => {
      renderStepOne();
      
      const departureInput = screen.getByLabelText(/departure airport/i);
      const arrivalInput = screen.getByLabelText(/arrival airport/i);
      const dateInput = screen.getByLabelText(/flight date/i);
      const airlineInput = screen.getByLabelText(/airline/i);
      
      expect(departureInput).toHaveAttribute('required');
      expect(arrivalInput).toHaveAttribute('required');
      expect(dateInput).toHaveAttribute('required');
      expect(airlineInput).toHaveAttribute('required');
    });

    it('displays error messages with proper ARIA attributes', async () => {
      const user = userEvent.setup();
      renderStepOne();
      
      const submitButton = screen.getByText(/continue to problem type/i);
      await user.click(submitButton);
      
      await waitFor(() => {
        const errorMessage = screen.getByText(/departure airport is required/i);
        expect(errorMessage).toHaveAttribute('role', 'alert');
      });
    });
  });

  describe('Responsive Design', () => {
    it('uses responsive grid classes', () => {
      renderStepOne();
      
      const gridContainers = document.querySelectorAll('.grid');
      expect(gridContainers.length).toBeGreaterThan(0);
      
      // Check for responsive classes
      const hasResponsiveClasses = Array.from(gridContainers).some(container => 
        container.className.includes('md:grid-cols-2')
      );
      expect(hasResponsiveClasses).toBe(true);
    });
  });
});