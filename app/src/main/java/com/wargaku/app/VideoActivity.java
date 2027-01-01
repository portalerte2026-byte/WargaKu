package com.wargaku.app;

import android.app.Activity;
import android.graphics.Color;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.MediaController;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.VideoView;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * WargaKu v0.1.0-beta — pemutar video status ASLI Android
 * (VideoView + MediaController, layar penuh, orientasi bebas).
 *
 * Kenapa bukan <video> WebView: di HP fisik (mis. Samsung)
 * WebView gagal memutar video status dari Drive — streaming
 * range, moov di akhir berkas, atau codec rekaman HP (mis.
 * HEVC) yang tidak didukung WebView — sehingga umpan dulu
 * menampilkan "Video tidak tersedia" padahal berkas Drive
 * utuh. Pemutar asli Android memakai codec HP sendiri dan
 * streaming yang sama seperti aplikasi galeri, jadi video
 * lama ikut bisa diputar tanpa unggah ulang.
 *
 * Bila satu alamat gagal, dicoba berurutan varian alamat dari
 * fileId Drive yang sama: drive.usercontent.google.com
 * (confirm=t), lalu drive.google.com/uc?export=download
 * (confirm=t). Bila semua gagal tampil pesan jelas + tombol
 * Coba lagi, bukan layar hitam diam.
 */
public class VideoActivity extends Activity {

    public static final String EXTRA_URL = "url";
    public static final String EXTRA_JUDUL = "judul";

    private VideoView videoView;
    private MediaController kontrol;
    private LinearLayout panelMemuat;
    private LinearLayout panelGagal;
    private TextView teksGagal;
    private final List<String> varianUrl = new ArrayList<>();
    private int indeksVarian = 0;
    private int posisiTerakhirMs = 0;
    private boolean sedangDiputar = false;
    private boolean selesai = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(
                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        String url = getIntent() == null ? null
                : getIntent().getStringExtra(EXTRA_URL);
        String judul = getIntent() == null ? null
                : getIntent().getStringExtra(EXTRA_JUDUL);
        if (judul == null || judul.trim().isEmpty()) {
            judul = "Video status warga";
        }
        susunVarianUrl(url);

        FrameLayout akar = new FrameLayout(this);
        // Hijau sangat gelap, bukan hitam pekat (aturan UI Portal:
        // video tanpa latar hitam). Sisa ruang di samping/atas/
        // bawah video hanya terlihat di pemutar layar penuh ini;
        // di umpan poster tampil lebar penuh tanpa latar hitam.
        akar.setBackgroundColor(Color.rgb(14, 36, 23));

        videoView = new VideoView(this);
        FrameLayout.LayoutParams lpVideo = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT);
        lpVideo.gravity = Gravity.CENTER;
        akar.addView(videoView, lpVideo);

        // Bilah atas: tombol kembali + judul status.
        LinearLayout bilahAtas = new LinearLayout(this);
        bilahAtas.setOrientation(LinearLayout.HORIZONTAL);
        bilahAtas.setGravity(Gravity.CENTER_VERTICAL);
        bilahAtas.setPadding(dp(8), dp(8), dp(12), dp(8));
        bilahAtas.setBackgroundColor(Color.argb(140, 0, 0, 0));
        Button tombolKembali = new Button(this);
        tombolKembali.setText("← Kembali");
        tombolKembali.setOnClickListener(v -> finish());
        bilahAtas.addView(tombolKembali);
        TextView teksJudul = new TextView(this);
        teksJudul.setText(judul);
        teksJudul.setTextColor(Color.WHITE);
        teksJudul.setTextSize(16);
        teksJudul.setSingleLine(true);
        teksJudul.setEllipsize(android.text.TextUtils.TruncateAt.END);
        LinearLayout.LayoutParams lpJudul = new LinearLayout.LayoutParams(
                0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
        lpJudul.leftMargin = dp(10);
        bilahAtas.addView(teksJudul, lpJudul);
        FrameLayout.LayoutParams lpAtas = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.WRAP_CONTENT);
        lpAtas.gravity = Gravity.TOP;
        akar.addView(bilahAtas, lpAtas);

        // Panel memuat: jelas terlihat, bukan layar diam.
        panelMemuat = buatPanelTengah();
        ProgressBar putaran = new ProgressBar(this);
        panelMemuat.addView(putaran);
        TextView teksMemuat = new TextView(this);
        teksMemuat.setText("Memuat video…");
        teksMemuat.setTextColor(Color.WHITE);
        teksMemuat.setTextSize(16);
        teksMemuat.setGravity(Gravity.CENTER);
        teksMemuat.setPadding(0, dp(12), 0, 0);
        panelMemuat.addView(teksMemuat);
        akar.addView(panelMemuat, lpTengah());

        // Panel gagal: pesan jelas + Coba lagi + Kembali.
        panelGagal = buatPanelTengah();
        panelGagal.setVisibility(View.GONE);
        teksGagal = new TextView(this);
        teksGagal.setTextColor(Color.WHITE);
        teksGagal.setTextSize(16);
        teksGagal.setGravity(Gravity.CENTER);
        teksGagal.setPadding(dp(24), 0, dp(24), dp(16));
        panelGagal.addView(teksGagal);
        Button tombolCobaLagi = new Button(this);
        tombolCobaLagi.setText("Coba lagi");
        tombolCobaLagi.setOnClickListener(v -> {
            indeksVarian = 0;
            posisiTerakhirMs = 0;
            selesai = false;
            putarVarianSaatIni();
        });
        panelGagal.addView(tombolCobaLagi);
        Button tombolKembaliGagal = new Button(this);
        tombolKembaliGagal.setText("Kembali");
        tombolKembaliGagal.setOnClickListener(v -> finish());
        panelGagal.addView(tombolKembaliGagal);
        akar.addView(panelGagal, lpTengah());

        setContentView(akar);

        kontrol = new MediaController(this);
        kontrol.setAnchorView(videoView);
        videoView.setMediaController(kontrol);
        videoView.setOnPreparedListener(mp -> {
            panelMemuat.setVisibility(View.GONE);
            panelGagal.setVisibility(View.GONE);
            if (posisiTerakhirMs > 0) {
                videoView.seekTo(posisiTerakhirMs);
            }
            videoView.start();
            sedangDiputar = true;
            selesai = false;
        });
        videoView.setOnCompletionListener(mp -> {
            sedangDiputar = false;
            selesai = true;
            posisiTerakhirMs = 0;
            // Tampilkan kontrol agar warga bisa memutar ulang
            // atau kembali; tidak berhenti di layar diam.
            kontrol.show(0);
        });
        videoView.setOnErrorListener((mp, what, extra) -> {
            // Coba varian alamat berikutnya dari fileId yang sama
            // sebelum menyerah; true = dialog bawaan tidak tampil.
            if (indeksVarian + 1 < varianUrl.size()) {
                indeksVarian++;
                putarVarianSaatIni();
            } else {
                tampilkanGagal();
            }
            return true;
        });

        if (varianUrl.isEmpty()) {
            tampilkanGagal();
        } else {
            putarVarianSaatIni();
        }
    }

    /**
     * Susun daftar alamat yang dicoba berurutan. Untuk berkas
     * Drive: drive.usercontent.google.com/download?id=...&
     * export=download&confirm=t dulu, lalu
     * drive.google.com/uc?export=download&confirm=t&id=... .
     * Alamat asli ditambahkan di akhir bila berbeda. Hanya
     * https yang diterima.
     */
    private void susunVarianUrl(String url) {
        varianUrl.clear();
        if (url == null) return;
        String bersih = url.trim();
        if (!bersih.startsWith("https://")) return;
        String fileId = ambilFileIdDrive(bersih);
        if (fileId != null) {
            varianUrl.add("https://drive.usercontent.google.com"
                    + "/download?id=" + fileId
                    + "&export=download&confirm=t");
            varianUrl.add("https://drive.google.com/uc"
                    + "?export=download&confirm=t&id=" + fileId);
        }
        if (!varianUrl.contains(bersih)) {
            varianUrl.add(bersih);
        }
    }

    private String ambilFileIdDrive(String url) {
        Matcher cocok = Pattern.compile("[?&]id=([A-Za-z0-9_-]+)")
                .matcher(url);
        if (cocok.find()) return cocok.group(1);
        cocok = Pattern.compile("/file/d/([A-Za-z0-9_-]+)")
                .matcher(url);
        if (cocok.find()) return cocok.group(1);
        return null;
    }

    private void putarVarianSaatIni() {
        if (indeksVarian >= varianUrl.size()) {
            tampilkanGagal();
            return;
        }
        panelGagal.setVisibility(View.GONE);
        panelMemuat.setVisibility(View.VISIBLE);
        try {
            videoView.stopPlayback();
        } catch (Exception ignored) {}
        videoView.setVideoURI(Uri.parse(varianUrl.get(indeksVarian)));
        videoView.requestFocus();
        // start() dipanggil di onPrepared agar posisi terakhir
        // (sesudah jeda/rotasi) diteruskan dengan benar.
    }

    private void tampilkanGagal() {
        sedangDiputar = false;
        panelMemuat.setVisibility(View.GONE);
        teksGagal.setText("Video tidak bisa diputar saat ini.\n"
                + "Periksa koneksi internet, lalu ketuk Coba lagi. "
                + "Bila tetap gagal, berkas videonya mungkin sudah "
                + "dihapus dari Drive RT.");
        panelGagal.setVisibility(View.VISIBLE);
    }

    private LinearLayout buatPanelTengah() {
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        return panel;
    }

    private FrameLayout.LayoutParams lpTengah() {
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT);
        lp.gravity = Gravity.CENTER;
        return lp;
    }

    private int dp(int nilai) {
        return Math.round(nilai
                * getResources().getDisplayMetrics().density);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (videoView != null) {
            // Catat keadaan SEBENARNYA: bila warga menjeda manual
            // sebelum aplikasi ke latar, onResume tidak boleh
            // memutar lagi sendiri.
            boolean bermain = videoView.isPlaying();
            if (bermain) {
                posisiTerakhirMs = videoView.getCurrentPosition();
                videoView.pause();
            }
            sedangDiputar = bermain && !selesai;
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (videoView != null && sedangDiputar && !selesai
                && panelGagal.getVisibility() != View.VISIBLE) {
            videoView.start();
        }
    }

    @Override
    protected void onDestroy() {
        if (videoView != null) {
            try { videoView.stopPlayback(); } catch (Exception ignored) {}
        }
        super.onDestroy();
    }
}
