import { dil, dilSec, gunMetni, t, tarihYaz } from './dil.js';
import { ayBilgisi, dogrula, gunAnahtari, gunFarki, kayitOlustur, oku, sayiOku, sonKayit, yaz } from './veri.js';

// Üstlerindeki koyu yazı hepsinde okunur (en az 4.5:1).
const RENKLER = {
  turuncu: '#f97316', mavi: '#60a5fa', yesil: '#4ade80', pembe: '#f472b6',
  sari: '#facc15', mor: '#c084fc', turkuaz: '#2dd4bf', kirmizi: '#f87171',
};

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ikon = (ad) => `<svg aria-hidden="true"><use href="#i-${ad}"/></svg>`;
const bugun = () => gunAnahtari(new Date());
const GUN_BICIMI = { day: 'numeric', month: 'long', weekday: 'long' };

let { veri, bozuk } = oku();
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

/** evet verilmezse yalnızca "Tamam" düğmeli uyarı olur. */
function sor({ baslik, metin, evet }) {
  const d = $('soru');
  $('soru-baslik').textContent = baslik;
  $('soru-metin').textContent = metin;
  $('soru-hayir').hidden = !evet;
  $('soru-evet').textContent = evet ?? t('tamam');
  d.returnValue = '';
  d.showModal();
  return new Promise((coz) => {
    d.addEventListener('close', () => coz(d.returnValue === 'evet'), { once: true });
  });
}

let bildirimZamani;
function bildir(metin) {
  $('bildirim').textContent = metin;
  clearTimeout(bildirimZamani);
  bildirimZamani = setTimeout(() => { $('bildirim').textContent = ''; }, 2500);
}

const sablonKarti = (s, ek = '') => `
  <button type="button" class="sablon" data-id="${esc(s.id)}" style="--renk:${s.renk}" ${ek}>
    <i>${ikon('idman')}</i>
    <span><b>${esc(s.ad)}</b><small>${esc(s.hareketler.map((h) => h.ad).join(', ')) || t('hareket_eklenmedi')}</small></span>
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
  const baglanti = (sayfa, metin) => `<a href="${sayfa}.html#${dil}" target="_blank" rel="noopener">${t(metin)}</a>`;
  $('ilk-onay-metin').innerHTML = t('onay', {
    kosullar: baglanti('terms', 'onay_kosullar'), gizlilik: baglanti('privacy', 'onay_gizlilik'),
  });
}

/* Ekranlar */

function ciz() {
  cizOzet();
  cizTakvim();
  $('sablonlar').innerHTML = veri.sablonlar.map((s) => sablonKarti(s)).join('')
    || `<p class="bos">${t('sablon_yok')}</p>`;
  if ($('isim').value !== veri.isim) $('isim').value = veri.isim;
  const gunler = Object.keys(veri.kayitlar);
  $('toplam').textContent = gunler.length;
  $('bu-ay').textContent = gunler.filter((g) => g.startsWith(bugun().slice(0, 7))).length;
}

function cizOzet() {
  const son = sonKayit(veri.kayitlar, bugun());
  const isim = veri.isim.trim();
  const ozet = $('ozet');
  ozet.classList.toggle('dolu', !!son);
  ozet.style.setProperty('--renk', son ? son.renk : 'var(--kart)');
  ozet.innerHTML = `${isim ? `<span>${esc(t('merhaba', { isim }))}</span>` : ''}<strong>${
    son ? esc(t('son_idman', { zaman: gunMetni(gunFarki(son.gun, bugun())), ad: son.ad })) : t('idman_yok')}</strong>`;
}

function cizTakvim() {
  const yil = gorunenAy.getFullYear();
  const ay = gorunenAy.getMonth();
  const { bosluk, gunSayisi } = ayBilgisi(yil, ay);
  const simdi = bugun();
  $('ay-adi').textContent = tarihYaz(gorunenAy, { month: 'long', year: 'numeric' });
  let html = '';
  for (let g = 1; g <= gunSayisi; g++) {
    const tarih = new Date(yil, ay, g);
    const gun = gunAnahtari(tarih);
    const k = veri.kayitlar[gun];
    html += `<button type="button" class="gun${gun === simdi ? ' bugun' : ''}" data-gun="${gun}"
      aria-label="${esc(tarihYaz(tarih, GUN_BICIMI) + (k ? `, ${k.ad}` : ''))}"
      ${gun === simdi ? 'aria-current="date"' : ''} ${gun > simdi ? 'disabled' : ''}
      style="${g === 1 ? `grid-column:${bosluk + 1};` : ''}${k ? `--renk:${k.renk}` : ''}"
      ><span>${g}</span>${k ? `<i></i><small>${esc(k.ad)}</small>` : ''}</button>`;
  }
  $('gunler').innerHTML = html;
}

/** fark 0 ise bugünün ayına döner. */
function ayaGit(fark) {
  const ay = fark ? gorunenAy : new Date();
  gorunenAy = new Date(ay.getFullYear(), ay.getMonth() + fark, 1);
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
  if (k && !degistiriliyor) {
    ic.innerHTML = `
      <h3 class="kayit-ad" style="--renk:${k.renk}">${esc(k.ad)}</h3>
      ${k.hareketler.length
        ? `<ul class="kayit-hareketler">${k.hareketler.map((h) =>
          `<li>${esc(h.ad)}${h.not ? `<small>${esc(h.not)}</small>` : ''}</li>`).join('')}</ul>`
        : `<p class="soluk">${t('hareket_yok')}</p>`}
      <div class="ikili">
        <button type="button" class="dugme tehlike" data-is="sil">${ikon('sil')}${t('sil')}</button>
        <button type="button" class="dugme ana" data-is="degistir">${t('degistir')}</button>
      </div>`;
  } else if (veri.sablonlar.length) {
    ic.innerHTML = `
      <p class="soluk">${t('hangi_yaptin')}</p>
      <div class="liste">${veri.sablonlar.map((s) =>
        sablonKarti(s, k ? `aria-pressed="${s.id === k.sablonId}"` : '')).join('')}</div>
      ${k ? `<button type="button" class="dugme" data-is="vazgec">${t('vazgec')}</button>` : ''}`;
  } else {
    ic.innerHTML = `
      <p class="soluk">${t('once_sablon')}</p>
      <button type="button" class="dugme ana" data-is="olustur">${ikon('arti')}${t('yeni_idman')}</button>`;
  }
}

$('gunler').addEventListener('click', (e) => {
  const d = e.target.closest('button');
  if (!d) return;
  seciliGun = d.dataset.gun;
  const [y, a, g] = seciliGun.split('-').map(Number);
  $('gun-baslik').textContent = tarihYaz(new Date(y, a - 1, g), GUN_BICIMI);
  cizGun(false);
  $('gun-paneli').showModal();
});

$('gun-icerik').addEventListener('click', async (e) => {
  const d = e.target.closest('button');
  if (!d) return;
  const panel = $('gun-paneli');
  if (d.dataset.id) {
    const sablon = veri.sablonlar.find((s) => s.id === d.dataset.id);
    if (degistir((v) => { v.kayitlar[seciliGun] = kayitOlustur(sablon, seciliGun, bugun(), v.kayitlar[seciliGun]); })) {
      panel.close();
      bildir(t('kaydedildi', { ad: sablon.ad }));
    }
  } else if (d.dataset.is === 'sil') {
    if (await sor({ baslik: t('kayit_sil'), metin: t('kayit_sil_metin'), evet: t('sil') })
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
  $('hareket-hata').textContent = '';
  const son = taslak.hareketler.length - 1;
  $('hareketler').innerHTML = taslak.hareketler.map((h, i) => `
    <li data-sira="${i}">
      <input data-alan="ad" maxlength="60" value="${esc(h.ad)}" placeholder="${t('hareket_adi')}" aria-label="${t('hareket_ad_etiket', { n: i + 1 })}" autocomplete="off">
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
    || await sor({ baslik: t('cikis'), metin: t('cikis_metin'), evet: t('cik') })) {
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
});
$('renkler').addEventListener('change', (e) => { taslak.renk = e.target.value; });
$('hareketler').addEventListener('input', (e) => {
  taslak.hareketler[e.target.closest('li').dataset.sira][e.target.dataset.alan] = e.target.value;
  $('hareket-hata').textContent = '';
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
  if (await sor({ baslik: t('idman_sil_soru'), metin: t('idman_sil_metin'), evet: t('sil') })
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

$('isim').addEventListener('input', (e) => degistir((v) => { v.isim = e.target.value; }));
$('isim').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });

$('yedek-indir').addEventListener('click', async () => {
  const dosya = new File([JSON.stringify(veri, null, 2)], `sporcu-takip-yedek-${bugun()}.json`, { type: 'application/json' });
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

$('yedek-yukle').addEventListener('click', () => $('yedek-dosya').click());
$('yedek-dosya').addEventListener('change', async (e) => {
  const [dosya] = e.target.files;
  if (!dosya) return;
  let yeni;
  try {
    yeni = dogrula(JSON.parse(await dosya.text()));
  } catch {
    sor({ baslik: t('yedek_hata'), metin: t('yedek_hata_metin') });
    return;
  } finally {
    e.target.value = ''; // aynı dosya tekrar seçilebilsin
  }
  const metin = t('yedek_soru_metin', { s: yeni.sablonlar.length, k: Object.keys(yeni.kayitlar).length });
  if (await sor({ baslik: t('yedek_soru'), metin, evet: t('yukle') }) && degistir((v) => Object.assign(v, yeni, { tanitim: v.tanitim, kabul: v.kabul }))) {
    bildir(t('yedek_yuklendi'));
  }
});

/* Tanıtım ve ilk ayarlar */

const TANITIM_SAYFASI = 4;
const sayfalar = $('tanitim-sayfalar');
const tanitimSayfasi = () => Math.round(sayfalar.scrollLeft / sayfalar.clientWidth);

function cizTanitimAlti() {
  const s = tanitimSayfasi();
  $('tanitim-noktalar').innerHTML = Array.from({ length: TANITIM_SAYFASI }, (_, i) => `<i${i === s ? ' class="secili"' : ''}></i>`).join('');
  $('tanitim-noktalar').setAttribute('aria-label', t('sayfa', { n: s + 1, toplam: TANITIM_SAYFASI }));
  $('tanitim-ileri').textContent = t(s === TANITIM_SAYFASI - 1 ? 'basla' : 'ileri');
}

/** Kapanınca çözülür. */
function tanitimAc() {
  sayfalar.innerHTML = Array.from({ length: TANITIM_SAYFASI }, (_, i) => `
    <section>
      <div class="telefon"><img src="img/tanitim-${dil}-${i + 1}.webp" width="585" height="1050" alt=""></div>
      <h2>${t(`tanitim_${i + 1}`)}</h2>
      <p>${t(`tanitim_${i + 1}_metin`)}</p>
    </section>`).join('');
  $('tanitim').showModal();
  sayfalar.scrollLeft = 0;
  cizTanitimAlti();
  return new Promise((coz) => {
    $('tanitim').addEventListener('close', () => {
      if (!veri.tanitim) degistir((v) => { v.tanitim = true; });
      coz();
    }, { once: true });
  });
}

sayfalar.addEventListener('scroll', cizTanitimAlti);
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
  if (!veri.tanitim) await tanitimAc();
  if (!veri.kabul) await baslangicAc();
})();

// Uygulama arka planda beklerken gün değişmiş olabilir.
let cizilenGun = bugun();
document.addEventListener('visibilitychange', () => {
  if (document.hidden || cizilenGun === bugun()) return;
  cizilenGun = bugun();
  ayaGit(0);
  ciz();
});
// Aynı anda açık ikinci sekme eski veriyle üzerine yazmasın.
addEventListener('storage', () => {
  ({ veri } = oku());
  ciz();
});

navigator.storage?.persist?.();
navigator.serviceWorker?.register('sw.js');
