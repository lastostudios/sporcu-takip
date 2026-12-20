// Veri modeli, hesaplar ve localStorage. Ekrana dokunmaz.
const ANAHTAR = 'sporcu-takip';
const DURUMLAR = ['planlandi', 'tamamlandi', 'gitmedi'];
const HAFTALIK_HEDEF = 3;

export const bosVeri = () => ({
  surum: 2,
  isim: '',
  boy: null, // cm
  foto: '', // küçültülmüş JPEG, data: adresi
  sablonlar: [],
  kayitlar: {}, // gün: { sablonId, ad, renk, hareketler: [{ ad, not, kg? }], durum, planli }
  kilolar: {}, // gün: kg
  olculer: {}, // gün: { gogus: 102, bel: 84, ... } cm; boş bırakılan ölçü yazılmaz
  kiloSorulan: '', // kilo penceresinin en son açıldığı gün
  ilkAcilis: '', // uygulamanın ilk açıldığı gün; boşsa app.js ilkAcilisBul ile doldurur
  tanitim: false, // tanıtım görüldü mü
  kabul: false, // koşullar kabul edildi mi
  ayarlar: { dil: '', kiloSor: true, olcuHatirlat: false, tema: '', gorunum: '' },
  // dil ve görünüm boşsa telefonun ayarı, tema boşsa varsayılan
});

/* Günler */

// Yerel saate göre "YYYY-AA-GG". toISOString UTC verir, gece yarısından sonra bir önceki günü gösterir.
export const gunAnahtari = (t) =>
  `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;

export const gunFarki = (eski, yeni) => (Date.parse(yeni) - Date.parse(eski)) / 864e5;

// Anahtar UTC gece yarısı sayılır; yaz saati geçişleri sonucu kaydırmaz.
const gunEkle = (gun, n) => new Date(Date.parse(gun) + n * 864e5).toISOString().slice(0, 10);

/** Günün haftasındaki pazartesi. */
export const haftaBasi = (gun) => gunEkle(gun, -((new Date(gun).getUTCDay() + 6) % 7));

/** Ayın ilk gününden önceki boş hücre sayısı (hafta pazartesi başlar) ve gün sayısı. */
export const ayBilgisi = (yil, ay) => ({
  bosluk: (new Date(yil, ay, 1).getDay() + 6) % 7,
  gunSayisi: new Date(yil, ay + 1, 0).getDate(),
});

/* Kayıtlar */

const GERI_GUN = 7;
/** Yeni idman bugün, ileri tarihler ve en fazla 7 gün geriye girilir. */
export const eklenebilir = (gun, bugun) => gun >= gunEkle(bugun, -GERI_GUN);

/** Eski veride ilk açılış günü yoksa: en eski kayıt, o da yoksa (ya da ileri tarihliyse) bugün. */
export function ilkAcilisBul(kayitlar, bugun) {
  const enEski = Object.keys(kayitlar).sort()[0];
  return enEski && enEski < bugun ? enEski : bugun;
}

/** Takvimin geri gidebileceği ilk ay (YYYY-AA-01): ilk açılıştan bir önceki ay; yedekten daha eski kayıt geldiyse onun ayı. */
export function takvimBasi(ilkAcilis, kayitlar) {
  const [y, a] = ilkAcilis.split('-').map(Number);
  const once = gunAnahtari(new Date(y, a - 2, 1));
  const enEski = Object.keys(kayitlar).sort()[0]?.slice(0, 7);
  return enEski && `${enEski}-01` < once ? `${enEski}-01` : once;
}

const tamamlananlar = (kayitlar, bugun) =>
  Object.keys(kayitlar).filter((g) => g <= bugun && kayitlar[g].durum === 'tamamlandi').sort();

export function sonKayit(kayitlar, bugun) {
  const gun = tamamlananlar(kayitlar, bugun).at(-1);
  return gun && { gun, ...kayitlar[gun] };
}

/** Cevap bekleyen geçmiş planların günleri, eskiden yeniye. */
export const bekleyenler = (kayitlar, bugun) =>
  Object.keys(kayitlar).filter((g) => g < bugun && kayitlar[g].durum === 'planlandi').sort();

const hareketAnahtari = (ad) => ad.trim().toLocaleLowerCase('tr');

/** Her hareketin en son girilen ağırlığı; `once` verilirse yalnızca o günden öncesi. */
export function agirliklar(kayitlar, once = '9999') {
  const sonuc = new Map();
  for (const g of tamamlananlar(kayitlar, '9999')) {
    if (g >= once) break;
    for (const h of kayitlar[g].hareketler) if (h.kg !== undefined) sonuc.set(hareketAnahtari(h.ad), h.kg);
  }
  return { bul: (ad) => sonuc.get(hareketAnahtari(ad)) };
}

/**
 * Güne yazılacak kayıt. Şablonun kopyasıdır: şablon sonradan değişse de silinse de geçmiş bozulmaz.
 * Var olan kayıt değiştiriliyorsa durumu ve aynı adlı hareketlerin ağırlıkları korunur.
 */
export function kayitOlustur({ id, ad, renk, hareketler }, gun, bugun, eski) {
  if (!eklenebilir(gun, bugun)) throw new RangeError('7 günden eski güne idman eklenemez');
  // "Gitmedim" denen güne idman girmek, plan dışı bir idman yapıldığını söyler.
  const korunan = eski?.durum === 'gitmedi' ? undefined : eski;
  return {
    sablonId: id,
    ad,
    renk,
    hareketler: hareketler.map((h) => {
      const kg = eski?.hareketler.find((e) => hareketAnahtari(e.ad) === hareketAnahtari(h.ad))?.kg;
      return { ad: h.ad, not: h.not, ...(kg !== undefined && { kg }) };
    }),
    durum: korunan?.durum ?? (gun > bugun ? 'planlandi' : 'tamamlandi'),
    planli: korunan?.planli ?? gun > bugun,
  };
}

/** Yazılan sayı; virgül de olur. Boşsa null, aralık dışıysa veya sayı değilse undefined. */
export function sayiOku(metin, enAz, enCok) {
  const s = metin.trim().replace(',', '.');
  if (!s) return null;
  const n = Number(s);
  return /^\d+\.?\d*$/.test(s) && n >= enAz && n <= enCok ? Math.round(n * 100) / 100 : undefined;
}

/* Vücut ölçüleri */

export const OLCULER = ['gogus', 'omuz', 'bel', 'kalca', 'sagKol', 'solKol', 'onKol', 'uyluk', 'baldir', 'boyun'];
export const OLCU_SINIRI = [10, 300]; // cm

/** Girilmiş her ölçünün geçmişi, son değeri ve bir önceki ölçüme göre farkı. */
export function olcuOzeti(olculer) {
  const gunler = Object.keys(olculer).sort();
  return OLCULER.map((ad) => {
    const noktalar = gunler.filter((g) => olculer[g][ad] !== undefined).map((g) => [g, olculer[g][ad]]);
    const [onceki, son] = noktalar.slice(-2).map(([, d]) => d);
    return noktalar.length && {
      ad, noktalar, son: son ?? onceki, fark: son === undefined ? undefined : Math.round((son - onceki) * 100) / 100,
    };
  }).filter(Boolean);
}

/** Hiç ölçü yoksa veya son ölçümün üzerinden 30 gün geçtiyse. */
export function olcuZamani(olculer, bugun) {
  const son = Object.keys(olculer).filter((g) => g <= bugun).sort().at(-1);
  return !son || gunFarki(son, bugun) >= 30;
}

/* Puan, rütbe, seri: hepsi kayıtlardan hesaplanır, saklanmaz */

export const RUTBELER = [
  { ad: 'demir', puan: 0 }, { ad: 'bronz', puan: 100 }, { ad: 'gumus', puan: 300 },
  { ad: 'altin', puan: 700 }, { ad: 'platin', puan: 1500 }, { ad: 'elmas', puan: 3000 },
];

export function ilerleme(kayitlar, bugun) {
  const haftalar = {}; // pazartesi: tamamlanan gün sayısı
  const gunluk = {}; // gün: o gün kazanılan puan
  for (const g of tamamlananlar(kayitlar, bugun)) {
    const h = haftaBasi(g);
    haftalar[h] = (haftalar[h] ?? 0) + 1;
    gunluk[g] = (kayitlar[g].planli ? 15 : 10) + (haftalar[h] === HAFTALIK_HEDEF ? 30 : 0);
  }
  const puan = Object.values(gunluk).reduce((a, b) => a + b, 0);
  let hafta = haftaBasi(bugun);
  const buHafta = haftalar[hafta] ?? 0;
  let seri = buHafta >= HAFTALIK_HEDEF ? 1 : 0; // bu hafta bitmedi: eksikse saymaz ama bozmaz
  while (haftalar[hafta = gunEkle(hafta, -7)] >= HAFTALIK_HEDEF) seri++;
  return {
    gunluk, puan, seri, buHafta, hedef: HAFTALIK_HEDEF,
    rutbe: RUTBELER.findLastIndex((r) => puan >= r.puan),
  };
}

/** Sıradaki şablon: en uzun süredir yapılmayan. Hiç yapılmayanlar listedeki sırayla öne geçer. */
export function siradaki(sablonlar, kayitlar, bugun) {
  const son = {};
  for (const g of tamamlananlar(kayitlar, bugun)) son[kayitlar[g].sablonId] = g;
  return [...sablonlar].sort((a, b) => (son[a.id] ?? '').localeCompare(son[b.id] ?? ''))[0];
}

export function ayOzeti(kayitlar, bugun) {
  const ay = bugun.slice(0, 7);
  const gunler = tamamlananlar(kayitlar, bugun).filter((g) => g.startsWith(ay));
  const sayac = new Map();
  for (const g of gunler) sayac.set(kayitlar[g].ad, (sayac.get(kayitlar[g].ad) ?? 0) + 1);
  const { gunluk } = ilerleme(kayitlar, bugun);
  return {
    sayi: gunler.length,
    enCok: [...sayac].sort((a, b) => b[1] - a[1])[0]?.[0],
    puan: gunler.reduce((t, g) => t + gunluk[g], 0),
  };
}

/* Saklama */

/**
 * Yedek dosyası dışarıdan gelir: beklenen biçimde değilse hata fırlatır, fazladan alanları atar.
 * Sürüm 1 verisini sürüm 2'ye taşır.
 */
export function dogrula(d) {
  const sart = (kosul) => { if (!kosul) throw new Error('Geçersiz veri'); };
  const nesne = (x) => { sart(x && typeof x === 'object' && !Array.isArray(x)); return x; };
  const yazi = (x) => { sart(typeof x === 'string'); return x; };
  const mantik = (x) => { sart(typeof x === 'boolean'); return x; };
  const sayi = (x, enAz, enCok) => { sart(Number.isFinite(x) && x >= enAz && x <= enCok); return x; };
  const gunu = (x) => {
    const [y, a, g] = yazi(x).split('-').map(Number);
    sart(/^\d{4}-\d\d-\d\d$/.test(x) && gunAnahtari(new Date(y, a - 1, g)) === x);
    return x;
  };
  const idman = (x) => {
    sart(/^#[0-9a-f]{6}$/i.test(nesne(x).renk) && Array.isArray(x.hareketler));
    return {
      ad: yazi(x.ad),
      renk: x.renk,
      hareketler: x.hareketler.map((h) => ({
        ad: yazi(nesne(h).ad), not: yazi(h.not), ...(h.kg !== undefined && { kg: sayi(h.kg, 0, 999) }),
      })),
    };
  };
  sart([1, 2].includes(nesne(d).surum) && Array.isArray(d.sablonlar));
  const eski = d.surum === 1;
  const ek = eski ? bosVeri() : d; // sürüm 1'de olmayan alanlar
  sart(/^(data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,400000})?$/.test(yazi(ek.foto)));
  sart(['', 'tr', 'en'].includes(nesne(ek.ayarlar).dil) && /^[a-z-]{0,24}$/.test(ek.ayarlar.tema ?? '')
    && ['', 'gunduz', 'gece'].includes(ek.ayarlar.gorunum ?? ''));
  return {
    surum: 2,
    isim: yazi(d.isim),
    boy: ek.boy === null ? null : sayi(ek.boy, 100, 250),
    foto: ek.foto,
    sablonlar: d.sablonlar.map((s) => ({ id: yazi(nesne(s).id), ...idman(s) })),
    kayitlar: Object.fromEntries(Object.entries(nesne(d.kayitlar)).map(([gun, k]) => {
      const durum = eski ? 'tamamlandi' : nesne(k).durum;
      sart(DURUMLAR.includes(durum));
      return [gunu(gun), {
        sablonId: yazi(nesne(k).sablonId), ...idman(k), durum, planli: eski ? false : mantik(k.planli),
      }];
    })),
    kilolar: Object.fromEntries(Object.entries(nesne(ek.kilolar)).map(([gun, kg]) => [gunu(gun), sayi(kg, 20, 400)])),
    // Ölçüler sonradan eklendi; eski veride ve yedekte yoktur.
    olculer: Object.fromEntries(Object.entries(nesne(ek.olculer ?? {})).map(([gun, o]) => {
      sart(Object.keys(nesne(o)).length && Object.keys(o).every((a) => OLCULER.includes(a)));
      return [gunu(gun), Object.fromEntries(OLCULER.filter((a) => o[a] !== undefined).map((a) => [a, sayi(o[a], ...OLCU_SINIRI)]))];
    })),
    kiloSorulan: ek.kiloSorulan === '' ? '' : gunu(ek.kiloSorulan),
    ilkAcilis: (ek.ilkAcilis ?? '') === '' ? '' : gunu(ek.ilkAcilis),
    tanitim: mantik(ek.tanitim),
    kabul: mantik(ek.kabul),
    ayarlar: {
      dil: ek.ayarlar.dil, kiloSor: mantik(ek.ayarlar.kiloSor), olcuHatirlat: mantik(ek.ayarlar.olcuHatirlat ?? false),
      tema: ek.ayarlar.tema === 'klasik' ? '' : ek.ayarlar.tema ?? '', // Klasik kaldırıldı: varsayılana geç
      gorunum: ek.ayarlar.gorunum ?? '',
    },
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

export function yaz(veri) {
  const ham = JSON.stringify(veri);
  localStorage.setItem(ANAHTAR, ham);
  globalThis.Cihaz?.sakla(ham); // telefonda asıl kayıt (js/cihaz.js)
}

export async function hepsiniSil() {
  localStorage.removeItem(ANAHTAR);
  localStorage.removeItem(`${ANAHTAR}-bozuk`);
  await globalThis.Cihaz?.sil();
}
