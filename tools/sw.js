const prefix = "han-georeum-static-";
const nameOfCache = prefix + "__VERSION__";
const files = __ASSETS__;
const audio = __AUDIO__;
const release = __RELEASE__;
const base = self.registration.scope;

async function cacheAudio(cache) {
  const url = new URL(audio.file, base).href;
  async function matches(response) {
    if (!response?.ok) return false;
    const digest = await crypto.subtle.digest(
      "SHA-256",
      await response.clone().arrayBuffer(),
    );
    return (
      Array.from(new Uint8Array(digest), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("") === audio.hash
    );
  }
  const previous = await caches.match(url);
  if (await matches(previous)) return cache.put(url, previous);
  const response = await fetch(url, { cache: "reload" });
  if (!(await matches(response))) throw Error("Neplatný zvukový balík");
  await cache.put(url, response);
}

self.addEventListener("message", (event) => {
  const port = event.ports[0];
  if (!port) return;
  if (event.data === "release") port.postMessage(release);
  if (event.data === "activate" || event.data === "preflight")
    event.waitUntil(
      (async () => {
        const windows = await self.clients.matchAll({
          type: "window",
          includeUncontrolled: true,
        });
        if (
          windows.some(
            (w) => w.id !== event.source.id && w.url.startsWith(base),
          )
        ) {
          port.postMessage("busy");
          return;
        }
        if (event.data === "activate") await self.skipWaiting();
        port.postMessage("ok");
      })(),
    );
});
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
      await cacheAudio(cache);
    })().catch(async (error) => {
      await caches.delete(nameOfCache);
      throw error;
    }),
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
