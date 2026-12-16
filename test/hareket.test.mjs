// Çalıştır: node --test
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { METINLER } from '../docs/js/dil.js';
import { ara, hazirla, onerilenler, sade } from '../docs/js/hareket.js';

const liste = JSON.parse(readFileSync('docs/hareketler.json', 'utf8'));
const kutuphane = hazirla(liste);
const adlar = (metin, dil = 'tr', kendi = []) => ara(kutuphane, kendi, metin, dil).map((o) => o.ad);

test('kütüphane dosyası', () => {
  assert.ok(liste.length >= 150);
  for (const h of liste) {
    assert.ok(h.tr && h.en && Array.isArray(h.diger) && h.diger.every((d) => d), h.tr);
    assert.ok(['gogus', 'sirt', 'bacak', 'omuz', 'kol', 'karin', 'kardiyo'].includes(h.kas), h.tr);
    assert.ok(['barbell', 'dambil', 'makine', 'kablo', 'vucut'].includes(h.ekipman), h.tr);
    assert.ok(METINLER.tr[h.kas] && METINLER.en[h.ekipman]);
  }
  for (const dil of ['tr', 'en']) assert.equal(new Set(liste.map((h) => sade(h[dil]))).size, liste.length);
});

test('arama', () => {
  assert.equal(adlar('b').length, 6);
  for (const ad of ['Bench press', 'Barfiks', 'Biceps curl']) assert.ok(adlar('b').includes(ad), ad);
  assert.equal(adlar('be')[0], 'Bench press');
  assert.equal(adlar('sinav')[0], 'Şınav');
  assert.equal(adlar('ŞINAV')[0], 'Şınav');
  for (const ad of ['Bench press', 'Leg press', 'Shoulder press']) assert.ok(adlar('press').includes(ad), ad);
  assert.equal(adlar('duz bench')[0], 'Bench press'); // diğer ad
  assert.deepEqual(adlar('  '), []);
  assert.deepEqual(adlar('zzzz'), []);
});

test('iki dilde arama, seçili dilde sonuç', () => {
  assert.equal(adlar('barfiks', 'en')[0], 'Pull-up');
  assert.equal(adlar('pull up', 'tr')[0], 'Barfiks');
  assert.equal(adlar('treadmill', 'tr')[0], 'Koşu bandı');
});

test('kendi hareketleri en üstte ve bir kez', () => {
  assert.deepEqual(adlar('be', 'tr', ['Benim hareketim', 'Cable fly']).slice(0, 2), ['Benim hareketim', 'Bench press']);
  const [ilk, ...kalan] = ara(kutuphane, ['leg press'], 'press', 'tr');
  assert.deepEqual(ilk, { ad: 'leg press', kas: 'bacak', ekipman: 'makine' });
  assert.ok(!kalan.some((o) => o.ad === 'Leg press'));
});

test('kas grubuna göre öneri', () => {
  assert.equal(onerilenler(kutuphane, 'GÖĞÜS', 'tr').length, 8);
  assert.equal(onerilenler(kutuphane, 'göğüs günü', 'tr')[0], 'Bench press');
  assert.ok(onerilenler(kutuphane, 'Back', 'en').includes('Pull-up'));
  for (const ad of ['Sırt', 'Bacak', 'Omuz', 'Kol', 'Karın']) assert.equal(onerilenler(kutuphane, ad, 'tr').length, 8, ad);
  assert.deepEqual(onerilenler(kutuphane, '', 'tr'), []);
  assert.deepEqual(onerilenler(kutuphane, 'Pazartesi', 'tr'), []);
});
