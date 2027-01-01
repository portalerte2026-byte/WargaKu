# Templat Catatan Rilis WargaKu (GitHub Releases)

Repository resmi: **portalerte2026-byte/WargaKu**
(github.com/portalerte2026-byte/WargaKu/releases). Salin templat
di bawah ini setiap menerbitkan versi baru di GitHub.

Link yang dibagikan ke warga harus link unduhan langsung
berkas APK, bentuknya
`https://github.com/portalerte2026-byte/WargaKu/releases/download/<tag>/WargaKu-<versi>.apk`,
bukan link halaman GitHub, agar warga awam sekali ketuk
langsung mengunduh APK.

## Aturan penamaan

- Tag: `vX.Y.Z` untuk rilis biasa, atau `vX.Y.Z-beta` untuk
  versi beta. Contoh beta: `v0.1.0-beta`.
- Judul rilis: `WargaKu vX.Y.Z`. Contoh beta:
  `WargaKu v0.1.0-beta`.
- Aset APK: `WargaKu-vX.Y.Z.apk`. Contoh beta:
  `WargaKu-v0.1.0-beta.apk`. Hanya satu berkas .apk per rilis.
- Rilis beta diterbitkan sebagai **pre-release**.
- Jangan unggah keystore, kata sandi, kode relay, source
  code, atau rahasia lain. Repository publik hanya berisi
  APK dan catatan rilis.

---

## Templat (salin dari sini)

### WargaKu vX.Y.Z

**Yang berubah**

- Perubahan pertama, bahasa sederhana untuk warga.
- Perubahan kedua.
- Perbaikan: sebutkan yang diperbaiki.

**Cara pasang**

1. Unduh berkas `WargaKu-vX.Y.Z.apk` dari link unduhan
   langsung.
2. Install APK-nya, lalu buka aplikasinya.

**Untuk pengurus RT**

- Tulis salah satu kalimat ini persis:
  - `Deploy Code.gs baru diperlukan.` — lalu salin Code.gs
    dari Panduan Setup di APK terbaru, tempel di Apps Script
    server RT, Deploy > Manage deployments > Edit >
    Version: New version > Deploy.
  - `Tidak perlu deploy Code.gs.` — cukup install APK baru.

---

## Contoh terisi: v0.1.0-beta

Tag: `v0.1.0-beta` · Judul: `WargaKu v0.1.0-beta` ·
Aset: `WargaKu-v0.1.0-beta.apk` · Pre-release

Link unduhan langsung:
https://github.com/portalerte2026-byte/WargaKu/releases/download/v0.1.0-beta/WargaKu-v0.1.0-beta.apk

### WargaKu v0.1.0-beta

Versi beta pertama WargaKu untuk pengujian.

**Fitur**

- Kas dan iuran warga per program, tabungan warga, jadwal
  ronda dan jimpitan, kegiatan, laporan kondisi lingkungan,
  kabar/status warga dengan foto dan video sampai 1 menit,
  polling, komentar, notifikasi, dan Kartu QR warga.
- Satu APK untuk semua RT. Nama wilayah, jabatan, dan
  program diatur sendiri oleh tiap RT.
- Setiap RT punya server sendiri berupa Google Sheet dan
  Apps Script dengan akun Google milik RT tersebut. Warga
  bergabung lewat QR undangan, mendaftar dengan nama, nomor
  HP, dan PIN buatan sendiri, lalu menunggu persetujuan
  pengurus.
- Warga tanpa HP tetap bisa terdaftar dan ikut program
  lewat Kartu QR cetak.
- Tema gelap mengikuti mode gelap HP dan bisa diganti
  manual di menu Lainnya.
- Link undangan WhatsApp dan QR Undangan langsung
  mengunduh APK, bukan membuka halaman GitHub.

**Cara pasang**

1. Unduh APK dari link unduhan langsung di atas.
2. Install, lalu buka aplikasinya.
3. Pengurus menyiapkan server RT mengikuti Panduan Setup
   di dalam aplikasi, lalu membagikan QR undangan.
4. Warga memindai QR undangan, mendaftar, dan menunggu
   persetujuan pengurus.

**Perbaikan audit menyeluruh**

- Tabungan: peserta yang dicabut atau program yang diarsipkan
  tetap bisa melihat saldo dan mengajukan pengembalian titipan;
  pengajuan menunggu lama tidak lagi tenggelam; koreksi tidak
  bisa menembus saldo yang sudah diajukan untuk ditarik; metode
  pembayaran tidak bisa dikosongkan semua; persetujuan sendiri
  dicegah bila masih ada pengurus lain; form program langsung
  terlihat saat dibuka. Program terkunci cukup tanggal mulai
  dan tanggal dibagi (mis. 2 minggu sebelum Hari Raya/Qurban),
  tanpa tanggal selesai.
- Tampilan Kas dipisah per program dengan chips dinamis
  (Semua, Kebersihan, Keamanan, dst. mengikuti data program):
  pengeluaran dicatat di dalam programnya, mis. bayar petugas
  kebersihan dari iuran Kebersihan, tanpa dropdown yang rawan
  salah program; transfer antar program dan pembayaran menunggu
  verifikasi ada di tampilan Semua. Pencocokan Dana Tabungan
  tampil terlipat sebagai ringkasan dan dibuka lewat
  Lihat / Periksa. Perubahan tampilan ini tidak mengubah data
  atau server.
- Kas: pembayaran menunggu verifikasi mengunci sisa tagihan
  agar tidak dobel bayar; serah terima dan verifikasi sendiri
  dicegah; pengeluaran tidak bisa melebihi saldo; mutasi manual
  yang salah catat bisa dikoreksi dengan alasan; program yang
  sudah punya mutasi tidak bisa dihapus, hanya diarsipkan.
- Ronda, jimpitan, dan kegiatan: tukar ronda dan izin lebih
  ketat; draft jimpitan lama bisa dilanjutkan; laporan jimpitan
  belum lengkap tidak bisa terkirim; kegiatan arsip tidak bisa
  diisi RSVP, kehadiran, atau foto baru.
- Beranda dan laporan: draf komentar/form tidak hilang saat
  pindah tab; konten terhapus tidak hidup lagi dari cache lama;
  suka tidak berbalik karena ketukan dobel; polling dan laporan
  divalidasi lebih ketat; lencana laporan tidak menghitung
  dobel.
- Warga dan keamanan: PIN lebih aman, sesi dicabut saat PIN
  diganti/direset atau akun dinonaktifkan, PIN sementara wajib
  diganti, jabatan Ketua RT terlindungi, QR KK nonaktif
  ditolak, dan pengganti jabatan tidak bisa diputuskan oleh
  pengaju/penerimanya sendiri.
- Jabatan dan program tidak ada yang bawaan: RT baru hanya
  mempunyai jabatan permanen Ketua RT (semua hak, dipegang
  pendaftar pertama); Bendahara, Sekretaris, dan jabatan lain
  dibuat sendiri pengurus, begitu juga program iuran/tabungan
  (keadaan kosong bersih tanpa chips contoh). RT lama: jabatan
  Admin Utama otomatis berganti nama menjadi Ketua RT saat
  server diperbarui, jabatan lama lain tidak dihapus. Semua
  jabatan termasuk Ketua RT bisa diserahterimakan pemegangnya
  lewat menu Pengganti Jabatan; khusus Ketua RT hanya calon
  pengganti yang bisa menyetujui menerima jabatan beserta hak
  penuhnya, lalu kedua pihak login lagi.
- Notifikasi dan aplikasi: token satu HP untuk beberapa RT
  tidak saling menghapus, pembaruan beta terdeteksi, URL relay
  divalidasi, unduhan video lebih aman, tombol Kembali Android
  lebih wajar, dan data login tidak ikut cadangan perangkat.

**Ronda, jimpitan, dan Beranda**

- Halaman Ronda sekarang hanya menampilkan regu malam ini;
  jadwal 7 hari dibuka lewat tombol Atur/Lihat Jadwal Ronda
  7 Hari. Ketua regu ditandai ⭐⭐⭐ di belakang namanya.
- Jimpitan bawaannya OFF dan tidak tampil untuk warga.
  Mengaktifkannya otomatis memakai kas Keamanan (dibuat bila
  belum ada, tanpa tarikan iuran); tidak ada pilihan kas
  tujuan. RT yang jimpitannya sudah aktif dengan kas lain
  tetap memakai kas itu sampai dimatikan lalu diaktifkan lagi.
- Ikon Laporan menjadi ⚠️ (foto tetap 📷).
- Kartu 🌙 Ronda Malam Ini muncul di umpan Beranda jam 18.00
  bila RT memang ada ronda malam itu, bisa tergeser kabar yang
  lebih baru, dan hilang jam 06.00. Petugas malam itu menerima
  notifikasi jam 18.00 (jam mengikuti zona waktu Apps Script
  RT, seharusnya Asia/Jakarta; pengingat otomatis terpasang
  saat Ketua RT membuka aplikasi sesudah server diperbarui).

**Untuk pengurus RT**

- Siapkan server RT dari Panduan Setup di dalam aplikasi.
- Deploy Code.gs baru diperlukan. Salin Code.gs dari Panduan
  Setup di APK terbaru, tempel di Apps Script server RT, lalu
  Deploy > Manage deployments > Edit > Version: New version >
  Deploy.
- Deploy Relay baru juga diperlukan oleh pengelola relay agar
  perbaikan token dan channel notifikasi berlaku penuh.
