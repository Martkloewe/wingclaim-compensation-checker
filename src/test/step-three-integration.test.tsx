/**
 * StepThree Integration Test
 * Test the actual functionality without complex mocking
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { StepThree } from '@/components/wizard/StepThree';
import { WizardProvider } from '@/contexts/WizardContext';
import { ProblemType } from '@/types/flight';

// Create a test wrapper that provides the wizard context
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <WizardProvider>
      {children}
    </WizardProvider>
  );
};

describe('StepThree Integration Tests', () => {
  it('renders correctly when no problem type is selected', () => {
    render(
      <TestWrapper>
        <StepThree />
      </TestWrapper>
    );
    
    expect(screen.getByText('Please select a problem type first.')).toBeInTheDocument();
  });

  it('renders the component without crashing', () => {
    render(
      <TestWrapper>
        <StepThree />
      </TestWrapper>
    );
    
    // Component should render without throwing errors
    expect(screen.getByText(/Back to Problem Selection/)).toBeInTheDocument();
  });

  it('has proper form structure when rendered', () => {
    render(
      <TestWrapper>
        <StepThree />
      </TestWrapper>
    );
    
    // Should have a back button
    const backButton = screen.getByText('← Back to Problem Selection');
    expect(backButton).toBeInTheDocument();
    
    // Should be clickable
    fireEvent.click(backButton);
  });
});