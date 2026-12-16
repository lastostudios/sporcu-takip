// Uygulamadaki bütün metinler. {ad} gibi yerler t() çağrısında doldurulur.
export const METINLER = {
  tr: {
    yerel: 'tr-TR',
    /* Menü ve ortak */
    ana_menu: 'Ana menü', takvim: 'Takvim', idmanlarim: 'İdmanlarım', arkadaslar: 'Arkadaşlar', profil: 'Profil',
    vazgec: 'Vazgeç', tamam: 'Tamam', kaydet: 'Kaydet', iptal: 'İptal', kapat: 'Kapat', sil: 'Sil',
    bugun: 'bugün', dun: 'dün', gun_once: '{n} gün önce', kg: '{n} kg',
    kayit_hata: 'Kaydedilemedi', kayit_hata_metin: 'Telefonun depolama alanı dolu veya kapalı olabilir.',
    bozuk: 'Veriler okunamadı', bozuk_metin: 'Kayıtlı veriler bozulmuş. Profil ekranından son yedeğini yükleyebilirsin.',
    /* Tanıtım */
    tanitim: 'Tanıtım', atla: 'Atla', ileri: 'İleri', basla: 'Başla', sayfa: 'Sayfa {n} / {toplam}',
    tanitim_1: 'Kendi idmanını kur', tanitim_1_metin: 'Bacak, göğüs, sırt… İdmanlarını ve hareketlerini kendin oluştur.',
    tanitim_2: 'Ne yaptığını unutma', tanitim_2_metin: 'Takvimde hangi gün ne yaptığını işaretle, kaldırdığın ağırlığı yaz.',
    tanitim_3: 'İleriyi planla', tanitim_3_metin: 'Gelecek günlere idman koy. Gittiğinde işaretle, daha çok puan kazan.',
    tanitim_4: 'Seri yap, rütbe atla', tanitim_4_metin: 'Haftada en az 3 gün idman yap, serini büyüt, Demir’den Elmas’a yüksel.',
    hosgeldin: 'Seni tanıyalım', hosgeldin_metin: 'Bilgilerin yalnızca bu telefonda kalır.',
    isim: 'İsim', isim_hata: 'İsmini yaz.', boy: 'Boy (cm)', boy_istege: 'Boy (cm, isteğe bağlı)', boy_hata: 'Boy 100 ile 250 cm arasında olmalı.',
    onay: '{kosullar} ve {gizlilik} okudum, kabul ediyorum.', onay_kosullar: 'Kullanım koşullarını', onay_gizlilik: 'gizlilik politikasını',
    onay_hata: 'Devam etmek için kutuyu işaretle.', devam: 'Devam et',
    /* Takvim */
    onceki_ay: 'Önceki ay', sonraki_ay: 'Sonraki ay', merhaba: 'Merhaba, {isim}',
    son_idman: 'Son idman: {zaman} – {ad}', idman_yok: 'Henüz idman eklemedin',
    planlandi: 'planlandı', tamamlandi: 'tamamlandı', gitmedi: 'gidilmedi',
    rutbe: 'Rütbe', puan: 'Puan', seri: 'Seri', seri_hafta: '{n} hafta', bu_hafta: 'Bu hafta',
    /* Gün paneli */
    hangi_yaptin: 'Hangi idmanı yaptın?', hangi_plan: 'Hangi idmanı planlıyorsun?', once_sablon: 'Önce bir idman şablonu oluşturman gerekiyor.',
    hareket_yok: 'Bu idmanda hareket yok.', degistir: 'Değiştir', kaydedildi: '{ad} kaydedildi', plan_eklendi: '{ad} planlandı',
    gittin_mi: 'Bu plana uydun mu?', gittim: 'Gittim', gitmedim: 'Gitmedim', gecen: 'geçen: {n} kg', son_agirlik: 'son: {n} kg',
    agirlik: '{ad} ağırlığı, kg', agirlik_hata: 'Ağırlık 0 ile 999 arasında bir sayı olmalı.',
    kayit_sil: 'Kayıt silinsin mi?', kayit_sil_metin: 'Bu günün idman kaydı silinecek.', kayit_silindi: 'Kayıt silindi',
    bekleyen: 'Cevap bekleyen plan', bekleyen_cok: 'Cevap bekleyen {n} plan',
    /* Öneri */
    oneri_dun: '{zaman} {ad} attın, bugün sıra{sira}', oneri_ilk: 'Bugün {ad} ile başla', bugun_tamam: 'Bugün tamam 💪',
    bugun_plan: 'Bugünün planı: {ad}', ekle: 'Bugüne ekle',
    /* Rütbeler */
    demir: 'Demir', bronz: 'Bronz', gumus: 'Gümüş', altin: 'Altın', platin: 'Platin', elmas: 'Elmas',
    rutbe_atladin: 'Rütbe atladın!', rutbe_metin: '{puan} puana ulaştın. Yeni rütben: {rutbe}.',
    /* İdmanlar */
    sablon_yok: 'Henüz idman şablonun yok. Bacak, Göğüs, Sırt gibi idmanlarını buradan oluştur.',
    yeni_idman: 'Yeni idman', idman_duzenle: 'İdmanı düzenle', hareket_eklenmedi: 'Hareket eklenmedi',
    idman_adi: 'İdman adı', idman_adi_ornek: 'örn. Bacak', renk: 'Renk', hareketler: 'Hareketler', hareket_ekle: 'Hareket ekle',
    hareket_adi: 'Hareket / makine adı', hareket_notu: 'Not (isteğe bağlı): 4x12', hareket_ad_etiket: '{n}. hareketin adı', hareket_not_etiket: '{n}. hareketin notu',
    yukari: '{n}. hareketi yukarı taşı', asagi: '{n}. hareketi aşağı taşı', hareket_sil: '{n}. hareketi sil',
    cikis: 'Kaydetmeden çıkılsın mı?', cikis_metin: 'Yaptığın değişiklikler kaybolacak.', cik: 'Çık',
    idman_ad_hata: 'İdmana bir ad ver.', hareket_hata: '{n}. hareketin adını yaz.',
    idman_sil: 'İdmanı sil', idman_sil_soru: 'İdman silinsin mi?', idman_sil_metin: 'Şablon silinecek. Takvimdeki geçmiş kayıtların durur.', idman_silindi: 'İdman silindi',
    turuncu: 'Turuncu', mavi: 'Mavi', yesil: 'Yeşil', pembe: 'Pembe', sari: 'Sarı', mor: 'Mor', turkuaz: 'Turkuaz', kirmizi: 'Kırmızı',
    /* Profil */
    toplam_ozet: '{rutbe} · {puan} puan · {n} idman', foto_sec: 'Profil fotoğrafı seç', foto_sil: 'Fotoğrafı kaldır',
    foto_hata: 'Fotoğraf açılamadı', foto_hata_metin: 'Bu dosya okunamadı. Başka bir fotoğraf dene.',
    ay_ozeti: 'Bu ayın özeti', ay_sayi: 'İdman', ay_puan: 'Kazanılan puan', ay_en_cok: 'En çok yapılan',
    kilo_takibi: 'Kilo takibi', kilo_ekle: 'Bugünkü kilonu gir', kilo_yok: 'Henüz kilo girmedin.', kilo_tek: 'Grafik için en az iki günün kilosu gerekiyor.',
    son_30: 'Son 30 gün', tumu: 'Tüm zamanlar', vki: 'Vücut kitle indeksi', guncel_kilo: 'Güncel kilo',
    grafik: 'Kilo grafiği: {ilk} kg ile başladı, {son} kg ile bitti. En düşük {az}, en yüksek {cok} kg.',
    kilo_soru: 'Bugünkü kilon?', kilo_etiket: 'Kilo (kg)', kilo_hata: 'Kilo 20 ile 400 kg arasında olmalı.', bugun_gec: 'Bugün geç',
    kilo_sorma: 'Kilo takibi yapmak istemiyorum, bir daha sorma', kilo_kaydedildi: 'Kilon kaydedildi',
    /* Yakında */
    global_siralama: 'Global Sıralama', yakinda: 'Yakında', yakinda_metin: 'Bu özellik şu an aktif değil, yakında geliyor',
    /* Ayarlar */
    ayarlar: 'Ayarlar', dil: 'Dil', dil_oto: 'Otomatik (telefonun dili)', kilo_sor: 'Her gün kilomu sor', tanitim_tekrar: 'Tanıtımı tekrar izle',
    yedekleme: 'Yedekleme', yedek_metin: 'Verilerin yalnızca bu telefonda durur. Telefon verileri silebilir; ara sıra yedek al.',
    yedek_indir: 'Yedeği indir', yedek_yukle: 'Yedeği yükle', yedek_iniyor: 'Yedek indiriliyor',
    yedek_hata: 'Yedek okunamadı', yedek_hata_metin: 'Bu dosya geçerli bir Sporcu Takip yedeği değil. Verilerin değişmedi.',
    yedek_soru: 'Yedek yüklensin mi?', yedek_soru_metin: 'Yedekte {s} idman şablonu ve {k} takvim kaydı var. Telefondaki mevcut verilerin yerine geçecek.',
    yukle: 'Yükle', yedek_yuklendi: 'Yedek yüklendi',
    hepsini_sil: 'Tüm verileri sil', hepsini_sil_soru: 'Tüm veriler silinsin mi?',
    hepsini_sil_metin: 'İdmanların, takvimin, kiloların ve profilin silinecek. Yedeğin yoksa geri getirilemez.',
    emin_misin: 'Emin misin?', emin_metin: 'Bu son onay. Her şey bu telefondan kalıcı olarak silinecek.', evet_sil: 'Evet, hepsini sil', devam_sil: 'Devam',
    oneri_sikayet: 'Öneri / Şikâyet', eposta_surum: 'Uygulama sürümü: {surum}',
    hakkinda: 'Hakkında', surum: 'Sürüm {surum}', kaynak: 'Kaynak kodu (GitHub)', gizlilik: 'Gizlilik politikası', kosullar: 'Kullanım koşulları',
  },
  en: {
    yerel: 'en-US',
    ana_menu: 'Main menu', takvim: 'Calendar', idmanlarim: 'Workouts', arkadaslar: 'Friends', profil: 'Profile',
    vazgec: 'Cancel', tamam: 'OK', kaydet: 'Save', iptal: 'Cancel', kapat: 'Close', sil: 'Delete',
    bugun: 'today', dun: 'yesterday', gun_once: '{n} days ago', kg: '{n} kg',
    kayit_hata: 'Could not save', kayit_hata_metin: 'Your phone’s storage may be full or turned off.',
    bozuk: 'Could not read your data', bozuk_metin: 'The saved data is damaged. You can load your last backup from the Profile screen.',
    tanitim: 'Introduction', atla: 'Skip', ileri: 'Next', basla: 'Start', sayfa: 'Page {n} of {toplam}',
    tanitim_1: 'Build your own workouts', tanitim_1_metin: 'Legs, chest, back… Create your workouts and exercises your way.',
    tanitim_2: 'Never forget what you did', tanitim_2_metin: 'Mark each workout on the calendar and note the weight you lifted.',
    tanitim_3: 'Plan ahead', tanitim_3_metin: 'Add workouts to future days. Check in when you go and earn more points.',
    tanitim_4: 'Build a streak, rank up', tanitim_4_metin: 'Train at least 3 days a week, grow your streak and climb from Iron to Diamond.',
    hosgeldin: 'About you', hosgeldin_metin: 'Your details stay on this phone.',
    isim: 'Name', isim_hata: 'Enter your name.', boy: 'Height (cm)', boy_istege: 'Height (cm, optional)', boy_hata: 'Height must be between 100 and 250 cm.',
    onay: 'I have read and accept the {kosullar} and the {gizlilik}.', onay_kosullar: 'terms of use', onay_gizlilik: 'privacy policy',
    onay_hata: 'Tick the box to continue.', devam: 'Continue',
    onceki_ay: 'Previous month', sonraki_ay: 'Next month', merhaba: 'Hi, {isim}',
    son_idman: 'Last workout: {zaman} – {ad}', idman_yok: 'No workouts yet',
    planlandi: 'planned', tamamlandi: 'completed', gitmedi: 'skipped',
    rutbe: 'Rank', puan: 'Points', seri: 'Streak', seri_hafta: '{n} wk', bu_hafta: 'This week',
    hangi_yaptin: 'Which workout did you do?', hangi_plan: 'Which workout are you planning?', once_sablon: 'You need to create a workout first.',
    hareket_yok: 'This workout has no exercises.', degistir: 'Change', kaydedildi: '{ad} saved', plan_eklendi: '{ad} planned',
    gittin_mi: 'Did you stick to this plan?', gittim: 'I went', gitmedim: 'I didn’t go', gecen: 'last: {n} kg', son_agirlik: 'last: {n} kg',
    agirlik: '{ad} weight, kg', agirlik_hata: 'Weight must be a number between 0 and 999.',
    kayit_sil: 'Delete this entry?', kayit_sil_metin: 'The workout entry for this day will be deleted.', kayit_silindi: 'Entry deleted',
    bekleyen: 'Plan waiting for an answer', bekleyen_cok: '{n} plans waiting for an answer',
    oneri_dun: 'You did {ad} {zaman}. Next up: {sira}', oneri_ilk: 'Start today with {ad}', bugun_tamam: 'Done for today 💪',
    bugun_plan: 'Today’s plan: {ad}', ekle: 'Add to today',
    demir: 'Iron', bronz: 'Bronze', gumus: 'Silver', altin: 'Gold', platin: 'Platinum', elmas: 'Diamond',
    rutbe_atladin: 'You ranked up!', rutbe_metin: 'You reached {puan} points. Your new rank: {rutbe}.',
    sablon_yok: 'You have no workouts yet. Create yours here, such as Legs, Chest or Back.',
    yeni_idman: 'New workout', idman_duzenle: 'Edit workout', hareket_eklenmedi: 'No exercises added',
    idman_adi: 'Workout name', idman_adi_ornek: 'e.g. Legs', renk: 'Color', hareketler: 'Exercises', hareket_ekle: 'Add exercise',
    hareket_adi: 'Exercise / machine name', hareket_notu: 'Note (optional): 4x12', hareket_ad_etiket: 'Name of exercise {n}', hareket_not_etiket: 'Note for exercise {n}',
    yukari: 'Move exercise {n} up', asagi: 'Move exercise {n} down', hareket_sil: 'Delete exercise {n}',
    cikis: 'Leave without saving?', cikis_metin: 'Your changes will be lost.', cik: 'Leave',
    idman_ad_hata: 'Give the workout a name.', hareket_hata: 'Enter a name for exercise {n}.',
    idman_sil: 'Delete workout', idman_sil_soru: 'Delete this workout?', idman_sil_metin: 'The workout will be deleted. Past calendar entries stay.', idman_silindi: 'Workout deleted',
    turuncu: 'Orange', mavi: 'Blue', yesil: 'Green', pembe: 'Pink', sari: 'Yellow', mor: 'Purple', turkuaz: 'Teal', kirmizi: 'Red',
    toplam_ozet: '{rutbe} · Points: {puan} · Workouts: {n}', foto_sec: 'Choose a profile photo', foto_sil: 'Remove photo',
    foto_hata: 'Could not open the photo', foto_hata_metin: 'This file could not be read. Try another photo.',
    ay_ozeti: 'This month', ay_sayi: 'Workouts', ay_puan: 'Points earned', ay_en_cok: 'Most frequent',
    kilo_takibi: 'Body weight', kilo_ekle: 'Enter today’s weight', kilo_yok: 'No weight entered yet.', kilo_tek: 'The chart needs weights from at least two days.',
    son_30: 'Last 30 days', tumu: 'All time', vki: 'Body mass index', guncel_kilo: 'Current weight',
    grafik: 'Weight chart: started at {ilk} kg, ended at {son} kg. Lowest {az}, highest {cok} kg.',
    kilo_soru: 'Your weight today?', kilo_etiket: 'Weight (kg)', kilo_hata: 'Weight must be between 20 and 400 kg.', bugun_gec: 'Skip today',
    kilo_sorma: 'I don’t want to track my weight, don’t ask again', kilo_kaydedildi: 'Weight saved',
    global_siralama: 'Global Ranking', yakinda: 'Coming soon', yakinda_metin: 'This feature is not active yet, it is coming soon',
    ayarlar: 'Settings', dil: 'Language', dil_oto: 'Automatic (phone language)', kilo_sor: 'Ask my weight every day', tanitim_tekrar: 'Watch the introduction again',
    yedekleme: 'Backup', yedek_metin: 'Your data stays only on this phone. The phone may clear it, so back up from time to time.',
    yedek_indir: 'Download backup', yedek_yukle: 'Load backup', yedek_iniyor: 'Downloading backup',
    yedek_hata: 'Could not read the backup', yedek_hata_metin: 'This file is not a valid Sporcu Takip backup. Your data has not changed.',
    yedek_soru: 'Load this backup?', yedek_soru_metin: 'Workouts in the backup: {s}. Calendar entries: {k}. It will replace the data on this phone.',
    yukle: 'Load', yedek_yuklendi: 'Backup loaded',
    hepsini_sil: 'Delete all data', hepsini_sil_soru: 'Delete all data?',
    hepsini_sil_metin: 'Your workouts, calendar, weights and profile will be deleted. Without a backup they cannot be recovered.',
    emin_misin: 'Are you sure?', emin_metin: 'This is the last confirmation. Everything will be permanently deleted from this phone.', evet_sil: 'Yes, delete all', devam_sil: 'Continue',
    oneri_sikayet: 'Feedback', eposta_surum: 'App version: {surum}',
    hakkinda: 'About', surum: 'Version {surum}', kaynak: 'Source code (GitHub)', gizlilik: 'Privacy policy', kosullar: 'Terms of use',
  },
};

export let dil = 'tr';

/** Seçim boşsa telefonun dili; Türkçe değilse İngilizce. */
export function dilSec(secim) {
  dil = secim || (navigator.language.startsWith('tr') ? 'tr' : 'en');
}

export const t = (anahtar, degerler = {}) =>
  METINLER[dil][anahtar].replace(/\{(\w+)\}/g, (_, ad) => degerler[ad]);

export const tarihYaz = (tarih, secenek) => tarih.toLocaleDateString(t('yerel'), secenek);
export const sayiYaz = (n) => n.toLocaleString(t('yerel'), { maximumFractionDigits: 2, useGrouping: false });
export const gunMetni = (fark) => (fark === 0 ? t('bugun') : fark === 1 ? t('dun') : t('gun_once', { n: fark }));
export const basHarfBuyuk = (s) => s.charAt(0).toLocaleUpperCase(t('yerel')) + s.slice(1);

/** Türkçe bulunma eki: Göğüs'te, Bacak'ta, Kol'da. Okunuşu bilinmeyen sonlarda (rakam, kısaltma) iki nokta. */
export function siraMetni(ad) {
  if (dil !== 'tr') return ad;
  const kucuk = ad.toLocaleLowerCase('tr');
  const unlu = kucuk.match(/[aeıioöuü](?=[^aeıioöuü]*$)/)?.[0];
  if (!unlu || !/[a-zçğıöşü]$/.test(kucuk)) return `: ${ad}`;
  return ` ${ad}’${/[fstkçşhp]$/.test(kucuk) ? 't' : 'd'}${'aıou'.includes(unlu) ? 'a' : 'e'}`;
}
