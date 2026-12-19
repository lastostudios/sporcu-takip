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

## Telefon uygulaması (Capacitor 8)

- Web dosyaları `docs/` içindedir. `docs/` değişince `npx cap sync` çalıştır; dosyalar `android/` ve `ios/` içine kopyalanır.
- `docs/js/cihaz.js` telefona özel işleri yapar: Preferences'a kayıt, fotoğraf dosyası, paylaşım menüsü, geri tuşu ve durum çubuğu. Web'de bu dosya hiçbir şey yapmaz.
- Android'de yedek İndirilenler klasörüne kaydedilir ve oradan açılır: `android/app/src/main/java/com/lastostudios/sporcutakip/YedekPlugin.java` (izin istemez; Android 10+ MediaStore, 8-9'da sistemin Kaydet penceresi). iPhone'da paylaşım menüsü açılır.
- Destek: Android 8 ve üstü (minSdk 26), iOS 15.4 ve üstü (`<dialog>` ve `:has` için 15.4 gerekir).
- İkon ve açılış ekranının kaynakları `assets/` içindedir. Yeniden üretmek için: `npx @capacitor/assets@3 generate --android --ios --iconBackgroundColor "#f4f1ea" --iconBackgroundColorDark "#1b1b19" --splashBackgroundColor "#f4f1ea" --splashBackgroundColorDark "#1b1b19"`

### Android derleme

JDK 21 ve Android Studio gerekir. `android/keystore.properties` dosyası repoda değildir; imza anahtarının yanındaki kopyadan alınır.

```
npx cap sync android
cd android
gradlew assembleDebug     # test APK: app/build/outputs/apk/debug/app-debug.apk
gradlew bundleRelease     # Play AAB: app/build/outputs/bundle/release/app-release.aab
```

### iOS derleme

Mac ve Xcode gerekir: `npx cap sync ios`, sonra `npx cap open ios`.

## Yasal site

Gizlilik ve koşullar metni değişince `node araclar/site.mjs ../sporcu-takip-site` çalıştır, sonra o repoyu commit'leyip yükle. Uygulamadaki ve sitedeki metin birebir aynı kalır.
