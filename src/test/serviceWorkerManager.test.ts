/**
 * Unit Tests für ServiceWorkerManager
 * Testet Service Worker Registrierung, Cache-Management und Update-Handling
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ServiceWorkerManager } from '../services/serviceWorkerManager';

// Mock Service Worker API
const mockRegistration = {
  installing: null,
  waiting: null,
  active: { postMessage: vi.fn() },
  addEventListener: vi.fn(),
  unregister: vi.fn().mockResolvedValue(true),
  update: vi.fn().mockResolvedValue(undefined)
};

const mockServiceWorker = {
  register: vi.fn().mockResolvedValue(mockRegistration),
  controller: null,
  ready: Promise.resolve(mockRegistration)
};

describe('ServiceWorkerManager', () => {
  let originalNavigator: any;
  let originalWindow: any;
  let swManager: ServiceWorkerManager;

  beforeEach(() => {
    // Navigator Mock setup
    originalNavigator = global.navigator;
    originalWindow = global.window;
    
    Object.defineProperty(global, 'navigator', {
      value: {
        serviceWorker: mockServiceWorker
      },
      writable: true
    });

    Object.defineProperty(global, 'window', {
      value: {
        dispatchEvent: vi.fn()
      },
      writable: true
    });

    // MessageChannel Mock
    global.MessageChannel = vi.fn(() => ({
      port1: { onmessage: vi.fn() },
      port2: {}
    }));

    // Reset ServiceWorker Manager für jeden Test
    ServiceWorkerManager.resetInstance();
    swManager = ServiceWorkerManager.getInstance();
    vi.clearAllMocks();
  });

  afterEach(() => {
    global.navigator = originalNavigator;
    global.window = originalWindow;
  });

  describe('Singleton Pattern', () => {
    it('sollte immer dieselbe Instanz zurückgeben', () => {
      const instance1 = ServiceWorkerManager.getInstance();
      const instance2 = ServiceWorkerManager.getInstance();
      
      expect(instance1).toBe(instance2);
    });
  });

  describe('Service Worker Registration', () => {
    it('sollte Service Worker erfolgreich registrieren', async () => {
      const result = await swManager.register();
      
      expect(result).toBe(true);
      expect(mockServiceWorker.register).toHaveBeenCalledWith('/sw.js', {
        scope: '/'
      });
    });

    it('sollte false zurückgeben wenn Service Worker nicht unterstützt wird', async () => {
      // Service Worker nicht unterstützt
      Object.defineProperty(global, 'navigator', {
        value: {},
        writable: true
      });

      const result = await swManager.register();
      
      expect(result).toBe(false);
    });

    it('sollte false zurückgeben wenn window nicht verfügbar ist', async () => {
      Object.defineProperty(global, 'window', {
        value: undefined,
        writable: true
      });

      const result = await swManager.register();
      
      expect(result).toBe(false);
    });

    it('sollte Registrierungsfehler korrekt handhaben', async () => {
      const error = new Error('Registration failed');
      mockServiceWorker.register.mockRejectedValueOnce(error);

      const result = await swManager.register();
      
      expect(result).toBe(false);
    });

    it('sollte Update-Events korrekt handhaben', async () => {
      const mockNewWorker = {
        state: 'installing',
        addEventListener: vi.fn()
      };

      mockRegistration.installing = mockNewWorker;
      mockRegistration.addEventListener = vi.fn((event, callback) => {
        if (event === 'updatefound') {
          callback();
        }
      });

      await swManager.register();

      expect(mockRegistration.addEventListener).toHaveBeenCalledWith('updatefound', expect.any(Function));
    });
  });

  describe('Service Worker Deregistration', () => {
    it('sollte Service Worker erfolgreich deregistrieren', async () => {
      await swManager.register();
      
      const result = await swManager.unregister();
      
      expect(result).toBe(true);
      expect(mockRegistration.unregister).toHaveBeenCalled();
    });

    it('sollte false zurückgeben wenn keine Registrierung vorhanden', async () => {
      const result = await swManager.unregister();
      
      expect(result).toBe(false);
    });

    it('sollte Deregistrierungsfehler korrekt handhaben', async () => {
      await swManager.register();
      mockRegistration.unregister.mockRejectedValueOnce(new Error('Unregister failed'));

      const result = await swManager.unregister();
      
      expect(result).toBe(false);
    });
  });

  describe('Cache Management', () => {
    it('sollte Cache-Updates erfolgreich verarbeiten', async () => {
      await swManager.register();
      
      const urls = ['/test-url-1', '/test-url-2'];
      
      // Mock MessageChannel Response
      const mockMessageChannel = {
        port1: { onmessage: vi.fn() },
        port2: {}
      };
      
      global.MessageChannel = vi.fn(() => mockMessageChannel);
      
      const updatePromise = swManager.updateCache(urls);
      
      // Simuliere erfolgreiche Antwort
      setTimeout(() => {
        mockMessageChannel.port1.onmessage({ data: { success: true } });
      }, 10);
      
      const result = await updatePromise;
      
      expect(result).toBe(true);
      expect(mockRegistration.active?.postMessage).toHaveBeenCalledWith(
        {
          type: 'CACHE_UPDATE',
          urls: urls
        },
        [mockMessageChannel.port2]
      );
    });

    it('sollte false zurückgeben wenn keine aktive Registrierung', async () => {
      const result = await swManager.updateCache(['/test']);
      
      expect(result).toBe(false);
    });

    it('sollte Cache-Update Fehler korrekt handhaben', async () => {
      await swManager.register();
      
      const mockMessageChannel = {
        port1: { onmessage: vi.fn() },
        port2: {}
      };
      
      global.MessageChannel = vi.fn(() => mockMessageChannel);
      
      const updatePromise = swManager.updateCache(['/test']);
      
      // Simuliere Fehler-Antwort
      setTimeout(() => {
        mockMessageChannel.port1.onmessage({ 
          data: { 
            success: false, 
            error: 'Cache update failed' 
          } 
        });
      }, 10);
      
      const result = await updatePromise;
      
      expect(result).toBe(false);
    });
  });

  describe('Update Management', () => {
    it('sollte skipWaiting korrekt ausführen', async () => {
      const mockWaitingWorker = { postMessage: vi.fn() };
      mockRegistration.waiting = mockWaitingWorker;
      
      await swManager.register();
      await swManager.skipWaiting();
      
      expect(mockWaitingWorker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    });

    it('sollte nichts tun wenn kein waiting Worker vorhanden', async () => {
      await swManager.register();
      mockRegistration.waiting = null;
      
      await swManager.skipWaiting();
      
      // Sollte keine Fehler werfen
      expect(true).toBe(true);
    });

    it('sollte Update-Status korrekt verwalten', () => {
      expect(swManager.isUpdateAvailable()).toBe(false);
    });

    it('sollte Update-Checks durchführen', async () => {
      await swManager.register();
      
      await swManager.checkForUpdates();
      
      expect(mockRegistration.update).toHaveBeenCalled();
    });

    it('sollte Update-Check Fehler korrekt handhaben', async () => {
      await swManager.register();
      mockRegistration.update.mockRejectedValueOnce(new Error('Update check failed'));
      
      // Sollte keine Fehler werfen
      await swManager.checkForUpdates();
      
      expect(mockRegistration.update).toHaveBeenCalled();
    });
  });

  describe('Registration Access', () => {
    it('sollte Registrierung zurückgeben', async () => {
      await swManager.register();
      
      const registration = swManager.getRegistration();
      
      expect(registration).toBe(mockRegistration);
    });

    it('sollte null zurückgeben wenn nicht registriert', () => {
      const registration = swManager.getRegistration();
      
      expect(registration).toBe(null);
    });
  });
});