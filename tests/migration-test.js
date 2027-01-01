// Uji upgrade sheet lama -> v0.1.0-beta: sheet Tabungan ditambah, metode
// QRIS/e-wallet lama digabung ke Transfer, data lama utuh.
// Jalankan: node tests/migration-test.js
const fs = require("fs"), vm = require("vm"), crypto = require("crypto"),
      assert = require("assert");
const counters = { format: 0, writes: 0, reads: 0 };
class Range {
  constructor(sh, r, c, nr, nc) { Object.assign(this, { sh, r, c, nr, nc }); }
  getValues() { counters.reads++; const out = [];
    for (let i = 0; i < this.nr; i++) { const row = [];
      for (let j = 0; j < this.nc; j++)
        row.push((this.sh.data[this.r - 1 + i] || [])[this.c - 1 + j] ?? "");
      out.push(row); } return out; }
  setValues(vals) { counters.writes++; vals.forEach((row, i) => row.forEach((v, j) => {
      const r = this.r - 1 + i, c = this.c - 1 + j;
      while (this.sh.data.length <= r) this.sh.data.push([]);
      this.sh.data[r][c] = v; })); return this; }
  setValue(v) { return this.setValues([[v]]); }
  setFontWeight() { counters.format++; return this; }
  setNumberFormat() { counters.format++; return this; }
}
class Sheet {
  constructor(name) { this.name = name; this.data = []; }
  getRange(r, c, nr = 1, nc = 1) { return new Range(this, r, c, nr, nc); }
  getLastRow() { let n = this.data.length;
    while (n && !this.data[n - 1].join("")) n--; return n; }
  getMaxRows() { return Math.max(1000, this.data.length); }
  appendRow(row) { counters.writes++; this.data.push(row.slice()); }
  getRangeList() { return { setNumberFormat() { counters.format++; } }; }
  deleteRow(n) { this.data.splice(n - 1, 1); }
  setFrozenRows() {}
}
class Spreadsheet {
  constructor() { this.sheets = {}; }
  getSheetByName(n) { return this.sheets[n] || null; }
  insertSheet(n) { return (this.sheets[n] = new Sheet(n)); }
  getUrl() { return "https://example.invalid/sheet"; }
}
const ss = new Spreadsheet();
// Keadaan sheet RT penguji dari v0.1 (header lama + data lama).
const perangkat = ss.insertSheet("Perangkat");
perangkat.data = [["id", "wargaId", "hp", "token", "platform", "updatedAt"],
                  ["p1", "w1", "081200000001", "", "android", "2026-12-30"]];
const pengaturan = ss.insertSheet("Pengaturan");
pengaturan.data = [["key", "value", "updatedAt", "updatedBy"],
                   ["namaWilayah", "RT 05 / RW 03", "2026-12-30", "Portal"]];
// Keadaan sheet v0.2.1 (header lama tanpa clientRef + data lama).
const T = "2026-12-30T00:00:00.000Z";
ss.insertSheet("Jabatan").data = [
  ["id", "nama", "hakAkses", "urutan", "aktif", "createdAt", "updatedAt"],
  ["j1", "Ketua", '["kelola_warga"]', 2, "1", T, T],
  ["j0", "Admin Utama", '["kelola_warga"]', 1, "1", T, T],
  ["j2", "Bendahara", '["kelola_kas","kelola_tabungan"]', 3, "1", T, T]];
ss.insertSheet("KK").data = [
  ["id", "namaKepala", "alamat", "noRumah", "urutanRute", "status",
   "createdAt", "updatedAt"],
  ["kk1", "Keluarga Lama", "Gang 1", "05", "", "aktif", T, T]];
ss.insertSheet("Warga").data = [
  ["id", "nama", "hp", "pinHash", "pinSalt", "kkId", "jabatanIds", "status",
   "isAdminUtama", "pinResetRequestedAt", "mustSetPin", "loginFailCount",
   "lockUntil", "createdAt", "approvedAt", "approvedBy"],
  ["w1", "Portal", "081200000001", "hash", "salt", "kk1", '["j0"]', "aktif",
   "1", "", "0", 0, "", T, T, "sistem"]];
ss.insertSheet("MetodePembayaran").data = [
  ["id", "nama", "jenis", "aktif", "detail", "urutan", "createdAt", "updatedAt"],
  ["m1", "Tunai", "tunai", "1", "Dibayar tunai ke petugas/bendahara", 1, T, T],
  ["m2", "Transfer Bank", "transfer", "0", "BCA 123456 a.n. Bendahara RT",
   2, T, T],
  ["m3", "QRIS", "qris", "1", "QRIS RT 05 di pos ronda", 3, T, T],
  ["m4", "E-Wallet", "ewallet", "0", "DANA 081200000001 a.n. Bendahara",
   4, T, T]];
// Pembayaran historis via QRIS: tidak boleh diubah migrasi.
ss.insertSheet("Pembayaran").data = [
  ["id", "tagihanId", "programId", "kkId", "jumlah", "metodeId",
   "metodeNama", "metodeJenis", "status", "buktiRef", "keterangan",
   "dicatatOlehId", "dicatatOlehNama", "diverifikasiOleh",
   "diverifikasiAt", "clientRef", "serahTerimaId", "createdAt", "updatedAt"],
  ["pb1", "t1", "pr1", "kk1", 30000, "m3", "QRIS", "qris", "tercatat",
   "", "", "w1", "Portal", "", "", "", "", T, T]];
ss.insertSheet("ProgramIuran").data = [
  ["id", "nama", "deskripsi", "nominal", "periode", "jatuhTempoHari",
   "jatuhTempoTanggal", "pesertaMode", "petugasIds", "metodeIds", "aktif",
   "createdAt", "updatedAt", "createdBy"],
  ["pr1", "Kebersihan", "", 30000, "bulanan", 10, "", "semua", "[]",
   '["m1","m3","m4","m2"]', "1", T, T, "w1"]];
ss.insertSheet("KasMutasi").data = [
  ["id", "programId", "jenis", "jumlah", "keterangan", "refType", "refId",
   "actorId", "actorNama", "createdAt"],
  ["km1", "pr1", "pemasukan", 30000, "Iuran Tunai", "pembayaran", "pb1",
   "w1", "Portal", T]];
ss.insertSheet("SerahTerima").data = [
  ["id", "programId", "petugasId", "petugasNama", "jumlah",
   "jumlahPembayaran", "status", "dikonfirmasiOleh", "dikonfirmasiAt",
   "keterangan", "createdAt", "updatedAt"],
  ["st1", "pr1", "w1", "Portal", 30000, 1, "dikonfirmasi", "Portal", T, "", T, T]];
ss.insertSheet("JanjiBayar").data = [
  ["id", "programId", "kkId", "tagihanId", "jenis", "tanggalJanji",
   "keterangan", "dicatatOlehId", "dicatatOlehNama", "status", "createdAt"],
  ["jb1", "pr1", "kk1", "", "janji", "2027-01-05", "", "w1", "Portal",
   "tercatat", T]];
let uuidCounter = 0;
const sandbox = {
  console, Logger: { log() {} },
  SpreadsheetApp: { getActiveSpreadsheet: () => ss },
  PropertiesService: { getScriptProperties: () => ({
    getProperty: k => (sandbox.__props[k] ?? null),
    setProperty: (k, v) => { sandbox.__props[k] = String(v); } }) },
  CacheService: { getScriptCache: () => ({
    get: k => (sandbox.__cache[k] ?? null),
    put: (k, v) => { sandbox.__cache[k] = v; },
    remove: k => { delete sandbox.__cache[k]; } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  ContentService: { MimeType: { JSON: "json" },
    createTextOutput: t => ({ text: t, setMimeType() { return this; } }) },
  Utilities: {
    DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" },
    getUuid: () => "uuid-" + (++uuidCounter),
    computeDigest: (alg, s) => [...crypto.createHash("sha256").update(s).digest()]
      .map(b => b > 127 ? b - 256 : b),
    formatDate: (d, tz, fmt) => d.toISOString().slice(0, 10)
  }
};
sandbox.__props = { SCHEMA_VERSION: "3", RT_ID: "rt-uji-lama" };
sandbox.__cache = {};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(__dirname + "/../server/Code.gs", "utf8"), sandbox);
// Request pertama sesudah deploy v0.1.0-beta menjalankan migrasi sekali jalan.
const pingMigrasi = JSON.parse(
  sandbox.doGet({ parameter: { action: "ping" } }).text);
assert.strictEqual(pingMigrasi.status, "ok");
assert.strictEqual(pingMigrasi.serverVersion, "0.1.0-beta");
assert.deepStrictEqual(ss.sheets.Perangkat.data[0].slice(6),
  ["rtId", "aktif", "appVersion", "lastSeenAt"], "kolom baru ditambah");
assert.strictEqual(ss.sheets.Perangkat.data[1][0], "p1", "data lama utuh");
assert.strictEqual(ss.sheets.Pengaturan.data[1][1], "RT 05 / RW 03");
assert.ok(ss.sheets.Pengaturan.data.some(r => r[0] === "rtId"), "rtId dibuat");
for (const n of ["ProgramIuran", "PesertaIuran", "Tagihan", "Pembayaran",
                 "KasMutasi", "SerahTerima", "JanjiBayar",
                 "ProgramTabungan", "PesertaTabungan",
                 "TransaksiTabungan"])
  assert.ok(ss.sheets[n], "sheet baru " + n);
// v0.1.0-beta: kolom clientRef ditambah di akhir sheet lama, data lama utuh.
for (const n of ["Jabatan", "MetodePembayaran",
                 "KasMutasi", "SerahTerima", "JanjiBayar"]) {
  const header = ss.sheets[n].data[0];
  assert.strictEqual(header[header.length - 1], "clientRef",
    "kolom clientRef ditambah di " + n);
}
// v0.1.0-beta: periodeMulaiKey di ujung ProgramIuran + PesertaIuran.
assert.deepStrictEqual(ss.sheets.ProgramIuran.data[0].slice(-2),
  ["clientRef", "periodeMulaiKey"], "kolom periodeMulaiKey program");
assert.strictEqual(ss.sheets.PesertaIuran.data[0].slice(-1)[0],
  "periodeMulaiKey", "kolom periodeMulaiKey peserta");
assert.deepStrictEqual(ss.sheets.Warga.data[0].slice(-9),
  ["clientRef", "resetPinClientRef", "changePinClientRef",
   "fotoProfilUrl", "fotoProfilFileId", "fotoProfilClientRef",
   "fotoSampulUrl", "fotoSampulFileId", "fotoSampulClientRef"],
  "kolom clientRef + penanda PIN + foto profil/sampul di Warga");
assert.strictEqual(ss.sheets.Warga.data[1][2], "081200000001", "HP lama utuh");
assert.strictEqual(ss.sheets.ProgramIuran.data[1][1], "Kebersihan");
assert.strictEqual(ss.sheets.ProgramIuran.data[1][3], 30000);
assert.strictEqual(ss.sheets.KasMutasi.data[1][3], 30000, "mutasi lama utuh");
assert.strictEqual(ss.sheets.SerahTerima.data[1][4], 30000);
assert.strictEqual(ss.sheets.JanjiBayar.data[1][0], "jb1");
assert.strictEqual(ss.sheets.KK.data[1][1], "Keluarga Lama");
// v0.1.0-beta: KK lama dapat kode QR unik dari migrasi, kolom sumber ada.
assert.deepStrictEqual(ss.sheets.KK.data[0].slice(-2),
  ["clientRef", "qrKode"], "kolom qrKode ditambah di KK");
const kodeQrLama = ss.sheets.KK.data[1][ss.sheets.KK.data[0].indexOf("qrKode")];
assert.ok(kodeQrLama && String(kodeQrLama).length >= 16,
  "KK lama terisi kode QR hasil migrasi");
assert.strictEqual(ss.sheets.Pembayaran.data[0].slice(-1)[0], "sumber");
assert.strictEqual(ss.sheets.TransaksiTabungan.data[0].slice(-1)[0],
  "sumber");
const jabLama = ss.sheets.Jabatan.data.slice(1);
const jabKetua = jabLama.find(r => r[0] === "j0");
assert.strictEqual(jabKetua[1], "Ketua RT",
  "jabatan Admin Utama lama di-rename Ketua RT");
assert.strictEqual(JSON.parse(jabKetua[2]).length, 8,
  "hak Ketua RT hasil rename penuh");
assert.ok(jabLama.some(r => r[0] === "j1" && r[1] === "Ketua"),
  "jabatan lama Ketua tidak dihapus otomatis");
assert.ok(jabLama.some(r => r[0] === "j2" && r[1] === "Bendahara"),
  "jabatan lama Bendahara tidak dihapus otomatis");
assert.strictEqual(
  ss.sheets.Warga.data[1][ss.sheets.Warga.data[0].indexOf("jabatanIds")],
  '["j0"]', "pemegang jabatan ketua tetap (id sama)");
assert.strictEqual(ss.sheets.Jabatan.data[1][2], '["kelola_warga"]',
  "migrasi tidak menambah hak kelola_tabungan ke jabatan lama");
assert.deepStrictEqual(ss.sheets.ProgramTabungan.data[0].slice(0, 4),
  ["id", "nama", "deskripsi", "model"], "header ProgramTabungan dibuat");
for (const n of ["RondaRegu", "RondaPengecualian", "RondaKehadiran",
                 "Kegiatan", "KegiatanRespon", "KegiatanKehadiran",
                 "FotoKegiatan"])
  assert.ok(ss.sheets[n], "sheet Tahap 4 " + n);
// v0.1.0-beta/v0.1.0-beta SCHEMA 9: sheet baru + seed kategori laporan.
for (const n of ["JimpitanPengaturan", "KetuaRegu", "JimpitanSesi",
                 "JimpitanCatatan", "PenggantiJabatan",
                 "PencocokanTabungan", "KategoriLaporan",
                 "LaporanLingkungan"])
  assert.ok(ss.sheets[n], "sheet SCHEMA 9 " + n);
const kategoriSeed = ss.sheets.KategoriLaporan.data.slice(1)
  .filter(r => String(r[0] || "") !== "");
assert.deepStrictEqual(kategoriSeed.map(r => r[1]),
  ["Jalan rusak", "Lampu mati", "Saluran mampet", "Sampah",
   "Pohon tumbang", "Keamanan", "Lainnya"], "kategori seed 7");
assert.ok(kategoriSeed.every(r => String(r[2]) === "1"),
  "kategori seed aktif");
const jimpitanSeed = ss.sheets.JimpitanPengaturan.data.slice(1)
  .filter(r => String(r[0] || "") !== "");
assert.strictEqual(jimpitanSeed.length, 1);
assert.strictEqual(String(jimpitanSeed[0][1]), "0",
  "jimpitan bawaan nonaktif");
console.log("OK - migrasi sheet lama -> v0.1.0-beta: sheet Tabungan + Ronda/Kegiatan/Foto + kolom clientRef, data lama utuh, hak jabatan lama tetap");
for (const n of ["KomentarLaporan", "Poling", "SuaraPoling",
                 "SukaUmpan"])
  assert.ok(ss.sheets[n], "sheet SCHEMA 10/11 " + n);
assert.deepStrictEqual(ss.sheets.KomentarLaporan.data[0],
  ["id", "laporanId", "wargaId", "nama", "teks", "createdAt",
   "clientRef", "indukId", "targetJenis", "targetId"],
  "header KomentarLaporan + indukId + target v0.1.0-beta");
for (const n of ["StatusWarga", "RiwayatStatusLaporan"])
  assert.ok(ss.sheets[n], "sheet SCHEMA 14 " + n);
assert.deepStrictEqual(ss.sheets.StatusWarga.data[0],
  ["id", "wargaId", "nama", "teks", "mediaJenis", "mediaUrl",
   "mediaFileId", "mediaThumbnailUrl", "mimeType", "ukuran",
   "createdAt", "clientRef", "mediaTerhapusAt"],
  "header StatusWarga v0.1.0-beta");
assert.deepStrictEqual(ss.sheets.RiwayatStatusLaporan.data[0],
  ["id", "laporanId", "status", "catatan", "fotoDriveFileId",
   "fotoUrl", "fotoThumbnailUrl", "olehWargaId", "olehNama",
   "createdAt", "clientRef", "mediaTerhapusAt"],
  "header RiwayatStatusLaporan v0.1.0-beta");
assert.strictEqual(
  ss.sheets.LaporanLingkungan.data[0].slice(-1)[0],
  "mediaTerhapusAt", "kolom mediaTerhapusAt di laporan");
assert.deepStrictEqual(ss.sheets.SukaUmpan.data[0],
  ["id", "targetJenis", "targetId", "wargaId", "createdAt"],
  "header SukaUmpan");
assert.deepStrictEqual(ss.sheets.Poling.data[0].slice(0, 4),
  ["id", "pembuatId", "namaPembuat", "pertanyaan"],
  "header Poling");
console.log("OK - SCHEMA 9: sheet jimpitan/pengganti/pencocokan/laporan + seed kategori");
console.log("OK - SCHEMA 10/11: sheet KomentarLaporan(+indukId)/Poling/SuaraPoling/SukaUmpan, data lama utuh");
console.log("OK - SCHEMA 14: sheet StatusWarga/RiwayatStatusLaporan + target komentar + mediaTerhapusAt");

// v0.1.0-beta: QRIS (aktif) + e-wallet digabung ke Transfer.
const metodeSesudah = ss.sheets.MetodePembayaran.data.slice(1)
  .filter(r => String(r[0] || "") !== "");
assert.strictEqual(metodeSesudah.length, 2,
  "tinggal Tunai + Transfer, baris qris/ewallet terhapus");
assert.deepStrictEqual(metodeSesudah.map(r => r[2]), ["tunai", "transfer"]);
const transfer = metodeSesudah.find(r => r[0] === "m2");
assert.strictEqual(transfer[1], "Transfer",
  "nama bawaan Transfer Bank menjadi Transfer");
assert.strictEqual(String(transfer[3]), "1",
  "QRIS lama aktif -> Transfer ikut aktif");
assert.strictEqual(transfer[4],
  "BCA 123456 a.n. Bendahara RT\n" +
  "QRIS: QRIS RT 05 di pos ronda\n" +
  "E-Wallet: DANA 081200000001 a.n. Bendahara",
  "detail qris/ewallet tergabung berlabel, tidak hilang");
assert.strictEqual(
  ss.sheets.ProgramIuran.data[1][9], '["m1","m2"]',
  "metodeIds qris/ewallet diganti transfer + dedupe");
const pb = ss.sheets.Pembayaran.data[1];
assert.strictEqual(pb[5], "m3", "pembayaran historis metodeId utuh");
assert.strictEqual(pb[6], "QRIS", "pembayaran historis metodeNama utuh");
assert.strictEqual(pb[7], "qris", "pembayaran historis metodeJenis utuh");
assert.strictEqual(pb[4], 30000);
console.log("OK - migrasi v0.1.0-beta: QRIS/e-wallet tergabung ke Transfer, pembayaran historis utuh");

// Migrasi idempoten: paksa jalan lagi (versi diturunkan + cache
// dibersihkan) -> detail tidak dobel, baris/program tidak berubah.
sandbox.__props.SCHEMA_VERSION = "4";
sandbox.__cache = {};
const pingUlang = JSON.parse(
  sandbox.doGet({ parameter: { action: "ping" } }).text);
assert.strictEqual(pingUlang.status, "ok");
const metodeUlang = ss.sheets.MetodePembayaran.data.slice(1)
  .filter(r => String(r[0] || "") !== "");
assert.strictEqual(metodeUlang.length, 2, "migrasi ulang tanpa baris baru");
assert.strictEqual(metodeUlang.find(r => r[0] === "m2")[4], transfer[4],
  "detail Transfer tidak dobel saat migrasi ulang");
assert.strictEqual(ss.sheets.ProgramIuran.data[1][9], '["m1","m2"]');
assert.strictEqual(ss.sheets.Pembayaran.data[1][7], "qris");
assert.strictEqual(
  ss.sheets.KK.data[1][ss.sheets.KK.data[0].indexOf("qrKode")],
  kodeQrLama, "migrasi ulang tidak mengganti kode QR KK lama");
assert.strictEqual(ss.sheets.KategoriLaporan.data.slice(1)
  .filter(r => String(r[0] || "") !== "").length, 7,
  "seed kategori tidak dobel saat migrasi ulang");
assert.strictEqual(ss.sheets.Jabatan.data.slice(1)
  .filter(r => r[1] === "Ketua RT").length, 1,
  "rename Ketua RT idempoten, tidak dobel");
assert.ok(!ss.sheets.Jabatan.data.some(r => r[1] === "Admin Utama"),
  "tidak ada lagi jabatan Admin Utama sesudah migrasi");
console.log("OK - migrasi idempoten (termasuk kode QR KK)");

// Migrasi eksplisit SCHEMA 8 -> 9: keadaan v0.6 (sheet SCHEMA 9
// belum ada) -> sheet baru + seed dibuat, data lama utuh.
for (const n of ["JimpitanPengaturan", "KetuaRegu", "JimpitanSesi",
                 "JimpitanCatatan", "PenggantiJabatan",
                 "PencocokanTabungan", "KategoriLaporan",
                 "LaporanLingkungan"])
  delete ss.sheets[n];
sandbox.__props.SCHEMA_VERSION = "8";
sandbox.__cache = {};
const ping89 = JSON.parse(
  sandbox.doGet({ parameter: { action: "ping" } }).text);
assert.strictEqual(ping89.status, "ok");
assert.strictEqual(ping89.serverVersion, "0.1.0-beta");
assert.strictEqual(sandbox.__props.SCHEMA_VERSION, "17");
for (const n of ["JimpitanPengaturan", "KetuaRegu", "JimpitanSesi",
                 "JimpitanCatatan", "PenggantiJabatan",
                 "PencocokanTabungan", "KategoriLaporan",
                 "LaporanLingkungan"])
  assert.ok(ss.sheets[n], "sheet 8->9 " + n);
assert.strictEqual(ss.sheets.KategoriLaporan.data.slice(1)
  .filter(r => String(r[0] || "") !== "").length, 7,
  "kategori seed sesudah 8->9");
assert.strictEqual(ss.sheets.KK.data[1][1], "Keluarga Lama",
  "data KK utuh sesudah 8->9");
assert.strictEqual(
  ss.sheets.KK.data[1][ss.sheets.KK.data[0].indexOf("qrKode")],
  kodeQrLama, "kode QR utuh sesudah 8->9");
assert.strictEqual(ss.sheets.MetodePembayaran.data.slice(1)
  .filter(r => String(r[0] || "") !== "").length, 2,
  "metode tetap Tunai+Transfer sesudah 8->9");
console.log("OK - migrasi SCHEMA 8 -> 9: sheet baru + seed, data lama utuh");

// Migrasi SCHEMA 13 -> 14: komentar lama tanpa target tetap utuh.
ss.sheets.KomentarLaporan.data.push(
  ["kom-lama-1", "lap-lama-1", "w-lama", "Warga Lama",
   "Komentar lama sebelum v0.1.0-beta", "2026-12-01T00:00:00.000Z",
   "ref-kom-lama", "", "", ""]);
sandbox.__props.SCHEMA_VERSION = "13";
sandbox.__cache = {};
const ping1314 = JSON.parse(
  sandbox.doGet({ parameter: { action: "ping" } }).text);
assert.strictEqual(ping1314.status, "ok");
assert.strictEqual(ping1314.serverVersion, "0.1.0-beta");
assert.strictEqual(sandbox.__props.SCHEMA_VERSION, "17");
assert.ok(ss.sheets.Poling.data[0].includes("updatedAt"),
  "kolom updatedAt Poling ditambah migrasi SCHEMA 15");
assert.ok(ss.sheets.KomentarLaporan.data.some(
  r => r[0] === "kom-lama-1" && r[4] === "Komentar lama sebelum v0.1.0-beta"),
  "komentar lama utuh sesudah migrasi SCHEMA 14");
console.log("OK - migrasi SCHEMA 13 -> 17: data lama utuh");

// Sesudah migrasi sekali, ping berikutnya fast-path + cache.
assert.strictEqual(sandbox.__props.SCHEMA_VERSION, "17");
assert.strictEqual(sandbox.__props.RT_ID, "rt-uji-lama", "rtId lama dipertahankan");
const ping1 = JSON.parse(sandbox.doGet({ parameter: { action: "ping" } }).text);
assert.strictEqual(ping1.serverVersion, "0.1.0-beta");
assert.strictEqual(ping1.rtId, "rt-uji-lama");
assert.strictEqual(ping1.wilayah.namaWilayah, "RT 05 / RW 03", "data lama utuh");
counters.format = 0; counters.writes = 0; counters.reads = 0;
const ping2 = JSON.parse(sandbox.doGet({ parameter: { action: "ping" } }).text);
assert.strictEqual(ping2.status, "ok");
assert.strictEqual(counters.format, 0, "ping fast-path tanpa format");
assert.strictEqual(counters.writes, 0, "ping fast-path tanpa tulis");
assert.strictEqual(counters.reads, 0, "ping dari cache bootstrap");
console.log("OK - migrasi v0.1.0-beta: fast-path + cache bootstrap, data lama utuh");
