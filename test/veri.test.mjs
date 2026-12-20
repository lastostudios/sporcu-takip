// Çalıştır: node --test
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { dilSec, gunMetni, METINLER } from '../docs/js/dil.js';
import {
  agirliklar, ayBilgisi, ayOzeti, bekleyenler, bosVeri, dogrula, eklenebilir, gunAnahtari, ilkAcilisBul, takvimBasi, gunFarki, haftaBasi, ilerleme,
  kayitOlustur, oku, olcuOzeti, olcuZamani, sayiOku, siradaki, sonKayit, yaz,
} from '../docs/js/veri.js';

const BUGUN = '2026-12-16'; // çarşamba
const sablon = { id: 'a', ad: 'Sırt', renk: '#60a5fa', hareketler: [{ ad: 'Barfiks', not: '4x8' }] };
const kayit = (ek = {}) => ({ ...kayitOlustur(sablon, BUGUN, BUGUN), ...ek });
const kayitlar = (gunler, ek) => Object.fromEntries(gunler.map((g) => [g, kayit(ek)]));

test('gün hesapları', () => {
  dilSec('tr');
  assert.equal(gunAnahtari(new Date(2026, 0, 5, 0, 30)), '2026-01-05');
  assert.equal(gunFarki('2026-02-27', '2026-03-01'), 2);
  assert.deepEqual([0, 1, 2].map(gunMetni), ['bugün', 'dün', '2 gün önce']);
  assert.deepEqual(ayBilgisi(2026, 10), { bosluk: 6, gunSayisi: 30 }); // 1 Kasım 2026 pazar
  assert.deepEqual(ayBilgisi(2028, 1), { bosluk: 1, gunSayisi: 29 });
  assert.equal(haftaBasi('2026-12-14'), '2026-12-14');
  assert.equal(haftaBasi('2026-12-20'), '2026-12-14');
  assert.equal(haftaBasi('2027-01-01'), '2026-12-28');
});

test('son kayıt yalnızca tamamlananlara bakar', () => {
  const k = kayit();
  assert.equal(sonKayit({
    '2026-12-20': k, '2026-12-15': kayit({ durum: 'gitmedi' }), '2026-12-14': kayit({ durum: 'planlandi' }), '2026-12-10': k,
  }, BUGUN).gun, '2026-12-10');
  assert.equal(sonKayit({}, BUGUN), undefined);
});

test('kayıt şablondan bağımsızdır', () => {
  const s = structuredClone(sablon);
  const k = kayitOlustur(s, BUGUN, BUGUN);
  s.ad = 'X';
  s.hareketler[0].ad = 'Y';
  assert.equal(k.ad, 'Sırt');
  assert.equal(k.hareketler[0].ad, 'Barfiks');
});

test('kayıt durumu', () => {
  const durum = ({ durum, planli }) => [durum, planli];
  assert.deepEqual(durum(kayitOlustur(sablon, '2026-12-15', BUGUN)), ['tamamlandi', false]);
  assert.deepEqual(durum(kayitOlustur(sablon, BUGUN, BUGUN)), ['tamamlandi', false]);
  const plan = kayitOlustur(sablon, '2026-12-17', BUGUN);
  assert.deepEqual(durum(plan), ['planlandi', true]);
  // Değiştirilen plan plan kalır; gidilmeyen güne girilen idman plansızdır.
  assert.deepEqual(durum(kayitOlustur(sablon, '2026-12-17', '2026-12-18', plan)), ['planlandi', true]);
  assert.deepEqual(durum(kayitOlustur(sablon, '2026-12-17', '2026-12-18', { ...plan, durum: 'gitmedi' })), ['tamamlandi', false]);
});

test('ağırlıklar', () => {
  const kg = (n) => kayit({ hareketler: [{ ad: 'Barfiks', not: '', kg: n }] });
  const hepsi = { '2026-12-01': kg(40), '2026-12-08': kg(42.5), '2026-12-10': kayit(), '2026-12-20': { ...kg(90), durum: 'planlandi' } };
  assert.equal(agirliklar(hepsi).bul(' BARFİKS '), 42.5);
  assert.equal(agirliklar(hepsi, '2026-12-08').bul('Barfiks'), 40);
  assert.equal(agirliklar(hepsi).bul('Squat'), undefined);
  assert.equal(kayitOlustur(sablon, '2026-12-09', BUGUN, hepsi['2026-12-08']).hareketler[0].kg, 42.5);
  assert.deepEqual(['42,5', '40.', '', 'abc', '-5', '1000', '1e2'].map((s) => sayiOku(s, 0, 999)),
    [42.5, 40, null, undefined, undefined, undefined, undefined]);
});

test('geçmişe kayıt sınırı: 7 gün', () => {
  assert.equal(eklenebilir('2026-12-09', BUGUN), true, '7. gün');
  assert.equal(eklenebilir('2026-12-08', BUGUN), false, '8. gün');
  assert.equal(eklenebilir('2027-03-01', BUGUN), true, 'ileri tarih');
  assert.equal(eklenebilir('2026-01-01', '2026-01-05'), true);
  assert.equal(eklenebilir('2025-12-28', '2026-01-05'), false, 'yıl dönümü');
  assert.equal(kayitOlustur(sablon, '2026-12-09', BUGUN).durum, 'tamamlandi');
  assert.throws(() => kayitOlustur(sablon, '2026-12-08', BUGUN), RangeError);
});

test('takvim başlangıcı', () => {
  assert.equal(ilkAcilisBul({}, BUGUN), BUGUN);
  assert.equal(ilkAcilisBul({ '2026-12-20': kayit(), '2026-10-03': kayit() }, BUGUN), '2026-10-03');
  assert.equal(ilkAcilisBul({ '2026-12-20': kayit() }, BUGUN), BUGUN, 'yalnızca ileri plan');
  assert.equal(takvimBasi('2026-12-16', {}), '2026-11-01', 'bir önceki ay');
  assert.equal(takvimBasi('2026-01-10', {}), '2025-12-01', 'yıl başı');
  assert.equal(takvimBasi('2026-12-16', { '2026-11-20': kayit() }), '2026-11-01');
  assert.equal(takvimBasi('2026-12-16', { '2026-03-05': kayit() }), '2026-03-01', 'yedekten eski kayıt');
  const v = dogrula({ ...bosVeri(), ilkAcilis: '2026-05-02' });
  assert.equal(v.ilkAcilis, '2026-05-02');
  const { ilkAcilis, ...eski } = bosVeri();
  assert.equal(dogrula(eski).ilkAcilis, '', 'eski veri geçer');
  assert.throws(() => dogrula({ ...bosVeri(), ilkAcilis: '2026-13-01' }));
});

test('puan ve rütbe', () => {
  assert.deepEqual([ilerleme({}, BUGUN).puan, ilerleme({}, BUGUN).rutbe], [0, 0]);
  assert.equal(ilerleme({
    '2026-12-07': kayit(), '2026-12-08': kayit({ planli: true }), '2026-12-09': kayit({ durum: 'gitmedi', planli: true }),
    '2026-12-10': kayit({ durum: 'planlandi', planli: true }), '2026-12-17': kayit(),
  }, BUGUN).puan, 25);
  const ucGun = kayitlar(['2026-12-07', '2026-12-09', '2026-12-13']);
  assert.equal(ilerleme(ucGun, BUGUN).puan, 60); // 3x10 + 30
  assert.equal(ilerleme({ ...ucGun, '2026-12-10': kayit() }, BUGUN).puan, 70); // dördüncü gün ikinci seri puanı vermez
  // 100 puan tam Bronz sınırı
  const on = kayitlar(['2026-11-02', '2026-11-03', '2026-11-09', '2026-11-10', '2026-11-16', '2026-11-17', '2026-11-23', '2026-11-24', '2026-11-30']);
  assert.equal(ilerleme(on, BUGUN).rutbe, 0);
  assert.equal(ilerleme({ ...on, '2026-12-01': kayit() }, BUGUN).rutbe, 1);
});

test('haftalık seri', () => {
  const gecen = ['2026-12-07', '2026-12-09', '2026-12-13'];
  const onceki = ['2026-11-30', '2026-12-01', '2026-12-06'];
  const seri = (...gunler) => ilerleme(kayitlar(gunler.flat()), BUGUN).seri;
  assert.equal(seri(), 0);
  assert.equal(seri(gecen, onceki), 2); // bu hafta boş ama bitmedi
  assert.equal(seri(gecen, onceki, '2026-12-14', '2026-12-15', '2026-12-16'), 3);
  assert.equal(seri(onceki), 0); // geçen hafta boş kaldı
  assert.equal(seri(onceki, gecen.slice(1)), 0);
});

test('öneri, bekleyen plan ve ay özeti', () => {
  const b = { ...sablon, id: 'b', ad: 'Göğüs' };
  const c = { ...sablon, id: 'c', ad: 'Bacak' };
  const k = { '2026-12-11': kayit({ sablonId: 'b', ad: 'Göğüs' }), '2026-12-15': kayit(), '2026-12-13': kayit({ sablonId: 'c', ad: 'Bacak' }) };
  assert.equal(siradaki([sablon, b, c], k, BUGUN).id, 'b');
  assert.equal(siradaki([sablon, b], {}, BUGUN).id, 'a');
  assert.equal(siradaki([], {}, BUGUN), undefined);
  assert.deepEqual(bekleyenler({ ...kayitlar(['2026-12-15', '2026-12-12', BUGUN], { durum: 'planlandi' }), '2026-12-10': kayit() }, BUGUN),
    ['2026-12-12', '2026-12-15']);
  assert.deepEqual(ayOzeti({ ...k, '2026-12-14': kayit(), '2026-11-30': kayit() }, BUGUN), { sayi: 4, enCok: 'Sırt', puan: 40 });
});

test('yedek doğrulama', () => {
  const iyi = {
    ...bosVeri(), isim: 'Ali', boy: 180, foto: 'data:image/jpeg;base64,AAAA', sablonlar: [sablon],
    kayitlar: { '2026-12-10': kayit({ hareketler: [{ ad: 'Barfiks', not: '', kg: 12.5 }] }) },
    kilolar: { '2026-12-10': 80.5 }, kiloSorulan: '2026-12-10',
    olculer: { '2026-12-10': { bel: 84.5, sagKol: 38 } }, ayarlar: { dil: 'en', kiloSor: false, olcuHatirlat: true, tema: 'defter', gorunum: 'gece' },
  };
  assert.deepEqual(dogrula(JSON.parse(JSON.stringify(iyi))), iyi);
  // Klasik tasarım kaldırıldı: seçenler varsayılana geçer
  assert.equal(dogrula({ ...iyi, ayarlar: { ...iyi.ayarlar, tema: 'klasik' } }).ayarlar.tema, '');
  for (const kotu of [
    null, [], {}, { ...iyi, surum: 3 }, { ...iyi, isim: 5 }, { ...iyi, kayitlar: [] },
    { ...iyi, sablonlar: [{ ...sablon, renk: 'red;x:url(a)' }] },
    { ...iyi, sablonlar: [{ ...sablon, hareketler: [{ ad: 'a' }] }] },
    { ...iyi, kayitlar: { '2026-02-31': kayit() } },
    { ...iyi, kayitlar: { '2026-12-10': null } },
    { ...iyi, kayitlar: { '2026-12-10': kayit({ durum: 'x' }) } },
    { ...iyi, kayitlar: { '2026-12-10': kayit({ hareketler: [{ ad: 'a', not: '', kg: '5' }] }) } },
    { ...iyi, boy: '180' }, { ...iyi, foto: 'https://ornek.com/a.jpg' }, { ...iyi, foto: 'data:image/jpeg;base64,A" onerror="x' },
    { ...iyi, kilolar: { '2026-12-10': 5 } }, { ...iyi, olculer: { '2026-12-10': { bel: 5 } } },
    { ...iyi, olculer: { '2026-12-10': { kulak: 5 } } }, { ...iyi, olculer: { '2026-12-10': {} } }, { ...iyi, olculer: { '2026-12-10': { bel: '84' } } }, { ...iyi, ayarlar: { dil: 'xx', kiloSor: true } }, { ...iyi, ayarlar: { ...iyi.ayarlar, tema: '"><x' } }, { ...iyi, ayarlar: { ...iyi.ayarlar, gorunum: 'mor' } }, { ...iyi, ayarlar: undefined },
  ]) assert.throws(() => dogrula(kotu));
});

test('ölçüler gelmeden önceki yedek açılır', () => {
  const { olculer, ...eski } = bosVeri();
  eski.ayarlar = { dil: 'tr', kiloSor: true };
  assert.deepEqual(dogrula(eski), { ...bosVeri(), ayarlar: { ...bosVeri().ayarlar, dil: 'tr' } });
});

test('ölçü özeti ve hatırlatma', () => {
  const o = { '2026-12-10': { bel: 84, sagKol: 38 }, '2026-11-10': { bel: 85.5 }, '2026-12-01': { boyun: 40 } };
  assert.deepEqual(olcuOzeti(o), [
    { ad: 'bel', noktalar: [['2026-11-10', 85.5], ['2026-12-10', 84]], son: 84, fark: -1.5 },
    { ad: 'sagKol', noktalar: [['2026-12-10', 38]], son: 38, fark: undefined },
    { ad: 'boyun', noktalar: [['2026-12-01', 40]], son: 40, fark: undefined },
  ]);
  assert.equal(olcuOzeti({ a: { bel: 80.1 }, b: { bel: 80.3 } })[0].fark, 0.2);
  assert.equal(olcuZamani({}, BUGUN), true);
  assert.equal(olcuZamani({ '2026-11-17': { bel: 1 } }, BUGUN), false);
  assert.equal(olcuZamani({ '2026-11-16': { bel: 1 } }, BUGUN), true);
});

test('sürüm 1 verisi taşınır', () => {
  const { durum, planli, ...eskiKayit } = kayit();
  const eski = { surum: 1, isim: 'Ali', sablonlar: [sablon], kayitlar: { '2026-12-10': eskiKayit } };
  const yeni = dogrula(structuredClone(eski));
  assert.deepEqual(yeni, { ...bosVeri(), isim: 'Ali', sablonlar: [sablon], kayitlar: { '2026-12-10': kayit() } });
  assert.deepEqual(dogrula(yeni), yeni);
  assert.throws(() => dogrula({ ...eski, kayitlar: [] }));
  assert.throws(() => dogrula({ ...eski, kayitlar: { '2026-12-10': null } }));
});

test('bozuk verinin üzerine yazılmaz', () => {
  const depo = new Map([['sporcu-takip', '{bozuk']]);
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (k) => depo.get(k) ?? null, setItem: (k, v) => depo.set(k, v) },
  });
  assert.equal(oku().bozuk, true);
  assert.equal(depo.get('sporcu-takip-bozuk'), '{bozuk');
  yaz({ ...bosVeri(), isim: 'Ali' });
  assert.deepEqual(oku(), { veri: { ...bosVeri(), isim: 'Ali' }, bozuk: false });
});

test('iki dilde aynı metinler var', () => {
  const yerler = (s) => [...s.matchAll(/\{\w+\}/g)].map(String).sort();
  assert.deepEqual(Object.keys(METINLER.en), Object.keys(METINLER.tr));
  for (const k of Object.keys(METINLER.tr)) assert.deepEqual(yerler(METINLER.en[k]), yerler(METINLER.tr[k]), k);
});

// Listede unutulan dosya internetsiz açılmaz; listede olup diskte olmayan dosya güncellemeyi tümden durdurur.
test('service worker bütün dosyaları önbelleğe alır', () => {
  const liste = readFileSync('docs/sw.js', 'utf8').match(/const DOSYALAR = (\[[\s\S]*?\n\]);/)[1];
  const dosyalar = new Function(`return ${liste}`)();
  const diskte = readdirSync('docs', { recursive: true, withFileTypes: true }).filter((d) => d.isFile())
    .map((d) => `${d.parentPath}/${d.name}`.replaceAll('\\', '/').slice('docs/'.length))
    .filter((d) => !['sw.js', '.nojekyll', 'index.html'].includes(d) && !/^fonts\/OFL-/.test(d));
  assert.deepEqual(dosyalar.filter((d) => d !== './').sort(), diskte.sort());
});
