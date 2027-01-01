// Mock Apps Script untuk server/WargaKu-Relay.gs.
// Jalankan: node tests/relay-test.js
const fs = require("fs"), vm = require("vm"), crypto = require("crypto"),
      assert = require("assert");

class Range {
  constructor(sh, r, c, nr, nc) { Object.assign(this, { sh, r, c, nr, nc }); }
  getValues() { const out = [];
    for (let i = 0; i < this.nr; i++) { const row = [];
      for (let j = 0; j < this.nc; j++)
        row.push((this.sh.data[this.r - 1 + i] || [])[this.c - 1 + j] ?? "");
      out.push(row); } return out; }
  setValues(vals) { vals.forEach((row, i) => row.forEach((v, j) => {
      const r = this.r - 1 + i, c = this.c - 1 + j;
      while (this.sh.data.length <= r) this.sh.data.push([]);
      this.sh.data[r][c] = v; })); return this; }
  setValue(v) { return this.setValues([[v]]); }
  setFontWeight() { return this; }
  setNumberFormat() { return this; }
}
class Sheet {
  constructor(name) { this.name = name; this.data = []; }
  getRange(r, c, nr = 1, nc = 1) { return new Range(this, r, c, nr, nc); }
  getLastRow() { let n = this.data.length;
    while (n && !this.data[n - 1].join("")) n--; return n; }
  getMaxRows() { return Math.max(1000, this.data.length); }
  appendRow(row) { this.data.push(row.slice()); }
  getRangeList() { return { setNumberFormat() {} }; }
  deleteRow(n) { this.data.splice(n - 1, 1); }
  setFrozenRows() {}
}
class Spreadsheet {
  constructor() { this.sheets = {}; }
  getSheetByName(n) { return this.sheets[n] || null; }
  insertSheet(n) { return (this.sheets[n] = new Sheet(n)); }
  getUrl() { return "https://example.invalid/relay"; }
}
const ss = new Spreadsheet();
let uuidCounter = 0;
const fcmCalls = [];
let fcmMode = "ok"; // ok | unregistered
const sandbox = {
  console, Logger: { log() {} },
  SpreadsheetApp: { getActiveSpreadsheet: () => ss },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  ContentService: { MimeType: { JSON: "json" },
    createTextOutput: t => ({ text: t, setMimeType() { return this; } }) },
  ScriptApp: { getOAuthToken: () => "oauth-token-uji" },
  UrlFetchApp: { fetch: (url, opts) => {
    fcmCalls.push({ url, opts, payload: JSON.parse(opts.payload) });
    if (fcmMode === "unregistered") {
      return { getResponseCode: () => 404,
        getContentText: () => JSON.stringify({ error: {
          status: "UNREGISTERED",
          message: "Requested entity was not found." } }) };
    }
    return { getResponseCode: () => 200,
      getContentText: () => JSON.stringify({
        name: "projects/wargaku-2027/messages/1" }) };
  } },
  Utilities: {
    DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" },
    getUuid: () => "uuid-" + (++uuidCounter),
    computeDigest: (alg, s) => [...crypto.createHash("sha256").update(s).digest()]
      .map(b => b > 127 ? b - 256 : b),
    formatDate: (d, tz, fmt) => d.toISOString().slice(0, 10)
  }
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(__dirname + "/../server/WargaKu-Relay.gs", "utf8"), sandbox);
const post = p => JSON.parse(sandbox.doPost(
  { postData: { contents: JSON.stringify(p) } }).text);
const rows = n => ss.sheets[n].data.slice(1)
  .filter(r => String(r[0] || "") !== "");
let passed = 0;
function ok(name, fn) { fn(); passed++; console.log("OK -", name); }

const KUNCI_A = "kunci-acak-rt-a-0123456789abcdef";
const KUNCI_B = "kunci-acak-rt-b-0123456789abcdef";

ok("relay ping + setup sheet registry", () => {
  assert.strictEqual(sandbox.setup(), "OK");
  for (const n of ["RT", "Token", "AuditKirim"])
    assert.ok(ss.sheets[n], "sheet " + n);
  const ping = JSON.parse(sandbox.doGet({}).text);
  assert.strictEqual(ping.status, "ok");
  assert.strictEqual(ping.app, "WargaKu Relay");
});

ok("daftarRT: kunci disimpan hash, ambil alih ditolak", () => {
  const r = post({ action: "daftarRT", rtId: "rt-a",
    namaWilayah: "RT 05", kunci: KUNCI_A });
  assert.strictEqual(r.status, "ok", JSON.stringify(r));
  assert.strictEqual(r.baru, true);
  const row = rows("RT").find(x => x[0] === "rt-a");
  assert.ok(row[2] && row[2] !== KUNCI_A, "kunci tidak teks biasa");
  assert.strictEqual(row[2],
    crypto.createHash("sha256").update(KUNCI_A).digest("hex"));
  // Daftar ulang kunci sama = ok; kunci lain = ditolak.
  assert.strictEqual(post({ action: "daftarRT", rtId: "rt-a",
    namaWilayah: "RT 05 RW 01", kunci: KUNCI_A }).status, "ok");
  const ambil = post({ action: "daftarRT", rtId: "rt-a",
    namaWilayah: "Penyerang", kunci: "kunci-penyerang-0123456789" });
  assert.strictEqual(ambil.status, "error");
  assert.strictEqual(ambil.code, "KUNCI_SALAH");
  assert.strictEqual(post({ action: "daftarRT", rtId: "rt-lemah",
    kunci: "pendek" }).code, "KUNCI_LEMAH");
  assert.strictEqual(post({ action: "daftarRT", rtId: "rt-b",
    namaWilayah: "RT 06", kunci: KUNCI_B }).status, "ok");
});

ok("daftarToken + kunci salah ditolak + RT tak terdaftar", () => {
  assert.strictEqual(post({ action: "daftarToken", rtId: "rt-a",
    kunci: "salah-salah-salah-salah",
    tokens: [{ wargaId: "w1", token: "tok-1" }] }).code, "KUNCI_SALAH");
  assert.strictEqual(post({ action: "daftarToken", rtId: "rt-asing",
    kunci: KUNCI_A, tokens: [] }).code, "RT_TIDAK_TERDAFTAR");
  const r = post({ action: "daftarToken", rtId: "rt-a",
    kunci: KUNCI_A, tokens: [
      { wargaId: "w1", token: "tok-1", platform: "android" },
      { wargaId: "w2", token: "tok-2", platform: "android" }] });
  assert.strictEqual(r.status, "ok", JSON.stringify(r));
  assert.strictEqual(r.terdaftar, 2);
  assert.strictEqual(post({ action: "daftarToken", rtId: "rt-b",
    kunci: KUNCI_B,
    tokens: [{ wargaId: "w9", token: "tok-9" }] }).status, "ok");
  // Token berputar: w1 token baru -> token lama nonaktif.
  assert.strictEqual(post({ action: "daftarToken", rtId: "rt-a",
    kunci: KUNCI_A,
    tokens: [{ wargaId: "w1", token: "tok-1b" }] }).status, "ok");
  const tok1 = rows("Token").find(x => x[3] === "tok-1");
  assert.strictEqual(String(tok1[5]), "0", "token lama w1 nonaktif");
});

ok("kirim: payload FCM v1 benar, penerima eksplisit saja", () => {
  fcmCalls.length = 0;
  const r = post({ action: "kirim", rtId: "rt-a", kunci: KUNCI_A,
    judul: "RT 05 — Kegiatan baru", isi: "Kerja bakti besok.",
    data: { menu: "kegiatan", rtId: "rt-a" },
    penerimaWargaIds: ["w1", "w2", "w1"] });
  assert.strictEqual(r.status, "ok", JSON.stringify(r));
  assert.strictEqual(r.terkirim, 2);
  assert.strictEqual(r.penerima, 2, "penerima didedupe");
  assert.strictEqual(fcmCalls.length, 2);
  const call = fcmCalls[0];
  assert.strictEqual(call.url,
    "https://fcm.googleapis.com/v1/projects/wargaku-2027/messages:send");
  assert.strictEqual(call.opts.headers.Authorization,
    "Bearer oauth-token-uji");
  assert.strictEqual(call.payload.message.notification.title,
    "RT 05 — Kegiatan baru");
  assert.strictEqual(call.payload.message.notification.body,
    "Kerja bakti besok.");
  assert.deepStrictEqual(call.payload.message.data,
    { menu: "kegiatan", rtId: "rt-a" });
  assert.strictEqual(call.payload.message.android.priority, "HIGH");
  assert.ok(["tok-1b", "tok-2"].includes(call.payload.message.token));
  assert.ok(!JSON.stringify(call.payload).includes(KUNCI_A),
    "kunci tidak ikut payload FCM");
  const audit = rows("AuditKirim").slice(-1)[0];
  assert.strictEqual(audit[2], "rt-a");
  assert.strictEqual(audit[5], 2);
  assert.strictEqual(audit[6], 2);
});

ok("kirim: penerima kosong (broadcast) ditolak, kunci salah ditolak", () => {
  fcmCalls.length = 0;
  const kosong = post({ action: "kirim", rtId: "rt-a", kunci: KUNCI_A,
    judul: "Halo", isi: "Semua", penerimaWargaIds: [] });
  assert.strictEqual(kosong.status, "error");
  assert.strictEqual(kosong.code, "PENERIMA_KOSONG");
  const tanpa = post({ action: "kirim", rtId: "rt-a", kunci: KUNCI_A,
    judul: "Halo", isi: "Semua" });
  assert.strictEqual(tanpa.code, "PENERIMA_KOSONG");
  assert.strictEqual(post({ action: "kirim", rtId: "rt-a",
    kunci: "kunci-salah-0123456789", judul: "Halo", isi: "Isi",
    penerimaWargaIds: ["w1"] }).code, "KUNCI_SALAH");
  assert.strictEqual(fcmCalls.length, 0, "tidak ada FCM terkirim");
});

ok("kirim: penerima RT lain ditolak (isolasi antar-RT)", () => {
  fcmCalls.length = 0;
  const r = post({ action: "kirim", rtId: "rt-a", kunci: KUNCI_A,
    judul: "Halo", isi: "Isi", data: { menu: "beranda" },
    penerimaWargaIds: ["w9"] }); // w9 milik rt-b
  assert.strictEqual(r.status, "error");
  assert.strictEqual(r.code, "PENERIMA_RT_LAIN");
  assert.strictEqual(fcmCalls.length, 0, "token RT lain tidak dikirimi");
  // Campuran valid + RT lain: seluruh kiriman ditolak.
  const campur = post({ action: "kirim", rtId: "rt-a", kunci: KUNCI_A,
    judul: "Halo", isi: "Isi", penerimaWargaIds: ["w1", "w9"] });
  assert.strictEqual(campur.code, "PENERIMA_RT_LAIN");
  assert.strictEqual(fcmCalls.length, 0);
  // Penerima tak dikenal sama sekali: dilewati, bukan error.
  const asing = post({ action: "kirim", rtId: "rt-a", kunci: KUNCI_A,
    judul: "Halo", isi: "Isi", penerimaWargaIds: ["w-asing"] });
  assert.strictEqual(asing.status, "ok");
  assert.strictEqual(asing.terkirim, 0);
  assert.strictEqual(asing.tanpaToken, 1);
});

ok("cabutToken: hanya token RT sendiri", () => {
  const r = post({ action: "cabutToken", rtId: "rt-a", kunci: KUNCI_A,
    wargaIds: ["w2", "w9"] });
  assert.strictEqual(r.status, "ok");
  assert.strictEqual(r.dicabut, 1, "w9 milik rt-b tidak ikut dicabut");
  const tok9 = rows("Token").find(x => x[3] === "tok-9");
  assert.strictEqual(String(tok9[5]), "1");
  fcmCalls.length = 0;
  const kirim = post({ action: "kirim", rtId: "rt-a", kunci: KUNCI_A,
    judul: "Halo", isi: "Isi", penerimaWargaIds: ["w2"] });
  assert.strictEqual(kirim.terkirim, 0, "token tercabut tidak dikirimi");
  assert.strictEqual(fcmCalls.length, 0);
});

ok("token UNREGISTERED dibersihkan nonaktif", () => {
  fcmMode = "unregistered";
  const r = post({ action: "kirim", rtId: "rt-a", kunci: KUNCI_A,
    judul: "Halo", isi: "Isi", penerimaWargaIds: ["w1"] });
  fcmMode = "ok";
  assert.strictEqual(r.status, "ok", JSON.stringify(r));
  assert.strictEqual(r.terkirim, 0);
  assert.strictEqual(r.tokenMati, 1);
  const tok = rows("Token").find(x => x[3] === "tok-1b");
  assert.strictEqual(String(tok[5]), "0", "token mati dinonaktifkan");
});

ok("rate limit per RT: 60 kirim/jam + 500 penerima/hari", () => {
  // rt-b masih segar: penerima >500 dalam sehari ditolak.
  const banyak = Array.from({ length: 501 }, (_, i) => "wx" + i);
  const r = post({ action: "kirim", rtId: "rt-b", kunci: KUNCI_B,
    judul: "Halo", isi: "Isi", penerimaWargaIds: banyak });
  assert.strictEqual(r.status, "error");
  assert.strictEqual(r.code, "RATE_LIMIT");
  // Paksa hitungan kirim rt-a ke batas lewat sheet, lalu kirim lagi.
  const rtRow = ss.sheets.RT.data.find(x => x[0] === "rt-a");
  const header = ss.sheets.RT.data[0];
  rtRow[header.indexOf("rateWindowStart")] = new Date().toISOString();
  rtRow[header.indexOf("rateKirimCount")] = 60;
  const r2 = post({ action: "kirim", rtId: "rt-a", kunci: KUNCI_A,
    judul: "Halo", isi: "Isi", penerimaWargaIds: ["w-asing"] });
  assert.strictEqual(r2.code, "RATE_LIMIT");
  assert.ok(rows("AuditKirim").some(x =>
    String(x[8]).includes("rate limit")), "rate limit diaudit");
  // Jendela lewat sejam: boleh lagi.
  rtRow[header.indexOf("rateWindowStart")] =
    new Date(Date.now() - 3700000).toISOString();
  const r3 = post({ action: "kirim", rtId: "rt-a", kunci: KUNCI_A,
    judul: "Halo", isi: "Isi", penerimaWargaIds: ["w-asing"] });
  assert.strictEqual(r3.status, "ok", JSON.stringify(r3));
});


/* ===== Regresi audit: token multi-RT, channel, dedupe, chunk ===== */
const KUNCI_C = "kunci-acak-rt-c-0123456789abcdef";
const KUNCI_D = "kunci-acak-rt-d-0123456789abcdef";

ok("regresi audit: token sama di dua RT tetap dua baris + channel warga_ku", () => {
  assert.strictEqual(post({ action: "daftarRT", rtId: "rt-c",
    namaWilayah: "RT C", kunci: KUNCI_C }).status, "ok");
  assert.strictEqual(post({ action: "daftarRT", rtId: "rt-d",
    namaWilayah: "RT D", kunci: KUNCI_D }).status, "ok");
  assert.strictEqual(post({ action: "daftarToken", rtId: "rt-c",
    kunci: KUNCI_C,
    tokens: [{ wargaId: "wc1", token: "tok-sama" }] }).status, "ok");
  assert.strictEqual(post({ action: "daftarToken", rtId: "rt-d",
    kunci: KUNCI_D,
    tokens: [{ wargaId: "wd1", token: "tok-sama" }] }).status, "ok");
  const sama = rows("Token").filter(x => x[3] === "tok-sama");
  assert.strictEqual(sama.length, 2, "satu baris per RT");
  assert.ok(sama.every(x => String(x[5]) === "1"),
    "kedua RT aktif, tidak saling mencuri token");
  fcmCalls.length = 0;
  const kirimC = post({ action: "kirim", rtId: "rt-c", kunci: KUNCI_C,
    judul: "Halo C", isi: "Isi C", data: { menu: "beranda" },
    penerimaWargaIds: ["wc1"] });
  assert.strictEqual(kirimC.terkirim, 1, JSON.stringify(kirimC));
  assert.strictEqual(fcmCalls.length, 1);
  assert.strictEqual(
    fcmCalls[0].payload.message.android.notification.channel_id,
    "warga_ku", "channel sama dengan native/manifest");
  assert.strictEqual(fcmCalls[0].payload.message.data.rtId, "rt-c");
  fcmCalls.length = 0;
  const kirimD = post({ action: "kirim", rtId: "rt-d", kunci: KUNCI_D,
    judul: "Halo D", isi: "Isi D", data: { menu: "beranda" },
    penerimaWargaIds: ["wd1"] });
  assert.strictEqual(kirimD.terkirim, 1, JSON.stringify(kirimD));
  assert.strictEqual(fcmCalls[0].payload.message.data.rtId, "rt-d");
});

ok("regresi audit: cabut token hanya RT terkait, token sama RT lain tetap aktif", () => {
  const cabut = post({ action: "cabutToken", rtId: "rt-c",
    kunci: KUNCI_C, tokens: ["tok-sama"] });
  assert.strictEqual(cabut.status, "ok", JSON.stringify(cabut));
  assert.strictEqual(cabut.dicabut, 1);
  const sama = rows("Token").filter(x => x[3] === "tok-sama");
  assert.strictEqual(String(sama.find(x => x[1] === "rt-c")[5]), "0");
  assert.strictEqual(String(sama.find(x => x[1] === "rt-d")[5]), "1",
    "RT lain tidak ikut tercabut");
  fcmCalls.length = 0;
  assert.strictEqual(post({ action: "kirim", rtId: "rt-d",
    kunci: KUNCI_D, judul: "Masih jalan", isi: "Isi",
    penerimaWargaIds: ["wd1"] }).terkirim, 1);
  assert.strictEqual(fcmCalls.length, 1);
});

ok("regresi audit: baris token dobel dalam satu RT dikirim sekali", () => {
  assert.strictEqual(post({ action: "daftarToken", rtId: "rt-c",
    kunci: KUNCI_C,
    tokens: [{ wargaId: "wc2", token: "tok-dobel" },
             { wargaId: "wc3", token: "tok-dobel" }] }).status, "ok");
  // Simulasikan baris dobel lama langsung di sheet.
  ss.sheets.Token.appendRow(["token-dobel-lama", "rt-c", "wc3",
    "tok-dobel", "android", "1", new Date().toISOString()]);
  fcmCalls.length = 0;
  const r = post({ action: "kirim", rtId: "rt-c", kunci: KUNCI_C,
    judul: "Dobel", isi: "Isi", penerimaWargaIds: ["wc2", "wc3"] });
  assert.strictEqual(r.status, "ok", JSON.stringify(r));
  assert.strictEqual(r.terkirim, 1, "token sama hanya sekali");
  assert.strictEqual(fcmCalls.length, 1);
});

ok("regresi audit: sinkron/cabut token chunk besar dan kirim >100 penerima", () => {
  const KUNCI_E = "kunci-acak-rt-e-0123456789abcdef";
  assert.strictEqual(post({ action: "daftarRT", rtId: "rt-e",
    namaWilayah: "RT E", kunci: KUNCI_E }).status, "ok");
  const tokens = Array.from({ length: 250 }, (_, i) => ({
    wargaId: "we" + i, token: "tok-e-" + i }));
  const daftar = post({ action: "daftarToken", rtId: "rt-e",
    kunci: KUNCI_E, tokens });
  assert.strictEqual(daftar.status, "ok", JSON.stringify(daftar));
  assert.strictEqual(daftar.terdaftar, 250);
  assert.strictEqual(rows("Token").filter(x =>
    x[1] === "rt-e" && String(x[5]) === "1").length, 250);
  fcmCalls.length = 0;
  const kirim = post({ action: "kirim", rtId: "rt-e", kunci: KUNCI_E,
    judul: "Chunk", isi: "Isi",
    penerimaWargaIds: tokens.slice(0, 150).map(t => t.wargaId) });
  assert.strictEqual(kirim.status, "ok", JSON.stringify(kirim));
  assert.strictEqual(kirim.terkirim, 150);
  assert.strictEqual(fcmCalls.length, 150);
  const cabut = post({ action: "cabutToken", rtId: "rt-e",
    kunci: KUNCI_E, tokens: tokens.map(t => t.token) });
  assert.strictEqual(cabut.dicabut, 250);
  assert.strictEqual(rows("Token").filter(x =>
    x[1] === "rt-e" && String(x[5]) === "1").length, 0);
});

ok("regresi audit: daftarToken menolak >1000 token per sinkronisasi", () => {
  const tokens = Array.from({ length: 1001 }, (_, i) => ({
    wargaId: "wx" + i, token: "tok-x-" + i }));
  const r = post({ action: "daftarToken", rtId: "rt-c",
    kunci: KUNCI_C, tokens });
  assert.strictEqual(r.status, "error");
  assert.strictEqual(r.code, "TOKEN_TERLALU_BANYAK");
});


console.log("\nSemua " + passed + " kelompok tes relay lolos.");
