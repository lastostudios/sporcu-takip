// Tasarım seçimi. Sayfa çizilmeden önce, düz betik olarak çalışır; açılışta bir an yanlış tasarım görünmesin.
// TEMALAR ve temaUygula app.js'ten de kullanılır. Seçici geçici: kaldırma adımları README'de, "Designs" altında.
const TEMALAR = ['spor-salonu', 'klasik', 'defter', 'premium', 'skorbord']; // ilki varsayılan

function temaUygula({ tema } = {}) {
  const kok = document.documentElement;
  kok.dataset.tema = TEMALAR.includes(tema) ? tema : TEMALAR[0];
  // Telefonun üst çubuğu temanın rengini alır.
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(kok).getPropertyValue('--cubuk').trim());
}

try {
  temaUygula(JSON.parse(localStorage.getItem('sporcu-takip'))?.ayarlar);
} catch {
  temaUygula();
}
