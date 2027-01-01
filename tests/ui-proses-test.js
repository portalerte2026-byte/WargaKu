// Tes UI v0.1.0-beta: Kartu QR KK + laporan PDF Kas/Tabungan + Tabungan aktif + KK cukup nama + cache-first semua layar, panel Kas lokal 0 API,
// Warga skala besar lokal, metode Tunai+Transfer, prefetch berurutan,
// indikator tab program mengikuti panel terbuka (v0.1.0-beta) +
// modal/toast kustom (tanpa alert bawaan) +
// anti dobel klik prosesTulis + clientRef stabil.
// Jalankan: node tests/ui-proses-test.js
const fs = require("fs"), vm = require("vm"), assert = require("assert");
// Sumber frontend = web/index.html; salinan app/src/main/assets
// disinkronkan saat build APK (di luar cakupan tes frontend ini).
const html = fs.readFileSync(__dirname + "/../web/index.html", "utf8");
// Satu-satunya URL /exec tertanam = relay resmi pengembang (sama
// untuk semua RT, bukan rahasia). URL Server RT TIDAK ditanam.
const urlExecTertanam = html.match(
  /script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}/g) || [];
assert.strictEqual(urlExecTertanam.length, 0,
  "tidak ada URL Server RT tertanam (relay resmi dirangkai terpisah)");
assert.strictEqual((html.match(/AKfycbziWo9wCt_/g) || []).length, 1,
  "ID relay resmi hanya muncul sekali");
assert.ok(html.includes("AKfycbziWo9wCt_2ZBpOx6I6ClZAT1IOe5mSH5xFSRdt7fQJvoDdK3Fb6elZUXWzdBEjpxsY-g"),
  "URL relay resmi Portal tertanam terkunci");
assert.match(html, /WargaKu v0\.1\.0-beta/, "versi UI 0.1.0-beta");
assert.match(html, /var versi = "0.1.0-beta"/, "fallback versi daftarPerangkat");
// TIDAK ada dialog bawaan browser di seluruh UI aplikasi.
assert.ok(!/window\.(alert|confirm|prompt)\s*\(/.test(html),
  "tidak ada window.alert/confirm/prompt");
assert.ok(!/(^|[^A-Za-z_.])(alert|confirm|prompt)\s*\(/m.test(
  html.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")),
  "tidak ada alert/confirm/prompt polos di kode UI");
// Komponen kustom: modal konfirmasi/info + toast.
for (const nama of ["modalKonfirmasi", "modalInfo", "modalBatal", "modalYa",
                    "modalArsip", "tampilToast", "tutupToast",
                    "segarkanKasSesudahStatusProgram"]) {
  assert.ok(html.includes("function " + nama + "("),
    "komponen kustom ada: " + nama);
}
assert.match(html, /\.modal-latar\{/, "CSS modal ada");
assert.match(html, /\.toast\.sukses\{/, "CSS toast sukses tema hijau");
assert.match(html, /\.toast\.error\{/, "CSS toast gagal");
assert.match(html, /button\.bahaya-kuat/, "tombol aksi berbahaya merah");
assert.match(html, /tutupLuar: true/, "modal info boleh tap luar");
assert.match(html, /PROGRAM_ADA_PEMBAYARAN/,
  "error ber-pembayaran menawarkan Arsipkan");

// --- statis: tab program aktif mengikuti panel (v0.1.0-beta) ---
assert.match(html, /button\.kecil\.tab-aktif\{background:var\(--hijau\)/,
  "CSS tab aktif hijau pekat");
assert.match(html, /kasPanelAktif/, "state panel kas aktif ada");
assert.match(html, /function tombolTabKas\(/, "helper tombol tab program");
assert.match(html, /function segarkanTombolTabKas\(/, "segarkan tombol tab");
assert.match(html, /function tutupPanelKas\(/, "tutup panel -> netral");
assert.match(html, /data-tab-program/, "tombol tab bertanda program");
assert.match(html, /aria-selected/, "aria-selected tab program");
assert.match(html, /aria-current/, "aria-current menu bawah");
assert.match(html, /aria-expanded/, "aria-expanded toggle arsip");
assert.ok(!html.includes("'<button class=\"kecil\" onclick=\"bukaTarikan"),
  "Tarikan tidak lagi selalu hijau pekat");

// --- statis: spinner + Memproses + aria-busy + reduced motion ---
assert.match(html, /\.spinner\{/, "CSS spinner ada");
assert.match(html, /@keyframes putar/, "animasi spinner ada");
assert.match(html, /prefers-reduced-motion/, "hormati reduced motion");
assert.match(html, /Memproses…/, "teks Memproses… ada");
assert.match(html, /aria-busy/, "aria-busy ada");
assert.match(html, /function prosesTulis\(kunci, tombol, sidik, kirim, sukses, gagal\)/,
  "helper prosesTulis terpusat ada");

// --- statis: semua handler tulis meneruskan this + memakai prosesTulis ---
const handlerTulis = [
  "simpanPending", "kirimDaftarAdmin", "kirimDaftar", "kirimMasuk",
  "kirimLupaPin", "keluar", "kirimGantiPin", "aksiWarga", "resetPinWarga",
  "simpanJabatanWarga", "setujuiWarga", "tambahKK",
  "simpanProgramTabunganUi", "catatSetorTabunganUi",
  "catatTarikTabunganUi", "ajukanSetorTabunganUi",
  "ajukanTarikTabunganUi", "putuskanTabunganUi", "koreksiTabunganUi", "simpanJabatan", "hapusJabatan",
  "simpanPengaturan", "simpanMetode", "bayarMandiri",
  "simpanProgram", "ubahStatusProgram", "simpanPeserta",
  "generateTagihanUi", "bayarTarikan", "catatJanji", "buatSerah",
  "verifikasiBayar", "konfirmasiSerah", "koreksiBayar",
  "catatPengeluaran", "transferAntarProgram",
  "simpanPengaturanJimpitanUi", // simpanKetuaReguUi: ketua kini disimpan bareng regu di kartu hari (v0.1.0-beta)
  "simpanSesiJimpitanUi", "konfirmasiJimpitanUi",
  "ajukanPenggantiJabatanUi", "putuskanPenggantiJabatanUi",
  "bayarPertemuanUi", "simpanPencocokanTabunganUi",
  "buatLaporanLingkunganUi", "ubahStatusLaporanUi",
  "kirimKomentarLaporanUi", "buatPolingUi", "pilihPolingUi",
  "kirimPengingatRondaUi",
  "aktifkanNotifikasiUi", "tesNotifikasiRelayUi"
];
for (const fn of handlerTulis) {
  assert.ok(new RegExp('onclick="' + fn + '\\(this[,)]').test(html),
    fn + ": onclick meneruskan this");
  assert.ok(html.includes("function " + fn + "(tombol"),
    fn + ": menerima tombol");
}
assert.match(html, /onclick="cekServer\(null,this\)"/,
  "cekServer: onclick meneruskan this");
const jumlahProses = (html.match(/prosesTulis\(/g) || []).length;
assert.ok(jumlahProses >= 32,
  "prosesTulis dipakai semua aksi tulis, dapat " + jumlahProses);
// clientRefBaru hanya di definisi + clientRefUntuk, bukan per klik bayar.
assert.strictEqual((html.match(/clientRefBaru\(\)/g) || []).length, 2,
  "clientRefBaru() tidak dipanggil per klik");
assert.ok(!html.includes("clientRef: clientRefBaru()"),
  "tidak ada clientRef baru per klik di bayar");
assert.ok((html.match(/clientRef: ref/g) || []).length >= 27,
  "clientRef stabil dikirim ke server di semua aksi tulis");
for (const aksi of [
  "registerAdmin", "registerWarga", "login", "lupaPin", "changePin",
  "resetPin", "saveJabatan", "deleteJabatan", "updatePengaturan",
  "approveWarga", "rejectWarga", "nonaktifWarga", "updateWargaJabatan",
  "saveKK", "saveMetodePembayaran", "saveProgramIuran",
  "savePesertaIuran", "generateTagihan", "bayarTagihan",
  "catatJanjiBayar", "buatSerahTerima", "verifikasiPembayaran",
  "konfirmasiSerahTerima", "koreksiPembayaran", "kasPengeluaran",
  "kasTransferAntarProgram", "arsipProgramIuran",
  "aktifkanProgramIuran", "hapusProgramIuran",
  "berandaBootstrap", "kasBootstrap", "lainnyaBootstrap",
  "tabunganBootstrap", "saveProgramTabungan", "catatSetorTabungan",
  "ajukanSetorTabungan", "verifikasiSetorTabungan",
  "ajukanTarikTabungan", "catatTarikTabungan",
  "putuskanTarikTabungan", "koreksiTabungan", "buatUlangQrKK",
  "validasiQrKK", "laporanKasPdf", "laporanTabunganPdf",
  "saveJimpitanPengaturan", "saveKetuaRegu", "saveJimpitanSesi",
  "konfirmasiJimpitan", "laporanJimpitanPdf",
  "ajukanPenggantiJabatan", "putuskanPenggantiJabatan",
  "tagihanWarga", "bayarPertemuan", "savePencocokanTabungan",
  "laporanBootstrap", "buatLaporanLingkungan",
  "ubahStatusLaporan", "tambahKomentarLaporan",
  "hapusKomentarLaporan", "buatPoling", "pilihPoling",
  "tutupPoling", "hapusPoling",
  "statusRelay", "saveRelayPengaturan", "tesNotifikasiRelay",
  "kirimPengingatRonda"
]) assert.ok(html.includes(aksi), "aksi server ada: " + aksi);

// --- statis v0.1.0-beta: cache-first/panel lokal/warga/metode/prefetch ---
for (const nama of ["ambilDataLayar", "jadwalkanPrefetch", "skeletonHtml",
                    "tarikanDariPeta", "pesertaDariPeta", "refreshKasLatar",
                    "refreshLainnyaLatar", "bukaSubLainnya", "saringKK",
                    "daftarKKHtml", "bukaDetailKK", "bukaTabWarga",
                    "labelMetodeBayar", "metodeDuaSaja", "metodePengaturan"]) {
  assert.ok(html.includes("function " + nama + "("), "v0.1.0-beta ada: " + nama);
}
assert.ok(!html.includes("tambahMetode"), "tidak ada tambah metode bebas");
assert.ok(!html.includes("Tambah metode sendiri"), "UI metode hanya dua");
assert.match(html, /data-warga-tab/, "tab Warga bertanda");
assert.match(html, /data-kk-baris/, "baris KK ringkas bertanda");
assert.match(html, /Tampilkan lagi/, "daftar bertahap ada");
assert.match(html, /Transfer \(QRIS\)/, "label historis QRIS");
assert.match(html, /Transfer \(E-Wallet\)/, "label historis e-wallet");
assert.match(html, /pesertaMap/, "panel peserta dari pesertaMap");
assert.match(html, /tarikanMap/, "panel tarikan dari tarikanMap");
// Kata "anggota" hanya boleh dalam konteks regu ronda (v0.1.0-beta),
// tidak pernah untuk keluarga/KK.
function anggotaHanyaRegu(teks) {
  return teks.replace(/\/\*[\s\S]*?\*\//g, "").split("\n")
    .filter(l => /anggota/i.test(l))
    .every(l => /regu|ronda|ketua|langkah|jadwal|hari itu/i.test(l));
}
assert.ok(anggotaHanyaRegu(html),
  "kata anggota hanya untuk anggota regu ronda, bukan keluarga");
assert.match(html, /Pilih Warga/, "persetujuan memilih KK berbasis nama");
assert.match(html, /function renderTabungan\(/, "menu Tabungan aktif");
assert.match(html, /tabunganBootstrap/, "satu payload tabungan");
assert.ok(!html.includes('renderTahap("Tabungan Warga"'),
  "Tabungan bukan placeholder lagi");

// --- statis: arsip/aktifkan/hapus program + badge ---
assert.match(html, /Arsipkan jenis/, "tombol Arsipkan program");
assert.match(html, /Aktifkan lagi/, "tombol Aktifkan lagi");
assert.match(html, /Hapus jenis/, "tombol Hapus program");
assert.match(html, /tidak ditagih/, "confirm arsip menjelaskan akibat");
assert.match(html, /riwayat/, "confirm arsip: riwayat tetap");
assert.match(html, /tagihan belum dibayar/,
  "konfirmasi hapus menyebut tagihan belum dibayar ikut terhapus");
assert.match(html, /Hapus jenis (iuran|tabungan) permanen\?/, "judul modal hapus jelas");
assert.match(html, /Ya, hapus permanen/, "tombol aksi hapus jelas");
assert.match(html, /lencana abu">diarsipkan/, "badge program diarsipkan");
// Program arsip terpisah dari daftar aktif utama + riwayat bisa dibuka.
assert.match(html, /Jenis Iuran Aktif/, "daftar utama hanya program aktif");
assert.match(html, /Jenis Iuran Diarsipkan/, "bagian Diarsipkan terpisah");
assert.match(html, /Lihat jenis iuran diarsipkan/, "tombol lihat arsip");
assert.match(html, /Lihat riwayat/, "riwayat program arsip bisa dibuka");
assert.match(html, /disembunyikan dari daftar aktif/,
  "penjelasan arsip keluar dari chips aktif");
assert.match(html, /Hapus = jenis iuran hilang selamanya/,
  "modal menjelaskan Hapus dengan bahasa sederhana");
assert.match(html, /Arsipkan = jenis iuran disembunyikan dari daftar aktif/,
  "modal menjelaskan Arsipkan dengan bahasa sederhana");
assert.match(html, /Jenis ini punya " \+ jmlTagihan \+ " tagihan dan/,
  "modal menyebut jumlah tagihan/pembayaran");

// --- statis: modal sebelum kunci; koreksi batal tanpa renderKas ---
function potongFungsi(nama) {
  const i = html.indexOf("function " + nama + "(");
  assert.ok(i >= 0, "fungsi ada: " + nama);
  const j = html.indexOf("\nfunction ", i + 1);
  return html.slice(i, j < 0 ? undefined : j);
}
for (const fn of ["catatJanji", "verifikasiBayar", "konfirmasiSerah",
                  "koreksiBayar", "ubahStatusProgram"]) {
  const seg = potongFungsi(fn);
  const tanya = seg.indexOf("modalKonfirmasi(");
  assert.ok(tanya >= 0, fn + ": memakai modal kustom");
  // prosesTulis boleh didefinisikan sebagai callback onYa sebelum
  // panggilan modalKonfirmasi secara tekstual; yang penting modal
  // tampil dan pengiriman hanya dari onYa/tombol modal.
  assert.ok(seg.includes("onYa") || seg.includes("setujui"),
    fn + ": pengiriman lewat modal/setujui");
}
assert.ok(!potongFungsi("koreksiBayar").includes("renderKas()"),
  "koreksi batal/kosong tidak me-render ulang kas");
const segCek = potongFungsi("cekServer");
assert.ok(segCek.indexOf("prosesTulis(") < segCek.indexOf("renderHubungkan()"),
  "cekServer tidak render ulang (menghapus URL) saat mulai");
assert.ok(!segCek.includes("Menghubungi server RT"),
  "cekServer tanpa render info yang menghapus URL");


// --- statis v0.1.0-beta: Kartu QR KK + laporan PDF ---
for (const nama of ["parseQrKK", "direktoriQrKK", "cariKKdariQr",
                    "mulaiScanKK", "hasilScanKK", "terapkanHasilScanKK",
                    "renderHasilScanBeranda", "scanPilihAksi",
                    "renderKartuKK", "renderCetakSemuaKartu",
                    "buatUlangQrKKUi", "renderQrSaya", "cetakPdf",
                    "cetakKartuQr", "cetakSemuaKartuQr",
                    "hitungRentangPeriode", "bukaFormLaporan",
                    "pratinjauLaporan", "renderPratinjauLaporan",
                    "laporanKasHtml", "laporanTabunganHtml",
                    "cetakLaporanPdf", "namaFileLaporan"]) {
  assert.ok(html.includes("function " + nama + "("), "v0.1.0-beta ada: " + nama);
}
assert.match(html, /WARGAKU-KK-v1/, "payload Kartu QR KK v1");
assert.match(html, /Pindai Kartu Warga/, "tombol scan di titik transaksi");
assert.match(html, /Kartu Saya/, "menu QR Saya");
assert.match(html, /Cetak \/ PDF Semua Kartu Warga/, "cetak semua kartu");
assert.match(html, /QR saja tidak bisa menarik uang/,
  "panduan QR tidak bisa tarik sendiri");
assert.match(html, /AndroidApp\.cetakPdf/, "bridge cetak native dipakai");
assert.match(html, /@page\{size:A4/, "layout cetak A4");
assert.match(html, /table\.laporan-tabel thead\{display:table-header-group\}/,
  "header tabel berulang tiap halaman");
assert.match(html, /counter\(page\)/, "nomor halaman cetak");
assert.match(html, /ttd-baris/, "kolom tanda tangan laporan");
// v0.1.0-beta cetak bersih: hanya dokumen, chrome aplikasi disembunyikan.
assert.match(html, /dokumen-cetak/, "dokumen cetak terpisah");
assert.match(html, /@media print\{[\s\S]*?\.pesan[\s\S]*?display:none!important/,
  "banner pesan hijau tidak ikut tercetak");
assert.match(html, /table-layout:fixed/, "tabel laporan muat halaman");
for (const nama of ["renderKegiatan", "tampilKegiatan", "pilihProgramTabungan",
                    "uploadFotoKegiatanUi", "galeriFotoKegiatanHtml"]) {
  assert.ok(html.includes("function " + nama + "("), "v0.1.0-beta ada: " + nama);
}
assert.match(html, /Ronda Malam Ini/, "ronda malam ini di UI");
// v0.1.0-beta regresi edit regu: hari angka konsisten, label namaHari.
assert.ok(!/editReguRonda\(\\'/.test(html), "edit regu tidak memakai hari string");
assert.ok(!/simpanReguRondaUi\(this,\\'/.test(html), "simpan regu tidak memakai hari string");
assert.match(html, /namaHariRonda/, "label hari dari namaHari");
assert.match(html, /reguRondaTujuhHari/, "regu kosong tetap 7 hari");
assert.match(html, /Kartu Warga saja/, "badge warga tanpa HP");
assert.match(html, /Punya akun HP/, "badge warga berakun");
assert.ok(anggotaHanyaRegu(html),
  "tanpa konsep Anggota keluarga di UI (anggota regu ronda boleh)");

// --- statis v0.1.0-beta: jimpitan/pengganti/bayar pertemuan/pencocokan/
//     laporan lingkungan/relay/deep link ---
for (const nama of ["jimpitanHtml", "hitungJimpitanDraft",
                    "catatanJimpitanUntukKirim", "setStatusJimpitan",
                    "simpanSesiJimpitanUi", "konfirmasiJimpitanUi",
                    "pratinjauJimpitanPdf", "laporanJimpitanHtml",
                    "daftarAkunAktifUntukPilihan",
                    "jabatanSayaDari", "ajukanPenggantiJabatanUi",
                    "putuskanPenggantiJabatanUi",
                    "bukaBayarPertemuan", "muatTagihanPertemuan",
                    "hitungBayarPertemuan", "validasiBayarPertemuan",
                    "bayarSemuaPertemuan", "bayarPertemuanUi",
                    "hitungPencocokan", "pencocokanTabunganHtml",
                    "simpanPencocokanTabunganUi", "pencocokanPdfHtml",
                    "renderLaporanLingkungan", "tampilLaporanLingkungan",
                    "saringLaporanLingkungan", "validasiStatusLaporan",
                    "buatLaporanLingkunganUi", "ubahStatusLaporanUi",
                    "urutLaporanLingkungan", "avatarHtml",
                    "waktuRelatifUi", "komentarLaporanHtml",
                    "kirimKomentarLaporanUi", "kartuPolingHtml",
                    "buatPolingUi", "pilihPolingUi",
                    "relayPengaturanHtml", "muatStatusRelay",
                    "aktifkanNotifikasiUi", "tesNotifikasiRelayUi",
                    "kirimPengingatRondaUi", "bukaDeepLink",
                    "normalkanMenuDeepLink", "tanganiDeepLinkAwal"]) {
  assert.ok(html.includes("function " + nama + "("),
    "v0.1.0-beta ada: " + nama);
}
assert.match(html, /Bayar Pertemuan \(Scan Sekali\)/,
  "tombol Bayar Pertemuan di Kas");
assert.match(html, /Jimpitan Ronda/, "panel jimpitan di Ronda");
assert.ok(!html.includes("Ketua Regu Jimpitan per Hari"),
  "tidak ada seksi ketua terpisah yang memanjang (v0.1.0-beta)");
assert.ok(!html.includes("jimpitan-ketua-"),
  "pemilih ketua lama di kartu jimpitan sudah hilang");
// --- statis v0.1.0-beta: jadwal & anggota dulu, baru ketua di kartu hari ---
for (const nama of ["ketuaReguPerHariUi", "calonKetuaReguUi",
                    "pilihanKetuaReguHtml", "ubahAnggotaReguRonda"]) {
  assert.ok(html.includes("function " + nama + "("),
    "v0.1.0-beta ada: " + nama);
}
assert.match(html, /Atur Jadwal &amp; Regu 7 Hari/,
  "tombol lipatan jadwal pengurus");
assert.match(html, /Lihat Jadwal Ronda 7 Hari/,
  "tombol lipatan jadwal warga");
assert.match(html, /function toggleJadwalRonda\(/,
  "toggle jadwal ronda lokal");
assert.match(html, /Jimpitan Ronda — OFF/,
  "baris ringkas jimpitan OFF pengurus");
assert.ok(!html.includes("jimpitan-program-kas"),
  "dropdown kas tujuan jimpitan hilang");
assert.ok(!html.includes("📷 Laporan"),
  "tidak ada sisa ikon kamera Laporan");
assert.match(html, /⚠️ Laporan Lingkungan/,
  "judul Laporan Lingkungan ikon peringatan");
assert.match(html, /function itemRondaFeed\(/,
  "kartu feed ronda jam 18");
assert.match(html, /⭐⭐⭐/, "tanda ketua regu tiga bintang");
assert.match(html, /Langkah 1 — Jadwal &amp; anggota regu/,
  "langkah 1 anggota dulu");
assert.match(html, /Langkah 2 — Ketua regu/,
  "langkah 2 ketua sesudah anggota");
assert.match(html, /Isi anggota dulu, baru tentukan ketua/,
  "petunjuk regu kosong");
assert.match(html, /id=\"regu-hari-/, "tiap hari satu kartu ringkas");
assert.ok(html.indexOf("Langkah 1 — Jadwal") <
  html.indexOf("Langkah 2 — Ketua"),
  "urutan UI anggota sebelum ketua");
assert.match(html, /Konfirmasi Terima \(Bendahara\)/,
  "bendahara konfirmasi jimpitan");
assert.match(html, /Ajukan Pengganti/, "ajukan pengganti jabatan");
assert.match(html, /Periksa Dana Titipan Tabungan/, "panel pencocokan");
assert.ok(!html.includes("renderTahap('Laporan Lingkungan'"),
  "Laporan Lingkungan bukan placeholder Tahap 5");
assert.ok(html.includes("bukaTab('laporan')"), "menu laporan aktif");
assert.match(html, /laporanBootstrap/, "satu payload laporan");
assert.match(html, /Foto sesudah <b>wajib<\/b>/,
  "foto sesudah wajib saat selesai");
assert.match(html, /Notifikasi aktif/, "status notifikasi aktif");
assert.match(html,
  /Notifikasi belum aktif — badge dalam aplikasi tetap jalan/,
  "status notifikasi belum aktif + badge tetap jalan");
assert.ok(!html.includes("Kunci rahasia RT"),
  "tidak ada penjelasan relay/kunci ke pengguna");
assert.match(html, /Kirim Pengingat Ronda Malam Ini/,
  "tombol pengingat ronda");
assert.match(html, /window\.bukaDeepLink = bukaDeepLink/,
  "deep link global untuk native");
assert.match(html, /__wargakuDeepLink/, "deep link via window");
assert.match(html, /wargaku-deep-link/, "deep link via event");
assert.match(html, /Versi aplikasi " \+ versiAplikasi\(\)/, "versi UI tampil dinamis");
// --- statis v0.1.0-beta: token FCM sejak pendaftaran ---
assert.match(html, /function dataTokenPerangkat\(\)/,
  "helper data token perangkat ada");
assert.ok(html.includes('api("registerWarga", Object.assign({}, data,') &&
  html.includes("dataTokenPerangkat()"),
  "daftar warga membawa token FCM");
assert.ok(html.includes('api("login", Object.assign({}, data,'),
  "login membawa token FCM (warga menunggu lama)");
assert.match(html, /tokenDaftarTertunda/,
  "token susulan sesudah daftar ditangani onFcmToken");
assert.match(html, /menungguDaftar/,
  "tanda pendaftaran menunggu di profil");
assert.match(html, /notifikasi disetujui\/ditolak di HP yang dipakai /,
  "panduan: notifikasi keputusan ke HP pendaftar");
assert.match(html, /Keputusan pengurus akan diberitahukan lewat notifikasi /,
  "pesan sesudah daftar menyebut notifikasi keputusan");

for (const nama of ["laporanMasukRiwayat", "pisahLaporanLingkungan",
                    "bukaRiwayatLaporan", "itemLaporanHtml", "hapusLaporanUi"]) {
  assert.ok(html.includes("function " + nama),
    "v0.1.0-beta ada: " + nama);
}
assert.match(html, /<h2>Laporan Masuk<\/h2>/, "judul Laporan Masuk");
assert.ok(!html.includes("<h2>Daftar Laporan</h2>"),
  "judul Daftar Laporan diganti");

// --- statis v0.1.0-beta Panduan Setup + v0.1.0-beta relay terkunci ---
for (const nama of ["renderPanduan", "bagianPanduan", "bukaBagianPanduan",
                    "kembaliDariPanduan", "tombolPanduanHtml",
                    "checklistSetupHtml", "langkahHtml"]) {
  assert.ok(html.includes("function " + nama + "("),
    "v0.1.0-beta ada: " + nama);
}
assert.match(html, /📖 Panduan Setup/, "menu Panduan Setup");
assert.ok(html.includes('kartuPanduanDepanHtml("hubungkan")'),
  "panduan tampil di Hubungkan RT sebelum login");
assert.ok(html.includes('kartuPanduanDepanHtml("auth")'),
  "v0.1.0-beta panduan tampil di layar masuk/daftar sebelum login");
for (const nama of ["bukaPanduan", "simpanDraftDepan",
                    "kartuPanduanDepanHtml", "nilaiDraftAuth"]) {
  assert.ok(html.includes("function " + nama + "("),
    "v0.1.0-beta ada: " + nama);
}
assert.match(html, /Baru pertama kali\? Baca Panduan/,
  "tombol panduan depan untuk pengguna pertama");
assert.match(html, /Pengurus: cara pasang server RT/,
  "keterangan panduan untuk pengurus");
assert.match(html, /Warga: ' \+\s*'cara scan kode undangan/,
  "keterangan panduan untuk warga");
assert.match(html, /Checklist kesiapan RT muncul di sini sesudah/,
  "checklist ditandai sesudah admin masuk");
assert.ok(html.includes('bukaPanduan(\'lainnya\')') &&
  html.includes("Panduan Setup"),
  "panduan tampil di menu Lainnya sesudah login");
assert.ok(!html.includes("DUA URL yang berbeda"),
  "panduan tanpa penjelasan dua URL");
assert.match(html, /URL Server RT/, "panduan URL server RT");
assert.ok(!html.includes("URL Relay Notifikasi"),
  "panduan tanpa URL relay");
assert.match(html, /Extensions &gt; Apps Script/, "langkah Sheet>Apps Script");
assert.match(html, /Execute as: Me/, "langkah deploy Execute as Me");
assert.match(html, /Who has access: Anyone/, "langkah deploy Anyone");
assert.match(html, /langsung daftar sebagai Ketua RT/i,
  "daftar Ketua RT sebelum QR");
assert.match(html, /Manage deployments/,
  "cara update deployment yang sama");
assert.match(html, /Tombol tidak bereaksi/, "FAQ tombol tidak bereaksi");
assert.match(html, /Checklist kesiapan RT/, "checklist kesiapan admin");
assert.match(html, /URL_RELAY_RESMI/, "konstanta relay resmi");
// v0.1.0-beta relay dikunci: tidak ada kolom input URL relay sama sekali.
assert.ok(!html.includes('id="relay-url"'),
  "tidak ada input URL relay di UI");
assert.ok(!html.includes("Simpan URL Relay"),
  "tidak ada tombol Simpan URL Relay");
assert.match(html, /Aktifkan Notifikasi/, "tombol Aktifkan Notifikasi");
assert.match(html, /Perbaiki Pengaturan Notifikasi/,
  "tombol perbaiki pengaturan notifikasi");
assert.ok(!html.includes("Relay resmi WargaKu"),
  "tidak ada label relay ke pengguna");
assert.match(html, /aktif sendiri/,
  "kartu notifikasi: aktif sendiri tanpa ketukan manual");
assert.match(html, /aktifkanNotifikasiOtomatis/,
  "aktivasi otomatis saat admin masuk ada");
assert.match(html, /relayUrl: URL_RELAY_RESMI/,
  "aktifkan menyimpan URL relay resmi tertanam persis");

// --- statis v0.1.0-beta Identitas Wilayah sederhana ---
for (const idLama of ["p-namaSatuan", "p-nomorSatuan", "p-namaInduk",
                      "p-nomorInduk"])
  assert.ok(!html.includes(idLama),
    "formulir identitas tanpa kolom " + idLama);
for (const labelLama of ["Nama satuan", "Nomor satuan", "Nama induk",
                         "Nomor/nama induk"])
  assert.ok(!html.includes(labelLama),
    "formulir identitas tanpa label " + labelLama);
assert.match(html, /"Nama wilayah"/, "label Nama wilayah");
assert.match(html, /Rt 05 Rw\.01 Berkoh \/ Dusun Krajan \/ Banjar Tengah/,
  "placeholder contoh nama wilayah bebas daerah");
assert.match(html, /state\.wilayahDimuat = w/,
  "nilai wilayah termuat disimpan untuk dipertahankan");
assert.match(html, /data\[k\] = String\(lama\[k\] \|\| ""\)/,
  "simpan identitas mempertahankan nilai lama satuan/induk");

// --- fungsional: vm + DOM stub ---
const store = {}, registry = {};
function buatElemen() {
  return {
    style: {}, innerHTML: "", textContent: "", value: "", disabled: false,
    checked: false, children: [], firstChild: null, attrs: {},
    _controls: [], _scope: null,
    setAttribute(k, v) { this.attrs[k] = v; },
    getAttribute(k) { return this.attrs[k] || ""; },
    removeAttribute(k) { delete this.attrs[k]; },
    insertBefore(child) {
      this.children.unshift(child); this.firstChild = child;
      if (child.id) registry[child.id] = child;
      return child;
    },
    appendChild(child) {
      this.children.push(child);
      if (child.id) registry[child.id] = child;
      return child;
    },
    scrollIntoView() {}, focus() {}, remove() { this._removed = true; },
    addEventListener(ev, fn) { (this._listeners = this._listeners || {})[ev] = fn; },
    querySelectorAll() { return this._controls; },
    closest(sel) {
      if (sel === ".toast" && /toast/.test(this.className || "")) return this;
      return this._scope;
    }
  };
}
function elemenById(id) {
  if (!registry[id]) registry[id] = buatElemen();
  return registry[id];
}
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
const sandbox = {
  console, setTimeout, clearTimeout, Promise, Date, JSON, Math, Object, Array,
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  },
  document: {
    getElementById: elemenById,
    createElement: () => buatElemen(),
    querySelectorAll: () => [],
    body: null // diisi di bawah (butuh buatElemen)
  },
  fetch: () => Promise.reject(new Error("offline"))
};
sandbox.document.body = buatElemen();
sandbox.window = sandbox;
sandbox.atob = atob; sandbox.TextDecoder = TextDecoder;
vm.createContext(sandbox);
vm.runInContext(script, sandbox);
const tick = () => new Promise(r => setImmediate(r));
sandbox.state.prefetchJeda = 60000; // prefetch diuji khusus di bawah
function buatForm() {
  const scope = buatElemen();
  const btn = buatElemen(), input = buatElemen(),
        btnLain = buatElemen(), select = buatElemen();
  btn.innerHTML = "Simpan";
  btn._scope = scope;
  scope._controls = [btn, input, btnLain, select];
  return { scope, btn, input, btnLain, select };
}

(async () => {
  // 1) Klik pertama mengunci tombol+saudara; klik kedua diabaikan;
  //    gagal membuka kunci + teks pulih + error di tempat.
  let f = buatForm();
  let kirimCalls = 0; const refs = []; let tolak, gagalMsg = "";
  const p1 = sandbox.prosesTulis("tes:1", f.btn, { a: 1 }, ref => {
    kirimCalls++; refs.push(ref);
    return new Promise((_, rej) => { tolak = rej; });
  }, () => { throw new Error("sukses tidak boleh jalan"); },
     e => { gagalMsg = e.message; });
  assert.ok(f.btn.disabled && f.input.disabled && f.btnLain.disabled &&
            f.select.disabled, "tombol + semua saudara di form terkunci");
  assert.match(f.btn.innerHTML, /spinner/, "spinner tampil");
  assert.match(f.btn.innerHTML, /Memproses…/, "teks Memproses… tampil");
  assert.strictEqual(f.btn.attrs["aria-busy"], "true", "aria-busy tombol");
  assert.strictEqual(f.scope.attrs["aria-busy"], "true", "aria-busy form");
  const kedua = sandbox.prosesTulis("tes:1", f.btn, { a: 1 }, () => {
    kirimCalls++; return Promise.resolve({});
  });
  assert.strictEqual(kedua, false, "klik kedua diabaikan total");
  assert.strictEqual(kirimCalls, 1, "kirim hanya 1x");
  tolak(new Error("Server menolak: contoh gagal"));
  await p1;
  assert.ok(!f.btn.disabled && !f.input.disabled && !f.btnLain.disabled &&
            !f.select.disabled, "gagal: kunci dibuka");
  assert.strictEqual(f.btn.innerHTML, "Simpan", "gagal: teks asli pulih");
  assert.strictEqual(f.btn.attrs["aria-busy"], undefined, "aria-busy dilepas");
  assert.strictEqual(gagalMsg, "Server menolak: contoh gagal");
  assert.match(elemenById("pesan-proses").textContent, /contoh gagal/,
    "error tampil di tempat tanpa render ulang");
  assert.strictEqual(sandbox.state.proses["tes:1"], undefined);
  assert.strictEqual(sandbox.state.clientRefs["tes:1"].ref, refs[0],
    "gagal: clientRef dipertahankan untuk retry");

  // 2) Retry isian sama = ref sama; sukses membuang ref + tetap terkunci.
  let suksesJ = null;
  await sandbox.prosesTulis("tes:1", f.btn, { a: 1 }, ref => {
    refs.push(ref); return Promise.resolve({ message: "ok" });
  }, j => { suksesJ = j; });
  assert.strictEqual(refs[1], refs[0], "sidik sama = clientRef sama");
  assert.strictEqual(suksesJ.message, "ok");
  assert.strictEqual(sandbox.state.clientRefs["tes:1"], undefined,
    "sukses: clientRef dibuang");
  assert.strictEqual(sandbox.state.proses["tes:1"], undefined,
    "sukses: kunci state dibuka sesudah callback render");
  assert.ok(f.btn.disabled, "sukses: tombol lama tetap terkunci");

  // 3) Isian sama sesudah sukses = ref baru (aksi sah berikutnya).
  f = buatForm();
  await sandbox.prosesTulis("tes:1", f.btn, { a: 1 }, ref => {
    refs.push(ref); return Promise.resolve({});
  }, () => {});
  assert.notStrictEqual(refs[2], refs[0],
    "isian sama sesudah sukses memakai ref baru");

  // 4) Isian berubah = ref baru.
  const rA = sandbox.clientRefUntuk("tes:2", { a: 1 });
  assert.strictEqual(sandbox.clientRefUntuk("tes:2", { a: 1 }), rA,
    "clientRefUntuk: sidik sama ref sama");
  assert.notStrictEqual(sandbox.clientRefUntuk("tes:2", { a: 2 }), rA,
    "clientRefUntuk: sidik beda ref beda");

  // 5) Handler nyata bayarMandiri: dobel klik 1 kiriman, clientRef ke api,
  //    sesudah sukses isian sama = ref baru.
  const apiCalls = []; let selesaikan;
  sandbox.api = (action, data) => {
    apiCalls.push([action, data]);
    if (action === "kasBootstrap") return Promise.resolve({
      program: [], tagihanSaya: [], pembayaranSaya: [],
      laporan: { program: [], totalSaldo: 0 }, menungguVerifikasi: [],
      serahTerimaMenunggu: [], pembayaranTerbaru: [],
      uangDiTanganSaya: { total: 0 } });
    return new Promise(res => { selesaikan = res; });
  };
  sandbox.state.profiles = [{ id: "rt1", url: "https://x/exec", token: "t",
    profile: { id: "u1", nama: "Admin", jabatan: [], hakAkses: [] } }];
  sandbox.state.activeId = "rt1";
  sandbox.state.tab = "beranda"; // kasSelesai tidak renderKas di tab lain
  elemenById("mandiri-metode-t1").value = "m1";
  elemenById("mandiri-jumlah-t1").value = "50000";
  elemenById("mandiri-bukti-t1").value = "1234";
  f = buatForm();
  sandbox.bayarMandiri(f.btn, "t1");
  sandbox.bayarMandiri(f.btn, "t1"); // klik dobel
  assert.strictEqual(apiCalls.filter(c => c[0] === "bayarTagihan").length, 1,
    "bayarMandiri dobel = 1 kiriman");
  assert.strictEqual(apiCalls[0][0], "bayarTagihan");
  assert.strictEqual(apiCalls[0][1].jumlah, 50000);
  assert.ok(apiCalls[0][1].clientRef, "clientRef dikirim ke server");
  const refBayar1 = apiCalls[0][1].clientRef;
  selesaikan({ message: "terkirim" }); await tick(); await tick();
  f = buatForm();
  sandbox.bayarMandiri(f.btn, "t1");
  const bayarCalls = apiCalls.filter(c => c[0] === "bayarTagihan");
  assert.strictEqual(bayarCalls.length, 2);
  assert.ok(apiCalls.some(c => c[0] === "kasBootstrap"),
    "sesudah tulis kas: refresh kasBootstrap di latar belakang");
  assert.notStrictEqual(bayarCalls[1][1].clientRef, refBayar1,
    "bayar lagi isian sama sesudah sukses = ref baru");
  selesaikan({ message: "terkirim" }); await tick();

  // 6) Koreksi: modal kustom; Batal tidak terkirim; Ya tanpa alasan
  //    ditolak modal; Ya dengan alasan terkirim sekali.
  apiCalls.length = 0;
  f = buatForm();
  sandbox.koreksiBayar(f.btn, "p1");
  assert.ok(sandbox.modalAktif, "modal koreksi tampil");
  sandbox.modalBatal();
  await tick();
  assert.strictEqual(apiCalls.length, 0, "koreksi batal tidak terkirim");
  assert.ok(!f.btn.disabled, "koreksi batal tidak mengunci tombol");
  sandbox.koreksiBayar(f.btn, "p1");
  elemenById("modal-in-alasan").value = "";
  sandbox.modalYa();
  assert.strictEqual(apiCalls.length, 0, "alasan kosong tidak terkirim");
  assert.match(elemenById("modal-error").textContent, /wajib diisi/,
    "error alasan kosong tampil di modal");
  elemenById("modal-in-alasan").value = "salah catat";
  sandbox.modalYa();
  await tick();
  assert.strictEqual(apiCalls.length, 1, "koreksi terkirim sekali");
  assert.strictEqual(apiCalls[0][0], "koreksiPembayaran");
  assert.strictEqual(apiCalls[0][1].alasan, "salah catat");
  selesaikan({ message: "dikoreksi" }); await tick(); await tick();
  assert.strictEqual(sandbox.modalAktif, null, "modal tertutup sesudah sukses");
  assert.strictEqual(apiCalls[1][0], "kasBootstrap",
    "koreksi: refresh kasBootstrap latar belakang");
  selesaikan({ program: [], tagihanSaya: [], pembayaranSaya: [],
    laporan: { program: [], totalSaldo: 0 }, menungguVerifikasi: [],
    serahTerimaMenunggu: [], pembayaranTerbaru: [],
    uangDiTanganSaya: { total: 0 } });
  await tick(); await tick();

  // 7) Arsip/hapus modal kustom: Batal tidak terkirim; Ya terkirim
  //    sekali; tap luar pada konfirmasi berbahaya TIDAK menutup;
  //    sesudah hapus cache Kas langsung bersih dari program itu.
  apiCalls.length = 0;
  sandbox.api = (action, data) => {
    apiCalls.push([action, data]);
    if (action === "kasBootstrap") return Promise.resolve({
      program: [{ id: "prog2", nama: "Tetap", aktif: true }],
      tagihanSaya: [{ programId: "prog2" }], pembayaranSaya: [],
      laporan: { program: [{ programId: "prog2", jumlahTagihan: 1,
        jumlahPembayaran: 1 }], totalSaldo: 0 },
      menungguVerifikasi: [], serahTerimaMenunggu: [],
      pembayaranTerbaru: [], uangDiTanganSaya: { total: 0 } });
    return new Promise(res => { selesaikan = res; });
  };
  sandbox.state.tab = "lainnya"; // hindari renderKas penuh di stub
  sandbox.state.kas = {
    program: [{ id: "prog1", nama: "Duplikat", aktif: true },
              { id: "prog2", nama: "Tetap", aktif: true }],
    laporan: { program: [
      { programId: "prog1", jumlahTagihan: 3, jumlahPembayaran: 0 },
      { programId: "prog2", jumlahTagihan: 1, jumlahPembayaran: 1 }] },
    tagihanSaya: [{ programId: "prog1" }, { programId: "prog2" }]
  };
  sandbox.state.profiles = [{ id: "rt1", url: "https://x/exec", token: "t",
    profile: { id: "u1" } }];
  sandbox.state.activeId = "rt1";
  f = buatForm();
  sandbox.ubahStatusProgram(f.btn, "hapus", "prog1");
  assert.ok(sandbox.modalAktif, "modal hapus tampil");
  assert.match(sandbox.modalAktif.overlay.innerHTML, /3 tagihan/,
    "konfirmasi menyebut jumlah tagihan yang ikut terhapus");
  // tap luar tidak menutup konfirmasi berbahaya
  const latar = sandbox.modalAktif.overlay;
  latar._listeners.click({ target: latar });
  assert.ok(sandbox.modalAktif, "tap luar tidak menutup modal berbahaya");
  sandbox.modalBatal();
  await tick();
  assert.strictEqual(apiCalls.length, 0, "hapus batal tidak terkirim");
  sandbox.ubahStatusProgram(f.btn, "hapus", "prog1");
  sandbox.modalYa();
  sandbox.modalYa(); // klik dobel pada Ya
  await tick();
  assert.strictEqual(apiCalls.length, 1, "hapus terkirim sekali saja");
  assert.strictEqual(apiCalls[0][0], "hapusProgramIuran");
  assert.strictEqual(apiCalls[0][1].id, "prog1");
  assert.strictEqual(apiCalls[0][1].programId, "prog1");
  assert.ok(apiCalls[0][1].clientRef, "hapus membawa clientRef");
  assert.ok(elemenById("modal-ya").disabled,
    "tombol modal terkunci saat proses");
  selesaikan({ message: "Program dihapus permanen beserta 3 tagihan." });
  await tick(); await tick();
  assert.strictEqual(sandbox.modalAktif, null, "modal tertutup sesudah hapus");
  assert.deepStrictEqual(
    sandbox.state.kas.program.map(x => x.id), ["prog2"],
    "daftar program langsung berubah tanpa program terhapus");
  assert.deepStrictEqual(
    sandbox.state.kas.tagihanSaya.map(x => x.programId), ["prog2"]);
  assert.ok(apiCalls.some(c => c[0] === "kasBootstrap"),
    "sesudah hapus: refresh kasBootstrap latar belakang");
  const cacheKas = sandbox.state.profiles[0].cache.kas;
  assert.deepStrictEqual(cacheKas.program.map(x => x.id), ["prog2"],
    "cache Kas segar sesudah hapus");
  // Toast sukses tampil
  const wadahToast = elemenById("toast-wadah");
  assert.ok(wadahToast.children.some(t =>
    /toast sukses/.test(t.className) && /dihapus permanen/.test(t.innerHTML)),
    "toast sukses hapus tampil jelas");

  // 7b) Hapus ber-pembayaran: error mencolok di modal + tombol Arsipkan.
  apiCalls.length = 0;
  let tolakApi;
  sandbox.api = (action, data) => {
    apiCalls.push([action, data]);
    if (action === "hapusProgramIuran") {
      const e = new Error("Program tidak bisa dihapus permanen karena " +
        "sudah ada 2 pembayaran. Arsipkan program saja.");
      e.code = "PROGRAM_ADA_PEMBAYARAN"; e.arsipTersedia = true;
      return Promise.reject(e);
    }
    return new Promise(res => { selesaikan = res; });
  };
  sandbox.ubahStatusProgram(f.btn, "hapus", "prog2");
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  assert.ok(sandbox.modalAktif, "modal tetap terbuka saat hapus ditolak");
  assert.match(elemenById("modal-error").textContent, /2 pembayaran/,
    "error penolakan tampil mencolok di modal");
  assert.notStrictEqual(elemenById("modal-arsip").style.display, "none",
    "tombol Arsipkan ditawarkan dari pesan penolakan");
  sandbox.modalArsip();
  await tick();
  assert.strictEqual(apiCalls[1][0], "arsipProgramIuran",
    "klik Arsipkan mengirim arsip");
  selesaikan({ message: "Program diarsipkan." });
  await tick(); await tick();
  assert.strictEqual(sandbox.modalAktif, null);
  assert.strictEqual(sandbox.state.kas.program[0].aktif, false,
    "program terarsip di data lokal");

  // 7c) Modal info: satu tombol, tap luar menutup.
  const janjiInfo = sandbox.modalInfo("Info uji", "Isi info", "info");
  assert.ok(sandbox.modalAktif);
  const latarInfo = sandbox.modalAktif.overlay;
  latarInfo._listeners.click({ target: latarInfo });
  assert.strictEqual(await janjiInfo, null, "tap luar menutup modal info");
  assert.strictEqual(sandbox.modalAktif, null);

  // 8) cekServer URL tidak valid: URL tidak hilang, error di tempat.
  elemenById("in-url").value = "bukan-url";
  f = buatForm();
  sandbox.cekServer(null, f.btn);
  assert.strictEqual(elemenById("in-url").value, "bukan-url",
    "URL yang ditempel tidak hilang");
  assert.match(elemenById("pesan-proses").textContent, /Alamat server tidak valid/);
  assert.ok(!f.btn.disabled, "cekServer invalid tidak mengunci tombol");

  // 9) Tab program: hijau mengikuti panel terbuka (laporan Portal:
  //    panel Peserta terbuka tetapi Tarikan tetap hijau pekat).
  const prog = (id, nama) => ({ id, nama, aktif: true, nominal: 30000,
    periode: "bulanan", pesertaMode: "semua", petugas: [], petugasIds: [],
    metodeIds: [], metodeAktif: [{ id: "m1", nama: "Tunai", jenis: "tunai" }],
    deskripsi: "", jatuhTempoHari: 10, jatuhTempoTanggal: "",
    sayaPetugas: true });
  const kasJ = { tagihanSaya: [], pembayaranSaya: [],
    program: [prog("prog1", "Kebersihan"), prog("prog2", "Keamanan")],
    bolehKelolaKas: true, wargaAktif: [], semuaMetode: [],
    laporan: { totalSaldo: 0, program: [
      { programId: "prog1", saldo: 0, jumlahTunggakan: 2,
        totalTunggakan: 60000, jumlahTagihan: 2, jumlahPembayaran: 0,
        pemasukan: 0, pengeluaran: 0, totalTagihan: 60000,
        totalTerbayar: 0, nama: "Kebersihan", aktif: true },
      { programId: "prog2", saldo: 0, jumlahTunggakan: 0,
        totalTunggakan: 0, jumlahTagihan: 0, jumlahPembayaran: 0,
        pemasukan: 0, pengeluaran: 0, totalTagihan: 0,
        totalTerbayar: 0, nama: "Keamanan", aktif: true }] },
    menungguVerifikasi: [], serahTerimaMenunggu: [],
    pembayaranTerbaru: [], uangDiTanganSaya: { total: 0 } };
  sandbox.state.kas = kasJ;
  if (sandbox.state.profiles[0]) delete sandbox.state.profiles[0].cache;
  sandbox.state.tab = "kas";
  sandbox.state.kasPanelAktif = null;
  sandbox.state.kasProgramTerpilih = "semua";
  sandbox.state.kasArsipDibukaId = null;
  sandbox.tampilKas(kasJ, false);
  let htmlKas = elemenById("app").innerHTML;
  assert.match(htmlKas, /data-chip-kas="semua"/,
    "chips Kas Semua tampil");
  assert.match(htmlKas, /data-chip-kas="prog1"/,
    "chip program Kebersihan dinamis dari data");
  assert.match(htmlKas, /data-chip-kas="prog2"/,
    "chip program Keamanan dinamis dari data");
  assert.ok(!htmlKas.includes("data-tab-jenis="),
    "tampilan Semua tanpa tab panel program");
  assert.match(htmlKas, /Pindah Saldo Antar Jenis Iuran/,
    "transfer antar program ada di Semua");
  assert.ok(!htmlKas.includes("kas-keluar-program"),
    "tidak ada dropdown pengeluaran global");
  assert.ok(!htmlKas.includes("Laporan Kas per Program"),
    "kartu laporan per program yang mengulang dihapus");
  sandbox.pilihProgramKas("prog1");
  htmlKas = elemenById("app").innerHTML;
  assert.ok(!htmlKas.includes("tab-aktif"),
    "tanpa panel terbuka: tidak ada tab hijau pekat");
  assert.match(htmlKas, /data-tab-jenis="tarikan"/, "tab Tarikan bertanda");
  assert.match(htmlKas, /data-tab-jenis="pengeluaran"/,
    "tab Pengeluaran di dalam program");
  assert.match(htmlKas, /data-tab-jenis="peserta"/, "tab Peserta bertanda");
  assert.match(htmlKas, /data-tab-jenis="riwayat"/, "tab Riwayat bertanda");
  assert.ok(!htmlKas.includes("Transfer Antar Program"),
    "tampilan satu program tanpa transfer lintas program");
  // Tombol DOM palsu untuk segarkanTombolTabKas di tempat.
  function tombolTabPalsu(programId, jenis) {
    const b = buatElemen();
    b.attrs = { "data-tab-program": programId, "data-tab-jenis": jenis };
    b.getAttribute = k => b.attrs[k];
    b.className = "kecil sekunder";
    return b;
  }
  const tabBtn = {};
  for (const [pid, jenis] of [["prog1","tarikan"],["prog1","ubah"],
      ["prog1","peserta"],["prog1","tagihan"],["prog2","peserta"]]) {
    tabBtn[pid + ":" + jenis] = tombolTabPalsu(pid, jenis);
  }
  sandbox.document.querySelectorAll = sel =>
    sel === "[data-tab-program]" ? Object.values(tabBtn) : [];
  const pesertaJ = { program: { id: "prog1", nama: "Kebersihan",
      pesertaMode: "semua", nominal: 30000 }, kk: [] };
  const tarikanJ = { program: { id: "prog1", nama: "Kebersihan",
      metodeAktif: [] }, belumBayar: [], uangDiTanganSaya: { total: 0 } };
  sandbox.api = action => Promise.resolve(
    action === "getPesertaIuran" ? pesertaJ :
    action === "tarikan" ? tarikanJ :
    action === "generateTagihan" ? { message: "Tagihan dibuat." } :
    action === "kasBootstrap" ? kasJ : {});
  // Klik Peserta -> Peserta hijau, Tarikan hijau muda, prog2 netral.
  sandbox.bukaPeserta("prog1");
  assert.match(tabBtn["prog1:peserta"].className, /tab-aktif/,
    "klik Peserta: Peserta hijau pekat");
  assert.strictEqual(tabBtn["prog1:peserta"].attrs["aria-selected"], "true");
  assert.match(tabBtn["prog1:tarikan"].className, /sekunder/,
    "klik Peserta: Tarikan hijau muda");
  assert.strictEqual(tabBtn["prog1:tarikan"].attrs["aria-selected"], "false");
  assert.match(tabBtn["prog2:peserta"].className, /sekunder/,
    "program lain tidak ikut hijau");
  await tick(); await tick();
  assert.match(elemenById("kas-panel").innerHTML, /Peserta Kebersihan/,
    "panel Peserta terbuka");
  // Refresh tampilKas (cache/segar): tab + panel tetap Peserta.
  sandbox.tampilKas(kasJ, true);
  htmlKas = elemenById("app").innerHTML;
  assert.match(htmlKas,
    /class="kecil tab-aktif"[^>]*data-tab-program="prog1" data-tab-jenis="peserta"/,
    "refresh: Peserta tetap hijau pekat di render baru");
  assert.ok(!/class="kecil tab-aktif"[^>]*data-tab-jenis="tarikan"/
    .test(htmlKas), "refresh: Tarikan tidak hijau pekat");
  assert.match(elemenById("kas-panel").innerHTML, /Peserta Kebersihan/,
    "refresh: panel Peserta dipulihkan");
  // Klik Tarikan -> hijau berpindah.
  sandbox.bukaTarikan("prog1");
  assert.match(tabBtn["prog1:tarikan"].className, /tab-aktif/,
    "klik Tarikan: Tarikan hijau pekat");
  assert.match(tabBtn["prog1:peserta"].className, /sekunder/,
    "klik Tarikan: Peserta hijau muda");
  await tick(); await tick();
  assert.match(elemenById("kas-panel").innerHTML, /Tarikan Kebersihan/);
  // Klik Ubah -> hijau berpindah ke Ubah.
  sandbox.formProgram("prog1");
  assert.match(tabBtn["prog1:ubah"].className, /tab-aktif/,
    "klik Ubah: Ubah hijau pekat");
  assert.match(tabBtn["prog1:tarikan"].className, /sekunder/);
  assert.match(elemenById("kas-panel").innerHTML, /Ubah Jenis Iuran/);
  // Batal/tutup -> netral semua.
  sandbox.tutupPanelKas();
  assert.strictEqual(sandbox.state.kasPanelAktif, null);
  assert.ok(Object.values(tabBtn).every(b => /sekunder/.test(b.className)),
    "tutup panel: semua tab netral");
  assert.strictEqual(elemenById("kas-panel").innerHTML, "");
  // Buat Tagihan: form terbuka ditandai, sesudah selesai netral lagi.
  sandbox.formGenerate("prog1");
  assert.match(tabBtn["prog1:tagihan"].className, /tab-aktif/,
    "form Buat Tagihan terbuka: ditandai");
  elemenById("gen-periode").value = "";
  f = buatForm();
  sandbox.generateTagihanUi(f.btn, "prog1");
  assert.match(f.btn.innerHTML, /Memproses…/,
    "Buat Tagihan: tombol submit Memproses");
  await tick(); await tick(); await tick();
  assert.strictEqual(sandbox.state.kasPanelAktif, null,
    "sesudah Buat Tagihan selesai: tidak ada hijau permanen");
  sandbox.segarkanTombolTabKas();
  assert.ok(Object.values(tabBtn).every(b => /sekunder/.test(b.className)),
    "sesudah Buat Tagihan: semua tab netral");
  sandbox.document.querySelectorAll = () => [];

  // 10) Panel Kas lokal dari pesertaMap/tarikanMap: klik
  //     Tarikan<->Peserta<->Ubah<->Buat Tagihan = 0 API.
  kasJ.semuaMetode = [
    { id: "m1", nama: "Tunai", jenis: "tunai", aktif: 1, detail: "" },
    { id: "m2", nama: "Transfer", jenis: "transfer", aktif: 1,
      detail: "BCA 123 a.n. Bendahara\nDANA 0812" },
    { id: "m3", nama: "QRIS", jenis: "qris", aktif: 1, detail: "" }];
  kasJ.program[0].metodeAktif = kasJ.semuaMetode;
  kasJ.pesertaMap = { prog1: { program: { id: "prog1", nama: "Kebersihan",
      pesertaMode: "peserta", nominal: 30000 },
    kk: [{ kkId: "kk1", namaKepala: "Keluarga Satu", alamat: "Gang 1",
           noRumah: "1", peserta: true, nominalKhusus: null }] } };
  kasJ.tarikanMap = { prog1: {
    belumBayar: [{ id: "t9", kkId: "kk1", kkNama: "Keluarga Satu",
      alamat: "Gang 1", noRumah: "1", labelPeriode: "Januari",
      sisa: 30000, status: "belum" }],
    uangDiTanganSaya: { total: 0, jumlahPembayaran: 0 } } };
  kasJ.pembayaranSaya = [{ programNama: "Kebersihan", jumlah: 30000,
    metodeNama: "QRIS", metodeJenis: "qris", status: "terverifikasi" },
    { programNama: "Kebersihan", jumlah: 30000, metodeNama: "DANA",
      metodeJenis: "ewallet", status: "terverifikasi" }];
  sandbox.state.kas = kasJ;
  sandbox.state.tab = "kas";
  sandbox.state.kasPanelAktif = null;
  let panggilanPanel = [];
  sandbox.api = action => { panggilanPanel.push(action);
    return Promise.resolve({}); };
  sandbox.tampilKas(kasJ, false);
  let html10 = elemenById("app").innerHTML;
  assert.match(html10, /Transfer \(QRIS\)/,
    "riwayat QRIS dilabeli Transfer (QRIS)");
  assert.match(html10, /Transfer \(E-Wallet\)/,
    "riwayat e-wallet dilabeli Transfer (E-Wallet)");
  sandbox.document.querySelectorAll = sel =>
    sel === "[data-tab-program]" ? Object.values(tabBtn) : [];
  sandbox.bukaTarikan("prog1");
  assert.match(elemenById("kas-panel").innerHTML, /Tarikan Kebersihan/);
  assert.match(elemenById("kas-panel").innerHTML, /Keluarga Satu/);
  assert.ok(!elemenById("kas-panel").innerHTML.includes("QRIS"),
    "pilihan metode tarikan hanya Tunai/Transfer");
  sandbox.bukaPeserta("prog1");
  assert.match(elemenById("kas-panel").innerHTML, /Peserta Kebersihan/);
  assert.match(tabBtn["prog1:peserta"].className, /tab-aktif/);
  sandbox.formProgram("prog1");
  assert.match(elemenById("kas-panel").innerHTML, /Ubah Jenis Iuran/);
  assert.ok(!elemenById("kas-panel").innerHTML.includes("QRIS"),
    "metode per program hanya Tunai/Transfer");
  assert.match(elemenById("kas-panel").innerHTML, /Tunai/);
  assert.match(elemenById("kas-panel").innerHTML, /Transfer/);
  sandbox.formGenerate("prog1");
  assert.match(elemenById("kas-panel").innerHTML, /Buat Tagihan/);
  sandbox.bukaTarikan("prog1");
  assert.match(tabBtn["prog1:tarikan"].className, /tab-aktif/,
    "kembali ke Tarikan: hijau mengikuti");
  assert.deepStrictEqual(panggilanPanel, [],
    "klik panel Tarikan/Peserta/Ubah/Buat Tagihan = 0 API");
  sandbox.document.querySelectorAll = () => [];

  // 11) Warga skala besar lokal: 200 KK, 30 pertama, tampil lagi,
  //     cari nama KK, filter, detail nama saja, tab, form KK = 0 API.
  sandbox.state.profiles = [{ id: "rt1", url: "https://x/exec", token: "t",
    label: "RT Uji", wilayah: { namaWilayah: "RT Uji" },
    profile: { id: "u1", nama: "Admin", hp: "0812", jabatan: [],
      hakAkses: ["kelola_warga", "kelola_jabatan", "kelola_kas",
                 "kelola_pengaturan"] } }];
  sandbox.state.activeId = "rt1";
  sandbox.state.tab = "lainnya";
  const kk200 = Array.from({ length: 200 }, (_, i) => ({
    id: "kk" + i, namaKepala: "Kepala " + i, alamat: "Gang " + (i % 7),
    noRumah: String(i + 1),
    status: i === 9 ? "menunggu" : i < 190 ? "aktif" : "nonaktif" }));
  const lainnyaJ = {
    warga: [
      { id: "w5", nama: "Akun Bendahara", hp: "0815", kkId: "kk5",
        kk: "Kepala 5", status: "aktif", jabatan: ["Bendahara"],
        jabatanIds: ["j1"] },
      { id: "wm", nama: "Warga Menunggu", hp: "0816", kkId: "kk9",
        kk: "Kepala 9", alamat: "Gang 2", noRumah: "10",
        status: "menunggu", jabatan: [], jabatanIds: [] },
      { id: "wr", nama: "Warga Reset", hp: "0817", kkId: "kk6",
        status: "aktif", jabatan: [], jabatanIds: [],
        pinResetRequestedAt: "2026-12-30" }],
    kk: kk200,
    jabatan: [{ id: "j1", nama: "Bendahara", hakAkses: ["kelola_kas"],
                urutan: 1 }],
    metode: [
      { id: "m1", nama: "Tunai", jenis: "tunai", aktif: 1, detail: "" },
      { id: "m2", nama: "Transfer", jenis: "transfer", aktif: 1,
        detail: "BCA 123 a.n. Bendahara\nDANA 0812" },
      { id: "m3", nama: "QRIS", jenis: "qris", aktif: 1, detail: "" }],
    wilayah: { namaWilayah: "RT Uji", namaSatuan: "RT", nomorSatuan: "05" } };
  sandbox.state.lainnya = lainnyaJ;
  sandbox.state.wargaTab = "kk"; sandbox.state.wargaCari = "";
  sandbox.state.wargaFilterStatus = "semua"; sandbox.state.wargaTampil = 30;
  sandbox.state.wargaDetailKkId = null; sandbox.state.wargaFormKK = false;
  sandbox.tandaiLayarDimuat("lainnya");
  let panggilanWarga = [];
  sandbox.api = action => { panggilanWarga.push(action);
    return Promise.resolve({}); };
  sandbox.renderWarga();
  let htmlWarga = elemenById("app").innerHTML;
  assert.strictEqual((htmlWarga.match(/data-kk-baris/g) || []).length, 30,
    "200 KK: render bertahap 30 pertama");
  assert.match(htmlWarga, /Menampilkan 30 dari 200 warga/);
  assert.ok(htmlWarga.indexOf("+ Tambah Warga") <
            htmlWarga.indexOf('id="daftar-kk"'),
    "tombol Tambah Warga di atas daftar");
  sandbox.tampilLagiKK();
  assert.strictEqual(
    (elemenById("daftar-kk").innerHTML.match(/data-kk-baris/g) || []).length,
    60, "Tampilkan lagi: 60 KK");
  sandbox.cariWarga("Kepala 5");
  assert.ok(
    (elemenById("daftar-kk").innerHTML.match(/data-kk-baris/g) || []).length >= 1,
    "cari nama KK menemukan KK-nya");
  assert.match(elemenById("daftar-kk").innerHTML, /Kepala 5/);
  assert.ok(!/anggota/i.test(elemenById("daftar-kk").innerHTML),
    "daftar KK tanpa hitungan keluarga");
  sandbox.cariWarga("Akun Bendahara");
  assert.strictEqual(
    (elemenById("daftar-kk").innerHTML.match(/data-kk-baris/g) || []).length,
    0, "pencarian KK hanya nama/nomor rumah/alamat");
  sandbox.cariWarga(""); sandbox.filterStatusKK("nonaktif");
  assert.strictEqual(
    (elemenById("daftar-kk").innerHTML.match(/data-kk-baris/g) || []).length,
    10, "filter status KK lokal");
  sandbox.filterStatusKK("semua");
  sandbox.bukaDetailKK("kk5");
  htmlWarga = elemenById("app").innerHTML;
  assert.match(htmlWarga, /Kepala 5/, "detail KK: nama tampil");
  assert.match(htmlWarga, /No\. rumah 6/, "detail KK: nomor rumah");
  assert.match(htmlWarga, /status aktif/, "detail KK: status");
  assert.ok(!/anggota/i.test(htmlWarga), "detail KK tanpa keluarga");
  assert.ok(htmlWarga.includes("Akun Bendahara"),
    "detail KK menampilkan semua akun KK");
  sandbox.kembaliDaftarKK();
  sandbox.bukaTabWarga("persetujuan");
  htmlWarga = elemenById("app").innerHTML;
  assert.match(htmlWarga, /Warga Menunggu/, "tab Persetujuan sendiri");
  assert.match(htmlWarga, /Pilih Warga/, "persetujuan: pilihan KK");
  assert.match(htmlWarga, /Kepala 9 · No\. rumah 10/,
    "pilihan KK nama + nomor rumah");
  assert.match(htmlWarga, /<option value="kk9" selected>/,
    "default KK hasil pendaftaran");
  assert.match(htmlWarga, /<option value="kk5">Kepala 5 · No\. rumah 6/,
    "KK lama bisa dipilih");
  assert.match(htmlWarga, /Konfirmasi/);
  assert.match(htmlWarga, /Warga Reset/,
    "permintaan reset PIN di Persetujuan");
  sandbox.bukaTabWarga("jabatan");
  htmlWarga = elemenById("app").innerHTML;
  assert.match(htmlWarga, /Bendahara/, "tab Jabatan tampil");
  assert.match(htmlWarga, /Akun Bendahara/, "aksi akun nama di Jabatan");
  assert.match(htmlWarga, /Reset PIN/, "reset PIN tetap ada");
  assert.match(htmlWarga, /Nonaktifkan/, "nonaktifkan tetap ada");
  assert.match(htmlWarga, /Simpan jabatan/, "jabatan per warga tetap");
  sandbox.bukaTabWarga("kk");
  sandbox.bukaFormKK();
  assert.match(elemenById("app").innerHTML, /Tambah Warga/);
  assert.ok(!elemenById("app").innerHTML.includes('id="daftar-kk"'),
    "form Tambah Warga layar terpisah, bukan di bawah daftar");
  sandbox.batalFormKK();
  assert.deepStrictEqual(panggilanWarga, [],
    "buka Warga dari cache + cari/filter/detail/tab/form = 0 API");
  sandbox.bukaTabWarga("persetujuan");
  elemenById("approve-kk-wm").value = "kk5";
  let approveData = null;
  sandbox.api = (action, data) => {
    if (action === "approveWarga") approveData = data;
    if (action === "lainnyaBootstrap") return Promise.resolve(lainnyaJ);
    return Promise.resolve({ status: "ok", kkId: "kk5",
      kkDibersihkanId: "kk9" });
  };
  sandbox.setujuiWarga(buatForm().btn, "wm");
  await new Promise(r => setTimeout(r, 20));
  assert.strictEqual(approveData.kkId, "kk5", "KK lama pilihan terkirim");
  assert.strictEqual(lainnyaJ.warga.find(w => w.id === "wm").kkId, "kk5",
    "akun terhubung ke KK lama");
  assert.ok(!lainnyaJ.kk.some(k => k.id === "kk9"),
    "KK dobel kosong dibersihkan dari daftar lokal");

  // 12) Sub-layar Lainnya dari satu cache: 0 API berpindah.
  sandbox.renderJabatan();
  assert.match(elemenById("app").innerHTML, /Jabatan &amp; Hak Akses/);
  sandbox.formJabatan("j1");
  assert.match(elemenById("app").innerHTML, /Ubah jabatan/);
  sandbox.renderJabatan(); // Batal form: kembali lokal, bukan tertahan guard
  assert.match(elemenById("app").innerHTML, /Jabatan &amp; Hak Akses/);
  sandbox.renderMetode();
  let htmlMetode = elemenById("app").innerHTML;
  assert.strictEqual((htmlMetode.match(/simpanMetode\(this/g) || []).length,
    2, "pengaturan metode tepat dua");
  assert.match(htmlMetode, /<textarea id="metode-detail-transfer"/,
    "detail Transfer textarea multi-baris");
  assert.match(htmlMetode, /BCA 123 a\.n\. Bendahara\nDANA 0812/,
    "detail Transfer multi-baris utuh");
  assert.ok(!htmlMetode.includes("'qris'"),
    "QRIS bukan baris metode pengaturan (hanya contoh isi detail Transfer)");
  assert.ok(!htmlMetode.includes("Tambah metode"), "tidak ada tambah metode");
  sandbox.renderPengaturan();
  assert.match(elemenById("app").innerHTML, /RT Uji/,
    "Pengaturan dari cache lainnyaBootstrap");
  sandbox.renderWarga();
  assert.deepStrictEqual(panggilanWarga, [],
    "berpindah sub-layar Lainnya = 0 API");

  // 13) Beranda: 1 request berandaBootstrap, buka lagi 0 API.
  delete sandbox.state.layarDimuat[sandbox.kunciDimuat("beranda")];
  sandbox.state.beranda = null;
  if (sandbox.state.profiles[0].cache)
    delete sandbox.state.profiles[0].cache.beranda;
  sandbox.state.tab = "beranda";
  const panggilanBeranda = [];
  sandbox.api = action => { panggilanBeranda.push(action);
    return Promise.resolve({ dashboard: {
      wilayah: { namaWilayah: "RT Uji" }, jumlahKK: 200,
      jumlahWargaAktif: 10, menungguPersetujuan: 0, kas: null,
      permintaanResetPin: 0 }, pengurus: [] }); };
  sandbox.renderBeranda();
  await tick(); await tick();
  assert.deepStrictEqual(panggilanBeranda,
    ["berandaBootstrap", "pasangTriggerHarianWargaKu"],
    "Beranda 1 request gabungan + pasang trigger harian sekali");
  sandbox.renderBeranda();
  await tick();
  assert.deepStrictEqual(panggilanBeranda,
    ["berandaBootstrap", "pasangTriggerHarianWargaKu"],
    "Beranda termuat: buka lagi 0 API, trigger tidak diulang");

  // 14) Prefetch berurutan kas -> tabungan -> lainnya -> beranda.
  if (selesaikan) selesaikan(kasJ); // selesaikan refresh mock lama
  await tick(); await tick();
  for (const jenis of ["kas", "tabungan", "kegiatan", "laporan", "lainnya", "beranda"])
    delete sandbox.state.layarDimuat[sandbox.kunciDimuat(jenis)];
  sandbox.state.prefetchJanji = null; sandbox.state.prefetchLagi = false;
  sandbox.state.prefetchJeda = 0;
  const urutanPrefetch = [];
  sandbox.api = action => { urutanPrefetch.push(action);
    const payload = action === "kasBootstrap" ? kasJ
      : action === "tabunganBootstrap"
        ? { program: [], transaksi: [], metodeAktif: [], kkAktif: [],
            bolehKelolaTabungan: true, ringkasan: {} }
      : action === "kegiatanBootstrap"
        ? { bolehKelolaRonda: true, bolehKelolaKegiatan: true, kkAktif: [],
            ronda: { regu: [], malamIni: { nama: [] }, pengecualian: [],
              kehadiran: [] }, kegiatan: [] }
      : action === "laporanBootstrap"
        ? { kategori: [], laporan: [], kegiatan: [], bolehKelola: false,
            badges: {} }
      : action === "lainnyaBootstrap" ? lainnyaJ
      : { dashboard: { wilayah: { namaWilayah: "RT Uji" }, jumlahKK: 200,
          jumlahWargaAktif: 10, kas: null }, pengurus: [] };
    return action === "kasBootstrap"
      ? new Promise(res => setTimeout(() => res(payload), 20))
      : Promise.resolve(payload); };
  sandbox.jadwalkanPrefetch();
  await sandbox.state.prefetchJanji;
  assert.deepStrictEqual(urutanPrefetch,
    ["kasBootstrap", "tabunganBootstrap", "kegiatanBootstrap",
     "laporanBootstrap", "lainnyaBootstrap", "berandaBootstrap"],
    "prefetch berurutan, tidak paralel");
  assert.ok(sandbox.layarSudahDimuat("kas") &&
            sandbox.layarSudahDimuat("lainnya") &&
            sandbox.layarSudahDimuat("beranda"),
    "prefetch mengisi cache semua layar");
  sandbox.state.profiles[0].token = "";
  sandbox.state.prefetchJanji = null;
  urutanPrefetch.length = 0;
  assert.strictEqual(sandbox.jadwalkanPrefetch(), null,
    "prefetch tidak jalan bila belum login");
  assert.deepStrictEqual(urutanPrefetch, []);
  sandbox.state.profiles[0].token = "t";
  sandbox.state.prefetchJeda = 60000;

  // 15) Tulis kas: lokal seketika + refresh latar non-blokir,
  //     panel & tab aktif tetap Tarikan.
  sandbox.state.tab = "kas";
  sandbox.state.kas = kasJ;
  sandbox.state.kasPanelAktif = null;
  sandbox.tampilKas(kasJ, false);
  sandbox.bukaTarikan("prog1"); // lokal dari tarikanMap
  elemenById("tarik-jumlah-t9").value = "30000";
  elemenById("tarik-metode-t9").value = "m1";
  const panggilanTulis = []; let selesaikanBootstrap;
  sandbox.api = action => { panggilanTulis.push(action);
    if (action === "bayarTagihan")
      return Promise.resolve({ message: "Pembayaran tercatat." });
    return new Promise(res => { selesaikanBootstrap = res; }); };
  f = buatForm();
  sandbox.bayarTarikan(f.btn, "t9");
  // v0.1.0-beta: konfirmasi kustom nama+nominal dulu sebelum terkirim.
  assert.deepStrictEqual(panggilanTulis, [],
    "belum terkirim sebelum konfirmasi");
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Konfirmasi Pembayaran Iuran/);
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  assert.deepStrictEqual(panggilanTulis, ["bayarTagihan", "kasBootstrap"],
    "tulis kas lalu refresh kasBootstrap latar belakang");
  assert.match(elemenById("kas-panel").innerHTML, /Semua peserta sudah lunas/,
    "state lokal diperbarui seketika sebelum refresh selesai");
  assert.strictEqual(sandbox.state.kasPanelAktif.jenis, "tarikan",
    "panel aktif tetap Tarikan sesudah tulis");
  selesaikanBootstrap(kasJ);
  await tick(); await tick();
  sandbox.modalBatal(); // tutup modal sukses pembayaran
  assert.match(elemenById("kas-panel").innerHTML, /Tarikan Kebersihan/,
    "refresh selesai: panel Tarikan dipulihkan dari tarikanMap");
  sandbox.state.profiles[0].token = "t";

  // 16) Tabungan: panel lokal 0 API, tab hijau mengikuti, badge
  //     pengajuan, form program, riwayat; tanpa kata keluarga.
  const tabJ = {
    bolehKelolaTabungan: true,
    metodeAktif: [
      { id: "m1", nama: "Tunai", jenis: "tunai", detail: "" },
      { id: "m2", nama: "Transfer", jenis: "transfer",
        detail: "BCA 123" }],
    kkAktif: [{ id: "kk5", namaKepala: "Nunung", alamat: "Gang 1",
                noRumah: "2" }],
    program: [{
      id: "tab1", nama: "Tabungan Qurban", deskripsi: "Untuk qurban",
      model: "target", tanggalMulai: "2026-01-01",
      tanggalTarikDibuka: "2099-01-01", tanggalSelesai: "2099-02-01",
      targetNominal: 1000000, setoranMinimum: 10000,
      pesertaMode: "pilihan", pesertaKkIds: ["kk5"], metodeIds: [],
      metodeAktif: [
        { id: "m1", nama: "Tunai", jenis: "tunai", detail: "" },
        { id: "m2", nama: "Transfer", jenis: "transfer",
          detail: "BCA 123" }],
      aktif: true, terkunci: true, sayaPeserta: true,
      saldoSaya: 250000, tersediaSaya: 250000, progresSaya: 25,
      totalTitipan: 250000,
      peserta: [{ kkId: "kk5", namaKepala: "Nunung", alamat: "Gang 1",
                  noRumah: "2", saldo: 250000, tersedia: 250000 }] }],
    transaksi: [
      { id: "tr1", programId: "tab1", kkId: "kk5", kkNama: "Nunung",
        noRumah: "2", jenis: "setor", jumlah: 250000,
        status: "tercatat", metodeJenis: "tunai", metodeNama: "Tunai",
        createdAt: "2026-12-30", dicatatOlehNama: "Admin" },
      { id: "tr2", programId: "tab1", kkId: "kk5", kkNama: "Nunung",
        noRumah: "2", jenis: "setor", jumlah: 50000,
        status: "menunggu_verifikasi", metodeJenis: "transfer",
        buktiRef: "REF1", createdAt: "2026-12-30" }],
    ringkasan: { saldoSaya: 250000, jumlahProgramSaya: 1,
      pengajuanMenungguSaya: 0, menungguPengurus: 1 } };
  sandbox.state.tab = "tabungan";
  sandbox.state.tabungan = tabJ;
  sandbox.state.tabunganPanelAktif = null;
  sandbox.state.tabunganFormProgram = null;
  let panggilanTab = [];
  sandbox.api = action => { panggilanTab.push(action);
    return Promise.resolve({}); };
  sandbox.tampilTabungan(tabJ, false);
  let htmlTab = elemenById("app").innerHTML;
  assert.match(htmlTab, /Tabungan Qurban/);
  assert.match(htmlTab, /Target terkunci/);
  assert.match(htmlTab, /terkunci · dibagi 1 Januari 2099/);
  assert.match(htmlTab, /Mulai 1 Januari 2026 · dibagi 1 Januari 2099/,
    "kartu program: mulai + dibagi");
  assert.ok(!/· selesai/.test(htmlTab),
    "kartu program tanpa tanggal selesai lama");
  assert.match(htmlTab, /1 pengajuan menunggu/);
  assert.match(htmlTab, /25%/);
  assert.ok(!/anggota/i.test(htmlTab), "layar Tabungan tanpa keluarga");
  // v0.1.0-beta: program terkunci tanpa tombol Tarik biasa, hanya mendesak.
  assert.match(htmlTab, /Tarik Mendesak/);
  assert.ok(!/data-tab-jenis="tarik"/.test(htmlTab),
    "tidak ada tab Tarik normal pada program terkunci");
  sandbox.bukaPanelTabungan("tab1", "tarik-mendesak");
  htmlTab = elemenById("app").innerHTML;
  assert.match(htmlTab, /Alasan mendesak \(wajib\)/);
  assert.match(htmlTab, /Ajukan Tarik Mendesak/);
  sandbox.bukaPanelTabungan("tab1", "tarik-mendesak"); // tutup lagi
  sandbox.bukaPanelTabungan("tab1", "peserta");
  htmlTab = elemenById("app").innerHTML;
  assert.match(htmlTab, /Peserta &amp; Saldo/);
  assert.match(htmlTab, /Nunung/);
  assert.match(htmlTab,
    /class="kecil tab-aktif"[^>]*data-tab-jenis="peserta"/,
    "tab Peserta hijau pekat saat panelnya terbuka");
  sandbox.cariPesertaTabungan("Nunung");
  assert.match(elemenById("tab-daftar-peserta-tab1").innerHTML, /Nunung/);
  sandbox.bukaPanelTabungan("tab1", "pengajuan");
  htmlTab = elemenById("app").innerHTML;
  assert.match(htmlTab, /Pengajuan Menunggu \(1\)/);
  assert.match(htmlTab, /Verifikasi/);
  assert.match(htmlTab,
    /class="kecil tab-aktif"[^>]*data-tab-jenis="pengajuan"/,
    "hijau berpindah ke Pengajuan");
  sandbox.bukaPanelTabungan("tab1", "riwayat");
  assert.match(elemenById("app").innerHTML, /Koreksi/);
  sandbox.formProgramTabungan();
  htmlTab = elemenById("app").innerHTML;
  assert.match(htmlTab, /Buat Jenis Tabungan/);
  assert.match(htmlTab, /Target terkunci/);
  assert.match(htmlTab, /Nunung · No\. rumah 2/);
  // Form hanya tanggal mulai + tanggal dibagi, tanpa selesai.
  assert.match(htmlTab, /Tanggal mulai/);
  assert.match(htmlTab, /Mulai nabung, mis\. 1 Januari/);
  assert.match(htmlTab, /Tanggal dibagi/);
  assert.match(htmlTab, /2 minggu sebelum Hari Raya\/Qurban/);
  assert.ok(!htmlTab.includes("tab-prog-selesai") &&
    !htmlTab.includes("Tanggal selesai"),
    "form program tanpa field tanggal selesai");
  assert.match(htmlTab, /id="tab-prog-buka-wadah" style="display:none"/,
    "tanggal dibagi sembunyi saat model Bebas");
  sandbox.ubahModelTabungan("target");
  assert.strictEqual(
    elemenById("tab-prog-buka-wadah").style.display, "",
    "tanggal dibagi tampil saat model Target terkunci");
  sandbox.ubahModelTabungan("bebas");
  assert.strictEqual(
    elemenById("tab-prog-buka-wadah").style.display, "none",
    "tanggal dibagi sembunyi lagi saat model Bebas");
  sandbox.batalFormProgramTabungan();
  assert.deepStrictEqual(panggilanTab, [],
    "beralih panel/program/form Tabungan = 0 API");

  // --- v0.1.0-beta fungsional: scan memilih KK + konfirmasi nama/nominal ---
  const payloadEkoUi = "WARGAKU-KK-v1|rt1|kkEko|kodeeko123";
  sandbox.state.profiles = [{ id: "rt1", label: "Rt.5 Rw.1 Berkoh",
    url: "https://x/exec", token: "t",
    profile: { id: "u1", nama: "Bendahara", jabatan: [],
      hakAkses: ["kelola_warga", "kelola_kas", "kelola_tabungan"] } }];
  sandbox.state.activeId = "rt1";
  const tabQrJ = { bolehKelolaTabungan: true,
    program: [{ id: "tabqr", nama: "Tabungan QR", model: "bebas",
      aktif: true, terkunci: false, sayaPeserta: false,
      metodeAktif: [{ id: "m1", nama: "Tunai", jenis: "tunai" }],
      totalTitipan: 0,
      peserta: [
        { kkId: "kkEko", namaKepala: "Eko Tanpa HP", noRumah: "7",
          alamat: "Gang Melati", saldo: 0, tersedia: 0,
          qrPayload: payloadEkoUi },
        { kkId: "kk5", namaKepala: "Nunung", noRumah: "2",
          alamat: "", saldo: 0, tersedia: 0,
          qrPayload: "WARGAKU-KK-v1|rt1|kk5|kodenunung" }] }],
    transaksi: [], kkAktif: [],
    ringkasan: { saldoSaya: 0, jumlahProgramSaya: 0,
      pengajuanMenungguSaya: 0, menungguPengurus: 0 } };
  sandbox.state.tab = "tabungan";
  sandbox.state.tabungan = tabQrJ;
  sandbox.state.tabunganPanelAktif = { programId: "tabqr", jenis: "catat" };
  sandbox.state.tabunganFormProgram = null;
  sandbox.state.tabunganQr = {};
  let apiQr = [];
  sandbox.api = (action, data) => { apiQr.push([action, data]);
    if (action === "catatSetorTabungan")
      return Promise.resolve({ status: "ok", saldo: 50000 });
    if (action === "bayarTagihan")
      return Promise.resolve({ status: "ok", pembayaran: [] });
    return Promise.resolve(tabQrJ); };
  sandbox.tampilTabungan(tabQrJ, false);
  assert.match(elemenById("app").innerHTML, /Pindai Kartu Warga/);
  sandbox.hasilScanKK(payloadEkoUi, "tabungan-setor", "tabqr");
  assert.strictEqual(elemenById("tab-setor-kk-tabqr").value, "kkEko",
    "scan memilih KK yang benar untuk setor tabungan");
  assert.match(elemenById("tab-qr-banner-setor-tabqr").innerHTML,
    /Eko Tanpa HP/, "nama besar tampil sesudah scan");
  assert.match(elemenById("tab-qr-banner-setor-tabqr").innerHTML,
    /No\. rumah 7/);
  elemenById("tab-setor-jumlah-tabqr").value = "50000";
  elemenById("tab-setor-metode-tabqr").value = "m1";
  elemenById("tab-setor-ket-tabqr").value = "";
  sandbox.catatSetorTabunganUi(buatElemen(), "tabqr");
  const modalSetor = elemenById("modal-konfirmasi").innerHTML;
  assert.match(modalSetor, /Konfirmasi Setor Tabungan/);
  assert.match(modalSetor, /Eko Tanpa HP/, "konfirmasi menyebut nama");
  assert.match(modalSetor, /Rp50\.000/, "konfirmasi menyebut nominal");
  assert.match(modalSetor, /Tabungan QR/);
  assert.match(modalSetor, /pindai Kartu Warga/);
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const kirimSetor = apiQr.find(x => x[0] === "catatSetorTabungan");
  assert.ok(kirimSetor && kirimSetor[1].qrPayload === payloadEkoUi,
    "payload QR dikirim untuk validasi server");
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Saldo baru: Rp50\.000/, "layar sukses nama+nominal+saldo baru");
  sandbox.modalBatal();

  // Scan tarikan memilih tagihan yang benar + konfirmasi.
  sandbox.state.kasTarikan = {
    program: { id: "kasqr", nama: "Kas QR",
      metodeAktif: [{ id: "m1", nama: "Tunai", jenis: "tunai" }] },
    belumBayar: [{ id: "tg1", kkId: "kkEko", kkNama: "Eko Tanpa HP",
      noRumah: "7", alamat: "Gang Melati", labelPeriode: "Desember 2026",
      nominal: 30000, terbayar: 0, sisa: 30000, status: "belum",
      qrPayload: payloadEkoUi }],
    uangDiTanganSaya: { total: 0, jumlahPembayaran: 0 } };
  sandbox.state.kas = { program: [], tarikanMap: {}, pesertaMap: {},
    kkAktif: [{ id: "kkEko", namaKepala: "Eko Tanpa HP", noRumah: "7",
      qrPayload: payloadEkoUi }] };
  sandbox.tampilTarikan(sandbox.state.kasTarikan, false);
  sandbox.hasilScanKK(payloadEkoUi, "tarikan", "kasqr");
  assert.match(elemenById("kas-panel").innerHTML, /qr-sorot/,
    "tagihan hasil scan disorot");
  assert.match(elemenById("kas-panel").innerHTML, /Kartu Warga terbaca/);
  elemenById("tarik-jumlah-tg1").value = "30000";
  elemenById("tarik-metode-tg1").value = "m1";
  sandbox.bayarTarikan(buatElemen(), "tg1");
  const modalBayar = elemenById("modal-konfirmasi").innerHTML;
  assert.match(modalBayar, /Eko Tanpa HP/);
  assert.match(modalBayar, /Rp30\.000/);
  assert.match(modalBayar, /Kas QR/);
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const kirimBayar = apiQr.find(x => x[0] === "bayarTagihan");
  assert.ok(kirimBayar && kirimBayar[1].qrPayload === payloadEkoUi);
  sandbox.modalBatal();
  // QR asing/bukan kartu ditolak jelas di UI.
  sandbox.hasilScanKK("https://contoh.id/qr", "beranda");
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /bukan Kartu WargaKu/);
  sandbox.modalBatal();

  // Cetak semua kartu: grid nama + bridge PDF nama file jelas.
  sandbox.state.lainnya = { kk: [
    { id: "kkEko", namaKepala: "Eko Tanpa HP", noRumah: "7",
      alamat: "Gang Melati", status: "aktif", qrPayload: payloadEkoUi },
    { id: "kk5", namaKepala: "Nunung", noRumah: "2", alamat: "",
      status: "aktif", qrPayload: "WARGAKU-KK-v1|rt1|kk5|kodenunung" }],
    warga: [], jabatan: [] };
  sandbox.renderCetakSemuaKartu();
  assert.match(elemenById("app").innerHTML, /grid-kartu/);
  assert.match(elemenById("app").innerHTML, /Eko Tanpa HP/);
  assert.match(elemenById("app").innerHTML, /Nunung/);
  let cetakPanggilan = [];
  sandbox.AndroidApp = { cetakPdf: (judul, namaFile) =>
    cetakPanggilan.push([judul, namaFile]) };
  sandbox.cetakSemuaKartuQr();
  await new Promise(r => setTimeout(r, 420));
  assert.deepStrictEqual(cetakPanggilan,
    [["Kartu Warga Semua Warga", "Kartu-QR-Semua-Warga-Rt-5-Rw-1-Berkoh.pdf"]],
    "bridge print kartu terpanggil dengan judul/nama file benar");

  // Laporan: filter periode + render kas/tabungan + bridge mock.
  const rentangBulanIni = sandbox.hitungRentangPeriode(
    "bulan-ini", "", "", "", new Date(2026, 11, 30));
  assert.deepStrictEqual(
    [rentangBulanIni.mulai, rentangBulanIni.selesai,
     rentangBulanIni.label, rentangBulanIni.slug],
    ["2026-12-01", "2026-12-31", "Desember 2026", "2026-12"]);
  assert.strictEqual(sandbox.hitungRentangPeriode(
    "bulan", "2026-02", "", "").selesai, "2026-02-28");
  assert.strictEqual(sandbox.hitungRentangPeriode(
    "rentang", "", "2026-12-01", "2026-12-15").slug,
    "2026-12-01_2026-12-15");
  assert.strictEqual(sandbox.hitungRentangPeriode("semua").mulai, "");
  assert.throws(() => sandbox.hitungRentangPeriode(
    "rentang", "", "2026-12-31", "2026-12-01"), /sesudah/);
  const dataKasPdf = { jenis: "kas",
    wilayah: { namaWilayah: "Rt.5 Rw.1 Berkoh",
      desaKelurahan: "Berkoh", kecamatan: "Purwokerto Selatan",
      kabupatenKota: "Banyumas" },
    tanggalCetak: "2026-12-30",
    program: [{ bolehNama: true,
      ringkasan: { programId: "kasqr", nama: "Kas QR", aktif: true,
        saldoAwal: 0, pemasukanIuran: 30000, pemasukanLain: 0,
        pengeluaran: 5000, transferMasuk: 0, transferKeluar: 0,
        koreksi: 0, saldoAkhir: 25000, jumlahLunas: 1, jumlahBelum: 1,
        totalTagihan: 60000, totalTerbayar: 30000,
        totalTunggakan: 30000 },
      tagihan: [{ kkNama: "Nunung", noRumah: "2",
        labelPeriode: "Desember 2026", nominal: 30000, terbayar: 0,
        sisa: 30000, status: "belum" }],
      rincian: [{ tanggal: "2026-12-30", nama: "Eko Tanpa HP",
        noRumah: "7", keterangan: "Iuran Tunai", metode: "Tunai",
        jumlah: 30000 }] }],
    total: { saldoAwal: 0, pemasukanIuran: 30000, pemasukanLain: 0,
      pengeluaran: 5000, transferMasuk: 0, transferKeluar: 0,
      koreksi: 0, saldoAkhir: 25000 },
    penandaTangan: { bendahara: { jabatan: "Bendahara", nama: "Budi" },
      ketua: { jabatan: "Ketua RT", nama: "Portal" } } };
  sandbox.renderPratinjauLaporan(dataKasPdf,
    { jenis: "kas", programId: "kasqr", rentang: rentangBulanIni });
  let htmlLap = elemenById("app").innerHTML;
  assert.match(htmlLap, /Rt\.5 Rw\.1 Berkoh/, "kop wilayah");
  assert.match(htmlLap, /Laporan Kas &amp; Iuran/);
  assert.match(htmlLap, /Periode: Desember 2026/);
  assert.match(htmlLap, /Rp25\.000/, "saldo akhir laporan kas");
  assert.match(htmlLap, /Nunung/, "daftar tagihan per nama");
  assert.match(htmlLap, /Bendahara/);
  assert.match(htmlLap, /Ketua RT/);
  assert.strictEqual(sandbox.state.laporanTerakhir.namaFile,
    "Laporan-Kas-Rt-5-Rw-1-Berkoh-2026-12.pdf");
  cetakPanggilan = [];
  assert.strictEqual(sandbox.cetakLaporanPdf(), true);
  assert.deepStrictEqual(cetakPanggilan,
    [["Laporan Kas", "Laporan-Kas-Rt-5-Rw-1-Berkoh-2026-12.pdf"]],
    "bridge print laporan kas judul/nama file benar");
  const dataTabPdf = { jenis: "tabungan", bolehSemuaNama: true,
    wilayah: dataKasPdf.wilayah, tanggalCetak: "2026-12-30",
    program: [{ ringkasan: { programId: "tabqr", nama: "Tabungan QR",
        aktif: true, saldoAwal: 0, setor: 75000, tarik: 0, koreksi: 0,
        saldoAkhir: 75000, totalTitipanSekarang: 75000 },
      saldoPerKK: [{ kkId: "kkEko", namaKepala: "Eko Tanpa HP",
        noRumah: "7", saldo: 75000 }],
      rincian: [{ tanggal: "2026-12-30", kkNama: "Eko Tanpa HP",
        noRumah: "7", jenis: "setor", jumlah: 50000,
        status: "tercatat", metode: "Tunai", keterangan: "" }],
      menunggu: [{ tanggal: "2026-12-30", kkNama: "Nunung",
        noRumah: "2", jenis: "tarik", jumlah: -10000,
        status: "menunggu_persetujuan", keterangan: "" }] }],
    total: { saldoAwal: 0, setor: 75000, tarik: 0, koreksi: 0,
      saldoAkhir: 75000, totalTitipanSekarang: 75000 },
    penandaTangan: dataKasPdf.penandaTangan };
  sandbox.renderPratinjauLaporan(dataTabPdf,
    { jenis: "tabungan", programId: "tabqr", rentang: rentangBulanIni });
  htmlLap = elemenById("app").innerHTML;
  assert.match(htmlLap, /Laporan Tabungan Warga/);
  assert.match(htmlLap, /Saldo per Warga/);
  assert.match(htmlLap, /Pengajuan Menunggu/);
  assert.match(htmlLap, /belum mengubah saldo/);
  cetakPanggilan = [];
  sandbox.cetakLaporanPdf();
  assert.deepStrictEqual(cetakPanggilan,
    [["Laporan Tabungan",
      "Laporan-Tabungan-Rt-5-Rw-1-Berkoh-2026-12.pdf"]]);


  // 17) v0.1.0-beta regresi: edit regu ronda kosong lalu ubah regu terisi.
  // Server mengirim hari ANGKA 1-7 + namaHari; panel harus terbuka.
  const namaHariUi = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat",
    "Sabtu", "Minggu"];
  const rondaJ = namaSenin => ({
    bolehKelolaRonda: true, bolehKelolaKegiatan: true,
    kkAktif: [
      { id: "kkEko", namaKepala: "Eko Tanpa HP", noRumah: "7",
        punyaAkun: false },
      { id: "kk5", namaKepala: "Nunung", noRumah: "2",
        punyaAkun: true }],
    ronda: { hariIni: 3, namaHariIni: "Rabu",
      tanggalHariIni: "2026-12-30",
      regu: namaSenin === null ? [] : namaHariUi.map((namaHari, i) => ({
        hari: i + 1, namaHari,
        kkIds: i === 0 ? namaSenin.ids : [],
        nama: i === 0 ? namaSenin.nama : [] })),
      malamIni: { hari: 3, namaHari: "Rabu", tanggal: "2026-12-30",
        kkIds: [], nama: [], libur: false },
      pengecualian: [], kehadiran: [] },
    kegiatan: [] });
  sandbox.state.tab = "ronda";
  sandbox.state.kegiatanTab = "ronda";
  sandbox.state.rondaEditHari = null;
  sandbox.state.profiles[0].token = "t";
  sandbox.state.kegiatan = rondaJ(null); // regu kosong awal
  sandbox.state.rondaJadwalTerbuka = false;
  sandbox.tampilKegiatan(sandbox.state.kegiatan, false);
  let htmlRonda = elemenById("app").innerHTML;
  // Default hanya regu malam ini: jadwal 7 hari terlipat di balik
  // tombol Atur Jadwal (pengurus), kartu hari belum tampil.
  assert.match(htmlRonda, /Ronda Malam Ini/);
  assert.match(htmlRonda, /🗓️ Atur Jadwal &amp; Regu 7 Hari/);
  assert.ok(!htmlRonda.includes('id="regu-hari-1"'),
    "jadwal 7 hari terlipat secara bawaan");
  assert.ok(!htmlRonda.includes("Ubah regu Senin"),
    "tombol ubah regu sembunyi saat terlipat");
  sandbox.toggleJadwalRonda();
  assert.strictEqual(sandbox.state.rondaJadwalTerbuka, true);
  htmlRonda = elemenById("app").innerHTML;
  for (const namaHari of namaHariUi)
    assert.match(htmlRonda, new RegExp("Ubah regu " + namaHari),
      "hari kosong bisa diedit: " + namaHari);
  assert.match(htmlRonda, /onclick="editReguRonda\(1\)"/,
    "tombol edit Senin memakai hari angka");
  assert.ok(!/judul">1</.test(htmlRonda), "label hari bukan angka");
  assert.match(htmlRonda, /Rabu · 30 Desember 2026|Rabu/,
    "malam ini berlabel nama hari");
  sandbox.editReguRonda(1);
  assert.strictEqual(sandbox.state.rondaEditHari, 1,
    "state edit hari angka");
  htmlRonda = elemenById("app").innerHTML;
  assert.match(htmlRonda, /Langkah 1 — Jadwal &amp; anggota regu Senin/,
    "panel edit regu kosong terbuka: langkah 1 anggota dulu");
  assert.match(htmlRonda, /Anggota regu Senin \(centang warga\)/,
    "centang anggota regu Senin");
  assert.ok(htmlRonda.indexOf("Langkah 1 — Jadwal") <
    htmlRonda.indexOf("Langkah 2 — Ketua regu Senin"),
    "urutan panel: anggota dulu, baru ketua");
  assert.match(htmlRonda,
    /Belum ada anggota regu Senin\. Isi anggota dulu di Langkah 1/,
    "regu kosong: petunjuk isi anggota dulu, tanpa pilihan ketua");
  assert.ok(!htmlRonda.includes('id="ronda-ketua-1"'),
    "regu kosong tidak ada select ketua");
  assert.ok(htmlRonda.indexOf('id="regu-hari-1"') <
    htmlRonda.indexOf('id="jimpitan-ronda"'),
    "kartu hari sebelum kartu jimpitan");
  assert.match(htmlRonda, /Eko Tanpa HP · No\. rumah 7 · Kartu Warga saja/,
    "warga Kartu Warga saja bisa dicentang");
  assert.match(htmlRonda, /onclick="simpanReguRondaUi\(this,1\)"/,
    "simpan memakai hari angka");
  const apiRonda = [];
  let payloadSegarRonda = rondaJ({ ids: ["kkEko"],
    nama: ["Eko Tanpa HP"] });
  sandbox.api = (action, data) => { apiRonda.push([action, data]);
    return Promise.resolve(action === "kegiatanBootstrap"
      ? payloadSegarRonda : { status: "ok" }); };
  const queryAsli = sandbox.document.querySelectorAll;
  sandbox.document.querySelectorAll = sel =>
    sel === ".ronda-regu-kk:checked" ? [{ value: "kkEko" }] : [];
  sandbox.simpanReguRondaUi(buatElemen(), 1);
  await tick(); await tick(); await tick();
  const simpanRonda = apiRonda.find(x => x[0] === "saveRondaRegu");
  assert.ok(simpanRonda, "saveRondaRegu terkirim");
  assert.strictEqual(simpanRonda[1].hari, 1, "hari terkirim angka 1");
  assert.strictEqual(typeof simpanRonda[1].hari, "number");
  assert.deepStrictEqual(simpanRonda[1].kkIds, ["kkEko"]);
  assert.strictEqual(sandbox.state.rondaEditHari, null,
    "panel tertutup sesudah simpan");
  assert.match(elemenById("app").innerHTML, /Eko Tanpa HP/,
    "nama petugas tampil sesudah simpan");
  // Ubah regu yang sudah terisi: centang lama tampil, ganti ke Nunung.
  sandbox.state.kegiatan = payloadSegarRonda;
  sandbox.tampilKegiatan(payloadSegarRonda, false);
  sandbox.editReguRonda(1);
  htmlRonda = elemenById("app").innerHTML;
  assert.match(htmlRonda, /value="kkEko" checked/,
    "petugas terisi tercentang saat edit ulang");
  payloadSegarRonda = rondaJ({ ids: ["kk5"], nama: ["Nunung"] });
  sandbox.document.querySelectorAll = sel =>
    sel === ".ronda-regu-kk:checked" ? [{ value: "kk5" }] : [];
  sandbox.simpanReguRondaUi(buatElemen(), 1);
  await tick(); await tick(); await tick();
  const simpanRonda2 = apiRonda.filter(x =>
    x[0] === "saveRondaRegu")[1];
  assert.deepStrictEqual(simpanRonda2[1].kkIds, ["kk5"],
    "ubah regu terisi terkirim");
  assert.match(elemenById("app").innerHTML, /Nunung/,
    "nama baru tampil sesudah ubah regu");
  sandbox.document.querySelectorAll = queryAsli;

  // 17b) v0.1.0-beta: ketua langsung di kartu hari itu, hanya dari
  //      anggota regu hari itu; ketua terlepas bila dikeluarkan.
  const payloadKetua = rondaJ({ ids: ["kk5", "kkEko"],
    nama: ["Nunung", "Eko Tanpa HP"] });
  payloadKetua.jimpitan = {
    pengaturan: { aktif: true, nominalAnjuran: 2000,
      programKasId: "kas1", programKasNama: "Kebersihan" },
    ketuaRegu: [{ hari: 1, namaHari: "Senin",
      ketuaWargaId: "uNunung", ketuaNama: "Nunung",
      ketuaKkId: "kk5" }],
    sesi: [], bolehAtur: true, bolehLapor: true,
    menungguKonfirmasi: 0,
    programKas: [{ id: "kas1", nama: "Kebersihan" }],
    akunAktif: [{ id: "uNunung", nama: "Nunung", kkId: "kk5" },
                { id: "uLuar", nama: "Orang Luar Regu",
                  kkId: "kkLuar" }] };
  sandbox.state.kegiatan = payloadKetua;
  sandbox.state.rondaEditHari = null;
  sandbox.tampilKegiatan(payloadKetua, false);
  htmlRonda = elemenById("app").innerHTML;
  const kartuSenin = htmlRonda.slice(
    htmlRonda.indexOf('id="regu-hari-1"'),
    htmlRonda.indexOf('id="regu-hari-2"'));
  assert.match(kartuSenin, /Nunung ⭐⭐⭐/,
    "ketua ditandai tiga bintang di kartu Senin");
  assert.ok(kartuSenin.includes("(Ketua regu)"),
    "ketua regu diberi label jelas di kartu hari");
  assert.ok(!htmlRonda.includes("Ketua Regu Jimpitan per Hari"),
    "tidak ada seksi ketua terpisah yang panjang");
  assert.ok(!htmlRonda.includes("Orang Luar Regu"),
    "orang di luar regu tidak ditawarkan jadi ketua");
  sandbox.editReguRonda(1);
  htmlRonda = elemenById("app").innerHTML;
  const panelSenin = htmlRonda.slice(
    htmlRonda.indexOf('id="regu-hari-1"'),
    htmlRonda.indexOf('id="regu-hari-2"'));
  assert.match(panelSenin, /id="ronda-ketua-1"/,
    "pilihan ketua di panel hari Senin");
  assert.match(panelSenin,
    /<option value="uNunung" selected>Nunung<\/option>/,
    "ketua terpilih dari anggota Senin");
  assert.ok(!panelSenin.includes("uLuar"),
    "pilihan ketua hanya anggota regu hari itu");
  assert.ok(panelSenin.indexOf("Langkah 1") <
    panelSenin.indexOf("Langkah 2"),
    "dalam kartu hari: anggota dulu, baru ketua");
  // Keluarkan ketua (Nunung) dari anggota: pilihan ketua langsung
  // kosong + pemberitahuan kustom, tanpa API.
  elemenById("ronda-ketua-1").value = "uNunung";
  sandbox.document.querySelectorAll = sel =>
    sel === ".ronda-regu-kk:checked" ? [{ value: "kkEko" }] : [];
  sandbox.ubahAnggotaReguRonda(buatElemen(), 1);
  assert.match(elemenById("ronda-ketua-wadah-1").innerHTML,
    /belum ada yang punya akun HP/,
    "sesudah ketua dikeluarkan, tidak ada calon ketua tersisa");
  assert.match(elemenById("ronda-ketua-catatan-1").innerHTML,
    /ketua otomatis kosong/,
    "pemberitahuan kustom ketua terlepas");
  assert.match(elemenById("ronda-ketua-catatan-1").innerHTML,
    /Pilih ketua baru dari anggota yang tersisa/,
    "diminta pilih ketua baru dari anggota tersisa");
  // Simpan: anggota dulu (saveRondaRegu), lalu ketua dikosongkan
  // (saveKetuaRegu "") + modal ketua terlepas.
  elemenById("ronda-ketua-1").value = "";
  const apiKetua = [];
  let payloadSesudahKetua = rondaJ({ ids: ["kkEko"],
    nama: ["Eko Tanpa HP"] });
  payloadSesudahKetua.jimpitan = Object.assign({},
    payloadKetua.jimpitan, { ketuaRegu: [{ hari: 1,
      namaHari: "Senin", ketuaWargaId: "", ketuaNama: "",
      ketuaKkId: "" }] });
  sandbox.api = (action, data) => { apiKetua.push([action, data]);
    return Promise.resolve(action === "kegiatanBootstrap"
      ? payloadSesudahKetua : { status: "ok" }); };
  sandbox.simpanReguRondaUi(buatElemen(), 1);
  await tick(); await tick(); await tick(); await tick();
  assert.deepStrictEqual(apiKetua.slice(0, 2).map(x => x[0]),
    ["saveRondaRegu", "saveKetuaRegu"],
    "simpan anggota dulu, baru ketua");
  assert.deepStrictEqual(apiKetua[0][1].kkIds, ["kkEko"]);
  assert.deepStrictEqual(
    [apiKetua[1][1].hari, apiKetua[1][1].ketuaWargaId], [1, ""],
    "ketua yang dikeluarkan dikosongkan di server");
  assert.ok(apiKetua[1][1].clientRef, "clientRef ketua anti dobel");
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Ketua regu terlepas/, "modal kustom ketua terlepas");
  sandbox.modalBatal();
  sandbox.document.querySelectorAll = queryAsli;

  // 18) v0.1.0-beta fungsional: bayar pertemuan, jimpitan, pencocokan,
  //     laporan lingkungan, pengganti jabatan, relay, deep link.
  sandbox.state.profiles = [{ id: "rt1", label: "Rt.5 Rw.1 Berkoh",
    url: "https://x/exec", token: "t",
    wilayah: { namaWilayah: "Rt.5 Rw.1 Berkoh" },
    profile: { id: "u1", nama: "Bendahara", hp: "0812",
      jabatan: [{ id: "jBend", nama: "Bendahara" }],
      hakAkses: ["kelola_warga", "kelola_kas", "kelola_tabungan",
        "kelola_ronda", "kelola_kegiatan", "kelola_laporan",
        "kelola_jabatan", "kelola_pengaturan"] } }];
  sandbox.state.activeId = "rt1";
  sandbox.state.prefetchJeda = 60000;
  const metodeDua = [
    { id: "m1", nama: "Tunai", jenis: "tunai", aktif: 1, detail: "" },
    { id: "m2", nama: "Transfer", jenis: "transfer", aktif: 1,
      detail: "BCA 123" }];

  // 18a) Bayar Pertemuan: cari lokal 0 API, centang sebagian +
  //      nominal dikurangi, total live, konfirmasi, sukses + sisa.
  const kasPertemuan = {
    bolehKelolaKas: false, tagihanSaya: [], pembayaranSaya: [],
    program: [{ id: "p1", nama: "Kebersihan", aktif: true,
      nominal: 30000, periode: "bulanan", pesertaMode: "peserta",
      petugas: [], petugasIds: [], metodeIds: [], metodeAktif: metodeDua,
      sayaPetugas: true }],
    laporan: { program: [], totalSaldo: 0 },
    menungguVerifikasi: [], serahTerimaMenunggu: [],
    pembayaranTerbaru: [], uangDiTanganSaya: { total: 0 },
    semuaMetode: metodeDua, wargaAktif: [],
    kkAktif: [
      { id: "kkEko", namaKepala: "Eko Tanpa HP", noRumah: "7",
        alamat: "Gang Melati", qrPayload: payloadEkoUi },
      { id: "kk5", namaKepala: "Nunung", noRumah: "2", alamat: "" }],
    pesertaMap: {}, tarikanMap: {} };
  sandbox.state.kas = kasPertemuan;
  sandbox.state.tab = "kas";
  let apiPertemuan = [];
  sandbox.api = (action, data) => { apiPertemuan.push([action, data]);
    if (action === "tagihanWarga") return Promise.resolve({
      kk: { id: "kkEko", namaKepala: "Eko Tanpa HP", noRumah: "7" },
      tagihan: [
        { id: "tg1", programId: "p1", programNama: "Kebersihan",
          labelPeriode: "Desember 2026", nominal: 30000, sisa: 30000 },
        { id: "tg2", programId: "p2", programNama: "Keamanan",
          labelPeriode: "Desember 2026", nominal: 20000, sisa: 20000 },
        { id: "tg3", programId: "p3", programNama: "Sampah",
          labelPeriode: "November 2026", nominal: 10000, sisa: 10000 }],
      metode: metodeDua, totalSisa: 60000 });
    if (action === "bayarPertemuan") return Promise.resolve({
      status: "ok", totalDibayar: 45000, sisaTagihan: 15000 });
    if (action === "kasBootstrap") return Promise.resolve(kasPertemuan);
    return Promise.resolve({}); };
  sandbox.bukaBayarPertemuan();
  assert.match(elemenById("app").innerHTML, /Bayar Pertemuan \(Scan Sekali\)/);
  assert.match(elemenById("app").innerHTML, /Eko Tanpa HP/);
  sandbox.cariWargaPertemuan("Eko");
  assert.match(elemenById("pertemuan-daftar").innerHTML, /Eko Tanpa HP/);
  assert.ok(!elemenById("pertemuan-daftar").innerHTML.includes("Nunung"),
    "cari nama pertemuan menyaring lokal");
  assert.deepStrictEqual(apiPertemuan, [],
    "buka + cari Bayar Pertemuan = 0 API");
  sandbox.pilihWargaPertemuan("kkEko");
  await tick(); await tick();
  assert.strictEqual(apiPertemuan[0][0], "tagihanWarga");
  assert.strictEqual(apiPertemuan[0][1].kkId, "kkEko");
  let htmlPertemuan = elemenById("app").innerHTML;
  assert.match(htmlPertemuan, /nama-besar">Eko Tanpa HP/,
    "nama besar sesudah pilih/scan");
  assert.match(htmlPertemuan, /Rp60\.000/, "total semua tagihan");
  sandbox.ubahCentangPertemuan("tg3", false);
  sandbox.ubahNominalPertemuan("tg1", "25000");
  assert.strictEqual(elemenById("pertemuan-total").textContent,
    "Rp45.000", "total live centang sebagian + nominal dikurangi");
  sandbox.ubahNominalPertemuan("tg2", "99999");
  assert.match(sandbox.validasiBayarPertemuan(
    sandbox.state.bayarPertemuan.data.tagihan,
    sandbox.state.bayarPertemuan.pilihan), /melebihi sisa/);
  sandbox.bayarSemuaPertemuan();
  assert.strictEqual(
    sandbox.hitungBayarPertemuan(
      sandbox.state.bayarPertemuan.data.tagihan,
      sandbox.state.bayarPertemuan.pilihan).total, 60000,
    "Bayar Semua mencentang semua sebesar sisa");
  sandbox.kosongkanCentangPertemuan();
  sandbox.ubahCentangPertemuan("tg1", true);
  sandbox.ubahCentangPertemuan("tg2", true);
  sandbox.ubahNominalPertemuan("tg1", "25000");
  elemenById("pertemuan-metode").value = "m1";
  elemenById("pertemuan-referensi").value = "";
  sandbox.bayarPertemuanUi(buatElemen());
  const modalPertemuan = elemenById("modal-konfirmasi").innerHTML;
  assert.match(modalPertemuan, /Konfirmasi Bayar Pertemuan/);
  assert.match(modalPertemuan, /Eko Tanpa HP/);
  assert.match(modalPertemuan, /Rp45\.000/);
  assert.match(modalPertemuan, /Kebersihan/);
  assert.ok(!apiPertemuan.some(x => x[0] === "bayarPertemuan"),
    "belum terkirim sebelum konfirmasi pertemuan");
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const kirimPertemuan = apiPertemuan.find(x => x[0] === "bayarPertemuan");
  assert.ok(kirimPertemuan, "bayarPertemuan terkirim");
  assert.deepStrictEqual(JSON.parse(JSON.stringify(kirimPertemuan[1].items)),
    [{ tagihanId: "tg1", nominal: 25000 },
     { tagihanId: "tg2", nominal: 20000 }]);
  assert.strictEqual(kirimPertemuan[1].metodeId, "m1");
  assert.ok(kirimPertemuan[1].clientRef, "clientRef anti dobel pertemuan");
  assert.match(elemenById("app").innerHTML, /Pembayaran tercatat/);
  assert.match(elemenById("app").innerHTML, /Sisa tagihan: <b>Rp15\.000/,
    "sukses menampilkan sisa tagihan");
  sandbox.tutupBayarPertemuan();
  assert.match(elemenById("app").innerHTML,
    /Bayar Pertemuan \(Scan Sekali\)/, "tombol pertemuan di Kas");

  // 18b) Jimpitan: panel lokal, total/kosong, draft, lapor,
  //      konfirmasi bendahara, pengaturan, ketua regu, PDF, pengingat.
  const kegiatanJimpitan = {
    bolehKelolaRonda: true, bolehKelolaKegiatan: true,
    kkAktif: [
      { id: "kk1", namaKepala: "Rumah Satu", noRumah: "1",
        alamat: "Gang A", punyaAkun: true },
      { id: "kk2", namaKepala: "Rumah Dua", noRumah: "2",
        alamat: "Gang A", punyaAkun: false },
      { id: "kk3", namaKepala: "Rumah Tiga", noRumah: "3",
        alamat: "Gang B", punyaAkun: false }],
    ronda: { hariIni: 3, namaHariIni: "Rabu",
      tanggalHariIni: "2026-12-30", regu: [],
      malamIni: { hari: 3, namaHari: "Rabu", tanggal: "2026-12-30",
        nama: [], anggota: [], libur: false },
      pengecualian: [], kehadiran: [] },
    kegiatan: [],
    jimpitan: {
      pengaturan: { aktif: true, nominalAnjuran: 2000,
        programKasId: "kas1", programKasNama: "Kebersihan" },
      ketuaRegu: [{ hari: 3, namaHari: "Rabu", ketuaWargaId: "u2",
        ketuaNama: "Ketua Rabu", ketuaKkId: "kk1" }],
      sesi: [{ id: "sesi1", tanggal: "2026-12-29", hari: 2,
        namaHari: "Selasa", total: 5000, jumlahAda: 2, jumlahKosong: 1,
        kosong: [{ kkId: "kk2", nama: "Rumah Dua", noRumah: "2",
          keterangan: "kotak kosong" }],
        catatan: [], status: "dilaporkan", ketuaNama: "Ketua Selasa",
        programKasNama: "Kebersihan" }],
      bolehAtur: true, bolehLapor: true, bolehKonfirmasi: true,
      bolehPdf: true, rumah: [
        { kkId: "kk1", nama: "Rumah Satu", noRumah: "1",
          alamat: "Gang A", urutanRute: 1 },
        { kkId: "kk2", nama: "Rumah Dua", noRumah: "2",
          alamat: "Gang A", urutanRute: 2 },
        { kkId: "kk3", nama: "Rumah Tiga", noRumah: "3",
          alamat: "Gang B", urutanRute: 3 }],
      menungguKonfirmasi: 1,
      programKas: [{ id: "kas1", nama: "Kebersihan" }],
      akunAktif: [{ id: "u2", nama: "Ketua Rabu", kkId: "kk1" },
                  { id: "u1", nama: "Bendahara", kkId: "kk5" }] } };
  sandbox.state.kegiatan = kegiatanJimpitan;
  sandbox.state.kegiatanTab = "ronda";
  sandbox.state.jimpitanDraft = null;
  sandbox.state.tab = "ronda";
  let apiJimpitan = [];
  sandbox.api = (action, data) => { apiJimpitan.push([action, data]);
    if (action === "kegiatanBootstrap")
      return Promise.resolve(kegiatanJimpitan);
    if (action === "kirimPengingatRonda")
      return Promise.resolve({ status: "ok", jumlahPenerima: 3,
        message: "Pengingat ronda dikirim ke petugas malam ini." });
    if (action === "laporanJimpitanPdf") return Promise.resolve({
      wilayah: { namaWilayah: "Rt.5 Rw.1 Berkoh" },
      tanggalCetak: "2026-12-30", total: 5000,
      programKasNama: "Kebersihan",
      sesi: kegiatanJimpitan.jimpitan.sesi,
      penandaTangan: { bendahara: { jabatan: "Bendahara",
          nama: "Budi" },
        ketua: { jabatan: "Ketua RT", nama: "Portal" } } });
    return Promise.resolve({ status: "ok" }); };
  sandbox.tampilKegiatan(kegiatanJimpitan, false);
  let htmlJimpitan = elemenById("app").innerHTML;
  assert.match(htmlJimpitan, /Jimpitan Ronda/);
  assert.ok(!htmlJimpitan.includes("Ketua Regu Jimpitan per Hari"),
    "tidak ada seksi ketua terpisah di kartu jimpitan");
  assert.match(htmlJimpitan,
    /Ketua regu tiap hari ditentukan langsung di kartu harinya/,
    "catatan ketua ditentukan di kartu hari");
  assert.match(htmlJimpitan, /ketua regu Ketua Rabu/,
    "jimpitan malam ini memakai ketua terpilih hari itu");
  assert.match(htmlJimpitan, /Kirim Pengingat Ronda Malam Ini/);
  assert.match(htmlJimpitan, /Konfirmasi Terima \(Bendahara\)/);
  assert.match(htmlJimpitan, /3 belum dicatat/);
  sandbox.setStatusJimpitan("kk1", "ada");
  assert.strictEqual(
    sandbox.state.jimpitanDraft.catatan.kk1.nominal, 2000,
    "Ada terisi nominal anjuran");
  sandbox.ubahNominalJimpitan("kk1", "2500");
  sandbox.setStatusJimpitan("kk2", "kosong");
  sandbox.ubahKeteranganJimpitan("kk2", "kotak kosong");
  sandbox.semuaAdaJimpitan();
  const hasilJimpitan = sandbox.hitungJimpitanDraft(
    sandbox.state.jimpitanDraft, sandbox.rumahJimpitanUi(kegiatanJimpitan));
  assert.deepStrictEqual(
    [hasilJimpitan.total, hasilJimpitan.jumlahAda,
     hasilJimpitan.jumlahKosong, hasilJimpitan.jumlahBelum],
    [4500, 2, 1, 0], "jimpitan total/ada/kosong/belum");
  assert.match(elemenById("jimpitan-ringkasan").innerHTML, /Rp4\.500/,
    "total jimpitan live");
  assert.deepStrictEqual(apiJimpitan, [],
    "panel jimpitan lokal = 0 API");
  sandbox.simpanSesiJimpitanUi(buatElemen(), false);
  await tick(); await tick(); await tick();
  const draftKirim = apiJimpitan.find(x => x[0] === "saveJimpitanSesi");
  assert.ok(draftKirim && draftKirim[1].lapor === false,
    "simpan draft jimpitan");
  assert.strictEqual(draftKirim[1].catatan.length, 3);
  assert.ok(draftKirim[1].clientRef);
  sandbox.simpanSesiJimpitanUi(buatElemen(), true);
  const modalLapor = elemenById("modal-konfirmasi").innerHTML;
  assert.match(modalLapor, /Total: Rp4\.500/);
  assert.match(modalLapor, /Rumah kosong: 1 \(Rumah Dua No\. 2\)/);
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const laporKirim = apiJimpitan.filter(x =>
    x[0] === "saveJimpitanSesi")[1];
  assert.ok(laporKirim && laporKirim[1].lapor === true,
    "lapor jimpitan terkirim sesudah konfirmasi");
  sandbox.konfirmasiJimpitanUi(buatElemen(), "sesi1");
  assert.match(elemenById("modal-konfirmasi").innerHTML, /Rp5\.000/);
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  assert.ok(apiJimpitan.some(x => x[0] === "konfirmasiJimpitan" &&
    x[1].id === "sesi1" && x[1].clientRef),
    "bendahara konfirmasi terima jimpitan");
  assert.ok(!htmlJimpitan.includes("jimpitan-program-kas"),
    "tidak ada dropdown kas tujuan jimpitan");
  assert.match(htmlJimpitan, /Hasil jimpitan masuk kas Kebersihan/,
    "teks kas tujuan sebenarnya tampil");
  elemenById("jimpitan-anjuran").value = "3000";
  sandbox.simpanPengaturanJimpitanUi(buatElemen(), true);
  await tick(); await tick();
  const aturKirim = apiJimpitan.find(x =>
    x[0] === "saveJimpitanPengaturan");
  assert.deepStrictEqual(
    [aturKirim[1].aktif, aturKirim[1].nominalAnjuran],
    [true, 3000]);
  assert.ok(!("programKasId" in aturKirim[1]),
    "klien tidak mengirim kas tujuan");
  elemenById("ronda-ketua-3").value = "u2";
  sandbox.simpanKetuaReguUi(buatElemen(), 3);
  await tick(); await tick();
  const ketuaKirim = apiJimpitan.find(x => x[0] === "saveKetuaRegu");
  assert.deepStrictEqual(
    [ketuaKirim[1].hari, ketuaKirim[1].ketuaWargaId], [3, "u2"]);
  elemenById("jimpitan-pdf-bulan").value = "2026-12";
  sandbox.pratinjauJimpitanPdf(buatElemen());
  await tick(); await tick();
  const htmlPdfJimpitan = elemenById("app").innerHTML;
  assert.match(htmlPdfJimpitan, /dokumen-cetak landscape/);
  assert.match(htmlPdfJimpitan, /Laporan Jimpitan Ronda/);
  assert.match(htmlPdfJimpitan, /Rumah Kosong/);
  assert.match(htmlPdfJimpitan, /Rumah Dua/);
  cetakPanggilan = [];
  sandbox.cetakLaporanPdf();
  assert.deepStrictEqual(cetakPanggilan,
    [["Laporan Jimpitan",
      "Laporan-Jimpitan-Rt-5-Rw-1-Berkoh-2026-12.pdf"]],
    "PDF jimpitan landscape nama file benar");
  sandbox.tampilKegiatan(kegiatanJimpitan, false);
  sandbox.kirimPengingatRondaUi(buatElemen());
  assert.ok(!apiJimpitan.some(x => x[0] === "kirimPengingatRonda"),
    "pengingat belum terkirim sebelum konfirmasi");
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  assert.ok(apiJimpitan.some(x => x[0] === "kirimPengingatRonda" &&
    x[1].clientRef), "pengingat ronda terkirim");
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Penerima: 3 petugas/, "hasil pengingat jumlah penerima");
  sandbox.modalBatal();

  // 18c) Pencocokan tabungan: selisih live, simpan, PDF memuatnya.
  const tabCocok = { bolehKelolaTabungan: true,
    program: ["tab1", "tab2"].map((id, i) => ({ id,
      nama: i ? "Tabungan Bebas" : "Tabungan Qurban", aktif: true,
      model: "bebas", deskripsi: "", tanggalMulai: "2027-01-01",
      tanggalTarikDibuka: "", tanggalSelesai: "",
      setoranMinimum: 0, targetNominal: 0, progresSaya: 0,
      sayaPeserta: true, saldoSaya: 0, tersediaSaya: 0,
      totalTitipan: i ? 100000 : 200000, peserta: [],
      metodeAktif: metodeDua, metodeIds: [],
      pesertaMode: "semua", pesertaKkIds: [] })),
    transaksi: [], kkAktif: [], metodeAktif: metodeDua,
    ringkasan: {},
    pencocokan: {
      perProgram: [{ programId: "tab1", nama: "Tabungan Qurban",
          totalNasabah: 200000 },
        { programId: "tab2", nama: "Tabungan Bebas",
          totalNasabah: 100000 }],
      totalNasabah: 300000,
      terakhir: { tunai: 100000, rekening: 150000,
        totalNasabah: 300000, selisih: -50000,
        createdAt: "2026-12-29", catatan: "cek awal" },
      riwayat: [{ tunai: 100000, rekening: 150000,
        totalNasabah: 300000, selisih: -50000,
        createdAt: "2026-12-29", catatan: "cek awal" }] } };
  sandbox.state.tab = "tabungan";
  sandbox.state.tabungan = tabCocok;
  sandbox.state.tabunganPanelAktif = null;
  sandbox.state.tabunganFormProgram = null;
  let apiCocok = [];
  sandbox.api = (action, data) => { apiCocok.push([action, data]);
    return Promise.resolve(action === "tabunganBootstrap"
      ? tabCocok : { status: "ok" }); };
  sandbox.state.pencocokanTabunganTerbuka = false;
  sandbox.state.pencocokanDraf = null;
  sandbox.tampilTabungan(tabCocok, false);
  assert.match(elemenById("app").innerHTML, /Periksa Dana Titipan Tabungan/);
  assert.match(elemenById("app").innerHTML, /Rp300\.000/);
  assert.match(elemenById("app").innerHTML, /Selisih -Rp50\.000|Selisih Rp-50\.000/,
    "ringkasan pencocokan terlipat menampilkan status terakhir");
  assert.match(elemenById("app").innerHTML, /Lihat \/ Periksa/,
    "tombol buka pencocokan tampil");
  assert.ok(!elemenById("app").innerHTML.includes('id="cocok-tunai"'),
    "pencocokan terlipat default: form tidak tampil");
  sandbox.togglePencocokanTabungan();
  assert.ok(elemenById("app").innerHTML.includes('id="cocok-tunai"'),
    "pencocokan dibuka: form tampil");
  assert.match(elemenById("app").innerHTML, /Lipat pemeriksaan/);
  const cekSelisih = sandbox.hitungPencocokan(300000, 100000, 150000);
  assert.deepStrictEqual(
    [cekSelisih.fisik, cekSelisih.selisih, cekSelisih.cocok],
    [250000, -50000, false], "pencocokan selisih kurang");
  assert.match(cekSelisih.label, /Selisih -Rp50\.000|Selisih Rp-50\.000/);
  elemenById("cocok-tunai").value = "100000";
  elemenById("cocok-rekening").value = "200000";
  elemenById("cocok-catatan").value = "dihitung bersama ketua";
  sandbox.segarkanHasilPencocokan();
  assert.match(elemenById("cocok-hasil").textContent, /^Cocok/,
    "hasil pencocokan live Cocok");
  sandbox.simpanPencocokanTabunganUi(buatElemen());
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Hasil: Cocok/);
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const cocokKirim = apiCocok.find(x =>
    x[0] === "savePencocokanTabungan");
  assert.deepStrictEqual(
    [cocokKirim[1].tunai, cocokKirim[1].rekening,
     cocokKirim[1].catatan],
    [100000, 200000, "dihitung bersama ketua"]);
  assert.ok(cocokKirim[1].clientRef);
  sandbox.renderPratinjauLaporan(
    Object.assign({}, dataTabPdf, { pencocokan: tabCocok.pencocokan }),
    { jenis: "tabungan", programId: "tabqr", rentang: rentangBulanIni });
  assert.match(elemenById("app").innerHTML,
    /Periksa Dana Titipan Tabungan/, "PDF tabungan memuat pencocokan");
  assert.match(elemenById("app").innerHTML, /Selisih/);

  // 18d) Laporan Lingkungan: cache-first, filter status lokal 0 API,
  //      form tanpa kategori (v0.1.0-beta), foto sesudah wajib selesai,
  //      badge Beranda. Data lama berkategori tetap tampil tanpa
  //      nama kategorinya.
  const laporanJ = {
    kategori: [{ id: "kat1", nama: "Lampu jalan", aktif: true },
               { id: "kat2", nama: "Sampah", aktif: true },
               { id: "katX", nama: "Kategori Lama", aktif: false }],
    laporan: [
      { id: "lap1", kategoriId: "kat1", kategoriNama: "Lampu jalan",
        lokasi: "Gang Melati depan No. 7",
        keterangan: "Lampu mati sejak semalam", mendesak: true,
        status: "baru", catatanStatus: "",
        fotoUrl: "https://contoh.id/sebelum.jpg",
        fotoThumbnailUrl: "https://contoh.id/sebelum-kecil.jpg",
        fotoSesudahUrl: "", fotoSesudahThumbnailUrl: "",
        kegiatanJudul: "", pelaporNama: "Nunung", punyaSaya: false,
        jumlahSuka: 2, sayaSuka: true,
        komentar: [{ id: "kom1", laporanId: "lap1", nama: "Eko",
          teks: "Saran <b>kerja bakti</b> Minggu",
          createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
          punyaSaya: false, jumlahSuka: 1, sayaSuka: false },
          { id: "bal1", laporanId: "lap1", indukId: "kom1",
            nama: "Nunung", teks: "Siap, saya bawa kopi",
            createdAt: new Date(Date.now() - 3600000).toISOString(),
            punyaSaya: false }],
        createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
        updatedAt: "2026-12-30" },
      { id: "lap2", kategoriId: "kat2", kategoriNama: "Sampah",
        lokasi: "Gang Kenanga", keterangan: "Sampah menumpuk",
        mendesak: false, status: "diproses",
        catatanStatus: "Dijadwalkan kerja bakti",
        fotoUrl: "", fotoThumbnailUrl: "", fotoSesudahUrl: "",
        fotoSesudahThumbnailUrl: "", kegiatanJudul: "Kerja Bakti",
        pelaporNama: "", punyaSaya: true,
        createdAt: "2026-12-29", updatedAt: "2026-12-30" },
      { id: "lap3", kategoriId: "kat1", kategoriNama: "Lampu jalan",
        lokasi: "Gang Melati ujung", keterangan: "Lampu redup",
        mendesak: false, status: "selesai", catatanStatus: "Diganti",
        fotoUrl: "https://contoh.id/a.jpg", fotoThumbnailUrl: "",
        fotoSesudahUrl: "https://contoh.id/b.jpg",
        fotoSesudahThumbnailUrl: "", kegiatanJudul: "",
        pelaporNama: "Eko", punyaSaya: false,
        createdAt: "2026-12-28", updatedAt: "2026-12-29" }],
    poling: [{ id: "pol1", namaPembuat: "Nunung",
      pertanyaan: "Kerja bakti Minggu atau Sabtu?",
      pilihan: ["Minggu", "Sabtu"], hasil: [3, 1], totalSuara: 4,
      suaraSaya: 0, tutupPada: "", ditutup: false, punyaSaya: false,
      createdAt: new Date(Date.now() - 3600000).toISOString() }],
    kegiatan: [{ id: "keg1", judul: "Kerja Bakti",
      tanggal: "2027-01-03" }],
    bolehKelola: true,
    badges: { laporanBaru: 1, laporanMendesak: 1 } };
  sandbox.state.tab = "laporan";
  sandbox.state.laporan = laporanJ;
  sandbox.state.laporanFilter = { status: "semua", cari: "" };
  sandbox.state.laporanFormTerbuka = false;
  sandbox.state.laporanStatusTerbukaId = null;
  sandbox.tandaiLayarDimuat("laporan");
  let apiLaporan = [];
  sandbox.api = (action, data) => { apiLaporan.push([action, data]);
    if (action === "laporanBootstrap") return Promise.resolve(laporanJ);
    if (action === "tambahKomentarLaporan") {
      return Promise.resolve({ status: "ok",
        message: "Komentar terkirim.",
        komentar: { id: "kom-baru-" + apiLaporan.length,
          laporanId: data.laporanId, indukId: data.indukId || "",
          nama: "Pengurus", teks: data.teks,
          createdAt: new Date().toISOString(), punyaSaya: true } });
    }
    if (action === "toggleSukaUmpan") {
      return Promise.resolve({ status: "ok", suka: true,
        sayaSuka: true, jumlahSuka: 3 });
    }
    if (action === "pilihPoling") {
      return Promise.resolve({ status: "ok",
        message: "Suara Anda diganti.",
        poling: Object.assign({}, laporanJ.poling[0],
          { suaraSaya: data.pilihanIndex, hasil: [2, 2] }) });
    }
    if (action === "buatPoling") {
      return Promise.resolve({ status: "ok",
        message: "Polling diterbitkan di umpan Laporan.",
        poling: { id: "pol-baru", namaPembuat: "Pengurus",
          pertanyaan: data.pertanyaan, pilihan: data.pilihan,
          hasil: data.pilihan.map(() => 0), totalSuara: 0,
          suaraSaya: -1, tutupPada: data.tutupPada || "",
          ditutup: false, punyaSaya: true,
          createdAt: new Date().toISOString() } });
    }
    return Promise.resolve({ status: "ok" }); };
  sandbox.renderLaporanLingkungan();
  let htmlLaporan = elemenById("app").innerHTML;
  assert.match(htmlLaporan, /Laporan Lingkungan/);
  assert.match(htmlLaporan, /Mendesak/, "badge mendesak laporan");
  assert.match(htmlLaporan, /Sebelum/, "foto sebelum tampil");
  assert.match(htmlLaporan, /Sesudah/, "foto sesudah tampil");
  assert.match(htmlLaporan, /nama-klik"[^>]*>Nunung</, "nama pelapor di kartu feed");
  assert.deepStrictEqual(apiLaporan, [],
    "laporan termuat: buka lagi 0 API");
  // v0.1.0-beta: tidak ada UI kategori sama sekali.
  assert.ok(!htmlLaporan.includes("Filter kategori"),
    "filter kategori hilang");
  assert.ok(!htmlLaporan.includes("Kategori Laporan"),
    "bagian Kategori Laporan hilang");
  assert.ok(!htmlLaporan.includes("lap-kategori"),
    "tidak ada kolom kategori");
  assert.ok(!htmlLaporan.includes("Lampu jalan"),
    "nama kategori laporan lama tidak ditampilkan");
  assert.ok(!htmlLaporan.includes(">Sampah<") &&
    !htmlLaporan.includes("Sampah ·"),
    "nama kategori Sampah tidak ditampilkan");
  for (const st of ["Semua status", "baru", "diproses", "selesai",
                    "ditolak"]) {
    assert.ok(htmlLaporan.includes(">" + st + "</button>"),
      "chip filter status memuat: " + st);
  }
  // Kartu feed ala media sosial + komentar + polling.
  assert.match(htmlLaporan, /feed-kartu/, "kartu feed laporan");
  assert.match(htmlLaporan, /class="avatar"[^>]*>N</,
    "avatar inisial pelapor");
  assert.match(htmlLaporan, /2 jam lalu/, "waktu relatif laporan");
  assert.match(htmlLaporan, /📍 Gang Melati depan No\. 7/,
    "lokasi di kartu feed");
  assert.match(htmlLaporan, /🚨 Mendesak/, "chip mendesak");
  assert.match(htmlLaporan, /foto-laporan satu/,
    "foto sebelum besar memenuhi kartu");
  assert.match(htmlLaporan, /loading="lazy"/, "foto lazy-load");
  assert.match(htmlLaporan, /💬 Komentar · 2/,
    "baris aksi komentar + jumlah (termasuk balasan)");
  assert.match(htmlLaporan, /👍 Suka · 2/,
    "jumlah suka laporan tampil");
  // v0.1.0-beta: panel komentar tertutup bawaan — daftar komentar,
  // balasan, dan kolom input tidak tampil sebelum ikon diketuk.
  assert.ok(!htmlLaporan.includes("Lihat 1 balasan"),
    "panel tertutup: balasan tidak tampil");
  assert.ok(!htmlLaporan.includes("Saran &lt;b&gt;"),
    "panel tertutup: isi komentar tidak tampil");
  assert.ok(!htmlLaporan.includes('placeholder="Tulis komentar…"'),
    "panel tertutup: kolom input komentar tidak tampil");
  assert.ok(!htmlLaporan.includes("emoji-cepat"),
    "baris emoji cepat dihapus");
  assert.ok(!htmlLaporan.includes("lencana-belum-dibaca"),
    "komentar lama tidak membanjiri lencana belum dibaca");
  assert.match(htmlLaporan,
    /aria-expanded="false" onclick="togglePanelKomentar\('lap1','lap1'\)"/,
    "ikon Komentar membuka panel");
  sandbox.togglePanelKomentar("lap1");
  htmlLaporan = elemenById("app").innerHTML;
  assert.match(htmlLaporan,
    /aria-expanded="true" onclick="togglePanelKomentar\('lap1','lap1'\)"/,
    "panel komentar terbuka sesudah ikon diketuk");
  assert.match(htmlLaporan, /Lihat 1 balasan/,
    "balasan tersembunyi di balik Lihat balasan");
  assert.ok(!htmlLaporan.includes("Siap, saya bawa kopi"),
    "isi balasan belum tampil sebelum dibuka");
  assert.match(htmlLaporan, /umpan-fb/, "umpan full-bleed FB");
  assert.match(html, /\.umpan-fb\{margin:0 -14px/,
    "umpan melebar tepi-ke-tepi");
  assert.match(htmlLaporan,
    /toggleSukaUmpanUi\(this,'laporan','lap1'\)">👍 Suka/,
    "tombol Suka laporan");
  assert.ok(!htmlLaporan.includes("Kerja bakti Minggu atau Sabtu?"),
    "polling tidak campur di menu Laporan");
  sandbox.state.tab = "polling";
  sandbox.tampilPollingWarga(sandbox.state.laporan, false);
  const htmlPolling = elemenById("app").innerHTML;
  assert.match(htmlPolling,
    /toggleSukaUmpanUi\(this,'poling','pol1'\)">👍 Suka/,
    "tombol Suka polling di menu Polling");
  assert.ok(!htmlLaporan.includes("emoji-cepat"),
    "tidak ada baris emoji di panel komentar");
  assert.match(htmlLaporan,
    /bukaBalasKomentar\('lap1','kom1','laporan'\)">Balas/,
    "tombol Balas komentar");
  assert.match(htmlLaporan, /Saran &lt;b&gt;kerja bakti&lt;\/b&gt;/,
    "teks komentar ter-escape");
  assert.match(htmlLaporan, /placeholder="Tulis komentar…"/,
    "kolom tulis komentar bulat FB");
  // v0.1.0-beta layout baris komentar: textarea ambil sisa lebar
  // (flex:1 1 auto + min-width:0 + width:auto), tombol Kirim
  // lebar secukupnya (width:auto) — tidak terjepit tombol global
  // width:100% seperti bug screenshot Portal.
  assert.match(html,
    /\.komentar-tulis textarea\{flex:1 1 auto;min-width:0;width:auto/,
    "textarea komentar flex sisa lebar");
  assert.match(html,
    /\.komentar-tulis button\{flex:0 0 auto;width:auto/,
    "tombol Kirim komentar lebar secukupnya");
  assert.match(htmlLaporan,
    /komentar-tulis"><textarea id="lap-komentar-/,
    "baris komentar textarea lalu tombol");
  assert.match(htmlPolling, /📊 Polling/, "label polling jelas");
  assert.match(htmlPolling, /Kerja bakti Minggu atau Sabtu\?/,
    "pertanyaan polling");
  assert.match(htmlPolling, /75% · 3 suara/, "batang persen polling");
  assert.match(htmlPolling, /✓ Minggu/, "pilihan saya ditandai");
  assert.match(htmlPolling, /4 suara/, "total suara polling");
  assert.match(htmlPolling, /\+ Buat Polling/, "tombol buat polling");
  // Privasi: lap2 pelaporNama kosong -> tampil "Warga".
  assert.match(htmlLaporan, /feed-nama">Warga( |<)/,
    "pelapor privat tampil sebagai Warga");
  // Urutan menurut status: Mendesak+Baru, Baru, Diproses, Selesai,
  // Ditolak; status sama terbaru dulu.
  assert.deepStrictEqual(
    sandbox.urutLaporanLingkungan([
      { id: "tolak", status: "ditolak", createdAt: "2026-12-31" },
      { id: "selesai", status: "selesai", createdAt: "2026-12-31" },
      { id: "proses", status: "diproses", createdAt: "2026-12-31" },
      { id: "baru-lama", status: "baru", createdAt: "2026-12-20" },
      { id: "baru-baru", status: "baru", createdAt: "2026-12-30" },
      { id: "mendesak", status: "baru", mendesak: true,
        createdAt: "2026-12-01" }]).map(x => x.id),
    ["mendesak", "baru-baru", "baru-lama", "proses", "selesai",
     "tolak"], "urutan laporan menurut status");
  // Di daftar tampil: lap1 (mendesak+baru) sebelum lap2 (diproses)
  // sebelum lap3 (selesai).
  const urutTampil = ["Gang Melati depan No. 7", "Gang Kenanga",
    "Gang Melati ujung"].map(t => htmlLaporan.indexOf(t));
  assert.ok(urutTampil[0] >= 0 && urutTampil[0] < urutTampil[1] &&
    urutTampil[1] < urutTampil[2],
    "daftar Laporan Masuk terurut menurut status");
  sandbox.state.tab = "laporan";
  sandbox.tampilLaporanLingkungan(sandbox.state.laporan, false);
  sandbox.filterLaporanLingkungan("status", "baru");
  assert.strictEqual(
    (elemenById("app").innerHTML
      .match(/data-laporan-baris/g) || []).length, 1,
    "filter status laporan lokal");
  sandbox.filterLaporanLingkungan("status", "selesai");
  assert.strictEqual(
    (elemenById("app").innerHTML
      .match(/data-laporan-baris/g) || []).length, 1,
    "filter status selesai lokal");
  sandbox.filterLaporanLingkungan("status", "semua");
  sandbox.filterLaporanLingkungan("cari", "Kenanga");
  assert.strictEqual(
    (elemenById("daftar-laporan").innerHTML
      .match(/data-laporan-baris/g) || []).length, 1,
    "cari lokasi laporan lokal");
  sandbox.filterLaporanLingkungan("cari", "");
  assert.deepStrictEqual(apiLaporan, [],
    "filter/cari laporan = 0 API");
  sandbox.bukaFormLaporanLingkungan(true);
  htmlLaporan = elemenById("app").innerHTML;
  assert.match(htmlLaporan, /Foto kondisi \(kamera \/ galeri\)/);
  assert.ok(!sandbox.formLaporanLingkunganHtml(laporanJ)
      .includes("lap-kategori"),
    "formulir laporan tanpa kolom kategori");
  assert.ok(!htmlLaporan.includes("Kategori"),
    "formulir laporan tidak menyebut kategori");
  assert.match(htmlLaporan, /Kegiatan terkait \(opsional\)/);
  elemenById("lap-lokasi").value = "Gang Melati depan No. 7";
  elemenById("lap-keterangan").value = "Lampu mati";
  elemenById("lap-mendesak").checked = true;
  elemenById("lap-kegiatan").value = "keg1";
  elemenById("lap-foto").files = [];
  sandbox.buatLaporanLingkunganUi(buatElemen());
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Foto wajib diunggah/);
  assert.ok(!apiLaporan.some(x => x[0] === "buatLaporanLingkungan"),
    "laporan tanpa foto tidak terkirim");
  sandbox.modalBatal();
  sandbox.kompresFotoBase64 = () => Promise.resolve("base64foto");
  elemenById("lap-foto").files = [{ name: "foto.jpg",
    type: "image/jpeg" }];
  sandbox.buatLaporanLingkunganUi(buatElemen());
  await tick(); await tick(); await tick();
  const buatKirim = apiLaporan.find(x =>
    x[0] === "buatLaporanLingkungan");
  assert.deepStrictEqual(
    [buatKirim[1].lokasi, buatKirim[1].mendesak,
     buatKirim[1].kegiatanId],
    ["Gang Melati depan No. 7", true, "keg1"]);
  assert.ok(!("kategoriId" in buatKirim[1]),
    "laporan dikirim tanpa kategoriId");
  assert.ok(buatKirim[1].clientRef);
  assert.strictEqual(buatKirim[1].fotoBase64, "base64foto",
    "foto laporan terkompres terkirim");
  // Selesai tanpa foto sesudah: ditolak UI, tidak terkirim.
  assert.match(sandbox.validasiStatusLaporan("selesai", false, false),
    /Foto sesudah wajib/);
  assert.strictEqual(
    sandbox.validasiStatusLaporan("selesai", false, true), "");
  sandbox.bukaStatusLaporan("lap1");
  elemenById("lap-status-lap1").value = "selesai";
  elemenById("lap-catatan-lap1").value = "Sudah diganti";
  elemenById("lap-foto-sesudah-lap1").files = [];
  sandbox.ubahStatusLaporanUi(buatElemen(), "lap1");
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Foto sesudah wajib/);
  assert.ok(!apiLaporan.some(x => x[0] === "ubahStatusLaporan"),
    "selesai tanpa foto sesudah tidak terkirim");
  sandbox.modalBatal();
  elemenById("lap-status-lap1").value = "diproses";
  sandbox.ubahStatusLaporanUi(buatElemen(), "lap1");
  await tick(); await tick(); await tick();
  const statusKirim = apiLaporan.find(x =>
    x[0] === "ubahStatusLaporan");
  assert.deepStrictEqual(
    [statusKirim[1].id, statusKirim[1].status,
     statusKirim[1].catatanStatus],
    ["lap1", "diproses", "Sudah diganti"]);
  // Komentar: kirim dari kartu feed, langsung muncul.
  sandbox.tampilLaporanLingkungan(laporanJ, false);
  elemenById("lap-komentar-lap1").value = "Setuju, Minggu pagi";
  sandbox.kirimKomentarLaporanUi(buatElemen(), "lap1");
  await tick(); await tick(); await tick();
  const komKirim = apiLaporan.find(x =>
    x[0] === "tambahKomentarLaporan");
  assert.deepStrictEqual([komKirim[1].laporanId, komKirim[1].teks],
    ["lap1", "Setuju, Minggu pagi"]);
  assert.ok(komKirim[1].clientRef);
  assert.match(elemenById("app").innerHTML, /💬 Komentar · 3/,
    "komentar baru langsung tampil + jumlah naik");
  // Balas komentar: buka balasan, kirim balasan (tanpa emoji).
  sandbox.toggleBalasanKomentar("kom1");
  assert.match(elemenById("app").innerHTML,
    /komentar balasan[\s\S]*Siap, saya bawa kopi/,
    "balasan tampil menjorok sesudah Lihat balasan");
  sandbox.bukaBalasKomentar("lap1", "kom1");
  assert.match(elemenById("app").innerHTML,
    /placeholder="Balas Eko…"/, "kolom balas komentar induk");
  elemenById("lap-balas-kom1").value = "Mantap";
  assert.strictEqual(typeof sandbox.sisipEmojiKomentar, "undefined",
    "fungsi emoji cepat sudah dihapus");
  sandbox.kirimKomentarLaporanUi(buatElemen(), "lap1", "kom1");
  await tick(); await tick(); await tick();
  const balasKirim = apiLaporan.filter(x =>
    x[0] === "tambahKomentarLaporan").pop();
  assert.deepStrictEqual(
    [balasKirim[1].laporanId, balasKirim[1].indukId,
     balasKirim[1].teks], ["lap1", "kom1", "Mantap"],
    "balasan terkirim dengan indukId");
  // Suka laporan toggle lewat baris aksi.
  const tombolSuka = buatElemen();
  sandbox.toggleSukaUmpanUi(tombolSuka, "laporan", "lap1");
  await tick(); await tick(); await tick();
  assert.ok(apiLaporan.some(x => x[0] === "toggleSukaUmpan" &&
    x[1].targetJenis === "laporan" && x[1].targetId === "lap1"),
    "suka laporan terkirim");
  assert.match(tombolSuka.innerHTML, /👍 Suka · 3/,
    "jumlah suka diperbarui di tempat");
  // Hapus komentar orang lain sebagai pengurus (bolehKelola).
  sandbox.hapusKomentarLaporanUi(buatElemen(), "lap1", "kom1");
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Hapus komentar\?/);
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  assert.ok(apiLaporan.some(x => x[0] === "hapusKomentarLaporan" &&
    x[1].id === "kom1"), "hapus komentar terkirim");
  // v0.1.0-beta lencana belum dibaca: komentar baru orang lain sesudah
  // panel ditutup memunculkan angka merah; membuka panel
  // menghilangkannya; komentar sendiri tidak dihitung.
  sandbox.togglePanelKomentar("lap1"); // tutup panel
  assert.ok(!elemenById("app").innerHTML
      .includes('placeholder="Tulis komentar…"'),
    "panel ditutup lagi: kolom input hilang");
  laporanJ.laporan[0].komentar.push({ id: "kom-lain",
    laporanId: "lap1", nama: "Eko", teks: "Komentar baru warga",
    createdAt: new Date(Date.now() + 60000).toISOString(),
    punyaSaya: false });
  sandbox.tampilLaporanLingkungan(laporanJ, false);
  assert.match(elemenById("app").innerHTML,
    /lencana-belum-dibaca[^>]*>1<\/span>/,
    "angka merah 1 komentar baru belum dibaca");
  assert.ok(!elemenById("app").innerHTML
      .includes("Komentar baru warga"),
    "isi komentar baru belum tampil sebelum panel dibuka");
  sandbox.togglePanelKomentar("lap1"); // buka = terbaca
  assert.ok(!elemenById("app").innerHTML
      .includes("lencana-belum-dibaca"),
    "lencana hilang sesudah panel dibuka");
  assert.ok(elemenById("app").innerHTML
      .includes("Komentar baru warga"),
    "komentar baru tampil di panel yang dibuka");
  sandbox.togglePanelKomentar("lap1"); // tutup lagi
  laporanJ.laporan[0].komentar.push({ id: "kom-saya",
    laporanId: "lap1", nama: "Pengurus", teks: "Komentar saya",
    createdAt: new Date(Date.now() + 120000).toISOString(),
    punyaSaya: true });
  sandbox.tampilLaporanLingkungan(laporanJ, false);
  assert.ok(!elemenById("app").innerHTML
      .includes("lencana-belum-dibaca"),
    "komentar sendiri tidak menambah lencana belum dibaca");
  // Draf komentar tidak hilang saat panel ditutup/dibuka lagi.
  sandbox.togglePanelKomentar("lap1");
  elemenById("lap-komentar-lap1").value = "Draf saran";
  sandbox.segarkanTombolKomentar(elemenById("lap-komentar-lap1"));
  sandbox.togglePanelKomentar("lap1");
  sandbox.togglePanelKomentar("lap1");
  assert.ok(elemenById("app").innerHTML.includes("Draf saran"),
    "draf komentar bertahan tutup/buka panel");
  sandbox.togglePanelKomentar("lap1");
  // Polling: memilih mengganti suara, hasil persen tampil.
  sandbox.state.tab = "polling";
  sandbox.tampilPollingWarga(sandbox.state.laporan, false);
  sandbox.pilihPolingUi(buatElemen(), "pol1", 1);
  await tick(); await tick(); await tick();
  const pilihKirim = apiLaporan.find(x => x[0] === "pilihPoling");
  assert.deepStrictEqual(
    [pilihKirim[1].polingId, pilihKirim[1].pilihanIndex],
    ["pol1", 1]);
  assert.match(elemenById("app").innerHTML, /✓ Sabtu/,
    "pilihan baru ditandai sesudah memilih");
  // Buat polling dari formulir.
  sandbox.bukaFormPoling(true);
  elemenById("pol-pertanyaan").value = "Iuran naik?";
  elemenById("pol-pilihan-1").value = "Setuju";
  elemenById("pol-pilihan-2").value = "Tidak";
  elemenById("pol-pilihan-3").value = "";
  elemenById("pol-pilihan-4").value = "";
  elemenById("pol-pilihan-5").value = "";
  elemenById("pol-pilihan-6").value = "";
  elemenById("pol-tutup").value = "";
  sandbox.buatPolingUi(buatElemen());
  await tick(); await tick(); await tick();
  const polKirim = apiLaporan.find(x => x[0] === "buatPoling");
  assert.strictEqual(polKirim[1].pertanyaan, "Iuran naik?");
  assert.strictEqual(polKirim[1].pilihan.join("|"), "Setuju|Tidak");
  assert.ok(polKirim[1].clientRef);
  assert.match(elemenById("app").innerHTML, /Iuran naik\?/,
    "polling baru tampil di umpan");
  // Polling menu sendiri: filter Laporan tidak memengaruhinya.
  sandbox.state.tab = "laporan";
  sandbox.tampilLaporanLingkungan(sandbox.state.laporan, false);
  sandbox.filterLaporanLingkungan("status", "baru");
  assert.ok(!elemenById("app").innerHTML.includes("data-poling-baris"),
    "polling tidak campur di menu Laporan");
  sandbox.state.tab = "polling";
  sandbox.tampilPollingWarga(sandbox.state.laporan, false);
  assert.ok(elemenById("app").innerHTML.includes("data-poling-baris"),
    "polling tampil di menu Polling");
  assert.strictEqual(typeof sandbox.kategoriLaporanHtml,
    "undefined", "fungsi kategori laporan sudah dihapus");
  assert.strictEqual(typeof sandbox.simpanKategoriLaporanUi,
    "undefined", "handler kategori laporan sudah dihapus");
  // Badge Beranda + menu aktif.
  sandbox.state.tab = "beranda";
  sandbox.tampilBeranda({
    wilayah: { namaWilayah: "Rt.5 Rw.1 Berkoh" }, jumlahKK: 3,
    jumlahWargaAktif: 2, menungguPersetujuan: 0, kas: null,
    permintaanResetPin: 0,
    badges: { laporanBaru: 2, laporanMendesak: 1,
      laporanSayaBerubah: 1 } }, [], false);
  const htmlBerandaBaru = elemenById("app").innerHTML;
  assert.match(htmlBerandaBaru, /laporan lingkungan mendesak/);
  assert.match(htmlBerandaBaru, /laporan lingkungan Anda yang berubah/);
  assert.ok(!htmlBerandaBaru.includes("Tahap 5"),
    "menu Laporan Lingkungan aktif, bukan Tahap 5");
  assert.match(htmlBerandaBaru, /1 laporan lingkungan mendesak · 2 baru/);
  assert.ok(!htmlBerandaBaru.includes("Menu RT"),
    "v0.1.0-beta Beranda tanpa Menu RT");

  // 18d2) v0.1.0-beta Riwayat Laporan: selesai/ditolak >30 hari pindah
  //        ke Riwayat tertutup (foto laporan dihapus otomatis
  //        sesudah 90 hari, teks tetap),
  //        baru/diproses lama tetap di Laporan Masuk, badge tidak
  //        menghitung riwayat, membuka riwayat 0 API.
  const hariLaluIso = n => new Date(Date.now() - n * 86400000)
    .toISOString();
  const lapRiwayat = (id, status, umurStatus, extra) =>
    Object.assign({ id, kategoriId: "kat1",
      kategoriNama: "Lampu jalan", lokasi: "Lokasi " + id,
      keterangan: "Keterangan " + id, mendesak: false, status,
      catatanStatus: "", fotoUrl: "https://contoh.id/" + id +
        "-sebelum.jpg", fotoThumbnailUrl: "",
      fotoSesudahUrl: status === "selesai"
        ? "https://contoh.id/" + id + "-sesudah.jpg" : "",
      fotoSesudahThumbnailUrl: "", kegiatanJudul: "",
      pelaporNama: "", punyaSaya: false,
      createdAt: hariLaluIso(umurStatus + 5),
      updatedAt: hariLaluIso(umurStatus) }, extra || {});
  const laporanRiwayatJ = {
    kategori: laporanJ.kategori,
    laporan: [
      lapRiwayat("selesai29", "selesai", 29),
      lapRiwayat("selesai31", "selesai", 31, { mendesak: true }),
      lapRiwayat("ditolak31", "ditolak", 31,
        { catatanStatus: "Bukan wilayah RT" }),
      lapRiwayat("baruLama", "baru", 90),
      lapRiwayat("diprosesLama", "diproses", 90)],
    kegiatan: [], bolehKelola: true,
    badges: { laporanBaru: 0, laporanMendesak: 0 } };
  // Unit: batas 30 hari persis.
  const kiniUji = Date.now();
  assert.strictEqual(sandbox.laporanMasukRiwayat(
    { status: "selesai",
      updatedAt: new Date(kiniUji - 29 * 86400000).toISOString() },
    kiniUji), false, "selesai 29 hari belum riwayat");
  assert.strictEqual(sandbox.laporanMasukRiwayat(
    { status: "selesai",
      updatedAt: new Date(kiniUji - 31 * 86400000).toISOString() },
    kiniUji), true, "selesai 31 hari masuk riwayat");
  assert.strictEqual(sandbox.laporanMasukRiwayat(
    { status: "ditolak",
      updatedAt: new Date(kiniUji - 31 * 86400000).toISOString() },
    kiniUji), true, "ditolak 31 hari masuk riwayat");
  assert.strictEqual(sandbox.laporanMasukRiwayat(
    { status: "baru",
      updatedAt: new Date(kiniUji - 90 * 86400000).toISOString() },
    kiniUji), false, "baru lama tidak masuk riwayat");
  assert.strictEqual(sandbox.laporanMasukRiwayat(
    { status: "diproses",
      updatedAt: new Date(kiniUji - 90 * 86400000).toISOString() },
    kiniUji), false, "diproses lama tidak masuk riwayat");
  sandbox.state.tab = "laporan";
  sandbox.state.laporan = laporanRiwayatJ;
  sandbox.state.laporanFilter = { status: "semua",
    cari: "" };
  sandbox.state.laporanFormTerbuka = false;
  sandbox.state.laporanStatusTerbukaId = null;
  sandbox.state.laporanRiwayatTerbuka = false;
  let apiRiwayat = [];
  sandbox.api = (action, data) => {
    apiRiwayat.push([action, data]);
    return Promise.resolve({ status: "ok" }); };
  sandbox.tampilLaporanLingkungan(laporanRiwayatJ, false);
  let htmlRiwayat = elemenById("app").innerHTML;
  assert.match(htmlRiwayat, /<h2>Laporan Masuk<\/h2>/,
    "judul daftar utama Laporan Masuk");
  assert.ok(!htmlRiwayat.includes("Daftar Laporan"),
    "judul lama Daftar Laporan hilang");
  assert.match(htmlRiwayat,
    /Polling warga ada di menu/,
    "keterangan di bawah tombol Buat Laporan");
  for (const id of ["selesai29", "baruLama", "diprosesLama"]) {
    assert.ok(htmlRiwayat.includes('data-laporan-baris="' + id + '"'),
      id + " tetap di Laporan Masuk");
  }
  for (const id of ["selesai31", "ditolak31"]) {
    assert.ok(!htmlRiwayat.includes('data-laporan-baris="' + id + '"'),
      id + " tidak di daftar utama saat riwayat tertutup");
  }
  assert.match(htmlRiwayat, /Riwayat Laporan \(2\)/,
    "tombol riwayat tertutup dengan jumlah");
  assert.ok(!/lencana merah">\d+ mendesak/.test(htmlRiwayat),
    "badge mendesak tidak menghitung riwayat");
  sandbox.bukaRiwayatLaporan();
  const htmlRiwayatBuka = elemenById("daftar-laporan").innerHTML;
  for (const id of ["selesai31", "ditolak31"]) {
    assert.ok(htmlRiwayatBuka.includes(
      'data-laporan-baris="' + id + '"'),
      id + " tampil di riwayat sesudah dibuka");
  }
  assert.ok(htmlRiwayatBuka.includes("selesai31-sebelum.jpg") &&
    htmlRiwayatBuka.includes("selesai31-sesudah.jpg"),
    "foto sebelum/sesudah riwayat tetap tampil");
  assert.match(htmlRiwayatBuka, /selesai \d/,
    "tanggal selesai tampil di riwayat");
  assert.match(htmlRiwayatBuka, /Bukan wilayah RT/,
    "catatan ditolak tampil di riwayat");
  assert.deepStrictEqual(apiRiwayat, [],
    "membuka riwayat laporan = 0 API");
  // Filter status selesai: yang muda di utama, yang tua di riwayat.
  sandbox.filterLaporanLingkungan("status", "selesai");
  const htmlFilterSelesai = elemenById("app").innerHTML;
  assert.ok(htmlFilterSelesai.includes(
    'data-laporan-baris="selesai29"') &&
    htmlFilterSelesai.includes('data-laporan-baris="selesai31"') &&
    !htmlFilterSelesai.includes('data-laporan-baris="baruLama"'),
    "filter status bekerja untuk utama + riwayat");
  sandbox.filterLaporanLingkungan("status", "semua");
  // v0.1.0-beta: menu titik tiga hapus laporan untuk pengurus kapan
  // pun (riwayat maupun aktif), hanya yang berhak.
  const htmlHapus = elemenById("app").innerHTML;
  assert.ok(htmlHapus.includes("hapusLaporanUi(this,'selesai31')") &&
    htmlHapus.includes("hapusLaporanUi(this,'ditolak31')") &&
    htmlHapus.includes("hapusLaporanUi(this,'selesai29')") &&
    htmlHapus.includes("hapusLaporanUi(this,'baruLama')"),
    "pengurus melihat menu hapus laporan kapan pun");
  assert.ok(htmlHapus.includes("menu-titik-tiga"),
    "menu titik tiga kartu laporan");
  const laporanWargaJ = Object.assign({}, laporanRiwayatJ,
    { bolehKelola: false });
  sandbox.state.laporan = laporanWargaJ;
  sandbox.tampilLaporanLingkungan(laporanWargaJ, false);
  assert.ok(!elemenById("app").innerHTML.includes("hapusLaporanUi"),
    "warga biasa tidak melihat tombol Hapus riwayat");
  // Modal konfirmasi kustom + hapus sukses hilang dari layar.
  sandbox.state.laporan = laporanRiwayatJ;
  sandbox.state.laporanRiwayatTerbuka = true;
  let apiHapus = [];
  sandbox.api = (action, data) => {
    apiHapus.push([action, data]);
    if (action === "hapusLaporanLingkungan") {
      return Promise.resolve({ status: "ok", id: data.id,
        message: "Laporan dihapus dari riwayat beserta fotonya." });
    }
    if (action === "laporanBootstrap") {
      return Promise.resolve(Object.assign({}, laporanRiwayatJ, {
        laporan: laporanRiwayatJ.laporan
          .filter(x => x.id !== "selesai31") }));
    }
    return Promise.resolve({ status: "ok" }); };
  sandbox.tampilLaporanLingkungan(laporanRiwayatJ, false);
  sandbox.hapusLaporanUi(buatElemen(), "selesai31");
  const modalHapus = elemenById("modal-konfirmasi").innerHTML;
  assert.match(modalHapus, /Hapus laporan dari umpan\?/);
  assert.ok(!modalHapus.includes("Lampu jalan"),
    "modal hapus tanpa nama kategori");
  assert.match(modalHapus, /Lokasi selesai31/);
  assert.match(modalHapus, /Google Drive RT/);
  assert.match(modalHapus, /tidak bisa dikembalikan/);
  assert.ok(!apiHapus.some(x => x[0] === "hapusLaporanLingkungan"),
    "belum terkirim sebelum konfirmasi modal");
  sandbox.modalYa();
  await tick(); await tick(); await tick(); await tick();
  const hapusKirim = apiHapus.find(x =>
    x[0] === "hapusLaporanLingkungan");
  assert.ok(hapusKirim, "aksi hapus terkirim sesudah konfirmasi");
  assert.strictEqual(hapusKirim[1].id, "selesai31");
  assert.ok(hapusKirim[1].clientRef, "clientRef anti dobel");
  assert.ok(!elemenById("app").innerHTML
    .includes('data-laporan-baris="selesai31"'),
    "laporan terhapus hilang dari layar tanpa reload penuh");
  assert.match(elemenById("app").innerHTML, /Riwayat Laporan \(1\)/);
  sandbox.state.laporanRiwayatTerbuka = false;
  // v0.1.0-beta: Riwayat Laporan SELALU tampil walau kosong (server baru),
  // dengan keterangan 30 hari; filter yang menyaring habis riwayat
  // diberi keterangan berbeda, bagiannya tidak hilang.
  const laporanKosongJ = {
    kategori: laporanJ.kategori,
    laporan: [lapRiwayat("baruSaja", "baru", 1)],
    kegiatan: [], bolehKelola: true,
    badges: { laporanBaru: 1, laporanMendesak: 0 } };
  sandbox.state.laporan = laporanKosongJ;
  sandbox.state.laporanFilter = { status: "semua",
    cari: "" };
  sandbox.tampilLaporanLingkungan(laporanKosongJ, false);
  const htmlKosong = elemenById("app").innerHTML;
  assert.match(htmlKosong, /Riwayat Laporan \(0\)/,
    "riwayat kosong tetap menampilkan bagian Riwayat Laporan (0)");
  assert.match(htmlKosong, /Belum ada riwayat\. Laporan yang sudah Selesai\/Ditolak lebih dari 30 hari pindah ke sini\./,
    "keterangan riwayat kosong singkat tanpa teknis Drive");
  assert.ok(htmlKosong.indexOf("Laporan Masuk") <
    htmlKosong.indexOf("Riwayat Laporan (0)"),
    "riwayat kosong tampil di bawah Laporan Masuk");
  // Ada riwayat tapi tersaring habis oleh filter cari.
  const laporanSaringJ = {
    kategori: laporanJ.kategori,
    laporan: [lapRiwayat("selesaiTua", "selesai", 40)],
    kegiatan: [], bolehKelola: true,
    badges: { laporanBaru: 0, laporanMendesak: 0 } };
  sandbox.state.laporan = laporanSaringJ;
  sandbox.tampilLaporanLingkungan(laporanSaringJ, false);
  assert.match(elemenById("app").innerHTML, /Riwayat Laporan \(1\)/,
    "riwayat berisi tampil dengan jumlah");
  sandbox.filterLaporanLingkungan("cari", "tidak-ada-lokasi-ini");
  const htmlSaring = elemenById("daftar-laporan").innerHTML;
  assert.match(htmlSaring, /Riwayat Laporan \(0\)/,
    "bagian riwayat tidak hilang saat tersaring filter");
  assert.match(htmlSaring,
    /Tidak ada riwayat yang cocok dengan filter ini/,
    "keterangan riwayat tersaring filter");
  assert.ok(!htmlSaring.includes("Belum ada riwayat"),
    "tersaring filter tidak disebut belum ada riwayat");
  sandbox.state.laporanFilter = { status: "semua",
    cari: "" };
  sandbox.state.laporan = laporanRiwayatJ;
  // v0.1.0-beta: foto gagal dimuat (dihapus dari Drive) diganti kotak
  // "Foto tidak tersedia", bukan ikon rusak/alt mentah, tanpa
  // meminta ulang berkali-kali.
  const imgHtml = sandbox.fotoImgHtml(
    "https://contoh.id/rusak.jpg", "Foto sebelum laporan");
  assert.match(imgHtml, /onerror="fotoGagalDimuat\(this\)"/,
    "img foto punya onerror pengganti");
  const lapFotoHtml = sandbox.fotoLaporanHtml({
    status: "selesai",
    fotoUrl: "https://contoh.id/rusak-sebelum.jpg",
    fotoSesudahUrl: "https://contoh.id/rusak-sesudah.jpg" });
  assert.strictEqual(
    (lapFotoHtml.match(/onerror="fotoGagalDimuat/g) || []).length, 2,
    "foto sebelum+sesudah laporan sama-sama punya onerror");
  const galeriHtml = sandbox.galeriFotoKegiatanHtml({ id: "keg1",
    foto: [{ id: "f1", url: "https://contoh.id/rusak-keg.jpg",
      thumbnailUrl: "", keterangan: "Selokan", jenisFoto: "sebelum",
      status: "disetujui", diunggahOlehNama: "Eko",
      createdAt: hariLaluIso(1) }] }, false);
  assert.match(galeriHtml, /onerror="fotoGagalDimuat\(this\)"/,
    "foto kegiatan punya onerror pengganti");
  let pengganti = null, jumlahGanti = 0;
  const imgRusak = { dataset: {}, onerror: () => {},
    replaceWith(kotak) { pengganti = kotak; jumlahGanti++; } };
  sandbox.fotoGagalDimuat(imgRusak);
  assert.ok(pengganti, "img rusak diganti elemen pengganti");
  assert.strictEqual(pengganti.className, "foto-tidak-tersedia");
  assert.match(pengganti.textContent, /Foto tidak tersedia/,
    "keterangan pengganti Foto tidak tersedia");
  assert.strictEqual(imgRusak.onerror, null,
    "onerror dilepas agar tidak meminta ulang");
  sandbox.fotoGagalDimuat(imgRusak);
  assert.strictEqual(jumlahGanti, 1,
    "penggantian hanya sekali, tidak berulang");
  // Panduan Setup bagian laporan: Drive RT + riwayat 30 hari.
  const panduanLap = sandbox.bagianPanduan()
    .map(b => b.judul + " " + b.isi).join(" ");
  assert.match(panduanLap, /Beranda umpan kabar, status warga & laporan lingkungan/);
  assert.match(panduanLap, /Google Drive akun RT/);
  assert.match(panduanLap, /tidak disimpan di HP warga/);
  assert.match(panduanLap, /lebih dari 30/);
  assert.match(panduanLap, /90 hari/);
  assert.match(panduanLap, /20 MB/);
  assert.match(panduanLap,
    /Di bawah <b>Laporan Masuk<\/b> selalu ada bagian <b>Riwayat Laporan<\/b> \(tampil walau masih kosong\)/,
    "panduan: riwayat di bawah Laporan Masuk walau kosong");
  assert.match(panduanLap, /12\. Masalah umum/);
  // v0.1.0-beta: bagian khusus membuat URL Server RT (Apps Script).
  const bagian2 = sandbox.bagianPanduan();
  const judulPanduan = bagian2.map(b => b.judul);
  assert.strictEqual(judulPanduan.length, 12,
    "panduan lengkap 12 bagian");
  assert.match(judulPanduan[0],
    /^1\. Membuat URL Server RT \(Apps Script\) — untuk pengurus$/);
  assert.match(judulPanduan[1], /^2\. Hubungkan RT, Ketua RT pertama/);
  assert.match(judulPanduan[2], /^3\. Pengaturan awal pengurus/);
  assert.match(judulPanduan[3], /^4\. Operasional Kas/);
  assert.match(judulPanduan[4], /^5\. Operasional Tabungan/);
  assert.match(judulPanduan[5], /^6\. Ronda & jimpitan/);
  assert.match(judulPanduan[6], /^7\. Kegiatan/);
  assert.match(judulPanduan[7], /^8\. Beranda umpan kabar/);
  assert.match(judulPanduan[8], /^9\. Notifikasi/);
  assert.match(judulPanduan[9], /^10\. Cara update/);
  assert.match(judulPanduan[10], /^11\. Keamanan & cadangan/);
  assert.match(judulPanduan[11], /^12\. Masalah umum/);
  const isiUrl = bagian2[0].isi;
  const isiPanduan = bagian2.map(b => b.judul + " " + b.isi).join(" ");
  assert.ok(!/relay/i.test(isiPanduan),
    "panduan tidak menyebut relay sama sekali");
  assert.ok(!/kategori/i.test(isiPanduan),
    "panduan tidak menyebut kategori laporan");
  assert.ok(!/emoji cepat/i.test(isiPanduan),
    "panduan tidak menyebut emoji cepat");
  assert.ok(isiPanduan.includes("Filter status") &&
    isiPanduan.includes("terurut menurut status"),
    "panduan laporan: sortir/filter menurut status");
  for (const kata of ["umpan Facebook", "👍 Suka",
      "membalas komentar", "Lihat balasan", "belum dibaca",
      "Buat Polling", "satu suara", "tanpa nama"]) {
    assert.ok(isiPanduan.includes(kata),
      "panduan umpan/komentar/polling memuat: " + kata);
  }
  assert.ok(!isiPanduan.includes("DUA URL"),
    "panduan tanpa penjelasan dua URL");
  for (const kata of ["Salin Code.gs", "Bayar Pertemuan",
      "Serah Terima", "Periksa Dana Titipan Tabungan", "Tarik Mendesak",
      "foto dokumentasi", "Riwayat Laporan", "Aktifkan Notifikasi",
      "Notifikasi aktif sendiri", "tidak perlu mengaktifkan",
      "Tes Notifikasi", "salinan cadangan Sheet", "Lupa PIN",
      "Extensions tidak terlihat", "belum terverifikasi"]) {
    assert.ok(isiPanduan.includes(kata),
      "panduan lengkap memuat: " + kata);
  }
  // Code.gs tertanam identik dengan server/Code.gs, tanpa kode relay.
  const codeGsAsli = fs.readFileSync(
    __dirname + "/../server/Code.gs", "utf8");
  assert.strictEqual(sandbox.isiCodeGsTertanam(), codeGsAsli,
    "Code.gs tertanam identik dengan server/Code.gs");
  assert.strictEqual(sandbox.CODE_GS_VERSI, "0.1.0-beta");
  assert.ok(isiUrl.includes("Salin Code.gs (v0.1.0-beta"),
    "tombol Salin Code.gs tampil dengan versinya");
  assert.ok(isiUrl.includes("salinCodeGs(this)"),
    "tombol Salin Code.gs terhubung ke fungsi salin");
  for (const penandaRelay of ["ensureRelayDatabase_",
      "cekKunciRT_", "kirimFcmSatu_", "daftarToken_"]) {
    assert.ok(!html.includes(penandaRelay),
      "kode relay tidak tertanam: " + penandaRelay);
  }
  for (const kata of ["akun Google khusus RT", "sheets.new",
      "Extensions", "Apps Script", "Situs desktop", "myFunction",
      "Code.gs", "New deployment", "roda gigi", "Web app",
      "Execute as: Me", "Who has access: Anyone",
      "hasn't verified this app", "belum terverifikasi", "Advanced",
      "Allow", "/exec", "/dev", "Hubungkan RT", "Cek server",
      "daftar sebagai Ketua RT", "Manage deployments", "Salin Code.gs"]) {
    assert.ok(isiUrl.includes(kata),
      "panduan membuat URL memuat: " + kata);
  }
  assert.ok(isiUrl.indexOf("Extensions") <
    isiUrl.indexOf("New deployment") &&
    isiUrl.indexOf("New deployment") < isiUrl.indexOf("Web app URL"),
    "urutan langkah membuat URL benar");
  assert.match(bagian2[9].isi, /bagian 1/,
    "update merujuk Salin Code.gs bagian 1");

  // 18e) Pengganti jabatan: jabatan saya, ajukan, putuskan, riwayat.
  const lainnyaPengganti = {
    warga: [
      { id: "u1", nama: "Bendahara", hp: "0812", kkId: "kk5",
        status: "aktif", jabatan: ["Bendahara"],
        jabatanIds: ["jBend"] },
      { id: "u2", nama: "Calon Pengganti", hp: "0813", kkId: "kk1",
        status: "aktif", jabatan: [], jabatanIds: [] },
      { id: "u3", nama: "Sekretaris", hp: "0814", kkId: "kk2",
        status: "aktif", jabatan: ["Sekretaris"],
        jabatanIds: ["jSek"] }],
    kk: [],
    jabatan: [
      { id: "jBend", nama: "Bendahara", hakAkses: ["kelola_kas"],
        urutan: 2 },
      { id: "jSek", nama: "Sekretaris", hakAkses: [], urutan: 3 }],
    metode: metodeDua,
    wilayah: { namaWilayah: "Rt.5 Rw.1 Berkoh" },
    penggantiJabatan: [
      { id: "pg1", jabatanId: "jSek", jabatanNama: "Sekretaris",
        dariWargaId: "u3", dariNama: "Sekretaris",
        keWargaId: "u2", keNama: "Calon Pengganti",
        alasan: "pindah kerja", status: "menunggu", catatan: "",
        createdAt: "2026-12-30", bolehPutuskan: true },
      { id: "pg0", jabatanId: "jBend", jabatanNama: "Bendahara",
        dariWargaId: "u9", dariNama: "Bendahara Lama",
        keWargaId: "u1", keNama: "Bendahara",
        alasan: "selesai masa tugas", status: "disetujui",
        catatan: "serah terima beres", createdAt: "2026-12-01",
        bolehPutuskan: false }] };
  sandbox.state.lainnya = lainnyaPengganti;
  sandbox.state.tab = "lainnya";
  sandbox.state.subLainnya = "jabatan";
  let apiPengganti = [];
  sandbox.api = (action, data) => {
    apiPengganti.push([action, data]);
    return Promise.resolve(action === "lainnyaBootstrap"
      ? lainnyaPengganti : { status: "ok" }); };
  sandbox.tampilJabatan(lainnyaPengganti, false);
  let htmlJabatan = elemenById("app").innerHTML;
  assert.match(htmlJabatan, /Jabatan Saya/);
  assert.match(htmlJabatan, /Ajukan Pengganti/);
  assert.match(htmlJabatan, /Pengajuan Pengganti Menunggu \(1\)/);
  assert.match(htmlJabatan, /Riwayat Pengganti Jabatan/);
  sandbox.bukaFormPengganti("jBend");
  elemenById("pengganti-warga-jBend").value = "u2";
  elemenById("pengganti-alasan-jBend").value = "pindah domisili";
  sandbox.ajukanPenggantiJabatanUi(buatElemen(), "jBend");
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Calon Pengganti/);
  assert.ok(!apiPengganti.some(x =>
    x[0] === "ajukanPenggantiJabatan"),
    "pengajuan pengganti belum terkirim sebelum konfirmasi");
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const ajukanKirim = apiPengganti.find(x =>
    x[0] === "ajukanPenggantiJabatan");
  assert.deepStrictEqual(
    [ajukanKirim[1].jabatanId, ajukanKirim[1].penggantiWargaId,
     ajukanKirim[1].alasan],
    ["jBend", "u2", "pindah domisili"]);
  assert.ok(ajukanKirim[1].clientRef);
  sandbox.putuskanPenggantiJabatanUi(buatElemen(), "pg1", false);
  sandbox.modalYa(); // catatan kosong: ditolak modal
  assert.ok(!apiPengganti.some(x =>
    x[0] === "putuskanPenggantiJabatan"),
    "tolak pengganti tanpa catatan tidak terkirim");
  elemenById("modal-in-catatan").value = "pengganti belum siap";
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const putuskanKirim = apiPengganti.find(x =>
    x[0] === "putuskanPenggantiJabatan");
  assert.deepStrictEqual(
    [putuskanKirim[1].id, putuskanKirim[1].setujui,
     putuskanKirim[1].catatan],
    ["pg1", false, "pengganti belum siap"]);

  // 18f) Relay v0.1.0-beta terkunci: belum terhubung -> Aktifkan
  // menyimpan URL resmi persis; terhubung resmi -> Tes saja;
  // relay lain -> Perbaiki; kunci & URL mentah tidak tampil.
  sandbox.state.subLainnya = "pengaturan";
  sandbox.state.relayStatus = null;
  sandbox.state.relayStatusUntuk = "";
  sandbox.state.pengaturanKotor = false;
  let relayServerUrl = "";
  let apiRelay = [];
  sandbox.api = (action, data) => { apiRelay.push([action, data]);
    if (action === "statusRelay") return Promise.resolve({
      status: "ok", terhubung: !!relayServerUrl,
      relayUrl: relayServerUrl,
      rtId: "rt-abc", terdaftar: !!relayServerUrl,
      kunciRahasia: "JANGAN-TAMPIL" });
    if (action === "saveRelayPengaturan") {
      relayServerUrl = data.relayUrl;
      return Promise.resolve({ status: "ok", terhubung: true,
        relayUrl: relayServerUrl, rtId: "rt-abc", terdaftar: true,
        message: "Terhubung ke relay. Token perangkat warga tersinkron." });
    }
    if (action === "tesNotifikasiRelay") return Promise.resolve({
      status: "ok", terhubung: true, jumlahPenerima: 1,
      message: "Notifikasi tes diterima server relay." });
    return Promise.resolve({ status: "ok" }); };
  sandbox.tampilPengaturan(lainnyaPengganti, false);
  await tick(); await tick();
  let htmlRelay = elemenById("kartu-relay").outerHTML;
  assert.match(htmlRelay, /🔔 Notifikasi/);
  assert.match(htmlRelay,
    /Notifikasi belum aktif — badge dalam aplikasi tetap jalan/);
  assert.match(htmlRelay, /Aktifkan Notifikasi/,
    "belum terhubung: tombol Aktifkan Notifikasi");
  assert.ok(!htmlRelay.includes('id="relay-url"'),
    "tidak ada kolom input URL relay");
  assert.ok(!htmlRelay.includes("Simpan URL Relay"));
  assert.ok(!htmlRelay.includes(sandbox.URL_RELAY_RESMI),
    "URL relay mentah tidak ditampilkan");
  assert.ok(!htmlRelay.includes("JANGAN-TAMPIL"),
    "kunci relay tidak pernah tampil di UI");
  // Aktifkan: menyimpan URL resmi tertanam persis + clientRef.
  sandbox.aktifkanNotifikasiUi(buatElemen());
  await tick(); await tick(); await tick();
  const relayKirim = apiRelay.find(x =>
    x[0] === "saveRelayPengaturan");
  assert.strictEqual(relayKirim[1].relayUrl, sandbox.URL_RELAY_RESMI,
    "Aktifkan menyimpan URL relay resmi persis");
  assert.ok(relayKirim[1].clientRef);
  htmlRelay = elemenById("kartu-relay").outerHTML;
  assert.match(htmlRelay, /Notifikasi aktif/);
  assert.ok(!/relay/i.test(htmlRelay.replace(/kartu-relay|tesNotifikasiRelayUi/g, "")), "kartu tanpa kata relay");
  assert.match(htmlRelay, /Tes Notifikasi/,
    "terhubung resmi: tombol Tes Notifikasi");
  assert.ok(!htmlRelay.includes("Aktifkan Notifikasi"),
    "terhubung resmi: tidak ada tombol Aktifkan lagi");
  assert.ok(!htmlRelay.includes("Perbaiki Pengaturan Notifikasi"));
  assert.ok(!htmlRelay.includes(sandbox.URL_RELAY_RESMI),
    "URL mentah tetap tidak tampil sesudah terhubung");
  assert.ok(!htmlRelay.includes("JANGAN-TAMPIL"));
  sandbox.tesNotifikasiRelayUi(buatElemen());
  await tick(); await tick(); await tick();
  assert.ok(apiRelay.some(x => x[0] === "tesNotifikasiRelay" &&
    x[1].clientRef), "tes notifikasi terkirim");
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Hasil Tes Notifikasi/);
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Penerima: 1/);
  sandbox.modalBatal();
  // Relay lain (kasus lama/salah isi): peringatan + Perbaiki.
  relayServerUrl = "https://relay.lain.example/exec";
  sandbox.state.relayStatus = null;
  sandbox.state.relayStatusUntuk = "";
  apiRelay = [];
  sandbox.tampilPengaturan(lainnyaPengganti, false);
  await tick(); await tick();
  htmlRelay = elemenById("kartu-relay").outerHTML;
  assert.match(htmlRelay, /Notifikasi belum memakai pengaturan resmi/,
    "relay lain memicu peringatan sederhana");
  assert.match(htmlRelay, /Perbaiki Pengaturan Notifikasi/,
    "relay lain memicu tombol Perbaiki");
  assert.ok(!htmlRelay.includes("relay.lain.example"),
    "URL relay lain tidak ditampilkan mentah");
  sandbox.aktifkanNotifikasiUi(buatElemen());
  await tick(); await tick(); await tick();
  const relayPerbaiki = apiRelay.find(x =>
    x[0] === "saveRelayPengaturan");
  assert.strictEqual(relayPerbaiki[1].relayUrl,
    sandbox.URL_RELAY_RESMI,
    "Perbaiki menimpa dengan URL relay resmi persis");
  htmlRelay = elemenById("kartu-relay").outerHTML;
  assert.match(htmlRelay, /Notifikasi aktif/);
  assert.match(htmlRelay, /Tes Notifikasi/);

  // 18f1) v0.1.0-beta: notifikasi RT aktif OTOMATIS saat admin masuk
  // tanpa ketukan manual; idempoten; gagal dicoba lagi masuk
  // berikutnya; warga biasa tidak memicu.
  {
    const profilOto = sandbox.profilAktif();
    assert.ok(profilOto && profilOto.token && profilOto.profile,
      "profil admin untuk tes otomatis");
    let urlOto = "";
    let apiOto = [];
    let gagalOto = false;
    sandbox.api = (action, data) => { apiOto.push([action, data]);
      if (action === "statusRelay") return Promise.resolve({
        status: "ok", terhubung: !!urlOto, relayUrl: urlOto,
        rtId: "rt-abc", terdaftar: !!urlOto });
      if (action === "saveRelayPengaturan") {
        if (gagalOto) return Promise.reject(new Error("jaringan putus"));
        urlOto = data.relayUrl;
        return Promise.resolve({ status: "ok", terhubung: true,
          relayUrl: urlOto, rtId: "rt-abc", terdaftar: true });
      }
      return Promise.resolve({ status: "ok" }); };
    const resetOto = () => {
      sandbox.state.relayStatus = null;
      sandbox.state.relayStatusUntuk = "";
      sandbox.state._notifOtomatisDicoba = "";
      sandbox.state._notifOtomatisBerjalan = "";
      sandbox.state.relayOtomatisGagal = false;
      apiOto = [];
    };
    // Server belum aktif -> masuk admin mendaftarkan sendiri sekali.
    resetOto(); urlOto = "";
    sandbox.aktifkanNotifikasiOtomatis();
    await tick(); await tick(); await tick();
    let simpanOto = apiOto.filter(x => x[0] === "saveRelayPengaturan");
    assert.strictEqual(simpanOto.length, 1,
      "admin masuk: terdaftar otomatis sekali tanpa ketukan");
    assert.strictEqual(simpanOto[0][1].relayUrl,
      sandbox.URL_RELAY_RESMI, "otomatis memakai pengaturan resmi");
    assert.strictEqual(sandbox.state.relayStatus.terhubung, true);
    // Masuk lagi (sesi sama): tidak dobel.
    sandbox.aktifkanNotifikasiOtomatis();
    await tick(); await tick();
    assert.strictEqual(
      apiOto.filter(x => x[0] === "saveRelayPengaturan").length, 1,
      "masuk lagi sesi sama tidak dobel");
    // Sesi masuk berikutnya, sudah aktif: tanpa panggilan tulis.
    resetOto();
    sandbox.aktifkanNotifikasiOtomatis();
    await tick(); await tick(); await tick();
    assert.strictEqual(
      apiOto.filter(x => x[0] === "saveRelayPengaturan").length, 0,
      "sudah aktif: idempoten tanpa panggilan tulis");
    // Gagal: tidak mengganggu, ditandai gagal, sesi berikutnya
    // dicoba lagi dan berhasil.
    resetOto(); urlOto = ""; gagalOto = true;
    sandbox.aktifkanNotifikasiOtomatis();
    await tick(); await tick(); await tick();
    assert.strictEqual(sandbox.state.relayOtomatisGagal, true,
      "gagal otomatis ditandai untuk jalan perbaikan");
    gagalOto = false;
    sandbox.state._notifOtomatisDicoba = ""; // masuk berikutnya
    sandbox.state.relayStatus = null;
    sandbox.state.relayStatusUntuk = "";
    sandbox.aktifkanNotifikasiOtomatis();
    await tick(); await tick(); await tick();
    assert.strictEqual(sandbox.state.relayStatus.terhubung, true,
      "masuk berikutnya mencoba lagi dan aktif");
    assert.strictEqual(sandbox.state.relayOtomatisGagal, false);
    // Warga biasa (tanpa hak pengaturan, bukan admin): tidak memicu.
    const profilAsli = profilOto.profile;
    profilOto.profile = Object.assign({}, profilAsli,
      { isAdminUtama: false, hakAkses: [] });
    resetOto(); urlOto = "";
    sandbox.aktifkanNotifikasiOtomatis();
    await tick(); await tick();
    assert.strictEqual(apiOto.length, 0,
      "warga biasa tidak memicu aktivasi otomatis");
    profilOto.profile = profilAsli;
    console.log("OK - v0.1.0-beta notifikasi aktif otomatis saat admin masuk");
  }

  // 18f2) Identitas Wilayah v0.1.0-beta: formulir hanya nama wilayah +
  // desa/kecamatan/kabupaten; simpan mempertahankan nilai lama
  // satuan/induk dari data termuat (tidak dikosongkan).
  const lainnyaIdentitas = Object.assign({}, lainnyaPengganti, {
    wilayah: { namaWilayah: "Rt 05 Rw.01", namaSatuan: "RT",
      nomorSatuan: "05", namaInduk: "RW", nomorInduk: "01",
      desaKelurahan: "Berkoh", kecamatan: "Purwokerto Selatan",
      kabupatenKota: "Banyumas" } });
  let apiIdentitas = [];
  sandbox.api = (action, data) => { apiIdentitas.push([action, data]);
    if (action === "statusRelay") return Promise.resolve({
      status: "ok", terhubung: true,
      relayUrl: sandbox.URL_RELAY_RESMI, rtId: "rt-abc",
      terdaftar: true });
    if (action === "updatePengaturan") return Promise.resolve({
      status: "ok", message: "Identitas wilayah disimpan.",
      wilayah: Object.assign({}, lainnyaIdentitas.wilayah, data) });
    return Promise.resolve({ status: "ok" }); };
  sandbox.tampilPengaturan(lainnyaIdentitas, false);
  await tick(); await tick();
  const htmlIdentitas = elemenById("app").innerHTML;
  assert.match(htmlIdentitas, /Nama wilayah/);
  assert.match(htmlIdentitas, /Desa\/Kelurahan/);
  assert.match(htmlIdentitas, /Kecamatan/);
  assert.match(htmlIdentitas, /Kabupaten\/Kota/);
  for (const idLama of ["p-namaSatuan", "p-nomorSatuan", "p-namaInduk",
                        "p-nomorInduk", "Nama satuan", "Nomor satuan",
                        "Nama induk", "Nomor/nama induk"])
    assert.ok(!htmlIdentitas.includes(idLama),
      "formulir identitas tanpa " + idLama);
  elemenById("p-namaWilayah").value = "Rt 05 Rw.01 Berkoh";
  elemenById("p-desaKelurahan").value = "Berkoh";
  elemenById("p-kecamatan").value = "Purwokerto Selatan";
  elemenById("p-kabupatenKota").value = "Banyumas";
  sandbox.simpanPengaturan(buatElemen());
  await tick(); await tick(); await tick();
  const simpanIdentitas = apiIdentitas.find(x =>
    x[0] === "updatePengaturan");
  assert.ok(simpanIdentitas, "updatePengaturan terkirim");
  assert.strictEqual(simpanIdentitas[1].namaWilayah,
    "Rt 05 Rw.01 Berkoh");
  assert.strictEqual(simpanIdentitas[1].desaKelurahan, "Berkoh");
  assert.strictEqual(simpanIdentitas[1].kecamatan,
    "Purwokerto Selatan");
  assert.strictEqual(simpanIdentitas[1].kabupatenKota, "Banyumas");
  assert.strictEqual(simpanIdentitas[1].namaSatuan, "RT",
    "namaSatuan lama dipertahankan");
  assert.strictEqual(simpanIdentitas[1].nomorSatuan, "05",
    "nomorSatuan lama dipertahankan");
  assert.strictEqual(simpanIdentitas[1].namaInduk, "RW",
    "namaInduk lama dipertahankan");
  assert.strictEqual(simpanIdentitas[1].nomorInduk, "01",
    "nomorInduk lama dipertahankan");
  assert.ok(simpanIdentitas[1].clientRef);

  // 18g) Deep link menu + ganti profil RT otomatis + RT asing.
  sandbox.state.profiles.push({ id: "rt2", rtId: "rt-server-2",
    label: "RT Dua", url: "https://y/exec", token: "t2",
    wilayah: { namaWilayah: "RT Dua" },
    profile: { id: "u9", nama: "Warga RT Dua", hp: "0819",
      jabatan: [], hakAkses: [] } });
  sandbox.api = action => Promise.resolve(
    action === "kegiatanBootstrap" ? kegiatanJimpitan
    : action === "laporanBootstrap" ? laporanJ
    : action === "lainnyaBootstrap" ? lainnyaPengganti
    : action === "tabunganBootstrap" ? tabCocok
    : action === "kasBootstrap" ? kasPertemuan
    : { dashboard: { wilayah: { namaWilayah: "RT Dua" },
        jumlahKK: 3, kas: null }, pengurus: [] });
  assert.strictEqual(sandbox.normalkanMenuDeepLink("aneh"), "");
  assert.strictEqual(sandbox.bukaDeepLink("ronda", "rt-server-2"),
    true);
  assert.strictEqual(sandbox.state.activeId, "rt2",
    "deep link ganti profil RT otomatis");
  assert.strictEqual(sandbox.state.tab, "ronda");
  assert.strictEqual(sandbox.state.kegiatanTab, "ronda");
  await tick(); await tick();
  assert.strictEqual(sandbox.bukaDeepLink("laporan", "rt-server-2"),
    true);
  assert.strictEqual(sandbox.state.tab, "laporan");
  await tick(); await tick();
  assert.strictEqual(sandbox.normalkanMenuDeepLink(
    "laporan_lingkungan"), "laporan");
  assert.strictEqual(sandbox.normalkanMenuDeepLink("jimpitan"),
    "ronda");
  assert.strictEqual(sandbox.bukaDeepLink("persetujuan", ""), true);
  assert.strictEqual(sandbox.state.tab, "lainnya");
  assert.strictEqual(sandbox.state.wargaTab, "persetujuan",
    "notifikasi warga baru membuka tab Persetujuan");
  await tick(); await tick();
  assert.strictEqual(sandbox.bukaDeepLink("jabatan", ""), true);
  assert.strictEqual(sandbox.state.tab, "lainnya");
  assert.strictEqual(sandbox.state.subLainnya, "jabatan");
  await tick(); await tick();
  assert.strictEqual(sandbox.bukaDeepLink("kas", "rt-asing"), false);
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /RT tujuan belum ada di HP ini/);
  sandbox.modalBatal();
  sandbox.__wargakuDeepLink = { menu: "tabungan",
    rtId: "rt-server-2" };
  assert.strictEqual(sandbox.tanganiDeepLinkAwal(), true);
  assert.strictEqual(sandbox.state.tab, "tabungan");
  await tick(); await tick();

  // 18h) Panduan Setup v0.1.0-beta + relay terkunci v0.1.0-beta: sebelum
  // login, sesudah login, checklist dari cache, semua 0 API call.
  let apiPanduan = [];
  sandbox.api = (action, data) => { apiPanduan.push([action, data]);
    return Promise.resolve({ status: "ok" }); };
  sandbox.state.activeId = sandbox.state.profiles[0].id;
  sandbox.state.profiles[0].token = "";
  sandbox.state.profiles[0].profile = null;
  sandbox.renderHubungkan();
  let htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan, /📖.*Panduan Pasang Server RT/s,
    "menu panduan tampil sebelum login di Hubungkan RT");
  sandbox.renderPanduan("hubungkan");
  htmlPanduan = elemenById("app").innerHTML;
  assert.ok(!htmlPanduan.includes("DUA URL yang berbeda"),
    "panduan tanpa dua URL");
  assert.match(htmlPanduan, /Membuat URL Server RT/);
  assert.ok(!/relay/i.test(htmlPanduan),
    "panduan layar depan tanpa relay");
  assert.ok(!htmlPanduan.includes("Checklist kesiapan RT</h2>"),
    "checklist hanya untuk admin yang sudah masuk");
  sandbox.state.panduanBuka = -1;
  sandbox.bukaBagianPanduan(0);
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan, /Extensions &gt; Apps Script/);
  assert.match(htmlPanduan, /langsung daftar sebagai Ketua RT/i);
  assert.match(htmlPanduan, /Membuat URL Server RT/);
  sandbox.bukaBagianPanduan(1);
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan, /Notifikasi aktif sendiri/,
    "panduan: notifikasi aktif sendiri tanpa ketukan manual");
  assert.ok(!htmlPanduan.includes("Simpan URL Relay"),
    "panduan tidak lagi menyuruh Simpan URL Relay");
  assert.match(htmlPanduan, /nama wilayah lengkap/i,
    "panduan: isi nama wilayah lengkap");
  assert.ok(!/satuan|induk/i.test(htmlPanduan),
    "panduan tidak menyebut satuan/induk");
  sandbox.bukaBagianPanduan(5);
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan,
    /Ronda &amp; jimpitan: jadwal dulu, baru ketua regu/,
    "panduan ronda: jadwal dulu baru ketua");
  assert.match(htmlPanduan, /⭐⭐⭐/,
    "panduan: tanda tiga bintang ketua regu");
  assert.match(htmlPanduan, /Atur Jadwal/,
    "panduan: jadwal dibuka lewat tombol");
  assert.match(htmlPanduan, /kas <b>Keamanan<\/b>/,
    "panduan: jimpitan masuk kas Keamanan otomatis");
  assert.match(htmlPanduan, /notifikasi jam 18\.00/,
    "panduan: notifikasi ronda jam 18");
  assert.match(htmlPanduan, /hanya dari anggota regu hari itu/,
    "panduan: ketua hanya dari anggota hari itu");
  assert.match(htmlPanduan, /otomatis terlepas/,
    "panduan: ketua terlepas bila dikeluarkan");
  sandbox.bukaBagianPanduan(7);
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan,
    /Beranda umpan kabar, status warga &amp; laporan lingkungan/,
    "panduan beranda umpan + status + laporan");
  assert.match(htmlPanduan, /Google Drive akun RT/,
    "panduan laporan: foto di Drive RT");
  assert.match(htmlPanduan, /Riwayat Laporan/,
    "panduan laporan: riwayat 30 hari");
  sandbox.bukaBagianPanduan(11);
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan, /Notifikasi tidak masuk/);
  assert.strictEqual(apiPanduan.length, 0,
    "panduan offline: 0 API call");
  // v0.1.0-beta: panduan di layar depan. Hubungkan: kartu panduan DI
  // ATAS formulir URL; URL yang diketik tidak hilang saat kembali.
  sandbox.renderHubungkan();
  htmlPanduan = elemenById("app").innerHTML;
  assert.ok(htmlPanduan.indexOf("Baru pertama kali") >= 0 &&
    htmlPanduan.indexOf("Baru pertama kali") <
      htmlPanduan.indexOf('id="in-url"'),
    "kartu panduan di atas formulir URL Hubungkan RT");
  elemenById("in-url").value =
    "https://script.google.com/macros/s/ABC/exec";
  sandbox.bukaPanduan("hubungkan");
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan, /Membuat URL Server RT/,
    "panduan terbuka dari Hubungkan tanpa login");
  assert.ok(!htmlPanduan.includes("Checklist kesiapan RT</h2>"),
    "checklist tidak tampil sebelum login");
  assert.match(htmlPanduan, /Checklist kesiapan RT muncul di sini sesudah/,
    "checklist ditandai sesudah admin masuk");
  sandbox.kembaliDariPanduan();
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan, /<h2>Hubungkan RT<\/h2>/,
    "kembali dari panduan ke Hubungkan RT");
  assert.ok(htmlPanduan.includes(
    'value="https://script.google.com/macros/s/ABC/exec"'),
    "URL yang diketik tidak hilang sesudah baca panduan");
  // Layar masuk/daftar: tombol panduan di atas formulir, buka tanpa
  // token, isian nama/HP kembali, PIN tidak disimpan.
  sandbox.state.profiles[0].hasAdmin = true;
  sandbox.renderAuth("masuk");
  htmlPanduan = elemenById("app").innerHTML;
  assert.ok(htmlPanduan.indexOf("Baru pertama kali") >= 0 &&
    htmlPanduan.indexOf("Baru pertama kali") <
      htmlPanduan.indexOf('id="f-hp"'),
    "kartu panduan di atas formulir masuk");
  elemenById("f-hp").value = "081234567890";
  elemenById("f-pin").value = "1234";
  sandbox.bukaPanduan("auth");
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan, /📖 Panduan Setup/,
    "panduan terbuka dari layar masuk tanpa token");
  sandbox.kembaliDariPanduan();
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan, /<h2>Masuk<\/h2>/,
    "kembali dari panduan ke layar masuk, bukan nyasar");
  assert.ok(htmlPanduan.includes('value="081234567890"'),
    "nomor HP yang diketik tidak hilang");
  assert.ok(!htmlPanduan.includes('value="1234"'),
    "PIN tidak disimpan sebagai draft");
  // Mode daftar warga juga: nama + HP dipertahankan.
  sandbox.renderAuth("daftar");
  elemenById("f-nama").value = "Nunung";
  elemenById("f-hp").value = "081200000000";
  sandbox.bukaPanduan("auth");
  sandbox.kembaliDariPanduan();
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan, /<h2>Daftar warga<\/h2>/,
    "kembali ke mode daftar warga yang sama");
  assert.ok(htmlPanduan.includes('value="Nunung"') &&
    htmlPanduan.includes('value="081200000000"'),
    "nama dan HP daftar tidak hilang");
  assert.strictEqual(apiPanduan.length, 0,
    "panduan layar depan offline: tetap 0 API call");
  // Sesudah login sebagai admin: menu di Lainnya + checklist cache.
  sandbox.state.profiles[0].token = "t";
  sandbox.state.profiles[0].profile = { id: "u1", nama: "Admin",
    hp: "0812", jabatan: [{ nama: "Ketua RT" }],
    hakAkses: ["kelola_pengaturan", "kelola_warga", "kelola_jabatan",
               "kelola_kas"] };
  sandbox.state.profiles[0].wilayah =
    { namaWilayah: "Rt.5 Rw.1 Berkoh" };
  sandbox.state.dataPemilik = sandbox.state.profiles[0].id + "|u1";
  sandbox.state.lainnya = Object.assign({}, lainnyaPengganti,
    { kk: [{ id: "kk1", namaKepala: "Eko", status: "aktif",
             akunDetail: [{ id: "u1", status: "aktif",
               jabatan: ["Ketua RT"] }] },
           { id: "kk2", namaKepala: "Nunung", status: "aktif",
             akunDetail: [{ id: "u2", status: "aktif",
               jabatan: ["Bendahara"] }] }] });
  sandbox.state.relayStatus = { terhubung: true,
    relayUrl: sandbox.URL_RELAY_RESMI, rtId: "rt-abc",
    terdaftar: true };
  sandbox.state.relayStatusUntuk = sandbox.state.dataPemilik;
  sandbox.state.tab = "lainnya";
  sandbox.renderLainnya();
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan, /📖.*Panduan Pasang Server RT/s,
    "menu panduan tampil di Lainnya sesudah login");
  assert.match(htmlPanduan, /Versi aplikasi 0\.1.0-beta/);
  assert.match(htmlPanduan, /Pindai Kartu Warga/,
    "Pindai Kartu Warga ada di Lainnya");
  sandbox.renderPanduan("lainnya");
  htmlPanduan = elemenById("app").innerHTML;
  assert.match(htmlPanduan, /Checklist kesiapan RT/);
  assert.match(htmlPanduan, /✅ Identitas wilayah terisi/);
  assert.match(htmlPanduan, /✅ Notifikasi aktif/);
  assert.match(htmlPanduan, /✅ Jabatan pengurus dibuat/);
  assert.match(htmlPanduan, /✅ Data warga terisi/);
  assert.match(htmlPanduan, /Undang Warga dibagikan ke warga/);
  assert.strictEqual(apiPanduan.length, 0,
    "checklist dari cache: tetap 0 API call");
  // Relay terkunci: belum terhubung -> Aktifkan, tanpa input/URL.
  sandbox.state.relayStatus = { terhubung: false, relayUrl: "",
    rtId: "", terdaftar: false };
  const kartuRelayBaru = sandbox.relayPengaturanHtml();
  assert.match(kartuRelayBaru, /Aktifkan Notifikasi/);
  assert.ok(!kartuRelayBaru.includes('id="relay-url"'),
    "tidak ada kolom input URL relay");
  assert.ok(!kartuRelayBaru.includes(sandbox.URL_RELAY_RESMI),
    "URL relay mentah tidak ditampilkan");
  assert.ok(!/relay/i.test(
    kartuRelayBaru.replace("kartu-relay", "")),
    "kartu notifikasi tanpa kata relay");
  sandbox.kembaliDariPanduan();
  assert.strictEqual(sandbox.state.tab, "lainnya",
    "kembali dari panduan ke Lainnya");
  assert.strictEqual(apiPanduan.length, 0);


  // 19) v0.1.0-beta: deteksi otomatis warga Kartu Warga saja yang sama.
  sandbox.state.profiles[0].token = "t";
  sandbox.state.tab = "lainnya";
  sandbox.state.wargaTab = "persetujuan";
  sandbox.state.wargaFormKK = false;
  sandbox.state.wargaDetailKkId = null;
  sandbox.state.pilihanApprove = {};
  let apiDeteksi = [];
  sandbox.api = action => { apiDeteksi.push(action);
    return Promise.resolve({}); };
  const lainnyaDeteksi = {
    warga: [
      { id: "wp1", nama: "  NUNUNG  ", hp: "0819", kkId: "kkBaru1",
        alamat: "gang 2", noRumah: "2", status: "menunggu",
        jabatan: [], jabatanIds: [] },
      { id: "wp2", nama: "Sari", hp: "0820", kkId: "kkBaru2",
        alamat: "", noRumah: "7", status: "menunggu",
        jabatan: [], jabatanIds: [] },
      { id: "wp3", nama: "Bambang", hp: "0821", kkId: "kkBaru3",
        alamat: "Gang 9", noRumah: "99", status: "menunggu",
        jabatan: [], jabatanIds: [] }],
    kk: [
      { id: "kkLama", namaKepala: "Nunung", alamat: "Gang 2",
        noRumah: "02", status: "aktif", punyaAkun: false },
      { id: "kkSariA", namaKepala: "Sari", alamat: "Gang 1",
        noRumah: "7", status: "aktif", punyaAkun: false },
      { id: "kkSariB", namaKepala: "Sari", alamat: "Gang 3",
        noRumah: "07", status: "aktif", punyaAkun: false },
      { id: "kkBaru1", namaKepala: "NUNUNG", alamat: "gang 2",
        noRumah: "2", status: "menunggu", punyaAkun: false },
      { id: "kkBaru2", namaKepala: "Sari", alamat: "",
        noRumah: "7", status: "menunggu", punyaAkun: false },
      { id: "kkBaru3", namaKepala: "Bambang", alamat: "Gang 9",
        noRumah: "99", status: "menunggu", punyaAkun: false }],
    jabatan: [], metode: metodeDua,
    wilayah: { namaWilayah: "Rt.5 Rw.1 Berkoh" } };
  sandbox.state.lainnya = lainnyaDeteksi;
  sandbox.tampilWarga(lainnyaDeteksi, false);
  let htmlDeteksi = elemenById("app").innerHTML;
  assert.match(htmlDeteksi, /Kemungkinan warga yang sama: Nunung/,
    "satu calon kuat: banner tampil");
  assert.match(htmlDeteksi, /Kartu Warga saja<\/b> — data kas\/tabungan\/QR-nya akan menyambung/,
    "banner menjelaskan data menyambung");
  assert.match(htmlDeteksi, /<option value="kkLama" selected>/,
    "calon kuat terpilih otomatis (variasi huruf besar/spasi/no 02 vs 2)");
  assert.ok(!htmlDeteksi.includes('<option value="kkBaru1" selected>'),
    "data baru pendaftaran tidak terpilih bila ada calon kuat");
  assert.match(htmlDeteksi, /Ada 2 data warga yang mirip/,
    "dua calon kuat: ditampilkan, tidak auto-pilih");
  assert.match(htmlDeteksi, /<option value="kkBaru2" selected>/,
    "dua calon: pilihan tetap data baru sampai pengurus memilih");
  assert.match(htmlDeteksi, /Tidak ditemukan data warga yang sama, akan dibuatkan data baru/,
    "tanpa calon: keterangan data baru");
  assert.deepStrictEqual(apiDeteksi, [],
    "pencocokan dari data termuat = 0 API");
  // Variasi gelar/sapaan + tanda baca tetap cocok.
  const calonGelar = sandbox.deteksiCalonWargaSama(
    { kk: [{ id: "kkEko", namaKepala: "Eko", alamat: "Gang 1",
             noRumah: "5", status: "aktif", punyaAkun: false }] },
    { nama: "H. Eko,", alamat: "", noRumah: "05", kkId: "kkX" });
  assert.strictEqual(calonGelar.length, 1, "gelar/tanda baca diabaikan");
  assert.strictEqual(calonGelar[0].kuat, true, "nama sama + no rumah sama = kuat");
  // Panduan persetujuan menjelaskan deteksi otomatis.
  const panduanDeteksi = sandbox.bagianPanduan()
    .map(b => b.judul + " " + b.isi).join(" ");
  assert.match(panduanDeteksi, /mendeteksi otomatis/);
  assert.match(panduanDeteksi, /sudah terpilih otomatis/);
  assert.match(panduanDeteksi, /Persetujuan tidak pernah otomatis/);
  // Tambah Warga dobel: peringatan kustom, Batal tidak mengirim,
  // Tetap tambah mengirim saveKK.
  sandbox.state.wargaTab = "kk";
  sandbox.state.wargaFormKK = true;
  sandbox.tampilWarga(lainnyaDeteksi, false);
  elemenById("kk-nama").value = "nunung";
  elemenById("kk-alamat").value = "Gang 2";
  elemenById("kk-norumah").value = "2";
  let apiTambah = [];
  sandbox.api = (action, data) => { apiTambah.push([action, data]);
    if (action === "lainnyaBootstrap") {
      return Promise.resolve(lainnyaDeteksi);
    }
    return Promise.resolve({ status: "ok", id: "kkDobel",
      qrPayload: "WARGAKU-KK-v1|rt|kkDobel|kode" }); };
  sandbox.tambahKK(buatForm().btn);
  let modalDobel = elemenById("modal-konfirmasi").innerHTML;
  assert.match(modalDobel, /Warga sudah ada\?/,
    "tambah dobel: modal kustom tampil");
  assert.match(modalDobel, /Sudah ada warga Nunung No\. rumah 02/,
    "modal menyebut warga yang sudah ada");
  assert.match(modalDobel, /Tetap tambah/);
  assert.ok(!apiTambah.some(x => x[0] === "saveKK"),
    "belum terkirim sebelum konfirmasi");
  sandbox.modalBatal();
  await tick();
  assert.ok(!apiTambah.some(x => x[0] === "saveKK"),
    "Batal: tidak jadi menambah");
  sandbox.tambahKK(buatForm().btn);
  sandbox.modalYa();
  await tick(); await tick(); await tick(); await tick();
  assert.ok(apiTambah.some(x => x[0] === "saveKK"),
    "Tetap tambah: saveKK terkirim sesudah konfirmasi");

  // 12) v0.1.0-beta layar Warga gaya Facebook: kepala + cari,
  //     Permintaan warga baru + Konfirmasi, Daftar warga
  //     WhatsApp/Kartu QR, foto profil di daftar + umpan.
  sandbox.state.profiles = [{ id: "rt1", url: "https://x/exec",
    token: "t", label: "RT Uji",
    wilayah: { namaWilayah: "RT Uji" },
    profile: { id: "u1", nama: "Admin", hp: "081200000001",
      jabatan: [], fotoProfilUrl: "https://foto.example/admin.jpg",
      hakAkses: ["kelola_warga", "kelola_jabatan"] } }];
  sandbox.state.activeId = "rt1";
  sandbox.state.tab = "lainnya"; sandbox.state.subLainnya = "warga";
  sandbox.state.wargaTab = "kk"; sandbox.state.wargaCari = "";
  sandbox.state.wargaFilterStatus = "semua";
  sandbox.state.wargaTampil = 30;
  sandbox.state.wargaDetailKkId = null;
  sandbox.state.wargaFormKK = false;
  sandbox.state.pilihanApprove = {};
  const lainnya100 = {
    warga: [
      { id: "u1", nama: "Admin", hp: "081200000001", kkId: "kka",
        status: "aktif", jabatan: [], jabatanIds: [],
        fotoProfilUrl: "https://foto.example/admin.jpg" },
      { id: "wbaru", nama: "Budi Baru", hp: "081234567890",
        kkId: "kkbaru", alamat: "Gang Melati", noRumah: "7",
        status: "menunggu", jabatan: [], jabatanIds: [],
        createdAt: new Date(Date.now() - 2 * 864e5).toISOString() },
      { id: "wsama", nama: "Eko", hp: "081298765432", kkId: "kkx",
        alamat: "Gang 1", noRumah: "3", status: "menunggu",
        jabatan: [], jabatanIds: [],
        createdAt: new Date().toISOString() },
      { id: "wreset", nama: "Rina Reset", hp: "081200000099",
        kkId: "kkr", status: "aktif", jabatan: [], jabatanIds: [],
        pinResetRequestedAt: "2026-12-30" }],
    kk: [
      { id: "kka", namaKepala: "Admin", alamat: "Gang 1",
        noRumah: "1", status: "aktif", punyaAkun: true,
        hp: "081200000001",
        fotoProfilUrl: "https://foto.example/admin.jpg",
        jabatan: ["Ketua RT"],
        akunDetail: [{ id: "u1", nama: "Admin",
          hp: "081200000001",
          fotoProfilUrl: "https://foto.example/admin.jpg",
          jabatan: ["Ketua RT"] }] },
      { id: "kke", namaKepala: "Eko", alamat: "Gang 1",
        noRumah: "3", status: "aktif", punyaAkun: false },
      { id: "kkn", namaKepala: "Nunung", alamat: "Gang 2",
        noRumah: "4", status: "aktif", punyaAkun: false }],
    jabatan: [], metode: [],
    wilayah: { namaWilayah: "RT Uji" } };
  sandbox.state.lainnya = lainnya100;
  sandbox.tandaiLayarDimuat("lainnya");
  const api100 = [];
  sandbox.api = (action, data) => { api100.push([action, data]);
    return Promise.resolve({ status: "ok" }); };
  sandbox.renderWarga();
  let h100 = elemenById("app").innerHTML;
  assert.match(h100, /<h2>Warga<\/h2>/, "kepala layar Warga");
  assert.match(h100, /id="warga-cari"[^>]*placeholder="Cari warga"/,
    "pencarian nama di kepala");
  assert.match(h100, /Permintaan warga baru <span class="angka-merah">2<\/span>/,
    "judul permintaan + angka merah");
  assert.match(h100, /data-permintaan-warga="wbaru"/,
    "kartu permintaan warga baru");
  assert.match(h100, /Budi Baru/);
  assert.match(h100, /2 hari lalu/, "waktu relatif mendaftar");
  assert.match(h100, />Konfirmasi<\/button>/, "tombol lebar Konfirmasi");
  assert.match(h100, />Tolak<\/button>/, "tombol Tolak");
  assert.match(h100, /Kemungkinan warga yang sama/,
    "deteksi warga sama tetap tampil");
  assert.match(h100, /Permintaan reset PIN/,
    "reset PIN bagian tersendiri");
  assert.ok(h100.indexOf("Permintaan warga baru") <
            h100.indexOf("Daftar warga"),
    "urutan: permintaan dulu, baru daftar");
  assert.match(h100, /https:\/\/wa\.me\/6281200000001/,
    "tombol WhatsApp wa.me normalisasi 08->62");
  assert.match(h100, />WhatsApp<\/a>/, "label tombol WhatsApp");
  const barisNunung = h100.split('data-kk-baris="kkn"')[1] || "";
  assert.ok(!barisNunung.includes("wa.me"),
    "Kartu Warga saja tanpa tombol WhatsApp");
  assert.match(barisNunung, />QR<\/button>/,
    "tanpa HP hanya tombol QR");
  // v0.1.0-beta daftar warga simpel: kartu hanya nama + jabatan
  // bila menjabat; punya HP tombol WhatsApp + QR; tanpa HP QR saja.
  const barisAdmin = (h100.split('data-kk-baris="kka"')[1] || "")
    .split('data-kk-baris=')[0];
  assert.match(barisAdmin, /Ketua RT/, "menjabat: jabatan tampil");
  assert.ok(!barisAdmin.includes("Punya akun HP") &&
    !barisAdmin.includes("No. rumah") &&
    !barisAdmin.includes("Gang 1"),
    "kartu daftar tanpa keterangan akun/alamat/no rumah");
  assert.match(barisAdmin, />WhatsApp<\/a>/, "punya HP: tombol WA");
  assert.match(barisAdmin, />QR<\/button>/, "punya HP: tombol QR");
  assert.ok(barisAdmin.indexOf(">WhatsApp</a>") <
    barisAdmin.indexOf(">QR</button>"), "WA dan QR sejajar");
  const barisEko = (h100.split('data-kk-baris="kke"')[1] || "")
    .split('data-kk-baris=')[0];
  assert.ok(!barisEko.includes("orang-meta"),
    "tidak menjabat: bawah nama kosong");
  assert.ok(!h100.includes("Satu daftar untuk semua warga"),
    "paragraf penjelasan panjang dihapus");
  // Tombol QR membuka Kartu QR dengan Cetak/PDF + Kirim ke WA.
  sandbox.state.lainnya.kk[0].qrPayload =
    "WARGAKU-KK-v1|rt1|kka|kodeuji";
  sandbox.renderKartuKK("kka");
  const hKartu = elemenById("app").innerHTML;
  assert.match(hKartu, /Cetak \/ PDF/, "kartu QR tombol Cetak/PDF");
  assert.match(hKartu, /kirimKartuQrKeWa\('kka'\)/,
    "kartu QR tombol Kirim ke WA");
  assert.match(hKartu, />Kirim ke WA<\/button>/);
  assert.ok(html.includes("bagikanGambar") &&
    html.includes("gambarKartuQrPng"),
    "gambar kartu PNG dibagikan lewat jembatan native");
  sandbox.renderWarga();
  assert.match(h100, /foto\.example\/admin\.jpg/,
    "foto profil tampil di daftar warga");
  assert.match(h100, /Ketua RT/, "keterangan jabatan di daftar");
  // Pencarian tetap bekerja lokal.
  sandbox.cariWarga("Nunung");
  assert.strictEqual(
    (elemenById("daftar-kk").innerHTML.match(/data-kk-baris/g) || [])
      .length, 1, "pencarian daftar warga tetap");
  sandbox.cariWarga("");
  // Konfirmasi menyetujui lewat API approveWarga.
  const btnKonfirmasi = buatElemen();
  sandbox.setujuiWarga(btnKonfirmasi, "wbaru");
  await tick(); await tick(); await tick();
  assert.ok(api100.some(x => x[0] === "approveWarga" &&
    x[1].wargaId === "wbaru"), "Konfirmasi = approveWarga");
  // Avatar umpan memakai foto profil, gagal muat jatuh ke inisial.
  const avFoto = sandbox.avatarHtml("Admin", null,
    "https://foto.example/admin.jpg");
  assert.match(avFoto, /<img src="https:\/\/foto\.example\/admin\.jpg"/);
  assert.match(avFoto, /onerror="fotoProfilGagal\(this\)"/);
  assert.match(sandbox.avatarHtml("Admin"), />A</,
    "tanpa foto jatuh ke inisial");
  assert.strictEqual(sandbox.nomorWaWarga("0812-3456-7890"),
    "6281234567890", "normalisasi nomor WhatsApp");
  assert.strictEqual(sandbox.nomorWaWarga(""), "",
    "tanpa nomor tidak ada WhatsApp");
  // Panduan menyebut gaya baru + foto profil + WhatsApp.
  assert.ok(html.includes("Permintaan warga baru") &&
    html.includes("Foto profil") && html.includes("WhatsApp"),
    "panduan gaya baru + foto profil + WhatsApp");

  // v0.1.0-beta rombak penuh gaya Facebook.
  for (const tanda of ["logo-wargaku", "hdr-notif-angka",
      "Apa kabar di lingkungan kita?", "cerita-baris",
      "lembar-komentar", "profil-sampul", "data-status-baris",
      "buatStatusWargaUi", "muatLagiUmpan", "Pindai Kartu Warga",
      "bagikanLaporanUi", "renderNotifikasi", "menu-baris",
      "unggahFotoSampulUi", "Foto Sampul", "Bagikan"]) {
    assert.ok(html.includes(tanda), "tampilan v0.1.0-beta: " + tanda);
  }
  assert.ok(!/[^.\w]alert\s*\(/.test(html) &&
    !/window\.confirm\s*\(/.test(html),
    "tanpa dialog bawaan browser");
  const profilUji = sandbox.profilWargaHtml({ nama: "Uji Warga",
    hp: "081200000099", kkId: "kku",
    fotoSampulUrl: "https://foto.example/sampul.jpg",
    jabatan: "Bendahara" });
  assert.match(profilUji, /profil-sampul/, "profil ada sampul");
  assert.match(profilUji, /sampul\.jpg/, "foto sampul tampil");
  assert.match(profilUji, /Bendahara/, "jabatan di profil");
  assert.match(profilUji, /wa\.me\/6281200000099/,
    "tombol WhatsApp di profil");
  sandbox.state.beranda = { dashboard: {
    menungguPersetujuan: 2, permintaanResetPin: 1,
    kas: { tagihanSayaBelumLunas: 1, totalTagihanSaya: 30000 },
    badges: { laporanBaru: 1 } } };
  assert.ok(sandbox.jumlahNotifikasi() >= 5,
    "lencana notifikasi menghitung kabar");
  sandbox.renderNotifikasi();
  const hNotif = elemenById("app").innerHTML;
  assert.match(hNotif, /Notifikasi/, "halaman Notifikasi");
  assert.match(hNotif, /warga baru/, "notif warga baru");
  assert.match(hNotif, /tagihan iuran belum lunas/,
    "notif tagihan saya");


  // v0.1.0-beta: Beranda umpan kabar penuh selang-seling, tanpa menu
  // berulang; status video, entri perubahan laporan, kegiatan,
  // polling urut waktu; muat lagi; validasi video; komentar status.
  const isoV12 = menit => new Date(Date.now() - menit * 60000)
    .toISOString();
  const lapV12 = { id: "lap-v12", lokasi: "Gang Umpan",
    keterangan: "Selokan mampet", mendesak: false,
    status: "selesai", catatanStatus: "Sudah dibersihkan",
    fotoUrl: "https://contoh.id/sebelum.jpg", fotoThumbnailUrl: "",
    fotoSesudahUrl: "https://contoh.id/sesudah.jpg",
    fotoSesudahThumbnailUrl: "", pelaporNama: "", punyaSaya: false,
    jumlahSuka: 2, sayaSuka: false, komentar: [],
    createdAt: isoV12(60), updatedAt: isoV12(10) };
  const stV12 = { id: "st-v12", nama: "Eko",
    teks: "Video ronda semalam", mediaJenis: "video",
    mediaUrl: "https://drive.example/uc?export=download&id=v1",
    mediaThumbnailUrl: "https://contoh.id/poster.jpg",
    mimeType: "video/mp4", punyaSaya: false, jumlahSuka: 1,
    sayaSuka: false, komentar: [], createdAt: isoV12(20) };
  const stTuaV12 = { id: "st-tua-v12", nama: "Nunung",
    teks: "Status lama berfoto", mediaJenis: "foto",
    mediaUrl: "", mediaThumbnailUrl: "",
    mediaTerhapusAt: isoV12(5), punyaSaya: false, jumlahSuka: 0,
    sayaSuka: false, komentar: [], createdAt: isoV12(70) };
  sandbox.state.laporan = {
    laporan: [lapV12], statusWarga: [stV12, stTuaV12],
    riwayatStatus: [
      { id: "rw1", laporanId: "lap-v12", status: "diproses",
        catatan: "Petugas meluncur", olehNama: "Pengurus",
        fotoUrl: "", fotoThumbnailUrl: "", createdAt: isoV12(50) },
      { id: "rw2", laporanId: "lap-v12", status: "selesai",
        catatan: "Sudah dibersihkan", olehNama: "Pengurus",
        fotoUrl: "https://contoh.id/sesudah.jpg",
        fotoThumbnailUrl: "", createdAt: isoV12(10) }],
    poling: [{ id: "pol-v12", namaPembuat: "Eko",
      pertanyaan: "Kerja bakti kapan?", pilihan: ["Sabtu", "Minggu"],
      hasil: [1, 2], totalSuara: 3, suaraSaya: -1, ditutup: false,
      punyaSaya: false, jumlahSuka: 0, sayaSuka: false,
      createdAt: isoV12(40) }],
    kategori: [], bolehKelola: true,
    badges: { laporanBaru: 0, laporanMendesak: 0 } };
  sandbox.state.beranda = {
    dashboard: { wilayah: { namaWilayah: "Rt.5 Rw.1 Berkoh" },
      badges: {} },
    pengurus: [],
    umpan: { statusWarga: [], entriLaporan: [], poling: [],
      kegiatan: [{ id: "keg-v12", judul: "Kerja Bakti Akbar",
        tanggal: "2099-01-05", jam: "07:00", lokasi: "Balai RT",
        keterangan: "Bawa alat masing-masing", aktif: true,
        fotoUrl: "", createdAt: isoV12(30) }],
      ceritaFoto: [], bolehKelola: true } };
  sandbox.state.kegiatan = null;
  sandbox.state.tab = "beranda";
  sandbox.state.umpanTampil = 20;
  sandbox.state.statusFormTerbuka = false;
  // v0.1.0-beta: di APK ada bridge pemutar video native.
  sandbox.AndroidApp = { cetakPdf: () => {},
    putarVideo: () => true };
  sandbox.tampilBeranda(sandbox.state.beranda.dashboard, [], false);
  let htmlUmpan = elemenById("app").innerHTML;
  assert.match(htmlUmpan, /Apa kabar di lingkungan kita\?/,
    "composer status di Beranda");
  for (const menu of ["Menu RT", "Kas &amp; Iuran", "Jadwal Ronda",
      "Warga terdaftar", "Akun HP aktif", "Ronda Malam Ini",
      "Kegiatan Terdekat", "Statistik"]) {
    assert.ok(!htmlUmpan.includes(menu),
      "Beranda tanpa menu/kartu berulang: " + menu);
  }
  // v0.1.0-beta: video umpan = poster + tombol putar native,
  // BUKAN <video> inline WebView yang onerror jadi placeholder.
  assert.ok(htmlUmpan.includes('class="video-poster"') &&
    htmlUmpan.includes('class="tombol-putar-video"') &&
    htmlUmpan.includes("▶") &&
    htmlUmpan.includes("Ketuk untuk memutar") &&
    htmlUmpan.includes('onclick="putarVideoStatusUi(this)"') &&
    htmlUmpan.includes('src="https://contoh.id/poster.jpg"') &&
    htmlUmpan.includes('onerror="posterVideoGagal(this)"'),
    "video umpan poster thumbnail + tombol putar besar");
  assert.ok(htmlUmpan.includes(
    'data-url="https://drive.usercontent.google.com/' +
    'download?id=v1&amp;export=download&amp;confirm=t"'),
    "poster membawa URL streaming usercontent confirm=t");
  assert.ok(!htmlUmpan.includes("<video") &&
    !htmlUmpan.includes("videoUmpanRusak") &&
    !htmlUmpan.includes("Video tidak tersedia"),
    "umpan tanpa <video> inline/onerror placeholder");
  assert.ok(!htmlUmpan.includes("autoplay"),
    "video tidak autoplay");
  assert.match(htmlUmpan, /⚠️ Laporan/, "chip Laporan di umpan");
  assert.ok(!htmlUmpan.includes("📷 Laporan"),
    "tidak ada ikon kamera untuk Laporan");
  assert.match(htmlUmpan, /kini <b>Selesai<\/b>/, "entri Selesai tampil");
  assert.match(htmlUmpan, /kini <b>Diproses<\/b>/, "entri Diproses tampil");
  assert.match(htmlUmpan,
    /Foto\/video sudah dihapus otomatis/,
    "keterangan media terhapus otomatis rapi");
  assert.match(htmlUmpan, /👍 Suka/, "bilah Suka");
  assert.match(htmlUmpan, /💬 Komentar/, "bilah Komentar");
  assert.match(htmlUmpan, /↗ Bagikan/, "bilah Bagikan");
  const urutV12 = ["kini <b>Selesai</b>", "Video ronda semalam",
    "Kerja Bakti Akbar", "Kerja bakti kapan?", "kini <b>Diproses</b>",
    "data-entri-laporan=\"lap-v12|awal\"", "Status lama berfoto"]
    .map(t => htmlUmpan.indexOf(t));
  assert.ok(urutV12.every((v, i) => v >= 0 &&
    (i === 0 || v > urutV12[i - 1])),
    "umpan selang-seling urut waktu terbaru di atas: " + urutV12);
  // Menu Laporan tetap satu baris keadaan terakhir.
  sandbox.state.tab = "laporan";
  sandbox.tampilLaporanLingkungan(sandbox.state.laporan, false);
  const htmlLapV12 = elemenById("app").innerHTML;
  assert.strictEqual(
    (htmlLapV12.match(/data-laporan-baris="lap-v12"/g) || []).length,
    1, "menu Laporan satu baris per laporan");
  // Muat lagi: 20 pertama lalu bertambah dari data lokal.
  for (let i = 0; i < 25; i++) {
    sandbox.state.laporan.statusWarga.push({
      id: "st-lama-" + i, nama: "Warga", teks: "Kabar lama " + i,
      mediaJenis: "", mediaUrl: "", punyaSaya: false,
      jumlahSuka: 0, sayaSuka: false, komentar: [],
      createdAt: isoV12(100 + i) });
  }
  sandbox.state.tab = "beranda";
  sandbox.state.umpanTampil = 20;
  sandbox.tampilBeranda(sandbox.state.beranda.dashboard, [], false);
  const kartuAwal = (elemenById("app").innerHTML
    .match(/class="feed-kartu"/g) || []).length;
  assert.strictEqual(kartuAwal, 20, "umpan awal 20 entri");
  assert.match(elemenById("app").innerHTML, /Muat kabar lagi/);
  sandbox.muatLagiUmpan(buatElemen());
  const kartuLagi = (elemenById("app").innerHTML
    .match(/class="feed-kartu"/g) || []).length;
  assert.ok(kartuLagi > kartuAwal, "muat lagi menambah entri");
  // Validasi media status di HP.
  assert.match(sandbox.validasiMediaStatus(
    { type: "video/mp4", size: 21 * 1024 * 1024 }), /20 MB/,
    "video >20MB ditolak jelas di UI");
  assert.strictEqual(sandbox.validasiMediaStatus(
    { type: "video/mp4", size: 5 * 1024 * 1024 }), "");
  assert.strictEqual(sandbox.validasiMediaStatus(
    { type: "image/jpeg", size: 3 * 1024 * 1024 }), "");
  // Komentar status terkirim dengan target status.
  const apiV12 = [];
  const laporanV12 = sandbox.state.laporan;
  const berandaV12 = sandbox.state.beranda;
  sandbox.api = (action, data) => { apiV12.push([action, data]);
    if (action === "tambahKomentarLaporan") {
      return Promise.resolve({ status: "ok",
        komentar: { id: "kom-st-v12", targetJenis: "status",
          targetId: data.targetId, nama: "Pengurus",
          teks: data.teks, createdAt: new Date().toISOString(),
          punyaSaya: true } });
    }
    if (action === "laporanBootstrap") {
      return Promise.resolve(laporanV12);
    }
    if (action === "berandaBootstrap") {
      return Promise.resolve(berandaV12);
    }
    return Promise.resolve({ status: "ok" }); };
  sandbox.state.umpanTampil = 20;
  sandbox.tampilBeranda(berandaV12.dashboard, [], false);
  elemenById("lap-komentar-st-v12").value = "Mantap videonya";
  sandbox.kirimKomentarLaporanUi(buatElemen(), "st-v12", "",
    "status");
  await tick(); await tick(); await tick();
  const komSt = apiV12.find(x => x[0] === "tambahKomentarLaporan");
  assert.ok(komSt, "komentar status terkirim");
  assert.strictEqual(komSt[1].targetJenis, "status");
  assert.strictEqual(komSt[1].targetId, "st-v12");
  // v0.1.0-beta: aktivitas menaikkan entri umpan (suara polling,
  // komentar, suka baru); keterangan aktivitas tampil; tanpa dobel.
  const gabung121 = sandbox.gabungUmpanBeranda({
    statusWarga: [
      { id: "st-baru-121", nama: "Eko", teks: "Kabar baru",
        createdAt: isoV12(30), aktivitasTerakhirAt: isoV12(30),
        aktivitasJenis: "", komentar: [] },
      { id: "st-suka-121", nama: "Nunung", teks: "Kabar disukai",
        createdAt: isoV12(300), aktivitasTerakhirAt: isoV12(2),
        aktivitasJenis: "suka", komentar: [] }],
    entriLaporan: [],
    poling: [{ id: "pol-121", namaPembuat: "Eko",
      pertanyaan: "Setuju?", pilihan: ["Setuju", "Tidak"],
      hasil: [1, 0], totalSuara: 1, suaraSaya: -1, ditutup: false,
      createdAt: isoV12(400), aktivitasTerakhirAt: isoV12(1),
      aktivitasJenis: "suara" }],
    kegiatan: [] });
  assert.strictEqual(gabung121.map(x => x.x.id).join(","),
    "pol-121,st-suka-121,st-baru-121",
    "suara polling + suka menaikkan entri terbenam ke atas");
  assert.strictEqual(new Set(gabung121.map(x => x.x.id)).size, 3,
    "tidak ada entri dobel");
  const kartuPol121 = sandbox.kartuPolingHtml(
    { bolehKelola: false },
    Object.assign({}, gabung121[0].x, { punyaSaya: true }));
  assert.match(kartuPol121, /Suara terbaru masuk/,
    "keterangan suara terbaru pada kartu polling");
  assert.match(kartuPol121, /Aktivitas terbaru/,
    "keterangan aktivitas terbaru");
  const kartuSuka121 = sandbox.itemStatusHtml(
    { bolehKelola: false }, gabung121[1].x);
  assert.match(kartuSuka121, /Suka terbaru/,
    "keterangan suka terbaru pada kartu status");
  const panduan121 = sandbox.bagianPanduan()
    .map(b => b.judul + " " + b.isi).join(" ");
  assert.ok(panduan121.includes("naik lagi ke atas umpan"),
    "panduan v0.1.0-beta aktivitas naik umpan");
  assert.match(kartuPol121, /menu-titik-tiga/,
    "menu titik tiga kartu polling berhak");
  const kartuPolLain = sandbox.kartuPolingHtml(
    { bolehKelola: false },
    Object.assign({}, gabung121[0].x, { punyaSaya: false }));
  assert.ok(!kartuPolLain.includes("menu-titik-tiga"),
    "titik tiga tidak tampil bagi yang tidak berhak");
  assert.ok(panduan121.includes("Siapa bisa menghapus"),
    "panduan siapa bisa menghapus apa");
  console.log("OK - v0.1.0-beta aktivitas suara/komentar/suka menaikkan umpan + menu titik tiga hapus");
  // Panduan v0.1.0-beta.
  const panduanV12 = sandbox.bagianPanduan()
    .map(b => b.judul + " " + b.isi).join(" ");
  for (const kata of ["umpan kabar", "Status warga", "20 MB",
      "90 hari", "entri baru di", "tidak menimpa kartu lama"]) {
    assert.ok(panduanV12.includes(kata),
      "panduan v0.1.0-beta memuat: " + kata);
  }
  console.log("OK - v0.1.0-beta Beranda umpan kabar + status warga + entri perubahan + media 90/30 hari");



  // v0.1.0-beta: repo pembaruan GitHub terkunci portalerte2026-byte/WargaKu.
  assert.match(html, /var REPO_PEMBARUAN = "portalerte2026-byte\/WargaKu";/,
    "repo pembaruan terkunci repo Portal");
  assert.match(html, /Periksa Pembaruan/, "tombol Periksa Pembaruan ada");
  assert.match(html, /api\.github\.com\/repos\//,
    "cek rilis terbaru GitHub");
  assert.strictEqual(sandbox.bandingVersi("0.2.0", "0.1.0"), 1);
  assert.strictEqual(sandbox.bandingVersi("V0.1.0", "0.1.0"), 0);
  assert.strictEqual(sandbox.bandingVersi("0.1.0", "0.2.0"), -1);
  const modalInfoAsli = sandbox.modalInfo;
  const modalInfoPanggilan = [];
  sandbox.modalInfo = (judul, pesan) => {
    modalInfoPanggilan.push(judul + "|" + pesan);
    return Promise.resolve(true);
  };
  // Repo kosong: manual menjelaskan ramah, otomatis diam.
  sandbox.REPO_PEMBARUAN = "";
  await sandbox.periksaPembaruan(true);
  assert.ok(modalInfoPanggilan.some(x =>
    x.includes("belum diaktifkan pengembang")),
    "repo kosong: penjelasan ramah, bukan error mentah");
  modalInfoPanggilan.length = 0;
  await sandbox.periksaPembaruan(false);
  assert.strictEqual(modalInfoPanggilan.length, 0,
    "repo kosong: cek otomatis diam");
  // Versi baru terdeteksi: banner + notifikasi lokal + deploy.
  const notifPembaruan = [];
  sandbox.AndroidApp = {
    getVersion: () => "0.1.0",
    notifikasiPembaruan: (j, i, u) => {
      notifPembaruan.push({ j, i, u }); return true;
    },
    bukaTautan: () => true
  };
  sandbox.REPO_PEMBARUAN = "portalerte2026-byte/WargaKu";
  sandbox.fetch = url => {
    assert.ok(String(url).includes(
      "api.github.com/repos/portalerte2026-byte/WargaKu/releases?per_page=30"),
      "URL rilis terbaru benar");
    return Promise.resolve({ ok: true, json: () => Promise.resolve([{
      tag_name: "V0.2.0", name: "WargaKu v0.2.0",
      body: "Fitur baru untuk warga.\nDeploy Code.gs baru diperlukan.",
      html_url: "https://github.com/portalerte2026-byte/WargaKu/releases/V0.2.0",
      assets: [{ name: "WargaKu.v0.2.0.apk",
        browser_download_url:
          "https://github.com/portalerte2026-byte/WargaKu/releases/download/V0.2.0/WargaKu.v0.2.0.apk" }]
    }]) });
  };
  // Sesi baru / jeda sudah lewat: penahan cek awal tidak mengunci.
  delete store["wargaku_cek_pembaruan"];
  sandbox.cekPembaruanGagalAt = 0;
  const infoBaru = await sandbox.periksaPembaruan(false);
  assert.strictEqual(infoBaru.versi, "0.2.0", "versi baru terdeteksi");
  assert.strictEqual(infoBaru.perluDeploy, true,
    "catatan Deploy Code.gs terdeteksi");
  assert.match(infoBaru.urlApk, /WargaKu\.v0\.2\.0\.apk$/,
    "URL aset apk titik dipilih");
  assert.strictEqual(sandbox.olahRilisGithub({ tag_name: "V0.2.1",
    body: "Tidak perlu deploy Code.gs baru.", assets: [{
      name: "WargaKu-v0.2.1.apk",
      browser_download_url:
        "https://github.com/portalerte2026-byte/WargaKu/releases/download/v0.2.1/WargaKu-v0.2.1.apk" }] }).perluDeploy,
    false, "kalimat tidak perlu deploy tidak memicu peringatan");
  assert.match(elemenById("banner-pembaruan").innerHTML,
    /WargaKu versi 0\.2\.0 tersedia/, "banner pembaruan tampil");
  assert.strictEqual(notifPembaruan.length, 1,
    "notifikasi lokal pembaruan sekali");
  assert.match(notifPembaruan[0].j, /0\.2\.0/);
  // Cek otomatis berikutnya di-throttle: tidak fetch/notif lagi.
  sandbox.fetch = () => { throw new Error("tidak boleh fetch"); };
  await sandbox.periksaPembaruan(false);
  assert.strictEqual(notifPembaruan.length, 1,
    "cek otomatis di-throttle 6 jam");
  // Versi sama: manual bilang sudah terbaru, tanpa banner baru.
  sandbox.fetch = () => Promise.resolve({ ok: true,
    json: () => Promise.resolve([{ tag_name: "V0.1.0",
      name: "WargaKu v0.1.0", body: "Tidak perlu deploy Code.gs.",
      assets: [{ name: "WargaKu-v0.1.0.apk",
        browser_download_url:
          "https://github.com/portalerte2026-byte/WargaKu/releases/download/v0.1.0/WargaKu-v0.1.0.apk" }] }]) });
  modalInfoPanggilan.length = 0;
  await sandbox.periksaPembaruan(true);
  assert.ok(modalInfoPanggilan.some(x =>
    x.includes("sudah versi terbaru")), "versi sama: sudah terbaru");
  // Gagal jaringan: otomatis diam, manual pesan ramah.
  sandbox.fetch = () => Promise.reject(new Error("offline"));
  modalInfoPanggilan.length = 0;
  await sandbox.periksaPembaruan(false);
  assert.strictEqual(modalInfoPanggilan.length, 0,
    "gagal jaringan cek otomatis diam");
  await sandbox.periksaPembaruan(true);
  assert.ok(modalInfoPanggilan.some(x =>
    x.includes("Belum bisa memeriksa pembaruan")),
    "gagal jaringan manual pesan ramah");
  sandbox.modalInfo = modalInfoAsli;
  const panduan122 = sandbox.bagianPanduan()
    .map(b => b.judul + " " + b.isi).join(" ");
  assert.ok(panduan122.includes("GitHub Releases") &&
    panduan122.includes("Periksa Pembaruan") &&
    panduan122.includes("github.com/portalerte2026-byte/WargaKu/releases"),
    "panduan pembaruan GitHub + tombol periksa + alamat resmi");
  console.log("OK - v0.1.0-beta pemeriksa pembaruan GitHub terkunci (tag V besar/aset titik/baru/sama/gagal)");

  // v0.1.0-beta: cek pembaruan otomatis TETAP sekali per 6 jam
  // (keputusan Portal), dan composer status bisa rekam video
  // langsung dari kamera.
  assert.strictEqual(sandbox.JEDA_CEK_PEMBARUAN_MS, 6 * 3600000,
    "penahan cek pembaruan otomatis tetap 6 jam");
  assert.ok(!html.includes("cekPembaruanSaatKembali"),
    "tidak ada cek pembaruan saat kembali ke depan");
  let fetch125 = 0;
  sandbox.fetch = () => { fetch125++; return Promise.resolve({
    ok: true, json: () => Promise.resolve({ tag_name: "v0.1.0-beta",
      name: "WargaKu v0.1.0-beta", body: "Tidak perlu deploy Code.gs.",
      assets: [] }) }); };
  const simpanCek125 = umurMs => {
    store["wargaku_cek_pembaruan"] = JSON.stringify({
      terakhirAt: Date.now() - umurMs, info: null });
  };
  sandbox.cekPembaruanGagalAt = 0;
  simpanCek125(5 * 3600000);
  await sandbox.periksaPembaruan(false);
  assert.strictEqual(fetch125, 0, "cek 5 jam lalu: masih ditahan");
  simpanCek125(7 * 3600000);
  await sandbox.periksaPembaruan(false);
  assert.strictEqual(fetch125, 1, "cek 7 jam lalu: mengecek lagi");
  const panduan125 = sandbox.bagianPanduan()
    .map(b => b.judul + " " + b.isi).join(" ");
  assert.ok(panduan125.includes("sekali per 6 jam"),
    "panduan: cek 6 jam");
  assert.ok(/Rekam Video|merekan langsung|merekam langsung/
    .test(panduan125), "panduan: status bisa rekam video langsung");
  // Composer status: tombol foto/video terpisah, rekam langsung.
  const form125 = sandbox.formStatusHtml();
  assert.match(form125, /🎥 Rekam Video/, "tombol Rekam Video");
  assert.match(form125, /🎞 Video dari Galeri/,
    "tombol video galeri");
  assert.match(form125, /📷 Ambil Foto/, "tombol Ambil Foto");
  assert.match(form125, /🖼 Foto dari Galeri/,
    "tombol foto galeri");
  assert.match(form125,
    /id="status-media-video-rekam" type="file" accept="video\/\*" capture="environment"/,
    "input rekam video accept video capture environment");
  assert.match(form125,
    /id="status-media-video-galeri" type="file" accept="video\/\*" style=/,
    "input video galeri tanpa capture");
  assert.match(form125,
    /id="status-media-foto-kamera" type="file" accept="image\/\*" capture="environment"/,
    "input foto kamera capture environment");
  assert.match(form125, /id="status-media-pratinjau"/,
    "wadah pratinjau media status");
  // Pratinjau video sesudah rekam/pilih + nama/ukuran + hapus.
  const wadah125 = elemenById("status-media-pratinjau");
  const info125 = elemenById("status-media-info");
  sandbox.URL = { createObjectURL: () => "blob:pratinjau-video",
    revokeObjectURL: () => {} };
  const inputRekam125 = { id: "status-media-video-rekam",
    files: [{ name: "rekaman.mp4", type: "video/mp4",
      size: 5 * 1024 * 1024 }], value: "x" };
  sandbox.periksaMediaStatus(inputRekam125);
  assert.match(wadah125.innerHTML, /<video controls/,
    "pratinjau video bisa diputar");
  assert.match(wadah125.innerHTML, /blob:pratinjau-video/);
  assert.match(wadah125.innerHTML, /Hapus media/,
    "tombol hapus media di pratinjau");
  assert.match(info125.textContent, /rekaman\.mp4/,
    "nama berkas tampil tanpa ukuran MB (v0.1.0-beta bersih)");
  assert.ok(!/MB/.test(info125.textContent),
    "pratinjau tidak menampilkan ukuran teknis");
  // Video rekaman terlalu besar: pesan jelas + saran lebih pendek.
  const modal125 = [];
  const modalInfo125Asli = sandbox.modalInfo;
  sandbox.modalInfo = (j, p) => modal125.push(j + " " + p);
  sandbox.periksaMediaStatus({ id: "status-media-video-rekam",
    files: [{ name: "panjang.mp4", type: "video/mp4",
      size: 25 * 1024 * 1024 }], value: "x" });
  sandbox.modalInfo = modalInfo125Asli;
  assert.ok(modal125.some(x => x.includes("20 MB") &&
    x.includes("lebih pendek")),
    "video >20MB: pesan batas + rekam lebih pendek");
  // v0.1.0-beta (Portal: buang tulisan teknis di composer):
  // form bersih tanpa 720p/20 MB/dikecilkan; penjelasan
  // teknis cukup di Panduan Setup, pratinjau cukup durasi,
  // pesan kesalahan >20MB tetap menyarankan kompres 720p.
  assert.ok(!/720p|20 MB|dikecilkan|30 hari|dipangkas paksa/
    .test(form125), "composer tanpa paragraf teknis");
  assert.match(form125, /Rekam Video/, "composer tetap ada tombol rekam");
  assert.ok(panduan125.includes("720p") &&
    panduan125.includes("1 menit"),
    "panduan: rekaman 720p sekitar 1 menit");
  assert.ok(modal125.some(x => x.includes("720p")),
    "video >20MB: saran kompres ke 720p");
  sandbox.periksaMediaStatus(inputRekam125);
  assert.match(wadah125.innerHTML, /status-media-detail/,
    "wadah detail durasi/dimensi pratinjau");
  assert.match(wadah125.innerHTML, /onloadedmetadata/,
    "metadata video dibaca untuk durasi/dimensi");
  const detail125 = elemenById("status-media-detail");
  sandbox.infoVideoStatus({ duration: 58, videoWidth: 720,
    videoHeight: 1280 });
  assert.match(detail125.textContent, /Durasi 0:58/,
    "pratinjau menampilkan durasi");
  assert.ok(!/720|×/.test(detail125.textContent),
    "pratinjau tanpa dimensi teknis, cukup durasi");
  sandbox.infoVideoStatus({ duration: 125, videoWidth: 1920,
    videoHeight: 1080 });
  assert.match(detail125.textContent, /Durasi 2:05/,
    "durasi menit tampil");
  assert.ok(!/720p/.test(detail125.textContent),
    "pratinjau tidak menandai dimensi teknis");
  const java125 = require("fs").readFileSync(
    "app/src/main/java/com/wargaku/app/MainActivity.java", "utf8");
  assert.match(java125, /EXTRA_VIDEO_QUALITY, 0/,
    "rekam meminta kualitas rendah/sedang");
  assert.match(java125, /BATAS_REKAM_DETIK = 60/,
    "rekam dibatasi 60 detik penuh");
  assert.match(java125, /EXTRA_DURATION_LIMIT,\s*BATAS_REKAM_DETIK/,
    "batas durasi kamera 60 detik");
  assert.match(java125, /EXTRA_SIZE_LIMIT,\s*BATAS_REKAM_BYTES/,
    "batas ukuran kamera pengaman, bukan penentu berhenti");
  assert.ok(!/EXTRA_SIZE_LIMIT,\s*20/.test(java125),
    "batas ukuran kamera bukan lagi 20 MB (penyebab 50 detik)");
  // v0.1.0-beta (Portal: paksa pangkas jadi 1 menit seperti WA):
  // native memangkas >60 detik, halaman memberi tahu jelas,
  // gagal pangkas = pesan potong manual, posting video >60
  // detik yang lolos ditolak.
  assert.match(java125, /VideoKompatibel\.siapkan/,
    "native: siapkan video kompatibel (pangkas+konversi)");
  const javaKompatibel125 = require("fs").readFileSync(
    "app/src/main/java/com/wargaku/app/VideoKompatibel.java",
    "utf8");
  assert.match(javaKompatibel125, /MediaExtractor/);
  assert.match(javaKompatibel125, /MediaMuxer/);
  assert.match(java125, /videoStatusDipangkas/,
    "native mengabari halaman sesudah pangkas");
  assert.match(java125, /videoStatusGagalPangkas/,
    "native mengabari halaman bila gagal pangkas");
  assert.ok(panduan125.includes("60 detik pertama"),
    "panduan: pangkas paksa 60 detik pertama");
  const modalPangkas = [];
  const modalInfoPangkasAsli = sandbox.modalInfo;
  sandbox.modalInfo = (j, p) => modalPangkas.push(j + " " + p);
  sandbox.window.videoStatusDipangkas(95);
  sandbox.window.videoStatusGagalPangkas();
  sandbox.modalInfo = modalInfoPangkasAsli;
  assert.ok(modalPangkas.some(x =>
    x.includes("Video dipangkas jadi 1 menit pertama") &&
    x.includes("1:35")),
    "pemberitahuan dipangkas + durasi asli");
  assert.ok(modalPangkas.some(x =>
    x.includes("Video belum bisa disiapkan") &&
    x.includes("tidak") && x.includes("diposting")),
    "gagal konversi: posting ditahan pesan jelas");
  sandbox.periksaMediaStatus(inputRekam125);
  assert.match(info125.textContent, /Dipangkas jadi 1 menit pertama/,
    "info pratinjau menandai hasil pangkas");
  sandbox.infoVideoStatus({ duration: 60, videoWidth: 720,
    videoHeight: 1280 });
  assert.match(detail125.textContent, /Durasi 1:00/,
    "pratinjau durasi sesudah pangkas 1:00");
  // Penjaga posting: durasi >60,5 detik ditolak jelas.
  elemenById("status-teks").value = "tes pangkas";
  elemenById("status-media-video-rekam").files =
    inputRekam125.files;
  sandbox.state.durasiVideoStatus = 90;
  const modalTolak = [];
  sandbox.modalInfo = (j, p) => modalTolak.push(j + " " + p);
  sandbox.buatStatusWargaUi(null);
  sandbox.modalInfo = modalInfoPangkasAsli;
  assert.ok(modalTolak.some(x =>
    x.includes("lebih dari 1 menit")),
    "posting video >60 detik yang lolos ditolak");
  sandbox.state.durasiVideoStatus = 0;
  sandbox.state.videoDipangkasDari = 0;
  console.log("OK - v0.1.0-beta rekam video langsung sekitar 720p/1 menit + pangkas paksa 60 detik seperti WA + pratinjau durasi/dimensi; cek pembaruan tetap 6 jam");


  // v0.1.0-beta: tanggal Indonesia di semua tampilan + form program
  // satu kolom jatuh tempo + tagihan pertama periode berikutnya.
  assert.strictEqual(sandbox.tanggalLabelUi("2026-12-01", true),
    "Selasa, 1 Desember 2026");
  assert.strictEqual(sandbox.tanggalLabelUi(
    "Tue Dec 01 2026 00:00:00 GMT+0700 (Waktu Indonesia Barat)"),
    "1 Desember 2026");
  assert.strictEqual(sandbox.tanggalLabelUi("2027-01-10"),
    "10 Januari 2027");
  assert.strictEqual(sandbox.labelPeriodeAman(
    "Tue Dec 01 2026 00:00:00 GMT+0700 (Waktu Indonesia Barat)"),
    "Desember 2026");
  assert.strictEqual(sandbox.labelPeriodeAman("2026-12"),
    "Desember 2026");
  assert.strictEqual(sandbox.labelTagihanPertamaUi("bulanan", 10, "",
    new Date(2026, 11, 31)),
    "Tagihan pertama: Januari 2027, jatuh tempo 10 Januari 2027. " +
    "Periode bulan ini tidak ditagih.");
  assert.ok(html.includes('id="prog-jatuh-hari-baris"') &&
    html.includes('id="prog-jatuh-tanggal-baris"') &&
    html.includes('id="prog-tagihan-pertama"'),
    "form program satu kolom jatuh tempo + info tagihan pertama");
  assert.ok(html.includes(
    "Dicentang: tagihan dibuat otomatis tiap ") &&
    html.includes("Tidak dicentang: jenis iuran berhenti, riwayat tetap "),
    "keterangan Program aktif di form");
  assert.ok(!html.includes("jatuh tempo \" +\n          esc(t.jatuhTempo)"),
    "jatuh tempo tagihan tidak tampil mentah");
  assert.ok(html.includes("Tagihan pertama tidak menagih periode berjalan"),
    "panduan tagihan pertama periode berikutnya");
  console.log("OK - v0.1.0-beta tanggal Indonesia + form satu jatuh tempo + tagihan pertama periode berikutnya");

  // v0.1.0-beta/v0.1.0-beta: QR Undangan bagikan ke WhatsApp + teks
  // undangan GENERIK (tanpa nama RT/RW/daerah/wilayah) berisi
  // link unduh APK terbaru + salin teks + centang manual
  // checklist kesiapan.
  assert.ok(html.includes("Bagikan ke WhatsApp") &&
    html.includes("bagikanQrUndanganWa()"),
    "tombol Bagikan ke WhatsApp di QR Undangan");
  assert.ok(html.includes("Salin Teks Undangan") &&
    html.includes("salinTeksUndangan(this)"),
    "tombol Salin Teks Undangan");
  assert.strictEqual(sandbox.URL_UNDUH_APK_TERBARU,
    "https://github.com/portalerte2026-byte/WargaKu/releases/" +
    "download/v0.1.0-beta/WargaKu-v0.1.0-beta.apk");
  sandbox.state.profiles = [{ id: "rt1", url: "https://x/exec",
    token: "t", label: "Berkoh Rt.5 Rw.1",
    wilayah: { namaWilayah: "Berkoh Rt.5 Rw.1" },
    profile: { id: "u1", nama: "Admin", hp: "081200000001",
      jabatan: [], hakAkses: ["kelola_pengaturan"] } }];
  sandbox.state.activeId = "rt1";
  sandbox.state.layarPanduan = false;
  const teksUndangan127 = sandbox.teksUndanganRt();
  assert.strictEqual(teksUndangan127,
    "Assalamualaikum Bapak/Ibu warga.\n\n" +
    "Mari bergabung di aplikasi WargaKu untuk RT kita untuk " +
    "kabar lingkungan, iuran kas, tabungan warga, jadwal " +
    "ronda, kegiatan, dan laporan lingkungan.\n\n" +
    "Caranya:\n" +
    "1. Unduh aplikasi WargaKu terbaru di sini: " +
    "https://github.com/portalerte2026-byte/WargaKu/releases/" +
    "download/v0.1.0-beta/WargaKu-v0.1.0-beta.apk\n" +
    "2. Install lalu buka aplikasinya.\n" +
    "3. Di layar Hubungkan RT, tekan Pindai kode undangan lalu " +
    "pindai gambar QR ini.\n" +
    "4. Daftar dengan nama, nomor HP, dan PIN buatan sendiri.\n" +
    "5. Tunggu notifikasi persetujuan dari pengurus, " +
    "sesudah disetujui bisa langsung masuk.\n\n" +
    "Terima kasih.",
    "teks undangan generik persis + link unduh langsung APK beta");
  assert.ok(!teksUndangan127.includes("Berkoh") &&
    !teksUndangan127.includes("Rt.5") &&
    !teksUndangan127.includes("Rw.1"),
    "teks undangan tidak mengandung nama wilayah profil uji");
  assert.ok(html.includes('x.fillText("Undang Warga", 450, 134)') &&
    !html.includes('x.fillText("Undang Warga " +'),
    "gambar QR undangan tanpa nama wilayah");
  assert.ok(html.includes('var namaFile = "QR-Undangan-WargaKu.png"'),
    "nama berkas gambar undangan generik");
  let salin127 = "";
  sandbox.AndroidApp = { salinTeks: (t) => { salin127 = t; return true; } };
  sandbox.salinTeksUndangan(null);
  assert.strictEqual(salin127, teksUndangan127,
    "Salin Teks Undangan menyalin teks lengkap");
  const cekSebelum127 = sandbox.checklistSetupHtml();
  assert.ok(cekSebelum127.includes("Tandai sudah dibagikan"),
    "checklist QR Undangan bisa ditandai manual");
  sandbox.tandaiQrUndanganDibagikan(true);
  assert.strictEqual(
    sandbox.state.profiles[0].qrUndanganDibagikan, true,
    "tanda QR Undangan dibagikan tersimpan di profil HP");
  const cekSesudah127 = sandbox.checklistSetupHtml();
  assert.ok(cekSesudah127.includes("ditandai manual") &&
    cekSesudah127.includes("Batalkan tanda"),
    "checklist QR Undangan tercentang manual");
  sandbox.tandaiQrUndanganDibagikan(false);
  assert.strictEqual(
    sandbox.state.profiles[0].qrUndanganDibagikan, false,
    "tanda manual bisa dibatalkan");
  assert.ok(html.includes("link unduh aplikasi WargaKu terbaru") &&
    html.includes("bersifat umum untuk RT mana pun"),
    "panduan QR Undangan generik + bagikan WhatsApp + link unduh");
  assert.ok(teksUndangan127.includes("5. Tunggu notifikasi persetujuan dari pengurus, sesudah disetujui bisa langsung masuk."), "langkah 5 teks undangan menyebut notifikasi persetujuan (v0.1.0-beta)");
  console.log("OK - v0.1.0-beta teks+gambar QR Undangan generik tanpa nama wilayah + link APK terbaru + salin teks + centang manual checklist + langkah 5 notifikasi persetujuan");

  // v0.1.0-beta: URL video lama diperbaiki + placeholder rusak +
  // posting ditolak bila pratinjau belum bisa diputar.
  assert.strictEqual(sandbox.urlVideoStatusUi({
    mediaUrl: "https://drive.google.com/uc?export=download&id=ABC123_-x" }),
    "https://drive.usercontent.google.com/download?id=ABC123_-x" +
    "&export=download&confirm=t", "URL video lama jadi streaming");
  const kartuRusak = sandbox.mediaStatusHtml({ mediaJenis: "video",
    mediaUrl: "" });
  assert.ok(kartuRusak.includes("Video tidak tersedia"),
    "placeholder HANYA bila URL video kosong");
  assert.ok(!html.includes("videoUmpanRusak"),
    "onerror placeholder <video> WebView sudah dihapus");
  assert.ok(html.includes("videoStatusSiap") &&
    html.includes("Video belum siap diposting") &&
    html.includes("videoPratinjauGagal"),
    "validasi pratinjau sebelum posting");
  console.log("OK - v0.1.0-beta video streaming + validasi pratinjau + placeholder rusak");

  // v0.1.0-beta: video seperti Facebook TANPA latar hitam di
  // samping/atas/bawah (koreksi Portal dari rekaman layar FB).
  // Feed + pratinjau: width:100%, tinggi rasio asli sampai
  // min(75vh,560px), object-fit:cover potong tengah, tidak melar.
  function aturanCss132(selektor) {
    const cocok = new RegExp(selektor.replace(/[.]/g, "\\.") +
      "\\{([^}]*)\\}").exec(html);
    assert.ok(cocok, "aturan CSS ada: " + selektor);
    return cocok[1].replace(/\s+/g, "");
  }
  for (const selektor of [".feed-media video",
      ".status-media-pratinjau video"]) {
    const aturan = aturanCss132(selektor);
    assert.ok(aturan.includes("width:100%;") &&
      aturan.includes("height:auto;") &&
      aturan.includes("max-height:min(75vh,560px);") &&
      aturan.includes("object-fit:cover;") &&
      aturan.includes("object-position:center;") &&
      aturan.includes("background:transparent"),
      selektor + " lebar penuh cover tanpa hitam: " + aturan);
    assert.ok(!aturan.includes("#000") &&
      !aturan.includes("object-fit:contain") &&
      !aturan.includes("width:auto"),
      selektor + " tidak ada latar hitam/contain lama");
  }
  assert.ok(aturanCss132(".feed-media")
      .includes("background:transparent"),
    "wadah feed video tanpa latar hitam");
  assert.ok(aturanCss132(".status-media-pratinjau .video-wadah")
      .includes("background:transparent"),
    "wadah pratinjau video tanpa latar hitam");
  assert.ok(html.includes('<div class="video-wadah"><video controls'),
    "pratinjau composer video dibungkus wadah transparan");
  // Simulasi sizing cover: elemen selebar wadah, tinggi rasio
  // asli dibatasi 560; isi diskalakan menutupi elemen (crop
  // tengah), tidak ada ruang hitam dan tidak melar.
  function ukuranVideo132(lebarAsli, tinggiAsli, lebarWadah) {
    const tinggiElemen = Math.min(
      lebarWadah * tinggiAsli / lebarAsli, 560);
    const skalaIsi = Math.max(lebarWadah / lebarAsli,
      tinggiElemen / tinggiAsli);
    return { lebar: lebarWadah, tinggi: tinggiElemen,
      isiLebar: lebarAsli * skalaIsi,
      isiTinggi: tinggiAsli * skalaIsi };
  }
  // Portrait 720x1280 di kartu 390: tegak lebar penuh, tinggi
  // mentok 560, isi 390x693 terpotong tengah, rasio isi utuh.
  const potret132 = ukuranVideo132(720, 1280, 390);
  assert.strictEqual(potret132.lebar, 390);
  assert.strictEqual(potret132.tinggi, 560);
  assert.ok(Math.abs(potret132.isiLebar - 390) < 1e-9 &&
    Math.abs(potret132.isiTinggi - 693.3333333333334) < 1e-9,
    "isi portrait menutupi elemen, crop atas/bawah");
  assert.ok(Math.abs(potret132.isiLebar / potret132.isiTinggi -
    720 / 1280) < 1e-9, "rasio isi portrait tidak melar");
  // Landscape 1280x720: lebar penuh, tinggi rasio asli, tanpa crop.
  const lanskap132 = ukuranVideo132(1280, 720, 390);
  assert.strictEqual(lanskap132.lebar, 390);
  assert.strictEqual(lanskap132.tinggi, 219.375);
  assert.ok(Math.abs(lanskap132.isiTinggi - 219.375) < 1e-9,
    "landscape tampil utuh lebar penuh");
  // Placeholder abu muda rasio wajar, bukan hitam mencolok.
  const aturanPlaceholder = aturanCss132(
    ".feed-media .video-tidak-tersedia");
  assert.ok(aturanPlaceholder.includes("aspect-ratio:16/9;") &&
    aturanPlaceholder.includes("height:auto;") &&
    aturanPlaceholder.includes("max-height:320px") &&
    aturanPlaceholder.includes("background:#eef4ef"),
    "placeholder video abu muda 16/9: " + aturanPlaceholder);
  assert.ok(kartuRusak.includes("video-tidak-tersedia") &&
    !kartuRusak.includes("height:120px"),
    "placeholder video tanpa URL memakai rasio wajar");
  const terhapusVideo132 = sandbox.mediaTerhapusHtml("video");
  assert.ok(terhapusVideo132.includes("video-tidak-tersedia") &&
    terhapusVideo132.includes("Video sudah dihapus otomatis"),
    "placeholder video terhapus memakai rasio wajar");
  // Metadata rotasi pangkas native tetap dipertahankan + versi.
  const mainJava132 = fs.readFileSync(__dirname +
    "/../app/src/main/java/com/wargaku/app/MainActivity.java", "utf8");
  const javaKompatibel132 = fs.readFileSync(__dirname +
    "/../app/src/main/java/com/wargaku/app/VideoKompatibel.java",
    "utf8");
  assert.ok(javaKompatibel132.includes(
      "METADATA_KEY_VIDEO_ROTATION") &&
    javaKompatibel132.includes("setOrientationHint"),
    "rotasi rekaman tegak dipertahankan saat konversi native");
  assert.ok(mainJava132.includes('APP_VERSION = "0.1.0-beta"'),
    "APP_VERSION native 0.1.0-beta");
  assert.ok(html.includes("tanpa latar hitam") &&
    html.includes("seperti Facebook"),
    "Panduan Setup menjelaskan video tanpa latar hitam");
  assert.strictEqual(sandbox.REPO_PEMBARUAN,
    "portalerte2026-byte/WargaKu", "repo pembaruan tetap");
  assert.strictEqual(sandbox.JEDA_CEK_PEMBARUAN_MS, 6 * 3600000,
    "cek pembaruan otomatis tetap 6 jam");
  // Catatan rilis v0.1.0-beta hasil audit: memicu pengingat
  // deploy Code.gs karena server RT dan relay ikut diperbaiki.
  const rilis132 = fs.readFileSync(__dirname + "/../RILIS.md", "utf8");
  const bagian132 = rilis132.split("## Contoh terisi: v0.1.0-beta")[1]
    .split("## Contoh terisi: v0.1.0-beta")[0];
  assert.ok(bagian132.includes("Versi beta pertama") &&
    bagian132.includes("releases/download/v0.1.0-beta/"),
    "catatan rilis v0.1.0-beta + link unduhan langsung");
  assert.strictEqual(sandbox.olahRilisGithub({ tag_name: "v0.1.0-beta",
    body: bagian132, assets: [{ name: "WargaKu-v0.1.0-beta.apk",
      browser_download_url:
        "https://github.com/portalerte2026-byte/WargaKu/releases/download/v0.1.0-beta/WargaKu-v0.1.0-beta.apk" }] }).perluDeploy, true,
    "catatan rilis v0.1.0-beta memicu pengingat deploy");
  assert.strictEqual(sandbox.CODE_GS_VERSI, "0.1.0-beta",
    "Code.gs tertanam v0.1.0-beta");
  assert.ok(html.includes("state.mediaStatusFile") &&
    html.includes("mediaStatusDimaksud") &&
    html.includes("TIDAK diposting sebagai teks saja") &&
    html.includes("mediaWajib"),
    "v0.1.0-beta media tidak hilang diam-diam");
  console.log("OK - v0.1.0-beta media status tidak hilang diam-diam");
  console.log("OK - v0.1.0-beta video seperti Facebook tanpa latar " +
    "hitam (feed/pratinjau lebar penuh cover maks 560, portrait " +
    "tegak crop tengah, landscape utuh) + placeholder abu muda " +
    "+ rotasi native + pengingat deploy Code.gs");

  // v0.1.0-beta: video status diputar pemutar ASLI Android.
  // Poster + tombol putar di umpan, bridge putarVideo,
  // VideoActivity terdaftar, placeholder hanya URL kosong.
  const panggilanPutar134 = [];
  sandbox.AndroidApp = { salinTeks: () => true,
    putarVideo: (url, judul) => {
      panggilanPutar134.push([url, judul]); return true; } };
  const kartuVideo134 = sandbox.mediaStatusHtml({
    mediaJenis: "video", nama: "Eko", teks: "Mbuh apa",
    mediaUrl: "https://drive.google.com/uc?export=download" +
      "&id=FILELAMA1",
    mediaThumbnailUrl: "https://drive.google.com/thumbnail" +
      "?id=FILELAMA1&sz=w600" });
  assert.ok(kartuVideo134.includes('class="video-poster"') &&
    kartuVideo134.includes('class="tombol-putar-video"') &&
    kartuVideo134.includes("▶") &&
    kartuVideo134.includes("Ketuk untuk memutar") &&
    kartuVideo134.includes(
      'src="https://drive.google.com/thumbnail?id=FILELAMA1' +
      '&amp;sz=w600"') &&
    kartuVideo134.includes('data-judul="Mbuh apa"'),
    "video lama: poster thumbnail + tombol putar + judul");
  assert.ok(kartuVideo134.includes(
    'data-url="https://drive.usercontent.google.com/' +
    'download?id=FILELAMA1&amp;export=download&amp;confirm=t"') &&
    !kartuVideo134.includes("<video") &&
    !kartuVideo134.includes("Video tidak tersedia"),
    "video lama URL usercontent, tanpa <video>/placeholder");
  // Tanpa thumbnail: kotak abu muda + tombol putar tetap ada.
  const kartuTanpaPoster134 = sandbox.mediaStatusHtml({
    mediaJenis: "video", nama: "Eko", teks: "",
    mediaUrl: "https://drive.usercontent.google.com/" +
      "download?id=FILE2&export=download&confirm=t",
    mediaThumbnailUrl: "" });
  assert.ok(kartuTanpaPoster134.includes(
      "video-poster-tanpa-gambar") &&
    kartuTanpaPoster134.includes("tombol-putar-video") &&
    !kartuTanpaPoster134.includes("Video tidak tersedia"),
    "tanpa thumbnail tetap poster abu + tombol putar");
  // v0.1.0-beta: ketuk poster -> diputar DI DALAM kartu (inline),
  // BUKAN membuka pemutar layar penuh lewat bridge.
  sandbox.document.querySelectorAll = () => [];
  let wadahInline135 = null;
  sandbox.putarVideoStatusUi({
    getAttribute: (nama) =>
      nama === "data-url"
        ? "https://drive.usercontent.google.com/download" +
          "?id=FILELAMA1&export=download&confirm=t"
        : "Mbuh apa",
    querySelector: () => null,
    replaceWith(wadah) { wadahInline135 = wadah; } });
  assert.deepStrictEqual(panggilanPutar134, [],
    "ketuk poster tidak keluar aplikasi (tanpa bridge)");
  assert.ok(wadahInline135 &&
    wadahInline135.className === "video-inline" &&
    wadahInline135.children.length === 2 &&
    wadahInline135.children[0].className === "video-feed" &&
    wadahInline135.children[0].controls === true &&
    wadahInline135.children[0].src.includes("FILELAMA1") &&
    wadahInline135.children[1].className ===
      "tombol-layar-penuh",
    "poster diganti <video controls> inline + tombol layar penuh");
  // Video lama gagal inline -> cadangan layar penuh ditawarkan.
  const videoInline135 = wadahInline135.children[0];
  videoInline135.dataset = {};
  videoInline135.parentNode = wadahInline135;
  sandbox.videoInlineGagal(videoInline135);
  const cadangan135 = wadahInline135.children[2];
  assert.ok(cadangan135 &&
    cadangan135.className === "video-inline-cadangan" &&
    cadangan135.innerHTML.includes("Putar layar penuh") &&
    cadangan135.innerHTML.includes(
      "putarVideoLayarPenuhUi(this)") &&
    cadangan135.innerHTML.includes("Coba lagi"),
    "gagal inline: tombol cadangan layar penuh + coba lagi");
  // Tombol cadangan -> bridge putarVideo(url, judul).
  cadangan135.parentNode = wadahInline135;
  wadahInline135.getAttribute = (nama) =>
    wadahInline135.attrs[nama] || "";
  sandbox.putarVideoLayarPenuhUi(cadangan135);
  assert.deepStrictEqual(panggilanPutar134, [[
    "https://drive.usercontent.google.com/download" +
      "?id=FILELAMA1&export=download&confirm=t", "Mbuh apa"]],
    "cadangan layar penuh lewat bridge putarVideo");
  // Poster gagal tetapi URL ada: Coba lagi, bukan placeholder.
  let penggantiPoster134 = null;
  const imgPoster134 = { dataset: {}, onerror: () => {},
    replaceWith(kotak) { penggantiPoster134 = kotak; } };
  sandbox.posterVideoGagal(imgPoster134);
  assert.ok(penggantiPoster134 &&
    penggantiPoster134.className === "video-poster-gagal" &&
    penggantiPoster134.innerHTML.includes("Coba lagi") &&
    penggantiPoster134.innerHTML.includes(
      "cobaLagiVideoStatus(this)") &&
    !penggantiPoster134.innerHTML.includes(
      "Video tidak tersedia"),
    "poster gagal: tombol Coba lagi, bukan placeholder");
  assert.strictEqual(imgPoster134.onerror, null,
    "onerror poster dilepas agar tidak meminta ulang");
  // Coba lagi memuat ulang data umpan.
  let muatUlang134 = 0;
  const refreshAsli134 = sandbox.refreshBerandaLatar;
  const segarkanAsli134 = sandbox.segarkanTampilanBeranda;
  sandbox.refreshBerandaLatar = () => {
    muatUlang134++; return Promise.resolve({}); };
  sandbox.segarkanTampilanBeranda = () => {};
  sandbox.state.tab = "beranda";
  await sandbox.cobaLagiVideoStatus(
    { disabled: false, textContent: "Coba lagi" });
  assert.strictEqual(muatUlang134, 1,
    "Coba lagi memuat ulang data beranda");
  sandbox.refreshBerandaLatar = refreshAsli134;
  sandbox.segarkanTampilanBeranda = segarkanAsli134;
  // Tanpa bridge (browser): poster yang sama, ketuk memutar
  // inline di kartu (v0.1.0-beta).
  sandbox.AndroidApp = { salinTeks: () => true };
  const kartuBrowser134 = sandbox.mediaStatusHtml({
    mediaJenis: "video", nama: "Eko", teks: "Lah mbuh",
    mediaUrl: "https://drive.google.com/uc?export=download" +
      "&id=FILELAMA2",
    mediaThumbnailUrl: "https://contoh.id/poster2.jpg" });
  assert.ok(kartuBrowser134.includes('class="video-poster"') &&
    kartuBrowser134.includes("Ketuk untuk memutar di sini") &&
    !kartuBrowser134.includes("Video tidak tersedia"),
    "browser tanpa bridge: poster putar inline di kartu");
  // Media terhapus tetap placeholder terhapus, bukan poster.
  const kartuTerhapus134 = sandbox.mediaStatusHtml({
    mediaJenis: "video", mediaUrl: "https://contoh.id/v.mp4",
    mediaTerhapusAt: new Date().toISOString() });
  assert.ok(kartuTerhapus134.includes(
      "Video sudah dihapus otomatis") &&
    !kartuTerhapus134.includes("video-poster"),
    "video terhapus placeholder terhapus");
  // CSS poster lebar penuh tanpa latar hitam + tombol besar.
  const aturanPoster134 = aturanCss132(".video-poster img");
  assert.ok(aturanPoster134.includes("width:100%;") &&
    aturanPoster134.includes("object-fit:cover;") &&
    aturanPoster134.includes("max-height:min(75vh,560px);") &&
    !aturanPoster134.includes("#000"),
    "poster lebar penuh cover tanpa hitam: " + aturanPoster134);
  assert.ok(aturanCss132(".video-poster")
      .includes("background:#e4e6eb"),
    "wadah poster abu muda, bukan hitam");
  assert.ok(html.includes(".tombol-putar-video{") &&
    html.includes("width:72px;height:72px"),
    "tombol putar besar di tengah poster");
  // Native: VideoActivity + bridge + manifest.
  const videoJava134 = fs.readFileSync(__dirname +
    "/../app/src/main/java/com/wargaku/app/VideoActivity.java",
    "utf8");
  for (const penanda of ["VideoView", "MediaController",
      "drive.usercontent.google.com",
      "drive.google.com/uc", "confirm=t", "Coba lagi",
      "Memuat video", "setOnErrorListener", "EXTRA_URL",
      "EXTRA_JUDUL", "← Kembali"]) {
    assert.ok(videoJava134.includes(penanda),
      "VideoActivity memuat: " + penanda);
  }
  assert.ok(videoJava134.indexOf(
      "drive.usercontent.google.com") <
    videoJava134.indexOf("drive.google.com/uc"),
    "varian URL: usercontent dulu, lalu uc");
  assert.ok(mainJava132.includes(
      "public boolean putarVideo(String url, String judul)") &&
    mainJava132.includes("VideoActivity.class") &&
    mainJava132.includes("@JavascriptInterface"),
    "bridge AppBridge.putarVideo membuka VideoActivity");
  const manifest134 = fs.readFileSync(__dirname +
    "/../app/src/main/AndroidManifest.xml", "utf8");
  assert.ok(manifest134.includes('android:name=".VideoActivity"') &&
    /VideoActivity"[^>]*android:exported="false"/.test(manifest134),
    "VideoActivity terdaftar exported=false");
  assert.ok(!/VideoActivity"[^>]*screenOrientation/.test(manifest134),
    "VideoActivity orientasi bebas");
  // Panduan Setup v0.1.0-beta: putar di dalam Beranda.
  assert.ok(html.includes("ketuk tombol putar") &&
    html.includes("langsung di dalam kartu Beranda") &&
    html.includes("Putar layar penuh"),
    "Panduan Setup: putar inline di Beranda + cadangan");
  const bagian134 = rilis132.split(
    "## Contoh terisi: v0.1.0-beta")[1]
    .split("## Contoh terisi: v0.1.0-beta")[0];
  assert.ok(bagian134.includes("`v0.1.0-beta`") &&
    bagian134.includes("WargaKu-v0.1.0-beta.apk") &&
    bagian134.includes("releases/download/v0.1.0-beta/"),
    "catatan rilis beta + link unduhan langsung");
  assert.strictEqual(sandbox.olahRilisGithub({
    tag_name: "v0.1.0-beta", body: bagian134, assets: [{
      name: "WargaKu-v0.1.0-beta.apk",
      browser_download_url:
        "https://github.com/portalerte2026-byte/WargaKu/releases/download/v0.1.0-beta/WargaKu-v0.1.0-beta.apk" }] }).perluDeploy, true,
    "catatan rilis beta memicu pengingat deploy");
  const panduan134 = fs.readFileSync(__dirname +
    "/../PANDUAN.md", "utf8");
  assert.ok(panduan134.includes("link unduhan") &&
    panduan134.includes("releases/download/"),
    "PANDUAN.md aturan link unduhan langsung");
  console.log("OK - v0.1.0-beta poster video + cadangan layar penuh " +
    "(bridge putarVideo, VideoActivity varian URL " +
    "usercontent->uc + Coba lagi, placeholder hanya URL " +
    "kosong/terhapus)");

  // v0.1.0-beta: video diputar DI DALAM Beranda seperti Facebook.
  assert.ok(html.includes("function putarVideoStatusUi(") &&
    html.includes("video-inline") &&
    html.includes("jedaVideoInlineLain") &&
    html.includes("IntersectionObserver") &&
    html.includes("threshold: 0.2") &&
    html.includes("Hanya satu video bermain") &&
    html.includes("Gulir melewati kartu") &&
    html.includes("tombol-layar-penuh") &&
    html.includes("requestFullscreen"),
    "inline: satu video, jeda saat gulir, tombol layar penuh");
  const aturanInline135 = aturanCss132(".video-inline video");
  assert.ok(aturanInline135.includes("width:100%;") &&
    aturanInline135.includes("object-fit:cover;") &&
    aturanInline135.includes("max-height:min(75vh,560px);") &&
    !aturanInline135.includes("#000"),
    "video inline lebar penuh tanpa hitam: " + aturanInline135);
  // Satu video bermain: yang lain dijeda.
  let jeda135 = 0;
  const videoLain135 = { paused: false,
    pause() { jeda135++; this.paused = true; } };
  const videoIni135 = { paused: false, pause() {} };
  sandbox.document.querySelectorAll = (sel) =>
    sel === "video.video-feed"
      ? [videoLain135, videoIni135] : [];
  sandbox.jedaVideoInlineLain(videoIni135);
  assert.strictEqual(jeda135, 1,
    "video lain dijeda, hanya satu bermain");
  sandbox.document.querySelectorAll = () => [];
  // Konversi kompatibel native sebelum unggah.
  const javaKompatibel135 = fs.readFileSync(__dirname +
    "/../app/src/main/java/com/wargaku/app/VideoKompatibel.java",
    "utf8");
  for (const penanda of ["video/avc", "audio/mp4a-latm",
      "MediaCodec", "MediaMuxer", "moov", "faststart",
      "setOrientationHint", "1280"]) {
    assert.ok(javaKompatibel135.toLowerCase().includes(
        penanda.toLowerCase()),
      "VideoKompatibel memuat: " + penanda);
  }
  assert.ok(mainJava132.includes("VideoKompatibel.siapkan") &&
    mainJava132.includes("videoStatusGagalPangkas") &&
    html.includes("Video belum bisa disiapkan") &&
    html.includes("tidak " ) &&
    html.includes("diposting. Rekam ulang"),
    "konversi gagal: posting ditahan pesan jelas");
  assert.ok(html.includes("dikonversi otomatis di HP"),
    "composer/panduan menjelaskan konversi otomatis");
  // Catatan rilis v0.1.0-beta dengan deploy Code.gs.
  const bagian135 = rilis132.split(
    "## Contoh terisi: v0.1.0-beta")[1]
    .split("## Contoh terisi: v0.1.0-beta")[0];
  assert.ok(bagian135.includes("`v0.1.0-beta`") &&
    bagian135.includes("WargaKu-v0.1.0-beta.apk") &&
    bagian135.includes("releases/download/v0.1.0-beta/"),
    "catatan rilis beta + link unduhan langsung");
  assert.strictEqual(sandbox.olahRilisGithub({
    tag_name: "v0.1.0-beta", body: bagian135, assets: [{
      name: "WargaKu-v0.1.0-beta.apk",
      browser_download_url:
        "https://github.com/portalerte2026-byte/WargaKu/releases/download/v0.1.0-beta/WargaKu-v0.1.0-beta.apk" }] }).perluDeploy, true,
    "catatan rilis beta memicu pengingat deploy");
  assert.ok(panduan134.includes("link unduhan") &&
    panduan134.includes("releases/download/"),
    "PANDUAN.md aturan link unduhan langsung");
  assert.strictEqual(sandbox.CODE_GS_VERSI, "0.1.0-beta",
    "Code.gs tertanam v0.1.0-beta");
  console.log("OK - v0.1.0-beta video putar inline di Beranda " +
    "(satu video, jeda gulir, layar penuh opsional, konversi " +
    "H.264+AAC faststart, cadangan layar penuh video lama, " +
    "tanpa deploy Code.gs)");


  // v0.1.0-beta: unduh ke cache HP lalu putar berkas lokal inline.
  const panggilanUnduh136 = [];
  sandbox.AndroidApp = { salinTeks: () => true,
    putarVideo: (url, judul) => {
      panggilanPutar134.push([url, judul]); return true; },
    unduhVideoCache: (url, id, paksa) => {
      panggilanUnduh136.push([url, id, paksa]); return true; } };
  sandbox.document.querySelectorAll = () => [];
  let wadahCache136 = null;
  sandbox.putarVideoStatusUi({
    getAttribute: (nama) =>
      nama === "data-url"
        ? "https://drive.usercontent.google.com/download" +
          "?id=FILETAI1&export=download&confirm=t"
        : "Tai",
    querySelector: () => null,
    replaceWith(wadah) { wadahCache136 = wadah; } });
  assert.strictEqual(panggilanUnduh136.length, 1,
    "ketuk putar memulai unduh cache, bukan streaming");
  assert.strictEqual(panggilanUnduh136[0][2], false,
    "unduh pertama tidak paksa (pakai cache bila ada)");
  assert.ok(wadahCache136.innerHTML.includes("Memuat video") &&
    wadahCache136.innerHTML.includes("video-memuat-isi"),
    "indikator Memuat video + bilah persen tampil");
  const idCache136 = panggilanUnduh136[0][1];
  // Kemajuan persen memperbarui indikator.
  let teksPersen136 = "";
  const isiBar136 = { style: {} };
  wadahCache136.querySelector = (sel) =>
    sel === ".video-memuat-teks"
      ? { set textContent(v) { teksPersen136 = v; } }
      : isiBar136;
  sandbox.__videoCacheProgress(idCache136, 57);
  assert.ok(teksPersen136.includes("57%") &&
    isiBar136.style.width === "57%",
    "persen unduhan tampil: " + teksPersen136);
  // Selesai: putar berkas LOKAL inline di kartu yang sama.
  wadahCache136.querySelector = null;
  sandbox.__videoCacheSelesai(idCache136,
    "file:///data/cache/video-status/abc.mp4");
  const videoLokal136 = wadahCache136.children[
    wadahCache136.children.length - 2];
  assert.ok(videoLokal136 &&
    videoLokal136.className === "video-feed" &&
    videoLokal136.controls === true &&
    videoLokal136.src.startsWith("file://") &&
    videoLokal136.src.endsWith("abc.mp4"),
    "video lokal cache diputar inline, bukan streaming Drive");
  assert.deepStrictEqual(panggilanPutar134.length >= 1, true,
    "layar penuh tidak dibuka untuk putar biasa");
  // Gagal unduh: pesan jelas + Coba lagi + cadangan terakhir.
  let wadahGagal136 = null;
  sandbox.putarVideoStatusUi({
    getAttribute: (nama) =>
      nama === "data-url"
        ? "https://drive.usercontent.google.com/download" +
          "?id=FILEGAGAL1&export=download&confirm=t"
        : "Lah mbuh",
    querySelector: () => null,
    replaceWith(wadah) { wadahGagal136 = wadah; } });
  const idGagal136 =
    panggilanUnduh136[panggilanUnduh136.length - 1][1];
  sandbox.__videoCacheGagal(idGagal136,
    "Video gagal diunduh ke HP.");
  const cadangan136 = wadahGagal136.children[
    wadahGagal136.children.length - 1];
  assert.ok(cadangan136 &&
    cadangan136.className === "video-inline-cadangan" &&
    cadangan136.innerHTML.includes("gagal diunduh") &&
    cadangan136.innerHTML.includes("Coba lagi") &&
    cadangan136.innerHTML.includes(
      "cobaLagiUnduhVideo(this)") &&
    cadangan136.innerHTML.includes("Putar layar penuh") &&
    cadangan136.innerHTML.includes("cadangan terakhir"),
    "gagal unduh: pesan jelas + Coba lagi + cadangan");
  // Coba lagi = unduh ulang paksa.
  cadangan136.parentNode = wadahGagal136;
  wadahGagal136.getAttribute = (nama) =>
    wadahGagal136.attrs[nama] || "";
  const sebelum136 = panggilanUnduh136.length;
  sandbox.cobaLagiUnduhVideo(cadangan136);
  assert.strictEqual(panggilanUnduh136.length, sebelum136 + 1,
    "Coba lagi memulai unduhan lagi");
  assert.strictEqual(
    panggilanUnduh136[panggilanUnduh136.length - 1][2], true,
    "Coba lagi unduh ulang paksa");
  // Native VideoCache: batas, bersih otomatis, validasi.
  const cacheJava136 = fs.readFileSync(__dirname +
    "/../app/src/main/java/com/wargaku/app/VideoCache.java",
    "utf8");
  for (const penanda of ["MAKS_CACHE_BYTE", "200L",
      "bersihkanCache", "video-status", "SHA-256",
      "__videoCacheProgress", "__videoCacheSelesai",
      "__videoCacheGagal", "text/html", "ftyp",
      "drive.usercontent.google.com",
      "drive.google.com/uc", "setLastModified"]) {
    assert.ok(cacheJava136.includes(penanda),
      "VideoCache memuat: " + penanda);
  }
  assert.ok(mainJava132.includes(
      "public boolean unduhVideoCache(String url,") &&
    mainJava132.includes("VideoCache.unduh") &&
    mainJava132.includes("setAllowFileAccessFromFileURLs"),
    "bridge unduhVideoCache + file lokal boleh diputar");
  assert.ok(html.includes("diunduh dulu") &&
    html.includes("Memuat video") &&
    html.includes("tidak diunduh ulang") &&
    html.includes("dibersihkan otomatis"),
    "Panduan Setup: unduh cache + persen + bersih otomatis");
  const bagian136 = rilis132.split(
    "## Contoh terisi: v0.1.0-beta")[1]
    .split("## Contoh terisi: v0.1.0-beta")[0];
  assert.ok(bagian136.includes("`v0.1.0-beta`") &&
    bagian136.includes("WargaKu-v0.1.0-beta.apk") &&
    bagian136.includes("releases/download/v0.1.0-beta/"),
    "catatan rilis beta + link unduhan langsung");
  assert.strictEqual(sandbox.olahRilisGithub({
    tag_name: "v0.1.0-beta", body: bagian136, assets: [{
      name: "WargaKu-v0.1.0-beta.apk",
      browser_download_url:
        "https://github.com/portalerte2026-byte/WargaKu/releases/download/v0.1.0-beta/WargaKu-v0.1.0-beta.apk" }] }).perluDeploy, true,
    "catatan rilis beta memicu pengingat deploy");
  assert.ok(panduan134.includes("link unduhan") &&
    panduan134.includes("releases/download/"),
    "PANDUAN.md aturan link unduhan langsung");
  assert.strictEqual(sandbox.CODE_GS_VERSI, "0.1.0-beta",
    "Code.gs tertanam v0.1.0-beta");
  console.log("OK - v0.1.0-beta video diunduh ke cache lalu putar " +
    "lokal inline di Beranda (persen, cache 200MB bersih " +
    "otomatis, gagal pesan jelas + Coba lagi, layar penuh " +
    "cadangan terakhir, tanpa deploy Code.gs)");

  // v0.1.0-beta: rekam 60 detik penuh + composer bersih.
  // Bukti sebab 50 detik: batas ukuran lama 20 MiB pada
  // bitrate rekaman ~3,36 Mbps tercapai di 50 detik, sebelum
  // batas durasi 60 detik.
  assert.ok(Math.abs(20 * 1024 * 1024 * 8 / 3.36e6 - 50) < 1,
    "20 MiB pada 3,36 Mbps = sekitar 50 detik (sebab lama)");
  const mainJava137 = fs.readFileSync(__dirname +
    "/../app/src/main/java/com/wargaku/app/MainActivity.java",
    "utf8");
  assert.ok(mainJava137.includes("BATAS_REKAM_DETIK = 60") &&
    mainJava137.includes("128L * 1024L * 1024L") &&
    mainJava137.includes("BATAS_VIDEO_STATUS_BYTES") &&
    mainJava137.includes("20L * 1024L * 1024L"),
    "native: durasi 60, pengaman kamera 128 MB, hasil maks 20 MB");
  assert.ok(!/EXTRA_SIZE_LIMIT,\s*20/.test(mainJava137),
    "kamera tidak lagi dihentikan batas ukuran 20 MB");
  const kompatibel137 = fs.readFileSync(__dirname +
    "/../app/src/main/java/com/wargaku/app/VideoKompatibel.java",
    "utf8");
  for (const penanda137 of ["BATAS_UKURAN_BAWAAN",
      "perkiraanRemuxMuat", "anggaranBps", "0.92",
      "ulangUkuran", "faktorBitrate",
      "transcodeDenganPercobaan"]) {
    assert.ok(kompatibel137.includes(penanda137),
      "VideoKompatibel menjaga hasil <=20 MB: " + penanda137);
  }
  // Anggaran bitrate 60 detik: hasil konversi muat 20 MiB.
  const anggaran137 = 20 * 1024 * 1024 * 8 * 0.92 / 60;
  const bitrateVideo137 = anggaran137 - 128000;
  assert.ok((bitrateVideo137 + 128000) * 60 / 8 <
    20 * 1024 * 1024,
    "bitrate terhitung 60 detik muat di bawah 20 MiB");
  assert.ok(bitrateVideo137 > 2000000,
    "bitrate video 60 detik tetap layak (di atas 2 Mbps)");
  // Composer bersih sederhana, penjelasan di Panduan saja.
  const form137 = sandbox.formStatusHtml();
  for (const teknis137 of ["dikecilkan", "720p", "20 MB",
      "30 hari", "dipangkas paksa", "dihapus otomatis",
      "1 menit"]) {
    assert.ok(!form137.includes(teknis137),
      "composer tanpa tulisan teknis: " + teknis137);
  }
  assert.ok(form137.includes("🎥 Rekam Video") &&
    form137.includes("Posting Status"),
    "composer tetap lengkap tombolnya");
  assert.ok(!html.includes(
      "Foto dikecilkan otomatis di HP sebelum") &&
    !html.includes(
      "Foto/video status dihapus otomatis dari Drive setelah"),
    "form foto kegiatan/laporan tanpa paragraf teknis");
  assert.ok(html.includes("1 menit penuh") &&
    html.includes("mengecilkan videonya sendiri"),
    "Panduan Setup menjelaskan rekam 1 menit penuh");
  // Pesan kesalahan video ditolak tetap jelas.
  assert.ok(sandbox.validasiMediaStatus({ type: "video/mp4",
      size: 25 * 1024 * 1024 }).includes("20 MB"),
    "video >20 MB sesudah konversi tetap ditolak jelas");
  const bagian137 = rilis132.split(
    "## Contoh terisi: v0.1.0-beta")[1]
    .split("## Contoh terisi: v0.1.0-beta")[0];
  assert.ok(bagian137.includes("`v0.1.0-beta`") &&
    bagian137.includes("WargaKu-v0.1.0-beta.apk") &&
    bagian137.includes("releases/download/v0.1.0-beta/"),
    "catatan rilis beta + link unduhan langsung");
  assert.strictEqual(sandbox.olahRilisGithub({
    tag_name: "v0.1.0-beta", body: bagian137, assets: [{
      name: "WargaKu-v0.1.0-beta.apk",
      browser_download_url:
        "https://github.com/portalerte2026-byte/WargaKu/releases/download/v0.1.0-beta/WargaKu-v0.1.0-beta.apk" }] }).perluDeploy, true,
    "catatan rilis beta memicu pengingat deploy");
  assert.ok(panduan134.includes("link unduhan") &&
    panduan134.includes("releases/download/"),
    "PANDUAN.md aturan link unduhan langsung");
  assert.strictEqual(sandbox.CODE_GS_VERSI, "0.1.0-beta",
    "Code.gs tertanam v0.1.0-beta");
  console.log("OK - v0.1.0-beta rekam video 60 detik penuh " +
    "(batas ukuran kamera bukan lagi 20 MB penyebab berhenti " +
    "50 detik, hasil konversi dijaga maks 20 MB) + composer " +
    "bersih tanpa paragraf teknis, pengingat deploy Code.gs");

  // v0.1.0-beta tema gelap: ikuti mode HP, pilihan manual di
  // Lainnya tersimpan, kartu QR tetap putih.
  assert.ok(html.includes("prefers-color-scheme: dark") &&
    html.includes('localStorage.getItem("wargaku_tema")'),
    "tema awal mengikuti mode gelap HP / pilihan tersimpan");
  assert.ok(html.includes("html.gelap{color-scheme:dark") &&
    html.includes("html.gelap .kartu-qr{color:#1c2520}"),
    "CSS tema gelap ada, kartu QR tetap terbaca");
  assert.ok(html.includes("function gantiTema()") &&
    html.includes('"gantiTema()"') &&
    html.includes("Tema Gelap") && html.includes("Tema Terang"),
    "tombol ganti tema di menu Lainnya");
  assert.strictEqual(typeof sandbox.gantiTema, "function",
    "gantiTema bisa dipanggil");
  assert.strictEqual(sandbox.temaGelapAktif(), false,
    "sandbox tanpa documentElement = tema terang, tidak error");

  // ===== Regresi audit menyeluruh (blok tambahan) =====
  // Helper lokal blok ini saja; state/profil dipasang ulang per
  // kelompok agar tidak bergantung urutan tes sebelumnya.
  function tutupModalRg() {
    if (sandbox.modalAktif) sandbox.modalBatal();
  }
  function pasangProfilRg(profile) {
    sandbox.state.profiles = [{ id: "rt-rg",
      url: "https://script.google.com/macros/s/" +
        "AKfycRg12345678901234567890/exec",
      token: "token-rg", label: "RT Regresi",
      wilayah: { namaWilayah: "RT Regresi" }, profile: profile }];
    sandbox.state.activeId = "rt-rg";
    sandbox.state.dataPemilik =
      sandbox.pemilikLayar(sandbox.state.profiles[0]);
    sandbox.state.qrPending = null;
    sandbox.state.pesan = null;
    return sandbox.state.profiles[0];
  }
  function profilRg(lebih) {
    return Object.assign({ id: "u-rg", nama: "Warga Regresi",
      hp: "081200000001", kkId: "kk-saya", jabatan: [],
      hakAkses: [] }, lebih || {});
  }
  sandbox.document.querySelectorAll = () => [];
  tutupModalRg();

  // --- Regresi Tabungan/Kas/metode ---
  pasangProfilRg(profilRg({ hakAkses: ["kelola_tabungan",
    "kelola_kas"] }));
  const metodeRg = [
    { id: "m-tunai", nama: "Tunai", jenis: "tunai", aktif: 1,
      detail: "" },
    { id: "m-transfer", nama: "Transfer", jenis: "transfer",
      aktif: 1, detail: "BCA 123 a.n. Bendahara" }];
  function programTabRg(lebih) {
    return Object.assign({ id: "tab-rg", nama: "Tabungan Regresi",
      aktif: true, model: "bebas", deskripsi: "",
      tanggalMulai: "2027-01-01", tanggalTarikDibuka: "",
      tanggalSelesai: "", setoranMinimum: 0, targetNominal: 0,
      progresSaya: 0, sayaPeserta: true, saldoSaya: 50000,
      tersediaSaya: 50000, totalTitipan: 50000,
      peserta: [{ kkId: "kk-saya", namaKepala: "Warga Regresi",
        noRumah: "1", alamat: "Gang Regresi", saldo: 50000,
        tersedia: 50000 }],
      metodeAktif: metodeRg, metodeIds: ["m-tunai", "m-transfer"],
      pesertaMode: "semua", pesertaKkIds: [] }, lebih || {});
  }
  sandbox.state.tab = "tabungan";
  sandbox.state.tabungan = { bolehKelolaTabungan: true,
    program: [programTabRg()], transaksi: [],
    metodeAktif: metodeRg, kkAktif: [],
    pencocokan: { totalNasabah: 50000, perProgram: [],
      terakhir: null, riwayat: [] },
    ringkasan: { menungguPengurus: 0 } };
  sandbox.state.tabunganProgramTerpilih = "tab-rg";
  sandbox.state.tabunganPanelAktif = null;
  sandbox.state.tabunganFormProgram = null;
  sandbox.state.tabunganFormKotor = false;
  let gulirFormTabRg = 0, fokusFormTabRg = 0;
  elemenById("form-program-tabungan").scrollIntoView = () => {
    gulirFormTabRg++; };
  elemenById("tab-prog-nama").focus = () => { fokusFormTabRg++; };
  sandbox.formProgramTabungan();
  let htmlRg = elemenById("app").innerHTML;
  assert.ok(htmlRg.indexOf('id="form-program-tabungan"') >= 0 &&
    htmlRg.indexOf('id="form-program-tabungan"') <
      htmlRg.indexOf("Periksa Dana Titipan Tabungan"),
    "form program Tabungan tampil di atas Pencocokan Dana");
  assert.strictEqual(gulirFormTabRg, 1,
    "form program Tabungan digulir ke tampilan");
  assert.strictEqual(fokusFormTabRg, 1,
    "fokus masuk ke nama program Tabungan");
  // Metode kosong diblokir sebelum API.
  let apiRg = [];
  sandbox.api = (action, data) => {
    apiRg.push([action, data]); return Promise.resolve({}); };
  sandbox.document.querySelectorAll = () => [];
  sandbox.simpanProgramTabunganUi(buatForm().btn, "");
  assert.strictEqual(apiRg.length, 0,
    "program Tabungan metode kosong tidak terkirim");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Metode belum dipilih/);
  tutupModalRg();
  // Target terkunci tanpa tanggal dibagi diblokir sebelum API.
  sandbox.document.querySelectorAll = sel =>
    sel === ".tab-prog-metode:checked" ? [{ value: "m-tunai" }] : [];
  elemenById("tab-prog-model").value = "target";
  elemenById("tab-prog-mulai").value = "2027-01-01";
  elemenById("tab-prog-buka").value = "";
  apiRg = [];
  sandbox.simpanProgramTabunganUi(buatForm().btn, "");
  assert.strictEqual(apiRg.length, 0,
    "target tanpa tanggal dibagi tidak terkirim");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Tanggal dibagi belum diisi/);
  tutupModalRg();
  elemenById("tab-prog-model").value = "bebas";
  sandbox.document.querySelectorAll = () => [];
  // Tab Setor: peserta aktif boleh; arsip/bukan peserta tidak,
  // tetapi saldo + Tarik pengembalian tetap tampil.
  sandbox.state.tabunganPanelAktif = null;
  assert.match(sandbox.kartuProgramTabunganHtml(
    programTabRg(), false), /data-tab-jenis="setor"/,
    "peserta program aktif melihat tab Setor");
  const arsipTabRg = programTabRg({ aktif: false });
  let kartuRg = sandbox.kartuProgramTabunganHtml(arsipTabRg, false);
  assert.ok(!kartuRg.includes('data-tab-jenis="setor"'),
    "program Tabungan arsip menyembunyikan tab Setor warga");
  assert.ok(kartuRg.includes("Rp50.000") &&
    kartuRg.includes('data-tab-jenis="tarik"') &&
    kartuRg.includes('data-tab-jenis="riwayat"'),
    "program arsip tetap menampilkan saldo, Tarik, Riwayat");
  kartuRg = sandbox.kartuProgramTabunganHtml(arsipTabRg, true);
  assert.ok(!kartuRg.includes('data-tab-jenis="setor"') &&
    kartuRg.includes('data-tab-jenis="tarik"'),
    "pengurus program arsip tidak ditawari Setor, Tarik tetap ada");
  sandbox.state.tabunganPanelAktif =
    { programId: "tab-rg", jenis: "tarik" };
  assert.match(sandbox.kartuProgramTabunganHtml(arsipTabRg, false),
    /Ajukan Tarik/, "tarik pengembalian program arsip bisa dibuka");
  sandbox.state.tabunganPanelAktif = null;
  kartuRg = sandbox.kartuProgramTabunganHtml(programTabRg({
    sayaPeserta: false, saldoSaya: 12345, tersediaSaya: 12345,
    peserta: [] }), false);
  assert.ok(!kartuRg.includes('data-tab-jenis="setor"') &&
    kartuRg.includes("Rp12.345") &&
    kartuRg.includes('data-tab-jenis="tarik"'),
    "bukan peserta: Setor sembunyi, saldo lama + Tarik tampil");
  sandbox.state.tabunganFormProgram = null;

  // Bayar mandiri disembunyikan hanya pada tagihan yang sudah
  // punya pembayaran menunggu verifikasi.
  sandbox.state.tab = "kas";
  sandbox.state.kasPanelAktif = null;
  sandbox.state.kas = { bolehKelolaKas: false,
    program: [{ id: "kas-rg", nama: "Kebersihan", aktif: true,
      nominal: 30000, periode: "bulanan", pesertaMode: "semua",
      petugas: [], petugasIds: [], metodeIds: [],
      metodeAktif: [metodeRg[1]], deskripsi: "",
      jatuhTempoHari: 10, jatuhTempoTanggal: "",
      sayaPetugas: false }],
    tagihanSaya: [
      { id: "tag-menunggu", programId: "kas-rg",
        programNama: "Kebersihan", labelPeriode: "Januari 2027",
        nominal: 30000, terbayar: 0, sisa: 30000,
        status: "belum", jatuhTempo: "2027-01-10" },
      { id: "tag-bebas", programId: "kas-rg",
        programNama: "Kebersihan", labelPeriode: "Februari 2027",
        nominal: 30000, terbayar: 0, sisa: 30000,
        status: "belum", jatuhTempo: "2027-02-10" }],
    pembayaranSaya: [{ tagihanId: "tag-menunggu",
      programNama: "Kebersihan", jumlah: 30000,
      metodeNama: "Transfer", metodeJenis: "transfer",
      status: "menunggu_verifikasi" }],
    laporan: { totalSaldo: 0, program: [] },
    menungguVerifikasi: [], serahTerimaMenunggu: [],
    pembayaranTerbaru: [], uangDiTanganSaya: { total: 0 },
    wargaAktif: [], semuaMetode: metodeRg,
    pesertaMap: {}, tarikanMap: {} };
  sandbox.tampilKas(sandbox.state.kas, false);
  htmlRg = elemenById("app").innerHTML;
  assert.ok(!htmlRg.includes("mandiri-metode-tag-menunggu") &&
    !htmlRg.includes("bayarMandiri(this,'tag-menunggu')"),
    "form bayar mandiri sembunyi saat pembayaran menunggu");
  assert.match(htmlRg, /sudah dikirim, belum lunas/);
  assert.ok(htmlRg.includes("mandiri-metode-tag-bebas"),
    "tagihan lain tanpa pembayaran menunggu tetap bisa bayar");

  // Nominal program iuran: Rp0 wajib konfirmasi, invalid diblokir.
  apiRg = [];
  sandbox.api = (action, data) => {
    apiRg.push([action, data]);
    return Promise.resolve(action === "kasBootstrap"
      ? sandbox.state.kas : { message: "Program disimpan." }); };
  sandbox.document.querySelectorAll = () => [];
  elemenById("prog-nama").value = "Program Regresi";
  elemenById("prog-deskripsi").value = "";
  elemenById("prog-periode").value = "bulanan";
  elemenById("prog-peserta-mode").value = "semua";
  elemenById("prog-jatuh-hari").value = "10";
  elemenById("prog-jatuh-tanggal").value = "";
  elemenById("prog-aktif").checked = true;
  elemenById("prog-nominal").value = "0";
  sandbox.state.tab = "lainnya";
  sandbox.simpanProgram(buatForm().btn, "");
  assert.strictEqual(apiRg.length, 0,
    "nominal Rp0 belum terkirim sebelum konfirmasi");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Nominal jenis iuran Rp0\?/);
  sandbox.modalBatal(); await tick();
  assert.strictEqual(apiRg.length, 0, "konfirmasi Rp0 batal = 0 API");
  for (const nominalBurukRg of ["-1", "bukan-angka"]) {
    elemenById("prog-nominal").value = nominalBurukRg;
    sandbox.simpanProgram(buatForm().btn, "");
    assert.strictEqual(apiRg.length, 0,
      "nominal invalid diblokir: " + nominalBurukRg);
    assert.match(sandbox.modalAktif.overlay.innerHTML,
      /Nominal tidak valid/);
    tutupModalRg();
  }
  elemenById("prog-nominal").value = "0";
  sandbox.simpanProgram(buatForm().btn, "");
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const simpanProgRg = apiRg.filter(c =>
    c[0] === "saveProgramIuran");
  assert.strictEqual(simpanProgRg.length, 1,
    "nominal Rp0 terkirim sesudah konfirmasi Ya");
  assert.strictEqual(simpanProgRg[0][1].nominal, 0);
  assert.ok(simpanProgRg[0][1].clientRef,
    "simpan program Rp0 membawa clientRef");
  tutupModalRg();

  // Transfer aktif tanpa detail tujuan ditolak di UI.
  apiRg = [];
  sandbox.api = (action, data) => {
    apiRg.push([action, data]); return Promise.resolve({}); };
  sandbox.state.lainnya = { metode: [metodeRg[1]] };
  elemenById("metode-aktif-transfer").checked = true;
  elemenById("metode-detail-transfer").value = "   ";
  sandbox.simpanMetode(buatForm().btn, "m-transfer",
    "Transfer", "transfer");
  assert.strictEqual(apiRg.length, 0,
    "Transfer aktif tanpa detail tidak terkirim");
  assert.match(elemenById("pesan-proses").textContent,
    /Transfer aktif wajib mengisi detail tujuan/);
  console.log("OK - regresi Tabungan/Kas: form di atas Pencocokan " +
    "+ gulir/fokus, metode kosong diblokir, Setor arsip/bukan " +
    "peserta sembunyi tetapi saldo/Tarik tampil, bayar mandiri " +
    "menunggu sembunyi, nominal iuran Rp0 konfirmasi/invalid " +
    "diblokir, Transfer aktif tanpa detail ditolak");
  // --- Regresi cache PDF/pemilik layar/PIN/hak akses ---
  pasangProfilRg(profilRg());
  sandbox.state.tab = "kas";
  sandbox.state.laporanForm = { jenis: "kas", programId: "semua" };
  sandbox.state.laporanCache = {};
  sandbox.state.laporanTerakhir = null;
  elemenById("lap-periode").value = "semua";
  elemenById("lap-bulan").value = "";
  elemenById("lap-mulai").value = "";
  elemenById("lap-selesai").value = "";
  elemenById("lap-program").value = "semua";
  const dataPdfRg = () => ({ wilayah:
      { namaWilayah: "RT Regresi" }, tanggalCetak: "2027-01-01",
    program: [], total: { saldoAwal: 0, pemasukanIuran: 0,
      pemasukanLain: 0, pengeluaran: 0, transferMasuk: 0,
      transferKeluar: 0, koreksi: 0, saldoAkhir: 0 },
    penandaTangan: {} });
  apiRg = [];
  sandbox.api = (action, data) => {
    apiRg.push([action, data]); return Promise.resolve(dataPdfRg()); };
  sandbox.pratinjauLaporan(buatForm().btn);
  await tick(); await tick();
  assert.strictEqual(apiRg.length, 1, "PDF pertama diambil dari server");
  const kunciPdfRg = Object.keys(sandbox.state.laporanCache)[0];
  assert.ok(kunciPdfRg.indexOf("rt-rg|u-rg|kas|semua|") === 0,
    "kunci cache PDF memuat RT + pemilik akun: " + kunciPdfRg);
  sandbox.pratinjauLaporan(buatForm().btn);
  await tick();
  assert.strictEqual(apiRg.length, 1,
    "cache PDF segar dipakai ulang tanpa API");
  sandbox.state.laporanCache[kunciPdfRg]._pada =
    Date.now() - 5 * 60 * 1000 - 1;
  sandbox.pratinjauLaporan(buatForm().btn);
  await tick(); await tick();
  assert.strictEqual(apiRg.length, 2,
    "cache PDF lewat TTL 5 menit diambil ulang");
  // Cache profil akun lama tidak boleh dibaca akun lain.
  sandbox.simpanCacheProfil(sandbox.state.profiles[0], "kas",
    { penanda: "milik-u-rg" });
  assert.strictEqual(sandbox.ambilCacheProfil(
    sandbox.state.profiles[0], "kas").penanda, "milik-u-rg");
  sandbox.state.profiles[0].profile =
    profilRg({ id: "u-lain", nama: "Akun Lain" });
  assert.strictEqual(sandbox.ambilCacheProfil(
    sandbox.state.profiles[0], "kas"), null,
    "cache profil pemilik lama ditolak untuk akun lain");
  // Ganti akun: seluruh state layar/draf/proses lama dibersihkan.
  Object.assign(sandbox.state, {
    beranda: { lama: 1 }, kas: { lama: 1 }, lainnya: { lama: 1 },
    tabungan: { lama: 1 }, kegiatan: { lama: 1 },
    laporan: { lama: 1 }, jimpitanDraft: { lama: 1 },
    laporanDrafKomentar: { x: "lama" }, statusDrafTeks: "lama",
    laporanDraf: { lokasi: "lama" }, polingDraf: { pertanyaan: "lama" },
    statusLaporanDraf: { x: {} }, clientRefs: { x: {} },
    proses: { x: true }, umpanTombstone: { x: 1 },
    sukaBerjalan: { x: true }, laporanTerakhir: { lama: 1 } });
  sandbox.pastikanPemilikLayar();
  assert.strictEqual(sandbox.state.dataPemilik, "rt-rg|u-lain");
  for (const kunciStateRg of ["beranda", "kas", "lainnya",
      "tabungan", "kegiatan", "laporan", "jimpitanDraft",
      "laporanDraf", "polingDraf", "laporanTerakhir"]) {
    assert.strictEqual(sandbox.state[kunciStateRg], null,
      "state antar akun dibersihkan: " + kunciStateRg);
  }
  for (const petaKosongRg of ["laporanCache",
      "laporanDrafKomentar", "clientRefs", "proses",
      "umpanTombstone"]) {
    assert.strictEqual(
      Object.keys(sandbox.state[petaKosongRg]).length, 0,
      "peta state antar akun dibersihkan: " + petaKosongRg);
  }
  assert.strictEqual(sandbox.state.statusDrafTeks, "");
  sandbox.state.laporanForm = { jenis: "kas", programId: "semua" };
  sandbox.pratinjauLaporan(buatForm().btn);
  await tick(); await tick();
  assert.strictEqual(apiRg.length, 3,
    "akun baru tidak memakai cache PDF akun lama");
  assert.ok(Object.keys(sandbox.state.laporanCache)[0]
    .indexOf("rt-rg|u-lain|kas|semua|") === 0,
    "kunci cache PDF akun baru memakai pemilik baru");

  // mustSetPin selalu diarahkan ke Ganti PIN, menu disembunyikan.
  pasangProfilRg(profilRg({ mustSetPin: true }));
  sandbox.state.tab = "kas";
  sandbox.renderApp();
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /<h2>Ganti PIN<\/h2>/);
  assert.match(htmlRg, /PIN sementara/);
  assert.strictEqual(elemenById("nav").style.display, "none",
    "mustSetPin menyembunyikan navigasi utama");
  assert.ok(!htmlRg.includes("Tagihan Iuran Saya"),
    "mustSetPin tidak membuka layar Kas");

  // Refresh hak/jabatan lewat api me tanpa login ulang.
  pasangProfilRg(profilRg({ nama: "Nama Lama" }));
  sandbox.state.tab = "lainnya";
  sandbox.state.subLainnya = null;
  sandbox.state.beranda = null;
  sandbox.state.profilSegarBerjalan = null;
  sandbox.state.profilSegarTerakhir = 0;
  sandbox.tandaiLayarDimuat("kas");
  apiRg = [];
  sandbox.api = (action, data) => {
    apiRg.push([action, data]);
    return Promise.resolve({ profile: profilRg({
        nama: "Nama Baru", hakAkses: ["kelola_warga"],
        jabatan: [{ id: "jab-rg", nama: "Bendahara" }] }),
      wilayah: { namaWilayah: "RT Regresi Baru" } }); };
  await sandbox.segarkanProfilSaya(true);
  assert.deepStrictEqual(apiRg.map(c => c[0]), ["me"],
    "refresh hak memakai api me");
  assert.strictEqual(sandbox.state.profiles[0].profile.nama,
    "Nama Baru");
  assert.ok(sandbox.punyaHak("kelola_warga"),
    "hak baru dari me langsung berlaku");
  assert.strictEqual(sandbox.layarSudahDimuat("kas"), false,
    "perubahan hak menandai layar perlu segar");
  assert.match(elemenById("app").innerHTML, />Warga &amp; KK</,
    "menu Warga muncul sesudah hak kelola_warga diterima");
  console.log("OK - regresi cache PDF kunci pemilik + TTL, " +
    "pembersihan state antar akun, mustSetPin ke Ganti PIN, " +
    "refresh hak/jabatan via me");
  // --- Regresi Jimpitan/Ronda/Kegiatan ---
  pasangProfilRg(profilRg({ hakAkses: ["kelola_ronda"] }));
  const kegiatanRg = { bolehKelolaRonda: true,
    bolehKelolaKegiatan: false,
    kkAktif: [
      { id: "kk-luar", namaKepala: "Luar Jimpitan", noRumah: "99",
        punyaAkun: true, akunId: "u-luar" },
      { id: "kk1", namaKepala: "Rumah Satu", noRumah: "1",
        punyaAkun: true, akunId: "u-satu" },
      { id: "kk2", namaKepala: "Rumah Dua", noRumah: "2",
        punyaAkun: true, akunId: "u-dua" },
      { id: "kk3", namaKepala: "Rumah Tiga", noRumah: "3",
        punyaAkun: false }],
    akunAktif: [{ id: "u-dua", nama: "Rumah Dua", kkId: "kk2",
      status: "aktif" }],
    ronda: { hariIni: 5, tanggalHariIni: "2027-01-01",
      namaHariIni: "Jumat",
      malamIni: { hari: 5, tanggal: "2027-01-01",
        namaHari: "Jumat", anggota: [
          { kkId: "kk2", nama: "Petugas Efektif" },
          { kkId: "kk3", namaKepala: "Pengganti Efektif" }] },
      regu: [{ hari: 5, kkIds: ["kk1"], nama: ["Regu Lama"] }],
      kehadiran: [],
      pengecualian: [
        { id: "peng-menunggu", jenis: "izin", status: "menunggu",
          tanggal: "2027-01-01", kkId: "kk1", kkNama: "Rumah Satu",
          alasan: "Dinas luar kota" },
        { id: "peng-setujui", jenis: "tukar", status: "disetujui",
          tanggal: "2027-01-01", kkId: "kk1", kkNama: "Rumah Satu",
          penggantiKkId: "kk3", penggantiNama: "Rumah Tiga",
          alasan: "Ada acara keluarga",
          alasanKeputusan: "Pengganti sudah sepakat" }] },
    jimpitan: { pengaturan: { aktif: true, nominalAnjuran: 1000,
        programKasId: "kas-rg", programKasNama: "Kebersihan" },
      bolehAtur: true, bolehLapor: true,
      bolehKonfirmasi: false, bolehPdf: false,
      rumah: [
        { kkId: "kk2", nama: "Rumah Rute Dua", noRumah: "2",
          alamat: "Gang B", urutanRute: 1 },
        { kkId: "kk1", nama: "Rumah Rute Satu", noRumah: "1",
          alamat: "Gang A", urutanRute: 2 }],
      ketuaRegu: [{ hari: 5, ketuaWargaId: "u-dua",
        ketuaKkId: "kk2", ketuaNama: "Rumah Dua" }],
      programKas: [{ id: "kas-rg", nama: "Kebersihan" }],
      sesi: [
        { id: "sesi-draft", tanggal: "2026-12-25", hari: 5,
          namaHari: "Jumat", status: "draft", total: 2000,
          jumlahAda: 1, jumlahKosong: 1, ketuaNama: "Rumah Dua",
          ketuaWargaId: "u-dua", programKasNama: "Kebersihan",
          catatan: [{ kkId: "kk2", status: "ada", nominal: 2000,
            keterangan: "" }],
          kosong: [{ kkId: "kk1", nama: "Rumah Rute Satu",
            noRumah: "1", keterangan: "Tidak ada kotak" }] },
        { id: "sesi-lapor", tanggal: "2026-12-26", hari: 6,
          namaHari: "Sabtu", status: "dilaporkan", total: 3000,
          jumlahAda: 1, jumlahKosong: 1, ketuaNama: "Rumah Dua",
          ketuaWargaId: "u-dua", programKasNama: "Kebersihan",
          catatan: [{ kkId: "kk2", status: "ada", nominal: 3000,
            keterangan: "" },
            { kkId: "kk1", status: "kosong", nominal: 0,
              keterangan: "Kotak kosong" }],
          kosong: [{ kkId: "kk1", nama: "Rumah Rute Satu",
            noRumah: "1", keterangan: "Kotak kosong" }] }] },
    kegiatan: [] };
  sandbox.state.tab = "ronda";
  sandbox.state.kegiatanTab = "ronda";
  sandbox.state.kegiatan = kegiatanRg;
  sandbox.state.jimpitanDraft = null;
  sandbox.state.jimpitanEditTanggal = null;
  sandbox.state.jimpitanEditSesiId = null;
  sandbox.state.jimpitanFormKotor = false;
  sandbox.state.rondaEditHari = null;
  htmlRg = sandbox.jimpitanHtml(kegiatanRg);
  assert.ok(htmlRg.indexOf("Rumah Rute Dua") <
      htmlRg.indexOf("Rumah Rute Satu"),
    "jimpitan memakai urutan jimpitan.rumah");
  assert.ok(!htmlRg.includes("Luar Jimpitan"),
    "jimpitan tidak memakai kkAktif di luar jimpitan.rumah");
  assert.ok(!htmlRg.includes("Konfirmasi Terima (Bendahara)") &&
    !htmlRg.includes("Pratinjau PDF Jimpitan"),
    "konfirmasi/PDF jimpitan sembunyi tanpa flag eksplisit");
  kegiatanRg.jimpitan.bolehKonfirmasi = true;
  kegiatanRg.jimpitan.bolehPdf = true;
  htmlRg = sandbox.jimpitanHtml(kegiatanRg);
  assert.ok(htmlRg.includes("Konfirmasi Terima (Bendahara)") &&
    htmlRg.includes("Pratinjau PDF Jimpitan"),
    "konfirmasi/PDF jimpitan tampil dengan flag eksplisit true");
  kegiatanRg.jimpitan.bolehKonfirmasi = false;
  kegiatanRg.jimpitan.bolehPdf = false;
  apiRg = [];
  sandbox.api = (action, data) => {
    apiRg.push([action, data]); return Promise.resolve({}); };
  sandbox.konfirmasiJimpitanUi(buatForm().btn, "sesi-lapor");
  assert.strictEqual(apiRg.length, 0,
    "handler konfirmasi jimpitan menolak tanpa flag eksplisit");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Hanya bendahara/);
  tutupModalRg();
  elemenById("jimpitan-pdf-bulan").value = "2026-12";
  sandbox.pratinjauJimpitanPdf(buatForm().btn);
  assert.strictEqual(apiRg.length, 0,
    "handler PDF jimpitan menolak tanpa flag eksplisit");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /hanya untuk bendahara\/pengurus ronda/);
  tutupModalRg();
  // Validasi lapor: belum lengkap, Ada Rp0, rumah kosong.
  sandbox.state.jimpitanDraft = { tanggal: "2027-01-01",
    catatan: { kk2: { status: "ada", nominal: 1000,
      keterangan: "" } } };
  sandbox.simpanSesiJimpitanUi(buatForm().btn, true);
  assert.strictEqual(apiRg.length, 0, "lapor belum lengkap diblokir");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Belum semua rumah dicatat/);
  tutupModalRg();
  sandbox.state.jimpitanDraft.catatan.kk1 =
    { status: "ada", nominal: 0, keterangan: "" };
  sandbox.simpanSesiJimpitanUi(buatForm().btn, true);
  assert.strictEqual(apiRg.length, 0, "lapor Ada nominal Rp0 diblokir");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Nominal ada yang masih 0/);
  tutupModalRg();
  sandbox.state.kegiatan = Object.assign({}, kegiatanRg, {
    jimpitan: Object.assign({}, kegiatanRg.jimpitan,
      { rumah: [] }) });
  sandbox.state.jimpitanDraft.catatan.kk1 =
    { status: "kosong", nominal: 0, keterangan: "" };
  sandbox.simpanSesiJimpitanUi(buatForm().btn, true);
  assert.strictEqual(apiRg.length, 0,
    "lapor daftar rumah kosong diblokir");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Daftar rumah kosong/);
  tutupModalRg();
  sandbox.state.kegiatan = kegiatanRg;
  // Draft lama dilanjutkan dari catatan server.
  sandbox.state.jimpitanDraft = null;
  sandbox.state.jimpitanFormKotor = false;
  sandbox.bukaEditSesiJimpitan("2026-12-25", "sesi-draft");
  assert.strictEqual(sandbox.state.jimpitanEditTanggal,
    "2026-12-25");
  assert.deepStrictEqual(JSON.parse(JSON.stringify(
    sandbox.state.jimpitanDraft.catatan.kk2)),
    { status: "ada", nominal: 2000, keterangan: "" });
  assert.deepStrictEqual(JSON.parse(JSON.stringify(
    sandbox.state.jimpitanDraft.catatan.kk1)),
    { status: "kosong", nominal: 0,
      keterangan: "Tidak ada kotak" });
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /Lanjutkan Draft Jimpitan/);
  assert.match(htmlRg, /Simpan Draft/);
  // Koreksi laporan: tidak bisa kembali draft, lapor ulang terkirim.
  sandbox.state.jimpitanFormKotor = false;
  sandbox.bukaEditSesiJimpitan("2026-12-26", "sesi-lapor");
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /Koreksi Jimpitan/);
  assert.match(htmlRg, /Simpan Koreksi &amp; Lapor Ulang/);
  assert.ok(!htmlRg.includes("simpanSesiJimpitanUi(this,false)"),
    "koreksi laporan tidak menawarkan Simpan Draft");
  apiRg = [];
  sandbox.api = (action, data) => {
    apiRg.push([action, data]);
    return Promise.resolve(action === "kegiatanBootstrap"
      ? kegiatanRg : { message: "Koreksi tersimpan." }); };
  sandbox.simpanSesiJimpitanUi(buatForm().btn, false);
  assert.strictEqual(apiRg.length, 0,
    "sesi dilaporkan tidak bisa disimpan sebagai draft");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Sudah dilaporkan/);
  tutupModalRg();
  sandbox.simpanSesiJimpitanUi(buatForm().btn, true);
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Simpan koreksi jimpitan/);
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const koreksiRg = apiRg.filter(c => c[0] === "saveJimpitanSesi");
  assert.strictEqual(koreksiRg.length, 1);
  assert.strictEqual(koreksiRg[0][1].tanggal, "2026-12-26");
  assert.strictEqual(koreksiRg[0][1].lapor, true);
  assert.strictEqual(koreksiRg[0][1].catatan.length, 2);
  assert.ok(koreksiRg[0][1].clientRef);
  assert.strictEqual(sandbox.state.jimpitanEditTanggal, null,
    "sesudah koreksi terkirim form sesi lama ditutup");

  // Petugas malam ini dari malamIni.anggota + dropdown tukar terisi
  // + alasan izin/keputusan tampil.
  assert.deepStrictEqual(JSON.parse(JSON.stringify(
    sandbox.petugasMalamIni(kegiatanRg))), [
    { kkId: "kk2", nama: "Petugas Efektif" },
    { kkId: "kk3", nama: "Pengganti Efektif" }],
    "petugas malam ini memakai malamIni.anggota efektif");
  htmlRg = sandbox.rondaHtml(kegiatanRg);
  assert.ok(htmlRg.includes("Petugas Efektif") &&
    htmlRg.includes("Pengganti Efektif") &&
    !htmlRg.includes(">Regu Lama<"),
    "kartu Ronda Malam Ini tidak memakai regu lama");
  for (const idDropdownRg of ["ronda-peng-kk",
      "ronda-peng-pengganti", "ronda-izin-pengganti"]) {
    // Form pengurus memuat dua dropdown pertama; dropdown warga
    // diperiksa lewat helper pilihan yang sama di bawah.
    if (idDropdownRg !== "ronda-izin-pengganti") {
      assert.ok(htmlRg.includes('id="' + idDropdownRg + '"'),
        "dropdown tukar ronda ada: " + idDropdownRg);
    }
  }
  assert.ok(htmlRg.includes('value="kk1"') &&
    htmlRg.includes("Rumah Satu") &&
    htmlRg.includes('value="kk3"') &&
    htmlRg.includes("Rumah Tiga"),
    "dropdown pengganti tukar ronda terisi warga KK aktif");
  assert.match(sandbox.pilihanWargaKegiatanHtml("",
    "— pilih pengganti —"), /Rumah Tiga/);
  assert.ok(htmlRg.includes("alasan: Dinas luar kota") &&
    htmlRg.includes("Ada acara keluarga") &&
    htmlRg.includes("keputusan: Pengganti sudah sepakat"),
    "alasan izin/tukar dan alasan keputusan tampil");
  assert.match(htmlRg, /Batalkan Pengecualian/);
  apiRg = [];
  sandbox.api = (action, data) => {
    apiRg.push([action, data]);
    return Promise.resolve(action === "kegiatanBootstrap"
      ? kegiatanRg : { message: "Pengecualian dibatalkan." }); };
  sandbox.state.kegiatan = kegiatanRg;
  sandbox.batalPengecualianRondaUi(buatForm().btn, "peng-setujui");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Batalkan pengecualian ronda\?/);
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const batalPengRg = apiRg.filter(c =>
    c[0] === "batalPengecualianRonda");
  assert.strictEqual(batalPengRg.length, 1);
  assert.strictEqual(batalPengRg[0][1].id, "peng-setujui");
  assert.ok(batalPengRg[0][1].clientRef);

  // Kegiatan bukan peserta + total rekap + foto sendiri/alasan.
  const acaraRg = { id: "keg-rg", judul: "Kerja Bakti Regresi",
    tanggal: "2027-01-03", jam: "07:00", lokasi: "Pos ronda",
    keterangan: "Bawa alat", aktif: true, pesertaMode: "pilihan",
    sayaPeserta: false, peserta: [], kehadiran: [],
    rekap: { peserta: 17, hadir: 3, berhalangan: 2,
      diwakilkan: 1, tidakHadir: 0 },
    foto: [
      { id: "foto-saya", status: "menunggu", jenisFoto: "umum",
        keterangan: "Foto saya menunggu", kkId: "kk-lain",
        diunggahOlehNama: "Orang Lain", sayaPengunggah: true,
        createdAt: "2027-01-01" },
      { id: "foto-ditolak", status: "ditolak", jenisFoto: "umum",
        keterangan: "Foto buram", kkId: "kk1",
        diunggahOlehNama: "Rumah Satu", sayaPengunggah: false,
        alasanPenolakan: "Terlalu buram, foto ulang",
        createdAt: "2027-01-01" },
      { id: "foto-lain", status: "menunggu", jenisFoto: "umum",
        keterangan: "Foto orang lain", kkId: "kk-saya",
        diunggahOlehNama: "Warga Regresi", sayaPengunggah: false,
        createdAt: "2027-01-01" }] };
  kegiatanRg.kegiatan = [acaraRg];
  sandbox.state.kegiatan = kegiatanRg;
  let detailRg = sandbox.detailKegiatanHtml(kegiatanRg, acaraRg);
  assert.ok(detailRg.includes("total 17 warga") &&
    detailRg.includes("Peserta (17)"),
    "total peserta kegiatan memakai rekap.peserta");
  assert.match(detailRg, /bukan peserta kegiatan ini/);
  assert.ok(!detailRg.includes("responKegiatanUi") &&
    !detailRg.includes("keg-rsvp-alasan-keg-rg"),
    "bukan peserta tidak ditawari RSVP");
  assert.ok(!detailRg.includes("keg-foto-file-keg-rg") &&
    !detailRg.includes("uploadFotoKegiatanUi"),
    "bukan peserta/pengurus tidak ditawari upload foto");
  assert.match(detailRg,
    /Unggah foto hanya untuk peserta kegiatan atau pengurus/);
  assert.strictEqual((detailRg.match(/hapusFotoKegiatanUi/g) || [])
    .length, 1, "hanya foto sayaPengunggah yang bisa dihapus sendiri");
  assert.match(detailRg, /Hapus Foto Saya/);
  assert.ok(detailRg.includes("foto-saya") &&
    !detailRg.includes("hapusFotoKegiatanUi(this,'keg-rg','foto-lain')"),
    "sayaPengunggah eksplisit mengalahkan fallback KK+nama");
  assert.match(detailRg, /Alasan penolakan: Terlalu buram/);
  detailRg = sandbox.detailKegiatanHtml(kegiatanRg,
    Object.assign({}, acaraRg, { sayaPeserta: true }));
  assert.ok(detailRg.includes("responKegiatanUi") &&
    detailRg.includes("uploadFotoKegiatanUi"),
    "peserta kegiatan tetap melihat RSVP + upload foto");
  // Detail/form kegiatan digulir sesudah re-render.
  sandbox.state.tab = "kegiatan";
  sandbox.state.kegiatanTab = "kegiatan";
  sandbox.state.kegiatanForm = null;
  sandbox.state.kegiatanTerpilihId = null;
  let gulirDetailRg = 0, gulirFormKegRg = 0;
  elemenById("kegiatan-detail-keg-rg").scrollIntoView = () => {
    gulirDetailRg++; };
  elemenById("kegiatan-form").scrollIntoView = () => {
    gulirFormKegRg++; };
  sandbox.pilihKegiatan("keg-rg");
  assert.strictEqual(gulirDetailRg, 1,
    "detail kegiatan digulir ke tampilan");
  assert.match(elemenById("app").innerHTML,
    /id="kegiatan-detail-keg-rg"/);
  kegiatanRg.bolehKelolaKegiatan = true;
  sandbox.formKegiatan("keg-rg");
  assert.strictEqual(gulirFormKegRg, 1,
    "form kegiatan digulir ke tampilan");
  assert.match(elemenById("app").innerHTML, /id="kegiatan-form"/);
  kegiatanRg.bolehKelolaKegiatan = false;
  sandbox.state.kegiatanForm = null;
  sandbox.state.kegiatanTerpilihId = null;
  console.log("OK - regresi Jimpitan/Ronda/Kegiatan: rumah rute, " +
    "validasi lapor, draft/koreksi, flag konfirmasi/PDF, alasan " +
    "izin/foto, hapus foto sayaPengunggah, batal pengecualian, " +
    "dropdown tukar + petugas malamIni.anggota, bukan peserta " +
    "tanpa RSVP/upload, rekap.peserta, gulir detail/form");
  // --- Regresi draf/snapshot/badge/suka/polling ---
  pasangProfilRg(profilRg());
  const laporanDrafRg = { id: "lap-rg", status: "baru",
    lokasi: "Gang Regresi", keterangan: "Lampu mati",
    createdAt: "2027-01-01T01:00:00.000Z", komentar: [],
    jumlahSuka: 0, sayaSuka: false, punyaSaya: true };
  sandbox.state.beranda = { _snapshotPada: 1000,
    dashboard: { badges: {} },
    umpan: { statusWarga: [], entriLaporan: [], poling: [],
      kegiatan: [] } };
  sandbox.state.laporan = { _snapshotPada: 1000,
    laporan: [laporanDrafRg], riwayatStatus: [],
    statusWarga: [], poling: [], badges: {},
    bolehKelola: true };
  sandbox.state.layarDimuat = {};
  for (const layarRg of ["beranda", "kas", "tabungan",
      "kegiatan", "laporan", "lainnya"]) {
    sandbox.tandaiLayarDimuat(layarRg);
  }
  elemenById("status-teks").value = "Draf status regresi";
  elemenById("lap-lokasi").value = "Gang Draf Regresi";
  elemenById("lap-keterangan").value = "Keterangan draf regresi";
  elemenById("lap-mendesak").checked = true;
  elemenById("lap-kegiatan").value = "keg-rg";
  elemenById("pol-pertanyaan").value = "Pertanyaan draf regresi?";
  elemenById("pol-pilihan-1").value = "Setuju";
  elemenById("pol-pilihan-2").value = "Tidak setuju";
  for (const nRg of [3, 4, 5, 6]) {
    elemenById("pol-pilihan-" + nRg).value = "";
  }
  elemenById("pol-tutup").value = "2027-12-31";
  sandbox.document.querySelectorAll = sel => {
    if (sel === "[data-draf-status-laporan]") {
      return [{ getAttribute: () => "lap-rg",
        querySelector: q => q === "select"
          ? { value: "diproses" }
          : { value: "Catatan status draf" } }];
    }
    if (sel.indexOf("lap-komentar-") >= 0) {
      return [{ id: "lap-komentar-lap-rg",
          value: "Draf komentar regresi" },
        { id: "lap-balas-komen-rg",
          value: "Draf balasan regresi" }];
    }
    return [];
  };
  sandbox.state.statusFormKotor = true;
  sandbox.state.laporanFormKotor = true;
  sandbox.simpanSemuaDrafDariLayar();
  assert.strictEqual(sandbox.state.statusDrafTeks,
    "Draf status regresi");
  assert.deepStrictEqual(JSON.parse(JSON.stringify(
    sandbox.state.laporanDraf)), {
    lokasi: "Gang Draf Regresi",
    keterangan: "Keterangan draf regresi", mendesak: true,
    kegiatanId: "keg-rg" });
  assert.strictEqual(sandbox.state.polingDraf.pertanyaan,
    "Pertanyaan draf regresi?");
  assert.deepStrictEqual(JSON.parse(JSON.stringify(
    sandbox.state.statusLaporanDraf["lap-rg"])),
    { status: "diproses", catatan: "Catatan status draf" });
  assert.strictEqual(
    sandbox.state.laporanDrafKomentar["lap-komentar-lap-rg"],
    "Draf komentar regresi");
  // Semua draf pulih pada re-render form masing-masing.
  assert.match(sandbox.formStatusHtml(), /Draf status regresi/);
  htmlRg = sandbox.formLaporanLingkunganHtml({ kegiatan: [
    { id: "keg-rg", judul: "Kerja Bakti Regresi",
      tanggal: "2027-01-03" }] });
  assert.ok(htmlRg.includes("Gang Draf Regresi") &&
    htmlRg.includes("Keterangan draf regresi") &&
    htmlRg.includes('id="lap-mendesak" checked') &&
    htmlRg.includes('value="keg-rg" selected'),
    "draf laporan pulih sesudah re-render");
  htmlRg = sandbox.formPolingHtml();
  assert.ok(htmlRg.includes("Pertanyaan draf regresi?") &&
    htmlRg.includes('value="Setuju"') &&
    htmlRg.includes('value="2027-12-31"'),
    "draf polling pulih sesudah re-render");
  assert.match(sandbox.kotakKomentarHtml("lap-rg", null, "laporan"),
    /Draf komentar regresi/);
  assert.match(sandbox.kotakKomentarHtml("lap-rg",
    { id: "komen-rg", nama: "Warga" }, "laporan"),
    /Draf balasan regresi/);
  sandbox.state.laporanStatusTerbukaId = "lap-rg";
  sandbox.state.laporanKomentarTerbuka = { "lap-rg": true };
  htmlRg = sandbox.itemLaporanHtml(
    { bolehKelola: true }, laporanDrafRg, false);
  assert.ok(htmlRg.includes('value="diproses" selected') &&
    htmlRg.includes('value="Catatan status draf"'),
    "draf status laporan pulih sesudah re-render");
  assert.match(htmlRg, /Draf komentar regresi/);
  // Mengetik komentar tidak mengunci render/tab.
  sandbox.state.laporanFormKotor = false;
  sandbox.segarkanTombolKomentar({
    id: "lap-komentar-lap-rg", value: "Draf komentar regresi",
    parentNode: null });
  assert.strictEqual(sandbox.state.laporanFormKotor, false,
    "draf komentar tidak menyalakan kunci form laporan");
  sandbox.state.tab = "laporan";
  sandbox.state.laporanFormTerbuka = true;
  sandbox.state.laporanPolingFormTerbuka = false;
  sandbox.state.laporanFormKotor = true;
  sandbox.state.statusFormKotor = true;
  sandbox.bukaTab("lainnya");
  assert.strictEqual(sandbox.state.tab, "lainnya",
    "draf kotor tidak mengunci pindah tab");
  assert.strictEqual(sandbox.state.laporanDraf.lokasi,
    "Gang Draf Regresi");
  sandbox.bukaTab("laporan");
  assert.match(elemenById("app").innerHTML, /Gang Draf Regresi/,
    "draf laporan tetap tampil kembali ke tab Laporan");
  sandbox.state.laporanFormTerbuka = false;
  sandbox.state.laporanPolingFormTerbuka = true;
  sandbox.state.tab = "polling";
  sandbox.tampilPollingWarga(sandbox.state.laporan, false);
  assert.match(elemenById("app").innerHTML,
    /Pertanyaan draf regresi\?/,
    "draf polling tetap tampil sesudah re-render Polling");
  sandbox.state.laporanPolingFormTerbuka = false;
  sandbox.state.laporanFormKotor = false;
  sandbox.state.statusFormKotor = false;
  sandbox.state.laporanStatusTerbukaId = null;
  sandbox.state.laporanKomentarTerbuka = {};
  sandbox.document.querySelectorAll = () => [];

  // Snapshot terbaru utuh: item hilang di jendela terbaru tidak
  // hidup lagi dari salinan lama; ekor lebih tua tetap boleh ikut.
  sandbox.state.umpanTombstone = {};
  sandbox.state.beranda = { _snapshotPada: 2000,
    dashboard: { badges: {} },
    umpan: {
      statusWarga: [{ id: "status-baru",
        createdAt: "2027-01-02T00:00:00.000Z", komentar: [] }],
      entriLaporan: [{ id: "lap-baru", entriKey: "lap-baru|awal",
        entriCreatedAt: "2027-01-02T00:00:00.000Z",
        createdAt: "2027-01-02T00:00:00.000Z", komentar: [] }],
      poling: [{ id: "pol-baru",
        createdAt: "2027-01-02T00:00:00.000Z" }],
      kegiatan: [] } };
  sandbox.state.laporan = { _snapshotPada: 1000,
    laporan: [
      { id: "lap-hilang", status: "baru",
        createdAt: "2027-01-02T12:00:00.000Z", komentar: [] },
      { id: "lap-ekor", status: "baru",
        createdAt: "2026-12-01T00:00:00.000Z", komentar: [] }],
    riwayatStatus: [],
    statusWarga: [
      { id: "status-hilang",
        createdAt: "2027-01-02T12:00:00.000Z", komentar: [] },
      { id: "status-ekor",
        createdAt: "2026-12-01T00:00:00.000Z", komentar: [] }],
    poling: [
      { id: "pol-hilang",
        createdAt: "2027-01-02T12:00:00.000Z" },
      { id: "pol-ekor",
        createdAt: "2026-12-01T00:00:00.000Z" }],
    badges: {} };
  assert.deepStrictEqual(sandbox.daftarStatusUmpan()
    .map(x => x.id), ["status-baru", "status-ekor"],
    "snapshot status terbaru tidak menghidupkan status terhapus");
  assert.deepStrictEqual(sandbox.daftarPolingUmpan()
    .map(x => x.id), ["pol-baru", "pol-ekor"],
    "snapshot polling terbaru tidak menghidupkan polling terhapus");
  assert.deepStrictEqual(sandbox.daftarEntriLaporanUmpan()
    .map(x => x.id), ["lap-baru", "lap-ekor"],
    "snapshot laporan terbaru tidak menghidupkan laporan terhapus");
  // Snapshot terbaru kosong berarti memang kosong.
  sandbox.state.laporan._snapshotPada = 3000;
  sandbox.state.laporan.laporan = [];
  sandbox.state.laporan.statusWarga = [];
  sandbox.state.laporan.poling = [];
  assert.strictEqual(sandbox.daftarStatusUmpan().length, 0);
  assert.strictEqual(sandbox.daftarPolingUmpan().length, 0);
  assert.strictEqual(sandbox.daftarEntriLaporanUmpan().length, 0);
  // Tombstone lokal juga menahan salinan basi + komentar terhapus.
  sandbox.state.beranda._snapshotPada = 4000;
  sandbox.state.beranda.umpan.statusWarga[0].komentar = [
    { id: "komen-hilang", teks: "sudah dihapus" },
    { id: "komen-tetap", teks: "tetap" }];
  sandbox.tandaiTerhapusUmpan("komentar", "komen-hilang");
  assert.deepStrictEqual(sandbox.daftarStatusUmpan()[0].komentar
    .map(k => k.id), ["komen-tetap"],
    "tombstone komentar menyaring salinan basi");
  sandbox.tandaiTerhapusUmpan("status", "status-baru");
  assert.strictEqual(sandbox.daftarStatusUmpan().length, 0,
    "tombstone status tidak menghidupkan konten terhapus");
  sandbox.state.umpanTombstone = {};

  // Badge baru/mendesak/sayaBerubah sinkron, total unik tidak dobel.
  sandbox.state.beranda = { _snapshotPada: 2000,
    dashboard: { badges: { laporanBaru: 9 } },
    badges: { laporanBaru: 9 },
    umpan: { statusWarga: [], entriLaporan: [], poling: [],
      kegiatan: [] } };
  sandbox.state.laporan = { _snapshotPada: 1000, laporan: [],
    riwayatStatus: [], statusWarga: [], poling: [],
    badges: { laporanBaru: 8 } };
  sandbox.sinkronBadgeLaporan({ baru: 2, mendesak: 1,
    sayaBerubah: 3, unik: 4 });
  for (const badgeRg of [sandbox.state.laporan.badges,
      sandbox.state.beranda.badges,
      sandbox.state.beranda.dashboard.badges]) {
    assert.strictEqual(badgeRg.laporanBaru, 2);
    assert.strictEqual(badgeRg.laporanMendesak, 1);
    assert.strictEqual(badgeRg.laporanSayaBerubah, 3);
    assert.strictEqual(badgeRg.laporanUnik, 4);
    assert.strictEqual(badgeRg.baru, 2);
    assert.strictEqual(badgeRg.mendesak, 1);
    assert.strictEqual(badgeRg.sayaBerubah, 3);
  }
  assert.strictEqual(sandbox.state.beranda.dashboard.laporanBaru, 2);
  assert.strictEqual(
    sandbox.state.beranda.dashboard.laporanSayaBerubah, 3);
  assert.strictEqual(sandbox.jumlahNotifikasi(), 4,
    "badge laporan memakai unik, bukan jumlah kategori dobel");

  // Suka mengirim keadaan tujuan + clientRef stabil saat retry.
  const statusSukaBerandaRg = { id: "status-suka",
    createdAt: "2027-01-02T00:00:00.000Z", komentar: [],
    sayaSuka: false, jumlahSuka: 2 };
  const statusSukaLaporanRg = Object.assign({},
    statusSukaBerandaRg, { komentar: [] });
  sandbox.state.beranda.umpan.statusWarga =
    [statusSukaBerandaRg];
  sandbox.state.laporan.statusWarga = [statusSukaLaporanRg];
  sandbox.state.tab = "laporan";
  sandbox.state.clientRefs = {};
  sandbox.state.proses = {};
  apiRg = [];
  let percobaanSukaRg = 0;
  sandbox.api = (action, data) => {
    apiRg.push([action, data]);
    percobaanSukaRg++;
    if (percobaanSukaRg === 1) {
      return Promise.reject(new Error("Jaringan putus"));
    }
    return Promise.resolve(percobaanSukaRg === 2
      ? { sayaSuka: true, jumlahSuka: 3 }
      : { sayaSuka: false, jumlahSuka: 2 });
  };
  const tombolSukaRg = buatForm().btn;
  tombolSukaRg.classList = { contains: () => false,
    toggle: () => {} };
  sandbox.toggleSukaUmpanUi(tombolSukaRg, "status", "status-suka");
  await tick(); await tick();
  assert.strictEqual(apiRg.length, 1);
  assert.strictEqual(apiRg[0][0], "toggleSukaUmpan");
  assert.strictEqual(apiRg[0][1].sayaSuka, true,
    "suka mengirim keadaan tujuan true");
  assert.strictEqual(apiRg[0][1].suka, true);
  const refSukaRg = apiRg[0][1].clientRef;
  assert.ok(refSukaRg);
  sandbox.toggleSukaUmpanUi(tombolSukaRg, "status", "status-suka");
  await tick(); await tick();
  assert.strictEqual(apiRg.length, 2);
  assert.strictEqual(apiRg[1][1].sayaSuka, true,
    "retry suka tetap tujuan yang sama, bukan toggle balik");
  assert.strictEqual(apiRg[1][1].clientRef, refSukaRg,
    "retry suka memakai clientRef stabil");
  assert.ok(statusSukaBerandaRg.sayaSuka &&
    statusSukaLaporanRg.sayaSuka &&
    statusSukaBerandaRg.jumlahSuka === 3 &&
    statusSukaLaporanRg.jumlahSuka === 3,
    "semua salinan suka diperbarui ke keadaan tujuan");
  sandbox.toggleSukaUmpanUi(tombolSukaRg, "status", "status-suka");
  await tick(); await tick();
  assert.strictEqual(apiRg[2][1].sayaSuka, false,
    "batal suka mengirim keadaan tujuan false");
  assert.notStrictEqual(apiRg[2][1].clientRef, refSukaRg,
    "tujuan suka berubah memakai clientRef baru");

  // Polling: pilihan dobel (beda huruf) + tanggal lampau ditolak UI.
  apiRg = [];
  sandbox.api = (action, data) => {
    apiRg.push([action, data]); return Promise.resolve({}); };
  elemenById("pol-pertanyaan").value = "Setuju kerja bakti?";
  elemenById("pol-pilihan-1").value = "Setuju";
  elemenById("pol-pilihan-2").value = "setuju";
  elemenById("pol-tutup").value = "2027-12-31";
  sandbox.buatPolingUi(buatForm().btn);
  assert.strictEqual(apiRg.length, 0,
    "polling pilihan dobel tidak terkirim");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Pilihan dobel/);
  tutupModalRg();
  elemenById("pol-pilihan-2").value = "Tidak setuju";
  elemenById("pol-tutup").value = "2000-01-01";
  sandbox.buatPolingUi(buatForm().btn);
  assert.strictEqual(apiRg.length, 0,
    "polling tanggal tutup lampau tidak terkirim");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Tanggal tutup sudah lewat/);
  tutupModalRg();
  console.log("OK - regresi draf komentar/status/laporan/polling " +
    "pulih + tidak mengunci tab, snapshot terbaru/tombstone, " +
    "badge unik sinkron, suka tujuan/clientRef, polling dobel/" +
    "tanggal lampau ditolak");
  // --- Regresi jabatan/KK/pembaruan/relay/checklist/native ---
  pasangProfilRg(profilRg({ nama: "Pemegang Jabatan",
    hakAkses: ["kelola_kas"],
    jabatan: [{ id: "jab-rg", nama: "Bendahara" }] }));
  const lainnyaRg = {
    jabatan: [{ id: "jab-rg", nama: "Bendahara",
      hakAkses: ["kelola_kas"], urutan: 1 }],
    jabatanSaya: [{ id: "jab-rg", nama: "Bendahara" }],
    warga: [
      { id: "u-rg", nama: "Pemegang Jabatan", kkId: "kk-saya",
        status: "aktif", jabatan: ["Bendahara"],
        jabatanIds: ["jab-rg"] },
      { id: "u-calon", nama: "Calon Pengganti", kkId: "kk2",
        status: "aktif", jabatan: [], jabatanIds: [] }],
    calonPengganti: [{ id: "u-calon", nama: "Calon Pengganti",
      kkId: "kk2", status: "aktif", jabatan: [],
      jabatanIds: [] }],
    penggantiJabatan: [
      { id: "pg-pending", status: "pending",
        jabatanNama: "Bendahara", pengajuNama: "Pemegang Jabatan",
        penggantiNama: "Calon Pengganti", alasan: "Pindah domisili",
        catatanKeputusan: "Menunggu rapat pengurus",
        createdAt: "2027-01-01", bolehPutuskan: false },
      { id: "pg-ditolak", status: "ditolak",
        jabatanNama: "Bendahara", pengajuNama: "Pemegang Lama",
        penggantiNama: "Calon Lain", alasan: "Kesibukan",
        catatanKeputusan: "Serah terima belum selesai",
        createdAt: "2026-12-01", bolehPutuskan: false }],
    kk: [], metode: [], wilayah: { namaWilayah: "RT Regresi" } };
  sandbox.state.tab = "lainnya";
  sandbox.state.subLainnya = "jabatan";
  sandbox.state.lainnya = lainnyaRg;
  sandbox.state.penggantiFormJabatanId = null;
  sandbox.tampilJabatan(lainnyaRg, false);
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /Jabatan Saya/);
  assert.match(htmlRg, /Ajukan Pengganti/);
  assert.match(htmlRg, /Pengajuan Pengganti Menunggu \(1\)/);
  assert.ok(htmlRg.includes("Bendahara: Pemegang Jabatan") &&
    htmlRg.includes("Calon Pengganti") &&
    htmlRg.includes("menunggu persetujuan"),
    "pengganti pending tampil dengan pengajuNama/penggantiNama");
  assert.ok(htmlRg.includes(
      "catatan keputusan: Menunggu rapat pengurus") &&
    htmlRg.includes(
      "catatan keputusan: Serah terima belum selesai"),
    "catatanKeputusan pending + riwayat tampil");
  assert.ok(!htmlRg.includes("formJabatan('jab-rg')") &&
    !htmlRg.includes("hapusJabatan(this,'jab-rg')") &&
    !htmlRg.includes("+ Tambah jabatan"),
    "pemegang jabatan tanpa kelola_jabatan tidak mengelola jabatan");
  assert.ok(!sandbox.punyaHak("kelola_warga"),
    "pemegang jabatan uji memang tanpa kelola_warga");
  sandbox.bukaFormPengganti("jab-rg");
  htmlRg = elemenById("app").innerHTML;
  assert.ok(htmlRg.includes('id="pengganti-warga-jab-rg"') &&
    htmlRg.includes("Calon Pengganti") &&
    htmlRg.includes("Kirim Pengajuan Pengganti"),
    "pemegang jabatan tanpa kelola_warga bisa membuka form pengganti");
  elemenById("pengganti-warga-jab-rg").value = "u-calon";
  elemenById("pengganti-alasan-jab-rg").value = "Pindah domisili";
  apiRg = [];
  sandbox.api = (action, data) => {
    apiRg.push([action, data]);
    return Promise.resolve(action === "lainnyaBootstrap"
      ? lainnyaRg : { message: "Pengajuan terkirim." }); };
  sandbox.ajukanPenggantiJabatanUi(buatForm().btn, "jab-rg");
  assert.match(sandbox.modalAktif.overlay.innerHTML,
    /Ajukan pengganti jabatan\?/);
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const ajukanPgRg = apiRg.filter(c =>
    c[0] === "ajukanPenggantiJabatan");
  assert.strictEqual(ajukanPgRg.length, 1);
  assert.strictEqual(ajukanPgRg[0][1].penggantiWargaId, "u-calon");
  assert.ok(ajukanPgRg[0][1].clientRef);

  // Detail KK menampilkan SEMUA akun, bukan hanya akun aktif pertama.
  pasangProfilRg(profilRg({ hakAkses: ["kelola_warga"] }));
  const detailKkRg = { warga: [], jabatan: lainnyaRg.jabatan,
    metode: [], wilayah: { namaWilayah: "RT Regresi" },
    kk: [{ id: "kk-detail", namaKepala: "Keluarga Detail",
      alamat: "Gang Detail", noRumah: "7", status: "aktif",
      punyaAkun: true, hp: "081200000007",
      akunDetail: [
        { id: "akun-aktif", nama: "Akun Aktif Detail",
          hp: "081200000007", status: "aktif",
          jabatan: ["Bendahara"], jabatanIds: ["jab-rg"] },
        { id: "akun-nonaktif", nama: "Akun Nonaktif Detail",
          hp: "081200000008", status: "nonaktif",
          jabatan: [], jabatanIds: [] },
        { id: "akun-menunggu", nama: "Akun Menunggu Detail",
          hp: "081200000009", status: "menunggu",
          jabatan: [], jabatanIds: [] }] }] };
  sandbox.state.tab = "lainnya";
  sandbox.state.subLainnya = "warga";
  sandbox.state.lainnya = detailKkRg;
  sandbox.state.wargaTab = "kk";
  sandbox.state.wargaCari = "";
  sandbox.state.wargaFilterStatus = "semua";
  sandbox.state.wargaDetailKkId = "kk-detail";
  sandbox.state.wargaFormKK = false;
  sandbox.tampilWarga(detailKkRg, false);
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /Akun &amp; jabatan \(3 akun\)/);
  for (const namaAkunRg of ["Akun Aktif Detail",
      "Akun Nonaktif Detail", "Akun Menunggu Detail"]) {
    assert.ok(htmlRg.includes(namaAkunRg),
      "detail KK menampilkan akun: " + namaAkunRg);
  }
  assert.ok(htmlRg.includes("status nonaktif") &&
    htmlRg.includes("status menunggu"),
    "detail KK menampilkan status semua akun");
  sandbox.state.wargaDetailKkId = null;

  // Pemeriksa pembaruan: prerelease beta ditemukan, beta < stabil,
  // hanya aset APK resmi repo resmi.
  assert.ok(sandbox.bandingVersi("0.1.0-beta", "0.1.0") < 0,
    "beta lebih lama dari stabil versi sama");
  assert.ok(sandbox.bandingVersi("0.1.0", "0.1.0-beta") > 0);
  assert.ok(sandbox.bandingVersi("0.1.0-beta", "0.1.0-beta.1") < 0);
  assert.ok(sandbox.bandingVersi("0.1.0-rc.1", "0.1.0-beta.9") > 0);
  assert.ok(sandbox.bandingVersi("0.2.0-beta", "0.1.0") > 0);
  const urlApkRg = "https://github.com/portalerte2026-byte/" +
    "WargaKu/releases/download/v0.2.0-beta/" +
    "WargaKu-v0.2.0-beta.apk";
  const infoBetaRg = sandbox.olahRilisGithub({
    tag_name: "v0.2.0-beta", prerelease: true, draft: false,
    name: "Beta regresi", body: "Catatan beta",
    assets: [{ name: "WargaKu-v0.2.0-beta.apk",
      browser_download_url: urlApkRg }] });
  assert.strictEqual(infoBetaRg.versi, "0.2.0-beta",
    "rilis prerelease beta dikenali");
  assert.strictEqual(infoBetaRg.urlApk, urlApkRg);
  assert.strictEqual(sandbox.olahRilisGithub({
    tag_name: "v0.2.0-beta", prerelease: true, draft: true,
    assets: [{ name: "WargaKu-v0.2.0-beta.apk",
      browser_download_url: urlApkRg }] }), null,
    "draft GitHub tidak ditawarkan sebagai pembaruan");
  for (const asetBurukRg of [
      { name: "WargaKu-v0.2.0-beta.zip",
        browser_download_url: urlApkRg },
      { name: "AplikasiLain-v0.2.0-beta.apk",
        browser_download_url: urlApkRg },
      { name: "WargaKu-v0.2.0-beta.apk",
        browser_download_url: "https://github.com/orang-lain/" +
          "WargaKu/releases/download/v0.2.0-beta/" +
          "WargaKu-v0.2.0-beta.apk" },
      { name: "WargaKu-v0.2.0-beta.apk",
        browser_download_url: "https://github.com/" +
          "portalerte2026-byte/WargaKu/releases/tag/v0.2.0-beta" }]) {
    assert.strictEqual(sandbox.olahRilisGithub({
      tag_name: "v0.2.0-beta", prerelease: true,
      assets: [asetBurukRg] }), null,
      "aset bukan APK resmi ditolak: " + asetBurukRg.name);
  }
  delete store.wargaku_cek_pembaruan;
  sandbox.state.pembaruan = null;
  let urlFetchRg = "", notifUpdateRg = null;
  sandbox.AndroidApp = { getVersion: () => "0.1.0-beta",
    notifikasiPembaruan: (judul, isi, url) => {
      notifUpdateRg = [judul, isi, url]; return true; } };
  sandbox.fetch = url => {
    urlFetchRg = url;
    return Promise.resolve({ ok: true, json: () =>
      Promise.resolve([
        { tag_name: "v9.9.9", prerelease: false, assets: [{
            name: "WargaKu-v9.9.9.apk",
            browser_download_url: "https://contoh.invalid/" +
              "WargaKu-v9.9.9.apk" }] },
        { tag_name: "v0.2.0-beta", prerelease: true,
          name: "Beta regresi", body: "Catatan beta",
          assets: [{ name: "WargaKu-v0.2.0-beta.apk",
            browser_download_url: urlApkRg }] },
        { tag_name: "v0.1.0", prerelease: false, assets: [{
            name: "WargaKu-v0.1.0.apk",
            browser_download_url: "https://github.com/" +
              "portalerte2026-byte/WargaKu/releases/download/" +
              "v0.1.0/WargaKu-v0.1.0.apk" }] }]) }); };
  const infoCekRg = await sandbox.periksaPembaruan(true, null);
  await tick();
  assert.strictEqual(urlFetchRg,
    "https://api.github.com/repos/portalerte2026-byte/WargaKu/" +
      "releases?per_page=30",
    "checker memakai /releases agar prerelease tidak terlewat");
  assert.strictEqual(infoCekRg.versi, "0.2.0-beta",
    "checker memilih prerelease beta resmi terbaru");
  assert.strictEqual(sandbox.state.pembaruan.urlApk, urlApkRg);
  assert.match(elemenById("banner-pembaruan").innerHTML,
    /WargaKu versi 0\.2\.0-beta tersedia/);
  assert.deepStrictEqual(notifUpdateRg && notifUpdateRg[2],
    urlApkRg);
  tutupModalRg();
  sandbox.fetch = () => Promise.reject(new Error("offline"));

  // URL relay ketat: hanya URL resmi persis yang dianggap aktif;
  // URL /exec umum juga harus persis https .../exec.
  assert.strictEqual(sandbox.validUrlExec(
    sandbox.URL_RELAY_RESMI), true);
  for (const urlBurukRg of [
      sandbox.URL_RELAY_RESMI + "/",
      sandbox.URL_RELAY_RESMI + "?x=1",
      sandbox.URL_RELAY_RESMI.replace("https://", "http://"),
      "https://script.google.com.evil.example/macros/s/" +
        "AKfycRg12345678901234567890/exec",
      "https://script.google.com/macros/s/pendek/exec",
      "https://script.google.com/macros/s/" +
        "AKfycRg12345678901234567890/dev"]) {
    assert.strictEqual(sandbox.validUrlExec(urlBurukRg), false,
      "URL exec tidak ketat ditolak: " + urlBurukRg);
  }
  sandbox.state.relayStatus = { terhubung: true,
    relayUrl: sandbox.URL_RELAY_RESMI + "/", rtId: "rt-rg",
    terdaftar: true, pesan: "" };
  htmlRg = sandbox.relayPengaturanHtml();
  assert.match(htmlRg, /belum memakai pengaturan resmi/);
  assert.ok(!htmlRg.includes(">Notifikasi aktif<"),
    "relay beda satu garis miring tidak dianggap aktif");
  sandbox.state.relayStatus.relayUrl = sandbox.URL_RELAY_RESMI;
  assert.match(sandbox.relayPengaturanHtml(),
    />Notifikasi aktif</);
  apiRg = [];
  sandbox.api = (action, data) => {
    apiRg.push([action, data]);
    return Promise.resolve({ terhubung: true,
      relayUrl: sandbox.URL_RELAY_RESMI, rtId: "rt-rg",
      terdaftar: true }); };
  sandbox.aktifkanNotifikasiUi(buatForm().btn);
  await tick(); await tick();
  assert.strictEqual(apiRg.length, 1);
  assert.strictEqual(apiRg[0][1].relayUrl,
    sandbox.URL_RELAY_RESMI,
    "aktifkan notifikasi selalu mengirim URL relay resmi persis");

  // Checklist tidak tercentang hanya karena data seed/bawaan.
  pasangProfilRg(profilRg({ hakAkses: ["kelola_pengaturan"] }));
  sandbox.state.profiles[0].qrUndanganDibagikan = false;
  sandbox.state.lainnya = {
    wilayah: { namaWilayah: "RT Seed Regresi" },
    kk: [{ id: "kk-admin", status: "aktif", akunDetail: [
      { id: "u-admin", nama: "Admin", jabatan: ["Ketua RT"] }] }],
    metode: [
      { id: "m-tunai", jenis: "tunai", aktif: 1, detail: "",
        createdAt: "2027-01-01", updatedAt: "2027-01-01" },
      { id: "m-transfer", jenis: "transfer", aktif: 0,
        detail: "", createdAt: "2027-01-01",
        updatedAt: "2027-01-01" }],
    warga: [], jabatan: [] };
  sandbox.state.relayStatus = { terhubung: true,
    relayUrl: sandbox.URL_RELAY_RESMI };
  sandbox.state.relayStatusUntuk = "rt-lain|u-lain";
  htmlRg = sandbox.checklistSetupHtml();
  assert.match(htmlRg, /1 dari 6 langkah tercentang/);
  for (const langkahSeedRg of ["Notifikasi aktif",
      "Jabatan pengurus dibuat", "Metode pembayaran diatur",
      "Data warga terisi", "QR Undangan dibagikan ke warga"]) {
    assert.ok(!htmlRg.includes("✅ " + langkahSeedRg),
      "checklist seed tidak tercentang: " + langkahSeedRg);
  }
  sandbox.state.lainnya.kk.push({ id: "kk2", status: "aktif",
    akunDetail: [{ id: "u-calon", nama: "Calon",
      jabatan: ["Bendahara"] }] });
  sandbox.state.lainnya.metode[1].aktif = 1;
  sandbox.state.lainnya.metode[1].detail =
    "BCA 123 a.n. Bendahara";
  sandbox.state.relayStatusUntuk =
    sandbox.pemilikLayar(sandbox.state.profiles[0]);
  sandbox.state.profiles[0].qrUndanganDibagikan = true;
  htmlRg = sandbox.checklistSetupHtml();
  assert.match(htmlRg, /6 dari 6 langkah tercentang/,
    "checklist tercentang sesudah data nyata lengkap");

  // Banner pembaruan tidak ikut tercetak.
  const blokCetakRg = (html.match(
    /@media print\{([\s\S]*?)\n  \}/) || [])[1] || "";
  assert.ok(blokCetakRg.includes("#banner-pembaruan") &&
    /display:none!important/.test(blokCetakRg),
    "CSS print menyembunyikan banner pembaruan");

  // Native statis: PendingIntent unik, izin WebView, backup,
  // tombol kembali, jeda video manual, channel notifikasi.
  const mainJavaRg = fs.readFileSync(__dirname +
    "/../app/src/main/java/com/wargaku/app/MainActivity.java",
    "utf8");
  const fcmJavaRg = fs.readFileSync(__dirname +
    "/../app/src/main/java/com/wargaku/app/" +
    "MyFirebaseMessagingService.java", "utf8");
  const videoJavaRg = fs.readFileSync(__dirname +
    "/../app/src/main/java/com/wargaku/app/VideoActivity.java",
    "utf8");
  const manifestRg = fs.readFileSync(__dirname +
    "/../app/src/main/AndroidManifest.xml", "utf8");
  assert.ok(fcmJavaRg.includes(
      "int id = (int) (System.currentTimeMillis()") &&
    fcmJavaRg.includes('"wargaku://notifikasi/" + id') &&
    fcmJavaRg.includes("PendingIntent.getActivity(\n" +
      "                this, id, intent,") &&
    fcmJavaRg.includes("PendingIntent.FLAG_UPDATE_CURRENT") &&
    fcmJavaRg.includes("PendingIntent.FLAG_IMMUTABLE") &&
    fcmJavaRg.includes("nm.notify(id, b.build())"),
    "PendingIntent FCM unik per notifikasi");
  assert.ok(mainJavaRg.includes(
      'intent.setData(Uri.parse("wargaku://pembaruan/"') &&
    mainJavaRg.includes("MainActivity.this, 12022, intent,") &&
    mainJavaRg.includes("PendingIntent.FLAG_IMMUTABLE"),
    "PendingIntent pembaruan unik + immutable");
  assert.ok(mainJavaRg.includes(
      'boolean asalLokal = asal.startsWith("file://")') &&
    mainJavaRg.includes("if (!asalLokal || !mintaKamera)") &&
    mainJavaRg.includes("request.deny()") &&
    mainJavaRg.includes(
      "PermissionRequest.RESOURCE_VIDEO_CAPTURE"),
    "WebView permission hanya kamera halaman lokal");
  for (const izinTerlarangRg of ["RESOURCE_AUDIO_CAPTURE",
      "RESOURCE_MIDI_SYSEX", "RESOURCE_PROTECTED_MEDIA_ID"]) {
    assert.ok(!mainJavaRg.includes(izinTerlarangRg),
      "WebView tidak memberi izin " + izinTerlarangRg);
  }
  assert.ok(mainJavaRg.includes(
      "WebSettings.MIXED_CONTENT_NEVER_ALLOW") &&
    mainJavaRg.includes("s.setGeolocationEnabled(false)"),
    "mixed content + geolokasi WebView mati");
  assert.ok(manifestRg.includes('android:allowBackup="false"'),
    "allowBackup false");
  assert.ok(mainJavaRg.includes("public void onBackPressed()") &&
    mainJavaRg.includes("window.tanganiTombolKembali") &&
    mainJavaRg.includes('if ("true".equals(nilai)) return;') &&
    mainJavaRg.includes("webView.canGoBack()") &&
    mainJavaRg.includes("webView.goBack()") &&
    mainJavaRg.includes("MainActivity.super.onBackPressed()"),
    "back Android: halaman dulu, history, baru keluar");
  assert.ok(html.includes("window.tanganiTombolKembali") ||
    html.includes("function tanganiTombolKembali"),
    "handler tombol kembali tersedia di halaman");
  assert.ok(videoJavaRg.includes(
      "boolean bermain = videoView.isPlaying();") &&
    videoJavaRg.includes("if (bermain) {") &&
    videoJavaRg.includes("videoView.pause();") &&
    videoJavaRg.includes("sedangDiputar = bermain && !selesai;") &&
    videoJavaRg.includes(
      "if (videoView != null && sedangDiputar && !selesai"),
    "video jeda manual tidak diputar lagi sendiri saat resume");
  assert.ok(mainJavaRg.includes(
      'public static final String CHANNEL_ID = "warga_ku";') &&
    fcmJavaRg.includes("MainActivity.CHANNEL_ID") &&
    manifestRg.includes(
      "com.google.firebase.messaging." +
      "default_notification_channel_id") &&
    manifestRg.includes('android:value="warga_ku"'),
    "channel notifikasi warga_ku konsisten native + manifest");
  console.log("OK - regresi pengganti jabatan pending/nama/" +
    "catatan + pemegang tanpa kelola_warga, detail KK semua " +
    "akun, update prerelease beta/aset resmi, relay ketat, " +
    "checklist anti-seed, banner tidak tercetak, native " +
    "PendingIntent/WebView/backup/back/video/channel");

  // 19) Rombak Kas per program + chips dinamis Kas/Tabungan +
  //     Pencocokan Tabungan terlipat.
  sandbox.state.prefetchJeda = 60000;
  const progKasRg = (id, nama, aktif) => ({ id, nama,
    aktif: aktif !== false, nominal: 30000, periode: "bulanan",
    pesertaMode: "semua", petugas: [], petugasIds: [],
    metodeIds: [], metodeAktif: [metodeRg[0]], deskripsi: "",
    jatuhTempoHari: 10, jatuhTempoTanggal: "", sayaPetugas: false });
  const lapKasRg = (programId, nama, saldo) => ({ programId, nama,
    aktif: true, pemasukan: saldo + 100000, pengeluaran: 100000,
    saldo, totalTagihan: 600000, totalTerbayar: 500000,
    jumlahTunggakan: 2, totalTunggakan: 60000, jumlahTagihan: 20,
    jumlahPembayaran: 18, tunaiDiPetugas: 0 });
  const kasRg = { bolehKelolaKas: true,
    program: [progKasRg("kebersihan", "Kebersihan"),
              progKasRg("keamanan", "Keamanan"),
              progKasRg("sosial", "Sosial", false)],
    tagihanSaya: [], pembayaranSaya: [],
    laporan: { totalSaldo: 1750000, program: [
      lapKasRg("kebersihan", "Kebersihan", 1250000),
      lapKasRg("keamanan", "Keamanan", 500000)] },
    menungguVerifikasi: [{ id: "pay-menunggu", programId: "kebersihan",
      programNama: "Kebersihan", kkNama: "Warga Menunggu",
      jumlah: 30000, metodeNama: "Transfer", metodeJenis: "transfer",
      buktiRef: "REF9", status: "menunggu_verifikasi" }],
    serahTerimaMenunggu: [{ id: "serah1", programId: "keamanan",
      programNama: "Keamanan", petugasNama: "Petugas Aman",
      jumlah: 90000, jumlahPembayaran: 3 }],
    pembayaranTerbaru: [
      { id: "pay-k", programId: "kebersihan",
        programNama: "Kebersihan", kkNama: "Pembayar Bersih",
        jumlah: 30000, metodeNama: "Tunai", metodeJenis: "tunai",
        status: "tercatat", dicatatOlehNama: "Bendahara" },
      { id: "pay-a", programId: "keamanan",
        programNama: "Keamanan", kkNama: "Pembayar Aman",
        jumlah: 30000, metodeNama: "Tunai", metodeJenis: "tunai",
        status: "tercatat", dicatatOlehNama: "Bendahara" }],
    mutasiTerbaru: [
      { id: "mut-k", programId: "kebersihan",
        programNama: "Kebersihan", jenis: "pengeluaran",
        jumlah: 450000, keterangan: "Gaji petugas kebersihan",
        refType: "manual", actorNama: "Bendahara" },
      { id: "mut-a", programId: "keamanan",
        programNama: "Keamanan", jenis: "pengeluaran",
        jumlah: 300000, keterangan: "Gaji petugas keamanan",
        refType: "manual", actorNama: "Bendahara" }],
    uangDiTanganSaya: { total: 0, jumlahPembayaran: 0 },
    wargaAktif: [], semuaMetode: metodeRg,
    pesertaMap: {}, tarikanMap: {} };
  sandbox.state.tab = "kas";
  sandbox.state.kas = kasRg;
  sandbox.state.kasPanelAktif = null;
  sandbox.state.kasProgramTerpilih = "semua";
  sandbox.state.kasArsipDibukaId = null;
  let apiKasRg = [];
  sandbox.api = (action, data) => { apiKasRg.push([action, data]);
    return Promise.resolve(action === "kasBootstrap"
      ? kasRg : { status: "ok" }); };
  sandbox.tampilKas(kasRg, false);
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /data-chip-kas="semua"[^>]*>Semua \(1\)/,
    "chip Semua ber-badge menunggu verifikasi");
  assert.match(htmlRg, /data-chip-kas="kebersihan"[^>]*>Kebersihan \(1\)/,
    "chip Kebersihan ber-badge menunggu programnya");
  assert.match(htmlRg, /data-chip-kas="keamanan"/);
  assert.ok(!htmlRg.includes('data-chip-kas="sosial"'),
    "program arsip keluar dari chips aktif Kas");
  assert.match(htmlRg, /Total saldo semua jenis iuran: Rp1\.750\.000/);
  assert.match(htmlRg, /Pembayaran Menunggu Diperiksa/);
  assert.match(htmlRg, /Serah Terima Uang Tunai Menunggu/);
  assert.match(htmlRg, /Pindah Saldo Antar Jenis Iuran/);
  assert.ok(!htmlRg.includes("kas-keluar-program") &&
    !htmlRg.includes("Laporan Kas per Program"),
    "Semua tanpa dropdown pengeluaran dan tanpa kartu laporan ulang");
  sandbox.pilihProgramKas("kebersihan");
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /<h2>Kebersihan<\/h2>/);
  assert.ok(!htmlRg.includes("<h2>Keamanan</h2>") &&
    !htmlRg.includes("Transfer Antar Program") &&
    !htmlRg.includes("Pembayaran Menunggu Diperiksa"),
    "satu program: hanya kartu Kebersihan");
  assert.match(htmlRg, /Rp1\.250\.000<\/div><div class="label">Saldo kas Kebersihan/);
  assert.deepStrictEqual(apiKasRg, [],
    "beralih chips Kas lokal 0 API");
  // Pengeluaran terkunci ke program terpilih, tanpa dropdown.
  sandbox.bukaPengeluaranKas("kebersihan");
  const panelKeluarRg = elemenById("kas-panel").innerHTML;
  assert.match(panelKeluarRg, /Pengeluaran Kebersihan/);
  assert.match(panelKeluarRg, /bayar petugas kebersihan/);
  assert.match(panelKeluarRg, /Saldo kas Kebersihan saat ini/);
  assert.ok(!panelKeluarRg.includes("kas-keluar-program") &&
    !panelKeluarRg.includes("<select"),
    "form pengeluaran tanpa dropdown program");
  elemenById("kas-keluar-jumlah").value = "450000";
  elemenById("kas-keluar-ket").value = "Bayar petugas kebersihan";
  sandbox.catatPengeluaran(buatForm().btn, "kebersihan");
  assert.match(elemenById("modal-konfirmasi").innerHTML,
    /Dari jenis iuran: Kebersihan/);
  sandbox.modalYa();
  await tick(); await tick(); await tick();
  const keluarRg = apiKasRg.find(x => x[0] === "kasPengeluaran");
  assert.ok(keluarRg && keluarRg[1].programId === "kebersihan" &&
    keluarRg[1].jumlah === 450000,
    "pengeluaran tercatat ke program terpilih Kebersihan");
  assert.strictEqual(kasRg.laporan.program[0].saldo, 800000,
    "saldo lokal Kebersihan berkurang sesudah pengeluaran");
  // Riwayat hanya program terpilih + koreksi mutasi tetap ada.
  sandbox.bukaRiwayatKas("kebersihan");
  const panelRiwayatRg = elemenById("kas-panel").innerHTML;
  assert.match(panelRiwayatRg, /Riwayat Kebersihan/);
  assert.match(panelRiwayatRg, /Pembayar Bersih/);
  assert.match(panelRiwayatRg, /Gaji petugas kebersihan/);
  assert.match(panelRiwayatRg, /Koreksi mutasi/);
  assert.ok(!panelRiwayatRg.includes("Pembayar Aman") &&
    !panelRiwayatRg.includes("Gaji petugas keamanan"),
    "riwayat program tidak mencampur program lain");
  // Chips dinamis Kas: ganti nama, tambah, arsip terpilih, hapus terpilih.
  kasRg.program[1].nama = "Keamanan Lingkungan";
  kasRg.program.push(progKasRg("pembangunan", "Pembangunan"));
  kasRg.laporan.program.push(
    lapKasRg("pembangunan", "Pembangunan", 0));
  sandbox.pilihProgramKas("semua");
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /Keamanan Lingkungan/,
    "label chip Kas ikut nama program baru");
  assert.match(htmlRg, /data-chip-kas="pembangunan"/,
    "program Kas baru langsung jadi chip");
  sandbox.pilihProgramKas("kebersihan");
  sandbox.bukaRiwayatKas("kebersihan");
  kasRg.program[0].aktif = false;
  sandbox.state.kasArsipDibukaId = null;
  sandbox.tampilKas(kasRg, false);
  assert.strictEqual(sandbox.state.kasProgramTerpilih, "semua",
    "program Kas terpilih diarsipkan: pilihan jatuh ke Semua");
  assert.strictEqual(sandbox.state.kasPanelAktif, null,
    "panel program Kas terarsip dibersihkan");
  htmlRg = elemenById("app").innerHTML;
  assert.ok(!htmlRg.includes('data-chip-kas="kebersihan"'),
    "chip program Kas terarsip hilang dari chips aktif");
  assert.match(htmlRg, /Jenis Iuran Diarsipkan/);
  sandbox.pilihProgramKas("keamanan");
  sandbox.bukaRiwayatKas("keamanan");
  kasRg.program = kasRg.program.filter(x => x.id !== "keamanan");
  sandbox.tampilKas(kasRg, false);
  assert.strictEqual(sandbox.state.kasProgramTerpilih, "semua",
    "program Kas terpilih dihapus: pilihan jatuh ke Semua");
  assert.strictEqual(sandbox.state.kasPanelAktif, null,
    "panel program Kas terhapus dibersihkan");
  assert.ok(!elemenById("app").innerHTML
      .includes('data-chip-kas="keamanan"'),
    "chip program Kas terhapus hilang");
  // Warga biasa: sederhana, tanpa tab pengurus/pengeluaran/saldo.
  const kasWargaRg = { bolehKelolaKas: false,
    program: [progKasRg("kebersihan", "Kebersihan")],
    tagihanSaya: [], pembayaranSaya: [],
    uangDiTanganSaya: { total: 0, jumlahPembayaran: 0 },
    pesertaMap: {}, tarikanMap: {} };
  sandbox.state.kas = kasWargaRg;
  sandbox.state.kasPanelAktif = null;
  sandbox.state.kasProgramTerpilih = "semua";
  sandbox.tampilKas(kasWargaRg, false);
  sandbox.pilihProgramKas("kebersihan");
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /<h2>Kebersihan<\/h2>/);
  assert.ok(!htmlRg.includes('data-tab-jenis="pengeluaran"') &&
    !htmlRg.includes("Saldo sub-kas") &&
    !htmlRg.includes("Transfer Antar Program"),
    "warga biasa tidak melihat pengeluaran/saldo bendahara");
  // Chips dinamis Tabungan + arsip terpisah + fallback terhapus.
  const tabDynRg = { bolehKelolaTabungan: true,
    program: [programTabRg({ id: "tab1", nama: "Hari Raya" }),
              programTabRg({ id: "tab2", nama: "Qurban" }),
              programTabRg({ id: "tab3", nama: "Lama", aktif: false })],
    transaksi: [], metodeAktif: metodeRg, kkAktif: [],
    pencocokan: { totalNasabah: 150000, perProgram: [],
      terakhir: { tunai: 100000, rekening: 0, totalNasabah: 150000,
        selisih: -50000, createdAt: "2027-01-01" },
      riwayat: [] },
    ringkasan: { menungguPengurus: 0 } };
  sandbox.state.tab = "tabungan";
  sandbox.state.tabungan = tabDynRg;
  sandbox.state.tabunganProgramTerpilih = "tab1";
  sandbox.state.tabunganArsipDibukaId = null;
  sandbox.state.tabunganPanelAktif = null;
  sandbox.state.tabunganFormProgram = null;
  sandbox.state.tampilArsipTabungan = false;
  sandbox.state.pencocokanTabunganTerbuka = false;
  sandbox.state.pencocokanDraf = null;
  sandbox.tampilTabungan(tabDynRg, false);
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /data-chip-tabungan="tab1"/);
  assert.match(htmlRg, /data-chip-tabungan="tab2"/);
  assert.ok(!htmlRg.includes('data-chip-tabungan="tab3"'),
    "program Tabungan arsip keluar dari chips aktif");
  assert.match(htmlRg, /Jenis Tabungan Diarsipkan/);
  assert.match(htmlRg, /Periksa Dana Titipan Tabungan/);
  assert.ok(!htmlRg.includes('id="cocok-tunai"'),
    "pencocokan terlipat: program langsung terlihat");
  tabDynRg.program[1].nama = "Qurban 2027";
  tabDynRg.program.push(programTabRg(
    { id: "tab4", nama: "Bebas" }));
  sandbox.tampilTabungan(tabDynRg, false);
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /Qurban 2027/,
    "label chip Tabungan ikut nama baru");
  assert.match(htmlRg, /data-chip-tabungan="tab4"/,
    "program Tabungan baru langsung jadi chip");
  sandbox.state.tabunganPanelAktif =
    { programId: "tab1", jenis: "riwayat" };
  tabDynRg.program[0].aktif = false;
  sandbox.tampilTabungan(tabDynRg, false);
  assert.strictEqual(sandbox.state.tabunganProgramTerpilih, "tab2",
    "program Tabungan terpilih diarsipkan: jatuh ke aktif pertama");
  assert.strictEqual(sandbox.state.tabunganPanelAktif, null,
    "panel program Tabungan terarsip dibersihkan");
  assert.ok(!elemenById("app").innerHTML
      .includes('data-chip-tabungan="tab1"'),
    "chip program Tabungan terarsip hilang dari chips aktif");
  sandbox.state.tabunganPanelAktif =
    { programId: "tab2", jenis: "riwayat" };
  tabDynRg.program = tabDynRg.program.filter(x => x.id !== "tab2");
  sandbox.tampilTabungan(tabDynRg, false);
  assert.strictEqual(sandbox.state.tabunganProgramTerpilih, "tab4",
    "program Tabungan terpilih dihapus: jatuh ke aktif pertama");
  assert.strictEqual(sandbox.state.tabunganPanelAktif, null,
    "panel program Tabungan terhapus dibersihkan");
  sandbox.state.tampilArsipTabungan = true;
  sandbox.pilihProgramTabungan("tab3");
  assert.match(elemenById("app").innerHTML, /Tabungan Regresi|Lama/,
    "program Tabungan arsip tetap bisa dibuka dari bagian arsip");
  console.log("OK - rombak Kas per program: chips dinamis " +
    "Semua/program, pengeluaran terkunci program terpilih, " +
    "riwayat per program, transfer/menunggu di Semua, warga " +
    "sederhana, chips Tabungan dinamis + arsip terpisah, " +
    "fallback pilihan terhapus/terarsip, pencocokan terlipat");


  // 20) Keadaan kosong bersih (tanpa program bawaan) + Ketua RT
  //     bisa diserahterimakan dari UI.
  const kasKosongRg = { bolehKelolaKas: true, program: [],
    tagihanSaya: [], pembayaranSaya: [],
    laporan: { totalSaldo: 0, program: [] },
    menungguVerifikasi: [], serahTerimaMenunggu: [],
    pembayaranTerbaru: [], mutasiTerbaru: [],
    uangDiTanganSaya: { total: 0, jumlahPembayaran: 0 },
    wargaAktif: [], semuaMetode: metodeRg,
    pesertaMap: {}, tarikanMap: {} };
  sandbox.state.tab = "kas";
  sandbox.state.kas = kasKosongRg;
  sandbox.state.kasPanelAktif = null;
  sandbox.state.kasProgramTerpilih = "semua";
  sandbox.state.kasArsipDibukaId = null;
  sandbox.tampilKas(kasKosongRg, false);
  htmlRg = elemenById("app").innerHTML;
  assert.ok(!htmlRg.includes("data-chip-kas"),
    "Kas kosong: tidak ada chips program contoh/Semua");
  assert.match(htmlRg, /Belum ada jenis iuran\./);
  assert.match(htmlRg, /\+ Buat jenis iuran/,
    "pengurus bisa membuat program iuran pertama");
  const kasKosongWargaRg = Object.assign({}, kasKosongRg,
    { bolehKelolaKas: false, laporan: null });
  sandbox.state.kas = kasKosongWargaRg;
  sandbox.tampilKas(kasKosongWargaRg, false);
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /Belum ada jenis iuran\./);
  assert.ok(!htmlRg.includes("+ Buat jenis iuran"),
    "warga biasa tidak melihat tombol buat program");
  const tabKosongRg = { bolehKelolaTabungan: true, program: [],
    transaksi: [], ringkasan: { menungguPengurus: 0 },
    pencocokan: { totalNasabah: 0, perProgram: [], riwayat: [],
      terakhir: null } };
  sandbox.state.tab = "tabungan";
  sandbox.state.tabungan = tabKosongRg;
  sandbox.state.tabunganProgramTerpilih = null;
  sandbox.state.tabunganPanelAktif = null;
  sandbox.state.tabunganFormProgram = null;
  sandbox.tampilTabungan(tabKosongRg, false);
  htmlRg = elemenById("app").innerHTML;
  assert.ok(!htmlRg.includes("data-chip-tabungan"),
    "Tabungan kosong: tidak ada chips program contoh");
  assert.ok(!htmlRg.includes("Periksa Dana Titipan"),
    "Tabungan kosong: pencocokan disembunyikan");
  assert.match(htmlRg, /Belum ada jenis tabungan\./);
  assert.match(htmlRg, /\+ Buat Jenis Tabungan/);
  // Ketua RT di Jabatan Saya + ajukan pengganti + batalkan.
  sandbox.state.profiles[0].profile = { id: "uKetua",
    nama: "Ketua Lama", hp: "0812", isAdminUtama: true,
    jabatan: [{ id: "jKetua", nama: "Ketua RT" }],
    hakAkses: ["kelola_jabatan", "kelola_warga", "kelola_kas",
      "kelola_tabungan", "kelola_ronda", "kelola_kegiatan",
      "kelola_laporan", "kelola_pengaturan"] };
  const lainnyaKetuaRg = { warga: [
      { id: "uKetua", nama: "Ketua Lama", status: "aktif",
        isAdminUtama: true, jabatan: ["Ketua RT"],
        jabatanIds: ["jKetua"] },
      { id: "uCalon", nama: "Calon Ketua", status: "aktif",
        jabatan: ["Bendahara"], jabatanIds: ["jBend"] }],
    kk: [], metode: metodeRg,
    jabatan: [
      { id: "jKetua", nama: "Ketua RT", urutan: 1,
        hakAkses: ["kelola_jabatan"] },
      { id: "jBend", nama: "Bendahara", urutan: 2,
        hakAkses: ["kelola_kas"] }],
    jabatanSaya: [{ id: "jKetua", nama: "Ketua RT" }],
    calonPengganti: [{ id: "uCalon", nama: "Calon Ketua",
      jabatanIds: ["jBend"] }],
    penggantiJabatan: [{ id: "pgKetua", jabatanId: "jKetua",
      jabatanNama: "Ketua RT", iniKetuaRt: true,
      pengajuWargaId: "uKetua", pengajuNama: "Ketua Lama",
      penggantiWargaId: "uCalon", penggantiNama: "Calon Ketua",
      alasan: "serah terima", status: "pending",
      createdAt: "2027-01-01", bolehPutuskan: true,
      bolehSetujui: false, bolehTolak: true }] };
  sandbox.state.lainnya = lainnyaKetuaRg;
  sandbox.state.tab = "lainnya";
  sandbox.state.subLainnya = "jabatan";
  sandbox.state.penggantiFormJabatanId = null;
  sandbox.tampilJabatan(lainnyaKetuaRg, false);
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /Jabatan Saya/);
  assert.match(htmlRg, /Ketua RT bisa diserahterimakan/);
  assert.match(htmlRg, /Ajukan Pengganti/);
  assert.match(htmlRg, /Batalkan pengajuan/,
    "pengaju Ketua RT bisa membatalkan");
  assert.ok(!htmlRg.includes("Terima jabatan Ketua RT"),
    "pengaju tidak melihat tombol menerima sendiri");
  assert.ok(!htmlRg.includes("tidak bisa diganti"),
    "tidak ada lagi teks Ketua RT tidak bisa diganti");
  // Calon melihat tombol Terima.
  sandbox.state.profiles[0].profile = { id: "uCalon",
    nama: "Calon Ketua", hp: "0813", isAdminUtama: false,
    jabatan: [{ id: "jBend", nama: "Bendahara" }],
    hakAkses: ["kelola_kas"] };
  lainnyaKetuaRg.jabatanSaya = [{ id: "jBend", nama: "Bendahara" }];
  lainnyaKetuaRg.penggantiJabatan[0].bolehSetujui = true;
  sandbox.tampilJabatan(lainnyaKetuaRg, false);
  htmlRg = elemenById("app").innerHTML;
  assert.match(htmlRg, /Terima jabatan Ketua RT/,
    "calon bisa menerima jabatan Ketua RT");
  console.log("OK - keadaan kosong Kas/Tabungan bersih tanpa " +
    "program bawaan/chips contoh, Ketua RT tampil di Jabatan " +
    "Saya dan bisa diserahterimakan (calon menerima, pengaju " +
    "membatalkan)");

  // Paket Ronda/Jimpitan/Feed: lipatan jadwal warga vs pengurus,
  // RT tanpa ronda, jimpitan OFF, kartu feed jam 18.00-05.59.
  function payloadRondaPaket(boleh, adaRegu, jimpitan) {
    return { bolehKelolaRonda: boleh, bolehKelolaKegiatan: false,
      kkAktif: [{ id: "kk1", namaKepala: "Satu", noRumah: "1",
        punyaAkun: true }, { id: "kk2", namaKepala: "Dua",
        noRumah: "2", punyaAkun: true }],
      ronda: { hariIni: 5, namaHariIni: "Jumat",
        tanggalHariIni: "2027-01-01",
        regu: adaRegu ? [{ hari: 5, namaHari: "Jumat",
          kkIds: ["kk1", "kk2"], nama: ["Satu", "Dua"] }] : [],
        malamIni: { hari: 5, namaHari: "Jumat",
          tanggal: "2027-01-01", libur: false,
          adaReguTerjadwal: adaRegu, ketuaKkId: adaRegu ? "kk1" : "",
          ketuaNama: adaRegu ? "Satu" : "",
          anggota: adaRegu ? [{ kkId: "kk1", namaKepala: "Satu" },
            { kkId: "kk2", namaKepala: "Dua" }] : [],
          kkIds: adaRegu ? ["kk1", "kk2"] : [],
          nama: adaRegu ? ["Satu", "Dua"] : [] },
        pengecualian: [], kehadiran: [] },
      jimpitan: jimpitan, kegiatan: [] };
  }
  const jimOffWarga = { pengaturan: { aktif: false,
      nominalAnjuran: 0, programKasId: "", programKasNama: "" },
    ketuaRegu: [{ hari: 5, ketuaWargaId: "u1", ketuaNama: "Satu",
      ketuaKkId: "kk1" }],
    sesi: [], bolehAtur: false, bolehLapor: false,
    bolehKonfirmasi: false, bolehPdf: false, rumah: [],
    programKas: [], akunAktif: [] };
  // Warga + ada ronda: malam ini + ⭐⭐⭐, jadwal terlipat tombol Lihat.
  sandbox.state.rondaJadwalTerbuka = false;
  sandbox.state.rondaEditHari = null;
  let htmlPaket = sandbox.rondaHtml(
    payloadRondaPaket(false, true, jimOffWarga));
  assert.match(htmlPaket, /Satu ⭐⭐⭐/,
    "ketua malam ini tiga bintang");
  assert.ok(!htmlPaket.includes(">Ketua<") &&
    !htmlPaket.includes("Ketua regu:"),
    "tanpa kata Ketua di kartu malam ini");
  assert.match(htmlPaket, /🗓️ Lihat Jadwal Ronda 7 Hari/,
    "warga tombol Lihat Jadwal");
  assert.ok(!htmlPaket.includes('id="regu-hari-5"'),
    "jadwal warga terlipat bawaan");
  assert.ok(!htmlPaket.includes("🪙 Jimpitan") &&
    !htmlPaket.includes('id="jimpitan-kartu"'),
    "jimpitan OFF tidak tampil untuk warga");
  sandbox.state.rondaJadwalTerbuka = true;
  htmlPaket = sandbox.rondaHtml(
    payloadRondaPaket(false, true, jimOffWarga));
  assert.ok(htmlPaket.includes('id="regu-hari-5"'),
    "jadwal warga terbuka sesudah tombol");
  assert.match(htmlPaket, /Satu ⭐⭐⭐ \(Ketua regu\), Dua/,
    "daftar 7 hari tiga bintang tanpa kata Ketua");
  // Warga + RT tanpa ronda: tidak ada tombol/jadwal kosong.
  sandbox.state.rondaJadwalTerbuka = false;
  htmlPaket = sandbox.rondaHtml(
    payloadRondaPaket(false, false, jimOffWarga));
  assert.ok(!htmlPaket.includes("Lihat Jadwal Ronda"),
    "RT tanpa ronda: warga tanpa jadwal kosong");
  assert.ok(!htmlPaket.includes('id="regu-hari-'),
    "RT tanpa ronda: tidak ada kartu hari");
  // Pengurus + RT tanpa ronda: tetap bisa Atur Jadwal + baris OFF.
  const jimOffPengurus = Object.assign({}, jimOffWarga,
    { bolehAtur: true });
  htmlPaket = sandbox.rondaHtml(
    payloadRondaPaket(true, false, jimOffPengurus));
  assert.match(htmlPaket, /🗓️ Atur Jadwal &amp; Regu 7 Hari/,
    "pengurus tetap bisa menyusun regu pertama");
  assert.match(htmlPaket, /🪙 Jimpitan Ronda — OFF/,
    "pengurus baris ringkas jimpitan OFF");
  assert.match(htmlPaket, />Aktifkan<\/button>/,
    "tombol Aktifkan jimpitan");
  assert.ok(!htmlPaket.includes("jimpitan-anjuran"),
    "OFF ringkas tanpa form pengaturan panjang");
  // Kartu feed: jam 18.00 tampil, siang tidak, sesudah 06.00 hilang,
  // tergeser kabar lebih baru + aktivitas suka/komentar.
  function dataFeedPaket(rondaFeed) {
    return { statusWarga: [], entriLaporan: [], poling: [],
      kegiatan: [], rondaFeed };
  }
  const feedMalam = { hariIni: { tanggal: "2027-01-01", hari: 5,
      namaHari: "Jumat", nama: ["Satu", "Dua"],
      kkIds: ["kk1", "kk2"], libur: false, alasanLibur: "",
      adaReguTerjadwal: true, ketuaKkId: "kk1", ketuaNama: "Satu" },
    kemarin: { tanggal: "2026-12-31", hari: 4, namaHari: "Kamis",
      nama: ["Tiga"], kkIds: ["kk3"], libur: false, alasanLibur: "",
      adaReguTerjadwal: true, ketuaKkId: "kk3", ketuaNama: "Tiga" } };
  let gabungPaket = sandbox.gabungUmpanBeranda(
    dataFeedPaket(feedMalam), new Date(2027, 0, 1, 18, 5));
  assert.strictEqual(gabungPaket.length, 1);
  assert.strictEqual(gabungPaket[0].jenis, "ronda",
    "kartu ronda masuk feed jam 18.05");
  const kartuPaket = sandbox.kartuRondaFeedHtml(gabungPaket[0].x);
  assert.match(kartuPaket, /🌙 Ronda Malam Ini/);
  assert.match(kartuPaket, /Satu ⭐⭐⭐ \(Ketua regu\), Dua/);
  assert.ok(kartuPaket.includes("(Ketua regu)") &&
    !kartuPaket.includes("Suka") &&
    !kartuPaket.includes("Komentar"),
    "kartu feed label ketua jelas, tanpa suka/komentar");
  assert.match(kartuPaket, /bukaKegiatanTab\('ronda'\)/,
    "ketuk kartu membuka halaman ronda");
  assert.strictEqual(sandbox.gabungUmpanBeranda(
    dataFeedPaket(feedMalam), new Date(2027, 0, 1, 12, 0)).length, 0,
    "siang hari kartu ronda tidak tampil");
  gabungPaket = sandbox.gabungUmpanBeranda(
    dataFeedPaket(feedMalam), new Date(2027, 0, 2, 1, 30));
  assert.strictEqual(gabungPaket.length, 1,
    "lewat tengah malam kartu malam berjalan tetap tampil");
  assert.strictEqual(gabungPaket[0].x.tanggal, "2027-01-01");
  assert.strictEqual(sandbox.gabungUmpanBeranda(
    dataFeedPaket(feedMalam), new Date(2027, 0, 2, 6, 0)).length, 0,
    "jam 06.00 kartu ronda hilang sendiri");
  // Tergeser: kabar jam 19.00 dan kabar lama disukai jam 19.30 di atas.
  const dataGeser = dataFeedPaket(feedMalam);
  dataGeser.statusWarga = [
    { id: "st-baru-paket", nama: "Eko", teks: "Kabar baru",
      createdAt: new Date(2027, 0, 1, 19, 0).toISOString(),
      aktivitasTerakhirAt: new Date(2027, 0, 1, 19, 0).toISOString(),
      komentar: [] },
    { id: "st-suka-paket", nama: "Nunung", teks: "Kabar lama",
      createdAt: new Date(2027, 0, 1, 10, 0).toISOString(),
      aktivitasTerakhirAt: new Date(2027, 0, 1, 19, 30).toISOString(),
      aktivitasJenis: "suka", komentar: [] }];
  gabungPaket = sandbox.gabungUmpanBeranda(dataGeser,
    new Date(2027, 0, 1, 20, 0));
  assert.strictEqual(gabungPaket.map(x => x.jenis).join(","),
    "status,status,ronda",
    "kartu ronda tergeser kabar baru + aktivitas suka");
  // Libur berregu tampil bertuliskan libur; hari kosong tidak tampil.
  const feedLibur = JSON.parse(JSON.stringify(feedMalam));
  feedLibur.hariIni.libur = true;
  feedLibur.hariIni.nama = []; feedLibur.hariIni.kkIds = [];
  feedLibur.hariIni.alasanLibur = "Malam takbiran";
  gabungPaket = sandbox.gabungUmpanBeranda(dataFeedPaket(feedLibur),
    new Date(2027, 0, 1, 18, 5));
  assert.strictEqual(gabungPaket.length, 1, "libur berregu tampil");
  assert.match(sandbox.kartuRondaFeedHtml(gabungPaket[0].x),
    /Libur ronda malam ini/);
  const feedKosong = JSON.parse(JSON.stringify(feedLibur));
  feedKosong.hariIni.adaReguTerjadwal = false;
  assert.strictEqual(sandbox.gabungUmpanBeranda(
    dataFeedPaket(feedKosong), new Date(2027, 0, 1, 18, 5)).length,
    0, "hari kosong/libur tanpa regu tidak tampil");
  const feedTanpaRonda = { hariIni: { tanggal: "2027-01-01",
      nama: [], kkIds: [], libur: false, adaReguTerjadwal: false },
    kemarin: { tanggal: "2026-12-31", nama: [], kkIds: [],
      libur: false, adaReguTerjadwal: false } };
  assert.strictEqual(sandbox.gabungUmpanBeranda(
    dataFeedPaket(feedTanpaRonda), new Date(2027, 0, 1, 19, 0))
    .length, 0, "RT tanpa ronda kartu tidak pernah tampil");
  sandbox.state.rondaJadwalTerbuka = false;
  console.log("OK - paket Ronda/Jimpitan/Feed: malam ini saja + " +
    "jadwal terlipat + ⭐⭐⭐, jimpitan OFF ringkas, kartu feed " +
    "18.00-05.59 tergeser aktivitas, ikon ⚠️ Laporan");

  sandbox.state.profiles[0].token = ""; // hentikan prefetch timer

  console.log("OK - v0.1.0-beta umpan kabar + status warga; v0.1.0-beta rombak penuh gaya Facebook + foto sampul + notifikasi; v0.1.0-beta daftar warga simpel WA+QR/QR saja + QR cetak/kirim WA; v0.1.0-beta layar Warga gaya Facebook + foto profil + WhatsApp; v0.1.0-beta umpan feed + komentar + polling + laporan tanpa kategori, sortir/filter status + v0.1.0-beta riwayat laporan selalu tampil walau kosong + v0.1.0-beta deteksi otomatis warga sama + peringatan dobel + v0.1.0-beta panduan membuat URL Apps Script + v0.1.0-beta panduan setup layar depan sebelum login + v0.1.0-beta riwayat laporan >30 hari + Laporan Masuk + v0.1.0-beta ronda jadwal+anggota dulu baru ketua di kartu hari + v0.1.0-beta identitas sederhana + v0.1.0-beta relay terkunci Aktifkan/Perbaiki + v0.1.0-beta panduan setup/checklist 0 API + v0.1.0-beta jimpitan/pengganti/bayar pertemuan/pencocokan/laporan lingkungan/relay/deep link + v0.1.0-beta edit regu ronda + v0.1.0-beta Ronda/Kegiatan/Foto + cetak bersih + Tabungan per program + Data Warga + Kartu QR + laporan PDF + Tabungan + KK cukup nama + cache-first/panel lokal 0 API/warga 200 KK/" +
    "metode dua/prefetch berurutan; tab program mengikuti panel, " +
    "modal/toast kustom, prosesTulis mengunci form, klik dobel " +
    "diabaikan, hapus program + cache segar");
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
