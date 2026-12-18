// Tasarım ve gündüz/gece seçimi. Sayfa çizilmeden önce, düz betik olarak çalışır; açılışta bir an yanlış renk görünmesin.
// TEMALAR ve temaUygula app.js'ten de kullanılır. Tasarım seçici geçici: kaldırma adımları README'de, "Designs" altında.
const TEMALAR = ['spor-salonu', 'klasik', 'defter', 'premium', 'skorbord']; // ilki varsayılan
const sistemGece = matchMedia('(prefers-color-scheme: dark)');
let sonAyarlar; // telefonun modu değişince yeniden uygulamak için

/** gorunum: 'gunduz', 'gece' ya da boş (telefonun ayarı). */
function temaUygula(ayarlar = {}) {
  sonAyarlar = ayarlar;
  const kok = document.documentElement;
  kok.dataset.tema = TEMALAR.includes(ayarlar.tema) ? ayarlar.tema : TEMALAR[0];
  kok.dataset.mod = ['gunduz', 'gece'].includes(ayarlar.gorunum) ? ayarlar.gorunum : sistemGece.matches ? 'gece' : 'gunduz';
  // Telefonun üst çubuğu temanın rengini alır.
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(kok).getPropertyValue('--cubuk').trim());
}

sistemGece.addEventListener('change', () => temaUygula(sonAyarlar));
try {
  temaUygula(JSON.parse(localStorage.getItem('sporcu-takip'))?.ayarlar);
} catch {
  temaUygula();
}
