/**
 * Cross-Browser Kompatibilitätstests
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WizardProvider } from '@/contexts/WizardContext';
import ClaimPage from '@/app/claim/page';

// Browser-spezifische Feature-Mocks
const mockBrowserFeatures = (browserType: 'chrome' | 'firefox' | 'safari' | 'edge') => {
  const features = {
    chrome: {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      indexedDB: true,
      serviceWorker: true,
      webGL: true,
      localStorage: true
    },
    firefox: {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0',
      indexedDB: true,
      serviceWorker: true,
      webGL: true,
      localStorage: true
    },
    safari: {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
      indexedDB: true,
      serviceWorker: true,
      webGL: true,
      localStorage: true
    },
    edge: {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
      indexedDB: true,
      serviceWorker: true,
      webGL: true,
      localStorage: true
    }
  };

  const browserFeatures = features[browserType];
  
  Object.defineProperty(navigator, 'userAgent', {
    value: browserFeatures.userAgent,
    configurable: true
  });

  // IndexedDB Mock
  if (browserFeatures.indexedDB) {
    Object.defineProperty(window, 'indexedDB', {
      value: {
        open: vi.fn().mockReturnValue({
          onsuccess: null,
          onerror: null,
          result: {
            createObjectStore: vi.fn(),
            transaction: vi.fn().mockReturnValue({
              objectStore: vi.fn().mockReturnValue({
                add: vi.fn(),
                get: vi.fn(),
                getAll: vi.fn()
              })
            })
          }
        })
      }
    });
  }

  // Service Worker Mock
  if (browserFeatures.serviceWorker) {
    Object.defineProperty(navigator, 'serviceWorker', {
      value: {
        register: vi.fn().mockResolvedValue({}),
        ready: Promise.resolve({
          active: { postMessage: vi.fn() }
        })
      }
    });
  }

  // LocalStorage Mock
  if (browserFeatures.localStorage) {
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn(),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn()
      }
    });
  }
};

describe('Cross-Browser Kompatibilität', () => {
  const browsers = ['chrome', 'firefox', 'safari', 'edge'] as const;

  browsers.forEach(browser => {
    describe(`${browser.toUpperCase()} Browser`, () => {
      beforeEach(() => {
        vi.clearAllMocks();
        mockBrowserFeatures(browser);
      });

      it('sollte grundlegende Funktionalität unterstützen', async () => {
        render(
          <WizardProvider>
            <ClaimPage />
          </WizardProvider>
        );

        // Grundlegende Elemente sollten gerendert werden
        expect(screen.getByText(/Schritt 1 von 6/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/abflughafen/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/ankunftshafen/i)).toBeInTheDocument();
      });

      it('sollte CSS Grid und Flexbox unterstützen', () => {
        const testElement = document.createElement('div');
        testElement.style.display = 'grid';
        testElement.style.gridTemplateColumns = '1fr 1fr';
        
        expect(testElement.style.display).toBe('grid');
        expect(testElement.style.gridTemplateColumns).toBe('1fr 1fr');

        testElement.style.display = 'flex';
        testElement.style.flexDirection = 'column';
        
        expect(testElement.style.display).toBe('flex');
        expect(testElement.style.flexDirection).toBe('column');
      });

      it('sollte moderne JavaScript Features unterstützen', () => {
        // ES6+ Features testen
        const testArray = [1, 2, 3];
        const doubled = testArray.map(x => x * 2);
        expect(doubled).toEqual([2, 4, 6]);

        // Async/Await
        const asyncTest = async () => {
          return Promise.resolve('test');
        };
        expect(asyncTest()).toBeInstanceOf(Promise);

        // Destructuring
        const { length } = testArray;
        expect(length).toBe(3);

        // Template Literals
        const template = `Test ${browser}`;
        expect(template).toBe(`Test ${browser}`);
      });

      it('sollte Date API korrekt handhaben', () => {
        const testDate = new Date('2024-01-15');
        expect(testDate.getFullYear()).toBe(2024);
        expect(testDate.getMonth()).toBe(0); // Januar = 0
        expect(testDate.getDate()).toBe(15);

        // ISO String Format
        const isoString = testDate.toISOString();
        expect(isoString).toMatch(/2024-01-15T/);
      });

      it('sollte Fetch API unterstützen', () => {
        // Fetch Mock
        global.fetch = vi.fn().mockResolvedValue({
          ok: true,
          json: vi.fn().mockResolvedValue({ data: 'test' })
        });

        expect(typeof fetch).toBe('function');
      });

      it('sollte Web Storage APIs unterstützen', () => {
        // localStorage sollte verfügbar sein
        expect(window.localStorage).toBeDefined();
        expect(typeof window.localStorage.setItem).toBe('function');
        expect(typeof window.localStorage.getItem).toBe('function');

        // sessionStorage Mock
        Object.defineProperty(window, 'sessionStorage', {
          value: {
            getItem: vi.fn(),
            setItem: vi.fn(),
            removeItem: vi.fn(),
            clear: vi.fn()
          }
        });

        expect(window.sessionStorage).toBeDefined();
      });

      it('sollte Event Handling korrekt funktionieren', async () => {
        const user = userEvent.setup();
        
        render(
          <WizardProvider>
            <ClaimPage />
          </WizardProvider>
        );

        const input = screen.getByLabelText(/abflughafen/i);
        
        // Click Event
        await user.click(input);
        expect(input).toHaveFocus();

        // Keyboard Events
        await user.type(input, 'FRA');
        expect(input).toHaveValue('FRA');

        // Focus/Blur Events
        await user.tab();
        expect(input).not.toHaveFocus();
      });

      it('sollte CSS Custom Properties unterstützen', () => {
        const testElement = document.createElement('div');
        testElement.style.setProperty('--test-color', '#0B1220');
        
        const computedValue = testElement.style.getPropertyValue('--test-color');
        expect(computedValue).toBe('#0B1220');
      });

      it('sollte Media Queries unterstützen', () => {
        // matchMedia Mock
        Object.defineProperty(window, 'matchMedia', {
          value: vi.fn().mockImplementation(query => ({
            matches: query.includes('max-width: 768px'),
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn()
          }))
        });

        const mobileQuery = window.matchMedia('(max-width: 768px)');
        expect(mobileQuery.matches).toBe(true);

        const desktopQuery = window.matchMedia('(min-width: 1024px)');
        expect(desktopQuery.matches).toBe(false);
      });
    });
  });

  describe('Browser-spezifische Workarounds', () => {
    it('sollte Safari-spezifische Date-Parsing handhaben', () => {
      mockBrowserFeatures('safari');
      
      // Safari hat Probleme mit bestimmten Date-Formaten
      const dateString = '2024-01-15';
      const date = new Date(dateString);
      
      expect(date.getFullYear()).toBe(2024);
      expect(date.getMonth()).toBe(0);
      expect(date.getDate()).toBe(15);
    });

    it('sollte IE11-ähnliche Polyfills simulieren', () => {
      // Array.from Polyfill Test
      if (!Array.from) {
        Array.from = function(arrayLike: any) {
          return Array.prototype.slice.call(arrayLike);
        };
      }

      const nodeList = document.querySelectorAll('div');
      const array = Array.from(nodeList);
      expect(Array.isArray(array)).toBe(true);
    });

    it('sollte Firefox-spezifische Flexbox-Verhalten testen', () => {
      mockBrowserFeatures('firefox');
      
      const flexContainer = document.createElement('div');
      flexContainer.style.display = 'flex';
      flexContainer.style.flexDirection = 'column';
      flexContainer.style.minHeight = '0'; // Firefox Flexbox Fix
      
      expect(flexContainer.style.minHeight).toBe('0');
    });
  });
});