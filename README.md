# Sporcu Takip

A simple workout tracker that works offline. Mark what you trained on a calendar, plan ahead, note your weights and build a weekly streak. No account, no server, no ads: your data stays on your phone.

**Live demo:** https://lastostudios.github.io/sporcu-takip/

<p>
  <img src="docs/img/tanitim-en-1.webp" width="200" alt="A workout with its exercises and last weights">
  <img src="docs/img/tanitim-en-2.webp" width="200" alt="Calendar with completed and planned days">
  <img src="docs/img/tanitim-en-3.webp" width="200" alt="A planned workout with I went and I didn't go buttons">
  <img src="docs/img/tanitim-en-4.webp" width="200" alt="Today's workout, rank, points and streak">
</p>

## Features

- Create your own workouts and exercises, with suggestions from a built-in library of 166 gym exercises
- Calendar with completed, planned and skipped days
- Weight per exercise, with the previous weight shown as a hint
- Points, six ranks and a weekly streak (at least 3 workouts a week)
- A suggestion for today's workout
- Body weight chart, body mass index and a monthly summary
- Body measurements with change and chart, and an optional monthly reminder
- Backup to a file and restore
- Five designs to choose from
- Turkish and English
- Works without an internet connection

## Add it to your phone

Open the live demo on your phone, then:

- **Android (Chrome):** menu (⋮) > *Add to Home screen* > *Install*
- **iPhone (Safari):** Share button > *Add to Home Screen*

## Run it locally

Plain HTML, CSS and JavaScript; there is no build step and there are no dependencies. You need Python for the local server and Node.js 22 or later for the tests.

```
git clone https://github.com/lastostudios/sporcu-takip.git
cd sporcu-takip
python -m http.server 8000 -d docs
node --test
```

Then open http://localhost:8000.

## Project structure

- `docs/`: the whole app, published by GitHub Pages
- `docs/js/veri.js`: data model, points and storage
- `docs/hareketler.json`: exercise library; within each muscle group the most common exercises come first
- `docs/js/hareket.js`: exercise search
- `docs/js/dil.js`: all texts, in Turkish and English
- `docs/js/app.js`: user interface
- `docs/css/style.css`: shared layout; `docs/css/tema-*.css`: one file per design (colors, fonts, lines, corners)
- `docs/js/tema.js`: applies the chosen design before the page is drawn
- `docs/sw.js`: offline cache
- `test/`: unit tests

When you change a file in `docs/`, increase `SURUM` in `docs/sw.js`; otherwise phones keep the old version.

## Designs

There are five designs to choose from in Profile > Settings > Design. The chooser is temporary.

To remove a design: delete `docs/css/tema-<name>.css` and its fonts, its `<link>` line in `index.html`, `privacy.html` and `terms.html`, its name in `TEMALAR` (`docs/js/tema.js`) and in `docs/sw.js`, and its `tema_<name>` texts in `docs/js/dil.js`.
To remove the chooser: also delete the `tasarimlar` fieldset in `index.html`, the "Geçici tasarım seçici" block in `app.js` and `style.css`, and the `cizTasarimlar()` call.

## Privacy

Everything you enter is stored only in your browser (localStorage). See the [privacy policy](https://lastostudios.github.io/sporcu-takip/privacy.html#en) and the [terms of use](https://lastostudios.github.io/sporcu-takip/terms.html#en).

## License

[MIT](LICENSE). Fonts: Anton and Archivo (SIL OFL, see `docs/fonts/`). Icons: Lucide (ISC).

---

## Türkçe

Sporcu Takip, internetsiz de çalışan basit bir idman takip uygulamasıdır. Takvimde hangi gün ne yaptığını işaretler, ileriyi planlar, ağırlıklarını yazar ve haftalık seri yaparsın. Hesap, sunucu ve reklam yoktur; verilerin yalnızca telefonunda durur.

**Dene:** https://lastostudios.github.io/sporcu-takip/

**Telefona ekle:** Android'de Chrome menüsünden *Ana ekrana ekle*, iPhone'da Safari'nin Paylaş menüsünden *Ana Ekrana Ekle*.

**Geliştirme:** `python -m http.server 8000 -d docs` ile çalıştır, `node --test` ile test et. `docs/` içinde bir dosya değişince `docs/sw.js` içindeki `SURUM` değerini artır.
