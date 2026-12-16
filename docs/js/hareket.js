// Hareket kütüphanesinde arama ve öneri. Ekrana dokunmaz.

const KAS_ADLARI = {
  gogus: ['gogus', 'chest'], sirt: ['sirt', 'back'], bacak: ['bacak', 'leg'],
  omuz: ['omuz', 'shoulder'], kol: ['kol', 'arm', 'biceps', 'triceps'], karin: ['karin', 'abs', 'core'],
};

/** Aramada fark etmeyen her şeyi atar: büyük harf, Türkçe karakter, noktalama. "Şınav" ve "sinav" aynı olur. */
export const sade = (s) => s.toLocaleLowerCase('tr').replaceAll('ı', 'i').normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Dosyadaki sırayla her hareketin kendi kas grubundaki yeri; küçük olan daha yaygındır. */
export function hazirla(liste) {
  const sayac = {};
  return liste.map((h) => {
    sayac[h.kas] = (sayac[h.kas] ?? -1) + 1;
    return { ...h, yer: sayac[h.kas] };
  });
}

const adlar = (h, dil) => [h[dil], h[dil === 'tr' ? 'en' : 'tr'], ...h.diger].map(sade);

/** 0: adın başı, 1: diğer adların başı, 2: bir kelimenin başı, 3: kelimenin ortası; eşleşmezse -1. */
function derece([ad, ...digerleri], aranan) {
  if (ad.startsWith(aranan)) return 0;
  if (digerleri.some((d) => d.startsWith(aranan))) return 1;
  const hepsi = [ad, ...digerleri];
  if (hepsi.some((d) => d.includes(` ${aranan}`))) return 2;
  return hepsi.some((d) => d.includes(aranan)) ? 3 : -1;
}

/**
 * Yazılana uyan hareketler: önce kullanıcının kendi yazdıkları, sonra kütüphane.
 * Kendi hareketi kütüphanede de varsa bir kez, kas grubu ve ekipmanıyla çıkar.
 */
export function ara(kutuphane, kendi, metin, dil, adet = 6) {
  const aranan = sade(metin);
  if (!aranan) return [];
  const bulunan = new Map(); // sade ad: { ad, kas?, ekipman? }
  const ekle = (adaylar) => adaylar
    .map((a) => ({ ...a, derece: derece(a.adlar, aranan) }))
    .filter((a) => a.derece >= 0)
    .sort((a, b) => a.derece - b.derece || a.yer - b.yer)
    .forEach(({ ad, kas, ekipman }) => { if (!bulunan.has(sade(ad))) bulunan.set(sade(ad), { ad, kas, ekipman }); });
  ekle(kendi.map((ad) => {
    const h = kutuphane.find((x) => adlar(x, dil).includes(sade(ad)));
    return { ad, adlar: [sade(ad)], yer: 0, kas: h?.kas, ekipman: h?.ekipman };
  }));
  ekle(kutuphane.map((h) => ({ ...h, ad: h[dil], adlar: adlar(h, dil) })));
  return [...bulunan.values()].slice(0, adet);
}

/** İdman adında geçen kas gruplarının en yaygın hareketleri ("Göğüs", "Sırt ve kol", "Leg day"). */
export function onerilenler(kutuphane, idmanAdi, dil, adet = 8) {
  const kelimeler = sade(idmanAdi).split(' ');
  const gruplar = Object.keys(KAS_ADLARI).filter((k) => KAS_ADLARI[k].some((ad) => kelimeler.some((w) => w.startsWith(ad))));
  return kutuphane.filter((h) => gruplar.includes(h.kas)).sort((a, b) => a.yer - b.yer).slice(0, adet).map((h) => h[dil]);
}
