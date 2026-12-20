// cacheName and files are supplied by the production build.
/* global cacheName, files */
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(files)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith("prettyjson-") && name !== cacheName)
          await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    !files.includes(url.pathname)
  )
    return;
  const navigation = request.mode === "navigate";
  if (!navigation && !url.pathname.startsWith("/_next/static/")) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      const cached = await cache.match(url.pathname);
      // A response with a cached URL drops the worker bootstrap parameters.
      if (!navigation && cached)
        return new Response(cached.body, { headers: cached.headers });
      try {
        return await fetch(request);
      } catch (error) {
        if (cached) return cached;
        throw error;
      }
    })(),
  );
});
