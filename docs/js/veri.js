// Veri modeli ve localStorage. Ekrana dokunmaz.
const ANAHTAR = 'sporcu-takip';

export const bosVeri = () => ({ surum: 1, isim: '', sablonlar: [], kayitlar: {} });

// Yerel saate göre "YYYY-AA-GG". toISOString UTC verir, gece yarısından sonra bir önceki günü gösterir.
export const gunAnahtari = (t) =>
  `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;

export const gunFarki = (eski, yeni) => (Date.parse(yeni) - Date.parse(eski)) / 864e5;

export const gunMetni = (fark) => (fark === 0 ? 'bugün' : fark === 1 ? 'dün' : `${fark} gün önce`);

/** Ayın ilk gününden önceki boş hücre sayısı (hafta pazartesi başlar) ve gün sayısı. */
export const ayBilgisi = (yil, ay) => ({
  bosluk: (new Date(yil, ay, 1).getDay() + 6) % 7,
  gunSayisi: new Date(yil, ay + 1, 0).getDate(),
});

export function sonKayit(kayitlar, bugun) {
  const gun = Object.keys(kayitlar).filter((g) => g <= bugun).sort().at(-1);
  return gun && { gun, ...kayitlar[gun] };
}

// Kayıt şablonun kopyasıdır: şablon sonradan değişse de silinse de geçmiş bozulmaz.
export const kayitOlustur = ({ id, ad, renk, hareketler }) =>
  structuredClone({ sablonId: id, ad, renk, hareketler });

/** Yedek dosyası dışarıdan gelir: beklenen biçimde değilse hata fırlatır, fazladan alanları atar. */
export function dogrula(d) {
  const sart = (kosul) => { if (!kosul) throw new Error('Geçersiz veri'); };
  const nesne = (x) => { sart(x && typeof x === 'object' && !Array.isArray(x)); return x; };
  const yazi = (x) => { sart(typeof x === 'string'); return x; };
  const idman = (x) => {
    sart(/^#[0-9a-f]{6}$/i.test(nesne(x).renk) && Array.isArray(x.hareketler));
    return {
      ad: yazi(x.ad),
      renk: x.renk,
      hareketler: x.hareketler.map((h) => ({ ad: yazi(nesne(h).ad), not: yazi(h.not) })),
    };
  };
  sart(nesne(d).surum === 1 && Array.isArray(d.sablonlar));
  return {
    surum: 1,
    isim: yazi(d.isim),
    sablonlar: d.sablonlar.map((s) => ({ id: yazi(nesne(s).id), ...idman(s) })),
    kayitlar: Object.fromEntries(Object.entries(nesne(d.kayitlar)).map(([gun, k]) => {
      const [y, a, g] = gun.split('-').map(Number);
      sart(/^\d{4}-\d\d-\d\d$/.test(gun) && gunAnahtari(new Date(y, a - 1, g)) === gun);
      return [gun, { sablonId: yazi(nesne(k).sablonId), ...idman(k) }];
    })),
  };
}

export function oku() {
  const ham = localStorage.getItem(ANAHTAR);
  if (ham === null) return { veri: bosVeri(), bozuk: false };
  try {
    return { veri: dogrula(JSON.parse(ham)), bozuk: false };
  } catch {
    // Okunamayan verinin üzerine yazılıp kaybolmasın.
    localStorage.setItem(`${ANAHTAR}-bozuk`, ham);
    return { veri: bosVeri(), bozuk: true };
  }
}

export const yaz = (veri) => localStorage.setItem(ANAHTAR, JSON.stringify(veri));
