'use client';

import { useEffect, useState } from 'react';
import { ServiceWorkerManager } from '../services/serviceWorkerManager';

interface ServiceWorkerProviderProps {
  children: React.ReactNode;
}

export function ServiceWorkerProvider({ children }: ServiceWorkerProviderProps) {
  const [isRegistered, setIsRegistered] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    const registerServiceWorker = async () => {
      const swManager = ServiceWorkerManager.getInstance();
      const registered = await swManager.register();
      setIsRegistered(registered);

      if (registered) {
        console.log('Service Worker erfolgreich registriert');
        
        // Listen für Updates
        const handleUpdateAvailable = () => {
          setUpdateAvailable(true);
        };

        window.addEventListener('sw-update-available', handleUpdateAvailable);

        // Cleanup
        return () => {
          window.removeEventListener('sw-update-available', handleUpdateAvailable);
        };
      }
    };

    registerServiceWorker();
  }, []);

  const handleUpdateApp = async () => {
    const swManager = ServiceWorkerManager.getInstance();
    await swManager.skipWaiting();
    window.location.reload();
  };

  return (
    <>
      {children}
      
      {/* Update-Benachrichtigung */}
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
                onClick={handleUpdateApp}
                className="px-3 py-1 text-sm bg-brand-yellow text-brand-navy rounded hover:bg-brand-yellow/90"
              >
                Aktualisieren
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}