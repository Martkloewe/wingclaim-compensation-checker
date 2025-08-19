/**
 * Simple unit tests for StepTwo component
 * Basic functionality tests without complex mocking
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { StepTwo } from '@/components/wizard/StepTwo';
import { WizardProvider } from '@/contexts/WizardContext';
import { ProblemType } from '@/types/flight';

// Simple test wrapper
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <WizardProvider>
    {children}
  </WizardProvider>
);

describe('StepTwo Simple Tests', () => {
  it('renders without crashing', () => {
    render(
      <TestWrapper>
        <StepTwo />
      </TestWrapper>
    );
    
    expect(screen.getByText('What Problem Occurred?')).toBeInTheDocument();
  });

  it('displays all problem type options', () => {
    render(
      <TestWrapper>
        <StepTwo />
      </TestWrapper>
    );
    
    expect(screen.getByText('Flight Delay')).toBeInTheDocument();
    expect(screen.getByText('Flight Cancellation')).toBeInTheDocument();
    expect(screen.getByText('Denied Boarding')).toBeInTheDocument();
    expect(screen.getByText('Class Downgrade')).toBeInTheDocument();
    expect(screen.getByText('Baggage Issues')).toBeInTheDocument();
  });

  it('has radio buttons for problem selection', () => {
    render(
      <TestWrapper>
        <StepTwo />
      </TestWrapper>
    );
    
    const radioButtons = screen.getAllByRole('radio');
    expect(radioButtons).toHaveLength(5);
    
    // All should be unchecked initially
    radioButtons.forEach(radio => {
      expect(radio).not.toBeChecked();
    });
  });

  it('allows selecting a problem type', () => {
    render(
      <TestWrapper>
        <StepTwo />
      </TestWrapper>
    );
    
    const delayRadio = screen.getByRole('radio', { name: /Flight Delay/ });
    fireEvent.click(delayRadio);
    
    expect(delayRadio).toBeChecked();
  });

  it('has navigation buttons', () => {
    render(
      <TestWrapper>
        <StepTwo />
      </TestWrapper>
    );
    
    expect(screen.getByText('← Back to Flight Details')).toBeInTheDocument();
    expect(screen.getByText('Continue to Additional Details →')).toBeInTheDocument();
  });

  it('has proper form structure', () => {
    render(
      <TestWrapper>
        <StepTwo />
      </TestWrapper>
    );
    
    // Check form element exists (using querySelector since form role isn't always recognized)
    const form = document.querySelector('form');
    expect(form).toBeInTheDocument();
    
    const radioButtons = screen.getAllByRole('radio');
    radioButtons.forEach(radio => {
      expect(radio).toHaveAttribute('name', 'problemType');
    });
  });
});