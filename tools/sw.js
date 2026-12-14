const prefix = "han-georeum-static-";
const nameOfCache = prefix + "__VERSION__";
const files = __ASSETS__;
const base = self.registration.scope;
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(nameOfCache);
      for (let i = 0; i < files.length; i += 18)
        await cache.addAll(
          files
            .slice(i, i + 18)
            .map(
              (file) => new Request(new URL(file, base), { cache: "reload" }),
            ),
        );
      /* LOCAL_ACTIVATE */
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== nameOfCache)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(base)) return;
  const url =
    req.mode === "navigate" ? new URL("index.html", base).href : req.url;
  event.respondWith(
    caches
      .open(nameOfCache)
      .then(async (cache) => (await cache.match(url)) || fetch(req)),
  );
});
