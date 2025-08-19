/**
 * Unit tests for StepIndicator component
 * Tests progress visualization and step display
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StepIndicator } from '@/components/wizard/StepIndicator';

describe('StepIndicator Component', () => {
  describe('Rendering', () => {
    it('renders current step and total steps', () => {
      render(<StepIndicator currentStep={1} totalSteps={6} />);
      
      expect(screen.getByText('Step 1 of 6')).toBeInTheDocument();
    });

    it('renders progress percentage', () => {
      render(<StepIndicator currentStep={3} totalSteps={6} />);
      
      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('uses default total steps of 6', () => {
      render(<StepIndicator currentStep={2} />);
      
      expect(screen.getByText('Step 2 of 6')).toBeInTheDocument();
      expect(screen.getByText('33%')).toBeInTheDocument();
    });

    it('renders all step numbers', () => {
      render(<StepIndicator currentStep={1} totalSteps={6} />);
      
      for (let i = 1; i <= 6; i++) {
        expect(screen.getByText(i.toString())).toBeInTheDocument();
      }
    });
  });

  describe('Progress Bar', () => {
    it('shows correct progress width for step 1', () => {
      render(<StepIndicator currentStep={1} totalSteps={6} />);
      
      const progressBar = document.querySelector('.bg-brand-navy');
      expect(progressBar).toHaveStyle({ width: '16.666666666666664%' });
    });

    it('shows correct progress width for step 3', () => {
      render(<StepIndicator currentStep={3} totalSteps={6} />);
      
      const progressBar = document.querySelector('.bg-brand-navy');
      expect(progressBar).toHaveStyle({ width: '50%' });
    });

    it('shows correct progress width for final step', () => {
      render(<StepIndicator currentStep={6} totalSteps={6} />);
      
      const progressBar = document.querySelector('.bg-brand-navy');
      expect(progressBar).toHaveStyle({ width: '100%' });
    });
  });

  describe('Step Styling', () => {
    it('styles completed steps correctly', () => {
      render(<StepIndicator currentStep={3} totalSteps={6} />);
      
      // Steps 1 and 2 should be completed (navy background)
      const stepElements = document.querySelectorAll('.w-8.h-8.rounded-full');
      const step1 = Array.from(stepElements).find(el => el.textContent === '1');
      const step2 = Array.from(stepElements).find(el => el.textContent === '2');
      
      expect(step1).toHaveClass('bg-brand-navy', 'text-white');
      expect(step2).toHaveClass('bg-brand-navy', 'text-white');
    });

    it('styles current step correctly', () => {
      render(<StepIndicator currentStep={3} totalSteps={6} />);
      
      const stepElements = document.querySelectorAll('.w-8.h-8.rounded-full');
      const currentStep = Array.from(stepElements).find(el => el.textContent === '3');
      
      expect(currentStep).toHaveClass('bg-brand-yellow', 'text-brand-navy', 'border-2', 'border-brand-navy');
    });

    it('styles future steps correctly', () => {
      render(<StepIndicator currentStep={3} totalSteps={6} />);
      
      const stepElements = document.querySelectorAll('.w-8.h-8.rounded-full');
      const futureStep = Array.from(stepElements).find(el => el.textContent === '4');
      
      expect(futureStep).toHaveClass('bg-gray-200', 'text-gray-500');
    });
  });

  describe('Custom Total Steps', () => {
    it('works with different total steps', () => {
      render(<StepIndicator currentStep={2} totalSteps={4} />);
      
      expect(screen.getByText('Step 2 of 4')).toBeInTheDocument();
      expect(screen.getByText('50%')).toBeInTheDocument();
      
      // Should only render 4 step circles
      const stepElements = document.querySelectorAll('.w-8.h-8.rounded-full');
      expect(stepElements).toHaveLength(4);
    });

    it('calculates percentage correctly for different totals', () => {
      render(<StepIndicator currentStep={1} totalSteps={3} />);
      
      expect(screen.getByText('33%')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles step 1 correctly', () => {
      render(<StepIndicator currentStep={1} totalSteps={6} />);
      
      const stepElements = document.querySelectorAll('.w-8.h-8.rounded-full');
      const step1 = Array.from(stepElements).find(el => el.textContent === '1');
      
      // Step 1 should be current (yellow), not completed
      expect(step1).toHaveClass('bg-brand-yellow', 'text-brand-navy');
    });

    it('handles final step correctly', () => {
      render(<StepIndicator currentStep={6} totalSteps={6} />);
      
      const stepElements = document.querySelectorAll('.w-8.h-8.rounded-full');
      const step6 = Array.from(stepElements).find(el => el.textContent === '6');
      
      // Final step should be current (yellow), not completed
      expect(step6).toHaveClass('bg-brand-yellow', 'text-brand-navy');
      expect(screen.getByText('100%')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper semantic structure', () => {
      render(<StepIndicator currentStep={3} totalSteps={6} />);
      
      // Should have progress information
      expect(screen.getByText('Step 3 of 6')).toBeInTheDocument();
      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('provides visual progress indication', () => {
      render(<StepIndicator currentStep={3} totalSteps={6} />);
      
      // Progress bar should be visible
      const progressBar = document.querySelector('.bg-brand-navy.h-2.rounded-full');
      expect(progressBar).toBeInTheDocument();
    });
  });
});