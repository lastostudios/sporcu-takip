// Çalıştır: node --test
import assert from 'node:assert/strict';
import test from 'node:test';
import { ayBilgisi, bosVeri, dogrula, gunAnahtari, gunFarki, gunMetni, kayitOlustur, oku, sonKayit, yaz } from '../docs/js/veri.js';

const sablon = { id: 'a', ad: 'Sırt', renk: '#60a5fa', hareketler: [{ ad: 'Barfiks', not: '4x8' }] };

test('gün hesapları', () => {
  assert.equal(gunAnahtari(new Date(2026, 0, 5, 0, 30)), '2026-01-05');
  assert.equal(gunFarki('2026-02-27', '2026-03-01'), 2);
  assert.deepEqual([0, 1, 2].map(gunMetni), ['bugün', 'dün', '2 gün önce']);
  assert.deepEqual(ayBilgisi(2026, 10), { bosluk: 6, gunSayisi: 30 }); // 1 Kasım 2026 pazar
  assert.deepEqual(ayBilgisi(2028, 1), { bosluk: 1, gunSayisi: 29 });
});

test('son kayıt gelecekteki günü saymaz', () => {
  const k = kayitOlustur(sablon);
  assert.equal(sonKayit({ '2026-12-20': k, '2026-12-10': k, '2026-11-30': k }, '2026-12-16').gun, '2026-12-10');
  assert.equal(sonKayit({}, '2026-12-16'), undefined);
});

test('kayıt şablondan bağımsızdır', () => {
  const s = structuredClone(sablon);
  const k = kayitOlustur(s);
  s.ad = 'X';
  s.hareketler[0].ad = 'Y';
  assert.equal(k.ad, 'Sırt');
  assert.equal(k.hareketler[0].ad, 'Barfiks');
});

test('yedek doğrulama', () => {
  const iyi = { ...bosVeri(), isim: 'Ali', sablonlar: [sablon], kayitlar: { '2026-12-10': kayitOlustur(sablon) } };
  assert.deepEqual(dogrula(JSON.parse(JSON.stringify(iyi))), iyi);
  for (const kotu of [
    null, [], {}, { ...iyi, surum: 2 }, { ...iyi, isim: 5 }, { ...iyi, kayitlar: [] },
    { ...iyi, sablonlar: [{ ...sablon, renk: 'red;x:url(a)' }] },
    { ...iyi, sablonlar: [{ ...sablon, hareketler: [{ ad: 'a' }] }] },
    { ...iyi, kayitlar: { '2026-02-31': kayitOlustur(sablon) } },
    { ...iyi, kayitlar: { '2026-12-10': null } },
  ]) assert.throws(() => dogrula(kotu));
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
