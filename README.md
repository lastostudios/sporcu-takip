# Sporcu Takip – iç not

Bu dosya yalnızca geliştirici içindir.

## Çalıştırma

```
python -m http.server 8000 -d docs
```

Sonra http://localhost:8000 adresini aç.

## Test

```
node --test
```

Node.js 22 veya üstü gerekir.

## Kurallar

- `docs/` içinde bir dosya değişince `docs/sw.js` içindeki `SURUM` değerini artır.
- Bütün metinler `docs/js/dil.js` içindedir. Türkçe ve İngilizce anahtarlar aynı olmalı; test bunu denetler.
- Veri yapısı değişirse `docs/js/veri.js` içindeki `dogrula` eski veriyi yeni yapıya taşımalı.
- Tasarımlar: `docs/css/tema-*.css`. Liste `docs/js/tema.js` içindeki `TEMALAR` dizisindedir; ilki varsayılandır.
- Yazı tipleri `docs/fonts/` içindedir ve yerelden yüklenir. `OFL-*.txt` lisans dosyalarını silme. İkonlar Lucide'den alınmıştır (ISC lisansı).
