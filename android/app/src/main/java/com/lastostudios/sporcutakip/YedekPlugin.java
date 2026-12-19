package com.lastostudios.sporcutakip;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Yedek dosyası: İndirilenler klasörüne kaydetme ve oradan açma. Hiçbir izin istemez.
 * Android 10+ MediaStore; Android 8-9'da sistemin "Kaydet" penceresi (izinsiz yazmanın tek yolu).
 */
@CapacitorPlugin(name = "Yedek")
public class YedekPlugin extends Plugin {

    private static final int EN_COK = 50 * 1024 * 1024; // bundan büyük dosya yedek olamaz; belleği korur

    @PluginMethod
    public void kaydet(PluginCall call) {
        String ad = call.getString("ad");
        String metin = call.getString("metin");
        if (ad == null || metin == null || !ad.matches("[A-Za-z0-9._-]+\\.json")) {
            call.reject("Geçersiz dosya");
            return;
        }
        if (Build.VERSION.SDK_INT < 29) {
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/json")
                .putExtra(Intent.EXTRA_TITLE, ad);
            startActivityForResult(call, i, "kaydedildi");
            return;
        }
        ContentResolver cr = getContext().getContentResolver();
        ContentValues d = new ContentValues();
        d.put(MediaStore.MediaColumns.DISPLAY_NAME, bosAd(cr, ad));
        d.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
        d.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
        d.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri uri = null;
        try {
            uri = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, d);
            if (uri == null) throw new Exception("Dosya oluşturulamadı");
            yaz(uri, metin);
            ContentValues bitti = new ContentValues();
            bitti.put(MediaStore.MediaColumns.IS_PENDING, 0);
            cr.update(uri, bitti, null, null);
            sonuc(call, uri, MediaStore.MediaColumns.DISPLAY_NAME, true);
        } catch (Exception e) {
            if (uri != null) cr.delete(uri, null, null);
            call.reject("Yedek kaydedilemedi", e);
        }
    }

    @ActivityCallback
    private void kaydedildi(PluginCall call, ActivityResult r) {
        Uri uri = secilen(call, r);
        if (uri == null) return;
        try {
            yaz(uri, call.getString("metin"));
            sonuc(call, uri, OpenableColumns.DISPLAY_NAME, false);
        } catch (Exception e) {
            call.reject("Yedek kaydedilemedi", e);
        }
    }

    /** Dosya seçici İndirilenler klasöründe açılır. */
    @PluginMethod
    public void ac(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        i.putExtra(DocumentsContract.EXTRA_INITIAL_URI,
            DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:" + Environment.DIRECTORY_DOWNLOADS));
        startActivityForResult(call, i, "acildi");
    }

    @ActivityCallback
    private void acildi(PluginCall call, ActivityResult r) {
        Uri uri = secilen(call, r);
        if (uri == null) return;
        try (InputStream g = getContext().getContentResolver().openInputStream(uri)) {
            if (g == null) throw new Exception("Dosya açılamadı");
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] tampon = new byte[65536];
            for (int n; (n = g.read(tampon)) > 0; ) {
                b.write(tampon, 0, n);
                if (b.size() > EN_COK) throw new Exception("Dosya çok büyük");
            }
            JSObject s = new JSObject();
            s.put("metin", b.toString(StandardCharsets.UTF_8.name()));
            call.resolve(s);
        } catch (Exception e) {
            call.reject("Yedek okunamadı", e);
        }
    }

    /** Aynı gün tekrar alınan yedek eskisinin üzerine yazılmasın: ad, ad-2, ad-3... */
    private String bosAd(ContentResolver cr, String ad) {
        String kok = ad.substring(0, ad.length() - 5);
        for (int n = 1; n < 100; n++) {
            String aday = n == 1 ? ad : kok + "-" + n + ".json";
            try (Cursor c = cr.query(MediaStore.Downloads.EXTERNAL_CONTENT_URI, new String[] { MediaStore.MediaColumns._ID },
                MediaStore.MediaColumns.DISPLAY_NAME + "=?", new String[] { aday }, null)) {
                if (c == null || !c.moveToFirst()) return aday;
            }
        }
        return ad; // uygulamanın göremediği aynı adlı dosya varsa sistem adı kendisi değiştirir
    }

    private Uri secilen(PluginCall call, ActivityResult r) {
        if (call == null) return null;
        if (r.getResultCode() != Activity.RESULT_OK || r.getData() == null || r.getData().getData() == null) {
            call.reject("Vazgeçildi", "IPTAL");
            return null;
        }
        return r.getData().getData();
    }

    private void yaz(Uri uri, String metin) throws Exception {
        try (OutputStream c = getContext().getContentResolver().openOutputStream(uri, "wt")) {
            if (c == null) throw new Exception("Dosya açılamadı");
            c.write(metin.getBytes(StandardCharsets.UTF_8));
        }
    }

    /** Kaydedilen dosyanın gerçek adı (sistem değiştirmiş olabilir). */
    private void sonuc(PluginCall call, Uri uri, String sutun, boolean indirilenler) {
        String ad = call.getString("ad");
        try (Cursor c = getContext().getContentResolver().query(uri, new String[] { sutun }, null, null, null)) {
            if (c != null && c.moveToFirst() && c.getString(0) != null) ad = c.getString(0);
        }
        JSObject s = new JSObject();
        s.put("ad", ad);
        s.put("indirilenler", indirilenler);
        call.resolve(s);
    }
}
