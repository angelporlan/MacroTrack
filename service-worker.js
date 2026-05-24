/* ==========================================================================
   MacroTrack Service Worker | Cacheo Inteligente & Funcionamiento Offline
   ========================================================================== */

const CACHE_NAME = 'macrotrack-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/app.js',
  './js/store.js',
  './js/ui.js',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './icons/icon-maskable.svg'
];

// Evento de Instalación: Cachea los recursos estructurales básicos
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('MacroTrack SW: Cacheando recursos base...');
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => self.skipWaiting()) // Forzar activación del SW instalado
  );
});

// Evento de Activación: Limpia cachés antiguos e inválidos
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('MacroTrack SW: Eliminando cache antiguo:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Estrategia: Stale-While-Revalidate (Carga instantánea + actualización en segundo plano)
self.addEventListener('fetch', event => {
  // Ignorar peticiones que no sean del mismo origen o esquemas no soportados (ej. chrome-extension)
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(cache => {
      return cache.match(event.request).then(cachedResponse => {
        const fetchPromise = fetch(event.request).then(networkResponse => {
          // Si la respuesta es válida, clonar y guardar en el caché actualizado
          if (networkResponse && networkResponse.status === 200) {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        }).catch(() => {
          // Silenciar errores de red si ya tenemos respuesta en cache
          console.log('MacroTrack SW: Modo offline activo o red caída.');
        });

        // Retornar la respuesta cacheada inmediatamente si existe; si no, esperar al fetch de red
        return cachedResponse || fetchPromise;
      });
    })
  );
});
