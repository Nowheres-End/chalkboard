const cacheName = 'nowheres-end-chalkboard-v24';
const base = new URL('./', self.location.href);
const index = new URL('index.html', base).href;
const assets = [
  './', 'index.html', 'board.css', 'board.js', 'strokes.js', 'botanicals.js', 'art-strokes.js', 'vendor/rough.esm.js', 'manifest.webmanifest',
  'assets/chalk-lettering.js', 'assets/CabinSketch-Bold.ttf', 'assets/Caveat.ttf', 'assets/chloris-drawn.svg', 'assets/wormwood-bold.svg',
  'assets/tasting-chalk.svg', 'assets/green-hour-chalk.svg', 'assets/louche-chalk.svg',
  'assets/boheme-drawn.svg', 'assets/crimson-drawn.svg', 'assets/detour-drawn.svg',
  'assets/nowheres-end-wordmark.svg', 'assets/wiped-slate.svg', 'assets/chalk-pressure.svg', 'assets/icon-192.png', 'assets/icon-512.png'
].map(path => new URL(path, base).href);
const assetSet = new Set(assets);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets.map(url => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('nowheres-end-chalkboard-') && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate' && request.url.startsWith(base.href)) {
    event.respondWith(fetch(request, { cache: 'no-cache' }).catch(async () => (await caches.open(cacheName)).match(index)));
  } else if (assetSet.has(request.url)) {
    event.respondWith((async () => {
      const cached = await (await caches.open(cacheName)).match(request);
      return cached || fetch(request);
    })());
  }
});
