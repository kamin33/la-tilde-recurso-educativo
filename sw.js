/* Service worker: evita servir una copia HTTP antigua de los archivos del sitio. */
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  const freshRequest = new Request(request, { cache: "no-store" });
  event.respondWith(fetch(freshRequest));
});
