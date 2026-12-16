// docs/ içinde herhangi bir dosya değişince SURUM'u artır; yoksa telefonlar eski sürümde kalır.
const SURUM = 1;
const ONEK = 'sporcu-takip-v';
const ONBELLEK = ONEK + SURUM;
const DOSYALAR = [
  './', 'css/style.css', 'js/app.js', 'js/veri.js', 'manifest.json',
  'fonts/barlow-400.woff2', 'fonts/barlow-400-ext.woff2',
  'fonts/barlow-600.woff2', 'fonts/barlow-600-ext.woff2',
  'fonts/barlow-condensed-600.woff2', 'fonts/barlow-condensed-600-ext.woff2',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(ONBELLEK).then((c) =>
    c.addAll(DOSYALAR.map((d) => new Request(d, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // github.io adresi başka projelerle ortak olabilir; yalnızca kendi eski önbelleklerimizi sil.
    for (const ad of await caches.keys()) {
      if (ad.startsWith(ONEK) && ad !== ONBELLEK) await caches.delete(ad);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(ONBELLEK);
    const istek = e.request.mode === 'navigate' ? './' : e.request;
    return (await c.match(istek)) ?? fetch(e.request);
  })());
});
