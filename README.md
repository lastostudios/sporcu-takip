# Sporcu Takip

Hangi gün hangi idmanı yaptığını takvimde işaretlediğin basit bir PWA. Düz HTML, CSS ve JavaScript; derleme adımı yok. Veriler yalnızca telefonda (localStorage) durur.

## Yapı

- `docs/`: uygulamanın tamamı. GitHub Pages buradan yayınlar; ileride Capacitor'da `webDir: "docs"` yeterli (eklenecek `package.json` içinde `"type": "module"` olsun, yoksa testler çalışmaz).
- `docs/js/veri.js`: veri modeli ve saklama. `docs/js/app.js`: arayüz.
- `test/`: veri modeli testleri.

## Çalıştırma

```
python -m http.server 8000 -d docs
node --test
```

## Yayınlama

`docs/` içinde bir dosya değiştirince `docs/sw.js` içindeki `SURUM` değerini artır, sonra `main`'e gönder. Artırmazsan telefonlar eski sürümde kalır.

Yazı tipi: Barlow (SIL OFL, `docs/fonts/OFL.txt`). İkonlar: Lucide (ISC).
