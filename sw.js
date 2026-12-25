// Permite abrir la página sin internet después de la primera visita.
// Primero intenta la red, para que siempre se vea la versión más nueva; si no hay, usa lo guardado.
// Si agregas un archivo a index.html, agrégalo aquí: una prueba lo revisa.
const GUARDADO = 'de-medir-a-tu-robot';
const ARCHIVOS = [
  './', 'css/estilo.css',
  'js/fisica.js', 'js/temario.js', 'js/repaso.js', 'js/hojas.js', 'js/dibujo.js', 'js/portada.js', 'js/motor.js',
  'js/temas/regla.js', 'js/temas/angulos.js', 'js/temas/distancia.js', 'js/temas/filtros.js', 'js/temas/servo.js', 'js/temas/pid.js',
  'js/app.js',
];

self.addEventListener('install', (ev) => {
  self.skipWaiting();
  ev.waitUntil(caches.open(GUARDADO).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))));
});
self.addEventListener('activate', (ev) => ev.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (ev) => {
  if (ev.request.method !== 'GET' || !ev.request.url.startsWith(self.registration.scope)) return;
  ev.respondWith((async () => {
    const c = await caches.open(GUARDADO);
    try {
      const r = await fetch(ev.request);
      if (r.ok) ev.waitUntil(c.put(ev.request.url.split(/[?#]/)[0], r.clone()));
      return r;
    } catch (error) {
      const guardada = await c.match(ev.request, { ignoreSearch: true });
      if (guardada) return guardada;
      throw error;
    }
  })());
});
