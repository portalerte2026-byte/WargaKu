# Panduan GitHub WargaKu

> Repository resmi WargaKu adalah **portalerte2026-byte/WargaKu**
> (github.com/portalerte2026-byte/WargaKu/releases) dan alamatnya
> terkunci di dalam aplikasi. Rilis yang berlaku sekarang adalah
> **WargaKu v0.1.0-beta** (pre-release, versionCode 1).
> Untuk menerbitkan versi baru cukup ikuti Bagian 4.
> Bagian 1-3 adalah panduan penyiapan awal bila suatu hari
> repository harus dibuat ulang.

## Link unduhan untuk warga

Link yang dibagikan ke warga harus link unduhan langsung
berkas APK, bukan link halaman GitHub, agar warga awam
sekali ketuk langsung mengunduh APK tanpa mencari tombol
unduh. Link beta yang berlaku:

https://github.com/portalerte2026-byte/WargaKu/releases/download/v0.1.0-beta/WargaKu-v0.1.0-beta.apk

Link yang sama dipakai teks undangan WhatsApp dan gambar
QR Undangan di dalam aplikasi. Setiap rilis baru, link di
aplikasi (`URL_UNDUH_APK_TERBARU`) disesuaikan dengan tag
dan nama berkas rilis itu.

---

## Bagian 1 — Buat akun GitHub (sekali saja)

1. Buka **github.com** di browser HP.
2. Ketuk **Sign up** (Daftar).
3. Isi alamat email, buat kata sandi, dan pilih **nama
   pengguna** (username). Akun resmi WargaKu adalah
   `portalerte2026-byte`. Nama ini menjadi bagian alamat
   unduhan dan dikunci di dalam aplikasi.
4. Selesaikan verifikasi yang diminta GitHub (biasanya kode
   yang dikirim ke email).
5. Masuk (Sign in) dengan akun itu.

**Keamanan akun**

- Kata sandi GitHub adalah kunci seluruh pembaruan
  WargaKu. Jangan pernah membagikannya ke siapa pun.
- Aktifkan **verifikasi dua langkah** (two-factor
  authentication): ketuk foto profil > **Settings** >
  **Password and authentication** > **Enable two-factor
  authentication**, lalu ikuti petunjuknya. Simpan kode
  cadangannya di tempat aman.
- Pakai kata sandi yang tidak sama dengan kata sandi lain.

## Bagian 2 — Buat repository bernama WargaKu (sekali saja)

Repository adalah "folder proyek" di GitHub. Di sinilah APK
diterbitkan.

1. Sesudah masuk GitHub, ketuk tombol **+** di kanan atas,
   lalu **New repository**.
2. **Repository name** isi: `WargaKu`
3. Pilih **Public** (publik). Harus publik, supaya HP warga
   bisa mengunduh APK tanpa kata sandi.
4. Centang **Add a README file** bila ada pilihan itu, supaya
   repository tidak kosong.
5. Ketuk **Create repository**.

**Yang boleh ada di repository publik ini**

- Berkas APK WargaKu dan catatan rilisnya. Hanya itu.

**Yang tidak boleh diunggah, selamanya**

- Berkas kunci penandatangan APK (keystore) dan kata
  sandinya.
- Kode relay notifikasi dan rahasia apa pun.
- Source code, data warga, salinan Sheet RT, atau kata
  sandi akun apa pun.

Siapa pun di internet bisa melihat isi repository publik,
jadi anggap semua isinya seperti pengumuman di papan RT.

## Bagian 3 — Terbitkan rilis beta v0.1.0-beta

Rilis (Release) adalah halaman unduhan resmi satu versi
aplikasi. Versi beta diterbitkan sebagai **pre-release**.

1. Buka repository **WargaKu**.
2. Ketuk **Releases**, lalu **Draft a new release**.
3. **Choose a tag**: ketik `v0.1.0-beta`, lalu pilih
   **Create new tag: v0.1.0-beta on publish**.
4. **Release title** (judul) isi: `WargaKu v0.1.0-beta`
5. **Describe this release** (catatan rilis): salin contoh
   catatan v0.1.0-beta dari berkas **RILIS.md**. Pakai
   bahasa sederhana untuk warga.
6. Di bagian **Attach binaries** (lampiran), pilih berkas
   **WargaKu-v0.1.0-beta.apk**. Tunggu unggahan selesai
   sampai nama berkasnya muncul.
7. Centang **Set as a pre-release**.
8. Ketuk **Publish release** (Terbitkan).

Sesudah terbit, APK beta bisa diunduh langsung lewat link
unduhan langsung di bagian atas panduan ini.

## Bagian 4 — Alur setiap versi baru sesudahnya

1. Siapkan APK baru dan catatan rilisnya (templatnya ada di
   **RILIS.md**). versionCode naik dari versi sebelumnya;
   sesudah beta versionCode 1, build berikutnya mulai dari
   versionCode 2, lalu 3, dan seterusnya.
2. Buka repository **WargaKu** di GitHub > **Releases** >
   **Draft a new release**.
3. Tag diisi nomor versi baru, misalnya `v0.2.0-beta` untuk
   beta berikutnya atau `v1.0.0` untuk rilis biasa. Judul
   mengikuti tag, misalnya `WargaKu v0.2.0-beta`.
4. Lampirkan berkas APK-nya, misalnya
   `WargaKu-v0.2.0-beta.apk`. Rilis beta dicentang
   **Set as a pre-release**, lalu **Publish release**.
5. Sesuaikan link unduhan langsung di aplikasi
   (`URL_UNDUH_APK_TERBARU`) dengan tag dan nama berkas
   rilis baru, supaya undangan WhatsApp dan QR Undangan
   mengunduh APK terbaru.
6. Bagikan link unduhan langsungnya ke warga. Sekali ketuk
   langsung terunduh, bukan membuka halaman GitHub.

**Aturan penamaan, jangan diubah**

- Tag selalu `v` + nomor versi: `v0.1.0-beta` untuk beta,
  `v1.0.0` untuk rilis biasa.
- Berkas APK selalu `WargaKu-<versi>.apk`, satu berkas .apk
  saja per rilis.
- Bila versi itu butuh deploy Code.gs, catatan rilis wajib
  memuat kalimat **Deploy Code.gs** supaya aplikasi
  mengingatkan pengurus RT. Bila tidak perlu, tulis
  **Tidak perlu deploy Code.gs**.

## Bagian 5 — Masalah umum

- **Link unduhan membuka halaman GitHub, bukan langsung
  mengunduh.** Link yang dibagikan salah bentuk. Pakai
  bentuk `.../releases/download/<tag>/WargaKu-<versi>.apk`,
  bukan `.../releases/tag/<tag>` atau `.../releases/latest`.
- **Unggahan APK gagal di tengah.** Periksa koneksi
  internet, coba lagi. Berkas APK WargaKu hanya sekitar
  2,5 MB.
- **Salah ketik tag atau judul.** Rilis bisa disunting:
  buka rilisnya > **Edit**. Tag yang sudah terbit sebaiknya
  tidak diganti; bila nomor versinya salah, buat rilis baru
  dengan tag yang benar.
- **Lupa kata sandi GitHub.** Pakai **Forgot password** di
  halaman masuk GitHub; kode pemulihan dikirim ke email.
  Jangan membuat akun baru, karena alamat unduhan warga
  menunjuk ke akun resmi.

---

*Templat catatan rilis ada di berkas RILIS.md pada proyek WargaKu.*
