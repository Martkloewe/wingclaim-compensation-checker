const CACHE_NAME = 'wingclaim-v1';
const STATIC_CACHE_NAME = 'wingclaim-static-v1';
const DYNAMIC_CACHE_NAME = 'wingclaim-dynamic-v1';

// Statische Assets, die gecacht werden sollen
const STATIC_ASSETS = [
  '/',
  '/claim',
  '/manifest.json',
  '/_next/static/css/',
  '/_next/static/js/',
];

// Assets, die nicht gecacht werden sollen
const EXCLUDE_CACHE = [
  '/api/stripe-webhook',
  '/api/paypal-webhook',
  '/api/create-payment-intent',
  'stripe.com',
  'paypal.com',
  'js.stripe.com'
];

// Service Worker Installation
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('Service Worker: Installation complete');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Installation failed', error);
      })
  );
});

// Service Worker Aktivierung
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE_NAME && cacheName !== DYNAMIC_CACHE_NAME) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activation complete');
        return self.clients.claim();
      })
  );
});

// Fetch Event Handler - Cache-First Strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip caching für Payment-APIs und externe Services
  if (EXCLUDE_CACHE.some(exclude => request.url.includes(exclude))) {
    return;
  }
  
  // Cache-First Strategy für statische Assets
  if (request.method === 'GET') {
    event.respondWith(
      caches.match(request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            console.log('Service Worker: Serving from cache', request.url);
            return cachedResponse;
          }
          
          // Wenn nicht im Cache, versuche Netzwerk-Request
          return fetch(request)
            .then((networkResponse) => {
              // Nur erfolgreiche Responses cachen
              if (networkResponse.status === 200) {
                const responseClone = networkResponse.clone();
                
                caches.open(DYNAMIC_CACHE_NAME)
                  .then((cache) => {
                    cache.put(request, responseClone);
                  });
              }
              
              return networkResponse;
            })
            .catch((error) => {
              console.log('Service Worker: Network request failed', error);
              
              // Fallback für offline Navigation
              if (request.destination === 'document') {
                return caches.match('/');
              }
              
              // Fallback für andere Requests
              return new Response('Offline - Content not available', {
                status: 503,
                statusText: 'Service Unavailable'
              });
            });
        })
    );
  }
});

// Message Handler für Cache-Updates
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CACHE_UPDATE') {
    // Cache-Update für spezifische URLs
    const urlsToCache = event.data.urls || [];
    
    caches.open(DYNAMIC_CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        event.ports[0].postMessage({ success: true });
      })
      .catch((error) => {
        console.error('Service Worker: Cache update failed', error);
        event.ports[0].postMessage({ success: false, error: error.message });
      });
  }
});