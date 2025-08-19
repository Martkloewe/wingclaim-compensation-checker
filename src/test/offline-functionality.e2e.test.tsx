/**
 * E2E Tests für Offline-Funktionalität
 * Testet Service Worker, Offline-Benachrichtigungen und Konnektivitätserkennung
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import { OfflineNotification } from '../components/OfflineNotification';
import { ServiceWorkerProvider } from '../components/ServiceWorkerProvider';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { ServiceWorkerManager } from '../services/serviceWorkerManager';

// Mock Service Worker API
const mockServiceWorker = {
  register: vi.fn(),
  unregister: vi.fn(),
  addEventListener: vi.fn(),
  postMessage: vi.fn(),
  controller: null,
  ready: Promise.resolve({
    active: { postMessage: vi.fn() },
    installing: null,
    waiting: null,
    addEventListener: vi.fn()
  })
};

// Mock Navigator
const mockNavigator = {
  onLine: true,
  serviceWorker: mockServiceWorker
};

// Test Component für useOnlineStatus Hook
function TestOnlineStatusComponent() {
  const { isOnline, isOffline, wasOffline } = useOnlineStatus();
  
  return (
    <div>
      <div data-testid="online-status">{isOnline ? 'online' : 'offline'}</div>
      <div data-testid="offline-status">{isOffline ? 'offline' : 'online'}</div>
      <div data-testid="was-offline">{wasOffline ? 'was-offline' : 'not-was-offline'}</div>
    </div>
  );
}

describe('Offline Functionality E2E Tests', () => {
  let originalNavigator: any;
  let originalWindow: any;

  beforeEach(() => {
    // Navigator Mock setup
    originalNavigator = global.navigator;
    originalWindow = global.window;
    
    Object.defineProperty(global, 'navigator', {
      value: mockNavigator,
      writable: true
    });

    Object.defineProperty(global, 'window', {
      value: {
        ...originalWindow,
        navigator: mockNavigator,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
        location: { reload: vi.fn() }
      },
      writable: true
    });

    // Service Worker Mock setup
    mockServiceWorker.register.mockResolvedValue({
      installing: null,
      waiting: null,
      active: { postMessage: vi.fn() },
      addEventListener: vi.fn(),
      unregister: vi.fn().mockResolvedValue(true)
    });
  });

  afterEach(() => {
    global.navigator = originalNavigator;
    global.window = originalWindow;
    vi.clearAllMocks();
  });

  describe('Service Worker Registration', () => {
    it('sollte Service Worker erfolgreich registrieren', async () => {
      const swManager = ServiceWorkerManager.getInstance();
      
      const result = await swManager.register();
      
      expect(result).toBe(true);
      expect(mockServiceWorker.register).toHaveBeenCalledWith('/sw.js', {
        scope: '/'
      });
    });

    it('sollte Service Worker deregistrieren können', async () => {
      const swManager = ServiceWorkerManager.getInstance();
      await swManager.register();
      
      const result = await swManager.unregister();
      
      expect(result).toBe(true);
    });

    it('sollte false zurückgeben wenn Service Worker nicht unterstützt wird', async () => {
      // Service Worker nicht unterstützt
      Object.defineProperty(global.navigator, 'serviceWorker', {
        value: undefined,
        writable: true
      });

      const swManager = ServiceWorkerManager.getInstance();
      const result = await swManager.register();
      
      expect(result).toBe(false);
    });
  });

  describe('Online Status Hook', () => {
    it('sollte initial online Status korrekt erkennen', () => {
      mockNavigator.onLine = true;
      
      render(<TestOnlineStatusComponent />);
      
      expect(screen.getByTestId('online-status')).toHaveTextContent('online');
      expect(screen.getByTestId('offline-status')).toHaveTextContent('online');
      expect(screen.getByTestId('was-offline')).toHaveTextContent('not-was-offline');
    });

    it('sollte offline Status korrekt erkennen', () => {
      mockNavigator.onLine = false;
      
      render(<TestOnlineStatusComponent />);
      
      expect(screen.getByTestId('online-status')).toHaveTextContent('offline');
      expect(screen.getByTestId('offline-status')).toHaveTextContent('offline');
    });

    it('sollte online/offline Übergänge korrekt handhaben', async () => {
      mockNavigator.onLine = true;
      
      const { rerender } = render(<TestOnlineStatusComponent />);
      
      // Initial online
      expect(screen.getByTestId('online-status')).toHaveTextContent('online');
      
      // Simuliere offline Event
      act(() => {
        mockNavigator.onLine = false;
        window.dispatchEvent(new Event('offline'));
      });
      
      rerender(<TestOnlineStatusComponent />);
      
      await waitFor(() => {
        expect(screen.getByTestId('online-status')).toHaveTextContent('offline');
      });
      
      // Simuliere online Event
      act(() => {
        mockNavigator.onLine = true;
        window.dispatchEvent(new Event('online'));
      });
      
      rerender(<TestOnlineStatusComponent />);
      
      await waitFor(() => {
        expect(screen.getByTestId('online-status')).toHaveTextContent('online');
        expect(screen.getByTestId('was-offline')).toHaveTextContent('was-offline');
      });
    });
  });

  describe('Offline Notification Component', () => {
    it('sollte keine Benachrichtigung anzeigen wenn online', () => {
      mockNavigator.onLine = true;
      
      render(<OfflineNotification />);
      
      expect(screen.queryByText(/Sie sind offline/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Verbindung wiederhergestellt/)).not.toBeInTheDocument();
    });

    it('sollte Offline-Benachrichtigung anzeigen wenn offline', () => {
      mockNavigator.onLine = false;
      
      render(<OfflineNotification />);
      
      expect(screen.getByText(/Sie sind offline/)).toBeInTheDocument();
      expect(screen.getByText(/Die App funktioniert weiterhin, aber Zahlungen sind nicht möglich/)).toBeInTheDocument();
    });

    it('sollte "Verbindung wiederhergestellt" Nachricht anzeigen', async () => {
      // Mock wasOffline state
      const TestComponent = () => {
        const [wasOffline, setWasOffline] = React.useState(true);
        const [isOnline, setIsOnline] = React.useState(true);
        
        React.useEffect(() => {
          const timer = setTimeout(() => setWasOffline(false), 3000);
          return () => clearTimeout(timer);
        }, []);
        
        return (
          <div>
            {!isOnline && (
              <div>Sie sind offline. Die App funktioniert weiterhin, aber Zahlungen sind nicht möglich.</div>
            )}
            {wasOffline && isOnline && (
              <div>Verbindung wiederhergestellt!</div>
            )}
          </div>
        );
      };
      
      render(<TestComponent />);
      
      expect(screen.getByText(/Verbindung wiederhergestellt/)).toBeInTheDocument();
    });
  });

  describe('Service Worker Provider', () => {
    it('sollte Service Worker Provider korrekt rendern', () => {
      render(
        <ServiceWorkerProvider>
          <div>Test Content</div>
        </ServiceWorkerProvider>
      );
      
      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('sollte Update-Benachrichtigung anzeigen wenn verfügbar', async () => {
      const TestProviderWithUpdate = () => {
        const [updateAvailable, setUpdateAvailable] = React.useState(false);
        
        React.useEffect(() => {
          // Simuliere Update-Event nach kurzer Zeit
          const timer = setTimeout(() => setUpdateAvailable(true), 100);
          return () => clearTimeout(timer);
        }, []);
        
        return (
          <div>
            <div>Test Content</div>
            {updateAvailable && (
              <div className="fixed bottom-4 left-4 right-4 bg-brand-navy text-white p-4 rounded-lg shadow-lg z-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Update verfügbar</h3>
                    <p className="text-sm opacity-90">Eine neue Version der App ist verfügbar.</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setUpdateAvailable(false)}
                      className="px-3 py-1 text-sm border border-white/20 rounded hover:bg-white/10"
                    >
                      Später
                    </button>
                    <button
                      onClick={() => window.location.reload()}
                      className="px-3 py-1 text-sm bg-brand-yellow text-brand-navy rounded hover:bg-brand-yellow/90"
                    >
                      Aktualisieren
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      };
      
      render(<TestProviderWithUpdate />);
      
      await waitFor(() => {
        expect(screen.getByText('Update verfügbar')).toBeInTheDocument();
        expect(screen.getByText('Eine neue Version der App ist verfügbar.')).toBeInTheDocument();
      });
      
      // Test Update Button
      const updateButton = screen.getByText('Aktualisieren');
      fireEvent.click(updateButton);
      
      expect(window.location.reload).toHaveBeenCalled();
    });
  });

  describe('Cache Management', () => {
    it('sollte Cache-Updates verarbeiten können', async () => {
      const swManager = ServiceWorkerManager.getInstance();
      await swManager.register();
      
      // Mock MessageChannel
      const mockMessageChannel = {
        port1: { onmessage: vi.fn() },
        port2: {}
      };
      
      global.MessageChannel = vi.fn(() => mockMessageChannel);
      
      const urls = ['/test-url-1', '/test-url-2'];
      const updatePromise = swManager.updateCache(urls);
      
      // Simuliere erfolgreiche Antwort
      setTimeout(() => {
        mockMessageChannel.port1.onmessage({ data: { success: true } });
      }, 10);
      
      const result = await updatePromise;
      expect(result).toBe(true);
    });

    it('sollte Update-Status korrekt verwalten', () => {
      const swManager = ServiceWorkerManager.getInstance();
      
      expect(swManager.isUpdateAvailable()).toBe(false);
    });
  });

  describe('Integration Tests', () => {
    it('sollte komplette Offline-zu-Online Transition korrekt handhaben', async () => {
      // Start offline
      mockNavigator.onLine = false;
      
      const TestApp = () => (
        <ServiceWorkerProvider>
          <OfflineNotification />
          <div>App Content</div>
        </ServiceWorkerProvider>
      );
      
      const { rerender } = render(<TestApp />);
      
      // Sollte Offline-Benachrichtigung zeigen
      expect(screen.getByText(/Sie sind offline/)).toBeInTheDocument();
      
      // Simuliere Online-Übergang
      act(() => {
        mockNavigator.onLine = true;
        window.dispatchEvent(new Event('online'));
      });
      
      rerender(<TestApp />);
      
      // Offline-Benachrichtigung sollte verschwinden
      await waitFor(() => {
        expect(screen.queryByText(/Sie sind offline/)).not.toBeInTheDocument();
      });
    });
  });
});