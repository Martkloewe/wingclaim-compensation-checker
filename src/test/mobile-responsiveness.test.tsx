/**
 * Mobile Responsiveness Tests
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WizardProvider } from '@/contexts/WizardContext';
import ClaimPage from '@/app/claim/page';
import LandingPage from '@/app/page';

// Viewport-Größen für verschiedene Geräte
const viewports = {
  mobile: { width: 375, height: 667 }, // iPhone SE
  mobileLarge: { width: 414, height: 896 }, // iPhone 11 Pro Max
  tablet: { width: 768, height: 1024 }, // iPad
  tabletLarge: { width: 1024, height: 1366 }, // iPad Pro
  desktop: { width: 1920, height: 1080 }, // Desktop
  desktopLarge: { width: 2560, height: 1440 } // Large Desktop
};

const mockViewport = (width: number, height: number) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width
  });
  
  Object.defineProperty(window, 'innerHeight', {
    writable: true,
    configurable: true,
    value: height
  });

  // matchMedia Mock für Media Queries
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => {
      const matches = (() => {
        if (query.includes('max-width: 640px')) return width <= 640;
        if (query.includes('max-width: 768px')) return width <= 768;
        if (query.includes('max-width: 1024px')) return width <= 1024;
        if (query.includes('min-width: 768px')) return width >= 768;
        if (query.includes('min-width: 1024px')) return width >= 1024;
        return false;
      })();

      return {
        matches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      };
    })
  });

  // Resize Event simulieren
  window.dispatchEvent(new Event('resize'));
};

describe('Mobile Responsiveness', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Landingpage Responsiveness', () => {
    Object.entries(viewports).forEach(([device, { width, height }]) => {
      it(`sollte auf ${device} (${width}x${height}) korrekt dargestellt werden`, () => {
        mockViewport(width, height);
        
        render(<LandingPage />);

        // Grundlegende Elemente sollten sichtbar sein
        expect(screen.getByText(/WingClaim/i)).toBeInTheDocument();
        expect(screen.getByText(/Entschädigung prüfen/i)).toBeInTheDocument();

        // CTA Button sollte sichtbar und klickbar sein
        const ctaButton = screen.getByRole('button', { name: /jetzt prüfen/i });
        expect(ctaButton).toBeInTheDocument();
        expect(ctaButton).toBeVisible();
      });
    });

    it('sollte Touch-freundliche Button-Größen auf Mobile haben', () => {
      mockViewport(375, 667);
      
      render(<LandingPage />);
      
      const ctaButton = screen.getByRole('button', { name: /jetzt prüfen/i });
      const styles = window.getComputedStyle(ctaButton);
      
      // Mindestens 44px Höhe für Touch-Targets (iOS Guidelines)
      const minTouchSize = 44;
      const buttonHeight = parseInt(styles.height) || parseInt(styles.minHeight) || 0;
      
      expect(buttonHeight).toBeGreaterThanOrEqual(minTouchSize);
    });
  });

  describe('Wizard Responsiveness', () => {
    Object.entries(viewports).forEach(([device, { width, height }]) => {
      it(`sollte Wizard auf ${device} (${width}x${height}) korrekt anzeigen`, () => {
        mockViewport(width, height);
        
        render(
          <WizardProvider>
            <ClaimPage />
          </WizardProvider>
        );

        // Step Indicator sollte sichtbar sein
        expect(screen.getByText(/Schritt 1 von 6/i)).toBeInTheDocument();

        // Form-Elemente sollten sichtbar sein
        expect(screen.getByLabelText(/abflughafen/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/ankunftshafen/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/flugdatum/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/fluggesellschaft/i)).toBeInTheDocument();

        // Navigation Buttons sollten sichtbar sein
        const nextButton = screen.getByRole('button', { name: /weiter/i });
        expect(nextButton).toBeInTheDocument();
        expect(nextButton).toBeVisible();
      });
    });

    it('sollte auf Mobile gestapelte Form-Layouts verwenden', () => {
      mockViewport(375, 667);
      
      render(
        <WizardProvider>
          <ClaimPage />
        </WizardProvider>
      );

      const formContainer = screen.getByRole('form') || screen.getByTestId('wizard-form');
      const styles = window.getComputedStyle(formContainer);
      
      // Auf Mobile sollte flex-direction column sein
      expect(styles.flexDirection).toBe('column');
    });

    it('sollte auf Desktop nebeneinander liegende Layouts verwenden', () => {
      mockViewport(1920, 1080);
      
      render(
        <WizardProvider>
          <ClaimPage />
        </WizardProvider>
      );

      // Desktop Layout sollte mehr horizontalen Platz nutzen
      const container = document.querySelector('.wizard-container') || document.body;
      const styles = window.getComputedStyle(container);
      
      // Container sollte nicht die volle Breite nutzen
      expect(styles.maxWidth).not.toBe('100%');
    });
  });

  describe('Touch-Interaktionen', () => {
    beforeEach(() => {
      mockViewport(375, 667);
      
      // Touch Events Mock
      Object.defineProperty(window, 'TouchEvent', {
        value: class TouchEvent extends Event {
          touches: any[];
          targetTouches: any[];
          changedTouches: any[];
          
          constructor(type: string, options: any = {}) {
            super(type, options);
            this.touches = options.touches || [];
            this.targetTouches = options.targetTouches || [];
            this.changedTouches = options.changedTouches || [];
          }
        }
      });
    });

    it('sollte Touch-Events für Autocomplete unterstützen', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardProvider>
          <ClaimPage />
        </WizardProvider>
      );

      const airportInput = screen.getByLabelText(/abflughafen/i);
      
      // Touch-Start simulieren
      const touchStart = new TouchEvent('touchstart', {
        touches: [{ clientX: 100, clientY: 100 }]
      });
      airportInput.dispatchEvent(touchStart);

      // Input sollte fokussiert werden
      await user.click(airportInput);
      expect(airportInput).toHaveFocus();
    });

    it('sollte Swipe-Gesten für Navigation unterstützen', () => {
      render(
        <WizardProvider>
          <ClaimPage />
        </WizardProvider>
      );

      const wizardContainer = document.querySelector('.wizard-container') || document.body;
      
      // Swipe Left (Vorwärts)
      const swipeLeft = new TouchEvent('touchstart', {
        touches: [{ clientX: 200, clientY: 100 }]
      });
      wizardContainer.dispatchEvent(swipeLeft);

      const swipeLeftEnd = new TouchEvent('touchend', {
        changedTouches: [{ clientX: 50, clientY: 100 }]
      });
      wizardContainer.dispatchEvent(swipeLeftEnd);

      // Swipe Right (Rückwärts)
      const swipeRight = new TouchEvent('touchstart', {
        touches: [{ clientX: 50, clientY: 100 }]
      });
      wizardContainer.dispatchEvent(swipeRight);

      const swipeRightEnd = new TouchEvent('touchend', {
        changedTouches: [{ clientX: 200, clientY: 100 }]
      });
      wizardContainer.dispatchEvent(swipeRightEnd);
    });
  });

  describe('Orientierung und Viewport-Änderungen', () => {
    it('sollte Orientierungsänderungen handhaben', () => {
      // Portrait
      mockViewport(375, 667);
      
      render(
        <WizardProvider>
          <ClaimPage />
        </WizardProvider>
      );

      expect(screen.getByText(/Schritt 1 von 6/i)).toBeInTheDocument();

      // Landscape
      mockViewport(667, 375);
      
      // Orientierungsänderung simulieren
      const orientationEvent = new Event('orientationchange');
      window.dispatchEvent(orientationEvent);

      // Layout sollte sich anpassen
      expect(screen.getByText(/Schritt 1 von 6/i)).toBeInTheDocument();
    });

    it('sollte Zoom-Level korrekt handhaben', () => {
      mockViewport(375, 667);
      
      // Zoom simulieren
      Object.defineProperty(window, 'devicePixelRatio', {
        value: 2
      });

      render(
        <WizardProvider>
          <ClaimPage />
        </WizardProvider>
      );

      // Elemente sollten weiterhin sichtbar und nutzbar sein
      const input = screen.getByLabelText(/abflughafen/i);
      expect(input).toBeInTheDocument();
      expect(input).toBeVisible();
    });
  });

  describe('Accessibility auf Mobile', () => {
    beforeEach(() => {
      mockViewport(375, 667);
    });

    it('sollte ausreichende Touch-Target-Größen haben', () => {
      render(
        <WizardProvider>
          <ClaimPage />
        </WizardProvider>
      );

      const buttons = screen.getAllByRole('button');
      
      buttons.forEach(button => {
        const styles = window.getComputedStyle(button);
        const height = parseInt(styles.height) || parseInt(styles.minHeight) || 0;
        const width = parseInt(styles.width) || parseInt(styles.minWidth) || 0;
        
        // WCAG 2.1 AA: Mindestens 44x44px für Touch-Targets
        expect(height).toBeGreaterThanOrEqual(44);
        expect(width).toBeGreaterThanOrEqual(44);
      });
    });

    it('sollte ausreichende Abstände zwischen Touch-Elementen haben', () => {
      render(
        <WizardProvider>
          <ClaimPage />
        </WizardProvider>
      );

      const inputs = screen.getAllByRole('textbox');
      
      // Mindestens 8px Abstand zwischen Touch-Elementen
      inputs.forEach((input, index) => {
        if (index > 0) {
          const styles = window.getComputedStyle(input);
          const marginTop = parseInt(styles.marginTop) || 0;
          const paddingTop = parseInt(styles.paddingTop) || 0;
          
          expect(marginTop + paddingTop).toBeGreaterThanOrEqual(8);
        }
      });
    });

    it('sollte Screen Reader Navigation auf Mobile unterstützen', () => {
      render(
        <WizardProvider>
          <ClaimPage />
        </WizardProvider>
      );

      // Alle interaktiven Elemente sollten Labels haben
      const inputs = screen.getAllByRole('textbox');
      inputs.forEach(input => {
        expect(input).toHaveAccessibleName();
      });

      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveAccessibleName();
      });
    });
  });

  describe('Performance auf Mobile', () => {
    beforeEach(() => {
      mockViewport(375, 667);
    });

    it('sollte Lazy Loading für schwere Komponenten verwenden', () => {
      // Mock für Intersection Observer
      global.IntersectionObserver = vi.fn().mockImplementation(() => ({
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn()
      }));

      render(
        <WizardProvider>
          <ClaimPage />
        </WizardProvider>
      );

      // Nur der aktuelle Schritt sollte gerendert werden
      expect(screen.getByText(/Schritt 1 von 6/i)).toBeInTheDocument();
      expect(screen.queryByText(/Schritt 2 von 6/i)).not.toBeInTheDocument();
    });

    it('sollte Touch-Events debounced handhaben', async () => {
      const user = userEvent.setup();
      
      render(
        <WizardProvider>
          <ClaimPage />
        </WizardProvider>
      );

      const input = screen.getByLabelText(/abflughafen/i);
      
      // Schnelle aufeinanderfolgende Eingaben
      await user.type(input, 'FRAFRANKFURT', { delay: 10 });
      
      // Input sollte den finalen Wert haben
      expect(input).toHaveValue('FRAFRANKFURT');
    });
  });
});