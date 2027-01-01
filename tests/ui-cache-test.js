// Tes cache UI v0.1.0-beta per profil: data RT/akun lain tidak boleh bocor,
// cache-first beranda/kas/lainnya/laporan + prefetch + metode dua saja.
// Catatan: tes membaca web/index.html (sumber); salinan assets di APK
// disinkronkan saat build, bukan di tes frontend ini.
// Jalankan: node tests/ui-cache-test.js
const fs = require("fs"), vm = require("vm"), assert = require("assert");
const html = fs.readFileSync(__dirname + "/../web/index.html", "utf8");
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
assert.ok(!/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}/.test(html),
  "tidak ada URL /exec tertanam");
assert.match(html, /AbortController/, "timeout API ada");
assert.match(html, /timeout 45 detik/, "pesan timeout jelas");

const store = {};
const elemen = () => ({ style: {}, innerHTML: "", textContent: "", value: "" });
const sandbox = {
  console, setTimeout, clearTimeout, Promise, Date, JSON, Math, Object, Array,
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  },
  document: { getElementById: () => elemen(), querySelectorAll: () => [] },
  window: {}, fetch: () => Promise.reject(new Error("offline"))
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(script, sandbox);

const rtA = { id: "rtA", label: "RT A", url: "x", token: "t",
              profile: { id: "warga1", nama: "Satu", jabatan: [], hakAkses: [] } };
const rtB = { id: "rtB", label: "RT B", url: "y", token: "t",
              profile: { id: "warga1", nama: "Satu", jabatan: [], hakAkses: [] } };
sandbox.state.profiles = [rtA, rtB];
sandbox.simpanCacheProfil(rtA, "beranda", { dashboard: { jumlahKK: 10 } });
assert.strictEqual(sandbox.ambilCacheProfil(rtA, "beranda").dashboard.jumlahKK, 10);
assert.strictEqual(sandbox.ambilCacheProfil(rtB, "beranda"), null,
  "cache RT A tidak tampil di RT B");
// Profil sama, pengguna berganti: cache pemilik lama tidak tampil.
rtA.profile = { id: "warga2", nama: "Dua", jabatan: [], hakAkses: [] };
assert.strictEqual(sandbox.ambilCacheProfil(rtA, "beranda"), null,
  "cache akun lama tidak tampil untuk akun baru");
// Cache dengan profileId asing (mis. hasil salin manual) ditolak.
rtB.cache = { profileId: "rtA", beranda: { dashboard: { jumlahKK: 99 } } };
assert.strictEqual(sandbox.ambilCacheProfil(rtB, "beranda"), null);
sandbox.bersihkanCacheProfil(rtA);
assert.strictEqual(rtA.cache, undefined);
for (const jenis of ['"beranda"', '"kas"', '"lainnya"', '"laporan"',
                     '"tabungan"', '"kegiatan"'])
  assert.ok(html.includes("segarkanLayar(" + jenis),
    "cache-first layar " + jenis);
for (const aksi of ["berandaBootstrap", "kasBootstrap", "lainnyaBootstrap",
                    "laporanBootstrap",
                    "pesertaMap", "tarikanMap", "jadwalkanPrefetch",
                    "skeletonHtml", "layarDimuat"])
  assert.ok(html.includes(aksi), "cache-first ada: " + aksi);
assert.ok(html.includes('"kegiatan", "laporan", "lainnya"'),
  "prefetch memuat laporan seperti layar lain");
assert.match(html, /WargaKu v0\.1\.0-beta/, "versi UI 0.1.0-beta");
assert.match(html, /tarikanCache/, "cache tarikan per program");
assert.match(html, /pesertaCache/, "cache peserta per program");
assert.match(html, /fcmTerdaftar/, "registrasi token FCM di-throttle");
// Metode hanya Tunai + Transfer; historis qris/ewallet dilabeli.
assert.strictEqual(sandbox.labelMetodeBayar(
  { metodeJenis: "qris", metodeNama: "QRIS" }), "Transfer (QRIS)");
assert.strictEqual(sandbox.labelMetodeBayar(
  { metodeJenis: "ewallet", metodeNama: "DANA" }), "Transfer (E-Wallet)");
assert.strictEqual(sandbox.labelMetodeBayar(
  { metodeJenis: "transfer", metodeNama: "BCA" }), "Transfer");
const dua = sandbox.metodePengaturan([
  { id: "m3", nama: "QRIS", jenis: "qris", aktif: 1 },
  { id: "m4", nama: "Arisan", jenis: "lainnya", aktif: 1 }]);
assert.strictEqual(dua.length, 2, "pengaturan metode tepat dua");
assert.strictEqual(dua.map(m => m.jenis).join(","), "tunai,transfer");
assert.strictEqual(String(dua[0].aktif), "1", "Tunai default aktif");
assert.strictEqual(String(dua[1].aktif), "0",
  "Transfer bisa mati/default mati");
assert.match(sandbox.skeletonHtml("Memuat kas…"), /skeleton/,
  "skeleton jelas bila belum ada data");
assert.match(sandbox.indikatorSegar(true), /memperbarui dari server/,
  "indikator menyegarkan non-blokir");
// Prefetch tidak jalan sebelum login.
sandbox.state.profiles = [{ id: "rtX", url: "x", token: "", profile: null }];
sandbox.state.activeId = "rtX";
assert.strictEqual(sandbox.jadwalkanPrefetch(), null,
  "prefetch tidak jalan bila belum login");
// Cache laporan lingkungan juga terikat profil + pemilik akun.
const rtC = { id: "rtC", label: "RT C", url: "z", token: "t",
              profile: { id: "warga1", nama: "Satu", jabatan: [],
                hakAkses: [] } };
const rtD = { id: "rtD", label: "RT D", url: "w", token: "t",
              profile: { id: "warga1", nama: "Satu", jabatan: [],
                hakAkses: [] } };
sandbox.simpanCacheProfil(rtC, "laporan",
  { laporan: [{ id: "lap1", lokasi: "Gang Melati" }] });
assert.strictEqual(
  sandbox.ambilCacheProfil(rtC, "laporan").laporan[0].lokasi,
  "Gang Melati");
assert.strictEqual(sandbox.ambilCacheProfil(rtD, "laporan"), null,
  "cache laporan RT C tidak tampil di RT D");
console.log("OK - cache UI terikat profil RT + pemilik akun, tidak bocor " +
  "antar RT (termasuk laporan); metode dua saja + label historis");
process.exit(0);
