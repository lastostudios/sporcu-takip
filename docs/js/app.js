import { ayBilgisi, dogrula, gunAnahtari, gunFarki, gunMetni, kayitOlustur, oku, sonKayit, yaz } from './veri.js';

// Üstlerindeki koyu yazı hepsinde okunur (en az 4.5:1).
const RENKLER = {
  Turuncu: '#f97316', Mavi: '#60a5fa', Yeşil: '#4ade80', Pembe: '#f472b6',
  Sarı: '#facc15', Mor: '#c084fc', Turkuaz: '#2dd4bf', Kırmızı: '#f87171',
};

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ikon = (ad) => `<svg aria-hidden="true"><use href="#i-${ad}"/></svg>`;
const bugun = () => gunAnahtari(new Date());
const tarihYaz = (t, secenek) => t.toLocaleDateString('tr-TR', secenek);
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
    sor({ baslik: 'Kaydedilemedi', metin: 'Telefonun depolama alanı dolu veya kapalı olabilir.' });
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
  $('soru-evet').textContent = evet ?? 'Tamam';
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
    <span><b>${esc(s.ad)}</b><small>${esc(s.hareketler.map((h) => h.ad).join(', ')) || 'Hareket eklenmedi'}</small></span>
  </button>`;

/* Ekranlar */

function ciz() {
  cizOzet();
  cizTakvim();
  $('sablonlar').innerHTML = veri.sablonlar.map((s) => sablonKarti(s)).join('')
    || '<p class="bos">Henüz idman şablonun yok. Bacak, Göğüs, Sırt gibi idmanlarını buradan oluştur.</p>';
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
  ozet.innerHTML = `${isim ? `<span>Merhaba, ${esc(isim)}</span>` : ''}<strong>${
    son ? `Son idman: ${gunMetni(gunFarki(son.gun, bugun()))} – ${esc(son.ad)}` : 'Henüz idman eklemedin'}</strong>`;
}

function cizTakvim() {
  const yil = gorunenAy.getFullYear();
  const ay = gorunenAy.getMonth();
  const { bosluk, gunSayisi } = ayBilgisi(yil, ay);
  const simdi = bugun();
  $('ay-adi').textContent = tarihYaz(gorunenAy, { month: 'long', year: 'numeric' });
  let html = '';
  for (let g = 1; g <= gunSayisi; g++) {
    const t = new Date(yil, ay, g);
    const gun = gunAnahtari(t);
    const k = veri.kayitlar[gun];
    html += `<button type="button" class="gun${gun === simdi ? ' bugun' : ''}" data-gun="${gun}"
      aria-label="${esc(tarihYaz(t, GUN_BICIMI) + (k ? `, ${k.ad}` : ''))}"
      ${gun === simdi ? 'aria-current="date"' : ''} ${gun > simdi ? 'disabled' : ''}
      style="${g === 1 ? `grid-column:${bosluk + 1};` : ''}${k ? `--renk:${k.renk}` : ''}"
      ><span>${g}</span>${k ? `<i></i><small>${esc(k.ad)}</small>` : ''}</button>`;
  }
  $('gunler').innerHTML = html;
}

/** fark 0 ise bugünün ayına döner. */
function ayaGit(fark) {
  const t = fark ? gorunenAy : new Date();
  gorunenAy = new Date(t.getFullYear(), t.getMonth() + fark, 1);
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
        : '<p class="soluk">Bu idmanda hareket yok.</p>'}
      <div class="ikili">
        <button type="button" class="dugme tehlike" data-is="sil">${ikon('sil')}Sil</button>
        <button type="button" class="dugme ana" data-is="degistir">Değiştir</button>
      </div>`;
  } else if (veri.sablonlar.length) {
    ic.innerHTML = `
      <p class="soluk">Hangi idmanı yaptın?</p>
      <div class="liste">${veri.sablonlar.map((s) =>
        sablonKarti(s, k ? `aria-pressed="${s.id === k.sablonId}"` : '')).join('')}</div>
      ${k ? '<button type="button" class="dugme" data-is="vazgec">Vazgeç</button>' : ''}`;
  } else {
    ic.innerHTML = `
      <p class="soluk">Önce bir idman şablonu oluşturman gerekiyor.</p>
      <button type="button" class="dugme ana" data-is="olustur">${ikon('arti')}Yeni idman</button>`;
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
    if (degistir((v) => { v.kayitlar[seciliGun] = kayitOlustur(sablon); })) {
      panel.close();
      bildir(`${sablon.ad} kaydedildi`);
    }
  } else if (d.dataset.is === 'sil') {
    if (await sor({ baslik: 'Kayıt silinsin mi?', metin: 'Bu günün idman kaydı silinecek.', evet: 'Sil' })
      && degistir((v) => { delete v.kayitlar[seciliGun]; })) {
      panel.close();
      bildir('Kayıt silindi');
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

$('renkler').innerHTML = Object.entries(RENKLER).map(([ad, kod]) =>
  `<input type="radio" name="renk" value="${kod}" aria-label="${ad}" style="--renk:${kod}">`).join('');

function duzenleyiciAc(sablon) {
  const renkler = Object.values(RENKLER);
  taslak = sablon
    ? structuredClone(sablon)
    : { ad: '', renk: renkler[veri.sablonlar.length % renkler.length], hareketler: [] };
  taslakIlk = JSON.stringify(taslak);
  $('duzen-baslik').textContent = sablon ? 'İdmanı düzenle' : 'Yeni idman';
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
      <input data-alan="ad" maxlength="60" value="${esc(h.ad)}" placeholder="Hareket / makine adı" aria-label="${i + 1}. hareketin adı" autocomplete="off">
      <input data-alan="not" maxlength="80" value="${esc(h.not)}" placeholder="Not (isteğe bağlı): 4x12, 40 kg" aria-label="${i + 1}. hareketin notu" autocomplete="off">
      <div>
        <span>${i + 1}</span>
        <button type="button" class="ikon-dugme" data-is="yukari" aria-label="${i + 1}. hareketi yukarı taşı" ${i === 0 ? 'disabled' : ''}>${ikon('yukari')}</button>
        <button type="button" class="ikon-dugme" data-is="asagi" aria-label="${i + 1}. hareketi aşağı taşı" ${i === son ? 'disabled' : ''}>${ikon('asagi')}</button>
        <button type="button" class="ikon-dugme" data-is="sil" aria-label="${i + 1}. hareketi sil">${ikon('sil')}</button>
      </div>
    </li>`).join('');
}

async function duzenleyiciVazgec() {
  if (JSON.stringify(taslak) === taslakIlk
    || await sor({ baslik: 'Kaydetmeden çıkılsın mı?', metin: 'Yaptığın değişiklikler kaybolacak.', evet: 'Çık' })) {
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
    adHatasi('İdmana bir ad ver.');
    $('sablon-ad').focus();
    return;
  }
  const hareketler = taslak.hareketler.map((h) => ({ ad: h.ad.trim(), not: h.not.trim() }));
  const eksik = hareketler.findIndex((h) => !h.ad && h.not);
  if (eksik >= 0) {
    $('hareket-hata').textContent = `${eksik + 1}. hareketin adını yaz.`;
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
    bildir(`${ad} kaydedildi`);
  }
});
$('sablon-sil').addEventListener('click', async () => {
  if (await sor({ baslik: 'İdman silinsin mi?', metin: 'Şablon silinecek. Takvimdeki geçmiş kayıtların durur.', evet: 'Sil' })
    && degistir((v) => { v.sablonlar = v.sablonlar.filter((s) => s.id !== taslak.id); })) {
    $('duzenleyici').close();
    bildir('İdman silindi');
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
  bildir('Yedek indiriliyor');
});

$('yedek-yukle').addEventListener('click', () => $('yedek-dosya').click());
$('yedek-dosya').addEventListener('change', async (e) => {
  const [dosya] = e.target.files;
  if (!dosya) return;
  let yeni;
  try {
    yeni = dogrula(JSON.parse(await dosya.text()));
  } catch {
    sor({ baslik: 'Yedek okunamadı', metin: 'Bu dosya geçerli bir Sporcu Takip yedeği değil. Verilerin değişmedi.' });
    return;
  } finally {
    e.target.value = ''; // aynı dosya tekrar seçilebilsin
  }
  const metin = `Yedekte ${yeni.sablonlar.length} idman şablonu ve ${Object.keys(yeni.kayitlar).length} takvim kaydı var. Telefondaki mevcut verilerin yerine geçecek.`;
  if (await sor({ baslik: 'Yedek yüklensin mi?', metin, evet: 'Yükle' }) && degistir((v) => Object.assign(v, yeni))) {
    bildir('Yedek yüklendi');
  }
});

/* Başlangıç */

ekranAc('takvim');
ciz();
if (bozuk) sor({ baslik: 'Veriler okunamadı', metin: 'Kayıtlı veriler bozulmuş. Profil ekranından son yedeğini yükleyebilirsin.' });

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
