// Yasal siteyi (sporcu-takip-site reposu) uygulamadaki gizlilik ve koşullar sayfalarından üretir.
// İçerik birebir aynı kalsın diye <main> olduğu gibi kopyalanır. Kullanım: node araclar/site.mjs ../sporcu-takip-site
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
const hedef = process.argv[2];
if (!hedef) throw new Error('Hedef klasörü ver: node araclar/site.mjs ../sporcu-takip-site');
const KOK = new URL('../docs/', import.meta.url);
const EPOSTA = 'lastogroup@gmail.com';

const sayfa = (baslik, govde) => `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${baslik}</title>
  <meta name="theme-color" content="#f4f1ea">
  <link rel="icon" href="icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="site.css">
</head>
<body>
  <header><a href="./">Sporcu Takip</a></header>
${govde}
</body>
</html>
`;
export const main = (html) => {
  const m = html.match(/ {2}<main class="metin">[\s\S]*?<\/main>/);
  if (!m) throw new Error('<main class="metin"> bulunamadı');
  return m[0];
};

await mkdir(`${hedef}/fonts`, { recursive: true });
for (const [ad, baslik] of [['privacy', 'Gizlilik Politikası / Privacy Policy – Sporcu Takip'], ['terms', 'Kullanım Koşulları / Terms of Use – Sporcu Takip']]) {
  await writeFile(`${hedef}/${ad}.html`, sayfa(baslik, main(await readFile(new URL(`${ad}.html`, KOK), 'utf8'))));
}
await writeFile(`${hedef}/index.html`, sayfa('Sporcu Takip – Destek / Support', `  <main class="metin">
    <p><a href="#tr">Türkçe</a> · <a href="#en" lang="en">English</a></p>
    <article id="tr">
      <h1>Sporcu Takip</h1>
      <p>İnternetsiz çalışan basit bir idman takip uygulaması. Takvimde hangi gün ne çalıştığını işaretler, ileriyi planlar, ağırlıklarını ve vücut ölçülerini yazarsın. Hesap, reklam ve takip yoktur; verilerin yalnızca telefonunda durur.</p>
      <h2>Destek</h2>
      <p>Soru, öneri ve şikâyetlerin için: <a href="mailto:${EPOSTA}">${EPOSTA}</a></p>
      <h2>Yasal</h2>
      <p><a href="privacy.html#tr">Gizlilik Politikası</a> · <a href="terms.html#tr">Kullanım Koşulları</a></p>
    </article>
    <article id="en" lang="en">
      <h1>Sporcu Takip</h1>
      <p>A simple workout tracker that works offline. Mark what you trained on a calendar, plan ahead, and note your weights and body measurements. No account, no ads, no tracking: your data stays on your phone.</p>
      <h2>Support</h2>
      <p>For questions, suggestions and complaints: <a href="mailto:${EPOSTA}">${EPOSTA}</a></p>
      <h2>Legal</h2>
      <p><a href="privacy.html#en">Privacy Policy</a> · <a href="terms.html#en">Terms of Use</a></p>
    </article>
  </main>`));
for (const f of ['anton.woff2', 'anton-ext.woff2', 'archivo.woff2', 'archivo-ext.woff2', 'OFL-Anton.txt', 'OFL-Archivo.txt']) await copyFile(new URL(`fonts/${f}`, KOK), `${hedef}/fonts/${f}`);
await copyFile(new URL('icons/icon.svg', KOK), `${hedef}/icon.svg`);
await copyFile(new URL('../araclar/site.css', import.meta.url), `${hedef}/site.css`);
await writeFile(`${hedef}/.nojekyll`, '');
console.log('site yazıldı:', hedef);
