const CACHE_NAME = 'smartjuice-v14';
const ASSETS = ['index.html', 'suivre.html', 'recu.html', 'admin.html', 'localisation.html', 'app.js', 'supabase-config.js', 'supabase-client.js', 'site-ui.js', 'style.css', 'manifest.json', 'Logo_smart-removebg-preview.png', 'Logo smart.jpg'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith('smartjuice-') && cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request, { ignoreSearch: true }).then((cached) => cached || fetch(event.request)));
});
