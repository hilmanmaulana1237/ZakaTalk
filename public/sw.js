const CACHE_VERSION = "v1.9.0";
const PAGE_CACHE = `zakatalk-pages-${CACHE_VERSION}`;
const ASSET_CACHE = `zakatalk-assets-${CACHE_VERSION}`;
const API_CACHE = `zakatalk-api-${CACHE_VERSION}`;

const PRECACHE_URLS = [
  "/",
  "/kalkulator",
  "/tracker",
  "/lembaga",
  "/chat",
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icons/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/images/splash-bg.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGE_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: "reload" })).catch(() => undefined),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  const valid = new Set([PAGE_CACHE, ASSET_CACHE, API_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !valid.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Jangan intercept endpoint AI atau streaming
  if (url.pathname.startsWith("/api/chat")) return;

  // Market prices: network-first dengan fallback cache terakhir saat offline
  if (url.pathname.startsWith("/api/market-prices")) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(API_CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          return new Response(
            JSON.stringify({
              emasPerGram: 2400000,
              xauUsd: null,
              usdIdr: null,
              sourceMode: "fallback",
              emasSource: "Cache Offline ZakaTalk",
              fetchedAt: "",
              berasUpdatedLabel: "38 Provinsi (14 Des 2026)",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        }),
    );
    return;
  }

  // Navigasi halaman: Network-first agar deploy baru selalu fresh, fallback cache saat offline
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGE_CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = (await caches.match(request)) || (await caches.match("/"));
          return cached || Response.error();
        }),
    );
    return;
  }

  // Asset statis (JS/CSS/gambar/ikon): Stale-While-Revalidate
  if (
    url.pathname.startsWith("/assets/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/images/") ||
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith(".js") ||
    url.pathname.endsWith(".webmanifest")
  ) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkFetch = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone());
            return res;
          })
          .catch(() => undefined);

        return cached || (await networkFetch) || Response.error();
      }),
    );
  }
});
