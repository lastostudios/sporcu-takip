// docs/ içinde herhangi bir dosya değişince SURUM'u artır; yoksa telefonlar eski sürümde kalır.
const SURUM = 19;
const ONEK = 'sporcu-takip-v';
const ONBELLEK = ONEK + SURUM;
const DOSYALAR = [
  './', 'css/style.css', 'js/cihaz.js', 'js/tema.js', 'js/app.js', 'js/dil.js', 'js/hareket.js', 'js/veri.js', 'manifest.json', 'hareketler.json',
  'privacy.html', 'terms.html',
  // Tanıtım görselleri: tasarım × mod × dil × sayfa
  ...['spor-salonu', 'defter', 'premium', 'skorbord'].flatMap((t) => ['gunduz', 'gece'].flatMap((m) => ['tr', 'en'].flatMap((d) => [1, 2, 3, 4].map((n) => `img/tanitim-${t}-${m}-${d}-${n}.webp`)))),
  ...['spor-salonu', 'defter', 'premium', 'skorbord'].map((t) => `css/tema-${t}.css`),
  'fonts/anton.woff2', 'fonts/anton-ext.woff2', 'fonts/archivo.woff2', 'fonts/archivo-ext.woff2',
  'fonts/kalam-400.woff2', 'fonts/kalam-400-ext.woff2', 'fonts/kalam-700.woff2', 'fonts/kalam-700-ext.woff2', 'fonts/atkinson-400.woff2', 'fonts/atkinson-400-ext.woff2', 'fonts/atkinson-700.woff2', 'fonts/atkinson-700-ext.woff2', 'fonts/inter.woff2', 'fonts/inter-ext.woff2', 'fonts/dseg7-bold.woff2', 'fonts/barlow-400.woff2', 'fonts/barlow-400-ext.woff2', 'fonts/barlow-600.woff2', 'fonts/barlow-600-ext.woff2', 'fonts/barlow-condensed-600.woff2', 'fonts/barlow-condensed-600-ext.woff2',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(ONBELLEK).then((c) =>
    c.addAll(DOSYALAR.map((d) => new Request(d, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // Alan adı başka projelerle ortak olabilir; yalnızca kendi eski önbelleklerimizi sil.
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
