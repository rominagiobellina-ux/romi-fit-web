// Guarda la web para que funcione sin conexión. VERSION cambia con cada publicación.
const VERSION = 'romi-6fb08ff2f538', LISTA = ["./","app/","privacidad/","manifest.webmanifest","r/acceso.css","r/app.js","r/datos.js","r/estilos.css","r/figura.js","r/figura.png","r/fuentes.css","r/icono-180.png","r/icono-192.png","r/icono-512.png","r/licencias.txt","r/portada.css","r/portada.js","r/puente.js","r/three.min.js"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(LISTA.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('romi-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const guardado = () => caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true }));
  e.respondWith(e.request.mode === 'navigate'
    ? fetch(e.request).catch(async () => (await guardado()) || Response.error())
    : guardado().then((r) => r || fetch(e.request)));
});
