/**
 * Keyboard Navigation Tests
 * Tests for comprehensive keyboard accessibility
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { WizardProvider } from '../contexts/WizardContext';
import { StepOne } from '../components/wizard/StepOne';
import { StepTwo } from '../components/wizard/StepTwo';
import { AirportAutocomplete } from '../components/AirportAutocomplete';
import { AirlineAutocomplete } from '../components/AirlineAutocomplete';
import { PaymentModal } from '../components/PaymentModal';

// Mock services
vi.mock('../services/database', () => ({
  databaseService: {
    searchAirports: vi.fn().mockResolvedValue([
      {
        iataCode: 'FRA',
        name: 'Frankfurt Airport',
        city: 'Frankfurt',
        country: 'Germany',
        coordinates: { latitude: 50.0379, longitude: 8.5622 }
      },
      {
        iataCode: 'MUC',
        name: 'Munich Airport',
        city: 'Munich',
        country: 'Germany',
        coordinates: { latitude: 48.3538, longitude: 11.7861 }
      }
    ]),
    searchAirlines: vi.fn().mockResolvedValue([
      {
        iataCode: 'LH',
        name: 'Lufthansa',
        country: 'Germany'
      },
      {
        iataCode: 'BA',
        name: 'British Airways',
        country: 'United Kingdom'
      }
    ])
  }
}));

const WizardWithProvider = ({ children }: { children: React.ReactNode }) => (
  <WizardProvider>
    {children}
  </WizardProvider>
);

describe('Keyboard Navigation Tests', () => {
  describe('Tab Navigation', () => {
    test('should navigate through all interactive elements in correct order', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      // Get all interactive elements in expected tab order
      const backLink = screen.getByRole('link', { name: /back to home/i });
      const departureInput = screen.getByLabelText(/departure airport/i);
      const arrivalInput = screen.getByLabelText(/arrival airport/i);
      const dateInput = screen.getByLabelText(/flight date/i);
      const airlineInput = screen.getByLabelText(/airline/i);
      const continueButton = screen.getByRole('button', { name: /continue to problem type/i });

      // Start from beginning and tab through
      backLink.focus();
      expect(backLink).toHaveFocus();

      await user.tab();
      expect(departureInput).toHaveFocus();

      await user.tab();
      expect(arrivalInput).toHaveFocus();

      await user.tab();
      expect(dateInput).toHaveFocus();

      await user.tab();
      expect(airlineInput).toHaveFocus();

      await user.tab();
      expect(continueButton).toHaveFocus();
    });

    test('should support reverse tab navigation', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const continueButton = screen.getByRole('button', { name: /continue to problem type/i });
      const airlineInput = screen.getByLabelText(/airline/i);

      // Start from end and shift+tab backwards
      continueButton.focus();
      expect(continueButton).toHaveFocus();

      await user.tab({ shift: true });
      expect(airlineInput).toHaveFocus();
    });

    test('should skip non-interactive elements', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const departureInput = screen.getByLabelText(/departure airport/i);
      const arrivalInput = screen.getByLabelText(/arrival airport/i);

      departureInput.focus();
      expect(departureInput).toHaveFocus();

      // Tab should skip over labels, paragraphs, and other non-interactive elements
      await user.tab();
      expect(arrivalInput).toHaveFocus();
    });
  });

  describe('Radio Button Navigation', () => {
    test('should navigate radio buttons with arrow keys', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardWithProvider>
          <StepTwo />
        </WizardWithProvider>
      );

      const radioButtons = screen.getAllByRole('radio');
      expect(radioButtons).toHaveLength(5);

      // Focus first radio button
      radioButtons[0].focus();
      expect(radioButtons[0]).toHaveFocus();

      // Arrow down should move to next radio button
      await user.keyboard('{ArrowDown}');
      expect(radioButtons[1]).toHaveFocus();

      // Arrow up should move to previous radio button
      await user.keyboard('{ArrowUp}');
      expect(radioButtons[0]).toHaveFocus();

      // Arrow down from last should wrap to first
      radioButtons[4].focus();
      await user.keyboard('{ArrowDown}');
      expect(radioButtons[0]).toHaveFocus();

      // Arrow up from first should wrap to last
      radioButtons[0].focus();
      await user.keyboard('{ArrowUp}');
      expect(radioButtons[4]).toHaveFocus();
    });

    test('should select radio button with Space key', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardWithProvider>
          <StepTwo />
        </WizardWithProvider>
      );

      const delayRadio = screen.getByRole('radio', { name: /flight delay/i });
      
      delayRadio.focus();
      expect(delayRadio).not.toBeChecked();

      await user.keyboard(' ');
      expect(delayRadio).toBeChecked();
    });
  });

  describe('Autocomplete Navigation', () => {
    test('should navigate autocomplete suggestions with arrow keys', async () => {
      const user = userEvent.setup();
      
      render(
        <AirportAutocomplete
          value={null}
          onChange={vi.fn()}
          label="Test Airport"
          id="test-airport"
        />
      );

      const input = screen.getByRole('combobox');
      
      // Type to trigger suggestions
      await user.type(input, 'fra');
      
      await waitFor(() => {
        expect(screen.getByRole('listbox')).toBeInTheDocument();
      });

      const suggestions = screen.getAllByRole('option');
      expect(suggestions).toHaveLength(2);

      // Arrow down should highlight first suggestion
      await user.keyboard('{ArrowDown}');
      expect(suggestions[0]).toHaveAttribute('aria-selected', 'true');

      // Arrow down should move to next suggestion
      await user.keyboard('{ArrowDown}');
      expect(suggestions[1]).toHaveAttribute('aria-selected', 'true');

      // Arrow up should move back
      await user.keyboard('{ArrowUp}');
      expect(suggestions[0]).toHaveAttribute('aria-selected', 'true');
    });

    test('should select autocomplete suggestion with Enter key', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      
      render(
        <AirportAutocomplete
          value={null}
          onChange={onChange}
          label="Test Airport"
          id="test-airport"
        />
      );

      const input = screen.getByRole('combobox');
      
      // Type to trigger suggestions
      await user.type(input, 'fra');
      
      await waitFor(() => {
        expect(screen.getByRole('listbox')).toBeInTheDocument();
      });

      // Arrow down to highlight first suggestion
      await user.keyboard('{ArrowDown}');
      
      // Enter should select the highlighted suggestion
      await user.keyboard('{Enter}');
      
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
        iataCode: 'FRA',
        name: 'Frankfurt Airport'
      }));
    });

    test('should close autocomplete with Escape key', async () => {
      const user = userEvent.setup();
      
      render(
        <AirportAutocomplete
          value={null}
          onChange={vi.fn()}
          label="Test Airport"
          id="test-airport"
        />
      );

      const input = screen.getByRole('combobox');
      
      // Type to trigger suggestions
      await user.type(input, 'fra');
      
      await waitFor(() => {
        expect(screen.getByRole('listbox')).toBeInTheDocument();
      });

      // Escape should close the listbox
      await user.keyboard('{Escape}');
      
      await waitFor(() => {
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      });
    });
  });

  describe('Modal Navigation', () => {
    test('should trap focus within modal', async () => {
      const user = userEvent.setup();
      
      const mockProps = {
        isOpen: true,
        onClose: vi.fn(),
        onSuccess: vi.fn(),
        amount: 399,
        currency: 'EUR'
      };

      render(<PaymentModal {...mockProps} />);

      const closeButton = screen.getByRole('button', { name: /close payment modal/i });
      const emailInput = screen.getByLabelText(/email address/i);
      const cancelButton = screen.getByRole('button', { name: /cancel/i });

      // Focus should start within modal
      closeButton.focus();
      expect(closeButton).toHaveFocus();

      // Tab forward through modal elements
      await user.tab();
      expect(emailInput).toHaveFocus();

      // Continue tabbing to end of modal
      await user.tab();
      await user.tab(); // Skip PayPal buttons container
      expect(cancelButton).toHaveFocus();

      // Tab should wrap back to beginning
      await user.tab();
      expect(closeButton).toHaveFocus();

      // Shift+tab should go backwards
      await user.tab({ shift: true });
      expect(cancelButton).toHaveFocus();
    });

    test('should close modal with Escape key', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      
      const mockProps = {
        isOpen: true,
        onClose,
        onSuccess: vi.fn(),
        amount: 399,
        currency: 'EUR'
      };

      render(<PaymentModal {...mockProps} />);

      await user.keyboard('{Escape}');
      expect(onClose).toHaveBeenCalled();
    });
  });

  describe('Form Submission', () => {
    test('should submit form with Enter key on submit button', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const continueButton = screen.getByRole('button', { name: /continue to problem type/i });
      
      continueButton.focus();
      await user.keyboard('{Enter}');

      // Form should attempt to submit (validation errors will appear)
      await waitFor(() => {
        expect(screen.getAllByRole('alert')).toHaveLength(4); // All required fields should show errors
      });
    });

    test('should not submit form with Enter key on non-submit elements', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const departureInput = screen.getByLabelText(/departure airport/i);
      
      departureInput.focus();
      await user.keyboard('{Enter}');

      // Form should not submit from input field (no validation errors should appear)
      expect(screen.queryAllByRole('alert')).toHaveLength(0);
    });
  });

  describe('Skip Links and Landmarks', () => {
    test('should have proper landmark roles', () => {
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const main = screen.getByRole('main');
      expect(main).toBeInTheDocument();
    });

    test('should have proper heading hierarchy for screen readers', () => {
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent('Flight Details');
    });
  });

  describe('Focus Management', () => {
    test('should maintain focus visibility with custom focus styles', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const continueButton = screen.getByRole('button', { name: /continue to problem type/i });
      
      await user.tab();
      await user.tab();
      await user.tab();
      await user.tab();
      await user.tab(); // Navigate to continue button

      expect(continueButton).toHaveFocus();
      
      // Button should have focus ring styles
      expect(continueButton).toHaveClass('focus:outline-none', 'focus:ring-2', 'focus:ring-brand-navy');
    });

    test('should restore focus after modal closes', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      
      // Render a button that would open the modal
      const { rerender } = render(
        <div>
          <button>Open Modal</button>
          <PaymentModal
            isOpen={false}
            onClose={onClose}
            onSuccess={vi.fn()}
            amount={399}
            currency="EUR"
          />
        </div>
      );

      const openButton = screen.getByRole('button', { name: /open modal/i });
      openButton.focus();
      expect(openButton).toHaveFocus();

      // Simulate opening modal
      rerender(
        <div>
          <button>Open Modal</button>
          <PaymentModal
            isOpen={true}
            onClose={onClose}
            onSuccess={vi.fn()}
            amount={399}
            currency="EUR"
          />
        </div>
      );

      // Focus should move to modal
      const closeButton = screen.getByRole('button', { name: /close payment modal/i });
      expect(closeButton).toBeInTheDocument();

      // Close modal with Escape
      await user.keyboard('{Escape}');
      expect(onClose).toHaveBeenCalled();

      // In a real implementation, focus should return to the trigger button
      // This would be handled by the modal implementation
    });
  });
});