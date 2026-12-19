// Telefon uygulaması (Capacitor) ile web sürümü arasındaki farklar. Düz betik; web'de hiçbir şey yapmaz.
// Eklentiler yerli köprüyle (Capacitor.nativePromise) çağrılır; derleme adımı ve paket gerekmez.
// Veri: localStorage çalışma kopyasıdır, asıl kayıt Preferences'tadır (işletim sistemi web hafızasını silebilir).
// Profil fotoğrafı ayrı dosyada (Filesystem) durur.
var Cihaz = (() => { // var: veri.js globalThis.Cihaz ile ulaşır
  const cap = window.Capacitor;
  const yerli = !!cap?.isNativePlatform?.();
  const android = yerli && cap.getPlatform() === 'android';
  const ANAHTAR = 'sporcu-takip';
  const BEKLIYOR = `${ANAHTAR}-bekliyor`; // Preferences'a yazılamadan kapanırsa localStorage daha yenidir
  const FOTO = 'profil-foto.jpg';
  const FOTO_ON = 'data:image/jpeg;base64,';
  const cagir = (eklenti, yontem, secenek = {}) => cap.nativePromise(eklenti, yontem, secenek);

  /** Açılışta: Preferences'taki kaydı localStorage'a getirir; yoksa eski localStorage verisini taşır. */
  async function hazirla() {
    if (!yerli) return;
    try {
      const { value } = await cagir('Preferences', 'get', { key: ANAHTAR });
      const yerel = localStorage.getItem(ANAHTAR);
      if (value == null || (localStorage.getItem(BEKLIYOR) && yerel !== null)) {
        if (yerel !== null) await sakla(yerel);
        return;
      }
      let ham = value;
      try {
        const veri = JSON.parse(value);
        if (veri?.foto === 'dosya') {
          veri.foto = await cagir('Filesystem', 'readFile', { path: FOTO, directory: 'DATA' })
            .then(({ data }) => FOTO_ON + data, () => '');
        }
        ham = JSON.stringify(veri);
      } catch { /* bozuksa olduğu gibi bırak; veri.js "bozuk" olarak saklar */ }
      localStorage.setItem(ANAHTAR, ham);
    } catch (hata) {
      console.error('Kayıt okunamadı', hata);
    }
  }

  let sira = Promise.resolve();
  let sonFoto;
  /** Her yazmada çağrılır. Yazmalar sırayla yapılır. */
  function sakla(ham) {
    if (!yerli) return Promise.resolve();
    localStorage.setItem(BEKLIYOR, '1');
    sira = sira.then(async () => {
      let deger = ham;
      try {
        const veri = JSON.parse(ham);
        if (veri.foto?.startsWith(FOTO_ON)) {
          if (veri.foto !== sonFoto) {
            await cagir('Filesystem', 'writeFile', { path: FOTO, directory: 'DATA', data: veri.foto.slice(FOTO_ON.length) });
            sonFoto = veri.foto;
          }
          veri.foto = 'dosya';
        } else if (sonFoto !== '') {
          await cagir('Filesystem', 'deleteFile', { path: FOTO, directory: 'DATA' }).catch(() => {});
          sonFoto = '';
        }
        deger = JSON.stringify(veri);
      } catch { /* JSON değilse olduğu gibi yaz */ }
      await cagir('Preferences', 'set', { key: ANAHTAR, value: deger });
      if (localStorage.getItem(ANAHTAR) === ham) localStorage.removeItem(BEKLIYOR);
    }).catch((hata) => console.error('Kayıt yazılamadı', hata));
    return sira;
  }

  /** "Tüm verileri sil" */
  async function sil() {
    if (!yerli) return;
    localStorage.removeItem(BEKLIYOR);
    await sira;
    await cagir('Preferences', 'remove', { key: ANAHTAR });
    await cagir('Filesystem', 'deleteFile', { path: FOTO, directory: 'DATA' }).catch(() => {});
    sonFoto = '';
  }

  /** Yedeği dosyaya yazar ve paylaşım menüsünü açar (Dosyalara kaydet, Drive, WhatsApp...). */
  async function paylas(ad, metin) {
    const { uri } = await cagir('Filesystem', 'writeFile', { path: ad, directory: 'CACHE', data: metin, encoding: 'utf8' });
    try {
      await cagir('Share', 'share', { title: ad, files: [uri] });
    } catch (hata) {
      if (!/cancel/i.test(hata?.message ?? '')) throw hata; // kullanıcı vazgeçti
    }
  }

  const iptalDegilse = (hata) => { if (hata?.code !== 'IPTAL') throw hata; return null; };

  /** Android: yedeği İndirilenler klasörüne yazar (eklenti: android/.../YedekPlugin.java).
   *  Döner: { ad: kaydedilen ad, indirilenler: Android 8-9'da false, yeri kullanıcı seçti }; vazgeçilirse null. */
  const indir = (ad, metin) => cagir('Yedek', 'kaydet', { ad, metin }).catch(iptalDegilse);

  /** Android: İndirilenler klasöründe açılan seçiciden dosya metni; vazgeçilirse null. */
  const ac = () => cagir('Yedek', 'ac').then(({ metin }) => metin, iptalDegilse);

  /** Üst durum çubuğu: Android'de renk, iki platformda yazı rengi. */
  function cubuk(renk) {
    if (!yerli || !/^#[0-9a-f]{6}$/i.test(renk)) return;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(renk.slice(i, i + 2), 16));
    const acik = 0.299 * r + 0.587 * g + 0.114 * b > 140;
    cagir('StatusBar', 'setStyle', { style: acik ? 'LIGHT' : 'DARK' }).catch(() => {});
    if (android) cagir('StatusBar', 'setBackgroundColor', { color: renk }).catch(() => {}); // Android 15+ yok sayar; orada sayfa zemini görünür
  }

  /** Android geri tuşu: önce açık pencere, sonra alt sayfa, ana sayfada uygulamadan çık. */
  function geri() {
    const pencere = [...document.querySelectorAll('dialog[open]')].pop();
    if (pencere) {
      if (pencere.dispatchEvent(new Event('cancel', { cancelable: true }))) pencere.close();
      return;
    }
    if (!document.querySelector('nav [data-ekran]')) {
      if (history.length > 1) history.back();
      else location.href = 'index.html';
      return;
    }
    const takvim = document.querySelector('nav [data-ekran="takvim"]');
    if (takvim && !takvim.hasAttribute('aria-current')) takvim.click();
    else cagir('App', 'exitApp').catch(() => {});
  }

  if (yerli) {
    if (android) cagir('StatusBar', 'setOverlaysWebView', { overlay: false }).catch(() => {});
    cap.addListener('App', 'backButton', geri);
  }
  return { yerli, android, hazirla, sakla, sil, paylas, indir, ac, cubuk, geri };
})();
