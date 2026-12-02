const CACHE_NAME = 'name-draw-app-shell-v2';
const SHELL_ASSET_PATTERN = /\.(?:css|js|svg|webmanifest|png|ico)$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(cacheAppShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter(
              (cacheName) =>
                cacheName.startsWith('name-draw-') && cacheName !== CACHE_NAME
            )
            .map((cacheName) => caches.delete(cacheName))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const requestUrl = new URL(request.url);

  if (request.method !== 'GET' || requestUrl.origin !== self.location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(fetchNavigation(request));
    return;
  }

  if (requestUrl.href.startsWith(self.registration.scope)) {
    event.respondWith(fetchCachedResource(request));
  }
});

async function cacheAppShell() {
  const shellUrl = new URL('./', self.registration.scope);
  const response = await fetch(shellUrl);
  if (!response.ok) {
    throw new Error(`Unable to precache app shell: ${response.status}`);
  }

  const html = await response.clone().text();
  const resourceUrls = new Set([shellUrl.href]);
  const assetReferences = [
    ...html.matchAll(/(?:href|src)=["']([^"']+)["']/g),
    ...html.matchAll(
      /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/gi
    ),
  ];

  for (const [, reference] of assetReferences) {
    const url = new URL(reference, shellUrl);
    if (
      url.origin === self.location.origin &&
      url.href.startsWith(self.registration.scope) &&
      SHELL_ASSET_PATTERN.test(url.pathname)
    ) {
      resourceUrls.add(url.href);
    }
  }

  const cache = await caches.open(CACHE_NAME);
  await cache.put(shellUrl.href, response);
  await Promise.all(
    [...resourceUrls]
      .filter((url) => url !== shellUrl.href)
      .map(async (url) => {
        const assetResponse = await fetch(url);
        if (!assetResponse.ok) {
          throw new Error(`Unable to precache ${url}: ${assetResponse.status}`);
        }
        await cache.put(url, assetResponse);
      })
  );
}

async function fetchNavigation(request) {
  const shellUrl = new URL('./', self.registration.scope);
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(shellUrl.href, response.clone());
    }
    return response;
  } catch (error) {
    const cachedShell = await caches.match(shellUrl.href);
    if (cachedShell) return cachedShell;
    throw error;
  }
}

async function fetchCachedResource(request) {
  const cachedResponse = await caches.match(request, {
    ignoreSearch: true,
    ignoreVary: true,
  });
  if (cachedResponse) return cachedResponse;

  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }
  return response;
}
