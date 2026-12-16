// docs/ içinde herhangi bir dosya değişince SURUM'u artır; yoksa telefonlar eski sürümde kalır.
const SURUM = 8;
const ONEK = 'sporcu-takip-v';
const ONBELLEK = ONEK + SURUM;
const DOSYALAR = [
  './', 'css/style.css', 'js/app.js', 'js/dil.js', 'js/veri.js', 'manifest.json',
  'privacy.html', 'terms.html',
  ...['tr', 'en'].flatMap((dil) => [1, 2, 3, 4].map((n) => `img/tanitim-${dil}-${n}.webp`)),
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
    // Adreste ek parametre olabilir; bilinmeyen sayfa isteği uygulamayı açar.
    const sayfa = e.request.mode === 'navigate' ? await c.match('./') : undefined;
    return (await c.match(e.request, { ignoreSearch: true })) ?? sayfa ?? fetch(e.request);
  })());
});
