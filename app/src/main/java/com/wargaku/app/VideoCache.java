package com.wargaku.app;

import android.content.Context;
import android.webkit.WebView;

import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Comparator;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * WargaKu v0.1.0-beta — unduh video status ke cache HP lalu putar
 * berkas LOKAL itu di dalam kartu Beranda/Laporan seperti
 * Facebook.
 *
 * Sebab: streaming Drive langsung ke <video> WebView tetap
 * gagal di HP fisik Portal (video baru "Tai" sesudah v0.1.0-beta
 * pun 0:00 lalu pesan format lama), meski video sudah
 * dikonversi kompatibel H.264+AAC faststart. Pemutar layar
 * penuh asli Android bisa memutarnya, jadi berkas Drive-nya
 * utuh; yang gagal jalur streaming WebView-nya. Solusinya
 * jangan streaming: unduh dulu ke cache (indikator persen),
 * lalu <video> inline memutar file:// lokal di kartu yang
 * sama. Video lama maupun baru lewat jalur yang sama.
 *
 * Cache dibatasi MAKS_CACHE_BYTE total; yang paling lama
 * tidak dipakai dihapus otomatis. Video yang sama tidak
 * diunduh ulang (nama berkas dari hash id Drive/URL).
 */
public final class VideoCache {

    /** Batas total cache video di HP: 200 MB. */
    static final long MAKS_CACHE_BYTE = 200L * 1024L * 1024L;
    /** Batas satu unduhan video (status maks 20 MB di server). */
    static final long MAKS_UNDUH_BYTE = 64L * 1024L * 1024L;
    /** Kunci per berkas tujuan: unduhan URL sama tidak balapan
     *  menulis .part yang sama. */
    private static final ConcurrentHashMap<String, Object> KUNCI =
            new ConcurrentHashMap<>();
    private static final Pattern POLA_ID = Pattern.compile(
            "[?&]id=([A-Za-z0-9_-]+)|/file/d/([A-Za-z0-9_-]+)");

    private VideoCache() {}

    interface Kemajuan {
        void persen(int persen);
    }

    /**
     * Mulai unduh (atau pakai cache) di thread latar. Hasil
     * dikirim ke halaman lewat window.__videoCacheProgress /
     * __videoCacheSelesai / __videoCacheGagal dengan idPanggil
     * yang sama agar kartu yang benar yang diperbarui.
     */
    static void unduh(Context konteks, WebView webView,
                      String url, String idPanggil,
                      boolean paksa) {
        final Context app = konteks.getApplicationContext();
        new Thread(() -> {
            Object kunci = null;
            try {
                kunci = KUNCI.computeIfAbsent(namaBerkas(url),
                        k -> new Object());
                File berkas;
                synchronized (kunci) {
                    berkas = siapkan(app, url, paksa,
                        persen -> kirim(webView,
                                "window.__videoCacheProgress&&"
                                + "window.__videoCacheProgress("
                                + JSONObject.quote(idPanggil) + ","
                                + persen + ");"));
                }
                kirim(webView,
                        "window.__videoCacheSelesai&&"
                        + "window.__videoCacheSelesai("
                        + JSONObject.quote(idPanggil) + ","
                        + JSONObject.quote(
                                "file://" + berkas.getAbsolutePath())
                        + ");");
            } catch (Exception e) {
                String pesan = e.getMessage();
                if (pesan == null || pesan.trim().isEmpty()) {
                    pesan = "Unduhan video gagal. Periksa "
                            + "koneksi internet, lalu coba lagi.";
                }
                kirim(webView,
                        "window.__videoCacheGagal&&"
                        + "window.__videoCacheGagal("
                        + JSONObject.quote(idPanggil) + ","
                        + JSONObject.quote(pesan) + ");");
            }
        }, "wargaku-video-cache").start();
    }

    private static void kirim(WebView webView, String js) {
        if (webView == null) return;
        webView.post(() -> {
            try { webView.evaluateJavascript(js, null); }
            catch (Exception ignored) {}
        });
    }

    static File direktoriCache(Context konteks) {
        // Dir TERPISAH dari cache konversi unggahan
        // ("video-status" di MainActivity): pembersihan cache
        // putar tidak boleh menghapus berkas yang sedang
        // disiapkan untuk diunggah, dan sebaliknya.
        File dir = new File(konteks.getCacheDir(),
                "video-cache-putar");
        if (!dir.exists()) dir.mkdirs();
        return dir;
    }

    /** Nama berkas cache stabil per video (id Drive bila ada). */
    static String namaBerkas(String url) throws Exception {
        String kunci = url == null ? "" : url;
        Matcher m = POLA_ID.matcher(kunci);
        if (m.find()) {
            kunci = m.group(1) != null ? m.group(1) : m.group(2);
        }
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        byte[] hash = md.digest(kunci.getBytes("UTF-8"));
        StringBuilder sb = new StringBuilder();
        for (byte b : hash) sb.append(String.format("%02x", b));
        return sb.toString() + ".mp4";
    }

    private static File siapkan(Context konteks, String url,
                                boolean paksa,
                                Kemajuan kemajuan)
            throws Exception {
        File dir = direktoriCache(konteks);
        File tujuan = new File(dir, namaBerkas(url));
        if (!paksa && tujuan.isFile()
                && tujuan.length() > 1024
                && tampakVideo(tujuan)) {
            // Sudah ada di cache: tidak diunduh ulang.
            tujuan.setLastModified(System.currentTimeMillis());
            bersihkanCache(dir, tujuan);
            kemajuan.persen(100);
            return tujuan;
        }
        String idDrive = null;
        Matcher m = POLA_ID.matcher(url == null ? "" : url);
        if (m.find()) {
            idDrive = m.group(1) != null ? m.group(1) : m.group(2);
        }
        String[] varian = idDrive == null
                ? new String[]{url}
                : new String[]{
                    "https://drive.usercontent.google.com/"
                            + "download?id=" + idDrive
                            + "&export=download&confirm=t",
                    "https://drive.google.com/uc"
                            + "?export=download&confirm=t&id="
                            + idDrive,
                    url};
        Exception gagalTerakhir = null;
        for (String alamat : varian) {
            if (!hostVideoDiizinkan(alamat)) continue;
            try {
                unduhKe(alamat, tujuan, kemajuan);
                if (!tampakVideo(tujuan)) {
                    tujuan.delete();
                    throw new Exception(
                            "Berkas yang terunduh bukan video.");
                }
                tujuan.setLastModified(System.currentTimeMillis());
                bersihkanCache(dir, tujuan);
                kemajuan.persen(100);
                return tujuan;
            } catch (Exception e) {
                gagalTerakhir = e;
            }
        }
        throw new Exception(
                "Video gagal diunduh ke HP. Periksa koneksi "
                + "internet, lalu ketuk Coba lagi."
                + (gagalTerakhir == null ? ""
                        : " (" + gagalTerakhir.getMessage() + ")"));
    }

    /** Video status/laporan tersimpan di Drive RT: hanya host
     *  Google yang boleh diunduh bridge ini. */
    static boolean hostVideoDiizinkan(String alamat) {
        if (alamat == null || !alamat.startsWith("https://")) {
            return false;
        }
        try {
            String host = new URL(alamat).getHost()
                    .toLowerCase(java.util.Locale.US);
            return host.equals("drive.google.com")
                    || host.equals("drive.usercontent.google.com")
                    || host.endsWith(".googleusercontent.com");
        } catch (Exception e) {
            return false;
        }
    }

    private static void unduhKe(String alamat, File tujuan,
                                Kemajuan kemajuan)
            throws Exception {
        File sementara = new File(tujuan.getParentFile(),
                tujuan.getName() + ".part");
        HttpURLConnection koneksi = null;
        try {
            koneksi = (HttpURLConnection)
                    new URL(alamat).openConnection();
            koneksi.setInstanceFollowRedirects(true);
            koneksi.setConnectTimeout(20000);
            koneksi.setReadTimeout(60000);
            koneksi.setRequestProperty("User-Agent",
                    "Mozilla/5.0 (Linux; Android) WargaKu");
            int kode = koneksi.getResponseCode();
            if (kode < 200 || kode >= 300) {
                throw new Exception("Server membalas " + kode);
            }
            String tipe = koneksi.getContentType();
            if (tipe != null && tipe.toLowerCase()
                    .contains("text/html")) {
                // Halaman perantara Drive, bukan berkas video.
                throw new Exception(
                        "Drive membalas halaman, bukan video");
            }
            long total = koneksi.getContentLengthLong();
            if (total > MAKS_UNDUH_BYTE) {
                throw new Exception("Video terlalu besar");
            }
            long terunduh = 0;
            int persenTerakhir = -1;
            try (InputStream masuk = koneksi.getInputStream();
                 FileOutputStream keluar =
                         new FileOutputStream(sementara)) {
                byte[] buf = new byte[64 * 1024];
                int n;
                while ((n = masuk.read(buf)) > 0) {
                    terunduh += n;
                    // Batas streaming: Content-Length bisa bohong/
                    // tidak ada, jadi hitung byte yang benar-benar
                    // diterima dan berhenti melewati batas.
                    if (terunduh > MAKS_UNDUH_BYTE) {
                        throw new Exception("Video terlalu besar");
                    }
                    keluar.write(buf, 0, n);
                    if (total > 0) {
                        int persen = (int) Math.min(99,
                                terunduh * 100 / total);
                        if (persen != persenTerakhir) {
                            persenTerakhir = persen;
                            kemajuan.persen(persen);
                        }
                    }
                }
            }
            if (terunduh <= 1024) {
                throw new Exception("Unduhan kosong");
            }
            if (tujuan.exists()) tujuan.delete();
            if (!sementara.renameTo(tujuan)) {
                throw new Exception("Gagal menyimpan video");
            }
        } finally {
            if (koneksi != null) koneksi.disconnect();
            if (sementara.exists()) sementara.delete();
        }
    }

    /** Cek magic bytes wadah video (MP4/MOV ftyp, WebM, AVI). */
    static boolean tampakVideo(File berkas) {
        try (FileInputStream masuk = new FileInputStream(berkas)) {
            byte[] kepala = new byte[16];
            int n = masuk.read(kepala);
            if (n < 8) return false;
            String teks = new String(kepala, 0, n, "ISO-8859-1");
            return teks.substring(4).startsWith("ftyp")
                    || teks.startsWith("\u001A\u0045\u00DF\u00A3")
                    || teks.startsWith("RIFF")
                    || teks.substring(4).startsWith("moov")
                    || teks.substring(4).startsWith("mdat")
                    || teks.substring(4).startsWith("free")
                    || teks.substring(4).startsWith("skip");
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Batasi total cache: hapus berkas .mp4/.part paling lama
     * tidak dipakai sampai di bawah batas. Berkas yang sedang
     * diputar (kecuali) tidak dihapus.
     */
    static void bersihkanCache(File dir, File kecuali) {
        try {
            File[] daftar = dir.listFiles();
            if (daftar == null) return;
            long total = 0;
            for (File f : daftar) total += f.length();
            if (total <= MAKS_CACHE_BYTE) return;
            Arrays.sort(daftar, Comparator.comparingLong(
                    File::lastModified));
            for (File f : daftar) {
                if (total <= MAKS_CACHE_BYTE) break;
                if (kecuali != null && f.getAbsolutePath().equals(
                        kecuali.getAbsolutePath())) continue;
                long ukuran = f.length();
                if (f.delete()) total -= ukuran;
            }
        } catch (Exception ignored) {}
    }
}
