/**
 * Accessibility E2E Tests
 * Tests for WCAG 2.1 AA compliance and keyboard navigation
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { vi } from 'vitest';
import { WizardProvider } from '../contexts/WizardContext';
import { StepOne } from '../components/wizard/StepOne';
import { StepTwo } from '../components/wizard/StepTwo';
import { StepThree } from '../components/wizard/StepThree';
import { StepIndicator } from '../components/wizard/StepIndicator';
import { PaymentModal } from '../components/PaymentModal';
import test from 'node:test';
import test from 'node:test';
import { describe } from 'node:test';
import test from 'node:test';
import test from 'node:test';
import test from 'node:test';
import { describe } from 'node:test';
import test from 'node:test';
import test from 'node:test';
import test from 'node:test';
import test from 'node:test';
import test from 'node:test';
import test from 'node:test';
import { describe } from 'node:test';
import test from 'node:test';
import test from 'node:test';
import test from 'node:test';
import test from 'node:test';
import test from 'node:test';
import { describe } from 'node:test';
import { describe } from 'node:test';

// Extend Jest matchers
expect.extend(toHaveNoViolations);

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
      }
    ]),
    searchAirlines: vi.fn().mockResolvedValue([
      {
        iataCode: 'LH',
        name: 'Lufthansa',
        country: 'Germany'
      }
    ])
  }
}));

const WizardWithProvider = ({ children }: { children: React.ReactNode }) => (
  <WizardProvider>
    {children}
  </WizardProvider>
);

describe('Accessibility Tests', () => {
  describe('WCAG 2.1 AA Compliance', () => {
    test('StepOne should have no accessibility violations', async () => {
      const { container } = render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('StepTwo should have no accessibility violations', async () => {
      const { container } = render(
        <WizardWithProvider>
          <StepTwo />
        </WizardWithProvider>
      );

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('StepThree should have no accessibility violations', async () => {
      const { container } = render(
        <WizardWithProvider>
          <StepThree />
        </WizardWithProvider>
      );

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('StepIndicator should have no accessibility violations', async () => {
      const { container } = render(
        <StepIndicator currentStep={1} totalSteps={6} />
      );

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('PaymentModal should have no accessibility violations', async () => {
      const mockProps = {
        isOpen: true,
        onClose: vi.fn(),
        onSuccess: vi.fn(),
        amount: 399,
        currency: 'EUR'
      };

      const { container } = render(<PaymentModal {...mockProps} />);

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('Screen Reader Support', () => {
    test('should have proper heading hierarchy', () => {
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const mainHeading = screen.getByRole('heading', { level: 1 });
      expect(mainHeading).toHaveTextContent('Flight Details');
    });

    test('should have proper form labels and descriptions', () => {
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const departureInput = screen.getByLabelText(/departure airport/i);
      expect(departureInput).toHaveAttribute('required');
      expect(departureInput).toHaveAttribute('aria-autocomplete', 'list');
      expect(departureInput).toHaveAttribute('role', 'combobox');
    });

    test('should announce form errors with aria-live', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const continueButton = screen.getByRole('button', { name: /continue to problem type/i });
      
      // Submit form without filling required fields
      await user.click(continueButton);

      await waitFor(() => {
        const errorMessages = screen.getAllByRole('alert');
        expect(errorMessages.length).toBeGreaterThan(0);
        errorMessages.forEach(error => {
          expect(error).toHaveAttribute('aria-live', 'polite');
        });
      });
    });

    test('should have proper ARIA attributes for progress indicator', () => {
      render(<StepIndicator currentStep={3} totalSteps={6} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '3');
      expect(progressBar).toHaveAttribute('aria-valuemin', '1');
      expect(progressBar).toHaveAttribute('aria-valuemax', '6');
      expect(progressBar).toHaveAttribute('aria-label', 'Step 3 of 6, 50% complete');
    });

    test('should have proper modal ARIA attributes', () => {
      const mockProps = {
        isOpen: true,
        onClose: vi.fn(),
        onSuccess: vi.fn(),
        amount: 399,
        currency: 'EUR'
      };

      render(<PaymentModal {...mockProps} />);

      const modal = screen.getByRole('dialog');
      expect(modal).toHaveAttribute('aria-modal', 'true');
      expect(modal).toHaveAttribute('aria-labelledby', 'payment-modal-title');
    });

    test('should have proper fieldset and legend elements', () => {
      render(
        <WizardWithProvider>
          <StepTwo />
        </WizardWithProvider>
      );

      const fieldset = screen.getByRole('group');
      expect(fieldset).toBeInTheDocument();
    });
  });

  describe('Color Contrast and Visual Accessibility', () => {
    test('should use brand colors with sufficient contrast', () => {
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveClass('text-brand-navy');
      
      // Test that the heading is visible and properly styled
      expect(heading).toBeVisible();
      expect(heading).toHaveClass('font-bold');
    });

    test('should handle high contrast mode preferences', () => {
      // Mock high contrast media query
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation(query => ({
          matches: query === '(prefers-contrast: high)',
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      // Test should pass without errors in high contrast mode
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    test('should respect reduced motion preferences', () => {
      // Mock reduced motion media query
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation(query => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      render(<StepIndicator currentStep={1} totalSteps={6} />);

      // Test should pass without errors with reduced motion
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });
  });

  describe('Error Handling and Validation', () => {
    test('should provide clear error messages with proper ARIA attributes', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const continueButton = screen.getByRole('button', { name: /continue to problem type/i });
      
      // Submit form to trigger validation errors
      await user.click(continueButton);

      await waitFor(() => {
        const errorMessages = screen.getAllByRole('alert');
        expect(errorMessages.length).toBeGreaterThan(0);
        
        errorMessages.forEach(error => {
          expect(error).toHaveAttribute('aria-live', 'polite');
        });
      });
    });

    test('should associate error messages with form fields', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardWithProvider>
          <StepOne />
        </WizardWithProvider>
      );

      const departureInput = screen.getByLabelText(/departure airport/i);
      const continueButton = screen.getByRole('button', { name: /continue to problem type/i });
      
      // Submit form to trigger validation
      await user.click(continueButton);

      await waitFor(() => {
        expect(departureInput).toHaveAttribute('aria-invalid', 'true');
      });
    });
  });
});