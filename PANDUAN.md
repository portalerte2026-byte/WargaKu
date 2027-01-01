# WargaKu — Panduan Membuat APK

Dokumen ini adalah panduan membangun aplikasi **WargaKu** dari
source code sampai menjadi APK siap dibagikan, lengkap dengan
server, notifikasi, dan cara menerbitkan pembaruan. Baca dokumen
ini dulu sebelum mengubah atau membangun apa pun.

## 1. Apa itu WargaKu

WargaKu adalah aplikasi administrasi RT (rukun tetangga) untuk
Android: kas dan iuran, tabungan warga, jadwal ronda dan
jimpitan, kegiatan, laporan kondisi lingkungan, kabar/status
warga, polling, komentar, dan notifikasi push.

Prinsip dasarnya:

- **Satu APK umum untuk semua daerah.** Nama RT/RW, struktur
  jabatan, dan program tidak ditanam di aplikasi; semuanya
  diatur sendiri oleh tiap RT di dalam aplikasi.
- **Terdesentralisasi.** Setiap RT punya Google Sheet dan
  Apps Script **sendiri** sebagai server, dengan akun Google
  milik RT itu. URL server (`/exec`) **diisikan ke aplikasi**
  oleh pengurus, atau dipindai warga lewat QR undangan. Data
  tiap RT tinggal di Sheet RT itu sendiri.
- **Satu pengecualian terpusat:** relay notifikasi resmi milik
  pengembang (lihat bagian 8), karena satu APK hanya bisa
  terikat ke satu proyek Firebase.
- Warga tidak login dengan akun Google. Warga mendaftar dengan
  nama, nomor HP, dan PIN buatan sendiri, lalu menunggu
  persetujuan pengurus. Warga tanpa HP tetap terdaftar dan
  ikut program lewat Kartu QR cetak yang dipindai petugas.

Identitas aplikasi:

- Package: `com.wargaku.app`
- Min Android 7.0 (API 24), target API 34
- Ukuran APK sekitar 2,9 MB
- Firebase: proyek `wargaku-2027`
  (`app/google-services.json`)
- Repository pembaruan resmi:
  `github.com/portalerte2026-byte/WargaKu/releases`

## 2. Struktur proyek

```
wargaku/
  app/
    google-services.json            konfigurasi Firebase WargaKu
    src/main/
      AndroidManifest.xml
      assets/index.html             UI aplikasi (sumber utama)
      assets/lib/                   html5-qrcode + qrcode (ter-bundle)
      java/com/wargaku/app/
        MainActivity.java           WebView + jembatan native
        MyFirebaseMessagingService.java   penerima push FCM
      res/                          ikon, tema, file_paths
  web/index.html                    salinan UI untuk dibuka di browser
  server/
    Code.gs                         backend server RT (Apps Script)
    WargaKu-Relay.gs                backend relay notifikasi
    appsscript.json                 manifest Apps Script
  tests/                            pengujian otomatis (Node)
    mock-test.js                    tes backend + performa
    migration-test.js               tes migrasi sheet lama
    relay-test.js                   tes relay notifikasi
    ui-cache-test.js                tes cache UI antar profil RT
    ui-proses-test.js               tes UI, modal, anti dobel klik
  manual-build.py                   skrip membangun APK
  signing/
    wargaku.keystore                kunci penandatangan (RAHASIA)
    .keystore-password              kata sandi kunci (RAHASIA)
  PANDUAN.md                        dokumen ini
  PANDUAN-GITHUB.md                 panduan menerbitkan rilis GitHub
  RILIS.md                          templat catatan rilis
  build.gradle, settings.gradle     berkas Gradle pendamping
```

Catatan penting struktur:

- **UI tinggal di satu berkas** `app/src/main/assets/index.html`
  (HTML + CSS + JavaScript, bahasa Indonesia). Edit berkas itu.
  `web/index.html` adalah salinannya; `manual-build.py`
  menyalin assets ke `web/` setiap build, jadi keduanya selalu
  sama sesudah build.
- **Backend server RT** adalah satu berkas `server/Code.gs`.
  Salinan Code.gs yang sama **tertanam di dalam APK** (base64 di
  index.html) supaya pengurus bisa menyalinnya dari menu
  Panduan Setup di aplikasi. Setiap mengubah `server/Code.gs`,
  salinan tertanam wajib diperbarui pada build yang sama dan
  harus identik byte-per-byte.
- Kode relay (`server/WargaKu-Relay.gs`) **tidak pernah**
  ditanam di APK dan tidak ditawarkan untuk disalin pengurus.

## 3. Prasyarat membangun APK

- Python 3 untuk menjalankan `manual-build.py`.
- Node.js untuk menjalankan pengujian di `tests/`.
- Toolchain Android berisi:
  - JDK
  - Android SDK build-tools 34.0.0
  - Platform android-34
  - AAR dependensi Firebase di folder `deps`
- `app/google-services.json` proyek Firebase `wargaku-2027`
  dengan package `com.wargaku.app` harus ada; nilai Firebase
  digenerate menjadi resources saat build.
- Kunci signing di `signing/` (lihat bagian 5).

`manual-build.py` mencari toolchain berurutan dari variabel
lingkungan `$WARGAKU_TOOLCHAIN`, folder `./toolchain`, lalu
`../bini-syariah-fcm/toolchain` (toolchain bersama). Build
manual ini dipakai karena Gradle tidak bisa mengunduh
dependensi di lingkungan build saat ini; skrip menangani
penggabungan manifest AAR, nilai google-services, aapt2, javac,
d8, zipalign, dan apksigner. Berkas Gradle tetap disertakan
agar bisa kembali ke build normal bila lingkungan memungkinkan.

## 4. Cara membangun APK dari source

```bash
cd ~/workspace/wargaku

# 1. Jalankan semua pengujian dulu; jangan build bila ada yang gagal
node tests/mock-test.js
node tests/migration-test.js
node tests/relay-test.js
node tests/ui-cache-test.js
node tests/ui-proses-test.js

# 2. Bangun APK
python3 manual-build.py
```

Hasil build ada di folder `build-manual/` dengan nama
`WargaKu-v<versionName>.apk`. APK hasil build ditandatangani
dengan kunci di `signing/` dan siap dipasang menimpa versi lama
di HP warga tanpa kehilangan data dan login.

Sebelum membangun versi baru, naikkan versi (bagian 6) dan
pastikan salinan Code.gs tertanam identik dengan
`server/Code.gs` bila backend berubah.

## 5. Signing (kunci penandatangan)

- Keystore: `signing/wargaku.keystore`
- Alias: **`wargaku`**
- Kata sandi: tersimpan di berkas privat
  `signing/.keystore-password` (izin 600), atau bisa diberikan
  lewat variabel lingkungan `$WARGAKU_KEYSTORE_PASS`. Kata
  sandi alias sama dengan kata sandi keystore.
- Skrip build membaca kata sandi dari berkas itu; kata sandi
  tidak ditulis di kode, catatan, atau laporan mana pun.

Aturan kunci:

- **Semua versi WargaKu wajib memakai package dan kunci yang
  sama**, dengan versionCode yang naik, supaya update terpasang
  menimpa versi lama tanpa kehilangan data/login warga.
- Keystore dan kata sandinya **rahasia penuh**: jangan
  dibagikan, jangan diunggah ke GitHub atau tempat publik
  mana pun. Siapa pun yang memegang kunci ini bisa membuat APK
  palsu yang dianggap update resmi oleh HP warga.
- Simpan salinan cadangan paket source lengkap (termasuk
  `signing/`) di tempat aman milik pengembang. Bila kunci
  hilang, aplikasi tidak bisa lagi diperbarui menimpa versi
  lama; warga harus menghapus dan memasang ulang dari nol.

## 6. Menaikkan versi

Setiap rilis baru:

1. Naikkan `VERSION_CODE` (bilangan bulat, selalu naik) dan
   `VERSION_NAME` (format `X.Y.Z`) di `manual-build.py`.
2. Samakan teks versi di aplikasi (`app/src/main/assets/index.html`)
   dan `APP_VERSION` native di `MainActivity.java`.
3. Bila backend berubah, naikkan versi server di
   `server/Code.gs`, perbarui salinan Code.gs tertanam di
   index.html (beserta `CODE_GS_VERSI`, jumlah baris, dan
   ukurannya), dan pastikan migrasi sheet lama aman: kolom
   baru ditambah di ujung tabel, data lama tidak dihapus.
4. Jalankan semua pengujian, lalu build (bagian 4).
5. Verifikasi hasil (bagian 10), lalu terbitkan rilis GitHub
   (bagian 9) dengan catatan dari templat di `RILIS.md`.

## 7. Server RT (Code.gs) dan cara deploy

Setiap RT menjalankan servernya sendiri:

1. Pengurus menyiapkan akun Google khusus RT, membuat Google
   Sheet baru, lalu membuka **Extensions > Apps Script**.
2. Isi `server/Code.gs` ditempel menggantikan kode bawaan,
   lalu disimpan. Manifest pendamping `server/appsscript.json`
   bisa ditempel lewat Project Settings bila perlu.
3. **Deploy > New deployment > Web app**: Execute as **Me**,
   Who has access **Anyone**. URL berakhiran `/exec` adalah
   alamat server RT itu.
4. Di aplikasi: **Hubungkan RT**, tempel URL `/exec`, cek
   server, lalu daftar sebagai Ketua RT pertama segera, sebelum
   menyebarkan QR undangan ke warga.
5. Lengkapi identitas wilayah, jabatan dan hak akses, metode
   pembayaran, data warga, lalu bagikan QR undangan.

Panduan langkah demi langkah untuk pengurus sudah tertanam di
aplikasi sebagai menu **Panduan Setup** (bisa dibaca sebelum
login, tanpa internet), termasuk tombol **Salin Code.gs**.

Memperbarui server RT yang sudah berjalan:

1. Salin Code.gs terbaru dari Panduan Setup di APK terbaru.
2. Tempel di proyek Apps Script RT yang sama, menggantikan
   kode lama, lalu simpan.
3. **Deploy > Manage deployments > Edit > Version: New
   version > Deploy.** URL `/exec` tidak berubah; jangan
   membuat deployment baru.
4. Permintaan pertama menjalankan migrasi otomatis dan mungkin
   meminta persetujuan izin Google (Drive dan trigger harian);
   setujui bila diminta.

Keamanan server:

- Jangan membagikan Google Sheet database ke publik; isinya
  data warga, hash PIN, token perangkat, dan audit.
- Admin utama hanya bisa didaftarkan sekali per server.
- Hak akses mengikuti izin pada jabatan, bukan nama jabatan.
  Petugas penarik hanya melihat program tugasnya; warga hanya
  melihat datanya sendiri; nama penunggak hanya untuk
  pengurus berhak.
- Koreksi uang wajib alasan dan tercatat di audit; tidak ada
  hapus diam-diam.

## 8. Relay notifikasi

Notifikasi push dikirim lewat satu relay resmi milik
pengembang:

- Satu APK terikat ke satu proyek Firebase (`wargaku-2027`)
  sejak build, jadi hanya pemilik proyek itu yang bisa
  mengirim push ke HP warga. RT lain tidak bisa memakai
  Firebase sendiri tanpa APK varian terpisah.
- Relay adalah Apps Script Web App tersendiri
  (`server/WargaKu-Relay.gs`) plus sheet registri, dipasang
  **sekali** oleh pengembang di akun Google pemilik Firebase.
  Relay mengirim FCM HTTP v1 dengan token OAuth pemilik skrip,
  tanpa private key.
- URL relay resmi tertanam terkunci di aplikasi dan tidak
  ditampilkan ke pengguna. Pengurus RT tidak mengisi URL apa
  pun: notifikasi RT **aktif sendiri** begitu admin masuk,
  dan tombol Tes Notifikasi tersedia di aplikasi.
- Pengaman relay: tiap RT punya kunci rahasia sendiri yang
  hanya tinggal di server RT (di-hash di relay), token FCM
  terikat ke RT dan warga pemiliknya, relay menolak kiriman
  lintas RT, tidak ada broadcast global, penerima selalu
  daftar eksplisit, ada batas kiriman dan audit. Token dicabut
  saat warga keluar, nonaktif, atau pindah RT.
- Kode relay dan kuncinya tidak pernah dibagikan ke pengurus
  RT dan tidak diunggah ke GitHub.
- Prinsip notifikasi aplikasi: apa pun yang baru ada
  notifikasinya. Kejadian umum (laporan, status, komentar,
  polling, kegiatan) memberi tahu semua warga berakun aktif
  selain pelaku; kejadian pribadi (pendaftaran, lupa PIN,
  tagihan, tabungan) hanya pihak yang berkepentingan.
  Pendaftaran baru memberi tahu pengurus, dan persetujuan atau
  penolakan memberi tahu HP pendaftar.

## 9. Menerbitkan rilis GitHub

Pembaruan aplikasi dibagikan lewat GitHub Releases di
repository publik **portalerte2026-byte/WargaKu**. Aplikasi
memeriksa rilis terbaru saat dibuka (maksimal sekali per
6 jam) dan lewat tombol **Lainnya > Periksa Pembaruan**;
bila ada versi baru, banner dan notifikasi lokal muncul di HP
warga, ketuk Unduh membuka berkas APK. Aplikasi tidak pernah
mengunduh atau memasang diam-diam.

Langkah menerbitkan versi baru:

1. Build dan verifikasi APK (bagian 4 dan 10).
2. Di GitHub repository WargaKu, buka **Releases > Draft a
   new release**.
3. Tag: `vX.Y.Z` (huruf v kecil, tiga angka, sama dengan
   versionName). Judul: `WargaKu vX.Y.Z`.
4. Catatan rilis: salin templat dari `RILIS.md`, isi perubahan
   dengan bahasa sederhana. Tulis persis salah satu kalimat:
   `Deploy Code.gs baru diperlukan.` bila pengurus harus
   memperbarui server, atau `Tidak perlu deploy Code.gs.`
   bila cukup install APK. Kalimat pertama memicu pengingat
   deploy di aplikasi warga.
5. Lampirkan satu berkas aset `WargaKu-vX.Y.Z.apk`, lalu
   **Publish release**.

Link yang dibagikan ke warga (teks undangan WhatsApp dan
gambar QR Undangan di dalam aplikasi) harus link unduhan
langsung berkas APK, bentuknya
`https://github.com/portalerte2026-byte/WargaKu/releases/download/<tag>/WargaKu-<versi>.apk`,
bukan link halaman GitHub, agar warga awam sekali ketuk
langsung mengunduh APK tanpa mencari tombol unduh. Setiap
rilis baru, sesuaikan `URL_UNDUH_APK_TERBARU` di
`app/src/main/assets/index.html` dengan tag dan nama berkas
rilis itu.

Repository publik hanya berisi APK dan catatan rilis. Jangan
pernah mengunggah keystore, kata sandi, kode relay, source
code, atau rahasia lain. Panduan lengkapnya ada di
`PANDUAN-GITHUB.md`.

## 10. Memverifikasi hasil build

Sebelum APK dibagikan atau diterbitkan, periksa:

```bash
BT=<toolchain>/android-sdk/build-tools/34.0.0
APK=build-manual/WargaKu-vX.Y.Z.apk

$BT/apksigner verify --verbose $APK   # tanda tangan sah
$BT/zipalign -c 4 $APK                # alignment benar
$BT/aapt2 dump badging $APK           # package, versionCode, versionName
```

Lalu pastikan:

- Package `com.wargaku.app`, versionCode naik dari rilis
  sebelumnya, versionName sesuai tag rilis.
- Sertifikat penandatangan sama dengan rilis sebelumnya
  (bandingkan sidik jari SHA-256 dari `apksigner verify
  --print-certs`).
- `assets/index.html` di dalam APK sama dengan
  `app/src/main/assets/index.html` dan `web/index.html`.
- Salinan Code.gs tertanam identik byte-per-byte dengan
  `server/Code.gs`.
- Semua pengujian di `tests/` lolos.
- Pasang APK menimpa versi lama di HP uji: data dan login
  tetap, menu utama terbuka, Tes Notifikasi sampai.

