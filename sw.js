const CACHE_NAME = 'elantra-led-v1';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './car.png',
    './manifest.json',
    'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap',
    'https://cdn.jsdelivr.net/npm/@simonwep/pickr/dist/themes/nano.min.css',
    'https://cdn.jsdelivr.net/npm/@simonwep/pickr'
];

// 1. Instalar y guardar archivos
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('Guardando archivos en caché...');
            return cache.addAll(ASSETS_TO_CACHE);
        }).then(() => self.skipWaiting())
    );
});

// 2. Activar y limpiar cachés viejas
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        console.log('Borrando caché antigua:', cache);
                        return caches.delete(cache);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// 3. Interceptar peticiones (Servir desde caché si está offline)
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request).then((response) => {
            // Si el archivo está en caché, lo devuelve. Si no, lo busca en internet.
            return response || fetch(event.request).catch(() => {
                // Si falla internet y es una fuente, fallback opcional aquí.
                console.log('Offline: No se encontró', event.request.url);
            });
        })
    );
});
