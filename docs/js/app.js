import { basHarfBuyuk, dil, dilSec, gunMetni, sayiYaz, t, tarihYaz } from './dil.js';
import { ara, hazirla, onerilenler, sade } from './hareket.js';
import {
  agirliklar, ayBilgisi, ayOzeti, bekleyenler, dogrula, eklenebilir, gunAnahtari, gunFarki, hepsiniSil, ilerleme, ilkAcilisBul, kayitOlustur, oku,
  takvimBasi,
  OLCU_SINIRI, OLCULER, olcuOzeti, olcuZamani, RUTBELER, sayiOku, siradaki, sonKayit, yaz,
} from './veri.js';

// İdman renkleri; arayüzde yalnızca küçük şerit olarak görünür.
const RENKLER = {
  turuncu: '#f97316', mavi: '#60a5fa', yesil: '#4ade80', pembe: '#f472b6',
  sari: '#facc15', mor: '#c084fc', turkuaz: '#2dd4bf', kirmizi: '#f87171',
};

const UYGULAMA_SURUMU = '1.0.2';
const EPOSTA = 'lastogroup@gmail.com';

const ROZETLER = {
  demir: 'M12 24h24',
  bronz: 'M12 18h24M12 30h24',
  gumus: 'M12 13h24M12 24h24M12 35h24',
  altin: 'M12 30l12-12 12 12',
  platin: 'M12 23l12-11 12 11M12 36l12-11 12 11',
  elmas: 'M24 9l14 15-14 15-14-15z',
};

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ikon = (ad) => `<svg aria-hidden="true"><use href="#i-${ad}"/></svg>`;
const rozet = (ad) => `<svg class="rozet" viewBox="0 0 48 48" aria-hidden="true">
  <path class="taban" d="M0 0h48v48H0z"/><path d="${ROZETLER[ad]}"/></svg>`;
/** Dev yazının puntosu en uzun kelimeye göre ayarlanır. */
const enUzun = (metin) => Math.max(...metin.split(/\s+/).map((k) => k.length));
const bugun = () => gunAnahtari(new Date());
/** Rakam; skor tabelası teması öne sıfır koyar (0350), diğerleri gizler. Ekran okuyucu sıfırları okumaz. */
const sayi = (n, hane = 1) => {
  const sifir = '0'.repeat(Math.max(0, hane - String(n).length));
  return `<span class="sayi">${sifir && `<span class="dolgu" aria-hidden="true">${sifir}</span>`}${n}</span>`;
};
const GUN_BICIMI = { day: 'numeric', month: 'long', weekday: 'long' };

await Cihaz.hazirla(); // telefonda kayıt Preferences'tan gelir
let { veri, bozuk } = oku();
veri.ilkAcilis ||= ilkAcilisBul(veri.kayitlar, bugun()); // ilk yazmada kaydedilir
temaUygula(veri.ayarlar);
let gorunenAy; // ayın ilk günü (Date)
let seciliGun; // gün panelinde açık olan günün anahtarı
let taslak; // düzenleyicideki şablon; id yoksa yeni
let taslakIlk; // taslağın açılıştaki hali, değişiklik var mı diye

/* Ortak */

function degistir(islem) {
  const yeni = structuredClone(veri);
  islem(yeni);
  try {
    yaz(yeni);
  } catch {
    sor({ baslik: t('kayit_hata'), metin: t('kayit_hata_metin') });
    return false;
  }
  veri = yeni;
  ciz();
  return true;
}

/** Kayıt değişikliği; rütbe atlatırsa kutlar. */
function idmanYaz(islem) {
  const { rutbe: eski } = ilerleme(veri.kayitlar, bugun());
  if (!degistir(islem)) return false;
  const { rutbe, puan } = ilerleme(veri.kayitlar, bugun());
  if (rutbe > eski) {
    const { ad } = RUTBELER[rutbe];
    $('kutlama-rozet').innerHTML = rozet(ad) + Array.from({ length: 16 }, (_, i) =>
      `<i style="--aci:${i * 22.5}deg;--renk:var(${i % 2 ? '--yazi' : '--ana'})"></i>`).join('');
    $('kutlama-metin').textContent = t('rutbe_metin', { puan, rutbe: t(ad) });
    $('kutlama').showModal();
  }
  return true;
}

/** evet verilmezse yalnızca "Tamam" düğmeli uyarı olur. */
function sor({ baslik, metin, evet, tehlike = false }) {
  const d = $('soru');
  $('soru-baslik').textContent = baslik;
  $('soru-metin').textContent = metin;
  $('soru-hayir').hidden = !evet;
  $('soru-evet').textContent = evet ?? t('tamam');
  $('soru-evet').classList.toggle('tehlike', tehlike);
  d.returnValue = '';
  d.showModal();
  return new Promise((coz) => {
    d.addEventListener('close', () => coz(d.returnValue === 'evet'), { once: true });
  });
}

let bildirimZamani;
function bildir(metin, sure = 2500) {
  $('bildirim').textContent = metin;
  clearTimeout(bildirimZamani);
  bildirimZamani = setTimeout(() => { $('bildirim').textContent = ''; }, sure);
}

const anahtardan = (gun) => {
  const [y, a, g] = gun.split('-').map(Number);
  return new Date(y, a - 1, g);
};

/** agirlik verilirse hareketler tek tek, son ağırlıklarıyla yazılır. */
const sablonKarti = (s, ek = '', agirlik) => `
  <button type="button" class="sablon" data-id="${esc(s.id)}" style="--renk:${s.renk}" ${ek}>
    <b>${esc(s.ad)}</b>${
      agirlik && s.hareketler.length
        ? s.hareketler.map((h) => {
          const kg = agirlik.bul(h.ad);
          return `<span class="satir">${esc(h.ad)}${kg === undefined ? '' : `<em>${t('son_agirlik', { n: sayiYaz(kg) })}</em>`}</span>`;
        }).join('')
        : `<small>${esc(s.hareketler.map((h) => h.ad).join(', ')) || t('hareket_eklenmedi')}</small>`}
  </button>`;

/* Dil */

function dilUygula() {
  dilSec(veri.ayarlar.dil);
  document.documentElement.lang = dil;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  for (const e of document.querySelectorAll('[data-t-etiket]')) e.setAttribute('aria-label', t(e.dataset.tEtiket));
  for (const e of document.querySelectorAll('[data-t-ornek]')) e.placeholder = t(e.dataset.tOrnek);
  // 1 Ocak 2024 pazartesiydi.
  $('hafta').innerHTML = Array.from({ length: 7 }, (_, i) =>
    `<span>${tarihYaz(new Date(2024, 0, 1 + i), { weekday: 'short' })}</span>`).join('');
  $('renkler').innerHTML = Object.entries(RENKLER).map(([ad, kod]) =>
    `<input type="radio" name="renk" value="${kod}" aria-label="${t(ad)}" style="--renk:${kod}">`).join('');
  for (const a of document.querySelectorAll('[data-sayfa]')) a.href = `${a.dataset.sayfa}.html#${dil}`;
  $('surum').textContent = t('surum', { surum: UYGULAMA_SURUMU });
  $('oneri-sikayet').href = `mailto:${EPOSTA}?subject=${encodeURIComponent('Sporcu Takip – Geri Bildirim')}&body=${
    encodeURIComponent(`\n\n---\n${t('eposta_surum', { surum: UYGULAMA_SURUMU })}`)}`;
  cizTasarimlar();
  const baglanti = (sayfa, metin) => `<a href="${sayfa}.html#${dil}" target="_blank" rel="noopener">${t(metin)}</a>`;
  $('ilk-onay-metin').innerHTML = t('onay', {
    kosullar: baglanti('terms', 'onay_kosullar'), gizlilik: baglanti('privacy', 'onay_gizlilik'),
  });
}

/* Ekranlar */

function ciz() {
  cizOzet();
  cizOlcuKarti();
  cizBekleyen();
  cizTakvim();
  const agirlik = agirliklar(veri.kayitlar);
  $('sablonlar').innerHTML = veri.sablonlar.map((s) => sablonKarti(s, '', agirlik)).join('')
    || `<p class="bos">${t('sablon_yok')}</p>`;
  cizProfil();
}

function cizOzet() {
  const son = sonKayit(veri.kayitlar, bugun());
  const durum = ilerleme(veri.kayitlar, bugun());
  const { ad: rutbe } = RUTBELER[durum.rutbe];
  $('ozet').innerHTML = `${bugunBlogu()}
    <p class="son">${son ? esc(t('son_idman', { zaman: gunMetni(gunFarki(son.gun, bugun())), ad: son.ad })) : t('idman_yok')}</p>
    <dl class="durum">${[
      ['rutbe', rozet(rutbe) + t(rutbe)], ['puan', sayi(durum.puan, 4)],
      // doluluk: bazı temalar halka veya gösterge çizer; seride 12 hafta tam halkadır.
      ['seri', t('seri_hafta', { n: sayi(durum.seri, 2) }), Math.min(durum.seri / 12, 1)],
      ['bu_hafta', `${sayi(durum.buHafta)}/${sayi(durum.hedef)}`, Math.min(durum.buHafta / durum.hedef, 1)],
    ].map(([ad, deger, doluluk]) => `<div class="d-${ad}"${doluluk === undefined ? '' : ` style="--doluluk:${doluluk}"`}><dt>${t(ad)}</dt><dd>${deger}</dd></div>`).join('')}</dl>`;
}

/** Bugünün idmanı, dev yazıyla: tamam, planlanan veya sıradaki. */
function bugunBlogu() {
  const k = veri.kayitlar[bugun()];
  const yazi = (metin) => `class="dev" style="--harf:${enUzun(metin)}"`;
  if (k?.durum === 'tamamlandi') return `<p ${yazi(t('bugun_tamam'))}>${t('bugun_tamam')}</p>`;
  const plan = k?.durum === 'planlandi';
  const sablon = siradaki(veri.sablonlar, veri.kayitlar, bugun());
  if (!plan && !sablon) return `<p ${yazi(t('idman_yap'))}>${t('idman_yap')}</p>`;
  const metin = t('bugun_idman', { ad: plan ? k.ad : sablon.ad });
  return `<button type="button" id="oneri" ${yazi(metin)} ${plan ? '' : `data-id="${esc(sablon.id)}" aria-label="${esc(`${metin}. ${t('ekle')}`)}"`}
    ><span>${esc(metin)}</span><i>${ikon(plan ? 'sag' : 'arti')}</i></button>`;
}

$('ozet').addEventListener('click', (e) => {
  const d = e.target.closest('button');
  if (!d) return;
  const gun = bugun();
  const sablon = veri.sablonlar.find((s) => s.id === d.dataset.id);
  if (sablon && !idmanYaz((v) => { v.kayitlar[gun] = kayitOlustur(sablon, gun, gun, v.kayitlar[gun]); })) return;
  // Kutlama açıldıysa üstte kalsın; panel kutlama kapanınca açılır.
  if ($('kutlama').open) $('kutlama').addEventListener('close', () => gunAc(gun), { once: true });
  else gunAc(gun);
});

/** Cevap bekleyen planlar tek tek, en eskiden başlayarak sorulur. */
function cizBekleyen() {
  const gunler = bekleyenler(veri.kayitlar, bugun());
  const [gun] = gunler;
  $('bekleyen').hidden = !gun;
  if (!gun) return;
  $('bekleyen').innerHTML = `
    <h3>${gunler.length > 1 ? t('bekleyen_cok', { n: gunler.length }) : t('bekleyen')}</h3>
    <p>${esc(`${tarihYaz(anahtardan(gun), GUN_BICIMI)} – ${veri.kayitlar[gun].ad}`)}</p>
    <div class="ikili" data-gun="${gun}">${cevapDugmeleri()}</div>`;
}

/** Cevap verildiyse verilen cevap, verilmediyse "Gittim" öne çıkar. */
const cevapDugmeleri = (durum = 'planlandi') => [['gitmedi', 'gitmedim'], ['tamamlandi', 'gittim']].map(([deger, metin]) =>
  `<button type="button" class="dugme${deger === (durum === 'planlandi' ? 'tamamlandi' : durum) ? ' ana' : ''}"
    data-durum="${deger}" aria-pressed="${durum === deger}">${t(metin)}</button>`).join('');

const durumYaz = (gun, durum) => idmanYaz((v) => { v.kayitlar[gun].durum = durum; });

$('bekleyen').addEventListener('click', (e) => {
  const d = e.target.closest('button');
  if (d) durumYaz(d.parentElement.dataset.gun, d.dataset.durum);
});

function cizTakvim() {
  const yil = gorunenAy.getFullYear();
  const ay = gorunenAy.getMonth();
  const { bosluk, gunSayisi } = ayBilgisi(yil, ay);
  const simdi = bugun();
  $('ay-adi').textContent = tarihYaz(gorunenAy, { month: 'long', year: 'numeric' });
  $('onceki-ay').disabled = gunAnahtari(gorunenAy) <= takvimBasi(veri.ilkAcilis, veri.kayitlar);
  let html = '';
  for (let g = 1; g <= gunSayisi; g++) {
    const tarih = new Date(yil, ay, g);
    const gun = gunAnahtari(tarih);
    const k = veri.kayitlar[gun];
    html += `<button type="button" class="gun${gun === simdi ? ' bugun' : ''}${k ? ` ${k.durum}` : ''}" data-gun="${gun}"
      aria-label="${esc(tarihYaz(tarih, GUN_BICIMI) + (k ? `, ${k.ad}, ${t(k.durum)}` : ''))}"
      ${gun === simdi ? 'aria-current="date"' : ''}
      style="${g === 1 ? `grid-column:${bosluk + 1};` : ''}${k ? `--renk:${k.renk}` : ''}"
      >${sayi(g, 2)}${k ? `<i></i><small>${esc(k.ad)}</small>` : ''}</button>`;
  }
  $('gunler').innerHTML = html;
}

/** fark 0 ise bugünün ayına döner. */
function ayaGit(fark) {
  const ay = fark ? gorunenAy : new Date();
  gorunenAy = new Date(ay.getFullYear(), ay.getMonth() + fark, 1);
  const bas = anahtardan(takvimBasi(veri.ilkAcilis, veri.kayitlar));
  if (gorunenAy < bas) gorunenAy = bas;
  cizTakvim();
}

function ekranAc(ad) {
  for (const d of document.querySelectorAll('nav button')) {
    const secili = d.dataset.ekran === ad;
    if (secili) d.setAttribute('aria-current', 'page');
    else d.removeAttribute('aria-current');
    $(`ekran-${d.dataset.ekran}`).hidden = !secili;
  }
  if (ad === 'takvim') ayaGit(0);
  scrollTo(0, 0);
}

document.querySelector('nav').addEventListener('click', (e) => {
  const d = e.target.closest('button');
  if (d) ekranAc(d.dataset.ekran);
});
$('onceki-ay').addEventListener('click', () => ayaGit(-1));
$('sonraki-ay').addEventListener('click', () => ayaGit(1));

/* Gün paneli */

function cizGun(degistiriliyor) {
  const k = veri.kayitlar[seciliGun];
  const ic = $('gun-icerik');
  const acik = eklenebilir(seciliGun, bugun()); // 7 günden eskiyse yalnızca okunur ve silinir
  const eskiNot = `<p class="soluk">${t('eski_gun')}</p>`;
  if (k && !degistiriliyor) {
    const onceki = agirliklar(veri.kayitlar, seciliGun);
    ic.innerHTML = `
      <h3 class="kayit-ad" style="--renk:${k.renk}">${esc(k.ad)}</h3>
      ${k.planli && seciliGun <= bugun() ? `<div class="gittin">
        <p class="soluk">${t('gittin_mi')}</p>
        <div class="ikili">${cevapDugmeleri(k.durum)}</div>
      </div>` : k.durum === 'tamamlandi' ? '' : `<p class="soluk">${basHarfBuyuk(t(k.durum))}</p>`}
      ${k.hareketler.length
        ? `<ul class="kayit-hareketler">${k.hareketler.map((h, i) => {
          const gecen = onceki.bul(h.ad);
          return `<li><span>${esc(h.ad)}${h.not ? `<small>${esc(h.not)}</small>` : ''}</span>${k.durum === 'gitmedi' ? '' : `
            <label for="agirlik-${i}"><input id="agirlik-${i}" data-sira="${i}" maxlength="6" inputmode="decimal" autocomplete="off" enterkeyhint="done"
              value="${h.kg === undefined ? '' : sayiYaz(h.kg)}" ${acik ? '' : 'readonly'} aria-label="${esc(t('agirlik', { ad: h.ad }))}"
              placeholder="${gecen === undefined ? '' : t('gecen', { n: sayiYaz(gecen) })}" aria-describedby="agirlik-hata">kg</label>`}</li>`;
        }).join('')}</ul><p id="agirlik-hata" class="hata" role="alert"></p>`
        : `<p class="soluk">${t('hareket_yok')}</p>`}
      ${acik ? '' : eskiNot}
      <div class="ikili">
        <button type="button" class="dugme tehlike" data-is="sil">${ikon('sil')}${t('sil')}</button>
        ${acik ? `<button type="button" class="dugme" data-is="degistir">${t('degistir')}</button>` : ''}
      </div>`;
  } else if (!acik) {
    ic.innerHTML = eskiNot;
  } else if (veri.sablonlar.length) {
    ic.innerHTML = `
      <p class="soluk">${t(seciliGun > bugun() ? 'hangi_plan' : 'hangi_yaptin')}</p>
      <div class="liste">${veri.sablonlar.map((s) =>
        sablonKarti(s, k ? `aria-pressed="${s.id === k.sablonId}"` : '')).join('')}</div>
      ${k ? `<button type="button" class="dugme" data-is="vazgec">${t('vazgec')}</button>` : ''}`;
  } else {
    ic.innerHTML = `
      <p class="soluk">${t('once_sablon')}</p>
      <button type="button" class="dugme ana" data-is="olustur">${ikon('arti')}${t('yeni_idman')}</button>`;
  }
}

function gunAc(gun) {
  seciliGun = gun;
  $('gun-baslik').textContent = tarihYaz(anahtardan(gun), GUN_BICIMI);
  cizGun(false);
  $('gun-paneli').showModal();
}

$('gunler').addEventListener('click', (e) => {
  const d = e.target.closest('button');
  if (!d) return;
  gunAc(d.dataset.gun);
});

// Her tuşta kaydedilir: panel geri tuşuyla kapansa da yazılan ağırlık kaybolmaz.
$('gun-icerik').addEventListener('input', (e) => {
  const kg = sayiOku(e.target.value, 0, 999);
  e.target.setAttribute('aria-invalid', kg === undefined);
  $('agirlik-hata').textContent = kg === undefined ? t('agirlik_hata') : '';
  if (kg === undefined) return;
  degistir((v) => {
    const h = v.kayitlar[seciliGun].hareketler[e.target.dataset.sira];
    if (kg === null) delete h.kg;
    else h.kg = kg;
  });
});
$('gun-icerik').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });

$('gun-icerik').addEventListener('click', async (e) => {
  const d = e.target.closest('button');
  if (!d) return;
  const panel = $('gun-paneli');
  const ic = e.currentTarget;
  if (d.dataset.id) {
    const sablon = veri.sablonlar.find((s) => s.id === d.dataset.id);
    if (idmanYaz((v) => { v.kayitlar[seciliGun] = kayitOlustur(sablon, seciliGun, bugun(), v.kayitlar[seciliGun]); })) {
      if (veri.kayitlar[seciliGun].durum === 'planlandi') {
        panel.close();
        bildir(t('plan_eklendi', { ad: sablon.ad }));
      } else {
        // Panel açık kalır: sıra ağırlıkları yazmakta.
        cizGun(false);
        $('gun-kapat').focus();
      }
    }
  } else if (d.dataset.durum) {
    if (durumYaz(seciliGun, d.dataset.durum)) {
      cizGun(false);
      ic.querySelector(`[data-durum="${d.dataset.durum}"]`).focus();
    }
  } else if (d.dataset.is === 'sil') {
    if (await sor({ baslik: t('kayit_sil'), metin: t('kayit_sil_metin'), evet: t('sil'), tehlike: true })
      && degistir((v) => { delete v.kayitlar[seciliGun]; })) {
      panel.close();
      bildir(t('kayit_silindi'));
    }
  } else if (d.dataset.is === 'olustur') {
    panel.close();
    ekranAc('idmanlar');
    duzenleyiciAc();
  } else {
    cizGun(d.dataset.is === 'degistir');
  }
});

$('gun-kapat').addEventListener('click', () => $('gun-paneli').close());
$('gun-paneli').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) e.target.close();
});

/* Şablon düzenleyici */

function duzenleyiciAc(sablon) {
  const renkler = Object.values(RENKLER);
  taslak = sablon
    ? structuredClone(sablon)
    : { ad: '', renk: renkler[veri.sablonlar.length % renkler.length], hareketler: [] };
  taslakIlk = JSON.stringify(taslak);
  $('duzen-baslik').textContent = sablon ? t('idman_duzenle') : t('yeni_idman');
  $('sablon-ad').value = taslak.ad;
  for (const r of $('renkler').children) r.checked = r.value === taslak.renk;
  $('sablon-sil').hidden = !sablon;
  adHatasi('');
  cizHareketler();
  $('duzenleyici').showModal();
  $('duzenleyici').scrollTop = 0;
  if (!sablon) $('sablon-ad').focus();
}

function adHatasi(metin) {
  $('ad-hata').textContent = metin;
  $('sablon-ad').setAttribute('aria-invalid', !!metin);
}

function cizHareketler() {
  cizOnerilenler();
  $('hareket-hata').textContent = '';
  const son = taslak.hareketler.length - 1;
  $('hareketler').innerHTML = taslak.hareketler.map((h, i) => `
    <li data-sira="${i}">
      <input data-alan="ad" role="combobox" aria-expanded="false" aria-autocomplete="list" maxlength="60" value="${esc(h.ad)}" placeholder="${t('hareket_adi')}" aria-label="${t('hareket_ad_etiket', { n: i + 1 })}" autocomplete="off">
      <input data-alan="not" maxlength="80" value="${esc(h.not)}" placeholder="${t('hareket_notu')}" aria-label="${t('hareket_not_etiket', { n: i + 1 })}" autocomplete="off">
      <div>
        <span>${i + 1}</span>
        <button type="button" class="ikon-dugme" data-is="yukari" aria-label="${t('yukari', { n: i + 1 })}" ${i === 0 ? 'disabled' : ''}>${ikon('yukari')}</button>
        <button type="button" class="ikon-dugme" data-is="asagi" aria-label="${t('asagi', { n: i + 1 })}" ${i === son ? 'disabled' : ''}>${ikon('asagi')}</button>
        <button type="button" class="ikon-dugme" data-is="sil" aria-label="${t('hareket_sil', { n: i + 1 })}">${ikon('sil')}</button>
      </div>
    </li>`).join('');
}

async function duzenleyiciVazgec() {
  if (JSON.stringify(taslak) === taslakIlk
    || await sor({ baslik: t('cikis'), metin: t('cikis_metin'), evet: t('cik'), tehlike: true })) {
    $('duzenleyici').close();
  }
}

$('yeni-idman').addEventListener('click', () => duzenleyiciAc());
$('sablonlar').addEventListener('click', (e) => {
  const d = e.target.closest('button');
  if (d) duzenleyiciAc(veri.sablonlar.find((s) => s.id === d.dataset.id));
});
$('sablon-ad').addEventListener('input', (e) => {
  taslak.ad = e.target.value;
  adHatasi('');
  cizOnerilenler();
});
$('renkler').addEventListener('change', (e) => { taslak.renk = e.target.value; });
$('hareketler').addEventListener('input', (e) => {
  taslak.hareketler[e.target.closest('li').dataset.sira][e.target.dataset.alan] = e.target.value;
  $('hareket-hata').textContent = '';
  if (e.target.dataset.alan === 'ad') onerileriAc(e.target);
});
$('hareketler').addEventListener('click', (e) => {
  const d = e.target.closest('button');
  if (!d) return;
  const i = Number(d.closest('li').dataset.sira);
  const [h] = taslak.hareketler.splice(i, 1);
  const yeni = { yukari: i - 1, asagi: i + 1 }[d.dataset.is];
  if (yeni !== undefined) taslak.hareketler.splice(yeni, 0, h);
  cizHareketler();
  // Liste yeniden çizildi; klavye ve ekran okuyucu odağı kaybolmasın.
  const satir = $('hareketler').children[yeni];
  (satir?.querySelector(`[data-is="${d.dataset.is}"]:enabled`) ?? satir?.querySelector('button:enabled') ?? $('hareket-ekle')).focus();
});
$('hareket-ekle').addEventListener('click', () => {
  taslak.hareketler.push({ ad: '', not: '' });
  cizHareketler();
  $('hareketler').lastElementChild.querySelector('input').focus();
});
/* Hareket önerileri */

let kutuphane = []; // dosya okunamazsa yalnızca kullanıcının kendi hareketleri önerilir
fetch('hareketler.json').then((r) => r.json()).then((liste) => {
  kutuphane = hazirla(liste);
  if (taslak) cizOnerilenler();
}).catch(() => {});

let oneriAlani; // önerileri açık olan ad alanı

/** Yeni idmanın adı bir kas grubuysa o grubun eklenmemiş yaygın hareketleri. */
function cizOnerilenler() {
  const eklenen = new Set(taslak.hareketler.map((h) => sade(h.ad)));
  const adlar = taslak.id ? [] : onerilenler(kutuphane, taslak.ad, dil).filter((ad) => !eklenen.has(sade(ad)));
  $('onerilenler').hidden = !adlar.length;
  $('onerilen-etiketler').innerHTML = adlar.map((ad) =>
    `<button type="button" data-ad="${esc(ad)}" aria-label="${esc(t('hareketi_ekle', { ad }))}">${ikon('arti')}${esc(ad)}</button>`).join('');
}

$('onerilen-etiketler').addEventListener('click', (e) => {
  const d = e.target.closest('button');
  if (!d) return;
  taslak.hareketler.push({ ad: d.dataset.ad, not: '' });
  cizHareketler();
  ($('onerilen-etiketler').querySelector('button') ?? $('hareket-ekle')).focus({ preventScroll: true });
});

/** Kullanıcının şablonlarında ve geçmişinde geçen hareket adları, önce şablonlar. */
function kendiHareketleri() {
  const kayitlar = Object.keys(veri.kayitlar).sort().reverse().map((g) => veri.kayitlar[g]);
  return [...new Set([...veri.sablonlar, ...kayitlar].flatMap((x) => x.hareketler.map((h) => h.ad)))];
}

function onerileriKapat() {
  if (!oneriAlani) return;
  oneriAlani.parentElement.querySelector('.oneriler')?.remove();
  oneriAlani.setAttribute('aria-expanded', 'false');
  oneriAlani.removeAttribute('aria-activedescendant');
  oneriAlani = undefined;
}

function onerileriAc(alan) {
  const liste = ara(kutuphane, kendiHareketleri(), alan.value, dil);
  const acikti = oneriAlani === alan;
  onerileriKapat();
  if (!liste.length) return;
  alan.insertAdjacentHTML('afterend', `<ul class="oneriler" id="oneri-listesi" role="listbox" aria-label="${t('oneriler')}">${liste.map((o, i) =>
    `<li id="oneri-${i}" role="option" aria-selected="false" data-ad="${esc(o.ad)}">${esc(o.ad)}${
      o.kas ? `<small>${t(o.kas)} · ${t(o.ekipman)}</small>` : ''}</li>`).join('')}</ul>`);
  alan.setAttribute('aria-expanded', 'true');
  alan.setAttribute('aria-controls', 'oneri-listesi');
  oneriAlani = alan;
  onerileriYerlestir(!acikti);
}

/** Alanı başlığın altına kaydırır, listeyi klavyenin üstünde kalan yüksekliğe sığdırır. */
function onerileriYerlestir(kaydir) {
  if (!oneriAlani) return;
  const gorunen = visualViewport;
  const ust = Math.max(gorunen.offsetTop, $('duzenleyici').querySelector('header').getBoundingClientRect().bottom) + 8;
  if (kaydir) $('duzenleyici').scrollTop += oneriAlani.getBoundingClientRect().top - ust;
  const bosluk = gorunen.offsetTop + gorunen.height - oneriAlani.getBoundingClientRect().bottom - 8;
  oneriAlani.parentElement.querySelector('.oneriler').style.maxHeight = `${Math.max(bosluk, 104)}px`;
}
visualViewport.addEventListener('resize', () => onerileriYerlestir(true));

function oneriSec(ad) {
  const alan = oneriAlani;
  taslak.hareketler[alan.closest('[data-sira]').dataset.sira].ad = ad;
  alan.value = ad;
  onerileriKapat();
  cizOnerilenler();
}

// Dokunma odağı alandan almasın; yoksa liste seçim olmadan kapanır.
$('hareketler').addEventListener('mousedown', (e) => { if (e.target.closest('.oneriler')) e.preventDefault(); });
$('hareketler').addEventListener('focusout', onerileriKapat);
$('hareketler').addEventListener('click', (e) => {
  const o = e.target.closest('[role="option"]');
  if (o) oneriSec(o.dataset.ad);
});
$('hareketler').addEventListener('keydown', (e) => {
  if (!oneriAlani) return;
  const secenekler = [...oneriAlani.parentElement.querySelectorAll('[role="option"]')];
  const secili = secenekler.findIndex((o) => o.getAttribute('aria-selected') === 'true');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    const yeni = secenekler.at((secili + (e.key === 'ArrowDown' ? 1 : secili < 0 ? 0 : -1)) % secenekler.length);
    for (const o of secenekler) o.setAttribute('aria-selected', o === yeni);
    oneriAlani.setAttribute('aria-activedescendant', yeni.id);
    yeni.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter' && secili >= 0) {
    oneriSec(secenekler[secili].dataset.ad);
  } else if (e.key === 'Escape') {
    onerileriKapat();
  } else return;
  e.preventDefault();
  e.stopPropagation();
});

// Klavyedeki Enter formu göndermesin, yoksa yarım idman kaydedilir.
$('duzen-form').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('input')) {
    e.preventDefault();
    e.target.blur();
  }
});
$('duzen-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const ad = taslak.ad.trim();
  if (!ad) {
    adHatasi(t('idman_ad_hata'));
    $('sablon-ad').focus();
    return;
  }
  const hareketler = taslak.hareketler.map((h) => ({ ad: h.ad.trim(), not: h.not.trim() }));
  const eksik = hareketler.findIndex((h) => !h.ad && h.not);
  if (eksik >= 0) {
    $('hareket-hata').textContent = t('hareket_hata', { n: eksik + 1 });
    $('hareketler').children[eksik].querySelector('input').focus();
    return;
  }
  const sablon = {
    id: taslak.id ?? crypto.randomUUID(), ad, renk: taslak.renk, hareketler: hareketler.filter((h) => h.ad),
  };
  if (degistir((v) => {
    const i = v.sablonlar.findIndex((s) => s.id === sablon.id);
    if (i < 0) v.sablonlar.push(sablon);
    else v.sablonlar[i] = sablon;
  })) {
    $('duzenleyici').close();
    bildir(t('kaydedildi', { ad }));
  }
});
$('sablon-sil').addEventListener('click', async () => {
  if (await sor({ baslik: t('idman_sil_soru'), metin: t('idman_sil_metin'), evet: t('sil'), tehlike: true })
    && degistir((v) => { v.sablonlar = v.sablonlar.filter((s) => s.id !== taslak.id); })) {
    $('duzenleyici').close();
    bildir(t('idman_silindi'));
  }
});
$('duzen-iptal').addEventListener('click', duzenleyiciVazgec);
$('duzenleyici').addEventListener('cancel', (e) => {
  e.preventDefault();
  duzenleyiciVazgec();
});

/* Profil */

let grafikHepsi = false; // false: son 30 gün

function cizProfil() {
  const isim = veri.isim.trim();
  const durum = ilerleme(veri.kayitlar, bugun());
  const ay = ayOzeti(veri.kayitlar, bugun());
  $('foto-sec').innerHTML = veri.foto ? `<img src="${veri.foto}" alt="">`
    : isim ? esc([...isim][0].toLocaleUpperCase(dil)) : ikon('profil');
  $('foto-degis').textContent = t(veri.foto ? 'foto_sil' : 'foto_sec');
  $('profil-isim').textContent = isim;
  $('profil-isim').style.setProperty('--harf', enUzun(isim));
  const { ad: rutbe } = RUTBELER[durum.rutbe];
  $('profil-ozet').innerHTML = `
    <div class="buyuk"><dt>${t('puan')}</dt><dd>${sayi(durum.puan, 4)}</dd></div>
    <div><dt>${t('ay_sayi')}</dt><dd>${sayi(Object.keys(durum.gunluk).length, 2)}</dd></div>
    <div><dt>${t('rutbe')}</dt><dd>${rozet(rutbe)}${t(rutbe)}</dd></div>`;
  $('ay-sayi').innerHTML = sayi(ay.sayi, 2);
  $('ay-puan').innerHTML = sayi(ay.puan, 4);
  $('ay-en-cok').textContent = ay.enCok ?? '–';
  if ($('isim').value !== veri.isim) $('isim').value = veri.isim;
  if (document.activeElement !== $('boy')) {
    $('boy').value = veri.boy === null ? '' : sayiYaz(veri.boy);
    alanHatasi('boy', '');
  }
  $('dil').value = veri.ayarlar.dil;
  $('gorunum').value = veri.ayarlar.gorunum;
  for (const r of document.querySelectorAll('[name="tema"]')) r.checked = r.value === (veri.ayarlar.tema || TEMALAR[0]);
  $('kilo-sor').checked = veri.ayarlar.kiloSor;
  $('olcu-hatirlat').checked = veri.ayarlar.olcuHatirlat;
  cizKilo();
  cizOlculer();
}

function cizKilo() {
  const tumu = Object.entries(veri.kilolar).sort(([a], [b]) => a.localeCompare(b));
  if (!tumu.length) {
    $('kilo-icerik').innerHTML = `<p class="soluk">${t('kilo_yok')}</p>`;
    return;
  }
  const son = tumu.at(-1)[1];
  const vki = veri.boy && son / (veri.boy / 100) ** 2;
  const noktalar = grafikHepsi ? tumu : tumu.filter(([g]) => gunFarki(g, bugun()) < 30);
  $('kilo-icerik').innerHTML = `
    <dl class="rakamlar">
      <div class="buyuk"><dt>${t('guncel_kilo')}</dt><dd>${t('kg', { n: sayiYaz(son) })}</dd></div>
      ${vki ? `<div><dt>${t('vki')}</dt><dd>${sayiYaz(Math.round(vki * 10) / 10)}</dd></div>` : ''}
    </dl>
    <div class="secenek">${[['son_30', false], ['tumu', true]].map(([ad, hepsi]) =>
      `<button type="button" data-hepsi="${hepsi}" aria-pressed="${grafikHepsi === hepsi}">${t(ad)}</button>`).join('')}</div>
    ${noktalar.length > 1 ? cizgiGrafik(noktalar, (d) => t('grafik', d), grafikHepsi) : `<p class="soluk">${t('kilo_tek')}</p>`}`;
}

/** etiket: ilk, son, en az ve en çok değerden ekran okuyucu metni. */
function cizgiGrafik(noktalar, etiketYaz, yilli) {
  const kilolar = noktalar.map(([, kg]) => kg);
  const [az, cok] = [Math.min(...kilolar), Math.max(...kilolar)];
  const [ilkGun, sonGun] = [noktalar[0][0], noktalar.at(-1)[0]];
  const x = (gun) => 44 + (gunFarki(ilkGun, gun) / gunFarki(ilkGun, sonGun)) * 260;
  const y = (kg) => (az === cok ? 70 : 14 + ((cok - kg) / (cok - az)) * 112);
  const yerler = noktalar.map(([gun, kg]) => [x(gun).toFixed(1), y(kg).toFixed(1)]);
  const tarih = (gun) => esc(tarihYaz(anahtardan(gun), { day: 'numeric', month: 'short', year: yilli ? '2-digit' : undefined }));
  const etiket = etiketYaz({ ilk: sayiYaz(kilolar[0]), son: sayiYaz(kilolar.at(-1)), az: sayiYaz(az), cok: sayiYaz(cok) });
  return `<svg class="grafik" viewBox="0 0 320 156" role="img" aria-label="${etiket}">
    ${[...new Set([cok, az])].map((kg) => `<line x1="44" x2="312" y1="${y(kg)}" y2="${y(kg)}"/><text x="36" y="${y(kg) + 4}" text-anchor="end">${sayiYaz(kg)}</text>`).join('')}
    <polyline points="${yerler.map((n) => n.join()).join(' ')}"/>
    <circle cx="${yerler.at(-1)[0]}" cy="${yerler.at(-1)[1]}" r="6"/>
    <text x="44" y="150">${tarih(ilkGun)}</text><text x="312" y="150" text-anchor="end">${tarih(sonGun)}</text>
  </svg>`;
}

$('kilo-icerik').addEventListener('click', (e) => {
  const d = e.target.closest('button');
  if (!d) return;
  grafikHepsi = d.dataset.hepsi === 'true';
  cizKilo();
  $('kilo-icerik').querySelector('[aria-pressed="true"]').focus();
});

/** Elle açılınca "Bugün geç" yerine "Vazgeç" yazar ve "bir daha sorma" kutusu görünmez. */
function kiloAc(elle) {
  $('kilo-deger').value = veri.kilolar[bugun()] === undefined ? '' : sayiYaz(veri.kilolar[bugun()]);
  $('kilo-sorma').checked = false;
  $('kilo-sorma').parentElement.hidden = elle;
  $('kilo-gec').textContent = t(elle ? 'vazgec' : 'bugun_gec');
  alanHatasi('kilo-deger', '');
  $('kilo').showModal();
}

/** Günde bir kez; başka bir pencere açıksa araya girmez. */
function kiloSor() {
  if (!veri.kabul || !veri.ayarlar.kiloSor || veri.kiloSorulan === bugun() || document.querySelector('dialog[open]')) return;
  if (veri.kilolar[bugun()] === undefined) kiloAc(false);
}

$('kilo-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const kg = sayiOku($('kilo-deger').value, 20, 400);
  if (!kg) {
    alanHatasi('kilo-deger', t('kilo_hata'));
    $('kilo-deger').focus();
  } else if (degistir((v) => { v.kilolar[bugun()] = kg; })) {
    $('kilo').close();
    bildir(t('kilo_kaydedildi'));
  }
});
$('kilo-gec').addEventListener('click', () => $('kilo').close());
// Geri tuşu "Bugün geç" sayılır.
$('kilo').addEventListener('close', () => degistir((v) => {
  v.kiloSorulan = bugun();
  if ($('kilo-sorma').checked) v.ayarlar.kiloSor = false;
}));
$('kilo-ekle').addEventListener('click', () => kiloAc(true));
$('kilo-sor').addEventListener('change', (e) => degistir((v) => { v.ayarlar.kiloSor = e.target.checked; }));

/* Vücut ölçüleri */

let acikOlcu; // grafiği açık ölçü
let olcuGunu; // pencerede düzenlenen ölçümün günü; yeni ölçümde undefined
let olcuKartiKapandi = false; // kapatılan kart bir sonraki açılışa kadar görünmez

const farkYaz = (n) => (n > 0 ? `+${sayiYaz(n)}` : n < 0 ? `−${sayiYaz(-n)}` : '0');

function cizOlculer() {
  const ozet = olcuOzeti(veri.olculer);
  const gunler = Object.keys(veri.olculer).sort().reverse();
  if (!gunler.length) {
    $('olcu-icerik').innerHTML = `<p class="soluk">${t('olcu_yok')}</p>`;
    return;
  }
  $('olcu-icerik').innerHTML = `
    <ul class="olcu-liste">${ozet.map(({ ad, son, fark, noktalar }) => `<li>
      <button type="button" data-olcu="${ad}" aria-expanded="${acikOlcu === ad}">
        <span>${t(`o_${ad}`)}</span><b>${t('cm', { n: sayiYaz(son) })}</b>
        <em ${fark === undefined ? 'aria-hidden="true">' : `aria-label="${t('olcu_fark', { n: farkYaz(fark) })}">${farkYaz(fark)}`}</em>
      </button>${acikOlcu !== ad ? '' : noktalar.length > 1
        ? cizgiGrafik(noktalar, (d) => t('olcu_grafik', { ...d, ad: t(`o_${ad}`) }), true)
        : `<p class="soluk">${t('olcu_tek')}</p>`}</li>`).join('')}</ul>
    <h3>${t('olcu_kayitlari')}</h3>
    <div class="satirlar">${gunler.map((g) => `<button type="button" class="dugme" data-gun="${g}">
      ${esc(tarihYaz(anahtardan(g), { day: 'numeric', month: 'long', year: 'numeric' }))} · ${t('olcu_sayisi', { n: Object.keys(veri.olculer[g]).length })}</button>`).join('')}</div>`;
}

$('olcu-icerik').addEventListener('click', (e) => {
  const d = e.target.closest('button');
  if (!d) return;
  if (d.dataset.gun) return olcuAc(d.dataset.gun);
  acikOlcu = acikOlcu === d.dataset.olcu ? undefined : d.dataset.olcu;
  cizOlculer();
  $('olcu-icerik').querySelector(`[data-olcu="${d.dataset.olcu}"]`).focus();
});

/** gun verilirse o günün ölçümü düzenlenir; yoksa bugün için yeni (bugün varsa o açılır). */
function olcuAc(gun) {
  const g = gun ?? bugun();
  olcuGunu = veri.olculer[g] ? g : undefined;
  const olcu = veri.olculer[g] ?? {};
  $('olcu-baslik').textContent = t(olcuGunu ? 'olcu_duzenle' : 'olcu_ekle');
  $('olcu-tarih').value = g;
  $('olcu-tarih').max = bugun();
  $('olcu-alanlar').innerHTML = OLCULER.map((ad) => `<label class="alan" for="olcu-${ad}"><span>${t(`o_${ad}`)}</span>
    <input id="olcu-${ad}" data-olcu="${ad}" maxlength="5" inputmode="decimal" autocomplete="off" enterkeyhint="next" aria-describedby="olcu-hata"
      value="${olcu[ad] === undefined ? '' : sayiYaz(olcu[ad])}"></label>`).join('');
  $('olcu-sil').hidden = !olcuGunu;
  alanHatasi('olcu-tarih', '');
  $('olcu-hata').textContent = '';
  $('olcu').showModal();
}

$('olcu-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const gun = $('olcu-tarih').value;
  alanHatasi('olcu-tarih', /^\d{4}-\d\d-\d\d$/.test(gun) && gun <= bugun() ? '' : t('tarih_hata'));
  const olcu = {};
  let hatali;
  for (const alan of $('olcu-alanlar').querySelectorAll('input')) {
    const n = sayiOku(alan.value, ...OLCU_SINIRI);
    alan.setAttribute('aria-invalid', n === undefined);
    if (n === undefined) hatali ??= alan;
    else if (n !== null) olcu[alan.dataset.olcu] = n;
  }
  const [az, cok] = OLCU_SINIRI;
  $('olcu-hata').textContent = hatali ? t('olcu_hata', { az, cok }) : Object.keys(olcu).length ? '' : t('olcu_bos');
  const ilkHata = $('olcu-form').querySelector('[aria-invalid="true"]') ?? (Object.keys(olcu).length ? null : $('olcu-alanlar').querySelector('input'));
  if (ilkHata) return ilkHata.focus();
  // Başka bir güne taşınan ölçüm o günün kaydının üzerine yazılacaksa sorulur.
  if (gun !== olcuGunu && veri.olculer[gun] && !await sor({
    baslik: t('olcu_ustune'), metin: t('olcu_ustune_metin', { gun: tarihYaz(anahtardan(gun), { day: 'numeric', month: 'long', year: 'numeric' }) }),
    evet: t('degistir_evet'), tehlike: true,
  })) return;
  if (degistir((v) => {
    if (olcuGunu) delete v.olculer[olcuGunu];
    v.olculer[gun] = olcu;
  })) {
    $('olcu').close();
    bildir(t('olcu_kaydedildi'));
  }
});
$('olcu-alanlar').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const alanlar = [...$('olcu-alanlar').querySelectorAll('input')];
  const sonraki = alanlar[alanlar.indexOf(e.target) + 1];
  if (sonraki) sonraki.focus();
  else e.target.blur();
});
$('olcu-vazgec').addEventListener('click', () => $('olcu').close());
$('olcu-sil').addEventListener('click', async () => {
  if (await sor({ baslik: t('olcu_sil'), metin: t('olcu_sil_metin'), evet: t('sil'), tehlike: true })
    && degistir((v) => { delete v.olculer[olcuGunu]; })) {
    $('olcu').close();
    bildir(t('olcu_silindi'));
  }
});
$('olcu-ekle').addEventListener('click', () => olcuAc());
$('olcu-hatirlat').addEventListener('change', (e) => degistir((v) => { v.ayarlar.olcuHatirlat = e.target.checked; }));

function cizOlcuKarti() {
  const goster = veri.ayarlar.olcuHatirlat && !olcuKartiKapandi && olcuZamani(veri.olculer, bugun());
  $('olcu-kart').hidden = !goster;
  if (goster) $('olcu-kart-metin').textContent = t(Object.keys(veri.olculer).length ? 'olcu_kart' : 'olcu_kart_ilk');
}
$('olcu-kart-ekle').addEventListener('click', () => olcuAc());
$('olcu-kart-kapat').addEventListener('click', () => {
  olcuKartiKapandi = true;
  cizOlcuKarti();
  $('onceki-ay').focus();
});

$('foto-sec').addEventListener('click', () => $('foto-dosya').click());
$('foto-degis').addEventListener('click', () => {
  if (veri.foto) degistir((v) => { v.foto = ''; });
  else $('foto-dosya').click();
});
$('foto-dosya').addEventListener('change', async (e) => {
  const [dosya] = e.target.files;
  e.target.value = '';
  if (!dosya) return;
  try {
    const resim = await createImageBitmap(dosya);
    const kenar = Math.min(resim.width, resim.height);
    const tuval = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
    tuval.getContext('2d').drawImage(resim, (resim.width - kenar) / 2, (resim.height - kenar) / 2, kenar, kenar, 0, 0, 256, 256);
    degistir((v) => { v.foto = tuval.toDataURL('image/jpeg', .8); });
  } catch {
    sor({ baslik: t('foto_hata'), metin: t('foto_hata_metin') });
  }
});

$('isim').addEventListener('input', (e) => degistir((v) => { v.isim = e.target.value; }));
for (const alan of ['isim', 'boy']) $(alan).addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });
$('boy').addEventListener('change', (e) => {
  const boy = sayiOku(e.target.value, 100, 250);
  alanHatasi('boy', boy === undefined ? t('boy_hata') : '');
  if (boy !== undefined) degistir((v) => { v.boy = boy; });
});
$('dil').addEventListener('change', (e) => {
  if (!degistir((v) => { v.ayarlar.dil = e.target.value; })) return;
  dilUygula();
  ciz();
});
/* Tasarım seçici. TEMALAR ve temaUygula js/tema.js'te. */

function cizTasarimlar() {
  $('tasarimlar').innerHTML = TEMALAR.map((tema) => `<label class="onizleme" data-tema="${tema}" for="tema-${tema}">
    <input type="radio" name="tema" id="tema-${tema}" value="${tema}"><b aria-hidden="true">Aa 42</b><i></i><span>${t(`tema_${tema}`)}</span></label>`).join('');
}
$('tasarimlar').addEventListener('change', (e) => {
  if (degistir((v) => { v.ayarlar.tema = e.target.value; })) temaUygula(veri.ayarlar);
});

$('gorunum').addEventListener('change', (e) => {
  if (degistir((v) => { v.ayarlar.gorunum = e.target.value; })) temaUygula(veri.ayarlar);
});

$('hepsini-sil').addEventListener('click', async () => {
  if (await sor({ baslik: t('hepsini_sil_soru'), metin: t('hepsini_sil_metin'), evet: t('devam_sil'), tehlike: true })
    && await sor({ baslik: t('emin_misin'), metin: t('emin_metin'), evet: t('evet_sil'), tehlike: true })) {
    await hepsiniSil();
    location.reload();
  }
});

const yedekAdi = () => `sporcu-takip-yedek-${bugun()}.json`;
const yedekHatasi = () => sor({ baslik: t('yedek_hata_indir'), metin: t('yedek_hata_indir_metin') });

/** Android'de İndirilenler'e kaydeder, iPhone'da paylaşım menüsünü açar ("Dosyalara Kaydet"). */
$('yedek-indir').addEventListener('click', async () => {
  const dosya = new File([JSON.stringify(veri, null, 2)], yedekAdi(), { type: 'application/json' });
  if (Cihaz.android) {
    try {
      const sonuc = await Cihaz.indir(dosya.name, await dosya.text());
      if (sonuc) bildir(t(sonuc.indirilenler ? 'yedek_kaydedildi' : 'yedek_kaydedildi_yer', { ad: sonuc.ad }), 6000);
    } catch {
      yedekHatasi();
    }
    return;
  }
  if (Cihaz.yerli) {
    try {
      await Cihaz.paylas(dosya.name, JSON.stringify(veri, null, 2));
    } catch {
      yedekHatasi();
    }
    return;
  }
  // iPhone ana ekran uygulamasında indirme bağlantısı güvenilir değil; paylaş menüsündeki "Dosyalara Kaydet" çalışır.
  if (navigator.standalone && navigator.canShare?.({ files: [dosya] })) {
    try {
      await navigator.share({ files: [dosya] });
      return;
    } catch (hata) {
      if (hata.name === 'AbortError') return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(dosya);
  a.download = dosya.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  bildir(t('yedek_iniyor'));
});

// Yalnızca Android'de görünür: Drive, WhatsApp... için
$('yedek-paylas').addEventListener('click', async () => {
  try {
    await Cihaz.paylas(yedekAdi(), JSON.stringify(veri, null, 2));
  } catch {
    yedekHatasi();
  }
});

$('yedek-yukle').addEventListener('click', async () => {
  if (!Cihaz.android) {
    $('yedek-dosya').click();
    return;
  }
  let metin;
  try {
    metin = await Cihaz.ac(); // seçici İndirilenler klasöründe açılır
  } catch {
    sor({ baslik: t('yedek_hata'), metin: t('yedek_hata_metin') });
    return;
  }
  if (metin != null) yedekYukle(metin);
});
$('yedek-dosya').addEventListener('change', async (e) => {
  const [dosya] = e.target.files;
  if (!dosya) return;
  let metin;
  try {
    metin = await dosya.text();
  } catch {
    metin = '';
  } finally {
    e.target.value = ''; // aynı dosya tekrar seçilebilsin
  }
  yedekYukle(metin);
});

async function yedekYukle(dosyaMetni) {
  let yeni;
  try {
    yeni = dogrula(JSON.parse(dosyaMetni));
  } catch {
    sor({ baslik: t('yedek_hata'), metin: t('yedek_hata_metin') });
    return;
  }
  const metin = t('yedek_soru_metin', { s: yeni.sablonlar.length, k: Object.keys(yeni.kayitlar).length });
  if (await sor({ baslik: t('yedek_soru'), metin, evet: t('yukle') }) && degistir((v) => Object.assign(v, yeni, { tanitim: v.tanitim, kabul: v.kabul, ilkAcilis: v.ilkAcilis }))) {
    dilUygula();
    ciz();
    temaUygula(veri.ayarlar);
    bildir(t('yedek_yuklendi'));
  }
}

/* Yakında gelecekler: örnek liste, gerçek kişi veya veri yok */

const ORNEK_SIRALAMA = [['Mert', 'elmas', 3240], ['Elif', 'platin', 2180], ['Can', 'platin', 1765], ['Zeynep', 'altin', 920], ['Emre', 'gumus', 455]];
for (const liste of document.querySelectorAll('.siralama')) {
  liste.innerHTML = ORNEK_SIRALAMA.map(([ad, rutbe, puan], i) =>
    `<li><span>${i + 1}</span><span class="harf">${ad[0]}</span><b>${ad}</b>${rozet(rutbe)}<span>${puan}</span></li>`).join('');
}

/* Tanıtım ve ilk ayarlar */

const TANITIM_SAYFASI = 6;
const sayfalar = $('tanitim-sayfalar');
const tanitimSayfasi = () => Math.round(sayfalar.scrollLeft / sayfalar.clientWidth);

function cizTanitimAlti() {
  const s = tanitimSayfasi();
  $('tanitim-noktalar').innerHTML = Array.from({ length: TANITIM_SAYFASI }, (_, i) => `<i${i === s ? ' class="secili"' : ''}></i>`).join('');
  $('tanitim-noktalar').setAttribute('aria-label', t('sayfa', { n: s + 1, toplam: TANITIM_SAYFASI }));
  $('tanitim-ileri').textContent = t(s === TANITIM_SAYFASI - 1 ? 'basla' : 'ileri');
}

/** Tanıtım görselleri: uygulamanın kendi bileşenleri, örnek veriyle. Resim değil; her ekranda net, tasarıma ve moda uyar. */
function tanitimVitrinleri() {
  const en = dil === 'en';
  const [gogus, sirt, bacak] = [
    [en ? 'Chest' : 'Göğüs', RENKLER.turuncu, en ? ['Bench press', 'Incline dumbbell press', 'Push-up'] : ['Bench press', 'Eğimli dambıl press', 'Şınav']],
    [en ? 'Back' : 'Sırt', RENKLER.mavi, []], [en ? 'Legs' : 'Bacak', RENKLER.yesil, []],
  ].map(([ad, renk, hareketler]) => ({ id: '', ad, renk, hareketler: hareketler.map((h) => ({ ad: h, not: '' })) }));
  const hafta = `<div class="hafta">${Array.from({ length: 7 }, (_, i) =>
    `<span>${tarihYaz(new Date(2024, 0, 1 + i), { weekday: 'short' })}</span>`).join('')}</div>`;
  // gunler: [gün sayısı, idman, durum]; bugün sınıfı ayrı
  const gunler = (liste, bugunNo) => `<div class="gunler">${liste.map(([g, s, durum]) =>
    `<span class="gun${g === bugunNo ? ' bugun' : ''}${s ? ` ${durum}` : ''}"${s ? ` style="--renk:${s.renk}"` : ''}>${sayi(g, 2)}${
      s ? `<i></i><small>${esc(s.ad)}</small>` : ''}</span>`).join('')}</div>`;
  const tamam = 'tamamlandi';
  const dev = (metin, ikonAd) => `<p class="dev"><span>${esc(metin)}</span><i>${ikon(ikonAd)}</i></p>`;
  const kg = (ad, deger, gecen) => `<li><span>${esc(ad)}</span><label><input value="${deger === undefined ? '' : sayiYaz(deger)}"
    placeholder="${t('gecen', { n: sayiYaz(gecen) })}" tabindex="-1">kg</label></li>`;
  return [
    `<div class="liste">${sablonKarti(gogus)}</div>
      <p class="v-baslik">${t('onerilen')}</p>
      <div class="etiketler">${(en ? ['Dips', 'Pec deck', 'Cable fly'] : ['Dips', 'Pec deck', 'Kablo çapraz']).map((ad) =>
        `<span>${ikon('arti')}${esc(ad)}</span>`).join('')}</div>`,
    `${dev(t('bugun_idman', { ad: bacak.ad }), 'arti')}${hafta}
      ${gunler([[8, gogus, tamam], [9], [10, sirt, tamam], [11], [12, bacak, tamam], [13], [14], [15, gogus, tamam], [16], [17, sirt, tamam], [18], [19], [20], [21]], 18)}`,
    `${hafta}${gunler([[15, gogus, tamam], [16, sirt, 'gitmedi'], [17], [18, bacak, 'planlandi'], [19], [20, gogus, 'planlandi'], [21]], 17)}
      <h3 class="kayit-ad" style="--renk:${bacak.renk}">${esc(bacak.ad)}</h3>
      <div class="gittin"><p class="soluk">${t('gittin_mi')}</p><div class="ikili">${cevapDugmeleri()}</div></div>`,
    `<h3 class="kayit-ad" style="--renk:${gogus.renk}">${esc(gogus.ad)}</h3>
      <ul class="kayit-hareketler">${kg(gogus.hareketler[0].ad, 62.5, 60)}${kg(gogus.hareketler[1].ad, 24, 22.5)}${kg(gogus.hareketler[2].ad, undefined, 20)}</ul>`,
    `<dl class="rakamlar"><div class="buyuk"><dt>${t('puan')}</dt><dd>${sayi(1240, 4)}</dd></div>
      <div><dt>${t('rutbe')}</dt><dd>${rozet('altin')}${t('altin')}</dd></div></dl>
      <dl class="durum">${[['seri', t('seri_hafta', { n: sayi(6, 2) }), 0.5], ['bu_hafta', `${sayi(2)}/${sayi(3)}`, 2 / 3]]
        .map(([ad, deger, doluluk]) => `<div class="d-${ad}"${doluluk === undefined ? '' : ` style="--doluluk:${doluluk}"`}><dt>${t(ad)}</dt><dd>${deger}</dd></div>`).join('')}</dl>`,
    `<div class="tasarimlar"><div>${TEMALAR.map((tema) => `<span class="onizleme${tema === document.documentElement.dataset.tema ? ' secili' : ''}" data-tema="${tema}">
      <b>Aa 42</b><i></i><span>${t(`tema_${tema}`)}</span></span>`).join('')}</div></div>
      <dl class="rakamlar"><div><dt>${t('guncel_kilo')}</dt><dd>${t('kg', { n: sayiYaz(79.3) })}</dd></div>
      <div><dt>${t('o_bel')}</dt><dd>${sayiYaz(84)} cm</dd></div></dl>`,
  ];
}

/** Vitrin sabit genişlikte çizilir, sayfaya sığacak kadar küçültülür. */
function vitrinOlcekle() {
  for (const v of sayfalar.querySelectorAll('.vitrin')) {
    const kutu = v.parentElement;
    v.style.setProperty('--olcek', Math.min(1, (kutu.clientWidth * 0.86) / v.offsetWidth, (kutu.clientHeight * 0.9) / v.offsetHeight));
  }
}

/** Kapanınca çözülür. */
function tanitimAc() {
  const vitrinler = tanitimVitrinleri();
  sayfalar.innerHTML = vitrinler.map((vitrin, i) => `
    <section>
      <h2>${t(`tanitim_${i + 1}`)}</h2>
      <p>${t(`tanitim_${i + 1}_metin`)}</p>
      <div class="parca"><div class="vitrin" inert aria-hidden="true">${vitrin}</div></div>
    </section>`).join('');
  $('tanitim').showModal();
  $('tanitim').focus(); // yoksa odak "Atla" düğmesine gider
  sayfalar.scrollLeft = 0;
  vitrinOlcekle();
  cizTanitimAlti();
  return new Promise((coz) => {
    $('tanitim').addEventListener('close', () => {
      if (!veri.tanitim) degistir((v) => { v.tanitim = true; });
      coz();
    }, { once: true });
  });
}

sayfalar.addEventListener('scroll', cizTanitimAlti);
addEventListener('resize', () => { if ($('tanitim').open) vitrinOlcekle(); });
$('tanitim-atla').addEventListener('click', () => $('tanitim').close());
$('tanitim-ileri').addEventListener('click', () => {
  const s = tanitimSayfasi();
  if (s === TANITIM_SAYFASI - 1) $('tanitim').close();
  else {
    sayfalar.scrollTo({
      left: (s + 1) * sayfalar.clientWidth,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }
});
$('tanitim-tekrar').addEventListener('click', tanitimAc);

/** Hata varsa alanın altına yazar; metin boşsa hatayı temizler. */
function alanHatasi(alan, metin) {
  $(`${alan}-hata`).textContent = metin;
  $(alan).setAttribute('aria-invalid', !!metin);
}

/** Koşullar kabul edilince çözülür. */
function baslangicAc() {
  $('ilk-isim').value = veri.isim;
  $('ilk-boy').value = veri.boy ?? '';
  $('baslangic').showModal();
  return new Promise((coz) => {
    $('baslangic').addEventListener('close', function kapandi() {
      // Geri tuşu pencereyi kapatabilir; kabul edilmeden geçilmesin.
      if (!veri.kabul) return $('baslangic').showModal();
      $('baslangic').removeEventListener('close', kapandi);
      coz();
    });
  });
}

$('baslangic-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const isim = $('ilk-isim').value.trim();
  const boy = sayiOku($('ilk-boy').value, 100, 250);
  alanHatasi('ilk-isim', isim ? '' : t('isim_hata'));
  alanHatasi('ilk-boy', boy === undefined ? t('boy_hata') : '');
  alanHatasi('ilk-onay', $('ilk-onay').checked ? '' : t('onay_hata'));
  const hatali = $('baslangic-form').querySelector('[aria-invalid="true"]');
  if (hatali) hatali.focus();
  else if (degistir((v) => Object.assign(v, { isim, boy, kabul: true }))) $('baslangic').close();
});

/* Başlangıç */

dilUygula();
ekranAc('takvim');
ciz();
(async () => {
  if (bozuk) await sor({ baslik: t('bozuk'), metin: t('bozuk_metin') });
  document.body.classList.toggle('ilk', !veri.kabul);
  if (!veri.tanitim) await tanitimAc();
  if (!veri.kabul) await baslangicAc();
  document.body.classList.remove('ilk');
  kiloSor();
})();

// Uygulama arka planda beklerken gün değişmiş olabilir.
let cizilenGun = bugun();
document.addEventListener('visibilitychange', () => {
  if (document.hidden || cizilenGun === bugun()) return;
  cizilenGun = bugun();
  ayaGit(0);
  ciz();
  kiloSor();
});
// Aynı anda açık ikinci sekme eski veriyle üzerine yazmasın.
addEventListener('storage', () => {
  ({ veri } = oku());
  veri.ilkAcilis ||= ilkAcilisBul(veri.kayitlar, bugun());
  temaUygula(veri.ayarlar);
  ciz();
});

navigator.storage?.persist?.();
if (!Cihaz.yerli) navigator.serviceWorker?.register('sw.js'); // uygulamada dosyalar zaten pakette
else $('yedek-dosya').removeAttribute('accept');
$('yedek-paylas').hidden = !Cihaz.android; // Android dosya seçicisi .json uzantısını tanımayabilir; içerik zaten denetlenir
