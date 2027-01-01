package com.wargaku.app;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.Manifest;
import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMetadataRetriever;
import android.media.MediaMuxer;
import android.media.RingtoneManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.provider.MediaStore;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.util.Base64;
import androidx.core.app.NotificationCompat;
import androidx.core.content.FileProvider;

import com.google.firebase.messaging.FirebaseMessaging;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.util.HashMap;
import java.util.Map;
import java.util.ArrayList;
import java.util.List;

/**
 * WargaKu v0.1.0-beta — WebView wrapper + penerima push FCM + cetak PDF.
 * Bridge AndroidApp.cetakPdf(judul, namaFile, landscape) membuka
 * PrintManager (laporan A4 landscape, kartu QR portrait); overload
 * 2 argumen dipertahankan. input[type=file] (foto kegiatan) dilayani
 * onShowFileChooser: kamera foto/video (capture) atau galeri.
 * Android dengan WebView print adapter: pengguna bisa simpan sebagai
 * PDF (nama file jelas), bagikan, atau cetak laporan/kartu QR.
 * Alamat server RT tidak ditanam di APK; diisikan pengguna di halaman
 * (tempel URL /exec atau pindai QR undangan) dan tersimpan di localStorage.
 * Token FCM diteruskan ke halaman (AndroidFcm.getToken /
 * window.onFcmToken) untuk didaftarkan ke server RT aktif setelah login.
 * Push dari relay terpusat (v0.1.0-beta): ketuk notifikasi membuka
 * menu terkait + profil RT yang benar via window.bukaDeepLink.
 */
public class MainActivity extends Activity {

    public static final String CHANNEL_ID = "warga_ku";
    public static final String PREFS = "wargaku_fcm";
    public static final String KEY_TOKEN = "fcm_token";
    public static final String APP_VERSION = "0.1.0-beta";

    private static MainActivity instance;
    private WebView webView;
    private PermissionRequest pendingPermissionRequest;
    private ValueCallback<Uri[]> filePathCallback;
    private Uri pendingCameraUri;
    private boolean pendingVideoStatus;
    private static final int REQUEST_FILE_CHOOSER = 102;
    /** Batas rekam video status: 1 menit penuh. */
    private static final int BATAS_REKAM_DETIK = 60;
    /**
     * Batas ukuran yang dikirim ke aplikasi kamera (v0.1.0-beta).
     * Dulu 20 MB: pada bitrate rekaman sekitar 3,4 Mbps batas
     * ukuran itu tercapai di sekitar 50 detik, SEBELUM batas
     * durasi 60 detik, jadi rekaman berhenti di 50 detik
     * padahal batasnya 1 menit (laporan Portal). Sekarang batas
     * ukuran kamera hanya pengaman agar berkas mentah tidak
     * membengkak tanpa kendali bila kamera mengabaikan kualitas
     * rendah; yang menentukan berhenti adalah durasi 60 detik.
     * Hasil akhir tetap maks 20 MB karena sesudah rekam video
     * dikonversi/dikecilkan di HP (VideoKompatibel dengan batas
     * BATAS_VIDEO_STATUS_BYTES) sebelum ke halaman.
     */
    private static final long BATAS_REKAM_BYTES =
            128L * 1024L * 1024L;
    /** Batas ukuran video status sesudah konversi: 20 MB. */
    private static final long BATAS_VIDEO_STATUS_BYTES =
            20L * 1024L * 1024L;
    private String pendingMenu;
    private String pendingRtId;
    private boolean pageLoaded;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        instance = this;

        createNotificationChannel();
        requestNotificationPermission();

        webView = new WebView(this);
        setContentView(webView);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        // Hardening yang tidak memutus fetch file:// -> Apps
        // Script: universal access file URL tetap dipertahankan
        // (tanpa itu fetch ke /exec terblokir CORS), tetapi
        // mixed content, geolokasi, dan simpan data form mati.
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setGeolocationEnabled(false);
        s.setSaveFormData(false);
        s.setSupportMultipleWindows(false);
        if (Build.VERSION.SDK_INT >= 26) {
            s.setSafeBrowsingEnabled(true);
        }
        s.setAllowFileAccess(true);
        // v0.1.0-beta: video status diputar dari berkas cache lokal
        // (file://) di dalam kartu Beranda.
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                pageLoaded = true;
                kirimDeepLink();
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                // Halaman aplikasi hanya dari aset lokal; tautan
                // luar https/tel/mailto dibuka aplikasi lain.
                // Skema lain (intent://, file:// sembarang, dst)
                // ditolak agar tidak bisa dipicu isi halaman.
                if (url.startsWith("file:///android_asset/")) {
                    return false;
                }
                if (url.startsWith("https://")
                        || url.startsWith("tel:")
                        || url.startsWith("mailto:")) {
                    try {
                        startActivity(new Intent(
                                Intent.ACTION_VIEW, Uri.parse(url)));
                    } catch (Exception ignored) {}
                }
                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                // HANYA kamera (pindai QR) dari halaman aset lokal
                // yang boleh diberikan; audio/midi/protected-media
                // dan origin lain ditolak, bukan ikut ter-grant.
                String asal = request.getOrigin() == null ? ""
                        : String.valueOf(request.getOrigin());
                boolean asalLokal = asal.startsWith("file://");
                boolean mintaKamera = false;
                for (String r : request.getResources()) {
                    if (PermissionRequest.RESOURCE_VIDEO_CAPTURE
                            .equals(r)) {
                        mintaKamera = true;
                    }
                }
                if (!asalLokal || !mintaKamera) {
                    request.deny();
                    return;
                }
                if (Build.VERSION.SDK_INT >= 23
                        && checkSelfPermission(Manifest.permission.CAMERA)
                                != PackageManager.PERMISSION_GRANTED) {
                    pendingPermissionRequest = request;
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, 101);
                } else {
                    request.grant(new String[]{
                            PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                }
            }

            @Override
            public boolean onShowFileChooser(WebView webView,
                    ValueCallback<Uri[]> filePathCallback,
                    FileChooserParams fileChooserParams) {
                // input[type=file] foto kegiatan: tawarkan kamera +
                // galeri. Callback lama dibatalkan agar tidak menggantung.
                if (MainActivity.this.filePathCallback != null) {
                    MainActivity.this.filePathCallback.onReceiveValue(null);
                }
                MainActivity.this.filePathCallback = filePathCallback;

                String[] accept = fileChooserParams.getAcceptTypes();
                boolean gambar = false, video = false;
                if (accept != null) {
                    for (String tipe : accept) {
                        if (tipe == null) continue;
                        String t = tipe.toLowerCase();
                        if (t.contains("image")) gambar = true;
                        if (t.contains("video")) video = true;
                    }
                }
                boolean rekam = fileChooserParams.isCaptureEnabled();
                // v0.1.0-beta: video status (rekam/galeri) dipangkas
                // paksa maks 60 detik seperti WA sebelum ke halaman.
                pendingVideoStatus = video && !gambar;
                // v0.1.0-beta: input video/* capture -> rekam video
                // langsung; image/* capture -> foto langsung;
                // tanpa capture -> galeri sesuai jenis media.
                // (Sebelumnya selalu kamera foto, jadi status
                // video tidak bisa direkam langsung.)
                pendingCameraUri = null;
                if (rekam && video) {
                    Intent kamera = new Intent(video
                            ? MediaStore.ACTION_VIDEO_CAPTURE
                            : MediaStore.ACTION_IMAGE_CAPTURE);
                    try {
                        ContentValues nilai = new ContentValues();
                        if (video) {
                            nilai.put(
                                MediaStore.Video.Media.DISPLAY_NAME,
                                "wargaku-status-"
                                    + System.currentTimeMillis()
                                    + ".mp4");
                            nilai.put(MediaStore.Video.Media.MIME_TYPE,
                                    "video/mp4");
                            pendingCameraUri = getContentResolver()
                                .insert(MediaStore.Video.Media
                                    .EXTERNAL_CONTENT_URI, nilai);
                            // Rekaman diminta kualitas
                            // rendah/sedang (sekitar 720p atau di
                            // bawahnya) + maks 60 detik penuh.
                            // v0.1.0-beta: batas ukuran ke kamera
                            // BUKAN lagi 20 MB (itu yang membuat
                            // rekaman berhenti sekitar 50 detik:
                            // ukuran tercapai sebelum durasi).
                            // Batas ukuran sekarang hanya
                            // pengaman berkas mentah; hasil akhir
                            // dikecilkan sesudah rekam menjadi
                            // maks 20 MB oleh VideoKompatibel.
                            // Sebagian aplikasi kamera HP
                            // mengabaikan permintaan kualitas;
                            // video >1 menit tetap dipangkas jadi
                            // 60 detik pertama dan hasil >20 MB
                            // sesudah konversi ditolak halaman
                            // dengan pesan jelas.
                            kamera.putExtra(
                                MediaStore.EXTRA_VIDEO_QUALITY, 0);
                            kamera.putExtra(
                                MediaStore.EXTRA_DURATION_LIMIT,
                                BATAS_REKAM_DETIK);
                            kamera.putExtra(
                                MediaStore.EXTRA_SIZE_LIMIT,
                                BATAS_REKAM_BYTES);
                        } else {
                            nilai.put(
                                MediaStore.Images.Media.DISPLAY_NAME,
                                "wargaku-foto-"
                                    + System.currentTimeMillis()
                                    + ".jpg");
                            nilai.put(MediaStore.Images.Media.MIME_TYPE,
                                    "image/jpeg");
                            pendingCameraUri = getContentResolver()
                                .insert(MediaStore.Images.Media
                                    .EXTERNAL_CONTENT_URI, nilai);
                        }
                        if (pendingCameraUri != null) {
                            kamera.putExtra(MediaStore.EXTRA_OUTPUT,
                                    pendingCameraUri);
                            kamera.addFlags(
                                Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                                | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        }
                    } catch (Exception ignored) {
                        pendingCameraUri = null;
                    }
                    try {
                        startActivityForResult(kamera,
                                REQUEST_FILE_CHOOSER);
                        return true;
                    } catch (Exception e) {
                        MainActivity.this.filePathCallback = null;
                        filePathCallback.onReceiveValue(null);
                        return false;
                    }
                }

                Intent galeri = new Intent(Intent.ACTION_GET_CONTENT);
                galeri.addCategory(Intent.CATEGORY_OPENABLE);
                galeri.setType(video && !gambar ? "video/*"
                        : gambar && !video ? "image/*" : "*/*");
                if (video && gambar) {
                    galeri.putExtra(Intent.EXTRA_MIME_TYPES,
                            new String[]{"image/*", "video/*"});
                }
                if (fileChooserParams.getMode()
                        == FileChooserParams.MODE_OPEN_MULTIPLE) {
                    galeri.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                }
                Intent pilih = Intent.createChooser(galeri,
                        video && !gambar ? "Pilih video"
                        : gambar ? "Pilih foto" : "Pilih berkas");
                if (gambar) {
                    // Foto: tawarkan kamera + galeri seperti semula.
                    Intent kameraFoto = new Intent(
                            MediaStore.ACTION_IMAGE_CAPTURE);
                    try {
                        ContentValues nilai = new ContentValues();
                        nilai.put(MediaStore.Images.Media.DISPLAY_NAME,
                                "wargaku-foto-"
                                    + System.currentTimeMillis()
                                    + ".jpg");
                        nilai.put(MediaStore.Images.Media.MIME_TYPE,
                                "image/jpeg");
                        pendingCameraUri = getContentResolver().insert(
                                MediaStore.Images.Media
                                    .EXTERNAL_CONTENT_URI, nilai);
                        if (pendingCameraUri != null) {
                            kameraFoto.putExtra(MediaStore.EXTRA_OUTPUT,
                                    pendingCameraUri);
                            kameraFoto.addFlags(
                                Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                                | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        }
                    } catch (Exception ignored) {
                        pendingCameraUri = null;
                    }
                    if (kameraFoto.resolveActivity(
                            getPackageManager()) != null) {
                        pilih.putExtra(Intent.EXTRA_INITIAL_INTENTS,
                                new Intent[]{kameraFoto});
                    }
                }
                try {
                    startActivityForResult(pilih, REQUEST_FILE_CHOOSER);
                } catch (Exception e) {
                    MainActivity.this.filePathCallback = null;
                    filePathCallback.onReceiveValue(null);
                    return false;
                }
                return true;
            }
        });

        webView.addJavascriptInterface(new AppBridge(), "AndroidApp");
        webView.addJavascriptInterface(new FcmBridge(), "AndroidFcm");
        ambilDeepLink(getIntent());
        webView.loadUrl("file:///android_asset/index.html");

        fetchFcmToken();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        ambilDeepLink(intent);
        kirimDeepLink();
    }

    private void ambilDeepLink(Intent intent) {
        if (intent == null) return;
        String menu = intent.getStringExtra("menu");
        String rtId = intent.getStringExtra("rtId");
        if (menu != null || rtId != null) {
            pendingMenu = menu;
            pendingRtId = rtId;
        }
    }

    private void kirimDeepLink() {
        if (!pageLoaded || webView == null
                || (pendingMenu == null && pendingRtId == null)) return;
        String js = "window.bukaDeepLink && window.bukaDeepLink("
                + org.json.JSONObject.quote(
                        pendingMenu == null ? "" : pendingMenu) + ","
                + org.json.JSONObject.quote(
                        pendingRtId == null ? "" : pendingRtId) + ");";
        pendingMenu = null;
        pendingRtId = null;
        webView.post(() -> webView.evaluateJavascript(js, null));
    }

    @Override
    protected void onDestroy() {
        if (instance == this) instance = null;
        super.onDestroy();
    }

    private void fetchFcmToken() {
        try {
            FirebaseMessaging.getInstance().getToken()
                    .addOnCompleteListener(task -> {
                        if (!task.isSuccessful() || task.getResult() == null) {
                            return;
                        }
                        String token = task.getResult();
                        saveToken(this, token);
                        notifyWebToken(token);
                    });
        } catch (Exception ignored) {
            // Tanpa Play Services token tidak tersedia; aplikasi tetap jalan.
        }
    }

    public static void notifyWebToken(String token) {
        MainActivity a = instance;
        if (a == null || a.webView == null || token == null) return;
        String js = "window.onFcmToken && window.onFcmToken("
                + org.json.JSONObject.quote(token) + ");";
        a.webView.post(() -> a.webView.evaluateJavascript(js, null));
    }

    public static void saveToken(Context ctx, String token) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        p.edit().putString(KEY_TOKEN, token).apply();
    }

    public static String readToken(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .getString(KEY_TOKEN, "");
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationChannel ch = new NotificationChannel(
                CHANNEL_ID, "Pemberitahuan WargaKu",
                NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Pengumuman, iuran, tabungan, ronda, dan kegiatan RT");
        ch.enableVibration(true);
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm != null) nm.createNotificationChannel(ch);
    }

    private void requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                        != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(
                    new String[]{Manifest.permission.POST_NOTIFICATIONS}, 100);
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions,
                                           int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == 101 && pendingPermissionRequest != null) {
            boolean granted = grantResults.length > 0
                    && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            if (granted) {
                pendingPermissionRequest.grant(new String[]{
                        PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            } else {
                pendingPermissionRequest.deny();
            }
            pendingPermissionRequest = null;
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode,
                                    Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQUEST_FILE_CHOOSER
                || filePathCallback == null) {
            return;
        }
        Uri[] hasil = null;
        if (resultCode == RESULT_OK && pendingCameraUri != null
                && (data == null || (data.getData() == null
                        && data.getClipData() == null
                        && (data.getExtras() == null
                                || !(data.getExtras().get("data")
                                        instanceof Bitmap))))) {
            hasil = new Uri[]{pendingCameraUri};
        } else if (resultCode == RESULT_OK && data != null) {
            if (data.getClipData() != null) {
                ClipData clip = data.getClipData();
                hasil = new Uri[clip.getItemCount()];
                for (int i = 0; i < clip.getItemCount(); i++) {
                    hasil[i] = clip.getItemAt(i).getUri();
                }
            } else if (data.getData() != null) {
                hasil = new Uri[]{data.getData()};
            } else if (data.getExtras() != null
                    && data.getExtras().get("data") instanceof Bitmap) {
                // Hasil kamera tanpa EXTRA_OUTPUT: bitmap pratinjau
                // disimpan ke cache agar halaman menerima Uri berkas.
                Bitmap bitmap = (Bitmap) data.getExtras().get("data");
                try {
                    File berkas = new File(getCacheDir(),
                            "foto-kegiatan-" + System.currentTimeMillis()
                                    + ".jpg");
                    FileOutputStream keluar =
                            new FileOutputStream(berkas);
                    bitmap.compress(Bitmap.CompressFormat.JPEG, 90, keluar);
                    keluar.close();
                    hasil = new Uri[]{Uri.fromFile(berkas)};
                } catch (Exception ignored) {
                    hasil = null;
                }
            }
        }
        if (hasil == null && pendingCameraUri != null) {
            // Batal/gagal: hapus entri MediaStore kosong.
            try {
                getContentResolver().delete(pendingCameraUri, null, null);
            } catch (Exception ignored) {}
        }
        pendingCameraUri = null;
        final ValueCallback<Uri[]> callback = filePathCallback;
        filePathCallback = null;
        if (pendingVideoStatus && hasil != null && hasil.length == 1
                && hasil[0] != null) {
            pendingVideoStatus = false;
            final Uri sumber = hasil[0];
            // v0.1.0-beta: siapkan video di latar belakang agar UI
            // tidak membeku: pangkas maks 60 detik DAN konversi
            // menjadi MP4 H.264+AAC faststart (VideoKompatibel)
            // supaya bisa diputar DI DALAM Beranda seperti
            // Facebook. Rekaman asli di galeri tidak diubah.
            new Thread(() -> {
                Uri[] akhir = null;
                String kabar = null;
                File masuk = null;
                try {
                    long durasiMs = durasiVideoMs(sumber);
                    File dir = new File(getCacheDir(),
                            "video-status");
                    if (!dir.exists()) dir.mkdirs();
                    masuk = new File(dir, "masuk-"
                            + System.currentTimeMillis() + ".mp4");
                    try (InputStream in = getContentResolver()
                            .openInputStream(sumber);
                         FileOutputStream out =
                            new FileOutputStream(masuk)) {
                        if (in == null) {
                            throw new Exception("sumber kosong");
                        }
                        byte[] buf = new byte[65536];
                        int n;
                        while ((n = in.read(buf)) > 0) {
                            out.write(buf, 0, n);
                        }
                    }
                    VideoKompatibel.Hasil siap =
                        VideoKompatibel.siapkan(masuk, dir,
                                BATAS_REKAM_DETIK * 1000L,
                                BATAS_VIDEO_STATUS_BYTES);
                    if (siap == null || siap.berkas == null
                            || !siap.berkas.exists()
                            || siap.berkas.length() == 0) {
                        throw new Exception("hasil konversi kosong");
                    }
                    akhir = new Uri[]{Uri.fromFile(siap.berkas)};
                    if (durasiMs > 60500) {
                        kabar = "window.videoStatusDipangkas && "
                                + "window.videoStatusDipangkas("
                                + Math.round(durasiMs / 1000.0) + ");";
                    } else if (siap.dikonversi) {
                        kabar = "window.videoStatusDikonversi && "
                                + "window.videoStatusDikonversi();";
                    }
                } catch (Exception e) {
                    // Konversi gagal: posting ditahan, halaman
                    // menampilkan pesan jelas (bukan status rusak
                    // atau teks saja diam-diam).
                    akhir = null;
                    kabar = "window.videoStatusGagalPangkas && "
                            + "window.videoStatusGagalPangkas();";
                } finally {
                    if (masuk != null) {
                        try { masuk.delete(); }
                        catch (Exception ignored) {}
                    }
                }
                final Uri[] kirim = akhir;
                final String js = kabar;
                runOnUiThread(() -> {
                    callback.onReceiveValue(kirim);
                    if (js != null && webView != null) {
                        webView.postDelayed(() ->
                                webView.evaluateJavascript(js, null),
                                350);
                    }
                });
            }).start();
            return;
        }
        pendingVideoStatus = false;
        callback.onReceiveValue(hasil);
    }

    /** Durasi video (ms) dari Uri kamera/galeri; -1 bila tak terbaca. */
    private long durasiVideoMs(Uri uri) {
        MediaMetadataRetriever r = new MediaMetadataRetriever();
        try {
            r.setDataSource(this, uri);
            String d = r.extractMetadata(
                    MediaMetadataRetriever.METADATA_KEY_DURATION);
            return d == null ? -1 : Long.parseLong(d);
        } catch (Exception e) {
            return -1;
        } finally {
            try { r.release(); } catch (Exception ignored) {}
        }
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        // SPA tanpa history: halaman memutuskan (modal/submenu/
        // tab kembali dulu); hanya bila tidak ditangani dan
        // tidak ada history WebView, aplikasi ditutup.
        webView.evaluateJavascript(
                "window.tanganiTombolKembali"
                + " ? window.tanganiTombolKembali() : false",
                nilai -> {
                    if ("true".equals(nilai)) return;
                    if (webView.canGoBack()) {
                        webView.goBack();
                    } else {
                        MainActivity.super.onBackPressed();
                    }
                });
    }

    public class AppBridge {
        @JavascriptInterface
        public String getVersion() {
            return APP_VERSION;
        }

        /**
         * Tema gelap v0.1.0-beta: samakan warna bilah status,
         * bilah navigasi, dan latar WebView dengan tema yang
         * dipilih di halaman aplikasi.
         */
        @JavascriptInterface
        public void aturTemaGelap(final boolean gelap) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    int bilah = Color.parseColor(
                            gelap ? "#242526" : "#166534");
                    int navigasi = Color.parseColor(
                            gelap ? "#242526" : "#ffffff");
                    int latar = Color.parseColor(
                            gelap ? "#18191a" : "#f4f6f4");
                    getWindow().setStatusBarColor(bilah);
                    getWindow().setNavigationBarColor(navigasi);
                    if (webView != null) {
                        webView.setBackgroundColor(latar);
                    }
                }
            });
        }

        /**
         * Salin teks ke clipboard HP. Hanya dipanggil halaman
         * aplikasi sendiri (tombol Salin Code.gs di Panduan Setup)
         * agar pengurus bisa menempel Code.gs server RT di editor
         * Apps Script. Mengembalikan true bila berhasil.
         */
        @JavascriptInterface
        public boolean salinTeks(String teks) {
            if (teks == null || teks.isEmpty()) return false;
            try {
                ClipboardManager cm = (ClipboardManager)
                        getSystemService(Context.CLIPBOARD_SERVICE);
                if (cm == null) return false;
                cm.setPrimaryClip(
                        ClipData.newPlainText("WargaKu Code.gs", teks));
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /**
         * Bagikan gambar PNG (Kartu QR Warga / QR Undangan) ke
         * WhatsApp. base64Png dari canvas halaman; nomorWa format
         * 62xxx (boleh kosong). Bila nomor diketahui dan WhatsApp
         * ada, gambar diarahkan ke chat nomor itu; bila nomor
         * kosong tetapi WhatsApp terpasang, diarahkan ke WhatsApp
         * agar pengguna memilih chat/grup tujuan; selain itu
         * share sheet pilihan aplikasi/kontak. Berkas disimpan di
         * cache dan dibagikan lewat FileProvider (tanpa izin
         * penyimpanan).
         */
        @JavascriptInterface
        public boolean bagikanGambar(String base64Png, String namaFile,
                                     String caption, String nomorWa) {
            if (base64Png == null || base64Png.isEmpty()
                    || base64Png.length() > 14 * 1024 * 1024) {
                return false;
            }
            try {
                byte[] data = Base64.decode(base64Png, Base64.DEFAULT);
                String nama = (namaFile == null || namaFile.trim().isEmpty())
                        ? "Kartu-QR-Warga.png" : namaFile.trim()
                                .replaceAll("[^A-Za-z0-9._-]", "-");
                File dir = new File(getCacheDir(), "bagikan");
                if (!dir.exists()) dir.mkdirs();
                // Bersihkan gambar bagikan lama (>24 jam): cache
                // tidak menumpuk per kartu QR. Yang baru tidak
                // disentuh karena mungkin sedang dibaca WhatsApp.
                File[] lama = dir.listFiles();
                if (lama != null) {
                    long batas = System.currentTimeMillis()
                            - 24L * 3600000L;
                    for (File f : lama) {
                        if (f.isFile() && f.lastModified() < batas) {
                            try { f.delete(); }
                            catch (Exception ignored) {}
                        }
                    }
                }
                if (nama.startsWith(".")) nama = "berkas" + nama;
                File berkas = new File(dir, nama);
                FileOutputStream keluar = new FileOutputStream(berkas);
                keluar.write(data);
                keluar.close();
                Uri uri = FileProvider.getUriForFile(
                        MainActivity.this,
                        getPackageName() + ".fileprovider", berkas);
                final Intent kirim = new Intent(Intent.ACTION_SEND);
                kirim.setType("image/png");
                kirim.putExtra(Intent.EXTRA_STREAM, uri);
                if (caption != null && !caption.isEmpty()) {
                    kirim.putExtra(Intent.EXTRA_TEXT, caption);
                }
                kirim.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                String nomor = nomorWa == null ? ""
                        : nomorWa.replaceAll("[^0-9]", "");
                boolean langsungWa = false;
                kirim.setPackage("com.whatsapp");
                if (!nomor.isEmpty()) {
                    kirim.putExtra("jid", nomor + "@s.whatsapp.net");
                }
                langsungWa = kirim.resolveActivity(
                        getPackageManager()) != null;
                if (!langsungWa) {
                    kirim.setPackage(null);
                    kirim.removeExtra("jid");
                }
                final boolean keWa = langsungWa;
                runOnUiThread(() -> {
                    try {
                        startActivity(keWa ? kirim
                                : Intent.createChooser(kirim,
                                        "Bagikan gambar"));
                    } catch (Exception ignored) {}
                });
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /**
         * Buka tautan https di browser/unduhan Android (unduh APK
         * pembaruan dari GitHub Releases). Hanya https yang
         * diterima; pengguna sendiri yang mengetuk tombol Unduh
         * di halaman, aplikasi tidak mengunduh diam-diam.
         */
        @JavascriptInterface
        public boolean bukaTautan(String url) {
            if (url == null || !url.startsWith("https://")) return false;
            try {
                final Intent intent = new Intent(Intent.ACTION_VIEW,
                        Uri.parse(url));
                runOnUiThread(() -> {
                    try { startActivity(intent); }
                    catch (Exception ignored) {}
                });
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /**
         * Putar video status warga dengan pemutar ASLI Android
         * (VideoActivity: VideoView + MediaController layar
         * penuh), bukan <video> WebView yang gagal memutar
         * streaming Drive/codec rekaman HP (mis. HEVC) di HP
         * fisik. Hanya https yang diterima. Mengembalikan true
         * bila pemutar dibuka; halaman memakai <video> inline
         * hanya bila bridge ini tidak ada (browser).
         */
        @JavascriptInterface
        public boolean putarVideo(String url, String judul) {
            if (url == null || !url.startsWith("https://")) {
                return false;
            }
            try {
                final Intent intent = new Intent(MainActivity.this,
                        VideoActivity.class);
                intent.putExtra(VideoActivity.EXTRA_URL, url);
                intent.putExtra(VideoActivity.EXTRA_JUDUL,
                        judul == null ? "" : judul);
                runOnUiThread(() -> {
                    try { startActivity(intent); }
                    catch (Exception ignored) {}
                });
                return true;
            } catch (Exception e) {
                return false;
            }
        }


        /**
         * v0.1.0-beta: unduh video status ke cache HP lalu halaman
         * memutar berkas lokal itu DI DALAM kartu Beranda
         * seperti Facebook. Streaming Drive langsung ke
         * <video> WebView tetap gagal di HP fisik meski video
         * sudah dikonversi kompatibel, jadi jalur streaming
         * ditinggalkan. Kemajuan/hasil lewat
         * window.__videoCacheProgress/__videoCacheSelesai/
         * __videoCacheGagal(idPanggil, ...). Hanya https.
         */
        @JavascriptInterface
        public boolean unduhVideoCache(String url,
                                       String idPanggil,
                                       boolean paksa) {
            if (url == null || !url.startsWith("https://")
                    || idPanggil == null || idPanggil.isEmpty()) {
                return false;
            }
            VideoCache.unduh(MainActivity.this, webView, url,
                    idPanggil, paksa);
            return true;
        }

        /**
         * Notifikasi lokal HP: pembaruan WargaKu tersedia.
         * Ketuk membuka tautan unduh APK (https saja); tanpa
         * tautan yang sah ketuk membuka aplikasi.
         */
        @JavascriptInterface
        public boolean notifikasiPembaruan(String judul, String isi,
                                           String url) {
            try {
                NotificationManager nm = (NotificationManager)
                        getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm == null) return false;
                createNotificationChannel();
                Intent intent;
                if (url != null && url.startsWith("https://")) {
                    intent = new Intent(Intent.ACTION_VIEW,
                            Uri.parse(url));
                } else {
                    intent = new Intent(MainActivity.this,
                            MainActivity.class);
                    intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP
                            | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                }
                intent.setData(Uri.parse("wargaku://pembaruan/"
                        + (url == null ? "" : String.valueOf(
                                url.hashCode()))));
                PendingIntent pi = PendingIntent.getActivity(
                        MainActivity.this, 12022, intent,
                        PendingIntent.FLAG_UPDATE_CURRENT
                                | PendingIntent.FLAG_IMMUTABLE);
                NotificationCompat.Builder b =
                        new NotificationCompat.Builder(
                                MainActivity.this, CHANNEL_ID)
                        .setSmallIcon(android.R.drawable.stat_notify_chat)
                        .setContentTitle(judul == null
                                ? "Pembaruan WargaKu" : judul)
                        .setContentText(isi == null ? "" : isi)
                        .setStyle(new NotificationCompat.BigTextStyle()
                                .bigText(isi == null ? "" : isi))
                        .setPriority(NotificationCompat.PRIORITY_HIGH)
                        .setAutoCancel(true)
                        .setSound(RingtoneManager.getDefaultUri(
                                RingtoneManager.TYPE_NOTIFICATION))
                        .setContentIntent(pi);
                nm.notify(12022, b.build());
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Cetak/simpan PDF halaman saat ini (laporan/kartu QR). */
        @JavascriptInterface
        public void cetakPdf(String judul, String namaFile) {
            cetakPdf(judul, namaFile, false);
        }

        /**
         * Cetak/simpan PDF dengan orientasi: landscape=true untuk
         * laporan A4 mendatar (tabel lebar tidak terpotong kanan),
         * false untuk kartu QR portrait.
         */
        @JavascriptInterface
        public void cetakPdf(String judul, String namaFile,
                             boolean landscape) {
            final String job = (namaFile == null || namaFile.trim().isEmpty())
                    ? "WargaKu.pdf" : namaFile.trim();
            final boolean mendatar = landscape;
            runOnUiThread(() -> {
                try {
                    PrintManager pm = (PrintManager)
                            getSystemService(Context.PRINT_SERVICE);
                    if (pm == null || webView == null) return;
                    PrintDocumentAdapter adapter =
                            webView.createPrintDocumentAdapter(job);
                    PrintAttributes.MediaSize ukuran = mendatar
                            ? PrintAttributes.MediaSize.ISO_A4.asLandscape()
                            : PrintAttributes.MediaSize.ISO_A4;
                    PrintAttributes attrs = new PrintAttributes.Builder()
                            .setMediaSize(ukuran)
                            .setMinMargins(
                                    PrintAttributes.Margins.NO_MARGINS)
                            .build();
                    pm.print(job, adapter, attrs);
                } catch (Exception ignored) {
                    // Dialog cetak gagal dibuka: aplikasi tetap jalan.
                }
            });
        }
    }

    public class FcmBridge {
        @JavascriptInterface
        public String getToken() {
            String t = readToken(MainActivity.this);
            return t == null ? "" : t;
        }

        @JavascriptInterface
        public String getVersion() {
            return APP_VERSION;
        }
    }
}
