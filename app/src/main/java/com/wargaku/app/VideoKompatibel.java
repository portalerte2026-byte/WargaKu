package com.wargaku.app;

import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMetadataRetriever;
import android.media.MediaMuxer;
import android.view.Surface;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.RandomAccessFile;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

/**
 * Menyiapkan video status menjadi MP4 yang bisa diputar inline di WebView:
 * video H.264 (video/avc), audio AAC (audio/mp4a-latm) bila ada, durasi
 * dipangkas sampai batasMs, sisi panjang maksimal 1280, ukuran hasil
 * dijaga tidak melebihi batasBytes (v0.1.0-beta: rekaman 60 detik penuh
 * dikecilkan di sini menjadi maks 20 MB, bukan dihentikan kamera di
 * tengah jalan oleh batas ukuran), dan kotak moov dipindah ke depan
 * (faststart) supaya pemutaran bisa mulai sebelum seluruh berkas
 * terunduh.
 *
 * Cara kerja:
 * 1. Sumber diperiksa treknya (MediaExtractor + MediaMetadataRetriever
 *    untuk rotasi/durasi).
 * 2. Bila sumber sudah H.264 + AAC (atau tanpa audio), dimensinya genap
 *    dan sisi panjangnya &lt;= 1280: cukup remux (salin sampel apa adanya,
 *    cepat, tanpa encode ulang). Di luar itu (mis. HEVC/VP9/H.263, audio
 *    Opus/AMR, atau resolusi terlalu besar) dilakukan transcode:
 *    decoder video -&gt; Surface -&gt; encoder H.264, dan decoder audio
 *    -&gt; PCM -&gt; encoder AAC.
 * 3. Hasil MediaMuxer (moov di akhir) di-faststart: kotak moov dipindah
 *    ke depan dan offset chunk di stco/co64 disesuaikan. Bila faststart
 *    gagal karena alasan apa pun, berkas hasil muxer dikembalikan apa
 *    adanya (tetap bisa diputar, hanya moov di akhir); tidak gagal total.
 *
 * Keputusan audio: bila transcode audio gagal (codec tidak ada, format
 * ditolak, dsb.), percobaan diulang tanpa trek audio. Video tanpa suara
 * lebih baik daripada gagal total mengunggah status. Hal yang sama untuk
 * profil H.264: dicoba Baseline dulu, bila gagal diulang tanpa memaksa
 * profil (encoder memilih sendiri, biasanya Main/High).
 *
 * Semua pekerjaan berat ini sinkron; panggil dari thread latar.
 * Kompatibel minSdk 24, tanpa pustaka eksternal.
 */
public final class VideoKompatibel {

    private static final String MIME_VIDEO = "video/avc";
    private static final String MIME_AUDIO = "audio/mp4a-latm";
    private static final int SISI_MAKS = 1280;
    private static final int FPS_MAKS = 30;
    private static final int BITRATE_AUDIO = 128000;
    private static final int SAMPLE_RATE_MAKS = 48000;
    /** Codec yang tidak memberi kemajuan selama ini dianggap macet. */
    private static final long BATAS_MACET_NS = 20L * 1000L * 1000L * 1000L;

    private VideoKompatibel() {
    }

    /** Hasil {@link #siapkan}. */
    public static final class Hasil {
        /** Berkas MP4 baru di dirKeluar; pemanggil yang menghapusnya. */
        public final File berkas;
        /** true bila di-encode ulang, false bila hanya remux salin. */
        public final boolean dikonversi;
        /** Durasi hasil dalam ms (tidak melebihi batasMs). */
        public final long durasiMs;

        public Hasil(File berkas, boolean dikonversi, long durasiMs) {
            this.berkas = berkas;
            this.dikonversi = dikonversi;
            this.durasiMs = durasiMs;
        }
    }

    /**
     * Konversi/pangkas {@code masuk} menjadi MP4 kompatibel WebView di
     * {@code dirKeluar} (direktori cache; dibuat bila belum ada), maksimal
     * {@code batasMs} milidetik pertama.
     *
     * @throws Exception dengan pesan jelas bila tidak ada trek video,
     *                   berkas tidak terbaca, atau decode/encode gagal
     *                   (termasuk percobaan ulang tanpa audio/profil).
     */
    /** Batas ukuran hasil bawaan: 20 MB. */
    public static final long BATAS_UKURAN_BAWAAN =
            20L * 1024L * 1024L;

    public static Hasil siapkan(File masuk, File dirKeluar, long batasMs)
            throws Exception {
        return siapkan(masuk, dirKeluar, batasMs, BATAS_UKURAN_BAWAAN);
    }

    /**
     * Sama seperti {@link #siapkan(File, File, long)}, ditambah batas
     * ukuran hasil {@code batasBytes} (<= 0 berarti tanpa batas ukuran).
     * Bila salinan remux diperkirakan melebihi batas, video di-encode
     * ulang dengan bitrate yang dihitung dari batas itu; bila hasil
     * encode tetap melebihi batas (encoder meleset), encode diulang
     * dengan bitrate lebih rendah sampai muat (maks 3 kali ulang).
     */
    public static Hasil siapkan(File masuk, File dirKeluar, long batasMs,
            long batasBytes) throws Exception {
        if (masuk == null || !masuk.isFile()) {
            throw new Exception("Berkas video tidak ditemukan");
        }
        if (dirKeluar == null) {
            throw new Exception("Direktori keluaran kosong");
        }
        if (!dirKeluar.isDirectory() && !dirKeluar.mkdirs()
                && !dirKeluar.isDirectory()) {
            throw new Exception("Direktori keluaran tidak bisa dibuat: "
                    + dirKeluar);
        }
        if (batasMs <= 0) {
            throw new Exception("Batas durasi harus lebih dari 0");
        }

        InfoSumber info = periksa(masuk);
        File mentah = null;
        boolean dikonversi = true;
        long durasiAktualMs = -1;
        try {
            // Remux hanya bila perkiraan ukuran salinannya muat
            // batas hasil. Rekaman 60 detik penuh dari kamera bisa
            // 25 MB lebih; salinan apa adanya akan ditolak halaman
            // (>20 MB), jadi yang seperti itu wajib encode ulang
            // dengan bitrate terhitung (lihat MesinTranscode).
            if (bisaRemux(info) && perkiraanRemuxMuat(
                    masuk, info, batasMs, batasBytes)) {
                File calon = berkasSementara(dirKeluar);
                try {
                    durasiAktualMs = remux(masuk, calon, info, batasMs);
                    mentah = calon;
                    dikonversi = false;
                } catch (Exception e) {
                    // Remux ditolak muxer (mis. csd aneh): jangan menyerah,
                    // lanjut ke transcode penuh di bawah.
                    hapusDiam(calon);
                }
            }
            double faktorBitrate = 1.0;
            if (mentah == null) {
                dikonversi = true;
                long[] durasiKeluar = new long[1];
                mentah = transcodeDenganPercobaan(masuk, dirKeluar, info,
                        batasMs, batasBytes, faktorBitrate, durasiKeluar);
                durasiAktualMs = durasiKeluar[0];
            }
            // Jaga batas ukuran hasil: bila masih melebihi (remux
            // meleset dari perkiraan, atau encoder melampaui bitrate
            // yang diminta), encode ulang dengan bitrate diturunkan
            // sebanding kelebihan ukurannya, maks 3 kali ulang.
            int ulangUkuran = 0;
            while (mentah != null && batasBytes > 0
                    && mentah.length() > batasBytes && ulangUkuran < 3) {
                faktorBitrate *= 0.85 * (double) batasBytes
                        / (double) mentah.length();
                hapusDiam(mentah);
                mentah = null;
                ulangUkuran++;
                dikonversi = true;
                long[] durasiKeluar = new long[1];
                mentah = transcodeDenganPercobaan(masuk, dirKeluar, info,
                        batasMs, batasBytes, faktorBitrate, durasiKeluar);
                durasiAktualMs = durasiKeluar[0];
            }

            // Faststart tidak pernah menggagalkan hasil (lihat komentar
            // kelas); berkas yang dikembalikan bisa mentah itu sendiri
            // atau berkas sementara penggantinya.
            File siap = faststartAman(mentah, dirKeluar);
            mentah = null; // kepemilikan berpindah ke siap
            File akhir = new File(dirKeluar, "wargaku-video-"
                    + System.currentTimeMillis() + "-"
                    + (System.nanoTime() & 0xfffff) + ".mp4");
            if (!siap.renameTo(akhir)) {
                akhir = siap;
            }
            long durasi = durasiAktualMs;
            if (durasi <= 0) {
                durasi = info.durasiMs > 0
                        ? Math.min(batasMs, info.durasiMs) : batasMs;
            }
            durasi = Math.max(0, Math.min(batasMs, durasi));
            return new Hasil(akhir, dikonversi, durasi);
        } finally {
            hapusDiam(mentah);
        }
    }

    /**
     * Perkiraan ukuran hasil remux (salin sampel sampai batasMs)
     * muat batasBytes atau tidak. Perkiraan sebanding durasi yang
     * diambil dari berkas sumber; tanpa data durasi, ukuran sumber
     * dipakai apa adanya (hati-hati: lebih baik encode ulang).
     */
    private static boolean perkiraanRemuxMuat(File masuk, InfoSumber info,
            long batasMs, long batasBytes) {
        if (batasBytes <= 0) return true;
        long ukuranSumber = masuk.length();
        double perkiraan = ukuranSumber;
        if (info.durasiMs > batasMs && info.durasiMs > 0) {
            perkiraan = ukuranSumber * (double) batasMs
                    / (double) info.durasiMs;
        }
        // Cadangan 2% untuk overhead wadah MP4 hasil muxer.
        return perkiraan * 1.02 <= (double) batasBytes;
    }

    /**
     * Encode ulang dengan urutan percobaan: lengkap -> tanpa profil
     * paksa -> tanpa audio. Durasi aktual ditulis ke durasiKeluar[0].
     */
    private static File transcodeDenganPercobaan(File masuk, File dirKeluar,
            InfoSumber info, long batasMs, long batasBytes,
            double faktorBitrate, long[] durasiKeluar) throws Exception {
        boolean[][] percobaan = info.adaAudio()
                ? new boolean[][]{{true, true}, {true, false},
                        {false, false}}
                : new boolean[][]{{false, true}, {false, false}};
        Exception gagalTerakhir = null;
        for (boolean[] p : percobaan) {
            File calon = berkasSementara(dirKeluar);
            try {
                durasiKeluar[0] = new MesinTranscode(masuk, calon, info,
                        batasMs, batasBytes, faktorBitrate, p[0], p[1])
                        .jalankan();
                return calon;
            } catch (Exception e) {
                hapusDiam(calon);
                if (e instanceof InterruptedException) {
                    Thread.currentThread().interrupt();
                    throw e;
                }
                gagalTerakhir = e;
            }
        }
        throw new Exception("Gagal mengonversi video"
                + (gagalTerakhir != null
                        && gagalTerakhir.getMessage() != null
                        ? ": " + gagalTerakhir.getMessage() : ""),
                gagalTerakhir);
    }

    /** Remux hanya bila hasil salinan sudah memenuhi semua syarat keluaran. */
    private static boolean bisaRemux(InfoSumber info) {
        if (!MIME_VIDEO.equals(info.mimeVideo)) return false;
        if (info.adaAudio()) {
            if (!MIME_AUDIO.equals(info.mimeAudio)) return false;
            if (info.kanalAudio > 2) return false;
            if (info.sampleRateAudio > SAMPLE_RATE_MAKS) return false;
        }
        if (Math.max(info.lebar, info.tinggi) > SISI_MAKS) return false;
        // Dimensi ganjil membuat sebagian decoder WebView rewel; transcode
        // sekalian menggenapkannya.
        return info.lebar % 2 == 0 && info.tinggi % 2 == 0;
    }

    // ------------------------------------------------------------------
    // Pemeriksaan sumber
    // ------------------------------------------------------------------

    private static final class InfoSumber {
        int indeksVideo = -1;
        int indeksAudio = -1;
        MediaFormat formatVideo;
        MediaFormat formatAudio;
        String mimeVideo;
        String mimeAudio;
        int lebar;
        int tinggi;
        int fps; // 0 bila tidak diketahui
        int sampleRateAudio;
        int kanalAudio;
        long durasiMs = -1;
        int rotasi; // 0/90/180/270

        boolean adaAudio() {
            return indeksAudio >= 0;
        }
    }

    private static InfoSumber periksa(File masuk) throws Exception {
        InfoSumber info = new InfoSumber();
        MediaExtractor extractor = new MediaExtractor();
        MediaMetadataRetriever retriever = new MediaMetadataRetriever();
        try {
            try {
                extractor.setDataSource(masuk.getAbsolutePath());
            } catch (Exception e) {
                throw new Exception("Format video tidak terbaca: "
                        + masuk.getName(), e);
            }
            for (int i = 0; i < extractor.getTrackCount(); i++) {
                MediaFormat format = extractor.getTrackFormat(i);
                String mime = format.getString(MediaFormat.KEY_MIME);
                if (mime == null) continue;
                if (mime.startsWith("video/") && info.indeksVideo < 0) {
                    info.indeksVideo = i;
                    info.formatVideo = format;
                    info.mimeVideo = mime;
                } else if (mime.startsWith("audio/")
                        && info.indeksAudio < 0) {
                    info.indeksAudio = i;
                    info.formatAudio = format;
                    info.mimeAudio = mime;
                }
            }
            if (info.indeksVideo < 0) {
                throw new Exception("Tidak ada trek video di berkas ini");
            }
            info.lebar = ambilInt(info.formatVideo,
                    MediaFormat.KEY_WIDTH, 0);
            info.tinggi = ambilInt(info.formatVideo,
                    MediaFormat.KEY_HEIGHT, 0);
            info.fps = ambilFps(info.formatVideo);
            if (info.adaAudio()) {
                info.sampleRateAudio = ambilInt(info.formatAudio,
                        MediaFormat.KEY_SAMPLE_RATE, 44100);
                info.kanalAudio = ambilInt(info.formatAudio,
                        MediaFormat.KEY_CHANNEL_COUNT, 2);
            }
            long durasiUs = ambilLong(info.formatVideo,
                    MediaFormat.KEY_DURATION, -1);
            if (durasiUs > 0) info.durasiMs = durasiUs / 1000;

            // Rotasi/durasi/ukuran cadangan dari metadata berkas.
            try {
                retriever.setDataSource(masuk.getAbsolutePath());
                String rotasi = retriever.extractMetadata(
                        MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION);
                if (rotasi != null) {
                    int r = Integer.parseInt(rotasi.trim());
                    r = ((r % 360) + 360) % 360;
                    info.rotasi = (r % 90 == 0) ? r : 0;
                }
                String durasi = retriever.extractMetadata(
                        MediaMetadataRetriever.METADATA_KEY_DURATION);
                if (durasi != null) {
                    long d = Long.parseLong(durasi.trim());
                    if (d > 0) info.durasiMs = d;
                }
                if (info.lebar <= 0) {
                    info.lebar = parseIntAman(retriever.extractMetadata(
                            MediaMetadataRetriever
                                    .METADATA_KEY_VIDEO_WIDTH));
                }
                if (info.tinggi <= 0) {
                    info.tinggi = parseIntAman(retriever.extractMetadata(
                            MediaMetadataRetriever
                                    .METADATA_KEY_VIDEO_HEIGHT));
                }
            } catch (Exception diabaikan) {
                // Metadata tambahan gagal dibaca bukan alasan gagal total;
                // data trek di atas biasanya sudah cukup.
            }
            if (info.rotasi == 0) {
                int r = ambilInt(info.formatVideo,
                        MediaFormat.KEY_ROTATION, 0);
                r = ((r % 360) + 360) % 360;
                if (r % 90 == 0) info.rotasi = r;
            }
            if (info.lebar <= 0 || info.tinggi <= 0) {
                throw new Exception("Ukuran video tidak diketahui");
            }
            return info;
        } finally {
            try { extractor.release(); } catch (Exception diabaikan) {}
            try { retriever.release(); } catch (Exception diabaikan) {}
        }
    }

    // ------------------------------------------------------------------
    // Remux: salin sampel apa adanya sampai batasMs
    // ------------------------------------------------------------------

    /** Mengembalikan durasi aktual hasil (ms, dari pts sampel terakhir). */
    private static long remux(File masuk, File keluar, InfoSumber info,
            long batasMs) throws Exception {
        MediaExtractor extractor = new MediaExtractor();
        MediaMuxer muxer = null;
        try {
            extractor.setDataSource(masuk.getAbsolutePath());
            muxer = new MediaMuxer(keluar.getAbsolutePath(),
                    MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            extractor.selectTrack(info.indeksVideo);
            int trekVideo = muxer.addTrack(info.formatVideo);
            int trekAudio = -1;
            if (info.adaAudio()) {
                extractor.selectTrack(info.indeksAudio);
                trekAudio = muxer.addTrack(info.formatAudio);
            }
            if (info.rotasi != 0) muxer.setOrientationHint(info.rotasi);
            muxer.start();

            int ukuranBuffer = 1024 * 1024;
            ukuranBuffer = Math.max(ukuranBuffer, ambilInt(
                    info.formatVideo, MediaFormat.KEY_MAX_INPUT_SIZE, 0));
            if (info.adaAudio()) {
                ukuranBuffer = Math.max(ukuranBuffer, ambilInt(
                        info.formatAudio, MediaFormat.KEY_MAX_INPUT_SIZE, 0));
            }
            ukuranBuffer = Math.min(ukuranBuffer, 16 * 1024 * 1024);
            ByteBuffer buffer = ByteBuffer.allocateDirect(ukuranBuffer);
            MediaCodec.BufferInfo bufferInfo = new MediaCodec.BufferInfo();
            long batasUs = batasMs * 1000L;
            long ptsTerbesarUs = 0;
            int sampelVideo = 0;
            boolean videoSelesai = false;
            boolean audioSelesai = !info.adaAudio();

            while (!videoSelesai || !audioSelesai) {
                int trek = extractor.getSampleTrackIndex();
                if (trek < 0) break;
                long ptsUs = extractor.getSampleTime();
                boolean iniVideo = trek == info.indeksVideo;
                // Sampel pertama melewati batas menutup trek itu: sampel
                // berikutnya tidak ditulis lagi (untuk video, menulis
                // frame B sesudah referensinya dibuang akan merusak ekor
                // video). Trek lain diteruskan sampai batasnya sendiri.
                if (ptsUs > batasUs
                        || (iniVideo && videoSelesai)
                        || (!iniVideo && audioSelesai)) {
                    if (iniVideo) videoSelesai = true;
                    else audioSelesai = true;
                    extractor.advance();
                    continue;
                }
                buffer.clear();
                int ukuran = extractor.readSampleData(buffer, 0);
                if (ukuran < 0) break;
                bufferInfo.offset = 0;
                bufferInfo.size = ukuran;
                bufferInfo.presentationTimeUs = Math.max(0, ptsUs);
                bufferInfo.flags = (extractor.getSampleFlags()
                        & MediaExtractor.SAMPLE_FLAG_SYNC) != 0
                        ? MediaCodec.BUFFER_FLAG_KEY_FRAME : 0;
                buffer.position(0);
                buffer.limit(ukuran);
                muxer.writeSampleData(iniVideo ? trekVideo : trekAudio,
                        buffer, bufferInfo);
                if (iniVideo) sampelVideo++;
                ptsTerbesarUs = Math.max(ptsTerbesarUs, ptsUs);
                extractor.advance();
            }
            if (sampelVideo == 0) {
                throw new Exception("Tidak ada sampel video yang terbaca");
            }
            muxer.stop();
            return ptsTerbesarUs / 1000;
        } finally {
            if (muxer != null) {
                // Bila gagal di tengah, jangan stop(): itu bisa melempar
                // dan menutupi penyebab asli. release() saja cukup,
                // berkas sementara dibuang pemanggil.
                try { muxer.release(); } catch (Exception diabaikan) {}
            }
            try { extractor.release(); } catch (Exception diabaikan) {}
        }
    }

    // ------------------------------------------------------------------
    // Transcode: decoder -> Surface -> encoder H.264, PCM -> AAC
    // ------------------------------------------------------------------

    private static final class SampelTertunda {
        final boolean audio;
        final byte[] data;
        final long ptsUs;
        final int flags;

        SampelTertunda(boolean audio, byte[] data, long ptsUs, int flags) {
            this.audio = audio;
            this.data = data;
            this.ptsUs = ptsUs;
            this.flags = flags;
        }
    }

    /** PCM 16-bit hasil decode audio yang belum muat ke encoder. */
    private static final class PcmTertunda {
        final byte[] data;
        final long ptsUs;
        int offset;

        PcmTertunda(byte[] data, long ptsUs) {
            this.data = data;
            this.ptsUs = ptsUs;
        }
    }

    private static final class MesinTranscode {
        private final File masuk;
        private final File keluar;
        private final InfoSumber info;
        private final long batasUs;
        private final boolean pakaiAudio;
        private final boolean pakaiProfil;
        private final long batasBytes;
        private final double faktorBitrate;
        private final long batasMs;
        private final int lebarKeluar;
        private final int tinggiKeluar;
        private final int fpsKeluar;
        private final int sampleRateKeluar;
        private final int kanalKeluar;

        private MediaExtractor extractorVideo;
        private MediaExtractor extractorAudio;
        private MediaCodec decoderVideo;
        private MediaCodec encoderVideo;
        private MediaCodec decoderAudio;
        private MediaCodec encoderAudio;
        private Surface permukaan;
        private MediaMuxer muxer;
        private int trekVideo = -1;
        private int trekAudio = -1;
        private boolean muxerMulai;
        private final List<SampelTertunda> tertunda =
                new ArrayList<SampelTertunda>();

        private boolean masukanVideoEos;
        private boolean decoderVideoEos;
        private boolean encoderVideoEosDisinyalkan;
        private boolean encoderVideoSelesai;
        private long ptsRenderTerakhirUs = -1;

        private boolean masukanAudioEos;
        private boolean decoderAudioEos;
        private boolean encoderAudioEosPerlu;
        private boolean encoderAudioEosTerantre;
        private boolean encoderAudioSelesai;
        private PcmTertunda pcmTertunda;
        private int sampleRateMasuk;
        private int kanalMasuk;
        private int encodingPcmMasuk;
        private long ptsAudioTerakhirUs;

        private int sampelVideo;
        private long ptsTerbesarUs;
        private final MediaCodec.BufferInfo bufferInfo =
                new MediaCodec.BufferInfo();

        MesinTranscode(File masuk, File keluar, InfoSumber info,
                long batasMs, long batasBytes, double faktorBitrate,
                boolean pakaiAudio, boolean pakaiProfil) {
            this.masuk = masuk;
            this.keluar = keluar;
            this.info = info;
            this.batasUs = batasMs * 1000L;
            this.batasMs = batasMs;
            this.batasBytes = batasBytes;
            this.faktorBitrate = faktorBitrate > 0 ? faktorBitrate : 1.0;
            this.pakaiAudio = pakaiAudio;
            this.pakaiProfil = pakaiProfil;

            // Skala turun saja, rasio dipertahankan, dimensi genap.
            // Rotasi tidak mengubah dimensi encode: frame mentah di-encode
            // apa adanya dan orientasinya disampaikan lewat hint muxer.
            double skala = Math.min(1.0, (double) SISI_MAKS
                    / Math.max(info.lebar, info.tinggi));
            this.lebarKeluar = genapkan(info.lebar * skala);
            this.tinggiKeluar = genapkan(info.tinggi * skala);
            this.fpsKeluar = info.fps > 0
                    ? Math.min(FPS_MAKS, Math.max(1, info.fps)) : FPS_MAKS;
            this.sampleRateKeluar = jepit(info.sampleRateAudio,
                    8000, SAMPLE_RATE_MAKS);
            this.kanalKeluar = jepit(info.kanalAudio, 1, 2);
            this.sampleRateMasuk = info.sampleRateAudio;
            this.kanalMasuk = Math.max(1, info.kanalAudio);
            // 2 = AudioFormat.ENCODING_PCM_16BIT (bawaan decoder).
            this.encodingPcmMasuk = 2;
        }

        long jalankan() throws Exception {
            try {
                siapkanCodec();
                long kemajuanTerakhir = System.nanoTime();
                while (!encoderVideoSelesai
                        || (pakaiAudio && !encoderAudioSelesai)) {
                    boolean maju = false;
                    // Beberapa putaran per tahap supaya antrean codec
                    // tidak menumpuk, tanpa membuat tahap lain kelaparan.
                    for (int i = 0; i < 4 && beriMakanDecoderVideo(); i++) {
                        maju = true;
                    }
                    for (int i = 0; i < 4 && kurasDecoderVideo(); i++) {
                        maju = true;
                    }
                    for (int i = 0; i < 4
                            && kurasEncoder(encoderVideo, false); i++) {
                        maju = true;
                    }
                    if (pakaiAudio) {
                        for (int i = 0; i < 4
                                && beriMakanDecoderAudio(); i++) {
                            maju = true;
                        }
                        for (int i = 0; i < 4 && kurasDecoderAudio(); i++) {
                            maju = true;
                        }
                        for (int i = 0; i < 4
                                && beriMakanEncoderAudio(); i++) {
                            maju = true;
                        }
                        for (int i = 0; i < 4
                                && kurasEncoder(encoderAudio, true); i++) {
                            maju = true;
                        }
                    }
                    if (maju) {
                        kemajuanTerakhir = System.nanoTime();
                    } else {
                        if (System.nanoTime() - kemajuanTerakhir
                                > BATAS_MACET_NS) {
                            throw new Exception(
                                    "Codec video tidak merespons");
                        }
                        Thread.sleep(2);
                    }
                }
                if (sampelVideo == 0) {
                    throw new Exception(
                            "Decode video gagal: tidak ada frame hasil");
                }
                if (!muxerMulai) {
                    throw new Exception(
                            "Encoder tidak menghasilkan format keluaran");
                }
                muxer.stop();
                muxerMulai = false;
                return ptsTerbesarUs / 1000;
            } finally {
                tutupSemua();
            }
        }

        private void siapkanCodec() throws Exception {
            muxer = new MediaMuxer(keluar.getAbsolutePath(),
                    MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            if (info.rotasi != 0) muxer.setOrientationHint(info.rotasi);

            extractorVideo = new MediaExtractor();
            extractorVideo.setDataSource(masuk.getAbsolutePath());
            extractorVideo.selectTrack(info.indeksVideo);

            encoderVideo = buatEncoderVideo(pakaiProfil);
            // permukaan sudah dibuat di buatEncoderVideo.
            encoderVideo.start();

            // Buffer masukan decoder harus muat satu sampel terbesar
            // (keyframe 4K bisa beberapa MB).
            int perlu = (int) Math.min(16L * 1024 * 1024,
                    Math.max(1024L * 1024,
                            (long) info.lebar * info.tinggi));
            if (ambilInt(info.formatVideo,
                    MediaFormat.KEY_MAX_INPUT_SIZE, 0) < perlu) {
                info.formatVideo.setInteger(
                        MediaFormat.KEY_MAX_INPUT_SIZE, perlu);
            }
            try {
                decoderVideo = MediaCodec.createDecoderByType(
                        info.mimeVideo);
            } catch (Exception e) {
                throw new Exception("Decoder tidak tersedia untuk "
                        + info.mimeVideo, e);
            }
            if (info.formatVideo.containsKey(MediaFormat.KEY_ROTATION)) {
                // Cegah rotasi ganda: decoder meng-encode frame mentah,
                // orientasi disampaikan lewat hint muxer saja.
                info.formatVideo.setInteger(MediaFormat.KEY_ROTATION, 0);
            }
            decoderVideo.configure(info.formatVideo, permukaan, null, 0);
            decoderVideo.start();

            if (pakaiAudio) {
                extractorAudio = new MediaExtractor();
                extractorAudio.setDataSource(masuk.getAbsolutePath());
                extractorAudio.selectTrack(info.indeksAudio);

                MediaFormat formatAac = MediaFormat.createAudioFormat(
                        MIME_AUDIO, sampleRateKeluar, kanalKeluar);
                formatAac.setInteger(MediaFormat.KEY_BIT_RATE,
                        BITRATE_AUDIO);
                formatAac.setInteger(MediaFormat.KEY_AAC_PROFILE,
                        MediaCodecInfo.CodecProfileLevel.AACObjectLC);
                formatAac.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16384);
                encoderAudio = MediaCodec.createEncoderByType(MIME_AUDIO);
                encoderAudio.configure(formatAac, null, null,
                        MediaCodec.CONFIGURE_FLAG_ENCODE);
                encoderAudio.start();

                if (ambilInt(info.formatAudio,
                        MediaFormat.KEY_MAX_INPUT_SIZE, 0) < 65536) {
                    info.formatAudio.setInteger(
                            MediaFormat.KEY_MAX_INPUT_SIZE, 65536);
                }
                try {
                    decoderAudio = MediaCodec.createDecoderByType(
                            info.mimeAudio);
                } catch (Exception e) {
                    throw new Exception("Decoder audio tidak tersedia untuk "
                            + info.mimeAudio, e);
                }
                decoderAudio.configure(info.formatAudio, null, null, 0);
                decoderAudio.start();
            }
        }

        /**
         * Buat + configure encoder H.264 dan permukaan masukannya.
         * Bila profil Baseline ditolak encoder, ulangi tanpa profil.
         */
        private MediaCodec buatEncoderVideo(boolean denganProfil)
                throws Exception {
            try {
                return buatEncoderVideoSekali(denganProfil);
            } catch (Exception e) {
                if (!denganProfil) throw e;
                return buatEncoderVideoSekali(false);
            }
        }

        private MediaCodec buatEncoderVideoSekali(boolean denganProfil)
                throws Exception {
            MediaFormat format = MediaFormat.createVideoFormat(MIME_VIDEO,
                    lebarKeluar, tinggiKeluar);
            format.setInteger(MediaFormat.KEY_COLOR_FORMAT,
                    MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface);
            // ~2,5 Mbps pada 720p, diskalakan menurut jumlah piksel.
            long bitrate = jepit(
                    (long) lebarKeluar * tinggiKeluar * 27 / 10,
                    800000, 4000000);
            if (batasBytes > 0) {
                // v0.1.0-beta: bitrate juga dibatasi anggaran ukuran
                // hasil, supaya rekaman 60 detik penuh sesudah
                // konversi muat 20 MB (dulu kamera yang dihentikan
                // di sekitar 50 detik oleh batas ukuran 20 MB).
                // Anggaran memakai 92% batas untuk cadangan overhead
                // wadah + melesetnya encoder; audio ikut dihitung.
                long durasiMs = info.durasiMs > 0
                        ? Math.min(batasMs, info.durasiMs) : batasMs;
                double detik = Math.max(1.0, durasiMs / 1000.0);
                long anggaranBps = (long) (batasBytes * 8.0 * 0.92
                        / detik);
                long batasVideoBps = anggaranBps
                        - (pakaiAudio ? BITRATE_AUDIO : 0);
                bitrate = Math.min(bitrate,
                        Math.max(300000L, batasVideoBps));
            }
            if (faktorBitrate < 1.0) {
                bitrate = Math.max(200000L,
                        (long) (bitrate * faktorBitrate));
            }
            format.setInteger(MediaFormat.KEY_BIT_RATE, (int) bitrate);
            format.setInteger(MediaFormat.KEY_FRAME_RATE, fpsKeluar);
            // Kunci string literal: konstanta KEY_I_FRAME_INTERVAL baru
            // ada sejak API 25, kuncinya sendiri dikenali encoder lama.
            format.setInteger("i-frame-interval", 2);
            if (denganProfil) {
                format.setInteger(MediaFormat.KEY_PROFILE,
                        MediaCodecInfo.CodecProfileLevel
                                .AVCProfileBaseline);
                format.setInteger(MediaFormat.KEY_LEVEL,
                        MediaCodecInfo.CodecProfileLevel.AVCLevel41);
            }
            MediaCodec encoder = MediaCodec.createEncoderByType(MIME_VIDEO);
            Surface surf = null;
            try {
                encoder.configure(format, null, null,
                        MediaCodec.CONFIGURE_FLAG_ENCODE);
                surf = encoder.createInputSurface();
            } catch (Exception e) {
                if (surf != null) {
                    try { surf.release(); } catch (Exception diabaikan) {}
                }
                try { encoder.release(); } catch (Exception diabaikan) {}
                throw e;
            }
            permukaan = surf;
            return encoder;
        }

        // --- video: extractor -> decoder ---

        private boolean beriMakanDecoderVideo() {
            if (masukanVideoEos || encoderVideoEosDisinyalkan) return false;
            int indeks = decoderVideo.dequeueInputBuffer(0);
            if (indeks < 0) return false;
            ByteBuffer buffer = decoderVideo.getInputBuffer(indeks);
            if (buffer == null) return false;
            buffer.clear();
            int trek = extractorVideo.getSampleTrackIndex();
            long ptsUs = extractorVideo.getSampleTime();
            // Frame referensi (P/I) ber-pts sedikit melewati batas masih
            // diberi makan supaya frame B sebelum batas bisa di-decode;
            // yang di-render tetap hanya pts <= batas (kurasDecoderVideo).
            if (trek < 0 || ptsUs > batasUs + 1000000L) {
                decoderVideo.queueInputBuffer(indeks, 0, 0, 0,
                        MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                masukanVideoEos = true;
                return true;
            }
            int ukuran = extractorVideo.readSampleData(buffer, 0);
            if (ukuran < 0) {
                decoderVideo.queueInputBuffer(indeks, 0, 0, 0,
                        MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                masukanVideoEos = true;
                return true;
            }
            decoderVideo.queueInputBuffer(indeks, 0, ukuran,
                    Math.max(0, ptsUs), 0);
            extractorVideo.advance();
            return true;
        }

        // --- video: decoder -> Surface encoder ---

        private boolean kurasDecoderVideo() {
            if (decoderVideoEos) return false;
            int indeks = decoderVideo.dequeueOutputBuffer(bufferInfo, 0);
            if (indeks == MediaCodec.INFO_TRY_AGAIN_LATER) return false;
            if (indeks == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED
                    || indeks == MediaCodec.INFO_OUTPUT_BUFFERS_CHANGED) {
                return true;
            }
            if (indeks < 0) return false;
            long ptsUs = bufferInfo.presentationTimeUs;
            boolean eos = (bufferInfo.flags
                    & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
            boolean render = false;
            boolean lewatBatas = ptsUs > batasUs;
            if (!lewatBatas && ptsUs >= 0
                    && (bufferInfo.size > 0 || !eos)) {
                // Batasi 30 fps: frame yang terlalu rapat dibuang
                // (mis. sumber 60 fps menjadi selang-seling).
                long jarakMinUs = 1000000L / FPS_MAKS - 2000;
                if (ptsRenderTerakhirUs < 0
                        || ptsUs - ptsRenderTerakhirUs >= jarakMinUs) {
                    render = true;
                    ptsRenderTerakhirUs = ptsUs;
                    ptsTerbesarUs = Math.max(ptsTerbesarUs, ptsUs);
                }
            }
            decoderVideo.releaseOutputBuffer(indeks, render);
            if (eos || lewatBatas) {
                decoderVideoEos = true;
                sinyalEosEncoderVideo();
            }
            return true;
        }

        private void sinyalEosEncoderVideo() {
            if (!encoderVideoEosDisinyalkan) {
                encoderVideoEosDisinyalkan = true;
                masukanVideoEos = true;
                encoderVideo.signalEndOfInputStream();
            }
        }

        // --- audio: extractor -> decoder -> PCM -> encoder ---

        private boolean beriMakanDecoderAudio() {
            if (masukanAudioEos) return false;
            int indeks = decoderAudio.dequeueInputBuffer(0);
            if (indeks < 0) return false;
            ByteBuffer buffer = decoderAudio.getInputBuffer(indeks);
            if (buffer == null) return false;
            buffer.clear();
            int trek = extractorAudio.getSampleTrackIndex();
            long ptsUs = extractorAudio.getSampleTime();
            if (trek < 0 || ptsUs > batasUs) {
                decoderAudio.queueInputBuffer(indeks, 0, 0, 0,
                        MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                masukanAudioEos = true;
                return true;
            }
            int ukuran = extractorAudio.readSampleData(buffer, 0);
            if (ukuran < 0) {
                decoderAudio.queueInputBuffer(indeks, 0, 0, 0,
                        MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                masukanAudioEos = true;
                return true;
            }
            decoderAudio.queueInputBuffer(indeks, 0, ukuran,
                    Math.max(0, ptsUs), 0);
            extractorAudio.advance();
            return true;
        }

        private boolean kurasDecoderAudio() {
            // Tekanan balik: PCM sebelumnya harus habis dulu ke encoder.
            if (decoderAudioEos || pcmTertunda != null) return false;
            int indeks = decoderAudio.dequeueOutputBuffer(bufferInfo, 0);
            if (indeks == MediaCodec.INFO_TRY_AGAIN_LATER) return false;
            if (indeks == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                MediaFormat format = decoderAudio.getOutputFormat();
                sampleRateMasuk = ambilInt(format,
                        MediaFormat.KEY_SAMPLE_RATE, sampleRateMasuk);
                kanalMasuk = Math.max(1, ambilInt(format,
                        MediaFormat.KEY_CHANNEL_COUNT, kanalMasuk));
                encodingPcmMasuk = ambilInt(format,
                        MediaFormat.KEY_PCM_ENCODING, encodingPcmMasuk);
                return true;
            }
            if (indeks == MediaCodec.INFO_OUTPUT_BUFFERS_CHANGED) {
                return true;
            }
            if (indeks < 0) return false;
            boolean eos = (bufferInfo.flags
                    & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
            long ptsUs = Math.max(0, bufferInfo.presentationTimeUs);
            if (bufferInfo.size > 0 && ptsUs <= batasUs) {
                ByteBuffer buffer = decoderAudio.getOutputBuffer(indeks);
                if (buffer != null) {
                    byte[] pcm = konversiPcm(buffer, bufferInfo, ptsUs);
                    if (pcm.length > 0) {
                        pcmTertunda = new PcmTertunda(pcm, ptsUs);
                        ptsAudioTerakhirUs = ptsUs;
                    }
                }
            }
            decoderAudio.releaseOutputBuffer(indeks, false);
            if (eos || bufferInfo.presentationTimeUs > batasUs) {
                decoderAudioEos = true;
                masukanAudioEos = true;
                encoderAudioEosPerlu = true;
            }
            return true;
        }

        private boolean beriMakanEncoderAudio() {
            if (encoderAudioEosTerantre) return false;
            if (pcmTertunda == null && !encoderAudioEosPerlu) return false;
            int indeks = encoderAudio.dequeueInputBuffer(0);
            if (indeks < 0) return false;
            ByteBuffer buffer = encoderAudio.getInputBuffer(indeks);
            if (buffer == null) return false;
            buffer.clear();
            if (pcmTertunda == null) {
                encoderAudio.queueInputBuffer(indeks, 0, 0,
                        ptsAudioTerakhirUs,
                        MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                encoderAudioEosTerantre = true;
                return true;
            }
            int ukuranFrame = kanalKeluar * 2;
            int sisa = pcmTertunda.data.length - pcmTertunda.offset;
            int potong = Math.min(sisa, buffer.capacity());
            potong -= potong % ukuranFrame;
            if (potong <= 0) {
                throw new IllegalStateException(
                        "Buffer masukan encoder audio terlalu kecil");
            }
            long ptsUs = pcmTertunda.ptsUs
                    + (long) (pcmTertunda.offset / ukuranFrame)
                            * 1000000L / sampleRateKeluar;
            buffer.put(pcmTertunda.data, pcmTertunda.offset, potong);
            encoderAudio.queueInputBuffer(indeks, 0, potong, ptsUs, 0);
            pcmTertunda.offset += potong;
            if (pcmTertunda.offset >= pcmTertunda.data.length) {
                pcmTertunda = null;
            }
            return true;
        }

        /**
         * PCM decoder (16-bit/float, kanal/sample-rate sumber) menjadi
         * PCM 16-bit sesuai encoder: downmix ke maks 2 kanal dan
         * resample linear bila sample rate di luar 8000..48000.
         * Dipotong supaya tidak melewati batasUs.
         */
        private byte[] konversiPcm(ByteBuffer buffer,
                MediaCodec.BufferInfo info, long ptsUs) {
            boolean floatPcm = encodingPcmMasuk == 4; // ENCODING_PCM_FLOAT
            int bytePerSampel = floatPcm ? 4 : 2;
            int ukuranFrameMasuk = kanalMasuk * bytePerSampel;
            int frameMasuk = info.size / ukuranFrameMasuk;
            if (frameMasuk <= 0) return new byte[0];
            int srMasuk = sampleRateMasuk > 0
                    ? sampleRateMasuk : sampleRateKeluar;
            long frameMaks = (batasUs - ptsUs) * sampleRateKeluar
                    / 1000000L + sampleRateKeluar / 10;
            int frameKeluar = (int) Math.min(frameMaks,
                    Math.round((double) frameMasuk * sampleRateKeluar
                            / srMasuk));
            if (frameKeluar <= 0) return new byte[0];

            ByteBuffer masuk = buffer.duplicate();
            masuk.order(ByteOrder.LITTLE_ENDIAN);
            masuk.position(info.offset);
            masuk.limit(info.offset + frameMasuk * ukuranFrameMasuk);
            byte[] hasil = new byte[frameKeluar * kanalKeluar * 2];
            for (int i = 0; i < frameKeluar; i++) {
                double posisi = (double) i * srMasuk / sampleRateKeluar;
                int f0 = Math.min(frameMasuk - 1, (int) posisi);
                int f1 = Math.min(frameMasuk - 1, f0 + 1);
                double pecahan = posisi - f0;
                for (int k = 0; k < kanalKeluar; k++) {
                    double v0 = sampelPcm(masuk, f0, k, bytePerSampel,
                            floatPcm);
                    double v1 = sampelPcm(masuk, f1, k, bytePerSampel,
                            floatPcm);
                    double v = v0 + (v1 - v0) * pecahan;
                    int nilai = (int) Math.round(
                            Math.max(-1.0, Math.min(1.0, v)) * 32767);
                    int o = (i * kanalKeluar + k) * 2;
                    hasil[o] = (byte) (nilai & 0xff);
                    hasil[o + 1] = (byte) ((nilai >> 8) & 0xff);
                }
            }
            return hasil;
        }

        /** Satu sampel ternormalisasi -1..1; kanal berlebih di-downmix. */
        private double sampelPcm(ByteBuffer buffer, int frame, int kanal,
                int bytePerSampel, boolean floatPcm) {
            if (kanalKeluar == 1 && kanalMasuk > 1) {
                double jumlah = 0;
                for (int k = 0; k < kanalMasuk; k++) {
                    jumlah += sampelMentah(buffer, frame, k,
                            bytePerSampel, floatPcm);
                }
                return jumlah / kanalMasuk;
            }
            int k = Math.min(kanal, kanalMasuk - 1);
            return sampelMentah(buffer, frame, k, bytePerSampel, floatPcm);
        }

        private double sampelMentah(ByteBuffer buffer, int frame, int kanal,
                int bytePerSampel, boolean floatPcm) {
            int posisi = (frame * kanalMasuk + kanal) * bytePerSampel;
            if (floatPcm) return buffer.getFloat(posisi);
            return buffer.getShort(posisi) / 32768.0;
        }

        // --- encoder -> muxer (video dan audio) ---

        private boolean kurasEncoder(MediaCodec encoder, boolean audio) {
            if (audio ? encoderAudioSelesai : encoderVideoSelesai) {
                return false;
            }
            int indeks = encoder.dequeueOutputBuffer(bufferInfo, 0);
            if (indeks == MediaCodec.INFO_TRY_AGAIN_LATER) return false;
            if (indeks == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                // Format encoder (berisi csd) baru diketahui sekarang;
                // muxer baru bisa dimulai setelah kedua trek terdaftar.
                if (audio) {
                    if (trekAudio < 0) {
                        trekAudio = muxer.addTrack(
                                encoder.getOutputFormat());
                    }
                } else if (trekVideo < 0) {
                    trekVideo = muxer.addTrack(encoder.getOutputFormat());
                }
                mulaiMuxerBilaSiap();
                return true;
            }
            if (indeks == MediaCodec.INFO_OUTPUT_BUFFERS_CHANGED) {
                return true;
            }
            if (indeks < 0) return false;
            boolean eos = (bufferInfo.flags
                    & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
            boolean konfigurasi = (bufferInfo.flags
                    & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0;
            // Sampel konfigurasi codec tidak ditulis: csd-nya sudah ada
            // di format trek yang didaftarkan ke muxer.
            if (bufferInfo.size > 0 && !konfigurasi) {
                ByteBuffer buffer = encoder.getOutputBuffer(indeks);
                if (buffer != null) {
                    tulisKeMuxer(audio, buffer, bufferInfo);
                    if (!audio) sampelVideo++;
                    ptsTerbesarUs = Math.max(ptsTerbesarUs,
                            bufferInfo.presentationTimeUs);
                }
            }
            encoder.releaseOutputBuffer(indeks, false);
            if (eos) {
                if (audio) {
                    encoderAudioSelesai = true;
                    // Audio habis tanpa pernah memberi format/sampel:
                    // mulai muxer tanpa trek audio daripada gagal.
                    mulaiMuxerBilaSiap();
                } else {
                    encoderVideoSelesai = true;
                }
            }
            return true;
        }

        private void mulaiMuxerBilaSiap() {
            if (muxerMulai || trekVideo < 0
                    || (pakaiAudio && trekAudio < 0
                            && !encoderAudioSelesai)) {
                return;
            }
            muxer.start();
            muxerMulai = true;
            // Sampel yang datang sebelum muxer siap ditulis terurut pts
            // supaya kedua trek tetap selang-seling wajar.
            Collections.sort(tertunda, new Comparator<SampelTertunda>() {
                @Override
                public int compare(SampelTertunda a, SampelTertunda b) {
                    return a.ptsUs < b.ptsUs ? -1
                            : (a.ptsUs == b.ptsUs ? 0 : 1);
                }
            });
            for (SampelTertunda s : tertunda) {
                int trek = s.audio ? trekAudio : trekVideo;
                if (trek >= 0) {
                    tulisLangsung(trek, s.data, s.ptsUs, s.flags);
                }
            }
            tertunda.clear();
        }

        private void tulisKeMuxer(boolean audio, ByteBuffer buffer,
                MediaCodec.BufferInfo info) {
            ByteBuffer salinan = buffer.duplicate();
            salinan.position(info.offset);
            salinan.limit(info.offset + info.size);
            byte[] data = new byte[info.size];
            salinan.get(data);
            int flags = info.flags & MediaCodec.BUFFER_FLAG_KEY_FRAME;
            long ptsUs = Math.max(0, info.presentationTimeUs);
            if (!muxerMulai) {
                tertunda.add(new SampelTertunda(audio, data, ptsUs, flags));
            } else {
                int trek = audio ? trekAudio : trekVideo;
                if (trek >= 0) tulisLangsung(trek, data, ptsUs, flags);
            }
        }

        private void tulisLangsung(int trek, byte[] data, long ptsUs,
                int flags) {
            // Salin ke buffer direct baru dengan offset 0 supaya tidak
            // ada tafsir ganda soal posisi/offset buffer encoder.
            ByteBuffer buffer = ByteBuffer.allocateDirect(data.length);
            buffer.put(data);
            buffer.position(0);
            MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
            info.offset = 0;
            info.size = data.length;
            info.presentationTimeUs = ptsUs;
            info.flags = flags;
            muxer.writeSampleData(trek, buffer, info);
        }

        private void tutupSemua() {
            tutupCodec(decoderVideo);
            tutupCodec(encoderVideo);
            tutupCodec(decoderAudio);
            tutupCodec(encoderAudio);
            if (permukaan != null) {
                try { permukaan.release(); } catch (Exception diabaikan) {}
            }
            if (muxer != null) {
                try { muxer.release(); } catch (Exception diabaikan) {}
            }
            if (extractorVideo != null) {
                try { extractorVideo.release(); }
                catch (Exception diabaikan) {}
            }
            if (extractorAudio != null) {
                try { extractorAudio.release(); }
                catch (Exception diabaikan) {}
            }
        }

        private void tutupCodec(MediaCodec codec) {
            if (codec == null) return;
            try { codec.stop(); } catch (Exception diabaikan) {}
            try { codec.release(); } catch (Exception diabaikan) {}
        }
    }

    // ------------------------------------------------------------------
    // Faststart: pindah kotak moov ke depan (algoritma qt-faststart)
    // ------------------------------------------------------------------

    private static final class Kotak {
        final long offset;
        final long ukuran;
        final int ukuranHeader;
        final String tipe;

        Kotak(long offset, long ukuran, int ukuranHeader, String tipe) {
            this.offset = offset;
            this.ukuran = ukuran;
            this.ukuranHeader = ukuranHeader;
            this.tipe = tipe;
        }
    }

    /**
     * Kembalikan berkas dengan moov di depan. Kegagalan apa pun (kotak
     * tidak dikenal, moov terlalu besar, offset stco meluap 32-bit,
     * banyak mdat, IO) menghasilkan berkas asal apa adanya.
     */
    private static File faststartAman(File berkas, File dirKeluar) {
        File sementara = null;
        try {
            List<Kotak> kotak = bacaKotakAtas(berkas);
            Kotak moov = null;
            Kotak mdat = null;
            int jumlahMdat = 0;
            for (Kotak k : kotak) {
                if ("moov".equals(k.tipe)) {
                    if (moov != null) return berkas;
                    moov = k;
                } else if ("mdat".equals(k.tipe)) {
                    jumlahMdat++;
                    if (mdat == null) mdat = k;
                }
            }
            if (moov == null || mdat == null || jumlahMdat != 1) {
                return berkas;
            }
            if (moov.offset < mdat.offset) return berkas; // sudah di depan
            if (moov.ukuran > 64L * 1024 * 1024) return berkas;

            // Susunan baru: ftyp (bila pertama), moov, lalu sisanya
            // dengan urutan asal. Hitung posisi baru mdat untuk selisih
            // offset chunk.
            List<Kotak> urutan = new ArrayList<Kotak>();
            Kotak ftyp = !kotak.isEmpty()
                    && "ftyp".equals(kotak.get(0).tipe)
                    ? kotak.get(0) : null;
            if (ftyp != null) urutan.add(ftyp);
            urutan.add(moov);
            for (Kotak k : kotak) {
                if (k != ftyp && k != moov) urutan.add(k);
            }
            long posisi = 0;
            long mdatBaru = -1;
            for (Kotak k : urutan) {
                if (k == mdat) mdatBaru = posisi;
                posisi += k.ukuran;
            }
            long selisih = mdatBaru - mdat.offset;

            byte[] isiMoov = new byte[(int) moov.ukuran];
            RandomAccessFile asal = new RandomAccessFile(berkas, "r");
            try {
                asal.seek(moov.offset);
                asal.readFully(isiMoov);
                sesuaikanOffsetChunk(isiMoov, 0, isiMoov.length, selisih);

                sementara = berkasSementara(dirKeluar);
                FileOutputStream keluar =
                        new FileOutputStream(sementara);
                try {
                    byte[] penyangga = new byte[65536];
                    for (Kotak k : urutan) {
                        if (k == moov) {
                            keluar.write(isiMoov);
                        } else {
                            asal.seek(k.offset);
                            long sisa = k.ukuran;
                            while (sisa > 0) {
                                int baca = asal.read(penyangga, 0,
                                        (int) Math.min(penyangga.length,
                                                sisa));
                                if (baca < 0) {
                                    throw new IOException(
                                            "Berkas terpotong");
                                }
                                keluar.write(penyangga, 0, baca);
                                sisa -= baca;
                            }
                        }
                    }
                } finally {
                    keluar.close();
                }
            } finally {
                asal.close();
            }
            if (sementara.length() != berkas.length()) {
                hapusDiam(sementara);
                return berkas;
            }
            // Ganti berkas asal dengan hasil faststart; bila rename
            // gagal, berkas sementara itu sendiri yang dipakai.
            if (berkas.delete() && sementara.renameTo(berkas)) {
                return berkas;
            }
            hapusDiam(berkas);
            return sementara;
        } catch (Exception e) {
            hapusDiam(sementara);
            return berkas;
        }
    }

    private static List<Kotak> bacaKotakAtas(File berkas)
            throws IOException {
        List<Kotak> hasil = new ArrayList<Kotak>();
        RandomAccessFile raf = new RandomAccessFile(berkas, "r");
        try {
            long panjang = raf.length();
            long offset = 0;
            byte[] header = new byte[16];
            while (offset + 8 <= panjang) {
                raf.seek(offset);
                raf.readFully(header, 0, 8);
                long ukuran = bacaU32(header, 0);
                String tipe = new String(header, 4, 4, "US-ASCII");
                int ukuranHeader = 8;
                if (ukuran == 1) {
                    raf.readFully(header, 8, 8);
                    ukuran = bacaU64(header, 8);
                    ukuranHeader = 16;
                } else if (ukuran == 0) {
                    ukuran = panjang - offset;
                }
                if (ukuran < ukuranHeader
                        || offset + ukuran > panjang) {
                    throw new IOException("Kotak MP4 tidak valid: " + tipe);
                }
                hasil.add(new Kotak(offset, ukuran, ukuranHeader, tipe));
                offset += ukuran;
            }
            if (hasil.isEmpty() || offset != panjang) {
                throw new IOException("Struktur MP4 tidak utuh");
            }
            return hasil;
        } finally {
            raf.close();
        }
    }

    /**
     * Geser semua entri stco (32-bit) dan co64 (64-bit) di dalam moov
     * sebesar selisih posisi mdat. Kotak wadah ditelusuri rekursif.
     */
    private static void sesuaikanOffsetChunk(byte[] data, int mulai,
            int akhir, long selisih) throws IOException {
        int offset = mulai;
        while (offset + 8 <= akhir) {
            long ukuran = bacaU32(data, offset);
            String tipe = new String(data, offset + 4, 4, "US-ASCII");
            int ukuranHeader = 8;
            if (ukuran == 1) {
                if (offset + 16 > akhir) {
                    throw new IOException("Kotak moov rusak");
                }
                ukuran = bacaU64(data, offset + 8);
                ukuranHeader = 16;
            } else if (ukuran == 0) {
                ukuran = akhir - offset;
            }
            if (ukuran < ukuranHeader || offset + ukuran > akhir) {
                throw new IOException("Kotak moov rusak: " + tipe);
            }
            int isi = offset + ukuranHeader;
            int isiAkhir = (int) (offset + ukuran);
            if ("stco".equals(tipe) || "co64".equals(tipe)) {
                boolean lebar64 = "co64".equals(tipe);
                if (isi + 8 > isiAkhir) {
                    throw new IOException("Kotak " + tipe + " rusak");
                }
                long jumlah = bacaU32(data, isi + 4);
                int bytePerEntri = lebar64 ? 8 : 4;
                if (jumlah > (isiAkhir - isi - 8) / bytePerEntri) {
                    throw new IOException("Kotak " + tipe + " rusak");
                }
                for (long i = 0; i < jumlah; i++) {
                    int posisi = isi + 8 + (int) i * bytePerEntri;
                    if (lebar64) {
                        long baru = bacaU64(data, posisi) + selisih;
                        if (baru < 0) {
                            throw new IOException("Offset co64 tidak valid");
                        }
                        tulisU64(data, posisi, baru);
                    } else {
                        long baru = bacaU32(data, posisi) + selisih;
                        if (baru < 0 || baru > 0xffffffffL) {
                            // Meluap 32-bit: batalkan faststart, berkas
                            // asal tetap dipakai (lihat faststartAman).
                            throw new IOException("Offset stco meluap");
                        }
                        tulisU32(data, posisi, baru);
                    }
                }
            } else if (kotakWadah(tipe)) {
                // meta diawali version/flags 4 byte sebelum anak-anaknya.
                int anakMulai = "meta".equals(tipe) ? isi + 4 : isi;
                if (anakMulai <= isiAkhir) {
                    sesuaikanOffsetChunk(data, anakMulai, isiAkhir, selisih);
                }
            }
            offset += (int) ukuran;
        }
    }

    private static boolean kotakWadah(String tipe) {
        return "moov".equals(tipe) || "trak".equals(tipe)
                || "mdia".equals(tipe) || "minf".equals(tipe)
                || "stbl".equals(tipe) || "edts".equals(tipe)
                || "dinf".equals(tipe) || "udta".equals(tipe)
                || "meta".equals(tipe);
    }

    private static long bacaU32(byte[] data, int offset) {
        return ((long) (data[offset] & 0xff) << 24)
                | ((long) (data[offset + 1] & 0xff) << 16)
                | ((long) (data[offset + 2] & 0xff) << 8)
                | (data[offset + 3] & 0xff);
    }

    private static long bacaU64(byte[] data, int offset) {
        return (bacaU32(data, offset) << 32) | bacaU32(data, offset + 4);
    }

    private static void tulisU32(byte[] data, int offset, long nilai) {
        data[offset] = (byte) (nilai >> 24);
        data[offset + 1] = (byte) (nilai >> 16);
        data[offset + 2] = (byte) (nilai >> 8);
        data[offset + 3] = (byte) nilai;
    }

    private static void tulisU64(byte[] data, int offset, long nilai) {
        tulisU32(data, offset, nilai >> 32);
        tulisU32(data, offset + 4, nilai);
    }

    // ------------------------------------------------------------------
    // Pembantu kecil
    // ------------------------------------------------------------------

    private static File berkasSementara(File dir) {
        return new File(dir, "wargaku-video-sementara-"
                + System.currentTimeMillis() + "-"
                + (System.nanoTime() & 0xfffff) + ".mp4");
    }

    private static void hapusDiam(File berkas) {
        if (berkas != null) {
            try { berkas.delete(); } catch (Exception diabaikan) {}
        }
    }

    private static int genapkan(double nilai) {
        int v = (int) Math.floor(nilai);
        if (v % 2 != 0) v--;
        return Math.max(2, v);
    }

    private static int jepit(long nilai, long min, long maks) {
        return (int) Math.max(min, Math.min(maks, nilai));
    }

    private static int ambilInt(MediaFormat format, String kunci,
            int bawaan) {
        try {
            if (format != null && format.containsKey(kunci)) {
                return format.getInteger(kunci);
            }
        } catch (Exception diabaikan) {
        }
        return bawaan;
    }

    private static long ambilLong(MediaFormat format, String kunci,
            long bawaan) {
        try {
            if (format != null && format.containsKey(kunci)) {
                return format.getLong(kunci);
            }
        } catch (Exception diabaikan) {
        }
        return bawaan;
    }

    private static int ambilFps(MediaFormat format) {
        try {
            if (format != null
                    && format.containsKey(MediaFormat.KEY_FRAME_RATE)) {
                try {
                    return format.getInteger(MediaFormat.KEY_FRAME_RATE);
                } catch (ClassCastException e) {
                    return Math.round(format.getFloat(
                            MediaFormat.KEY_FRAME_RATE));
                }
            }
        } catch (Exception diabaikan) {
        }
        return 0;
    }

    private static int parseIntAman(String teks) {
        try {
            return teks == null ? 0 : Integer.parseInt(teks.trim());
        } catch (Exception e) {
            return 0;
        }
    }
}
