# WargaKu

WargaKu - Aplikasi administrasi RT: kas & iuran, tabungan warga,
ronda & jimpitan, kegiatan, laporan lingkungan, polling, dan
kabar warga. Unduh APK terbaru di bagian Releases.

Versi saat ini: **v0.1.0-beta**.

## Struktur

- `app/` — proyek Android (WebView), UI di `app/src/main/assets/index.html`
- `web/` — salinan UI untuk web
- `server/` — Google Apps Script server RT (`Code.gs`) dan relay notifikasi
- `tests/` — tes otomatis (mock, migrasi, relay, UI)
- `PANDUAN.md` — panduan penggunaan dan pemasangan

Setiap RT memakai Google Sheet dan Apps Script sendiri; alamat
server RT diatur pengurus lewat Panduan Setup di aplikasi.
