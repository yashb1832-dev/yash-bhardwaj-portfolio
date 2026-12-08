const CACHE_VERSION = 'yb-portfolio-v3';
const CORE_CACHE = `${CACHE_VERSION}-core`;
const ASSET_CACHE = `${CACHE_VERSION}-assets`;

const CORE_PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles.css?v=3',
  './assistant.css?v=4',
  './pwa.css?v=1',
  './script.js?v=5',
  './assistant.js?v=7',
  './pwa.js?v=1',
  './projects/therapy/',
  './projects/apex-agency/',
  './projects/fyle-my-style/',
  './projects/case-study.css?v=3',
  './projects/case-study-data.js?v=3',
  './projects/case-study.js?v=2',
];

const ASSET_PRECACHE = [
  './favicon.ico?v=2',
  './assets/favicon-16x16.png?v=2',
  './assets/favicon-32x32.png?v=2',
  './assets/favicon-48x48.png?v=2',
  './assets/favicon-192x192.png?v=2',
  './assets/apple-touch-icon.png?v=2',
  './assets/pwa-icon-192.png',
  './assets/pwa-icon-512.png',
  './assets/pwa-icon-maskable-512.png',
  './assets/placeholder-cv.pdf',
  './assets/orbitron.woff2',
  './assets/lato-bold.woff2',
  './assets/lato-medium.ttf',
  './assets/poppins-regular.woff2',
  './assets/poppins-medium.woff2',
  './assets/poppins-medium-italic.woff2',
  './assets/hero-star.svg',
  './assets/hero-orbit.svg',
  './assets/hero-backdrop.svg',
  './assets/hero-mask.svg',
  './assets/hero-glow-top.svg',
  './assets/hero-glow-bottom.svg',
  './assets/hero-designer.png',
  './assets/hero-planet.png',
  './assets/hero-texture.png',
  './assets/background-orb.svg',
  './assets/background-orb-top.svg',
  './assets/background-orb-small.svg',
  './assets/icon-download.svg',
  './assets/icon-email.svg',
  './assets/icon-phone.svg',
  './assets/faq-plus.svg',
  './assets/faq-minus.svg',
  './assets/social-ring.svg',
  './assets/social-facebook.svg',
  './assets/social-instagram%20old.svg',
  './assets/social-linkedin.svg',
  './assets/social-email.png',
  './assets/highlight-sketches.webp?v=2',
  './assets/highlight-therapy.webp',
  './assets/highlight-video-editing.webp',
  './assets/highlight-apex.png',
  './assets/highlight-fyle-my-style.webp',
  './assets/highlight-development-workspace.webp',
  './assets/therapy-logo.png',
  './assets/therapy-showcase.jpg',
  './assets/therapy-wireframes.jpg',
  './assets/apex-logo.png',
  './assets/apex-agency-hero.jpg',
  './assets/apex-wireframes.jpg',
  './assets/apex-final-design.jpg',
  './assets/fylemystyle-logo.png',
  './assets/fylemystyle-showcase.jpg',
  './assets/fylemystyle-wireframes.jpg',
  './assets/tool-figma.svg',
  './assets/tool-xd.svg',
  './assets/tool-photoshop.svg',
  './assets/tool-illustrator.svg',
  './assets/tool-premiere-pro.svg',
  './assets/tool-after-effects.svg',
  './assets/tool-react.svg',
  './assets/tool-vscode.svg',
  './assets/tool-codex.svg',
  './assets/tool-claude.svg',
  './assets/tool-antigravity.svg',
];

const OFFLINE_FALLBACK_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Offline | Yash Bhardwaj Portfolio</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #111; color: #eef3f9; font-family: system-ui, -apple-system, sans-serif; }
    .card { max-width: 440px; padding: 28px; border-radius: 18px; border: 1px solid rgba(0, 229, 255, 0.35); background: rgba(18, 24, 34, 0.92); text-align: center; }
    h1 { margin: 0 0 10px; font-size: 22px; color: #fff; }
    p { margin: 0 0 20px; color: #b7c8da; line-height: 1.6; }
    a { display: inline-block; padding: 11px 20px; border-radius: 10px; background: linear-gradient(90deg, #2ab7ff, #00e5ff); color: #061018; font-weight: 600; text-decoration: none; }
  </style>
</head>
<body>
  <div class="card">
    <h1>You're currently offline</h1>
    <p>This page wasn't cached yet, but you can return to the cached portfolio and explore projects offline.</p>
    <a href="./">Back to Portfolio</a>
  </div>
</body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const core = await caches.open(CORE_CACHE);
      await core.addAll(CORE_PRECACHE);
      const assets = await caches.open(ASSET_CACHE);
      await Promise.allSettled(
        ASSET_PRECACHE.map((url) => assets.add(url))
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name !== CORE_CACHE && name !== ASSET_CACHE)
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function isCacheableSameOrigin(requestUrl) {
  if (requestUrl.origin !== self.location.origin) return false;
  const pathname = requestUrl.pathname;
  // Never cache API endpoints, env files, or server internals.
  if (
    pathname.includes('/api/') ||
    pathname.endsWith('/.env') ||
    pathname.endsWith('/server.mjs') ||
    pathname.includes('/lib/') ||
    pathname.endsWith('/robots.txt') ||
    pathname.endsWith('/sitemap.xml')
  ) {
    return false;
  }
  return true;
}

async function handleNavigation(request) {
  const core = await caches.open(CORE_CACHE);
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok) {
      core.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    const reqUrl = new URL(request.url);
    const exactMatch = await core.match(request);
    if (exactMatch) return exactMatch;

    // Handle /projects/therapy without trailing slash when cached as /projects/therapy/
    if (!reqUrl.pathname.endsWith('/')) {
      const slashMatch = await core.match(`${reqUrl.origin}${reqUrl.pathname}/`);
      if (slashMatch) return slashMatch;
    }

    const rootUrl = new URL('./', self.registration.scope).href;
    const homeFallback =
      (await core.match(rootUrl)) ||
      (await core.match(`${rootUrl}index.html`)) ||
      (await core.match('./'));
    if (homeFallback) return homeFallback;

    return new Response(OFFLINE_FALLBACK_HTML, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
}

async function handleStaticAsset(request) {
  const reqUrl = new URL(request.url);
  const targetCacheName = reqUrl.pathname.includes('/assets/') ? ASSET_CACHE : CORE_CACHE;
  const cache = await caches.open(targetCacheName);

  const cached = (await cache.match(request)) || (await cache.match(request, { ignoreSearch: true }));

  const networkFetch = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    // Stale-while-revalidate: serve immediately offline/online, update silently when online.
    return cached;
  }

  const networkResponse = await networkFetch;
  if (networkResponse) return networkResponse;

  return new Response('', { status: 504, statusText: 'Offline' });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (!isCacheableSameOrigin(url)) return;

  // Allow explicit connectivity probe requests to bypass SW cache.
  if (url.searchParams.has('_netcheck')) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }

  event.respondWith(handleStaticAsset(request));
});
