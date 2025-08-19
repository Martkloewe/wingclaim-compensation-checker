/**
 * @vitest-environment jsdom
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Home from '../app/page';

// Mock Next.js Link component
vi.mock('next/link', () => {
  return {
    default: function MockLink({ children, href, ...props }: any) {
      return (
        <a href={href} {...props}>
          {children}
        </a>
      );
    }
  };
});

const renderComponent = (component: React.ReactElement) => {
  return render(component);
};

describe('Landing Page E2E Tests', () => {
  beforeEach(() => {
    // Reset any mocks or state before each test
  });

  describe('Hero Section', () => {
    it('should display the main heading with brand colors', () => {
      renderComponent(<Home />);
      
      const mainHeading = screen.getByRole('heading', { level: 1 });
      expect(mainHeading).toBeInTheDocument();
      expect(mainHeading).toHaveTextContent('Get Your Flight Compensation');
      
      // Check for the yellow highlighted text
      const yellowText = screen.getByText('You Deserve');
      expect(yellowText).toBeInTheDocument();
    });

    it('should display the value proposition clearly', () => {
      renderComponent(<Home />);
      
      const valueProposition = screen.getByText(/Check your eligibility for flight compensation/);
      expect(valueProposition).toBeInTheDocument();
      expect(valueProposition).toHaveTextContent('EU261, UK261, Montreal Convention, and US-DOT regulations');
    });

    it('should display key benefits with icons and descriptions', () => {
      renderComponent(<Home />);
      
      // Check for benefit titles
      expect(screen.getByText('Instant Results')).toBeInTheDocument();
      expect(screen.getByText('Global Coverage')).toBeInTheDocument();
      expect(screen.getByText('Professional Letters')).toBeInTheDocument();
      
      // Check for benefit descriptions
      expect(screen.getByText('Get your compensation eligibility in minutes')).toBeInTheDocument();
      expect(screen.getByText('EU261, UK261, Montreal Convention & US-DOT')).toBeInTheDocument();
      expect(screen.getByText('Legal claim documents ready to send')).toBeInTheDocument();
    });

    it('should have a prominent call-to-action button', () => {
      renderComponent(<Home />);
      
      const ctaButton = screen.getByRole('link', { name: /Check Your Compensation Now/i });
      expect(ctaButton).toBeInTheDocument();
      expect(ctaButton).toHaveAttribute('href', '/claim');
    });

    it('should display pricing information', () => {
      renderComponent(<Home />);
      
      const pricingInfo = screen.getByText('Free eligibility check • €3.99 for professional claim letter');
      expect(pricingInfo).toBeInTheDocument();
    });
  });

  describe('How It Works Section', () => {
    it('should display the how it works section with 3 steps', () => {
      renderComponent(<Home />);
      
      const sectionTitle = screen.getByRole('heading', { name: /How It Works/i });
      expect(sectionTitle).toBeInTheDocument();
      
      // Check for step numbers
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
      
      // Check for step titles
      expect(screen.getByText('Enter Flight Details')).toBeInTheDocument();
      expect(screen.getByText('Describe the Problem')).toBeInTheDocument();
      expect(screen.getByText('Get Instant Results')).toBeInTheDocument();
    });

    it('should display step descriptions', () => {
      renderComponent(<Home />);
      
      expect(screen.getByText('Provide your flight information with our smart autocomplete')).toBeInTheDocument();
      expect(screen.getByText('Tell us what went wrong: delay, cancellation, or other issues')).toBeInTheDocument();
      expect(screen.getByText('Our system calculates your compensation automatically')).toBeInTheDocument();
    });
  });

  describe('Trust Indicators Section', () => {
    it('should display trust indicators with correct values', () => {
      renderComponent(<Home />);
      
      const trustTitle = screen.getByRole('heading', { name: /Trusted by Passengers Worldwide/i });
      expect(trustTitle).toBeInTheDocument();
      
      // Check for trust indicator values
      expect(screen.getByText('€600')).toBeInTheDocument();
      expect(screen.getByText('3hrs')).toBeInTheDocument();
      expect(screen.getByText('6yrs')).toBeInTheDocument();
      expect(screen.getByText('24/7')).toBeInTheDocument();
      
      // Check for descriptions
      expect(screen.getByText('Max EU261 Compensation')).toBeInTheDocument();
      expect(screen.getByText('Delay Threshold')).toBeInTheDocument();
      expect(screen.getByText('Claim Time Limit')).toBeInTheDocument();
      expect(screen.getByText('Available Anytime')).toBeInTheDocument();
    });
  });

  describe('Final CTA Section', () => {
    it('should display final call-to-action section', () => {
      renderComponent(<Home />);
      
      const finalCtaTitle = screen.getByRole('heading', { name: /Ready to Claim Your Compensation/i });
      expect(finalCtaTitle).toBeInTheDocument();
      
      const finalCtaButton = screen.getByRole('link', { name: /Start Your Free Check Now/i });
      expect(finalCtaButton).toBeInTheDocument();
      expect(finalCtaButton).toHaveAttribute('href', '/claim');
    });
  });

  describe('Responsive Design', () => {
    it('should have mobile-first responsive classes', () => {
      renderComponent(<Home />);
      
      const mainHeading = screen.getByRole('heading', { level: 1 });
      expect(mainHeading).toHaveClass('text-4xl', 'md:text-5xl', 'lg:text-6xl');
    });

    it('should have responsive grid layouts', () => {
      renderComponent(<Home />);
      
      // Check for responsive grid classes in benefits section
      const benefitsContainer = screen.getByText('Instant Results').closest('.grid');
      expect(benefitsContainer).toHaveClass('grid-cols-1', 'md:grid-cols-3');
      
      // Check for responsive grid classes in how it works section
      const stepsContainer = screen.getByText('Enter Flight Details').closest('.grid');
      expect(stepsContainer).toHaveClass('grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3');
    });
  });

  describe('Brand Colors', () => {
    it('should use correct brand colors throughout the page', () => {
      renderComponent(<Home />);
      
      // Check navy background
      const heroSection = screen.getByRole('main');
      expect(heroSection.closest('div')).toHaveClass('bg-brand-navy');
      
      // Check yellow accent color
      const yellowText = screen.getByText('You Deserve');
      expect(yellowText).toHaveClass('text-brand-yellow');
      
      // Check CTA button colors
      const ctaButton = screen.getByRole('link', { name: /Check Your Compensation Now/i });
      expect(ctaButton).toHaveClass('bg-brand-yellow', 'text-brand-navy');
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading hierarchy', () => {
      renderComponent(<Home />);
      
      const h1 = screen.getByRole('heading', { level: 1 });
      expect(h1).toBeInTheDocument();
      
      const h2Elements = screen.getAllByRole('heading', { level: 2 });
      expect(h2Elements.length).toBeGreaterThan(0);
      
      const h3Elements = screen.getAllByRole('heading', { level: 3 });
      expect(h3Elements.length).toBeGreaterThan(0);
    });

    it('should have accessible link text', () => {
      renderComponent(<Home />);
      
      const ctaButtons = screen.getAllByRole('link');
      ctaButtons.forEach(button => {
        expect(button).toHaveAccessibleName();
      });
    });
  });

  describe('User Interactions', () => {
    it('should handle CTA button clicks', () => {
      renderComponent(<Home />);
      
      const ctaButton = screen.getByRole('link', { name: /Check Your Compensation Now/i });
      
      // Simulate click
      fireEvent.click(ctaButton);
      
      // In a real E2E test, this would navigate to /claim
      expect(ctaButton).toHaveAttribute('href', '/claim');
    });

    it('should have hover effects on interactive elements', () => {
      renderComponent(<Home />);
      
      const ctaButton = screen.getByRole('link', { name: /Check Your Compensation Now/i });
      expect(ctaButton).toHaveClass('hover:bg-yellow-400', 'hover:scale-105');
    });
  });

  describe('Content Quality', () => {
    it('should have clear and compelling copy', () => {
      renderComponent(<Home />);
      
      // Check for key messaging
      expect(screen.getByText(/Get Your Flight Compensation/)).toBeInTheDocument();
      expect(screen.getByText(/You Deserve/)).toBeInTheDocument();
      expect(screen.getByText(/Professional claim letters generated instantly/)).toBeInTheDocument();
      expect(screen.getByText(/Join thousands of passengers/)).toBeInTheDocument();
    });

    it('should mention all supported regulations', () => {
      renderComponent(<Home />);
      
      const regulationsText = screen.getByText(/EU261, UK261, Montreal Convention, and US-DOT regulations/);
      expect(regulationsText).toBeInTheDocument();
    });
  });

  describe('Performance Considerations', () => {
    it('should not have excessive DOM elements', () => {
      const { container } = renderComponent(<Home />);
      
      // Basic check that the page renders without excessive nesting
      const allElements = container.querySelectorAll('*');
      expect(allElements.length).toBeLessThan(200); // Reasonable limit
    });

    it('should use semantic HTML elements', () => {
      renderComponent(<Home />);
      
      // Check for semantic elements
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getAllByRole('heading').length).toBeGreaterThan(0);
      expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
    });
  });
});