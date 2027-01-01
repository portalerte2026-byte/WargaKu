// Mock Apps Script untuk menguji server/Code.gs WargaKu secara lokal.
// Jalankan: node tests/mock-test.js
const fs = require("fs"), vm = require("vm"), crypto = require("crypto"),
      assert = require("assert");

const counters = { format: 0, writes: 0, reads: 0 };
class Range {
  constructor(sh, r, c, nr, nc) { Object.assign(this, { sh, r, c, nr, nc }); }
  getValues() { counters.reads++;
    const out = [];
    for (let i = 0; i < this.nr; i++) {
      const row = [];
      for (let j = 0; j < this.nc; j++)
        row.push((this.sh.data[this.r - 1 + i] || [])[this.c - 1 + j] ?? "");
      out.push(row);
    }
    return out;
  }
  setValues(vals) { counters.writes++;
    vals.forEach((row, i) => row.forEach((v, j) => {
      const r = this.r - 1 + i, c = this.c - 1 + j;
      while (this.sh.data.length <= r) this.sh.data.push([]);
      this.sh.data[r][c] = v;
    }));
    return this;
  }
  setValue(v) { return this.setValues([[v]]); }
  setFontWeight() { counters.format++; return this; }
  setNumberFormat() { counters.format++; return this; }
}
class Sheet {
  constructor(name) { this.name = name; this.data = []; }
  getRange(r, c, nr = 1, nc = 1) { return new Range(this, r, c, nr, nc); }
  getLastRow() { let n = this.data.length; while (n && !this.data[n - 1].join("")) n--; return n; }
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
let uuidCounter = 0;
const relayCalls = [];
let relayGagal = false;
const sandbox = {
  console, Logger: { log: (...a) => console.log("[gs]", ...a) },
  SpreadsheetApp: { getActiveSpreadsheet: () => ss },
  PropertiesService: { getScriptProperties: () => ({
    getProperty: k => (sandbox.__props[k] ?? null),
    setProperty: (k, v) => { sandbox.__props[k] = String(v); } }) },
  CacheService: { getScriptCache: () => ({
    get: k => (sandbox.__cache[k] ?? null),
    put: (k, v) => { sandbox.__cache[k] = v; },
    remove: k => { delete sandbox.__cache[k]; } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  ContentService: { MimeType: { JSON: "json" }, createTextOutput: t => ({
    text: t, setMimeType() { return this; } }) },
  DriveApp: (() => {
    const files = {}, folders = {};
    function folder(name, parent) {
      const key = (parent ? parent.__key + "/" : "") + name;
      if (!folders[key]) folders[key] = { __key: key, __name: name,
        getName: () => name,
        getFoldersByName: n => { const f = folders[key + "/" + n];
          return { hasNext: () => !!f, next: () => f }; },
        createFolder: n => folder(n, folders[key]),
        createFile: (blob) => {
          const id = "drive-" + (Object.keys(files).length + 1);
          const file = { __id: id, __trashed: false, __sharing: "",
            getId: () => id, getName: () => blob.__name,
            getUrl: () => "https://drive.example/" + id,
            setSharing: (a, b) => { file.__sharing = a + "/" + b; },
            setTrashed: v => { file.__trashed = !!v; } };
          files[id] = file; return file;
        } };
      return folders[key];
    }
    const root = folder("__root", null);
    return { __files: files,
      Access: { ANYONE_WITH_LINK: "ANYONE_WITH_LINK" },
      Permission: { VIEW: "VIEW" },
      getRootFolder: () => root,
      getFoldersByName: n => root.getFoldersByName(n),
      createFolder: n => root.createFolder(n),
      getFileById: id => files[id] };
  })(),
  ScriptApp: (() => {
    const triggers = [];
    return { __triggers: triggers,
      getProjectTriggers: () => triggers.slice(),
      newTrigger: (handler) => {
        const t = { getHandlerFunction: () => handler, __hour: null };
        const builder = { timeBased: () => builder,
          everyDays: () => builder,
          atHour: (h) => { t.__hour = h; return builder; },
          create: () => { triggers.push(t); return t; } };
        return builder;
      } };
  })(),
  UrlFetchApp: { fetch: (url, opts) => {
    const payload = JSON.parse(opts.payload);
    relayCalls.push({ url, payload });
    if (relayGagal) throw new Error("relay tidak terjangkau (mock)");
    const hasil = { status: "ok" };
    if (payload.action === "kirim")
      hasil.terkirim = (payload.penerimaWargaIds || []).length;
    if (payload.action === "daftarToken")
      hasil.terdaftar = (payload.tokens || []).length;
    if (payload.action === "cabutToken") hasil.dicabut = 1;
    return { getResponseCode: () => 200,
      getContentText: () => JSON.stringify(hasil) };
  } },
  Utilities: {
    base64Decode: b64 => [...Buffer.from(String(b64), "base64")],
    newBlob: (bytes, mime, name) => ({ __bytes: bytes, __mime: mime,
      __name: name, setName(n) { this.__name = n; return this; } }),
    DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" },
    getUuid: () => "uuid-" + (++uuidCounter) + "-" + crypto.randomUUID(),
    computeDigest: (alg, s) => [...crypto.createHash("sha256").update(s).digest()]
      .map(b => b > 127 ? b - 256 : b),
    formatDate: (d, tz, fmt) => d.toISOString().slice(0, 10)
  }
};
sandbox.__props = {}; sandbox.__cache = {};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(__dirname + "/../server/Code.gs", "utf8"), sandbox);

const post = p => JSON.parse(sandbox.doPost({ postData: { contents: JSON.stringify(p) } }).text);
const get = a => JSON.parse(sandbox.doGet({ parameter: { action: a } }).text);
let passed = 0;
function ok(name, fn) { fn(); passed++; console.log("OK -", name); }

// 1. setup otomatis: sheet, header, jabatan contoh, metode pembayaran
ok("setup membuat sheet + kolom + data awal", () => {
  sandbox.setup();
  for (const n of ["Pengaturan", "Jabatan", "KK", "Warga", "Perangkat",
                   "Sesi", "MetodePembayaran", "Audit"])
    assert.ok(ss.sheets[n], "sheet " + n);
  assert.strictEqual(ss.sheets.Warga.data[0][2], "hp");
  const jabatan = ss.sheets.Jabatan.data.slice(1).map(r => r[1]);
  assert.deepStrictEqual(jabatan, ["Ketua RT"],
    "jabatan bawaan hanya Ketua RT");
  assert.strictEqual(JSON.parse(ss.sheets.Jabatan.data[1][2]).length, 8,
    "Ketua RT memegang semua hak");
  assert.strictEqual(ss.sheets.Jabatan.data[1][3], 1, "urutan Ketua RT 1");
  for (const n of ["ProgramIuran", "ProgramTabungan"])
    assert.strictEqual((ss.sheets[n] ? ss.sheets[n].data.length : 1), 1,
      "tidak ada program bawaan " + n);
  const metode = ss.sheets.MetodePembayaran.data.slice(1);
  assert.strictEqual(metode.length, 2,
    "v0.1.0-beta seed metode hanya Tunai + Transfer");
  assert.strictEqual(metode.find(m => m[1] === "Tunai")[3], "1");
  assert.strictEqual(metode.find(m => m[1] === "Transfer")[3], "0",
    "transfer nonaktif sebagai bawaan");
  assert.ok(!metode.some(m => ["qris", "ewallet"].includes(m[2])),
    "tidak ada seed QRIS/e-wallet");
});

// 2. ping publik: wilayah + hasAdmin false, tanpa data warga
ok("ping/bootstrap publik aman", () => {
  const p = get("ping");
  assert.strictEqual(p.status, "ok");
  assert.strictEqual(p.app, "WargaKu");
  assert.strictEqual(p.hasAdmin, false);
  assert.ok(p.wilayah.namaWilayah);
  assert.strictEqual(p.warga, undefined);
});

// 3. admin pertama + nomor HP berawalan 0 tersimpan utuh
let admin;
ok("daftar Ketua RT pertama", () => {
  admin = post({ action: "registerAdmin", nama: "Portal", hp: "0812-0000-0001",
                 pin: "123456", namaWilayah: "RT 05 / RW 03", noRumah: "05" });
  assert.strictEqual(admin.status, "ok", JSON.stringify(admin));
  assert.strictEqual(admin.profile.isAdminUtama, true);
  assert.strictEqual(admin.profile.hp, "081200000001");
  assert.ok(admin.profile.hakAkses.includes("kelola_jabatan"));
  assert.strictEqual(admin.wilayah.namaWilayah, "RT 05 / RW 03");
  const row = ss.sheets.Warga.data[1];
  assert.strictEqual(String(row[2]), "081200000001", "nol depan HP utuh");
  assert.notStrictEqual(row[3], "123456", "PIN tidak disimpan teks biasa");
  assert.ok(row[4], "salt PIN ada");
});

// 4. admin kedua ditolak
ok("Ketua RT hanya bisa sekali", () => {
  const r = post({ action: "registerAdmin", nama: "Orang Lain",
                   hp: "081200000099", pin: "111111" });
  assert.strictEqual(r.status, "error");
  assert.match(r.message, /sudah terdaftar/);
  assert.strictEqual(get("ping").hasAdmin, true);
});

// 4b. jabatan selain Ketua RT dibuat sendiri pengurus; Ketua RT terkunci
ok("jabatan bawaan hanya Ketua RT, lain dibuat pengurus", () => {
  const me = post({ action: "me", sessionToken: admin.sessionToken });
  assert.ok(me.profile.jabatan.some(j => j.nama === "Ketua RT"),
    "pendaftar pertama memegang jabatan Ketua RT");
  const awal = post({ action: "listJabatan",
    sessionToken: admin.sessionToken }).jabatan;
  assert.deepStrictEqual(awal.map(j => j.nama), ["Ketua RT"]);
  const ketua = awal[0];
  assert.strictEqual(post({ action: "deleteJabatan",
    sessionToken: admin.sessionToken, id: ketua.id }).status, "error",
    "Ketua RT tidak bisa dihapus");
  assert.strictEqual(post({ action: "saveJabatan",
    sessionToken: admin.sessionToken, id: ketua.id, nama: "Diganti",
    hakAkses: [] }).status, "ok");
  const sesudah = post({ action: "listJabatan",
    sessionToken: admin.sessionToken }).jabatan[0];
  assert.strictEqual(sesudah.nama, "Ketua RT",
    "nama Ketua RT tidak bisa diganti");
  assert.strictEqual(sesudah.hakAkses.length, 8,
    "hak Ketua RT tidak bisa dikurangi");
  for (const nama of ["Ketua RT", "Admin Utama", "Ketua"])
    assert.strictEqual(post({ action: "saveJabatan",
      sessionToken: admin.sessionToken, nama, hakAkses: [] }).status,
      "error", "nama " + nama + " tidak bisa dipakai jabatan lain");
  // Pengurus membuat jabatan lain sendiri sesuai kebutuhan RT.
  for (const [nama, hak, urutan] of [
      ["Bendahara", ["kelola_kas", "kelola_tabungan"], 2],
      ["Sekretaris", ["kelola_warga", "kelola_kegiatan"], 3],
      ["Wakil Ketua RT", ["kelola_warga", "kelola_kegiatan", "kelola_laporan"], 4],
      ["Seksi Keamanan", ["kelola_ronda", "kelola_laporan"], 5]])
    assert.strictEqual(post({ action: "saveJabatan",
      sessionToken: admin.sessionToken, nama, hakAkses: hak,
      urutan }).status, "ok", "buat jabatan " + nama);
});

// 5. warga daftar -> menunggu, belum bisa login/lihat data
let budiReg;
ok("warga daftar menunggu persetujuan", () => {
  budiReg = post({ action: "registerWarga", nama: "Budi", hp: "+6281200000002",
                   pin: "222222", alamat: "Gang 1", noRumah: "07" });
  assert.strictEqual(budiReg.status, "ok");
  assert.strictEqual(budiReg.menunggu, true);
  const login = post({ action: "login", hp: "081200000002", pin: "222222" });
  assert.strictEqual(login.status, "error");
  assert.match(login.message, /menunggu persetujuan/);
  const tanpaSesi = post({ action: "listWarga" });
  assert.strictEqual(tanpaSesi.status, "error");
  const dup = post({ action: "registerWarga", nama: "Budi Lagi",
                     hp: "081200000002", pin: "333333" });
  assert.strictEqual(dup.status, "error", "HP dobel ditolak");
});

// 6. PIN salah + kunci setelah 5x gagal (admin)
ok("PIN salah ditolak", () => {
  const r = post({ action: "login", hp: "081200000001", pin: "999999" });
  assert.strictEqual(r.status, "error");
  assert.match(r.message, /PIN salah/);
});

// 7. admin melihat daftar + menyetujui Budi
let budiId, budi;
ok("admin menyetujui warga, lalu warga bisa login", () => {
  const list = post({ action: "listWarga", sessionToken: admin.sessionToken });
  assert.strictEqual(list.status, "ok");
  const b = list.warga.find(w => w.nama === "Budi");
  assert.ok(b && b.status === "menunggu");
  assert.strictEqual(b.hp, "081200000002");
  budiId = b.id;
  assert.strictEqual(post({ action: "approveWarga",
    sessionToken: admin.sessionToken, wargaId: budiId }).status, "ok");
  budi = post({ action: "login", hp: "081200000002", pin: "222222" });
  assert.strictEqual(budi.status, "ok", JSON.stringify(budi));
  assert.deepStrictEqual(budi.profile.hakAkses, []);
});

// 8. hak akses: warga biasa tidak bisa kelola; bendahara hanya kas/tabungan
ok("hak akses jabatan ditegakkan di server", () => {
  for (const a of ["listWarga", "listKK", "saveJabatan", "updatePengaturan"]) {
    const r = post({ action: a, sessionToken: budi.sessionToken,
                     nama: "X", namaWilayah: "Y" });
    assert.strictEqual(r.status, "error", a + " harus ditolak: " + JSON.stringify(r));
  }
  const jabatan = post({ action: "listJabatan", sessionToken: admin.sessionToken }).jabatan;
  const bendahara = jabatan.find(j => j.nama === "Bendahara");
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin.sessionToken, wargaId: budiId,
    jabatanIds: [bendahara.id] }).status, "ok");
  const me = post({ action: "me", sessionToken: budi.sessionToken });
  assert.deepStrictEqual(me.profile.hakAkses.sort(),
    ["kelola_kas", "kelola_tabungan"]);
  // bendahara boleh atur metode pembayaran, tetap tidak boleh kelola warga
  const metodeAwal = post({ action: "listMetodePembayaran",
    sessionToken: budi.sessionToken }).metode;
  const tunaiAwal = metodeAwal.find(m => m.jenis === "tunai");
  assert.strictEqual(post({ action: "saveMetodePembayaran",
    sessionToken: budi.sessionToken, id: tunaiAwal.id, nama: "Tunai",
    jenis: "tunai", aktif: true,
    detail: "Dibayar tunai ke petugas/bendahara" }).status, "ok");
  assert.strictEqual(post({ action: "listWarga",
    sessionToken: budi.sessionToken }).status, "error");
});

// 9. jabatan dinamis: buat jabatan custom + hapus yang tak dipakai
ok("jabatan dinamis CRUD", () => {
  const buat = post({ action: "saveJabatan", sessionToken: admin.sessionToken,
    nama: "Koordinator Sampah", hakAkses: ["kelola_kas", "hak_ngawur"] });
  assert.strictEqual(buat.status, "ok");
  const list = post({ action: "listJabatan", sessionToken: admin.sessionToken }).jabatan;
  const j = list.find(x => x.id === buat.id);
  assert.deepStrictEqual(j.hakAkses, ["kelola_kas"], "hak tak dikenal dibuang");
  assert.strictEqual(post({ action: "deleteJabatan",
    sessionToken: admin.sessionToken, id: buat.id }).status, "ok");
  const adminJab = list.find(x => x.nama === "Ketua RT");
  assert.strictEqual(post({ action: "deleteJabatan",
    sessionToken: admin.sessionToken, id: adminJab.id }).status, "error");
});

// 10. pengaturan wilayah dinamis
ok("identitas wilayah dinamis", () => {
  const r = post({ action: "updatePengaturan", sessionToken: admin.sessionToken,
    namaWilayah: "Dusun Krajan", namaSatuan: "Dusun", nomorSatuan: "",
    namaInduk: "Desa", nomorInduk: "Sukamaju", kecamatan: "Contoh" });
  assert.strictEqual(r.status, "ok");
  assert.strictEqual(get("ping").wilayah.namaWilayah, "Dusun Krajan");
  assert.strictEqual(get("ping").wilayah.namaSatuan, "Dusun");
});

// 11. KK CRUD oleh yang berhak
ok("KK tambah + daftar", () => {
  const buat = post({ action: "saveKK", sessionToken: admin.sessionToken,
    namaKepala: "Keluarga Sari", alamat: "Gang 2", noRumah: "09" });
  assert.strictEqual(buat.status, "ok");
  const list = post({ action: "listKK", sessionToken: admin.sessionToken }).kk;
  assert.ok(list.some(k => k.namaKepala === "Keluarga Sari" && k.noRumah === "09"));
});

// 12. lupa PIN tercatat, reset oleh pengurus, PIN sementara wajib diganti
ok("lupa PIN + reset PIN", () => {
  assert.strictEqual(post({ action: "lupaPin", hp: "081200000002" }).status, "ok");
  assert.strictEqual(post({ action: "lupaPin", hp: "089999999999" }).status, "ok",
    "jawaban generik untuk nomor tak terdaftar");
  const dash = post({ action: "dashboard", sessionToken: admin.sessionToken });
  assert.strictEqual(dash.permintaanResetPin, 1);
  const reset = post({ action: "resetPin", sessionToken: admin.sessionToken,
                       wargaId: budiId });
  assert.strictEqual(reset.status, "ok");
  assert.match(reset.pinSementara, /^\d{6}$/);
  const loginTemp = post({ action: "login", hp: "081200000002",
                           pin: reset.pinSementara });
  assert.strictEqual(loginTemp.status, "ok");
  assert.strictEqual(loginTemp.profile.mustSetPin, true);
  assert.strictEqual(post({ action: "changePin",
    sessionToken: loginTemp.sessionToken, pinLama: reset.pinSementara,
    pinBaru: "654321" }).status, "ok");
  assert.strictEqual(post({ action: "login", hp: "081200000002",
    pin: "654321" }).status, "ok");
});

// 13. dashboard jujur (tanpa data palsu) + audit tercatat
ok("dashboard + audit", () => {
  const dash = post({ action: "dashboard", sessionToken: admin.sessionToken });
  assert.strictEqual(dash.jumlahWargaAktif, 2);
  assert.deepStrictEqual(dash.pengumuman, []);
  assert.deepStrictEqual(dash.jadwalTerdekat, []);
  const auditActions = ss.sheets.Audit.data.slice(1).map(r => r[4]);
  for (const a of ["daftar_admin_utama", "daftar_warga", "status_warga_aktif",
                   "lupa_pin", "reset_pin", "ubah_pengaturan"])
    assert.ok(auditActions.includes(a), "audit " + a);
});

// 14. logout mencabut sesi
ok("logout", () => {
  // Sesi lama Budi sudah dicabut reset/ganti PIN; sesi baru bisa logout.
  assert.strictEqual(post({ action: "me",
    sessionToken: budi.sessionToken }).status, "error",
    "sesi lama dicabut sesudah reset/ganti PIN");
  const budiBaru = post({ action: "login", hp: "081200000002",
    pin: "654321" });
  assert.strictEqual(budiBaru.status, "ok");
  assert.strictEqual(post({ action: "logout",
    sessionToken: budiBaru.sessionToken }).status, "ok");
  assert.strictEqual(post({ action: "me",
    sessionToken: budiBaru.sessionToken }).status, "error");
});


/* ===== Tahap 2: Kas / Iuran / Tarikan + token FCM ===== */
let admin2, budi2, citra, dedi, citraId, dediId, kkMap2, metodeMap;
ok("tahap2: persiapan aktor + sheet baru", () => {
  for (const n of ["ProgramIuran", "PesertaIuran", "Tagihan", "Pembayaran",
                   "KasMutasi", "SerahTerima", "JanjiBayar"])
    assert.ok(ss.sheets[n], "sheet " + n);
  admin2 = post({ action: "login", hp: "081200000001", pin: "123456" });
  assert.strictEqual(admin2.status, "ok");
  budi2 = post({ action: "login", hp: "081200000002", pin: "654321" });
  assert.strictEqual(budi2.status, "ok"); // bendahara
  for (const [nama, hp] of [["Citra", "081200000003"], ["Dedi", "081200000004"]]) {
    assert.strictEqual(post({ action: "registerWarga", nama, hp,
      pin: "111111", alamat: "Gang 3", noRumah: "11" }).status, "ok");
  }
  const list = post({ action: "listWarga", sessionToken: admin2.sessionToken }).warga;
  citraId = list.find(w => w.nama === "Citra").id;
  dediId = list.find(w => w.nama === "Dedi").id;
  for (const id of [citraId, dediId])
    assert.strictEqual(post({ action: "approveWarga",
      sessionToken: admin2.sessionToken, wargaId: id }).status, "ok");
  citra = post({ action: "login", hp: "081200000003", pin: "111111" });
  dedi = post({ action: "login", hp: "081200000004", pin: "111111" });
  assert.strictEqual(citra.status, "ok"); assert.strictEqual(dedi.status, "ok");
  const boot = post({ action: "kasBootstrap", sessionToken: admin2.sessionToken });
  assert.strictEqual(boot.status, "ok", JSON.stringify(boot));
  kkMap2 = {}; boot.kkAktif.forEach(k => kkMap2[k.namaKepala] = k.id);
  metodeMap = {}; boot.semuaMetode.forEach(m => metodeMap[m.jenis] = m);
  assert.ok(kkMap2["Keluarga Sari"] && metodeMap.tunai && metodeMap.transfer);
  // warga biasa hanya melihat metode aktif: transfer/qris tidak tampil
  const metodeDedi = post({ action: "listMetodePembayaran",
    sessionToken: dedi.sessionToken }).metode;
  assert.ok(!metodeDedi.some(m => m.jenis === "transfer"));
  assert.ok(!metodeDedi.some(m => m.jenis === "qris"));
});

let progKebersihan, progKeamanan;
ok("program dinamis + peserta: bukan peserta tidak ditagih, nominal khusus/bebas", () => {
  const buat = post({ action: "saveProgramIuran", sessionToken: budi2.sessionToken,
    nama: "Kebersihan", nominal: 30000, periode: "bulanan",
    jatuhTempoHari: 10, pesertaMode: "peserta", petugasIds: [citraId],
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id] });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  progKebersihan = buat.id;
  const kkAdmin = admin2.profile.kkId, kkBudi = budi2.profile.kkId;
  assert.strictEqual(post({ action: "savePesertaIuran",
    sessionToken: budi2.sessionToken, programId: progKebersihan, peserta: [
      { kkId: kkBudi, peserta: true },
      { kkId: citra.profile.kkId, peserta: true },
      { kkId: kkAdmin, peserta: true, nominalKhusus: 15000 },
      { kkId: kkMap2["Keluarga Sari"], peserta: true, nominalKhusus: 0 },
      { kkId: dedi.profile.kkId, peserta: false },
    ] }).status, "ok");
  const gen = post({ action: "generateTagihan", sessionToken: budi2.sessionToken,
    programId: progKebersihan, periodeKey: "2026-01" });
  assert.strictEqual(gen.status, "ok", JSON.stringify(gen));
  assert.strictEqual(gen.dibuat, 4);
  const gen2 = post({ action: "generateTagihan", sessionToken: budi2.sessionToken,
    programId: progKebersihan, periodeKey: "2026-01" });
  assert.strictEqual(gen2.dibuat, 0, "tagihan tidak duplikat");
  const semua = post({ action: "listTagihan", sessionToken: admin2.sessionToken,
    programId: progKebersihan }).tagihan
    .filter(t => t.periodeKey === "2026-01");
  assert.strictEqual(semua.length, 4);
  assert.ok(!semua.some(t => t.kkId === dedi.profile.kkId), "Dedi bukan peserta");
  assert.strictEqual(semua.find(t => t.kkId === kkAdmin).nominal, 15000);
  const sari = semua.find(t => t.kkId === kkMap2["Keluarga Sari"]);
  assert.strictEqual(sari.nominal, 0); assert.strictEqual(sari.status, "bebas");
  // warga biasa tidak bisa buat program
  assert.strictEqual(post({ action: "saveProgramIuran",
    sessionToken: dedi.sessionToken, nama: "X", nominal: 1 }).status, "error");
});

let tagihanBudiJan;
ok("bayar sebagian oleh petugas + idempotensi clientRef", () => {
  const daftar = post({ action: "tarikan", sessionToken: citra.sessionToken,
    programId: progKebersihan });
  assert.strictEqual(daftar.status, "ok", JSON.stringify(daftar));
  tagihanBudiJan = daftar.belumBayar.find(t =>
    t.kkId === budi2.profile.kkId && t.periodeKey === "2026-01");
  assert.ok(tagihanBudiJan);
  const bayar = post({ action: "bayarTagihan", sessionToken: citra.sessionToken,
    tagihanId: tagihanBudiJan.id, jumlah: 10000,
    metodeId: metodeMap.tunai.id, clientRef: "tes-bayar-1" });
  assert.strictEqual(bayar.status, "ok", JSON.stringify(bayar));
  const ulang = post({ action: "bayarTagihan", sessionToken: citra.sessionToken,
    tagihanId: tagihanBudiJan.id, jumlah: 10000,
    metodeId: metodeMap.tunai.id, clientRef: "tes-bayar-1" });
  assert.strictEqual(ulang.duplikat, true, "dobel klik tidak dobel catat");
  const t = post({ action: "listTagihan", sessionToken: budi2.sessionToken,
    programId: progKebersihan }).tagihan.find(x => x.id === tagihanBudiJan.id);
  assert.strictEqual(t.terbayar, 10000); assert.strictEqual(t.status, "sebagian");
  assert.strictEqual(t.sisa, 20000);
});

ok("tarikan per program terpisah: petugas hanya program tugasnya", () => {
  const buat = post({ action: "saveProgramIuran", sessionToken: budi2.sessionToken,
    nama: "Keamanan", nominal: 20000, periode: "bulanan", jatuhTempoHari: 15,
    pesertaMode: "semua", petugasIds: [admin2.profile.id],
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id] });
  assert.strictEqual(buat.status, "ok");
  progKeamanan = buat.id;
  assert.strictEqual(post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: progKeamanan,
    periodeKey: "2026-01" }).status, "ok");
  // Citra petugas Kebersihan, bukan Keamanan
  assert.strictEqual(post({ action: "tarikan", sessionToken: citra.sessionToken,
    programId: progKeamanan }).status, "error");
  const tagihanDedi = post({ action: "listTagihan",
    sessionToken: dedi.sessionToken }).tagihan;
  assert.ok(tagihanDedi.length >= 1);
  assert.ok(tagihanDedi.every(t => t.kkId === dedi.profile.kkId),
    "warga hanya melihat tagihan KK sendiri");
  assert.ok(tagihanDedi.some(t => t.programId === progKeamanan));
  assert.ok(!tagihanDedi.some(t => t.programId === progKebersihan));
});

ok("metode transfer mati ditolak server; aktif -> menunggu verifikasi -> lunas", () => {
  const tDedi = post({ action: "listTagihan", sessionToken: dedi.sessionToken })
    .tagihan.find(t => t.programId === progKeamanan && t.periodeKey === "2026-01");
  const mati = post({ action: "bayarTagihan", sessionToken: dedi.sessionToken,
    tagihanId: tDedi.id, jumlah: 20000, metodeId: metodeMap.transfer.id,
    mandiri: true, buktiRef: "1234" });
  assert.strictEqual(mati.status, "error", "transfer nonaktif ditolak");
  assert.strictEqual(post({ action: "saveMetodePembayaran",
    sessionToken: budi2.sessionToken, id: metodeMap.transfer.id,
    nama: "Transfer", jenis: "transfer", aktif: true,
    detail: "BCA 123456 a.n. Bendahara RT" }).status, "ok");
  const tanpaBukti = post({ action: "bayarTagihan",
    sessionToken: dedi.sessionToken, tagihanId: tDedi.id, jumlah: 20000,
    metodeId: metodeMap.transfer.id, mandiri: true });
  assert.strictEqual(tanpaBukti.status, "error", "referensi bukti wajib");
  const bayar = post({ action: "bayarTagihan", sessionToken: dedi.sessionToken,
    tagihanId: tDedi.id, jumlah: 20000, metodeId: metodeMap.transfer.id,
    mandiri: true, buktiRef: "ref-9876", clientRef: "tes-transfer-1" });
  assert.strictEqual(bayar.status, "ok", JSON.stringify(bayar));
  assert.strictEqual(bayar.pembayaran[0].status, "menunggu_verifikasi");
  let t = post({ action: "listTagihan", sessionToken: dedi.sessionToken })
    .tagihan.find(x => x.id === tDedi.id);
  assert.strictEqual(t.terbayar, 0, "belum lunas sebelum diverifikasi");
  assert.strictEqual(post({ action: "verifikasiPembayaran",
    sessionToken: dedi.sessionToken,
    pembayaranId: bayar.pembayaran[0].id, setujui: true }).status, "error",
    "warga tidak bisa verifikasi sendiri");
  assert.strictEqual(post({ action: "verifikasiPembayaran",
    sessionToken: budi2.sessionToken,
    pembayaranId: bayar.pembayaran[0].id, setujui: true }).status, "ok");
  t = post({ action: "listTagihan", sessionToken: dedi.sessionToken })
    .tagihan.find(x => x.id === tDedi.id);
  assert.strictEqual(t.status, "lunas");
});

ok("serah terima tunai petugas -> konfirmasi bendahara -> saldo sub-kas", () => {
  let lap = post({ action: "kasLaporan", sessionToken: budi2.sessionToken }).laporan;
  let keb = lap.program.find(x => x.programId === progKebersihan);
  assert.strictEqual(keb.saldo, 0, "tunai petugas belum masuk kas");
  assert.strictEqual(keb.tunaiDiPetugas, 10000);
  const st = post({ action: "buatSerahTerima", sessionToken: citra.sessionToken,
    programId: progKebersihan });
  assert.strictEqual(st.status, "ok", JSON.stringify(st));
  assert.strictEqual(st.jumlah, 10000);
  assert.strictEqual(post({ action: "konfirmasiSerahTerima",
    sessionToken: citra.sessionToken, serahTerimaId: st.id,
    setujui: true }).status, "error", "petugas tidak konfirmasi sendiri");
  assert.strictEqual(post({ action: "konfirmasiSerahTerima",
    sessionToken: budi2.sessionToken, serahTerimaId: st.id,
    setujui: true }).status, "ok");
  lap = post({ action: "kasLaporan", sessionToken: budi2.sessionToken }).laporan;
  keb = lap.program.find(x => x.programId === progKebersihan);
  assert.strictEqual(keb.saldo, 10000);
  assert.strictEqual(keb.tunaiDiPetugas, 0);
  const kea = lap.program.find(x => x.programId === progKeamanan);
  assert.strictEqual(kea.saldo, 20000, "transfer terverifikasi masuk sub-kas");
});

ok("koreksi hanya bendahara + wajib alasan; pengeluaran + transfer antar program", () => {
  const tCitra = post({ action: "listTagihan", sessionToken: admin2.sessionToken,
    programId: progKebersihan }).tagihan
    .find(t => t.kkId === citra.profile.kkId && t.periodeKey === "2026-01");
  const bayar = post({ action: "bayarTagihan", sessionToken: budi2.sessionToken,
    tagihanId: tCitra.id, jumlah: 30000, metodeId: metodeMap.tunai.id,
    clientRef: "tes-koreksi-1" });
  assert.strictEqual(bayar.status, "ok");
  const pid = bayar.pembayaran[0].id;
  assert.strictEqual(post({ action: "koreksiPembayaran",
    sessionToken: budi2.sessionToken, pembayaranId: pid }).status, "error",
    "tanpa alasan ditolak");
  assert.strictEqual(post({ action: "koreksiPembayaran",
    sessionToken: citra.sessionToken, pembayaranId: pid,
    alasan: "salah" }).status, "error", "petugas tidak bisa koreksi");
  assert.strictEqual(post({ action: "koreksiPembayaran",
    sessionToken: budi2.sessionToken, pembayaranId: pid,
    alasan: "salah catat KK" }).status, "ok");
  let lap = post({ action: "kasLaporan", sessionToken: budi2.sessionToken }).laporan;
  assert.strictEqual(lap.program.find(x => x.programId === progKebersihan).saldo,
    10000, "saldo kembali setelah koreksi");
  const t2 = post({ action: "listTagihan", sessionToken: admin2.sessionToken,
    programId: progKebersihan }).tagihan.find(t => t.id === tCitra.id);
  assert.strictEqual(t2.status, "belum");
  assert.strictEqual(post({ action: "kasPengeluaran",
    sessionToken: budi2.sessionToken, programId: progKebersihan,
    jumlah: 4000, keterangan: "Beli kantong sampah" }).status, "ok");
  assert.strictEqual(post({ action: "kasTransferAntarProgram",
    sessionToken: budi2.sessionToken, dariProgramId: progKebersihan,
    keProgramId: progKeamanan, jumlah: 1000,
    keterangan: "Bantu kas keamanan" }).status, "ok");
  lap = post({ action: "kasLaporan", sessionToken: budi2.sessionToken }).laporan;
  assert.strictEqual(lap.program.find(x => x.programId === progKebersihan).saldo, 5000);
  assert.strictEqual(lap.program.find(x => x.programId === progKeamanan).saldo, 21000);
  assert.strictEqual(lap.totalSaldo, 26000);
});

ok("bayar beberapa periode sekaligus (alokasi tertua) + janji bayar", () => {
  assert.strictEqual(post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: progKebersihan,
    periodeKey: "2026-02" }).status, "ok");
  const bayar = post({ action: "bayarTagihan", sessionToken: citra.sessionToken,
    programId: progKebersihan, kkId: budi2.profile.kkId, jumlah: 25000,
    metodeId: metodeMap.tunai.id, clientRef: "tes-multi-1" });
  assert.strictEqual(bayar.status, "ok", JSON.stringify(bayar));
  assert.strictEqual(bayar.pembayaran.length, 2);
  const daftar = post({ action: "listTagihan", sessionToken: budi2.sessionToken,
    programId: progKebersihan }).tagihan
    .filter(t => t.kkId === budi2.profile.kkId);
  assert.strictEqual(daftar.find(t => t.periodeKey === "2026-01").status, "lunas");
  const feb = daftar.find(t => t.periodeKey === "2026-02");
  assert.strictEqual(feb.terbayar, 5000); assert.strictEqual(feb.status, "sebagian");
  assert.strictEqual(post({ action: "catatJanjiBayar",
    sessionToken: citra.sessionToken, programId: progKebersihan,
    kkId: budi2.profile.kkId, tagihanId: feb.id, jenis: "janji",
    tanggalJanji: "2099-02-20", keterangan: "Gajian" }).status, "ok");
  assert.strictEqual(post({ action: "catatJanjiBayar",
    sessionToken: citra.sessionToken, programId: progKebersihan,
    kkId: citra.profile.kkId, jenis: "rumah_kosong" }).status, "ok");
  const tarikan = post({ action: "tarikan", sessionToken: citra.sessionToken,
    programId: progKebersihan });
  const item = tarikan.belumBayar.find(t => t.id === feb.id);
  assert.ok(item && item.janjiTerakhir.jenis === "janji");
  assert.strictEqual(tarikan.uangDiTanganSaya.total, 25000);
});

ok("token FCM terikat warga+rtId, logout menonaktifkan, token pindah warga", () => {
  const reg = post({ action: "registerPerangkat", sessionToken: dedi.sessionToken,
    token: "token-hp-dedi", platform: "android", appVersion: "0.2" });
  assert.strictEqual(reg.status, "ok"); assert.ok(reg.rtId);
  assert.strictEqual(get("ping").rtId, reg.rtId);
  let rows = ss.sheets.Perangkat.data.slice(1);
  let row = rows.find(r => r[3] === "token-hp-dedi");
  assert.ok(row); assert.strictEqual(row[6], reg.rtId);
  assert.strictEqual(String(row[7]), "1");
  assert.strictEqual(post({ action: "unregisterPerangkat",
    sessionToken: dedi.sessionToken, token: "token-hp-dedi" }).status, "ok");
  row = ss.sheets.Perangkat.data.slice(1).find(r => r[3] === "token-hp-dedi");
  assert.strictEqual(String(row[7]), "0", "nonaktif setelah logout");
  // HP yang sama login sebagai Citra: token diikat ulang ke Citra
  assert.strictEqual(post({ action: "registerPerangkat",
    sessionToken: citra.sessionToken, token: "token-hp-dedi",
    platform: "android", appVersion: "0.2" }).status, "ok");
  row = ss.sheets.Perangkat.data.slice(1).find(r => r[3] === "token-hp-dedi");
  assert.strictEqual(row[1], citraId); assert.strictEqual(String(row[7]), "1");
});


/* ===== v0.2.1 performa: fast-path + cache bootstrap ===== */
ok("performa: ping kedua dari cache, tanpa format/tulis skema", () => {
  assert.strictEqual(sandbox.__props.SCHEMA_VERSION, "17");
  assert.ok(sandbox.__props.RT_ID, "rtId di ScriptProperties");
  get("ping"); // isi cache
  counters.format = 0; counters.writes = 0; counters.reads = 0;
  const p = get("ping");
  assert.strictEqual(p.status, "ok");
  assert.strictEqual(p.serverVersion, "0.1.0-beta");
  assert.strictEqual(counters.format, 0, "tidak ada setFontWeight/setNumberFormat");
  assert.strictEqual(counters.writes, 0, "tidak ada tulis sheet");
  assert.strictEqual(counters.reads, 0, "cache hit: spreadsheet tidak dibuka");
});
ok("performa: dashboard/kasBootstrap fast-path tanpa format skema", () => {
  counters.format = 0;
  const dash = post({ action: "dashboard", sessionToken: admin2.sessionToken });
  assert.strictEqual(dash.status, "ok");
  assert.ok(Array.isArray(dash.pengurus), "pengurus ikut dashboard (1 request)");
  assert.strictEqual(counters.format, 0, "dashboard tanpa format skema");
  const boot = post({ action: "kasBootstrap", sessionToken: admin2.sessionToken });
  assert.strictEqual(boot.status, "ok");
  // kasBootstrap pertama periode ini boleh memformat sel tagihan BARU saja;
  // panggilan kedua (tagihan sudah ada) harus nol format.
  counters.format = 0;
  assert.strictEqual(post({ action: "kasBootstrap",
    sessionToken: admin2.sessionToken }).status, "ok");
  assert.strictEqual(counters.format, 0,
    "kasBootstrap kedua tidak memformat ulang semua sheet");
});
ok("performa: cache bootstrap invalidasi saat pengaturan berubah", () => {
  get("ping");
  assert.strictEqual(post({ action: "updatePengaturan",
    sessionToken: admin2.sessionToken,
    namaWilayah: "RT 05 / RW 01 Berkoh" }).status, "ok");
  assert.strictEqual(get("ping").wilayah.namaWilayah, "RT 05 / RW 01 Berkoh",
    "ping sesudah ubah pengaturan tidak menyajikan cache basi");
});
ok("performa: wargaBootstrap satu request", () => {
  const r = post({ action: "wargaBootstrap", sessionToken: admin2.sessionToken });
  assert.strictEqual(r.status, "ok");
  assert.ok(r.warga.length >= 4 && r.kk.length >= 4 && r.jabatan.length >= 5);
});


ok("performa: fast-path berlaku semua aksi baca layar", () => {
  // Panaskan tagihan periode berjalan dulu (kasBootstrap pertama boleh
  // menulis tagihan baru); sesudah itu semua layar = baca saja, nol format.
  post({ action: "kasBootstrap", sessionToken: admin2.sessionToken });
  const aksi = [
    ["me", {}], ["dashboard", {}], ["berandaBootstrap", {}],
    ["wargaBootstrap", {}], ["lainnyaBootstrap", {}],
    ["listJabatan", {}], ["listMetodePembayaran", {}],
    ["kasBootstrap", {}], ["listTagihan", {}], ["listPembayaran", {}],
    ["kasLaporan", {}],
    ["getPesertaIuran", { programId: progKebersihan }],
    ["tarikan", { programId: progKebersihan }],
  ];
  for (const [action, extra] of aksi) {
    counters.format = 0; counters.writes = 0;
    const r = post(Object.assign({ action, sessionToken: admin2.sessionToken }, extra));
    assert.strictEqual(r.status, "ok", action + ": " + JSON.stringify(r));
    assert.strictEqual(counters.format, 0, action + " tanpa format skema");
    assert.strictEqual(counters.writes, 0, action + " tanpa tulis sheet");
  }
});

/* ===== v0.1.0-beta: idempotensi clientRef + arsip/hapus program ===== */
const auditCount = (action, target) => ss.sheets.Audit.data.slice(1)
  .filter(r => r[4] === action &&
    (target === undefined || r[5] === target)).length;
const sheetRows = n => ss.sheets[n].data.slice(1)
  .filter(r => String(r[0] || "") !== "");
const colIdx = (n, h) => ss.sheets[n].data[0].indexOf(h);
const refCount = (n, ref) => sheetRows(n)
  .filter(r => String(r[colIdx(n, "clientRef")] || "") === ref).length;

let progUji;
ok("v0.1.0-beta clientRef program iuran: dobel-klik = 1 program, id sama", () => {
  const payload = { action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Program Uji Idempoten",
    nominal: 1000, periode: "fleksibel", pesertaMode: "peserta",
    clientRef: "uji-prog-1" };
  const a = post(payload), b = post({ ...payload, nama: "Nama Lain" });
  assert.strictEqual(a.status, "ok", JSON.stringify(a));
  assert.strictEqual(b.status, "ok");
  assert.strictEqual(b.id, a.id); assert.strictEqual(b.duplikat, true);
  assert.strictEqual(refCount("ProgramIuran", "uji-prog-1"), 1);
  assert.strictEqual(auditCount("tambah_program_iuran", a.id), 1);
  progUji = a.id;
  // edit dengan clientRef sama seperti tersimpan: duplikat, tanpa update
  const editDup = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, id: progUji,
    nama: "Diganti Diam-diam", nominal: 2000, periode: "fleksibel",
    pesertaMode: "peserta", clientRef: "uji-prog-1" });
  assert.strictEqual(editDup.duplikat, true);
  let boot = post({ action: "kasBootstrap", sessionToken: budi2.sessionToken });
  assert.strictEqual(boot.program.find(x => x.id === progUji).nama,
    "Program Uji Idempoten");
  assert.strictEqual(auditCount("ubah_program_iuran", progUji), 0);
  // edit clientRef baru: normal; retry ref baru itu duplikat
  const edit = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, id: progUji,
    nama: "Program Uji Idempoten 2", nominal: 1500, periode: "fleksibel",
    pesertaMode: "peserta", clientRef: "uji-prog-2" });
  assert.strictEqual(edit.status, "ok"); assert.ok(!edit.duplikat);
  const editUlang = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, id: progUji, nama: "Diganti Lagi",
    nominal: 9, periode: "fleksibel", pesertaMode: "peserta",
    clientRef: "uji-prog-2" });
  assert.strictEqual(editUlang.duplikat, true);
  boot = post({ action: "kasBootstrap", sessionToken: budi2.sessionToken });
  assert.strictEqual(boot.program.find(x => x.id === progUji).nama,
    "Program Uji Idempoten 2");
  assert.strictEqual(auditCount("ubah_program_iuran", progUji), 1);
});

ok("v0.1.0-beta clientRef jabatan/metode/KK/registerWarga tidak dobel", () => {
  const j1 = post({ action: "saveJabatan", sessionToken: admin2.sessionToken,
    nama: "Seksi Uji", hakAkses: ["kelola_kegiatan"], clientRef: "uji-jab-1" });
  const j2 = post({ action: "saveJabatan", sessionToken: admin2.sessionToken,
    nama: "Seksi Uji", hakAkses: ["kelola_kegiatan"], clientRef: "uji-jab-1" });
  assert.strictEqual(j2.id, j1.id); assert.strictEqual(j2.duplikat, true);
  assert.strictEqual(refCount("Jabatan", "uji-jab-1"), 1);
  assert.strictEqual(post({ action: "saveJabatan",
    sessionToken: admin2.sessionToken, id: j1.id, nama: "Seksi Lain",
    hakAkses: [], clientRef: "uji-jab-1" }).duplikat, true,
    "edit jabatan ref sama duplikat");
  assert.strictEqual(post({ action: "deleteJabatan",
    sessionToken: admin2.sessionToken, id: j1.id }).status, "ok");
  const del2 = post({ action: "deleteJabatan",
    sessionToken: admin2.sessionToken, id: j1.id });
  assert.strictEqual(del2.status, "ok"); assert.strictEqual(del2.duplikat, true);
  assert.strictEqual(auditCount("hapus_jabatan", j1.id), 1);

  // v0.1.0-beta metode hanya Tunai/Transfer yang sudah ada: clientRef diuji
  // lewat edit metode Tunai yang sama, bukan membuat metode baru.
  const m1 = post({ action: "saveMetodePembayaran",
    sessionToken: budi2.sessionToken, id: metodeMap.tunai.id,
    nama: "Tunai", jenis: "tunai", aktif: true,
    detail: "Dibayar tunai ke petugas/bendahara",
    clientRef: "uji-met-1" });
  const m2 = post({ action: "saveMetodePembayaran",
    sessionToken: budi2.sessionToken, id: metodeMap.tunai.id,
    nama: "Tunai Diganti Diam-diam", jenis: "tunai", aktif: true,
    clientRef: "uji-met-1" });
  assert.strictEqual(m1.status, "ok", JSON.stringify(m1));
  assert.strictEqual(m2.id, m1.id); assert.strictEqual(m2.duplikat, true);
  assert.strictEqual(refCount("MetodePembayaran", "uji-met-1"), 1);

  const k1 = post({ action: "saveKK", sessionToken: admin2.sessionToken,
    namaKepala: "Keluarga Uji", alamat: "Gang 9", noRumah: "21",
    clientRef: "uji-kk-1" });
  const k2 = post({ action: "saveKK", sessionToken: admin2.sessionToken,
    namaKepala: "Keluarga Uji", alamat: "Gang 9", noRumah: "21",
    clientRef: "uji-kk-1" });
  assert.strictEqual(k2.id, k1.id); assert.strictEqual(k2.duplikat, true);
  assert.strictEqual(refCount("KK", "uji-kk-1"), 1);

  const r1 = post({ action: "registerWarga", nama: "Eka",
    hp: "081200000005", pin: "111111", clientRef: "uji-reg-1" });
  const r2 = post({ action: "registerWarga", nama: "Eka",
    hp: "081200000005", pin: "111111", clientRef: "uji-reg-1" });
  assert.strictEqual(r1.status, "ok", JSON.stringify(r1));
  assert.strictEqual(r2.status, "ok", "retry tidak kena error HP dobel");
  assert.strictEqual(r2.menunggu, true); assert.strictEqual(r2.duplikat, true);
  assert.strictEqual(sheetRows("Warga")
    .filter(r => String(r[2]) === "081200000005").length, 1);
  assert.strictEqual(auditCount("daftar_warga", r2.id), 1);
  const r3 = post({ action: "registerWarga", nama: "Eka Lagi",
    hp: "081200000005", pin: "222222" });
  assert.strictEqual(r3.status, "error",
    "HP dobel tanpa clientRef sama tetap ditolak");
});

ok("v0.1.0-beta clientRef pengeluaran/transfer/janji/serah terima tidak dobel", () => {
  const auditKeluar = auditCount("kas_pengeluaran", progKebersihan);
  const p1 = post({ action: "kasPengeluaran", sessionToken: budi2.sessionToken,
    programId: progKebersihan, jumlah: 1000, keterangan: "Uji pengeluaran",
    clientRef: "uji-keluar-1" });
  const p2 = post({ action: "kasPengeluaran", sessionToken: budi2.sessionToken,
    programId: progKebersihan, jumlah: 1000, keterangan: "Uji pengeluaran",
    clientRef: "uji-keluar-1" });
  assert.strictEqual(p1.status, "ok", JSON.stringify(p1));
  assert.strictEqual(p1.saldo, 4000);
  assert.strictEqual(p2.duplikat, true); assert.strictEqual(p2.id, p1.id);
  assert.strictEqual(p2.saldo, 4000, "duplikat kembalikan saldo terkini");
  assert.strictEqual(refCount("KasMutasi", "uji-keluar-1"), 1);
  assert.strictEqual(auditCount("kas_pengeluaran", progKebersihan),
    auditKeluar + 1);

  const t1 = post({ action: "kasTransferAntarProgram",
    sessionToken: budi2.sessionToken, dariProgramId: progKebersihan,
    keProgramId: progKeamanan, jumlah: 500, keterangan: "Uji transfer",
    clientRef: "uji-transfer-1" });
  const t2 = post({ action: "kasTransferAntarProgram",
    sessionToken: budi2.sessionToken, dariProgramId: progKebersihan,
    keProgramId: progKeamanan, jumlah: 500, keterangan: "Uji transfer",
    clientRef: "uji-transfer-1" });
  assert.strictEqual(t1.status, "ok"); assert.strictEqual(t2.duplikat, true);
  assert.strictEqual(refCount("KasMutasi", "uji-transfer-1:keluar"), 1);
  assert.strictEqual(refCount("KasMutasi", "uji-transfer-1:masuk"), 1);
  let lap = post({ action: "kasLaporan", sessionToken: budi2.sessionToken }).laporan;
  assert.strictEqual(lap.program.find(x => x.programId === progKebersihan).saldo, 3500);
  assert.strictEqual(lap.program.find(x => x.programId === progKeamanan).saldo, 21500);

  const j1 = post({ action: "catatJanjiBayar", sessionToken: citra.sessionToken,
    programId: progKebersihan, kkId: budi2.profile.kkId, jenis: "janji",
    tanggalJanji: "2099-03-01", clientRef: "uji-janji-1" });
  const j2 = post({ action: "catatJanjiBayar", sessionToken: citra.sessionToken,
    programId: progKebersihan, kkId: budi2.profile.kkId, jenis: "janji",
    tanggalJanji: "2099-03-01", clientRef: "uji-janji-1" });
  assert.strictEqual(j2.id, j1.id); assert.strictEqual(j2.duplikat, true);
  assert.strictEqual(refCount("JanjiBayar", "uji-janji-1"), 1);

  const s1 = post({ action: "buatSerahTerima", sessionToken: citra.sessionToken,
    programId: progKebersihan, clientRef: "uji-serah-1" });
  assert.strictEqual(s1.status, "ok", JSON.stringify(s1));
  assert.strictEqual(s1.jumlah, 25000);
  const s2 = post({ action: "buatSerahTerima", sessionToken: citra.sessionToken,
    programId: progKebersihan, clientRef: "uji-serah-1" });
  assert.strictEqual(s2.status, "ok", "retry bukan error tidak ada uang");
  assert.strictEqual(s2.duplikat, true);
  assert.strictEqual(s2.id, s1.id); assert.strictEqual(s2.jumlah, 25000);
  assert.strictEqual(refCount("SerahTerima", "uji-serah-1"), 1);
  // konfirmasi arah sama diulang: ok tanpa mutasi dobel; berlawanan error
  assert.strictEqual(post({ action: "konfirmasiSerahTerima",
    sessionToken: budi2.sessionToken, serahTerimaId: s1.id,
    setujui: true }).status, "ok");
  const konf2 = post({ action: "konfirmasiSerahTerima",
    sessionToken: budi2.sessionToken, serahTerimaId: s1.id, setujui: true });
  assert.strictEqual(konf2.status, "ok"); assert.strictEqual(konf2.duplikat, true);
  assert.strictEqual(post({ action: "konfirmasiSerahTerima",
    sessionToken: budi2.sessionToken, serahTerimaId: s1.id,
    setujui: false }).status, "error", "arah berlawanan ditolak");
  assert.strictEqual(sheetRows("KasMutasi").filter(r =>
    r[colIdx("KasMutasi", "refType")] === "serah_terima" &&
    r[colIdx("KasMutasi", "refId")] === s1.id).length, 1);
  lap = post({ action: "kasLaporan", sessionToken: budi2.sessionToken }).laporan;
  assert.strictEqual(lap.program.find(x => x.programId === progKebersihan).saldo, 28500);
});

ok("v0.1.0-beta verifikasi/koreksi diulang tidak dobel mutasi/audit", () => {
  assert.strictEqual(post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: progKeamanan,
    periodeKey: "2026-02" }).status, "ok");
  const tDedi = post({ action: "listTagihan", sessionToken: dedi.sessionToken })
    .tagihan.find(t => t.programId === progKeamanan && t.periodeKey === "2026-02");
  const bayar = post({ action: "bayarTagihan", sessionToken: dedi.sessionToken,
    tagihanId: tDedi.id, jumlah: 20000, metodeId: metodeMap.transfer.id,
    mandiri: true, buktiRef: "ref-uji-1", clientRef: "uji-bayar-verif" });
  assert.strictEqual(bayar.status, "ok", JSON.stringify(bayar));
  const pid = bayar.pembayaran[0].id;
  assert.strictEqual(post({ action: "verifikasiPembayaran",
    sessionToken: budi2.sessionToken, pembayaranId: pid,
    setujui: true }).status, "ok");
  const v2 = post({ action: "verifikasiPembayaran",
    sessionToken: budi2.sessionToken, pembayaranId: pid, setujui: true });
  assert.strictEqual(v2.status, "ok"); assert.strictEqual(v2.duplikat, true);
  assert.strictEqual(post({ action: "verifikasiPembayaran",
    sessionToken: budi2.sessionToken, pembayaranId: pid,
    setujui: false }).status, "error", "arah berlawanan ditolak");
  assert.strictEqual(sheetRows("KasMutasi")
    .filter(r => r[colIdx("KasMutasi", "refId")] === pid).length, 1);
  assert.strictEqual(auditCount("verifikasi_pembayaran", pid), 1);

  const tCitra = post({ action: "listTagihan", sessionToken: admin2.sessionToken,
    programId: progKeamanan }).tagihan
    .find(t => t.kkId === citra.profile.kkId && t.periodeKey === "2026-02");
  const bayar2 = post({ action: "bayarTagihan", sessionToken: citra.sessionToken,
    tagihanId: tCitra.id, jumlah: 20000, metodeId: metodeMap.transfer.id,
    mandiri: true, buktiRef: "ref-uji-2", clientRef: "uji-bayar-tolak" });
  assert.strictEqual(bayar2.status, "ok", JSON.stringify(bayar2));
  const pid2 = bayar2.pembayaran[0].id;
  assert.strictEqual(post({ action: "verifikasiPembayaran",
    sessionToken: budi2.sessionToken, pembayaranId: pid2, setujui: false,
    alasan: "bukti buram" }).status, "ok");
  const tolak2 = post({ action: "verifikasiPembayaran",
    sessionToken: budi2.sessionToken, pembayaranId: pid2, setujui: false });
  assert.strictEqual(tolak2.status, "ok"); assert.strictEqual(tolak2.duplikat, true);
  assert.strictEqual(post({ action: "verifikasiPembayaran",
    sessionToken: budi2.sessionToken, pembayaranId: pid2,
    setujui: true }).status, "error", "arah berlawanan ditolak");
  assert.strictEqual(auditCount("verifikasi_pembayaran", pid2), 1);

  const tBudiFeb = post({ action: "listTagihan", sessionToken: budi2.sessionToken,
    programId: progKebersihan }).tagihan
    .find(t => t.kkId === budi2.profile.kkId && t.periodeKey === "2026-02");
  const bayar3 = post({ action: "bayarTagihan", sessionToken: budi2.sessionToken,
    tagihanId: tBudiFeb.id, jumlah: 5000, metodeId: metodeMap.tunai.id,
    clientRef: "uji-bayar-koreksi" });
  assert.strictEqual(bayar3.status, "ok", JSON.stringify(bayar3));
  const pid3 = bayar3.pembayaran[0].id;
  assert.strictEqual(post({ action: "koreksiPembayaran",
    sessionToken: budi2.sessionToken, pembayaranId: pid3,
    alasan: "salah jumlah" }).status, "ok");
  const kor2 = post({ action: "koreksiPembayaran",
    sessionToken: budi2.sessionToken, pembayaranId: pid3,
    alasan: "salah jumlah" });
  assert.strictEqual(kor2.status, "ok"); assert.strictEqual(kor2.duplikat, true);
  assert.strictEqual(sheetRows("KasMutasi").filter(r =>
    r[colIdx("KasMutasi", "refId")] === pid3 &&
    r[colIdx("KasMutasi", "jenis")] === "koreksi").length, 1);
  assert.strictEqual(auditCount("koreksi_pembayaran", pid3), 1);
});

ok("v0.1.0-beta approve/nonaktif/reject + nilai sama aman diulang", () => {
  const list = post({ action: "listWarga", sessionToken: admin2.sessionToken }).warga;
  const eka = list.find(w => w.nama === "Eka"); assert.ok(eka);
  assert.strictEqual(post({ action: "approveWarga",
    sessionToken: admin2.sessionToken, wargaId: eka.id }).status, "ok");
  assert.strictEqual(post({ action: "approveWarga",
    sessionToken: admin2.sessionToken, wargaId: eka.id }).duplikat, true);
  assert.strictEqual(auditCount("status_warga_aktif", eka.id), 1);
  assert.strictEqual(post({ action: "nonaktifWarga",
    sessionToken: admin2.sessionToken, wargaId: eka.id }).status, "ok");
  assert.strictEqual(post({ action: "nonaktifWarga",
    sessionToken: admin2.sessionToken, wargaId: eka.id }).duplikat, true);
  assert.strictEqual(auditCount("status_warga_nonaktif", eka.id), 1);
  assert.strictEqual(post({ action: "rejectWarga",
    sessionToken: admin2.sessionToken, wargaId: eka.id,
    alasan: "Data belum cocok" }).status, "ok");
  assert.strictEqual(post({ action: "rejectWarga",
    sessionToken: admin2.sessionToken, wargaId: eka.id,
    alasan: "Data belum cocok" }).duplikat, true);
  assert.strictEqual(auditCount("status_warga_ditolak", eka.id), 1);

  const jabatan = post({ action: "listJabatan",
    sessionToken: admin2.sessionToken }).jabatan;
  const bendahara = jabatan.find(j => j.nama === "Bendahara");
  const auditJab = auditCount("ubah_jabatan_warga", budiId);
  const uj = post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: budiId,
    jabatanIds: [bendahara.id] });
  assert.strictEqual(uj.duplikat, true, "jabatan sama tanpa audit dobel");
  assert.strictEqual(auditCount("ubah_jabatan_warga", budiId), auditJab);

  const auditPeng = auditCount("ubah_pengaturan");
  const up = post({ action: "updatePengaturan",
    sessionToken: admin2.sessionToken, namaWilayah: "RT 05 / RW 01 Berkoh" });
  assert.strictEqual(up.status, "ok"); assert.strictEqual(up.duplikat, true);
  assert.strictEqual(auditCount("ubah_pengaturan"), auditPeng);

  const pesertaPayload = { action: "savePesertaIuran",
    sessionToken: budi2.sessionToken, programId: progUji, peserta: [
      { kkId: budi2.profile.kkId, peserta: true },
      { kkId: citra.profile.kkId, peserta: true, nominalKhusus: 500 } ] };
  assert.strictEqual(post(pesertaPayload).status, "ok");
  const auditPeserta = auditCount("atur_peserta_iuran", progUji);
  const ulang = post(pesertaPayload);
  assert.strictEqual(ulang.status, "ok"); assert.strictEqual(ulang.duplikat, true);
  assert.strictEqual(auditCount("atur_peserta_iuran", progUji), auditPeserta);
  assert.strictEqual(sheetRows("PesertaIuran")
    .filter(r => r[colIdx("PesertaIuran", "programId")] === progUji).length, 2,
    "peserta tidak dobel baris");
});

ok("v0.1.0-beta lupaPin/resetPin/changePin dobel-klik aman", () => {
  const auditLupa = auditCount("lupa_pin", dediId);
  post({ action: "lupaPin", hp: "081200000004" });
  post({ action: "lupaPin", hp: "081200000004" });
  assert.strictEqual(auditCount("lupa_pin", dediId), auditLupa + 1,
    "lupaPin diulang tanpa audit dobel");
  const auditReset = auditCount("reset_pin", dediId);
  const r1 = post({ action: "resetPin", sessionToken: admin2.sessionToken,
    wargaId: dediId, clientRef: "uji-reset-1" });
  const r2 = post({ action: "resetPin", sessionToken: admin2.sessionToken,
    wargaId: dediId, clientRef: "uji-reset-1" });
  assert.strictEqual(r1.status, "ok"); assert.match(r1.pinSementara, /^\d{6}$/);
  assert.strictEqual(r2.duplikat, true);
  assert.strictEqual(r2.pinSementara, r1.pinSementara,
    "PIN sementara yang sudah ditampilkan tidak diganti");
  assert.strictEqual(auditCount("reset_pin", dediId), auditReset + 1);
  const loginTemp = post({ action: "login", hp: "081200000004",
    pin: r1.pinSementara });
  assert.strictEqual(loginTemp.status, "ok");
  const c1 = post({ action: "changePin", sessionToken: loginTemp.sessionToken,
    pinLama: r1.pinSementara, pinBaru: "777777", clientRef: "uji-gantipin-1" });
  assert.strictEqual(c1.status, "ok", JSON.stringify(c1));
  const c2 = post({ action: "changePin", sessionToken: loginTemp.sessionToken,
    pinLama: r1.pinSementara, pinBaru: "777777", clientRef: "uji-gantipin-1" });
  assert.strictEqual(c2.status, "ok", "retry changePin sesudah sukses ok");
  assert.strictEqual(c2.duplikat, true);
  dedi = post({ action: "login", hp: "081200000004",
    pin: "777777" });
  assert.strictEqual(dedi.status, "ok");
});

ok("v0.1.0-beta arsip program: tagihan baru tidak dibuat, aktifkan lagi", () => {
  const buat = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Program Arsip Uji",
    nominal: 7000, periode: "bulanan", jatuhTempoHari: 10,
    pesertaMode: "semua", clientRef: "uji-arsip-prog" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  const pid = buat.id;
  assert.strictEqual(post({ action: "arsipProgramIuran",
    sessionToken: dedi.sessionToken, programId: pid }).status, "error",
    "warga biasa tidak bisa mengarsipkan");
  assert.strictEqual(post({ action: "arsipProgramIuran",
    sessionToken: budi2.sessionToken, programId: pid }).status, "ok");
  assert.strictEqual(post({ action: "arsipProgramIuran",
    sessionToken: budi2.sessionToken, programId: pid }).duplikat, true);
  assert.strictEqual(auditCount("arsip_program_iuran", pid), 1);
  const bootKas = post({ action: "kasBootstrap", sessionToken: budi2.sessionToken });
  const progBoot = bootKas.program.find(x => x.id === pid);
  assert.ok(progBoot, "program arsip tetap terlihat pengurus kelola_kas");
  assert.strictEqual(progBoot.aktif, false);
  assert.strictEqual(sheetRows("Tagihan")
    .filter(r => r[colIdx("Tagihan", "programId")] === pid).length, 0,
    "kasBootstrap tidak membuat tagihan program arsip");
  const bootDedi = post({ action: "kasBootstrap",
    sessionToken: dedi.sessionToken });
  assert.ok(!bootDedi.program.some(x => x.id === pid),
    "warga biasa tidak melihat program arsip");
  assert.strictEqual(post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: pid,
    periodeKey: "2026-03" }).status, "error",
    "generate manual program arsip ditolak");
  assert.strictEqual(post({ action: "aktifkanProgramIuran",
    sessionToken: budi2.sessionToken, programId: pid }).status, "ok");
  assert.strictEqual(post({ action: "aktifkanProgramIuran",
    sessionToken: budi2.sessionToken, programId: pid }).duplikat, true);
  assert.strictEqual(auditCount("aktifkan_program_iuran", pid), 1);
  post({ action: "kasBootstrap", sessionToken: budi2.sessionToken });
  // v0.1.0-beta: program yang baru dibuat mulai ditagih periode
  // berikutnya, jadi aktif lagi pun tidak membuat tagihan bulan ini.
  assert.strictEqual(sheetRows("Tagihan")
    .filter(r => r[colIdx("Tagihan", "programId")] === pid).length, 0,
    "program baru tidak ditagih periode berjalan");
  const kiniWibArsip = new Date(Date.now() + 7 * 3600 * 1000);
  const keyBerikutArsip = (kiniWibArsip.getUTCFullYear() +
    (kiniWibArsip.getUTCMonth() === 11 ? 1 : 0)) + "-" +
    String(kiniWibArsip.getUTCMonth() === 11 ? 1
      : kiniWibArsip.getUTCMonth() + 2).padStart(2, "0");
  assert.ok(post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: pid,
    periodeKey: keyBerikutArsip }).dibuat > 0,
    "periode berikutnya tagihan dibuat");
  // v0.1.0-beta: ber-tagihan BELUM dibayar tetap bisa dihapus (duplikat
  // yang terlanjur dibuatkan tagihan otomatis saat Kas dibuka).
  const jmlTagihanPid = sheetRows("Tagihan")
    .filter(r => r[colIdx("Tagihan", "programId")] === pid).length;
  assert.ok(jmlTagihanPid > 0, "program uji memang ber-tagihan");
  const lapPid = post({ action: "kasLaporan",
    sessionToken: budi2.sessionToken }).laporan.program
    .find(x => x.programId === pid);
  assert.strictEqual(lapPid.jumlahTagihan, jmlTagihanPid,
    "laporan membawa jumlahTagihan untuk teks konfirmasi");
  assert.strictEqual(lapPid.jumlahPembayaran, 0);
  const hapus = post({ action: "hapusProgramIuran",
    sessionToken: budi2.sessionToken, programId: pid });
  assert.strictEqual(hapus.status, "ok",
    "ber-tagihan belum dibayar bisa dihapus: " + JSON.stringify(hapus));
  assert.strictEqual(hapus.jumlahTagihanTerhapus, jmlTagihanPid);
  assert.match(hapus.message, /dihapus permanen/);
  assert.strictEqual(sheetRows("Tagihan")
    .filter(r => r[colIdx("Tagihan", "programId")] === pid).length, 0,
    "tagihan belum dibayar ikut terhapus");
  assert.strictEqual(sheetRows("ProgramIuran")
    .filter(r => r[0] === pid).length, 0);
});

ok("v0.1.0-beta hapus program kosong berhasil, ber-pembayaran ditolak", () => {
  assert.ok(sheetRows("PesertaIuran")
    .some(r => r[colIdx("PesertaIuran", "programId")] === progUji));
  const h1 = post({ action: "hapusProgramIuran",
    sessionToken: budi2.sessionToken, programId: progUji });
  assert.strictEqual(h1.status, "ok", JSON.stringify(h1));
  assert.strictEqual(sheetRows("ProgramIuran")
    .filter(r => r[0] === progUji).length, 0);
  assert.strictEqual(sheetRows("PesertaIuran")
    .filter(r => r[colIdx("PesertaIuran", "programId")] === progUji).length, 0,
    "peserta ikut terhapus");
  assert.strictEqual(auditCount("hapus_program_iuran", progUji), 1);
  const h2 = post({ action: "hapusProgramIuran",
    sessionToken: budi2.sessionToken, programId: progUji });
  assert.strictEqual(h2.status, "ok"); assert.strictEqual(h2.duplikat, true);
  assert.strictEqual(auditCount("hapus_program_iuran", progUji), 1);
  const h3 = post({ action: "hapusProgramIuran",
    sessionToken: budi2.sessionToken, programId: progKeamanan });
  assert.strictEqual(h3.status, "error", "ber-pembayaran ditolak");
  assert.strictEqual(h3.code, "PROGRAM_ADA_PEMBAYARAN",
    "penolakan berkode agar aplikasi menawarkan Arsipkan");
  assert.strictEqual(h3.arsipTersedia, true);
  assert.ok(h3.jumlahPembayaran >= 1);
  assert.match(h3.message, /tidak bisa dihapus permanen/);
  assert.match(h3.message, /Arsipkan/);
  // Tawaran arsip dari pesan itu benar-benar bisa dijalankan.
  assert.strictEqual(post({ action: "arsipProgramIuran",
    sessionToken: budi2.sessionToken, programId: progKeamanan }).status,
    "ok", "arsip program ber-pembayaran bisa");
  assert.strictEqual(post({ action: "aktifkanProgramIuran",
    sessionToken: budi2.sessionToken, programId: progKeamanan }).status,
    "ok");
  assert.strictEqual(post({ action: "hapusProgramIuran",
    sessionToken: dedi.sessionToken, programId: progKeamanan }).status,
    "error", "warga biasa tidak bisa menghapus program");
});

ok("v0.1.0-beta hapus duplikat: peserta+tagihan+janji ikut hilang, lain utuh", () => {
  const buat = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Kebersihan Duplikat",
    nominal: 5000, periode: "bulanan", jatuhTempoHari: 10,
    pesertaMode: "semua", clientRef: "uji-duplikat-1" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  const dup = buat.id;
  // v0.1.0-beta: tagihan pertama periode berikutnya; buat eksplisit
  // periode itu agar duplikat ber-tagihan seperti skenario lama.
  post({ action: "generateTagihan", sessionToken: budi2.sessionToken,
    programId: dup, periodeKey: buat.periodeMulaiKey });
  const tagDup = sheetRows("Tagihan")
    .filter(r => r[colIdx("Tagihan", "programId")] === dup);
  assert.ok(tagDup.length > 0, "tagihan otomatis duplikat terbuat");
  const t0 = tagDup[0];
  assert.strictEqual(post({ action: "catatJanjiBayar",
    sessionToken: budi2.sessionToken, programId: dup,
    kkId: t0[colIdx("Tagihan", "kkId")], tagihanId: t0[0],
    jenis: "janji", tanggalJanji: "2099-02-01", keterangan: "uji",
    clientRef: "uji-janji-dup" }).status, "ok");
  const pesertaDup = sheetRows("PesertaIuran")
    .filter(r => r[colIdx("PesertaIuran", "programId")] === dup).length;
  const tagLainSebelum = sheetRows("Tagihan")
    .filter(r => r[colIdx("Tagihan", "programId")] === progKebersihan).length;
  const h = post({ action: "hapusProgramIuran",
    sessionToken: budi2.sessionToken, programId: dup });
  assert.strictEqual(h.status, "ok", JSON.stringify(h));
  assert.strictEqual(h.jumlahTagihanTerhapus, tagDup.length);
  assert.strictEqual(h.jumlahJanjiTerhapus, 1);
  assert.strictEqual(h.jumlahPesertaTerhapus, pesertaDup);
  for (const [sheet, col] of [["Tagihan", "programId"],
      ["PesertaIuran", "programId"], ["JanjiBayar", "programId"]]) {
    assert.strictEqual(sheetRows(sheet)
      .filter(r => r[colIdx(sheet, col)] === dup).length, 0,
      sheet + " duplikat bersih");
  }
  assert.strictEqual(sheetRows("Tagihan")
    .filter(r => r[colIdx("Tagihan", "programId")] === progKebersihan)
    .length, tagLainSebelum, "tagihan program lain utuh");
  assert.ok(sheetRows("ProgramIuran").some(r => r[0] === progKebersihan),
    "program lain utuh");
  const hLagi = post({ action: "hapusProgramIuran",
    sessionToken: budi2.sessionToken, programId: dup });
  assert.strictEqual(hLagi.status, "ok");
  assert.strictEqual(hLagi.duplikat, true, "hapus diulang idempoten");
  assert.strictEqual(auditCount("hapus_program_iuran", dup), 1);
});

/* ===== v0.1.0-beta: payload gabungan + metode Tunai/Transfer saja ===== */
ok("v0.1.0-beta berandaBootstrap: dashboard + pengurus 1 request", () => {
  const r = post({ action: "berandaBootstrap",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(r.status, "ok", JSON.stringify(r));
  assert.strictEqual(r.dashboard.status, "ok");
  assert.ok(r.dashboard.jumlahWargaAktif >= 4);
  assert.ok(r.dashboard.wilayah.namaWilayah);
  assert.ok("tagihanSayaBelumLunas" in r.dashboard.kas);
  const pengurus = post({ action: "listPengurus",
    sessionToken: admin2.sessionToken }).pengurus;
  assert.deepStrictEqual(r.pengurus, pengurus);
  assert.deepStrictEqual(r.dashboard.pengurus, pengurus);
  const rDedi = post({ action: "berandaBootstrap",
    sessionToken: dedi.sessionToken });
  assert.strictEqual(rDedi.status, "ok");
  assert.strictEqual(rDedi.dashboard.menungguPersetujuan, 0,
    "warga biasa tidak melihat antrean persetujuan");
});

ok("v0.1.0-beta kasBootstrap pesertaMap/tarikanMap + hak petugas vs warga", () => {
  const buat = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Program Arsip v03",
    nominal: 5000, periode: "bulanan", jatuhTempoHari: 10,
    pesertaMode: "semua", petugasIds: [citraId],
    metodeIds: [metodeMap.tunai.id], clientRef: "uji-arsip-v03" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  const progArsip = buat.id;
  post({ action: "kasBootstrap", sessionToken: budi2.sessionToken });
  assert.strictEqual(post({ action: "arsipProgramIuran",
    sessionToken: budi2.sessionToken, programId: progArsip }).status, "ok");

  // kelola_kas: semua program aktif+arsip, bentuk identik aksi lama.
  const boot = post({ action: "kasBootstrap",
    sessionToken: budi2.sessionToken });
  assert.strictEqual(boot.status, "ok", JSON.stringify(boot));
  for (const pid of [progKebersihan, progKeamanan, progArsip]) {
    assert.ok(Array.isArray(boot.pesertaMap[pid]),
      "pesertaMap kelola_kas ada untuk " + pid);
    assert.ok(boot.tarikanMap[pid] &&
      Array.isArray(boot.tarikanMap[pid].belumBayar),
      "tarikanMap kelola_kas ada untuk " + pid);
  }
  const pesertaLama = post({ action: "getPesertaIuran",
    sessionToken: budi2.sessionToken, programId: progKebersihan });
  assert.strictEqual(pesertaLama.status, "ok", "aksi lama tetap jalan");
  assert.deepStrictEqual(boot.pesertaMap[progKebersihan], pesertaLama.kk);
  const tarikanLama = post({ action: "tarikan",
    sessionToken: budi2.sessionToken, programId: progKebersihan });
  assert.strictEqual(tarikanLama.status, "ok", "aksi lama tetap jalan");
  assert.deepStrictEqual(boot.tarikanMap[progKebersihan].belumBayar,
    tarikanLama.belumBayar);
  assert.deepStrictEqual(boot.tarikanMap[progKebersihan].uangDiTanganSaya,
    tarikanLama.uangDiTanganSaya);

  // petugas: tarikan program tugasnya termasuk arsip (uang/tagihan
  // lama tetap bisa diselesaikan), pesertaMap kosong
  // (peserta tetap khusus kelola_kas seperti getPesertaIuran).
  const bootCitra = post({ action: "kasBootstrap",
    sessionToken: citra.sessionToken });
  assert.deepStrictEqual(bootCitra.pesertaMap, {});
  assert.deepStrictEqual(Object.keys(bootCitra.tarikanMap).sort(),
    [progKebersihan, progArsip].sort(),
    "petugas hanya tarikan program tugasnya, termasuk arsip tugasnya");
  const tarikanCitra = post({ action: "tarikan",
    sessionToken: citra.sessionToken, programId: progKebersihan });
  assert.deepStrictEqual(
    bootCitra.tarikanMap[progKebersihan].belumBayar,
    tarikanCitra.belumBayar);
  assert.deepStrictEqual(
    bootCitra.tarikanMap[progKebersihan].uangDiTanganSaya,
    tarikanCitra.uangDiTanganSaya);

  // warga biasa: kedua map kosong, program arsip tidak tampil.
  const bootDedi = post({ action: "kasBootstrap",
    sessionToken: dedi.sessionToken });
  assert.deepStrictEqual(bootDedi.pesertaMap, {});
  assert.deepStrictEqual(bootDedi.tarikanMap, {});
  assert.ok(!bootDedi.program.some(x => x.id === progArsip));

  assert.strictEqual(post({ action: "hapusProgramIuran",
    sessionToken: budi2.sessionToken, programId: progArsip }).status, "ok",
    "bersihkan program arsip uji");
});

ok("v0.1.0-beta lainnyaBootstrap: warga/kk/jabatan/metode/wilayah 1 request", () => {
  const r = post({ action: "lainnyaBootstrap",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(r.status, "ok", JSON.stringify(r));
  assert.ok(r.warga.length >= 4 && r.kk.length >= 4);
  assert.ok(r.jabatan.length >= 5);
  assert.deepStrictEqual(r.metode.map(m => m.jenis), ["tunai", "transfer"]);
  assert.strictEqual(r.wilayah.namaWilayah, "RT 05 / RW 01 Berkoh");

  const rDedi = post({ action: "lainnyaBootstrap",
    sessionToken: dedi.sessionToken });
  assert.strictEqual(rDedi.status, "ok");
  assert.deepStrictEqual(rDedi.warga, [],
    "tanpa kelola_warga: warga kosong, bukan error");
  assert.deepStrictEqual(rDedi.kk, []);
  assert.ok(rDedi.jabatan.length >= 5);
  assert.ok(rDedi.metode.every(m => String(m.aktif) === "1"),
    "warga biasa hanya metode aktif");

  // Transfer dimatikan: warga tidak melihatnya, pengurus berhak tetap.
  assert.strictEqual(post({ action: "saveMetodePembayaran",
    sessionToken: budi2.sessionToken, id: metodeMap.transfer.id,
    nama: "Transfer", jenis: "transfer", aktif: false }).status, "ok");
  const dediMati = post({ action: "lainnyaBootstrap",
    sessionToken: dedi.sessionToken });
  assert.deepStrictEqual(dediMati.metode.map(m => m.jenis), ["tunai"]);
  const budiMati = post({ action: "lainnyaBootstrap",
    sessionToken: budi2.sessionToken });
  assert.deepStrictEqual(budiMati.warga, [],
    "bendahara tanpa kelola_warga tidak menerima daftar warga");
  assert.strictEqual(budiMati.metode.length, 2,
    "pengurus berhak melihat semua metode termasuk nonaktif");
  assert.strictEqual(
    String(budiMati.metode.find(m => m.jenis === "transfer").aktif), "0");
  assert.strictEqual(post({ action: "saveMetodePembayaran",
    sessionToken: budi2.sessionToken, id: metodeMap.transfer.id,
    nama: "Transfer", jenis: "transfer", aktif: true }).status, "ok");
  const sesudah = post({ action: "listMetodePembayaran",
    sessionToken: budi2.sessionToken }).metode
    .find(m => m.jenis === "transfer");
  assert.match(sesudah.detail, /BCA 123456/,
    "edit tanpa detail tidak menghapus detail Transfer");
});

ok("v0.1.0-beta metode qris/ewallet/lainnya ditolak, bayar qris ditolak", () => {
  for (const jenis of ["qris", "ewallet", "lainnya"]) {
    const r = post({ action: "saveMetodePembayaran",
      sessionToken: budi2.sessionToken, nama: "Metode " + jenis,
      jenis, aktif: true, clientRef: "uji-tolak-" + jenis });
    assert.strictEqual(r.status, "error", jenis + " harus ditolak");
    assert.match(r.message, /hanya boleh Tunai atau Transfer/);
  }
  const editQris = post({ action: "saveMetodePembayaran",
    sessionToken: budi2.sessionToken, id: metodeMap.tunai.id,
    nama: "Tunai", jenis: "qris", aktif: true });
  assert.strictEqual(editQris.status, "error", "ubah jenis ke qris ditolak");
  const dobel = post({ action: "saveMetodePembayaran",
    sessionToken: budi2.sessionToken, nama: "Transfer Lagi",
    jenis: "transfer", aktif: true, clientRef: "uji-tolak-dobel" });
  assert.strictEqual(dobel.status, "error", "Transfer kedua ditolak");
  assert.match(dobel.message, /sudah ada/);
  assert.strictEqual(sheetRows("MetodePembayaran").length, 2);

  // Baris qris yang lolos migrasi (disuntik manual): tidak ditawarkan
  // dan pembayaran dengannya ditolak server.
  ss.sheets.MetodePembayaran.data.push(
    ["metode-qris-suntik", "QRIS", "qris", "1", "QRIS lama", 3,
     "2026-12-30T00:00:00.000Z", "2026-12-30T00:00:00.000Z", ""]);
  try {
    const boot = post({ action: "kasBootstrap",
      sessionToken: budi2.sessionToken });
    assert.ok(!boot.metodeAktif.some(m => m.jenis === "qris"),
      "qris suntik tidak ditawarkan di metodeAktif");
    assert.ok(boot.program.every(p =>
      !p.metodeAktif.some(m => m.jenis === "qris")));
    const t = post({ action: "listTagihan",
      sessionToken: admin2.sessionToken, programId: progKebersihan })
      .tagihan.find(x => x.status === "belum" || x.status === "sebagian");
    assert.ok(t, "ada tagihan belum lunas untuk uji bayar qris");
    const bayar = post({ action: "bayarTagihan",
      sessionToken: budi2.sessionToken, tagihanId: t.id, jumlah: 1000,
      metodeId: "metode-qris-suntik", clientRef: "uji-bayar-qris" });
    assert.strictEqual(bayar.status, "error");
    assert.match(bayar.message, /sudah tidak dipakai/);
  } finally {
    const i = ss.sheets.MetodePembayaran.data
      .findIndex(r => r[0] === "metode-qris-suntik");
    if (i >= 0) ss.sheets.MetodePembayaran.data.splice(i, 1);
  }
});


/* ===== v0.1.0-beta: KK cukup nama + Tahap 3 Tabungan Warga ===== */
let kkNunung, sariTab;
ok("v0.1.0-beta persetujuan memilih KK lama, KK dobel kosong dibersihkan", () => {
  const buatKK = post({ action: "saveKK", sessionToken: admin2.sessionToken,
    namaKepala: "Nunung", alamat: "Rt.5 Rw.1", noRumah: "2",
    clientRef: "uji-kk-nunung" });
  assert.strictEqual(buatKK.status, "ok", JSON.stringify(buatKK));
  kkNunung = buatKK.id;
  assert.strictEqual(post({ action: "registerWarga", nama: "Sari Tabungan",
    hp: "081200000006", pin: "111111", namaKepala: "Nunung",
    alamat: "Rt.5 Rw.1", noRumah: "2" }).status, "ok");
  const list = post({ action: "listWarga",
    sessionToken: admin2.sessionToken }).warga;
  const sari = list.find(w => w.nama === "Sari Tabungan");
  assert.ok(sari && sari.kkId && sari.kkId !== kkNunung,
    "pendaftaran membuat KK menunggu sendiri");
  const kkDobelId = sari.kkId;
  const setujui = post({ action: "approveWarga",
    sessionToken: admin2.sessionToken, wargaId: sari.id, kkId: kkNunung });
  assert.strictEqual(setujui.status, "ok", JSON.stringify(setujui));
  assert.strictEqual(setujui.kkDibersihkanId, kkDobelId);
  assert.ok(!sheetRows("KK").some(r => r[0] === kkDobelId),
    "KK menunggu kosong terhapus, tidak dobel");
  sariTab = post({ action: "login", hp: "081200000006", pin: "111111" });
  assert.strictEqual(sariTab.status, "ok");
  assert.strictEqual(sariTab.profile.kkId, kkNunung,
    "akun terhubung ke KK lama pilihan pengurus");
  // Ulang persetujuan sama: idempoten, tidak error.
  assert.strictEqual(post({ action: "approveWarga",
    sessionToken: admin2.sessionToken, wargaId: sari.id,
    kkId: kkNunung }).duplikat, true);
});

let progTabBebas, progTabQurban;
ok("v0.1.0-beta program tabungan bebas + target, hak akses", () => {
  for (const n of ["ProgramTabungan", "PesertaTabungan",
                   "TransaksiTabungan"])
    assert.ok(ss.sheets[n], "sheet " + n);
  // Warga biasa tidak bisa membuat program.
  assert.strictEqual(post({ action: "saveProgramTabungan",
    sessionToken: citra.sessionToken, nama: "Ngawur", model: "bebas" })
    .status, "error");
  const bebas = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Tabungan Bebas",
    model: "bebas", tanggalMulai: "2026-01-01", pesertaMode: "pilihan",
    pesertaKkIds: [kkNunung, citra.profile.kkId],
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id],
    clientRef: "uji-tab-bebas" });
  assert.strictEqual(bebas.status, "ok", JSON.stringify(bebas));
  progTabBebas = bebas.id;
  const bebasUlang = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Tabungan Bebas",
    model: "bebas", pesertaMode: "pilihan",
    pesertaKkIds: [kkNunung], clientRef: "uji-tab-bebas" });
  assert.strictEqual(bebasUlang.duplikat, true, "clientRef tidak dobel");
  assert.strictEqual(sheetRows("ProgramTabungan")
    .filter(r => r[1] === "Tabungan Bebas").length, 1);
  // Target tanpa tanggal buka ditolak.
  const tanpaTanggal = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Qurban Tanpa Tanggal",
    model: "target", pesertaMode: "semua" });
  assert.strictEqual(tanpaTanggal.status, "error");
  assert.match(tanpaTanggal.message, /tanggal dibagi/);
  const qurban = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Tabungan Qurban",
    deskripsi: "Target qurban", model: "target",
    tanggalMulai: "2026-01-01", tanggalTarikDibuka: "2099-01-01",
    targetNominal: 1000000, setoranMinimum: 10000,
    pesertaMode: "pilihan", pesertaKkIds: [kkNunung],
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id],
    clientRef: "uji-tab-qurban" });
  assert.strictEqual(qurban.status, "ok", JSON.stringify(qurban));
  progTabQurban = qurban.id;
  // Tanggal dibagi tidak boleh sebelum tanggal mulai.
  const dibagiDulu = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Qurban Dibagi Dulu",
    model: "target", tanggalMulai: "2026-06-01",
    tanggalTarikDibuka: "2026-01-01", pesertaMode: "semua",
    metodeIds: [metodeMap.tunai.id] });
  assert.strictEqual(dibagiDulu.status, "error");
  assert.match(dibagiDulu.message,
    /Tanggal dibagi tidak boleh sebelum tanggal mulai/);
  // Tanggal selesai lama dikosongkan saat program diedit:
  // sesudah dibagi program selesai, tidak ada tanggal selesai.
  const editQurban = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, id: progTabQurban,
    nama: "Tabungan Qurban", deskripsi: "Target qurban",
    model: "target", tanggalMulai: "2026-01-01",
    tanggalTarikDibuka: "2099-01-01",
    tanggalSelesai: "2099-06-01",
    targetNominal: 1000000, setoranMinimum: 10000,
    pesertaMode: "pilihan", pesertaKkIds: [kkNunung],
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id],
    clientRef: "uji-tab-qurban-edit" });
  assert.strictEqual(editQurban.status, "ok",
    JSON.stringify(editQurban));
  const barisQurban = sheetRows("ProgramTabungan")
    .find(r => r[0] === progTabQurban);
  assert.strictEqual(String(barisQurban[6] || ""), "",
    "tanggalSelesai lama terhapus saat edit");
});

ok("v0.1.0-beta setor pengurus + setor transfer mandiri diverifikasi", () => {
  const setor = post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progTabQurban,
    kkId: kkNunung, jumlah: 200000, metodeId: metodeMap.tunai.id,
    clientRef: "uji-setor-1" });
  assert.strictEqual(setor.status, "ok", JSON.stringify(setor));
  assert.strictEqual(setor.saldo, 200000);
  const setorUlang = post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progTabQurban,
    kkId: kkNunung, jumlah: 200000, metodeId: metodeMap.tunai.id,
    clientRef: "uji-setor-1" });
  assert.strictEqual(setorUlang.duplikat, true);
  assert.strictEqual(setorUlang.saldo, 200000, "dobel klik tidak dobel saldo");
  // Di bawah minimum ditolak; bukan peserta ditolak.
  assert.strictEqual(post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progTabQurban,
    kkId: kkNunung, jumlah: 5000, metodeId: metodeMap.tunai.id })
    .status, "error");
  assert.strictEqual(post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progTabQurban,
    kkId: citra.profile.kkId, jumlah: 50000,
    metodeId: metodeMap.tunai.id }).status, "error");
  // Warga setor transfer mandiri: saldo belum bertambah sebelum verifikasi.
  const ajukan = post({ action: "ajukanSetorTabungan",
    sessionToken: sariTab.sessionToken, programId: progTabQurban,
    jumlah: 50000, metodeId: metodeMap.transfer.id, buktiRef: "REF-1",
    clientRef: "uji-ajukan-setor-1" });
  assert.strictEqual(ajukan.status, "ok", JSON.stringify(ajukan));
  let bootSari = post({ action: "tabunganBootstrap",
    sessionToken: sariTab.sessionToken });
  let qurbanSari = bootSari.program.find(p => p.id === progTabQurban);
  assert.strictEqual(qurbanSari.saldoSaya, 200000,
    "belum terverifikasi: saldo belum bertambah");
  assert.strictEqual(qurbanSari.progresSaya, 20);
  assert.strictEqual(bootSari.ringkasan.pengajuanMenungguSaya, 1);
  // Warga lain tidak melihat saldo/transaksi KK Nunung.
  const bootCitra = post({ action: "tabunganBootstrap",
    sessionToken: citra.sessionToken });
  assert.ok(!bootCitra.program.some(p => p.id === progTabQurban),
    "bukan peserta: program target tidak tampil");
  assert.ok(!bootCitra.transaksi.some(t => t.kkId === kkNunung),
    "transaksi KK lain tidak bocor");
  assert.strictEqual(bootCitra.bolehKelolaTabungan, false);
  // Verifikasi bendahara.
  const verif = post({ action: "verifikasiSetorTabungan",
    sessionToken: budi2.sessionToken, transaksiId: ajukan.id,
    setujui: true });
  assert.strictEqual(verif.status, "ok", JSON.stringify(verif));
  assert.strictEqual(verif.saldo, 250000);
  assert.strictEqual(post({ action: "verifikasiSetorTabungan",
    sessionToken: budi2.sessionToken, transaksiId: ajukan.id,
    setujui: true }).duplikat, true);
  bootSari = post({ action: "tabunganBootstrap",
    sessionToken: sariTab.sessionToken });
  qurbanSari = bootSari.program.find(p => p.id === progTabQurban);
  assert.strictEqual(qurbanSari.saldoSaya, 250000);
  assert.strictEqual(qurbanSari.terkunci, true);
  // Pengurus melihat total titipan + peserta bernama.
  const bootBudi = post({ action: "tabunganBootstrap",
    sessionToken: budi2.sessionToken });
  const qurbanBudi = bootBudi.program.find(p => p.id === progTabQurban);
  assert.strictEqual(qurbanBudi.totalTitipan, 250000);
  assert.strictEqual(qurbanBudi.peserta[0].namaKepala, "Nunung");
  assert.strictEqual(bootBudi.ringkasan.menungguPengurus, 0);
});

ok("v0.1.0-beta kunci target, tarik darurat beralasan + audit", () => {
  const ajukan = post({ action: "ajukanTarikTabungan",
    sessionToken: sariTab.sessionToken, programId: progTabQurban,
    jumlah: 50000 });
  assert.strictEqual(ajukan.status, "error");
  assert.match(ajukan.message, /terkunci.*2099-01-01/);
  const langsung = post({ action: "catatTarikTabungan",
    sessionToken: budi2.sessionToken, programId: progTabQurban,
    kkId: kkNunung, jumlah: 50000, metodeId: metodeMap.tunai.id });
  assert.strictEqual(langsung.status, "error", "tarik biasa terkunci");
  const daruratTanpaAlasan = post({ action: "catatTarikTabungan",
    sessionToken: budi2.sessionToken, programId: progTabQurban,
    kkId: kkNunung, jumlah: 50000, darurat: true });
  assert.strictEqual(daruratTanpaAlasan.status, "error");
  assert.match(daruratTanpaAlasan.message, /alasan/);
  const darurat = post({ action: "catatTarikTabungan",
    sessionToken: budi2.sessionToken, programId: progTabQurban,
    kkId: kkNunung, jumlah: 50000, metodeId: metodeMap.tunai.id,
    darurat: true, alasan: "Keperluan mendesak keluarga",
    clientRef: "uji-tarik-darurat" });
  assert.strictEqual(darurat.status, "ok", JSON.stringify(darurat));
  assert.strictEqual(darurat.saldo, 250000,
    "v0.1.0-beta tarik mendesak belum cair sebelum persetujuan petugas");
  let bootDarurat = post({ action: "tabunganBootstrap",
    sessionToken: budi2.sessionToken });
  let trxDarurat = bootDarurat.transaksi.find(t => t.id === darurat.id);
  assert.strictEqual(trxDarurat.status, "menunggu_persetujuan");
  assert.strictEqual(trxDarurat.darurat, true);
  assert.strictEqual(trxDarurat.alasan, "Keperluan mendesak keluarga");
  assert.strictEqual(post({ action: "putuskanTarikTabungan",
    sessionToken: budi2.sessionToken, transaksiId: darurat.id,
    setujui: true }).status, "error",
    "pencatat tarik mendesak tidak menyetujui catatannya sendiri");
  const setujuiDarurat = post({ action: "putuskanTarikTabungan",
    sessionToken: admin2.sessionToken, transaksiId: darurat.id,
    setujui: true });
  assert.strictEqual(setujuiDarurat.status, "ok",
    JSON.stringify(setujuiDarurat));
  assert.strictEqual(setujuiDarurat.saldo, 200000);
  bootDarurat = post({ action: "tabunganBootstrap",
    sessionToken: budi2.sessionToken });
  trxDarurat = bootDarurat.transaksi.find(t => t.id === darurat.id);
  assert.strictEqual(trxDarurat.alasan, "Keperluan mendesak keluarga",
    "alasan mendesak tidak tertimpa saat persetujuan");
  assert.ok(auditCount("setujui_tarik_tabungan", darurat.id) >= 1,
    "audit persetujuan tarik mendesak tercatat");
});

ok("v0.1.0-beta tarik bebas: pengajuan mengurangi tersedia, anti dobel", () => {
  assert.strictEqual(post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progTabBebas,
    kkId: kkNunung, jumlah: 100000, metodeId: metodeMap.tunai.id,
    clientRef: "uji-setor-bebas" }).saldo, 100000);
  const ajukan1 = post({ action: "ajukanTarikTabungan",
    sessionToken: sariTab.sessionToken, programId: progTabBebas,
    jumlah: 80000, clientRef: "uji-ajukan-tarik-1" });
  assert.strictEqual(ajukan1.status, "ok", JSON.stringify(ajukan1));
  const ajukan2 = post({ action: "ajukanTarikTabungan",
    sessionToken: sariTab.sessionToken, programId: progTabBebas,
    jumlah: 30000, clientRef: "uji-ajukan-tarik-2" });
  assert.strictEqual(ajukan2.status, "error",
    "tersedia tinggal 20000 sesudah pengajuan menunggu");
  assert.match(ajukan2.message, /bisa ditarik/);
  // Tarik langsung pengurus juga menghormati tersedia.
  assert.strictEqual(post({ action: "catatTarikTabungan",
    sessionToken: budi2.sessionToken, programId: progTabBebas,
    kkId: kkNunung, jumlah: 30000 }).status, "error");
  // Tolak tanpa alasan gagal; tolak beralasan membebaskan tersedia.
  assert.strictEqual(post({ action: "putuskanTarikTabungan",
    sessionToken: budi2.sessionToken, transaksiId: ajukan1.id,
    setujui: false }).status, "error");
  assert.strictEqual(post({ action: "putuskanTarikTabungan",
    sessionToken: budi2.sessionToken, transaksiId: ajukan1.id,
    setujui: false, alasan: "Bendahara belum pegang tunai" }).status, "ok");
  const ajukan3 = post({ action: "ajukanTarikTabungan",
    sessionToken: sariTab.sessionToken, programId: progTabBebas,
    jumlah: 80000, clientRef: "uji-ajukan-tarik-3" });
  assert.strictEqual(ajukan3.status, "ok");
  const setujui = post({ action: "putuskanTarikTabungan",
    sessionToken: budi2.sessionToken, transaksiId: ajukan3.id,
    setujui: true });
  assert.strictEqual(setujui.status, "ok");
  assert.strictEqual(setujui.saldo, 20000);
  // Saldo tidak boleh minus.
  assert.strictEqual(post({ action: "ajukanTarikTabungan",
    sessionToken: sariTab.sessionToken, programId: progTabBebas,
    jumlah: 20001 }).status, "error");
});

ok("v0.1.0-beta koreksi beralasan, arsip/hapus program", () => {
  const boot = post({ action: "tabunganBootstrap",
    sessionToken: budi2.sessionToken });
  const setorBebas = boot.transaksi.find(t =>
    t.programId === progTabBebas && t.jenis === "setor" &&
    t.status === "tercatat");
  assert.ok(setorBebas);
  assert.strictEqual(post({ action: "koreksiTabungan",
    sessionToken: budi2.sessionToken, transaksiId: setorBebas.id,
    jumlah: -10000 }).status, "error", "koreksi wajib alasan");
  const koreksi = post({ action: "koreksiTabungan",
    sessionToken: budi2.sessionToken, transaksiId: setorBebas.id,
    jumlah: -10000, alasan: "Salah catat nominal",
    clientRef: "uji-koreksi-1" });
  assert.strictEqual(koreksi.status, "ok", JSON.stringify(koreksi));
  assert.strictEqual(koreksi.saldo, 10000);
  assert.strictEqual(post({ action: "koreksiTabungan",
    sessionToken: budi2.sessionToken, transaksiId: setorBebas.id,
    jumlah: -999999, alasan: "Terlalu besar" }).status, "error",
    "koreksi membuat minus ditolak");
  // Hapus program bertransaksi ditolak + tawaran arsip.
  const hapus = post({ action: "hapusProgramTabungan",
    sessionToken: budi2.sessionToken, id: progTabBebas });
  assert.strictEqual(hapus.status, "error");
  assert.strictEqual(hapus.code, "PROGRAM_TABUNGAN_ADA_TRANSAKSI");
  assert.strictEqual(hapus.arsipTersedia, true);
  assert.strictEqual(post({ action: "arsipProgramTabungan",
    sessionToken: budi2.sessionToken, id: progTabBebas }).status, "ok");
  // Arsip: setor baru ditolak, saldo warga tetap terlihat.
  assert.strictEqual(post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progTabBebas,
    kkId: kkNunung, jumlah: 10000, metodeId: metodeMap.tunai.id })
    .status, "error");
  const bootSari = post({ action: "tabunganBootstrap",
    sessionToken: sariTab.sessionToken });
  const bebasSari = bootSari.program.find(p => p.id === progTabBebas);
  assert.ok(bebasSari && bebasSari.aktif === false &&
            bebasSari.saldoSaya === 10000,
    "program arsip bersaldo tetap tampil ke warga");
  // Program tanpa transaksi bisa dihapus permanen.
  const kosong = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Tabungan Salah Buat",
    model: "bebas", pesertaMode: "semua" });
  assert.strictEqual(post({ action: "hapusProgramTabungan",
    sessionToken: budi2.sessionToken, id: kosong.id }).status, "ok");
  assert.ok(!sheetRows("ProgramTabungan").some(r => r[0] === kosong.id));
  // Dashboard ringkasan tabungan tanpa request tambahan di UI.
  const dash = post({ action: "dashboard",
    sessionToken: sariTab.sessionToken });
  assert.strictEqual(dash.tabungan.saldoSaya, 210000);
});

/* ===== v0.1.0-beta: Kartu QR KK + laporan PDF Kas/Tabungan ===== */
let kkEkoQr, payloadEko, progTabQr, progKasQr;
ok("v0.1.0-beta KK tanpa HP dapat Kartu QR unik, warga hanya QR sendiri", () => {
  const buat = post({ action: "saveKK", sessionToken: admin2.sessionToken,
    namaKepala: "Eko Tanpa HP", alamat: "Gang Melati", noRumah: "7",
    clientRef: "uji-kk-eko-qr" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  kkEkoQr = buat.id; payloadEko = buat.qrPayload;
  assert.match(payloadEko, /^WARGAKU-KK-v1\|[^|]+\|[^|]+\|[0-9a-f]{24}$/);
  assert.ok(!/123456|pin/i.test(payloadEko), "payload tanpa PIN");
  const daftar = post({ action: "listKK",
    sessionToken: admin2.sessionToken }).kk;
  const nunung = daftar.find(k => k.id === kkNunung);
  assert.ok(nunung.qrPayload && nunung.qrPayload !== payloadEko,
    "kode QR tiap KK unik");
  // Warga biasa: QR Saya miliknya, direktori kosong, kode KK lain
  // tidak ikut terkirim di dashboard.
  const dashSari = post({ action: "dashboard",
    sessionToken: sariTab.sessionToken });
  assert.strictEqual(dashSari.qrSaya.id, kkNunung);
  assert.strictEqual(dashSari.qrSaya.qrPayload, nunung.qrPayload);
  assert.deepStrictEqual(dashSari.qrDirektori, []);
  assert.ok(!JSON.stringify(dashSari).includes(payloadEko),
    "warga tidak menerima kode QR KK lain");
  const dashBudi = post({ action: "dashboard",
    sessionToken: budi2.sessionToken });
  assert.ok(dashBudi.qrDirektori.some(k => k.id === kkEkoQr),
    "pengurus dapat direktori scan Beranda");
  // Validasi: pengurus boleh, warga biasa tidak, QR asing ditolak.
  const valid = post({ action: "validasiQrKK",
    sessionToken: budi2.sessionToken, qrPayload: payloadEko });
  assert.strictEqual(valid.status, "ok");
  assert.strictEqual(valid.kk.namaKepala, "Eko Tanpa HP");
  assert.strictEqual(post({ action: "validasiQrKK",
    sessionToken: sariTab.sessionToken, qrPayload: payloadEko }).status,
    "error", "warga biasa tidak bisa scan untuk transaksi");
  const asing = payloadEko.replace(/WARGAKU-KK-v1\|[^|]+\|/,
    "WARGAKU-KK-v1|rt-lain|");
  const tolakAsing = post({ action: "validasiQrKK",
    sessionToken: budi2.sessionToken, qrPayload: asing });
  assert.strictEqual(tolakAsing.status, "error");
  assert.match(tolakAsing.message, /RT lain/);
  assert.strictEqual(post({ action: "validasiQrKK",
    sessionToken: budi2.sessionToken, qrPayload: "https://contoh.id" })
    .status, "error", "QR bukan kartu KK ditolak");
});

ok("v0.1.0-beta scan QR setor tabungan + iuran, sumber qr/manual diaudit", () => {
  const prog = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Tabungan QR",
    model: "bebas", pesertaMode: "pilihan",
    pesertaKkIds: [kkEkoQr, kkNunung],
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id],
    clientRef: "uji-tab-qr" });
  assert.strictEqual(prog.status, "ok", JSON.stringify(prog));
  progTabQr = prog.id;
  const setorQr = post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progTabQr,
    kkId: kkEkoQr, jumlah: 50000, metodeId: metodeMap.tunai.id,
    qrPayload: payloadEko, clientRef: "uji-setor-qr-1" });
  assert.strictEqual(setorQr.status, "ok", JSON.stringify(setorQr));
  assert.strictEqual(setorQr.saldo, 50000);
  const headerTab = ss.sheets.TransaksiTabungan.data[0];
  const barisQr = sheetRows("TransaksiTabungan")
    .find(r => r[headerTab.indexOf("clientRef")] === "uji-setor-qr-1");
  assert.strictEqual(barisQr[headerTab.indexOf("sumber")], "qr");
  // Kartu orang lain untuk KK terpilih: transaksi dibatalkan.
  const nunungPayload = post({ action: "listKK",
    sessionToken: admin2.sessionToken }).kk
    .find(k => k.id === kkNunung).qrPayload;
  const salah = post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progTabQr,
    kkId: kkEkoQr, jumlah: 10000, metodeId: metodeMap.tunai.id,
    qrPayload: nunungPayload, clientRef: "uji-setor-salah" });
  assert.strictEqual(salah.status, "error");
  assert.match(salah.message, /salah orang/);
  // Manual tetap bisa (kartu tertinggal), sumber tercatat manual.
  const setorManual = post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progTabQr,
    kkId: kkEkoQr, jumlah: 25000, metodeId: metodeMap.tunai.id,
    clientRef: "uji-setor-manual-1" });
  assert.strictEqual(setorManual.saldo, 75000);
  const barisManual = sheetRows("TransaksiTabungan")
    .find(r => r[headerTab.indexOf("clientRef")] === "uji-setor-manual-1");
  assert.strictEqual(barisManual[headerTab.indexOf("sumber")], "manual");
  // Iuran via scan.
  const kas = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Kas QR", nominal: 30000,
    periode: "bulanan", jatuhTempoHari: 10, pesertaMode: "peserta",
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id],
    clientRef: "uji-kas-qr" });
  assert.strictEqual(kas.status, "ok", JSON.stringify(kas));
  progKasQr = kas.id;
  assert.strictEqual(post({ action: "savePesertaIuran",
    sessionToken: budi2.sessionToken, programId: progKasQr,
    peserta: [{ kkId: kkEkoQr, peserta: true },
              { kkId: kkNunung, peserta: true }] }).status, "ok");
  assert.strictEqual(post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: progKasQr,
    periodeKey: "2026-12" }).status, "ok");
  const tagihanEko = post({ action: "listTagihan",
    sessionToken: budi2.sessionToken, programId: progKasQr }).tagihan
    .find(t => t.kkId === kkEkoQr && t.periodeKey === "2026-12");
  const bayarQr = post({ action: "bayarTagihan",
    sessionToken: budi2.sessionToken, tagihanId: tagihanEko.id,
    jumlah: 30000, metodeId: metodeMap.tunai.id,
    qrPayload: payloadEko, clientRef: "uji-bayar-qr-1" });
  assert.strictEqual(bayarQr.status, "ok", JSON.stringify(bayarQr));
  assert.strictEqual(bayarQr.pembayaran[0].sumber, "qr");
  const headerBayar = ss.sheets.Pembayaran.data[0];
  const barisBayar = sheetRows("Pembayaran")
    .find(r => String(r[headerBayar.indexOf("clientRef")])
      .startsWith("uji-bayar-qr-1"));
  assert.strictEqual(barisBayar[headerBayar.indexOf("sumber")], "qr");
  assert.ok(sheetRows("Audit").some(r => r[4] === "bayar_iuran" &&
    String(r[6]).includes("sumber:qr")), "audit transaksi QR");
});

ok("v0.1.0-beta buat ulang kode QR: kartu lama mati, idempoten, audit", () => {
  const lama = payloadEko;
  const baru = post({ action: "buatUlangQrKK",
    sessionToken: admin2.sessionToken, kkId: kkEkoQr,
    clientRef: "uji-buat-ulang-qr-1" });
  assert.strictEqual(baru.status, "ok", JSON.stringify(baru));
  assert.notStrictEqual(baru.qrPayload, lama);
  payloadEko = baru.qrPayload;
  assert.strictEqual(post({ action: "validasiQrKK",
    sessionToken: budi2.sessionToken, qrPayload: lama }).status,
    "error", "QR lama ditolak sesudah buat ulang");
  assert.strictEqual(post({ action: "validasiQrKK",
    sessionToken: budi2.sessionToken, qrPayload: payloadEko }).status,
    "ok");
  const ulang = post({ action: "buatUlangQrKK",
    sessionToken: admin2.sessionToken, kkId: kkEkoQr,
    clientRef: "uji-buat-ulang-qr-1" });
  assert.strictEqual(ulang.duplikat, true);
  assert.strictEqual(ulang.qrPayload, payloadEko,
    "retry buat ulang tidak mengganti kode lagi");
  assert.strictEqual(post({ action: "buatUlangQrKK",
    sessionToken: citra.sessionToken, kkId: kkEkoQr }).status, "error",
    "warga biasa tidak bisa buat ulang kode");
  assert.ok(sheetRows("Audit").some(r =>
    r[4] === "buat_ulang_qr_kk" && r[5] === kkEkoQr), "audit buat ulang");
});

ok("v0.1.0-beta laporan PDF kas: total cocok saldo aplikasi, hak nama", () => {
  // Pengeluaran + transfer agar ringkasan lengkap.
  assert.strictEqual(post({ action: "kasPengeluaran",
    sessionToken: budi2.sessionToken, programId: progKasQr,
    jumlah: 5000, keterangan: "Beli sapu",
    clientRef: "uji-keluar-qr" }).status, "ok");
  const lap = post({ action: "laporanKasPdf",
    sessionToken: budi2.sessionToken, programId: progKasQr,
    mulai: "", selesai: "" });
  assert.strictEqual(lap.status, "ok", JSON.stringify(lap));
  const r = lap.program[0].ringkasan;
  assert.strictEqual(r.pemasukanIuran, 30000);
  assert.strictEqual(r.pengeluaran, 5000);
  assert.strictEqual(r.saldoAkhir, 25000);
  const boot = post({ action: "kasBootstrap",
    sessionToken: budi2.sessionToken });
  const saldoApp = boot.laporan.program
    .find(x => x.programId === progKasQr).saldo;
  assert.strictEqual(r.saldoAkhir, saldoApp,
    "total PDF sama dengan saldo layar aplikasi");
  assert.strictEqual(r.saldoSekarang, saldoApp);
  assert.ok(lap.program[0].tagihan.some(t =>
    t.kkNama === "Nunung" && t.status !== "lunas"),
    "pengurus melihat nama penunggak");
  assert.ok(lap.penandaTangan.bendahara.jabatan);
  assert.ok(lap.penandaTangan.ketua.jabatan);
  // Periode kosong di masa lalu: saldo awal 0, tidak ada rincian.
  const lapLama = post({ action: "laporanKasPdf",
    sessionToken: budi2.sessionToken, programId: progKasQr,
    mulai: "2020-01-01", selesai: "2020-01-31" });
  assert.strictEqual(lapLama.program[0].ringkasan.saldoAkhir, 0);
  assert.strictEqual(lapLama.program[0].rincian.length, 0);
  // Warga biasa: ringkasan transparan, nama penunggak lain tidak ada.
  const lapWarga = post({ action: "laporanKasPdf",
    sessionToken: sariTab.sessionToken, programId: progKasQr,
    mulai: "", selesai: "" });
  assert.strictEqual(lapWarga.status, "ok");
  assert.ok(!JSON.stringify(lapWarga).includes("Eko Tanpa HP"),
    "nama KK lain tidak terkirim ke warga biasa");
  assert.ok(lapWarga.program[0].tagihan.every(t =>
    t.kkNama === "Nunung"), "warga hanya tagihan KK sendiri");
  assert.strictEqual(lapWarga.total.saldoAkhir, 25000);
});

ok("v0.1.0-beta laporan PDF tabungan: rekonsiliasi + warga hanya KK sendiri", () => {
  const lap = post({ action: "laporanTabunganPdf",
    sessionToken: budi2.sessionToken, programId: progTabQr,
    mulai: "", selesai: "" });
  assert.strictEqual(lap.status, "ok", JSON.stringify(lap));
  const r = lap.program[0].ringkasan;
  assert.strictEqual(r.setor, 75000);
  assert.strictEqual(r.saldoAkhir, 75000);
  assert.strictEqual(r.totalTitipanSekarang, 75000);
  const boot = post({ action: "tabunganBootstrap",
    sessionToken: budi2.sessionToken });
  const progApp = boot.program.find(x => x.id === progTabQr);
  assert.strictEqual(r.saldoAkhir, progApp.totalTitipan,
    "total PDF sama dengan total titipan layar");
  assert.strictEqual(lap.program[0].saldoPerKK
    .reduce((a, k) => a + k.saldo, 0), r.saldoAkhir,
    "saldo per KK menjumlah ke saldo akhir");
  assert.ok(lap.program[0].rincian.some(t => t.sumber === "qr"));
  // Warga: hanya KK sendiri, nama/saldo Eko tidak terkirim.
  const lapSari = post({ action: "laporanTabunganPdf",
    sessionToken: sariTab.sessionToken, programId: "semua",
    mulai: "", selesai: "" });
  assert.strictEqual(lapSari.status, "ok");
  assert.strictEqual(lapSari.bolehSemuaNama, false);
  assert.ok(!JSON.stringify(lapSari).includes("Eko Tanpa HP"),
    "laporan warga tidak memuat KK lain");
  assert.ok(lapSari.program.every(x => x.saldoPerKK
    .every(k => k.kkId === kkNunung)));
  // Periode sesudah semua transaksi: saldo awal = saldo akhir.
  const lapDepan = post({ action: "laporanTabunganPdf",
    sessionToken: budi2.sessionToken, programId: progTabQr,
    mulai: "2099-01-01", selesai: "2099-01-31" });
  assert.strictEqual(lapDepan.program[0].ringkasan.saldoAwal, 75000);
  assert.strictEqual(lapDepan.program[0].ringkasan.saldoAkhir, 75000);
  assert.strictEqual(lapDepan.program[0].rincian.length, 0);
  // Rentang terbalik ditolak jelas.
  assert.strictEqual(post({ action: "laporanTabunganPdf",
    sessionToken: budi2.sessionToken, mulai: "2026-12-31",
    selesai: "2026-12-01" }).status, "error");
});


/* ===== v0.1.0-beta: Data Warga satu daftar + Tahap 4 Ronda/Kegiatan/Foto ===== */
ok("v0.1.0-beta Data Warga: badge akun HP vs kartu QR saja", () => {
  const list = post({ action: "listKK", sessionToken: admin2.sessionToken });
  const eko = list.kk.find(k => k.id === kkEkoQr);
  const nunung = list.kk.find(k => k.id === kkNunung);
  assert.strictEqual(eko.punyaAkun, false, "Eko tanpa HP = kartu QR saja");
  assert.strictEqual(nunung.punyaAkun, true, "Nunung punya akun HP");
});

ok("v0.1.0-beta periode laporan ISO mentah menjadi nama bulan", () => {
  const header = ss.sheets.Tagihan.data[0];
  const idxLabel = header.indexOf("labelPeriode");
  const idxProg = header.indexOf("programId");
  const row = ss.sheets.Tagihan.data.slice(1)
    .find(r => r[idxProg] === progKasQr);
  const lama = row[idxLabel];
  row[idxLabel] = "2026-11-30T17:00:00.000Z"; // 1 Des 2026 WIB
  const lap = post({ action: "laporanKasPdf",
    sessionToken: budi2.sessionToken, programId: progKasQr,
    mulai: "", selesai: "" });
  assert.ok(lap.program[0].tagihan.some(t =>
    t.labelPeriode === "Desember 2026"),
    "label periode manusiawi: " +
    JSON.stringify(lap.program[0].tagihan.map(t => t.labelPeriode)));
  row[idxLabel] = lama;
});

let kegiatanId;
ok("v0.1.0-beta ronda: edit regu kosong lalu ubah regu terisi", () => {
  const kini = new Date();
  const hariIni = ((kini.getUTCDay() + 6) % 7) + 1; // 1=Senin
  const namaHari = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat",
    "Sabtu", "Minggu"];
  let boot = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(boot.ronda.regu.length, 7,
    "regu kosong awal tetap 7 hari");
  boot.ronda.regu.forEach((r, i) => {
    assert.strictEqual(r.hari, i + 1, "hari angka 1-7");
    assert.strictEqual(typeof r.hari, "number");
    assert.strictEqual(r.namaHari, namaHari[i + 1], "namaHari label");
    assert.deepStrictEqual(r.kkIds, [], "awal kosong");
  });
  assert.strictEqual(boot.ronda.hariIni, hariIni);
  assert.strictEqual(boot.ronda.namaHariIni, namaHari[hariIni]);
  assert.strictEqual(boot.ronda.malamIni.hari, hariIni);
  assert.strictEqual(boot.ronda.malamIni.namaHari, namaHari[hariIni]);
  // Isi regu hari ini dari kosong (warga Kartu QR saja ikut).
  const isi = post({ action: "saveRondaRegu",
    sessionToken: admin2.sessionToken, hari: hariIni,
    kkIds: [kkEkoQr], clientRef: "uji-v061-regu-kosong" });
  assert.strictEqual(isi.status, "ok", JSON.stringify(isi));
  assert.deepStrictEqual(
    isi.regu.find(r => r.hari === hariIni).nama, ["Eko Tanpa HP"]);
  boot = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  assert.deepStrictEqual(boot.ronda.malamIni.nama, ["Eko Tanpa HP"],
    "ronda malam ini benar sesudah isi regu kosong");
  // Ubah regu terisi: tambah Nunung.
  const ubah = post({ action: "saveRondaRegu",
    sessionToken: admin2.sessionToken, hari: hariIni,
    kkIds: [kkEkoQr, kkNunung], clientRef: "uji-v061-regu-ubah" });
  assert.strictEqual(ubah.status, "ok", JSON.stringify(ubah));
  boot = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  assert.ok(boot.ronda.malamIni.nama.includes("Eko Tanpa HP"));
  assert.ok(boot.ronda.malamIni.nama.includes("Nunung"),
    "ronda malam ini benar sesudah ubah regu terisi");
});

ok("v0.1.0-beta ronda: regu seminggu sekali, malam ini, izin/tukar, libur", () => {
  const kini = new Date();
  const hariIni = ((kini.getUTCDay() + 6) % 7) + 1; // 1=Senin
  const simpan = post({ action: "saveRondaRegu",
    sessionToken: admin2.sessionToken, hari: hariIni,
    kkIds: [kkEkoQr, kkNunung], clientRef: "uji-ronda-regu" });
  assert.strictEqual(simpan.status, "ok", JSON.stringify(simpan));
  const hariLain = hariIni === 7 ? 1 : hariIni + 1;
  const dobel = post({ action: "saveRondaRegu",
    sessionToken: admin2.sessionToken, hari: hariLain,
    kkIds: [kkNunung] });
  assert.strictEqual(dobel.status, "error",
    "satu orang hanya ronda seminggu sekali");
  let boot = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(boot.status, "ok", JSON.stringify(boot));
  assert.ok(boot.ronda.malamIni.nama.includes("Eko Tanpa HP"),
    "warga tanpa HP ikut ronda malam ini");
  assert.ok(boot.ronda.malamIni.nama.includes("Nunung"));
  const dash = post({ action: "dashboard",
    sessionToken: admin2.sessionToken });
  assert.ok(dash.rondaMalamIni.nama.includes("Eko Tanpa HP"),
    "Beranda membawa ronda malam ini tanpa request tambahan");
  // Warga mengajukan tukar untuk minggu depan, pengurus menyetujui.
  const depan = new Date(kini.getTime() + 7 * 86400000)
    .toISOString().slice(0, 10);
  const ajukan = post({ action: "ajukanIzinRonda",
    sessionToken: sariTab.sessionToken, tanggal: depan, jenis: "tukar",
    penggantiKkId: budi2.profile.kkId,
    alasan: "Ada acara keluarga",
    clientRef: "uji-izin-ronda" });
  assert.strictEqual(ajukan.status, "ok", JSON.stringify(ajukan));
  boot = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  assert.ok(boot.ronda.pengecualian.some(x =>
    x.id === ajukan.id && x.status === "menunggu"));
  assert.strictEqual(post({ action: "putuskanIzinRonda",
    sessionToken: sariTab.sessionToken, id: ajukan.id, setujui: true })
    .status, "error", "warga tidak menyetujui izinnya sendiri");
  assert.strictEqual(post({ action: "putuskanIzinRonda",
    sessionToken: admin2.sessionToken, id: ajukan.id, setujui: true })
    .status, "ok");
  // Libur tanggal tertentu oleh pengurus + kehadiran malam ini.
  const liburTgl = new Date(kini.getTime() + 14 * 86400000)
    .toISOString().slice(0, 10);
  assert.strictEqual(post({ action: "saveRondaPengecualian",
    sessionToken: admin2.sessionToken, tanggal: liburTgl, jenis: "libur",
    alasan: "Hujan deras", clientRef: "uji-ronda-libur" }).status, "ok");
  const hadir = post({ action: "catatKehadiranRonda",
    sessionToken: admin2.sessionToken,
    tanggal: boot.ronda.tanggalHariIni, kkId: kkEkoQr, status: "hadir",
    clientRef: "uji-hadir-ronda" });
  assert.strictEqual(hadir.status, "ok", JSON.stringify(hadir));
  boot = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  assert.ok(boot.ronda.kehadiran.some(x =>
    x.kkId === kkEkoQr && x.status === "hadir"));
});

ok("v0.1.0-beta kegiatan: RSVP, kehadiran tanpa HP, rekap + privasi nama", () => {
  const buat = post({ action: "saveKegiatan",
    sessionToken: admin2.sessionToken, judul: "Kerja Bakti Selokan",
    tanggal: "2099-01-03", jam: "07:00", lokasi: "Gang Melati",
    keterangan: "Bawa cangkul", pesertaMode: "semua",
    clientRef: "uji-kegiatan-1" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  kegiatanId = buat.id;
  assert.strictEqual(post({ action: "responKegiatan",
    sessionToken: sariTab.sessionToken, kegiatanId,
    status: "berhalangan", alasan: "Sakit",
    clientRef: "uji-rsvp-1" }).status, "ok");
  assert.strictEqual(post({ action: "catatKehadiranKegiatan",
    sessionToken: admin2.sessionToken, kegiatanId, kkId: kkEkoQr,
    status: "hadir", clientRef: "uji-hadir-kegiatan" }).status, "ok");
  const bootAdmin = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  const kegAdmin = bootAdmin.kegiatan.find(k => k.id === kegiatanId);
  assert.ok(kegAdmin.peserta.some(p => p.namaKepala === "Eko Tanpa HP"),
    "pengurus melihat peserta termasuk tanpa HP");
  assert.strictEqual(kegAdmin.rekap.hadir, 1);
  const bootSari = post({ action: "kegiatanBootstrap",
    sessionToken: sariTab.sessionToken });
  const kegSari = bootSari.kegiatan.find(k => k.id === kegiatanId);
  assert.strictEqual(kegSari.responSaya.status, "berhalangan");
  assert.ok(!kegSari.kehadiran.some(x => x.kkId === kkEkoQr),
    "nama kehadiran warga lain tidak bocor ke warga biasa");
  const dash = post({ action: "dashboard",
    sessionToken: sariTab.sessionToken });
  assert.ok(dash.kegiatanTerdekat &&
    dash.kegiatanTerdekat.judul === "Kerja Bakti Selokan");
});

ok("v0.1.0-beta foto kegiatan: unggah warga menunggu persetujuan, Drive RT", () => {
  const jpegKecil = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9])
    .toString("base64");
  const unggah = post({ action: "uploadFotoKegiatan",
    sessionToken: sariTab.sessionToken, kegiatanId,
    dataBase64: jpegKecil, mimeType: "image/jpeg",
    keterangan: "Selokan sebelum dibersihkan", jenisFoto: "sebelum",
    clientRef: "uji-foto-1" });
  assert.strictEqual(unggah.status, "ok", JSON.stringify(unggah));
  const ulang = post({ action: "uploadFotoKegiatan",
    sessionToken: sariTab.sessionToken, kegiatanId,
    dataBase64: jpegKecil, mimeType: "image/jpeg",
    keterangan: "Selokan sebelum dibersihkan", jenisFoto: "sebelum",
    clientRef: "uji-foto-1" });
  assert.strictEqual(ulang.duplikat, true, "unggah dobel tidak dobel foto");
  let bootCitra = post({ action: "kegiatanBootstrap",
    sessionToken: citra.sessionToken });
  let kegCitra = bootCitra.kegiatan.find(k => k.id === kegiatanId);
  assert.ok(!kegCitra.foto.some(f => f.id === unggah.id),
    "foto menunggu tidak tampil ke warga lain");
  let bootAdmin = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  let foto = bootAdmin.kegiatan.find(k => k.id === kegiatanId)
    .foto.find(f => f.id === unggah.id);
  assert.strictEqual(foto.status, "menunggu");
  assert.ok(foto.thumbnailUrl.includes("drive"), "thumbnail Drive ada");
  assert.strictEqual(post({ action: "putuskanFotoKegiatan",
    sessionToken: admin2.sessionToken, id: unggah.id, setujui: true })
    .status, "ok");
  bootCitra = post({ action: "kegiatanBootstrap",
    sessionToken: citra.sessionToken });
  kegCitra = bootCitra.kegiatan.find(k => k.id === kegiatanId);
  assert.ok(kegCitra.foto.some(f => f.id === unggah.id &&
    f.status === "disetujui"), "foto disetujui tampil ke semua warga");
  // Terlalu besar ditolak jelas.
  const besar = post({ action: "uploadFotoKegiatan",
    sessionToken: sariTab.sessionToken, kegiatanId,
    dataBase64: "A".repeat(2200000), mimeType: "image/jpeg",
    keterangan: "Besar", jenisFoto: "umum" });
  assert.strictEqual(besar.status, "error");
  assert.match(besar.message, /terlalu besar|ukuran/i);
  // Pengurus bisa menghapus foto.
  assert.strictEqual(post({ action: "hapusFotoKegiatan",
    sessionToken: admin2.sessionToken, id: unggah.id }).status, "ok");
  bootAdmin = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  assert.ok(!bootAdmin.kegiatan.find(k => k.id === kegiatanId)
    .foto.some(f => f.id === unggah.id), "foto terhapus tidak tampil");
});


/* ===== v0.1.0-beta: Jimpitan + Pengganti + Pertemuan + Pencocokan + Laporan ===== */
let rina, joko, sinta, tono, umar, progJimpitan, hariRondaUji,
    tanggalRondaUji;
function buatWargaUji(nama, hp, noRumah) {
  assert.strictEqual(post({ action: "registerWarga", nama, hp,
    pin: "111111", alamat: "Gang Uji", noRumah }).status, "ok", nama);
  const w = post({ action: "listWarga",
    sessionToken: admin2.sessionToken }).warga
    .find(x => x.nama === nama);
  assert.ok(w, nama + " terdaftar");
  assert.strictEqual(post({ action: "approveWarga",
    sessionToken: admin2.sessionToken, wargaId: w.id }).status, "ok");
  const login = post({ action: "login", hp, pin: "111111" });
  assert.strictEqual(login.status, "ok", nama + " login");
  return login;
}
function beriJabatan(wargaId, namaJabatan) {
  const j = post({ action: "listJabatan",
    sessionToken: admin2.sessionToken }).jabatan
    .find(x => x.nama === namaJabatan);
  assert.ok(j, "jabatan " + namaJabatan);
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId,
    jabatanIds: [j.id] }).status, "ok");
  return j;
}
ok("v0.1.0-beta persiapan aktor jimpitan/pengganti/pertemuan/laporan", () => {
  rina = buatWargaUji("Rina Ronda", "081200000010", "21");
  joko = buatWargaUji("Joko Ketua", "081200000011", "22");
  sinta = buatWargaUji("Sinta Calon", "081200000012", "23");
  tono = buatWargaUji("Tono Petugas", "081200000013", "24");
  umar = buatWargaUji("Umar KetuaRT", "081200000014", "25");
  beriJabatan(rina.profile.id, "Seksi Keamanan"); // ronda + laporan
  beriJabatan(umar.profile.id, "Wakil Ketua RT"); // warga + kegiatan + laporan
  const boot = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  hariRondaUji = boot.ronda.hariIni;
  tanggalRondaUji = boot.ronda.tanggalHariIni;
  assert.strictEqual(post({ action: "saveRondaRegu",
    sessionToken: admin2.sessionToken, hari: hariRondaUji,
    kkIds: [kkEkoQr, kkNunung, joko.profile.kkId],
    clientRef: "uji-v07-regu" }).status, "ok");
  const prog = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Kas Jimpitan",
    nominal: 0, periode: "fleksibel", pesertaMode: "peserta",
    metodeIds: [metodeMap.tunai.id], clientRef: "uji-prog-jimpitan" });
  assert.strictEqual(prog.status, "ok", JSON.stringify(prog));
  progJimpitan = prog.id;
});

ok("v0.1.0-beta jimpitan: pengaturan + ketua regu dari regu hari itu", () => {
  assert.strictEqual(post({ action: "saveJimpitanPengaturan",
    sessionToken: citra.sessionToken, aktif: true,
    nominalAnjuran: 500, programKasId: progJimpitan }).status,
    "error", "warga biasa tidak mengatur jimpitan");
  const simpan = post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: true,
    nominalAnjuran: 500, programKasId: progJimpitan,
    clientRef: "uji-jimpitan-atur" });
  assert.strictEqual(simpan.status, "ok", JSON.stringify(simpan));
  assert.strictEqual(simpan.pengaturan.aktif, true);
  // programKasId dari klien diabaikan: kas "Keamanan" yang sudah
  // ada (dibuat tes kas sebelumnya) dipakai jadi tujuan, bukan
  // "Kas Jimpitan" pilihan klien.
  assert.strictEqual(simpan.pengaturan.programKasNama, "Keamanan");
  assert.match(simpan.message, /masuk kas Keamanan/);
  assert.notStrictEqual(simpan.pengaturan.programKasId, progJimpitan);
  progJimpitan = simpan.pengaturan.programKasId;
  const headerProg = ss.sheets.ProgramIuran.data[0];
  const barisKeamanan = sheetRows("ProgramIuran").filter(r =>
    String(r[headerProg.indexOf("nama")]).trim().toLowerCase() ===
    "keamanan");
  assert.strictEqual(barisKeamanan.length, 1, "satu kas Keamanan");
  assert.strictEqual(
    String(barisKeamanan[0][headerProg.indexOf("aktif")]), "1");
  const ulang = post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: true,
    nominalAnjuran: 500, programKasId: progJimpitan,
    clientRef: "uji-jimpitan-atur" });
  assert.strictEqual(ulang.duplikat, true);
  assert.strictEqual(post({ action: "saveKetuaRegu",
    sessionToken: budi2.sessionToken, hari: hariRondaUji,
    ketuaWargaId: joko.profile.id }).status, "error",
    "bendahara saja tidak mengatur ketua regu");
  const bukanRegu = post({ action: "saveKetuaRegu",
    sessionToken: rina.sessionToken, hari: hariRondaUji,
    ketuaWargaId: sinta.profile.id });
  assert.strictEqual(bukanRegu.status, "error");
  assert.match(bukanRegu.message, /bukan anggota regu/);
  const ketua = post({ action: "saveKetuaRegu",
    sessionToken: rina.sessionToken, hari: hariRondaUji,
    ketuaWargaId: joko.profile.id, clientRef: "uji-ketua-regu" });
  assert.strictEqual(ketua.status, "ok", JSON.stringify(ketua));
  const entry = ketua.ketuaRegu.find(k => k.hari === hariRondaUji);
  assert.strictEqual(entry.ketuaNama, "Joko Ketua");
  assert.strictEqual(entry.ketuaKkId, joko.profile.kkId);
  const bootJoko = post({ action: "kegiatanBootstrap",
    sessionToken: joko.sessionToken });
  assert.strictEqual(bootJoko.jimpitan.bolehLapor, true);
  assert.deepStrictEqual(bootJoko.jimpitan.hariSaya, [hariRondaUji]);
  assert.ok(bootJoko.jimpitan.rumah.length >= 5,
    "rumah jimpitan dari Data Warga aktif");
  assert.deepStrictEqual(bootJoko.jimpitan.programKas, [],
    "ketua biasa tidak menerima pilihan program kas");
  const bootRina = post({ action: "kegiatanBootstrap",
    sessionToken: rina.sessionToken });
  assert.ok(bootRina.jimpitan.programKas
    .some(p => p.id === progJimpitan));
  const akunJoko = bootRina.jimpitan.akunAktif
    .find(a => a.wargaId === joko.profile.id);
  assert.ok(akunJoko, "akunAktif untuk pilihan ketua regu");
  assert.strictEqual(akunJoko.id, joko.profile.id);
  assert.strictEqual(akunJoko.nama, "Joko Ketua");
  assert.strictEqual(akunJoko.kkId, joko.profile.kkId);
  assert.deepStrictEqual(bootJoko.jimpitan.akunAktif, [],
    "daftar akun hanya pengurus ronda");
  assert.ok(bootRina.programKas.some(p => p.id === progJimpitan));
});

ok("v0.1.0-beta ketua terlepas saat dikeluarkan dari regu hari itu", () => {
  // Urutan Portal: anggota dulu, baru ketua dari anggota hari itu.
  // Mengeluarkan ketua dari regu mengosongkan ketua otomatis.
  const tanpaJoko = post({ action: "saveRondaRegu",
    sessionToken: admin2.sessionToken, hari: hariRondaUji,
    kkIds: [kkEkoQr, kkNunung], clientRef: "uji-v084-regu-tanpa-ketua" });
  assert.strictEqual(tanpaJoko.status, "ok", JSON.stringify(tanpaJoko));
  const boot = post({ action: "kegiatanBootstrap",
    sessionToken: rina.sessionToken });
  const entry = boot.jimpitan.ketuaRegu
    .find(k => k.hari === hariRondaUji);
  assert.strictEqual(entry.ketuaWargaId, "",
    "ketua otomatis kosong sesudah dikeluarkan dari regu");
  assert.strictEqual(entry.ketuaNama, "");
  const bootJoko = post({ action: "kegiatanBootstrap",
    sessionToken: joko.sessionToken });
  assert.deepStrictEqual(bootJoko.jimpitan.hariSaya, [],
    "bekas ketua tidak lagi bisa lapor jimpitan hari itu");
  // Pulihkan regu + ketua untuk tes jimpitan berikutnya.
  assert.strictEqual(post({ action: "saveRondaRegu",
    sessionToken: admin2.sessionToken, hari: hariRondaUji,
    kkIds: [kkEkoQr, kkNunung, joko.profile.kkId],
    clientRef: "uji-v084-regu-pulih" }).status, "ok");
  const ketuaLagi = post({ action: "saveKetuaRegu",
    sessionToken: rina.sessionToken, hari: hariRondaUji,
    ketuaWargaId: joko.profile.id, clientRef: "uji-v084-ketua-pulih" });
  assert.strictEqual(ketuaLagi.status, "ok", JSON.stringify(ketuaLagi));
  assert.strictEqual(ketuaLagi.ketuaRegu
    .find(k => k.hari === hariRondaUji).ketuaNama, "Joko Ketua",
    "jimpitan memakai ketua terpilih dari anggota regu");
});

let sesiJimpitanId;
ok("v0.1.0-beta jimpitan: draft ketua, lapor, konfirmasi sekali ke kas", () => {
  const boot = post({ action: "kegiatanBootstrap",
    sessionToken: joko.sessionToken });
  const rumah = boot.jimpitan.rumah;
  const catatan = rumah.map(r => {
    if (r.kkId === kkEkoQr)
      return { kkId: r.kkId, status: "kosong", nominal: 9999,
               keterangan: "Rumah kosong" };
    if (r.kkId === kkNunung)
      return { kkId: r.kkId, status: "ada", nominal: 1000 };
    if (r.kkId === joko.profile.kkId)
      return { kkId: r.kkId, status: "ada", nominal: 500 };
    return null; // sisanya tidak disebut -> kosong oleh server
  }).filter(Boolean);
  assert.strictEqual(post({ action: "saveJimpitanSesi",
    sessionToken: sinta.sessionToken, tanggal: tanggalRondaUji,
    catatan, lapor: false }).status, "error",
    "bukan ketua regu tidak bisa mencatat");
  const draft = post({ action: "saveJimpitanSesi",
    sessionToken: joko.sessionToken, tanggal: tanggalRondaUji,
    catatan, lapor: false, clientRef: "uji-jimpitan-draft" });
  assert.strictEqual(draft.status, "ok", JSON.stringify(draft));
  sesiJimpitanId = draft.id;
  assert.strictEqual(draft.sesi.status, "draft");
  assert.strictEqual(draft.sesi.total, 1500,
    "kosong nominal dipaksa 0 oleh server");
  assert.strictEqual(draft.sesi.jumlahAda, 2);
  assert.strictEqual(draft.sesi.jumlahKosong, rumah.length - 2);
  assert.ok(draft.sesi.kosong.some(k =>
    k.kkId === kkEkoQr && k.keterangan === "Rumah kosong"));
  assert.strictEqual(draft.sesi.ketuaNama, "Joko Ketua");
  // Draft tidak tampil ke warga biasa.
  const bootCitra = post({ action: "kegiatanBootstrap",
    sessionToken: citra.sessionToken });
  assert.ok(!bootCitra.jimpitan.sesi.some(s => s.id === sesiJimpitanId),
    "draft jimpitan tidak bocor");
  // Edit tanggal sama + lapor: total baru, tidak dobel sesi.
  const catatan2 = catatan.map(c => c.kkId === kkNunung
    ? { ...c, nominal: 2000 } : c);
  const lapor = post({ action: "saveJimpitanSesi",
    sessionToken: joko.sessionToken, tanggal: tanggalRondaUji,
    catatan: catatan2, lapor: true, clientRef: "uji-jimpitan-lapor" });
  assert.strictEqual(lapor.status, "ok", JSON.stringify(lapor));
  assert.strictEqual(lapor.id, sesiJimpitanId);
  assert.strictEqual(lapor.sesi.status, "dilaporkan");
  assert.strictEqual(lapor.sesi.total, 2500);
  const retry = post({ action: "saveJimpitanSesi",
    sessionToken: joko.sessionToken, tanggal: tanggalRondaUji,
    catatan: catatan2, lapor: true, clientRef: "uji-jimpitan-lapor" });
  assert.strictEqual(retry.duplikat, true);
  assert.strictEqual(sheetRows("JimpitanSesi")
    .filter(r => r[1] === tanggalRondaUji).length, 1,
    "sesi tanggal sama tidak dobel");
  assert.strictEqual(post({ action: "saveJimpitanSesi",
    sessionToken: joko.sessionToken, tanggal: tanggalRondaUji,
    catatan: catatan2, lapor: false }).status, "error",
    "sudah dilaporkan tidak kembali draft");
  const bootBudi = post({ action: "kegiatanBootstrap",
    sessionToken: budi2.sessionToken });
  assert.strictEqual(bootBudi.jimpitan.menungguKonfirmasi, 1);
  assert.strictEqual(post({ action: "konfirmasiJimpitan",
    sessionToken: rina.sessionToken, id: sesiJimpitanId }).status,
    "error", "konfirmasi hanya bendahara");
  const konfirmasi = post({ action: "konfirmasiJimpitan",
    sessionToken: budi2.sessionToken, id: sesiJimpitanId,
    clientRef: "uji-jimpitan-konfirmasi" });
  assert.strictEqual(konfirmasi.status, "ok",
    JSON.stringify(konfirmasi));
  assert.strictEqual(konfirmasi.sesi.status, "selesai");
  const headerMutasi = ss.sheets.KasMutasi.data[0];
  const mutasiJimpitan = sheetRows("KasMutasi").filter(r =>
    r[headerMutasi.indexOf("refType")] === "jimpitan" &&
    r[headerMutasi.indexOf("refId")] === sesiJimpitanId);
  assert.strictEqual(mutasiJimpitan.length, 1);
  assert.strictEqual(
    mutasiJimpitan[0][headerMutasi.indexOf("jumlah")], 2500);
  assert.strictEqual(
    mutasiJimpitan[0][headerMutasi.indexOf("programId")],
    progJimpitan);
  const konfirmasiUlang = post({ action: "konfirmasiJimpitan",
    sessionToken: budi2.sessionToken, id: sesiJimpitanId });
  assert.strictEqual(konfirmasiUlang.duplikat, true);
  assert.strictEqual(sheetRows("KasMutasi").filter(r =>
    r[headerMutasi.indexOf("refType")] === "jimpitan").length, 1,
    "konfirmasi ulang tidak dobel kas");
  assert.strictEqual(post({ action: "saveJimpitanSesi",
    sessionToken: joko.sessionToken, tanggal: tanggalRondaUji,
    catatan: catatan2, lapor: true }).status, "error",
    "sesi selesai tidak bisa diubah");
  const lap = post({ action: "laporanJimpitanPdf",
    sessionToken: budi2.sessionToken, dari: tanggalRondaUji,
    sampai: tanggalRondaUji });
  assert.strictEqual(lap.status, "ok", JSON.stringify(lap));
  assert.strictEqual(lap.totalPeriode, 2500);
  assert.strictEqual(lap.totalSelesai, 2500);
  assert.strictEqual(lap.sesi.length, 1);
  assert.ok(lap.sesi[0].kosong.some(k => k.kkId === kkEkoQr));
  assert.strictEqual(post({ action: "laporanJimpitanPdf",
    sessionToken: citra.sessionToken }).status, "error");
});

ok("v0.1.0-beta jimpitan Keamanan: guard arsip, OFF, hidup lagi, legacy", () => {
  // Selama ON kas tujuan tidak bisa diarsipkan/dihapus/dinonaktifkan.
  const arsip = post({ action: "arsipProgramIuran",
    sessionToken: budi2.sessionToken, programId: progJimpitan });
  assert.strictEqual(arsip.status, "error");
  assert.match(arsip.message, /Matikan jimpitan dulu/);
  const hapus = post({ action: "hapusProgramIuran",
    sessionToken: budi2.sessionToken, programId: progJimpitan });
  assert.strictEqual(hapus.status, "error");
  assert.match(hapus.message, /Matikan jimpitan dulu/);
  // Ganti nominal saat tetap ON tidak mengganti kas tujuan.
  const gantiNominal = post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: true,
    nominalAnjuran: 1000, clientRef: "uji-jimpitan-nominal" });
  assert.strictEqual(gantiNominal.pengaturan.programKasId, progJimpitan);
  // OFF: sesi baru ditolak, kas + riwayat tetap.
  const mati = post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: false,
    nominalAnjuran: 1000, clientRef: "uji-jimpitan-off" });
  assert.strictEqual(mati.pengaturan.aktif, false);
  assert.strictEqual(post({ action: "saveJimpitanSesi",
    sessionToken: joko.sessionToken, tanggal: tanggalRondaUji,
    catatan: [], lapor: false }).status, "error",
    "sesi baru ditolak saat jimpitan OFF");
  const bootOff = post({ action: "kegiatanBootstrap",
    sessionToken: budi2.sessionToken });
  assert.ok(bootOff.jimpitan.sesi.some(x => x.id === sesiJimpitanId),
    "riwayat jimpitan tetap terlihat pengurus sesudah OFF");
  // Arsipkan Keamanan saat OFF, lalu ON lagi: dihidupkan, tidak dobel.
  assert.strictEqual(post({ action: "arsipProgramIuran",
    sessionToken: budi2.sessionToken, programId: progJimpitan })
    .status, "ok");
  const hidup = post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: true,
    nominalAnjuran: 500, clientRef: "uji-jimpitan-on-lagi" });
  assert.strictEqual(hidup.pengaturan.programKasId, progJimpitan,
    "Keamanan terarsip dihidupkan lagi, bukan dibuat dobel");
  assert.match(hidup.message, /dihidupkan lagi/);
  const headerProg2 = ss.sheets.ProgramIuran.data[0];
  assert.strictEqual(sheetRows("ProgramIuran").filter(r =>
    String(r[headerProg2.indexOf("nama")]).trim().toLowerCase() ===
    "keamanan").length, 1);
  // Legacy: RT lama ON berkas tujuan lain tidak dipindahkan diam-
  // diam. Simulasikan dengan mengarahkan pengaturan ke program
  // lain saat ON, lalu simpan nominal: tujuan tetap program itu.
  const progSosial = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Sosial",
    nominal: 0, periode: "fleksibel", pesertaMode: "peserta",
    metodeIds: [metodeMap.tunai.id], clientRef: "uji-prog-sosial" });
  assert.strictEqual(progSosial.status, "ok");
  const shAtur = ss.sheets.JimpitanPengaturan;
  const ciKas = shAtur.data[0].indexOf("programKasId");
  shAtur.data[1][ciKas] = progSosial.id;
  const legacy = post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: true,
    nominalAnjuran: 500, clientRef: "uji-jimpitan-legacy" });
  assert.strictEqual(legacy.pengaturan.programKasId, progSosial.id,
    "tujuan legacy tetap selama masih ON");
  assert.strictEqual(legacy.pengaturan.programKasNama, "Sosial");
  // Sesudah OFF lalu ON, aturan Keamanan berlaku lagi.
  assert.strictEqual(post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: false,
    nominalAnjuran: 500, clientRef: "uji-jimpitan-legacy-off" })
    .status, "ok");
  const kembali = post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: true,
    nominalAnjuran: 500, clientRef: "uji-jimpitan-legacy-on" });
  assert.strictEqual(kembali.pengaturan.programKasId, progJimpitan,
    "ON sesudah OFF kembali ke kas Keamanan yang ada");
  assert.match(kembali.message, /masuk kas Keamanan/);
  // Tanpa kas bernama Keamanan: dibuat baru nominal 0 tanpa
  // tarikan/peserta. Ganti nama kas lama saat OFF dulu.
  assert.strictEqual(post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: false,
    nominalAnjuran: 500, clientRef: "uji-jimpitan-ganti-nama-off" })
    .status, "ok");
  assert.strictEqual(post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, id: progJimpitan,
    nama: "Keamanan Lama", nominal: 20000, periode: "bulanan",
    jatuhTempoHari: 15, pesertaMode: "peserta",
    metodeIds: [metodeMap.tunai.id],
    clientRef: "uji-ganti-nama-keamanan" }).status, "ok");
  const buatBaru = post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: true,
    nominalAnjuran: 500, clientRef: "uji-jimpitan-buat-keamanan" });
  assert.match(buatBaru.message, /Kas Keamanan dibuat otomatis/);
  assert.strictEqual(buatBaru.pengaturan.programKasNama, "Keamanan");
  assert.notStrictEqual(buatBaru.pengaturan.programKasId, progJimpitan);
  progJimpitan = buatBaru.pengaturan.programKasId;
  const headerProg3 = ss.sheets.ProgramIuran.data[0];
  const keamananBaru = sheetRows("ProgramIuran").filter(r =>
    String(r[headerProg3.indexOf("nama")]).trim().toLowerCase() ===
    "keamanan");
  assert.strictEqual(keamananBaru.length, 1);
  assert.strictEqual(
    Number(keamananBaru[0][headerProg3.indexOf("nominal")]), 0,
    "Keamanan baru nominal 0 tanpa tarikan iuran");
  assert.strictEqual(
    keamananBaru[0][headerProg3.indexOf("pesertaMode")], "peserta");
  assert.match(
    String(keamananBaru[0][headerProg3.indexOf("deskripsi")]),
    /jimpitan/i);
});

let progPertemuanA, progPertemuanB, tagihanEkoA, tagihanEkoB,
    tagihanNunungA, tagihanNunungB;
ok("v0.1.0-beta bayar pertemuan: tagihanWarga lintas program + QR", () => {
  function buatProgram(nama, nominal, ref) {
    const p = post({ action: "saveProgramIuran",
      sessionToken: budi2.sessionToken, nama, nominal,
      periode: "bulanan", jatuhTempoHari: 10,
      pesertaMode: "peserta", petugasIds: [tono.profile.id],
      metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id],
      clientRef: ref });
    assert.strictEqual(p.status, "ok", JSON.stringify(p));
    assert.strictEqual(post({ action: "savePesertaIuran",
      sessionToken: budi2.sessionToken, programId: p.id,
      peserta: [{ kkId: kkEkoQr, peserta: true },
                { kkId: kkNunung, peserta: true }] }).status, "ok");
    assert.strictEqual(post({ action: "generateTagihan",
      sessionToken: budi2.sessionToken, programId: p.id,
      periodeKey: "2027-02" }).status, "ok");
    return p.id;
  }
  progPertemuanA = buatProgram("Kas Pertemuan A", 10000, "uji-pertemuan-a");
  progPertemuanB = buatProgram("Kas Pertemuan B", 7000, "uji-pertemuan-b");
  assert.strictEqual(post({ action: "tagihanWarga",
    sessionToken: sinta.sessionToken, kkId: kkEkoQr }).status,
    "error", "warga biasa tidak membuka tagihan warga lain");
  const hasil = post({ action: "tagihanWarga",
    sessionToken: tono.sessionToken, qrPayload: payloadEko });
  assert.strictEqual(hasil.status, "ok", JSON.stringify(hasil));
  assert.strictEqual(hasil.warga.kkId, kkEkoQr);
  assert.strictEqual(hasil.warga.nama, "Eko Tanpa HP");
  assert.strictEqual(hasil.kk.id, kkEkoQr, "tagihanWarga return kk");
  assert.strictEqual(hasil.kk.namaKepala, "Eko Tanpa HP");
  tagihanEkoA = hasil.tagihan.find(t =>
    t.programId === progPertemuanA && t.periodeKey === "2027-02");
  tagihanEkoB = hasil.tagihan.find(t =>
    t.programId === progPertemuanB && t.periodeKey === "2027-02");
  assert.ok(tagihanEkoA && tagihanEkoB,
    "tagihan dua program tampil sekali lihat");
  assert.strictEqual(tagihanEkoA.sisa, 10000);
  assert.strictEqual(tagihanEkoA.sisaTagihan, 10000,
    "sisaTagihan per item");
  assert.ok(hasil.metode.some(m => m.jenis === "tunai"));
  assert.ok(hasil.metode.some(m => m.jenis === "transfer"));
  assert.ok(hasil.tagihan.every(t => t.sisa > 0),
    "hanya belum lunas");
  assert.strictEqual(post({ action: "tagihanWarga",
    sessionToken: tono.sessionToken,
    qrPayload: payloadEko.replace(/WARGAKU-KK-v1\|[^|]+\|/,
      "WARGAKU-KK-v1|rt-lain|") }).status, "error", "QR RT lain ditolak");
  assert.strictEqual(post({ action: "tagihanWarga",
    sessionToken: tono.sessionToken, kkId: kkNunung,
    qrPayload: payloadEko }).status, "error",
    "QR tidak cocok KK ditolak");
  const nunung = post({ action: "tagihanWarga",
    sessionToken: tono.sessionToken, kkId: kkNunung });
  tagihanNunungA = nunung.tagihan.find(t =>
    t.programId === progPertemuanA && t.periodeKey === "2027-02");
  tagihanNunungB = nunung.tagihan.find(t =>
    t.programId === progPertemuanB && t.periodeKey === "2027-02");
  assert.ok(tagihanNunungA && tagihanNunungB);
});

ok("v0.1.0-beta bayar pertemuan: validasi semua dulu, tunai serah terima", () => {
  const pembayaranSebelum = sheetRows("Pembayaran").length;
  const gagal = post({ action: "bayarPertemuan",
    sessionToken: tono.sessionToken, kkId: kkEkoQr,
    items: [{ tagihanId: tagihanEkoA.id, nominal: 10000 },
            { tagihanId: tagihanEkoB.id, nominal: 999999 }],
    metodeId: metodeMap.tunai.id, clientRef: "uji-pertemuan-gagal" });
  assert.strictEqual(gagal.status, "error");
  assert.strictEqual(sheetRows("Pembayaran").length, pembayaranSebelum,
    "gagal satu item = tidak ada yang tertulis");
  const cek = post({ action: "tagihanWarga",
    sessionToken: tono.sessionToken, kkId: kkEkoQr });
  assert.ok(cek.tagihan.some(t => t.id === tagihanEkoA.id),
    "tagihan A tetap belum lunas sesudah gagal");
  const bayar = post({ action: "bayarPertemuan",
    sessionToken: tono.sessionToken, qrPayload: payloadEko,
    items: [{ tagihanId: tagihanEkoA.id, nominal: 10000 },
            { tagihanId: tagihanEkoB.id, nominal: 7000 }],
    metodeId: metodeMap.tunai.id, clientRef: "uji-pertemuan-1" });
  assert.strictEqual(bayar.status, "ok", JSON.stringify(bayar));
  assert.strictEqual(bayar.total, 17000);
  assert.strictEqual(bayar.pembayaran.length, 2);
  assert.ok(bayar.pembayaran.every(p => p.sumber === "qr"));
  assert.ok(!bayar.tagihan.some(t =>
    t.id === tagihanEkoA.id || t.id === tagihanEkoB.id),
    "tagihan Feb lunas hilang dari sisa");
  const headerMutasi = ss.sheets.KasMutasi.data[0];
  assert.ok(!sheetRows("KasMutasi").some(r =>
    bayar.pembayaran.some(p =>
      r[headerMutasi.indexOf("refId")] === p.id)),
    "tunai petugas belum masuk kas sebelum serah terima");
  const retry = post({ action: "bayarPertemuan",
    sessionToken: tono.sessionToken, qrPayload: payloadEko,
    items: [{ tagihanId: tagihanEkoA.id, nominal: 10000 },
            { tagihanId: tagihanEkoB.id, nominal: 7000 }],
    metodeId: metodeMap.tunai.id, clientRef: "uji-pertemuan-1" });
  assert.strictEqual(retry.duplikat, true);
  assert.strictEqual(retry.total, 17000);
  assert.strictEqual(sheetRows("Pembayaran").length,
    pembayaranSebelum + 2, "retry tidak dobel pembayaran");
});

ok("v0.1.0-beta bayar pertemuan: transfer lunas, hak program ditegakkan", () => {
  const transfer = post({ action: "bayarPertemuan",
    sessionToken: tono.sessionToken, kkId: kkNunung,
    items: [{ tagihanId: tagihanNunungB.id, nominal: 7000 }],
    metodeJenis: "transfer", referensi: "TRX-PERTEMUAN-1",
    clientRef: "uji-pertemuan-transfer" });
  assert.strictEqual(transfer.status, "ok", JSON.stringify(transfer));
  assert.strictEqual(transfer.pembayaran[0].buktiRef,
    "TRX-PERTEMUAN-1");
  const headerMutasi = ss.sheets.KasMutasi.data[0];
  assert.ok(sheetRows("KasMutasi").some(r =>
    r[headerMutasi.indexOf("refId")] === transfer.pembayaran[0].id &&
    r[headerMutasi.indexOf("jumlah")] === 7000),
    "transfer di pertemuan langsung masuk kas");
  // Tono bukan petugas Kas QR: tagihannya ditolak dibayar lewat dia.
  const tagihanKasQr = post({ action: "listTagihan",
    sessionToken: budi2.sessionToken, programId: progKasQr }).tagihan
    .find(t => t.kkId === kkNunung &&
      (t.status === "belum" || t.status === "sebagian"));
  assert.ok(tagihanKasQr);
  const sebelum = sheetRows("Pembayaran").length;
  assert.strictEqual(post({ action: "bayarPertemuan",
    sessionToken: tono.sessionToken, kkId: kkNunung,
    items: [{ tagihanId: tagihanKasQr.id, nominal: 1000 }],
    metodeId: metodeMap.tunai.id }).status, "error",
    "petugas program lain ditolak");
  assert.strictEqual(sheetRows("Pembayaran").length, sebelum);
  // Bendahara tunai langsung masuk kas.
  const tunaiBendahara = post({ action: "bayarPertemuan",
    sessionToken: budi2.sessionToken, kkId: kkNunung,
    items: [{ tagihanId: tagihanNunungA.id, nominal: 10000 }],
    metodeId: metodeMap.tunai.id,
    clientRef: "uji-pertemuan-bendahara" });
  assert.strictEqual(tunaiBendahara.status, "ok",
    JSON.stringify(tunaiBendahara));
  assert.ok(sheetRows("KasMutasi").some(r =>
    r[headerMutasi.indexOf("refId")] ===
      tunaiBendahara.pembayaran[0].id),
    "tunai bendahara langsung masuk kas");
});

function jabatanIdByNama(nama) {
  return post({ action: "listJabatan",
    sessionToken: admin2.sessionToken }).jabatan
    .find(j => j.nama === nama).id;
}
ok("v0.1.0-beta pengganti jabatan: ajukan + terhalang tabungan menunggu", () => {
  const bendaharaId = jabatanIdByNama("Bendahara");
  assert.strictEqual(post({ action: "ajukanPenggantiJabatan",
    sessionToken: admin2.sessionToken, jabatanId: bendaharaId,
    penggantiWargaId: sinta.profile.id, alasan: "x" }).status,
    "error", "bukan pemegang Bendahara ditolak mengajukan");
  assert.strictEqual(post({ action: "ajukanPenggantiJabatan",
    sessionToken: budi2.sessionToken, jabatanId: bendaharaId,
    penggantiWargaId: budiId, alasan: "x" }).status, "error",
    "pengganti diri sendiri ditolak");
  assert.strictEqual(post({ action: "ajukanPenggantiJabatan",
    sessionToken: sinta.sessionToken, jabatanId: bendaharaId,
    penggantiWargaId: tono.profile.id, alasan: "x" }).status,
    "error", "bukan pemegang jabatan ditolak");
  const ajukan = post({ action: "ajukanPenggantiJabatan",
    sessionToken: budi2.sessionToken, jabatanId: bendaharaId,
    penggantiWargaId: sinta.profile.id,
    alasan: "Pindah tugas", clientRef: "uji-ganti-bendahara" });
  assert.strictEqual(ajukan.status, "ok", JSON.stringify(ajukan));
  assert.strictEqual(ajukan.penggantiJabatan.status, "pending");
  assert.strictEqual(post({ action: "ajukanPenggantiJabatan",
    sessionToken: budi2.sessionToken, jabatanId: bendaharaId,
    penggantiWargaId: tono.profile.id,
    alasan: "Lagi" }).status, "error", "satu pending per jabatan");
  const lainnyaBudi = post({ action: "lainnyaBootstrap",
    sessionToken: budi2.sessionToken });
  assert.ok(lainnyaBudi.penggantiJabatan
    .some(x => x.id === ajukan.id));
  assert.strictEqual(lainnyaBudi.bolehPutuskan, false);
  assert.ok(lainnyaBudi.jabatanSaya
    .some(j => j.nama === "Bendahara"));
  assert.ok(lainnyaBudi.calonPengganti
    .some(w => w.id === sinta.profile.id));
  const lainnyaAdmin = post({ action: "lainnyaBootstrap",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(lainnyaAdmin.bolehPutuskan, true);
  assert.strictEqual(post({ action: "putuskanPenggantiJabatan",
    sessionToken: umar.sessionToken, id: ajukan.id,
    setujui: true }).status, "error",
    "tanpa kelola_jabatan tidak bisa memutuskan");
  // Pengajuan tabungan menunggu menghalangi persetujuan.
  const setor = post({ action: "ajukanSetorTabungan",
    sessionToken: sariTab.sessionToken, programId: progTabQr,
    jumlah: 12345, metodeId: metodeMap.transfer.id,
    buktiRef: "BUKTI-GANTI", clientRef: "uji-setor-ganti" });
  assert.strictEqual(setor.status, "ok", JSON.stringify(setor));
  const terhalang = post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukan.id,
    setujui: true });
  assert.strictEqual(terhalang.status, "error");
  assert.strictEqual(terhalang.code, "PENGGANTI_TERHALANG");
  assert.match(terhalang.message, /pengajuan tabungan menunggu/);
  assert.ok(terhalang.penghalang
    .some(p => p.jenis === "tabungan_menunggu" && p.jumlah >= 1));
  assert.strictEqual(post({ action: "verifikasiSetorTabungan",
    sessionToken: budi2.sessionToken, transaksiId: setor.id,
    setujui: true }).status, "ok");
  const setujui = post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukan.id,
    setujui: true, catatan: "Silakan",
    clientRef: "uji-ganti-bendahara-putusan" });
  assert.strictEqual(setujui.status, "ok", JSON.stringify(setujui));
  assert.strictEqual(setujui.penggantiJabatan.status, "disetujui");
  const meBudi = post({ action: "me", sessionToken: budi2.sessionToken });
  assert.deepStrictEqual(meBudi.profile.hakAkses, [],
    "pemegang lama kehilangan jabatan");
  const meSinta = post({ action: "me",
    sessionToken: sinta.sessionToken });
  assert.deepStrictEqual(meSinta.profile.hakAkses.sort(),
    ["kelola_kas", "kelola_tabungan"]);
  const retry = post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukan.id,
    setujui: true, clientRef: "uji-ganti-bendahara-putusan" });
  assert.strictEqual(retry.duplikat, true);
  // Pulihkan Budi sebagai bendahara untuk tes berikutnya.
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: budiId,
    jabatanIds: [bendaharaId] }).status, "ok");
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: sinta.profile.id,
    jabatanIds: [] }).status, "ok");
});

ok("v0.1.0-beta pengganti terhalang tunai + serah terima menunggu", () => {
  const buatJabatan = post({ action: "saveJabatan",
    sessionToken: admin2.sessionToken, nama: "Petugas Tarik",
    hakAkses: [], clientRef: "uji-jabatan-petugas-tarik" });
  assert.strictEqual(buatJabatan.status, "ok");
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: tono.profile.id,
    jabatanIds: [buatJabatan.id] }).status, "ok");
  const ajukan = post({ action: "ajukanPenggantiJabatan",
    sessionToken: tono.sessionToken, jabatanId: buatJabatan.id,
    penggantiWargaId: umar.profile.id, alasan: "Istirahat",
    clientRef: "uji-ganti-tono" });
  assert.strictEqual(ajukan.status, "ok", JSON.stringify(ajukan));
  const terhalang = post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukan.id,
    setujui: true });
  assert.strictEqual(terhalang.status, "error");
  assert.match(terhalang.message, /pembayaran tunai belum/);
  assert.ok(terhalang.penghalang
    .some(p => p.jenis === "tunai_belum_serah_terima" &&
      p.total === 17000));
  for (const [programId, ref] of [
      [progPertemuanA, "uji-serah-tono-a"],
      [progPertemuanB, "uji-serah-tono-b"]]) {
    const serah = post({ action: "buatSerahTerima",
      sessionToken: tono.sessionToken, programId, clientRef: ref });
    assert.strictEqual(serah.status, "ok", JSON.stringify(serah));
    const masih = post({ action: "putuskanPenggantiJabatan",
      sessionToken: admin2.sessionToken, id: ajukan.id,
      setujui: true });
    assert.strictEqual(masih.status, "error",
      "serah terima menunggu tetap menghalangi");
    assert.ok(masih.penghalang
      .some(p => p.jenis === "serah_terima"));
    assert.strictEqual(post({ action: "konfirmasiSerahTerima",
      sessionToken: budi2.sessionToken,
      serahTerimaId: serah.id, setujui: true }).status, "ok");
  }
  const setujui = post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukan.id,
    setujui: true });
  assert.strictEqual(setujui.status, "ok", JSON.stringify(setujui));
  const meTono = post({ action: "me",
    sessionToken: tono.sessionToken });
  assert.ok(!meTono.profile.jabatan
    .some(j => j.nama === "Petugas Tarik"));
});

ok("v0.1.0-beta pengganti terhalang jimpitan belum konfirmasi + tolak", () => {
  const buatJabatan = post({ action: "saveJabatan",
    sessionToken: admin2.sessionToken, nama: "Koordinator Jimpitan",
    hakAkses: [], clientRef: "uji-jabatan-koor-jimpitan" });
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: joko.profile.id,
    jabatanIds: [buatJabatan.id] }).status, "ok");
  const tanggalLampau = new Date(
    new Date(tanggalRondaUji + "T12:00:00Z").getTime() -
    7 * 86400000).toISOString().slice(0, 10);
  const sesi = post({ action: "saveJimpitanSesi",
    sessionToken: joko.sessionToken, tanggal: tanggalLampau,
    catatan: [{ kkId: kkNunung, status: "ada", nominal: 700 }],
    lapor: true, clientRef: "uji-jimpitan-lampau" });
  assert.strictEqual(sesi.status, "ok", JSON.stringify(sesi));
  const ajukan = post({ action: "ajukanPenggantiJabatan",
    sessionToken: joko.sessionToken, jabatanId: buatJabatan.id,
    penggantiWargaId: sinta.profile.id, alasan: "Gantian",
    clientRef: "uji-ganti-joko" });
  assert.strictEqual(ajukan.status, "ok", JSON.stringify(ajukan));
  const terhalang = post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukan.id,
    setujui: true });
  assert.strictEqual(terhalang.status, "error");
  assert.match(terhalang.message, /jimpitan dilaporkan belum/);
  assert.ok(terhalang.penghalang
    .some(p => p.jenis === "jimpitan" && p.total === 700));
  assert.strictEqual(post({ action: "konfirmasiJimpitan",
    sessionToken: budi2.sessionToken, id: sesi.id }).status, "ok");
  assert.strictEqual(post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukan.id,
    setujui: true }).status, "ok");
  // Jalur tolak: Rina tetap memegang jabatannya.
  const keamananId = jabatanIdByNama("Seksi Keamanan");
  const ajukanRina = post({ action: "ajukanPenggantiJabatan",
    sessionToken: rina.sessionToken, jabatanId: keamananId,
    penggantiWargaId: citra.profile.id, alasan: "Coba",
    clientRef: "uji-ganti-rina" });
  assert.strictEqual(ajukanRina.status, "ok",
    JSON.stringify(ajukanRina));
  const tolak = post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukanRina.id,
    setujui: false, catatan: "Belum ada pengganti siap" });
  assert.strictEqual(tolak.status, "ok");
  assert.strictEqual(tolak.penggantiJabatan.status, "ditolak");
  const meRina = post({ action: "me",
    sessionToken: rina.sessionToken });
  assert.ok(meRina.profile.hakAkses.includes("kelola_ronda"));
  assert.strictEqual(post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukanRina.id,
    setujui: true }).status, "error", "sudah ditolak tidak bisa setujui");
  assert.strictEqual(post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukanRina.id,
    setujui: false }).duplikat, true);
});

ok("v0.1.0-beta pencocokan tabungan: snapshot, selisih, privasi, PDF", () => {
  const bootBudi = post({ action: "tabunganBootstrap",
    sessionToken: budi2.sessionToken });
  assert.ok(bootBudi.pencocokan, "bendahara melihat pencocokan");
  const totalApp = bootBudi.program
    .reduce((a, p) => a + (p.totalTitipan || 0), 0);
  assert.strictEqual(bootBudi.pencocokan.totalNasabah, totalApp,
    "total nasabah cocok total titipan layar");
  assert.ok(bootBudi.pencocokan.perProgram
    .some(p => p.programId === progTabQr));
  const bootCitra = post({ action: "tabunganBootstrap",
    sessionToken: citra.sessionToken });
  assert.strictEqual(bootCitra.pencocokan, null,
    "warga biasa tidak melihat pencocokan");
  assert.strictEqual(post({ action: "savePencocokanTabungan",
    sessionToken: citra.sessionToken, tunai: 0,
    rekening: 0 }).status, "error");
  const total = bootBudi.pencocokan.totalNasabah;
  const selisih = post({ action: "savePencocokanTabungan",
    sessionToken: budi2.sessionToken, tunai: total - 5000,
    rekening: 0, catatan: "Kurang 5000 dicari",
    clientRef: "uji-cocok-1" });
  assert.strictEqual(selisih.status, "ok", JSON.stringify(selisih));
  assert.strictEqual(selisih.pencocokan.selisih, -5000);
  assert.strictEqual(selisih.pencocokan.status, "selisih");
  assert.strictEqual(selisih.pencocokan.dipegang, total - 5000);
  assert.strictEqual(post({ action: "savePencocokanTabungan",
    sessionToken: budi2.sessionToken, tunai: total - 5000,
    rekening: 0, clientRef: "uji-cocok-1" }).duplikat, true);
  const cocok = post({ action: "savePencocokanTabungan",
    sessionToken: budi2.sessionToken, tunai: total - 20000,
    rekening: 20000, catatan: "Sudah ketemu",
    clientRef: "uji-cocok-2" });
  assert.strictEqual(cocok.pencocokan.status, "cocok");
  assert.strictEqual(cocok.pencocokan.selisih, 0);
  const boot2 = post({ action: "tabunganBootstrap",
    sessionToken: budi2.sessionToken });
  assert.strictEqual(boot2.pencocokan.terakhir.id, cocok.id);
  assert.strictEqual(boot2.pencocokan.riwayat.length, 2);
  const lap = post({ action: "laporanTabunganPdf",
    sessionToken: budi2.sessionToken, programId: "semua",
    mulai: "", selesai: "" });
  assert.strictEqual(lap.pencocokan.terakhir.id, cocok.id);
  assert.strictEqual(lap.pencocokan.riwayat.length, 2);
  const lapSari = post({ action: "laporanTabunganPdf",
    sessionToken: sariTab.sessionToken, programId: "semua",
    mulai: "", selesai: "" });
  assert.strictEqual(lapSari.pencocokan, null,
    "PDF warga tanpa pencocokan");
});

const jpegKecilUji = Buffer.from(
  [0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9]).toString("base64");
let laporanSampahId;
ok("v0.1.0-beta laporan lingkungan: seed, foto wajib, privasi pelapor", () => {
  const bootCitra = post({ action: "laporanBootstrap",
    sessionToken: citra.sessionToken });
  assert.strictEqual(bootCitra.status, "ok",
    JSON.stringify(bootCitra));
  assert.deepStrictEqual(bootCitra.kategori.map(k => k.nama),
    ["Jalan rusak", "Lampu mati", "Saluran mampet", "Sampah",
     "Pohon tumbang", "Keamanan", "Lainnya"]);
  assert.strictEqual(bootCitra.bolehKelola, false);
  assert.ok(bootCitra.kegiatan.some(k => k.id === kegiatanId));
  const sampah = bootCitra.kategori.find(k => k.nama === "Sampah");
  assert.strictEqual(post({ action: "buatLaporanLingkungan",
    sessionToken: sariTab.sessionToken, kategoriId: sampah.id,
    lokasi: "Gang Melati", keterangan: "Sampah menumpuk" }).status,
    "error", "foto wajib");
  const besar = post({ action: "buatLaporanLingkungan",
    sessionToken: sariTab.sessionToken, kategoriId: sampah.id,
    lokasi: "Gang Melati", keterangan: "Sampah menumpuk",
    fotoDataUrl: "data:image/jpeg;base64," + "A".repeat(2200000) });
  assert.strictEqual(besar.status, "error");
  assert.match(besar.message, /1,5 MB/);
  const buat = post({ action: "buatLaporanLingkungan",
    sessionToken: sariTab.sessionToken, kategoriId: sampah.id,
    lokasi: "Gang Melati", keterangan: "Sampah menumpuk di selokan",
    mendesak: true,
    fotoDataUrl: "data:image/jpeg;base64," + jpegKecilUji,
    fotoNama: "sampah.jpg", kegiatanId,
    clientRef: "uji-laporan-sampah" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  laporanSampahId = buat.id;
  assert.strictEqual(buat.laporan.status, "baru");
  assert.strictEqual(buat.laporan.mendesak, true);
  assert.strictEqual(buat.laporan.pelaporNama,
    sariTab.profile.nama, "pelapor melihat namanya sendiri");
  assert.strictEqual(buat.laporan.kegiatanJudul,
    "Kerja Bakti Selokan");
  assert.ok(buat.laporan.fotoThumbnailUrl.includes("drive"));
  const retry = post({ action: "buatLaporanLingkungan",
    sessionToken: sariTab.sessionToken, kategoriId: sampah.id,
    lokasi: "Gang Melati", keterangan: "Sampah menumpuk di selokan",
    mendesak: true,
    fotoDataUrl: "data:image/jpeg;base64," + jpegKecilUji,
    clientRef: "uji-laporan-sampah" });
  assert.strictEqual(retry.duplikat, true);
  assert.strictEqual(sheetRows("LaporanLingkungan")
    .filter(r => r[0] === laporanSampahId).length, 1);
  const bootCitra2 = post({ action: "laporanBootstrap",
    sessionToken: citra.sessionToken });
  const lihatCitra = bootCitra2.laporan
    .find(x => x.id === laporanSampahId);
  assert.strictEqual(lihatCitra.pelaporNama, "",
    "nama pelapor tidak bocor ke warga lain");
  assert.strictEqual(lihatCitra.punyaSaya, false);
  const bootRina = post({ action: "laporanBootstrap",
    sessionToken: rina.sessionToken });
  assert.strictEqual(bootRina.bolehKelola, true);
  assert.strictEqual(bootRina.laporan
    .find(x => x.id === laporanSampahId).pelaporNama,
    sariTab.profile.nama, "pengurus laporan melihat pelapor");
  assert.ok(bootRina.badges.baru >= 1);
  assert.ok(bootRina.badges.mendesak >= 1);
  const dashRina = post({ action: "dashboard",
    sessionToken: rina.sessionToken });
  assert.ok(dashRina.badges.laporanBaru >= 1);
  assert.ok(dashRina.badges.laporanMendesak >= 1);
  assert.ok(Object.values(sandbox.DriveApp.__files)
    .some(f => f.getName().startsWith("laporan-Sampah")),
    "foto tersimpan Drive folder laporan");
});

ok("v0.1.0-beta laporan lingkungan: transisi status + foto sesudah", () => {
  assert.strictEqual(post({ action: "ubahStatusLaporan",
    sessionToken: citra.sessionToken, id: laporanSampahId,
    status: "diproses" }).status, "error",
    "warga biasa tidak mengubah status");
  assert.strictEqual(post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: laporanSampahId,
    status: "selesai" }).status, "error",
    "selesai wajib foto sesudah");
  const diterima = post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: laporanSampahId,
    status: "diterima", catatanStatus: "Diterima, dijadwalkan",
    clientRef: "uji-laporan-diterima" });
  assert.strictEqual(diterima.status, "ok",
    JSON.stringify(diterima));
  assert.strictEqual(diterima.laporan.status, "diproses",
    "alias diterima keluar sebagai diproses");
  assert.strictEqual(diterima.laporan.catatanStatus,
    "Diterima, dijadwalkan", "alias catatanStatus diterima");
  const dashSari = post({ action: "dashboard",
    sessionToken: sariTab.sessionToken });
  assert.ok(dashSari.badges.laporanSayaBerubah >= 1,
    "badge laporan saya berubah");
  assert.strictEqual(post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: laporanSampahId,
    status: "baru" }).status, "error", "status tidak dikenal/mundur");
  assert.strictEqual(post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: laporanSampahId,
    status: "ditangani" }).duplikat, true,
    "alias ditangani = diproses yang sama");
  assert.strictEqual(post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: laporanSampahId,
    status: "baru" }).status, "error", "status mundur ditolak");
  const selesai = post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: laporanSampahId,
    status: "selesai", catatan: "Sudah dibersihkan",
    fotoSesudahBase64: jpegKecilUji,
    clientRef: "uji-laporan-selesai" });
  assert.strictEqual(selesai.status, "ok", JSON.stringify(selesai));
  assert.ok(selesai.laporan.fotoSesudahUrl);
  assert.ok(Object.values(sandbox.DriveApp.__files)
    .some(f => f.getName().startsWith("sesudah-Sampah")));
  assert.strictEqual(post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: laporanSampahId,
    status: "diproses" }).status, "error", "selesai terminal");
  // Ditolak wajib catatan.
  const boot = post({ action: "laporanBootstrap",
    sessionToken: citra.sessionToken });
  const lampu = boot.kategori.find(k => k.nama === "Lampu mati");
  const buat2 = post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken, kategoriId: lampu.id,
    lokasi: "Pos ronda", keterangan: "Lampu mati total",
    fotoBase64: jpegKecilUji,
    clientRef: "uji-laporan-lampu" });
  assert.strictEqual(buat2.status, "ok", JSON.stringify(buat2));
  assert.strictEqual(post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: buat2.id,
    status: "ditolak" }).status, "error",
    "ditolak wajib catatan");
  const ditolak2 = post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: buat2.id,
    status: "ditolak",
    catatanStatus: "Bukan wilayah RT ini" });
  assert.strictEqual(ditolak2.status, "ok");
  assert.strictEqual(ditolak2.laporan.catatanStatus,
    "Bukan wilayah RT ini");
});

ok("v0.1.0-beta kategori laporan dinamis per RT", () => {
  assert.strictEqual(post({ action: "saveKategoriLaporan",
    sessionToken: citra.sessionToken, nama: "Banjir" }).status,
    "error");
  const buat = post({ action: "saveKategoriLaporan",
    sessionToken: rina.sessionToken, nama: "Banjir",
    clientRef: "uji-kategori-banjir" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  assert.strictEqual(post({ action: "saveKategoriLaporan",
    sessionToken: rina.sessionToken, nama: "banjir" }).status,
    "error", "nama kategori dobel ditolak");
  assert.strictEqual(post({ action: "saveKategoriLaporan",
    sessionToken: rina.sessionToken, id: buat.id, nama: "Banjir",
    aktif: false }).status, "ok");
  const bootCitra = post({ action: "laporanBootstrap",
    sessionToken: citra.sessionToken });
  assert.ok(!bootCitra.kategori.some(k => k.nama === "Banjir"),
    "kategori nonaktif tidak tampil ke warga");
  const bootRina = post({ action: "laporanBootstrap",
    sessionToken: rina.sessionToken });
  const banjir = bootRina.kategori.find(k => k.nama === "Banjir");
  assert.ok(banjir && banjir.aktif === false,
    "pengurus melihat kategori nonaktif");
});

ok("v0.1.0-beta laporan tanpa kategori diterima, lama tetap terbaca", () => {
  // Tanpa kategoriId sama sekali (UI v0.1.0-beta).
  const tanpa = post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken,
    lokasi: "Gang Tanpa Kategori", keterangan: "Pohon miring",
    fotoBase64: jpegKecilUji, clientRef: "uji-laporan-tanpa-kat" });
  assert.strictEqual(tanpa.status, "ok", JSON.stringify(tanpa));
  assert.strictEqual(tanpa.laporan.kategoriId, "");
  assert.strictEqual(tanpa.laporan.kategoriNama, "");
  assert.strictEqual(tanpa.laporan.status, "baru");
  // kategoriId tidak valid diabaikan, laporan tidak gagal.
  const ngawur = post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken, kategoriId: "kat-tidak-ada",
    lokasi: "Gang Ngawur", keterangan: "Kabel menjuntai",
    fotoBase64: jpegKecilUji, clientRef: "uji-laporan-kat-ngawur" });
  assert.strictEqual(ngawur.status, "ok", JSON.stringify(ngawur));
  assert.strictEqual(ngawur.laporan.kategoriId, "");
  // Laporan lama berkategori tetap terbaca di bootstrap.
  const boot = post({ action: "laporanBootstrap",
    sessionToken: rina.sessionToken });
  assert.ok(boot.laporan.some(x => x.id === laporanSampahId &&
    x.kategoriNama === "Sampah"), "laporan lama berkategori terbaca");
  assert.ok(boot.laporan.some(x => x.id === tanpa.id),
    "laporan tanpa kategori tampil di bootstrap");
});

ok("v0.1.0-beta hapus laporan riwayat: izin, umur, foto trash, audit", () => {
  // v0.1.0-beta: warga biasa tetap ditolak; pengurus boleh kapan pun
  // (diuji di kelompok v0.1.0-beta), di sini pengurus menghapus
  // sesudah dituakan seperti alur riwayat lama.
  const muda = post({ action: "hapusLaporanLingkungan",
    sessionToken: citra.sessionToken, id: laporanSampahId,
    clientRef: "uji-hapus-muda" });
  assert.strictEqual(muda.status, "error");
  // Laporan aktif (baru): ditolak server.
  const boot = post({ action: "laporanBootstrap",
    sessionToken: citra.sessionToken });
  const sampah = boot.kategori.find(k => k.nama === "Sampah");
  const aktif = post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken, kategoriId: sampah.id,
    lokasi: "Gang Aktif", keterangan: "Masih baru",
    fotoBase64: jpegKecilUji, clientRef: "uji-laporan-aktif" });
  assert.strictEqual(aktif.status, "ok", JSON.stringify(aktif));
  const hapusAktif = post({ action: "hapusLaporanLingkungan",
    sessionToken: sariTab.sessionToken, id: aktif.id });
  assert.strictEqual(hapusAktif.status, "error",
    "warga lain tidak bisa menghapus laporan aktif orang lain");
  // Tuakan laporan sampah: selesai 31 hari lalu -> masuk riwayat.
  const baris = ss.sheets.LaporanLingkungan.data
    .find(r => r[0] === laporanSampahId);
  baris[colIdx("LaporanLingkungan", "updatedAt")] =
    new Date(Date.now() - 31 * 86400000).toISOString();
  const fotoId = baris[colIdx("LaporanLingkungan", "fotoDriveFileId")];
  const fotoSesudahId =
    baris[colIdx("LaporanLingkungan", "fotoSesudahDriveFileId")];
  assert.ok(fotoId && fotoSesudahId, "foto sebelum/sesudah ada");
  // Warga biasa (termasuk pelapor) ditolak walau sudah riwayat.
  assert.strictEqual(post({ action: "hapusLaporanLingkungan",
    sessionToken: citra.sessionToken, id: laporanSampahId }).status,
    "error", "warga tanpa kelola_laporan ditolak");
  assert.strictEqual(post({ action: "hapusLaporanLingkungan",
    sessionToken: sariTab.sessionToken, id: laporanSampahId }).status,
    "error", "pelapor sendiri tetap ditolak");
  assert.ok(sheetRows("LaporanLingkungan")
    .some(r => r[0] === laporanSampahId), "baris belum terhapus");
  // Pengurus menghapus: baris hilang, foto ke trash, audit tercatat.
  const hapus = post({ action: "hapusLaporanLingkungan",
    sessionToken: rina.sessionToken, id: laporanSampahId,
    clientRef: "uji-hapus-riwayat" });
  assert.strictEqual(hapus.status, "ok", JSON.stringify(hapus));
  assert.ok(!sheetRows("LaporanLingkungan")
    .some(r => r[0] === laporanSampahId), "baris laporan terhapus");
  assert.strictEqual(sandbox.DriveApp.__files[fotoId].__trashed, true,
    "foto sebelum ke trash Drive");
  assert.strictEqual(
    sandbox.DriveApp.__files[fotoSesudahId].__trashed, true,
    "foto sesudah ke trash Drive");
  const auditHapus = sheetRows("Audit").filter(r =>
    r[4] === "hapus_laporan_lingkungan" && r[5] === laporanSampahId);
  assert.strictEqual(auditHapus.length, 1, "audit hapus tercatat");
  assert.match(String(auditHapus[0][6]), /Gang Melati/);
  assert.match(String(auditHapus[0][3]), /Rina/);
  // Idempoten: hapus ulang tidak error membingungkan.
  const ulang = post({ action: "hapusLaporanLingkungan",
    sessionToken: rina.sessionToken, id: laporanSampahId,
    clientRef: "uji-hapus-riwayat" });
  assert.strictEqual(ulang.status, "ok");
  assert.strictEqual(ulang.duplikat, true);
  const bootSesudah = post({ action: "laporanBootstrap",
    sessionToken: rina.sessionToken });
  assert.ok(!bootSesudah.laporan.some(x => x.id === laporanSampahId),
    "laporan terhapus tidak tampil lagi");
  assert.ok(bootSesudah.laporan.some(x => x.id === aktif.id),
    "laporan aktif tetap ada");
});

/* ===== v0.1.0-beta: Relay push terpusat + peristiwa ===== */
function relayPanggilan(action) {
  return relayCalls.filter(c => c.payload.action === action);
}
function relayKirimTerakhir(menu) {
  const daftar = relayPanggilan("kirim")
    .filter(c => !menu || c.payload.data.menu === menu);
  return daftar[daftar.length - 1];
}
let kunciRelayUji;
const relayUrlUji =
  "https://script.google.com/macros/s/AKfycbRelayUji1234567890abcdef/exec";
const relayUrlUji2 =
  "https://script.google.com/macros/s/AKfycbRelayUji2_1234567890abcde/exec";
ok("v0.1.0-beta relay: atur URL, daftar RT + sinkron token, kunci rahasia", () => {
  assert.strictEqual(relayCalls.length, 0,
    "tanpa relayUrl tidak ada panggilan relay");
  assert.strictEqual(post({ action: "statusRelay",
    sessionToken: citra.sessionToken }).status, "error",
    "warga biasa tidak melihat status relay");
  const sebelum = post({ action: "statusRelay",
    sessionToken: rina.sessionToken });
  assert.strictEqual(sebelum.status, "ok");
  assert.strictEqual(sebelum.terhubung, false);
  assert.strictEqual(sebelum.relayUrl, "");
  assert.ok(sebelum.rtId);
  assert.strictEqual(post({ action: "saveRelayPengaturan",
    sessionToken: budi2.sessionToken,
    relayUrl: relayUrlUji }).status, "error",
    "bendahara tanpa kelola_pengaturan ditolak");
  assert.strictEqual(post({ action: "registerPerangkat",
    sessionToken: admin2.sessionToken, token: "fcm-admin-1",
    platform: "android" }).status, "ok");
  assert.strictEqual(relayCalls.length, 0,
    "register sebelum relay diatur tidak memanggil relay");
  const simpan = post({ action: "saveRelayPengaturan",
    sessionToken: admin2.sessionToken,
    relayUrl: relayUrlUji });
  assert.strictEqual(simpan.status, "ok", JSON.stringify(simpan));
  assert.strictEqual(simpan.terhubung, true);
  assert.strictEqual(simpan.relayUrl, relayUrlUji);
  const daftar = relayPanggilan("daftarRT");
  assert.strictEqual(daftar.length, 1);
  assert.strictEqual(daftar[0].url, relayUrlUji);
  assert.strictEqual(daftar[0].payload.rtId, simpan.rtId);
  kunciRelayUji = daftar[0].payload.kunci;
  assert.ok(kunciRelayUji && kunciRelayUji.length >= 32,
    "kunci acak dibuat server");
  const sinkron = relayPanggilan("daftarToken");
  assert.ok(sinkron.some(c => c.payload.tokens
    .some(t => t.token === "fcm-admin-1")),
    "token perangkat aktif tersinkron");
  // Kunci tidak bocor ke respons mana pun.
  for (const respons of [
      get("ping"),
      post({ action: "dashboard", sessionToken: admin2.sessionToken }),
      post({ action: "lainnyaBootstrap",
        sessionToken: admin2.sessionToken }),
      post({ action: "statusRelay", sessionToken: admin2.sessionToken }),
      simpan]) {
    assert.ok(!JSON.stringify(respons).includes(kunciRelayUji),
      "kunci relay tidak bocor ke APK");
  }
  const status = post({ action: "statusRelay",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(status.terhubung, true);
  assert.ok(status.jumlahTokenAktif >= 1);
});

ok("v0.1.0-beta relay: tes notifikasi + pengingat ronda", () => {
  assert.strictEqual(post({ action: "tesNotifikasiRelay",
    sessionToken: budi2.sessionToken }).status, "error",
    "tes hanya admin/pengaturan");
  const tes = post({ action: "tesNotifikasiRelay",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(tes.status, "ok", JSON.stringify(tes));
  assert.strictEqual(tes.terkirim, 1);
  const kirimTes = relayKirimTerakhir("beranda");
  assert.deepStrictEqual(kirimTes.payload.penerimaWargaIds,
    [admin2.profile.id]);
  assert.ok(kirimTes.payload.judul.includes("—"),
    "judul memuat nama wilayah: " + kirimTes.payload.judul);
  assert.strictEqual(post({ action: "kirimPengingatRonda",
    sessionToken: budi2.sessionToken }).status, "error",
    "pengingat hanya kelola_ronda");
  const pengingat = post({ action: "kirimPengingatRonda",
    sessionToken: rina.sessionToken,
    clientRef: "uji-pengingat-ronda" });
  assert.strictEqual(pengingat.status, "ok",
    JSON.stringify(pengingat));
  const kirimRonda = relayKirimTerakhir("ronda");
  assert.ok(kirimRonda.payload.penerimaWargaIds
    .includes(joko.profile.id), "ketua regu malam ini penerima");
  assert.ok(kirimRonda.payload.penerimaWargaIds
    .includes(sariTab.profile.id), "regu berakun penerima");
  assert.ok(!kirimRonda.payload.penerimaWargaIds
    .includes(citra.profile.id), "bukan regu tidak menerima");
  const jumlahKirim = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "kirimPengingatRonda",
    sessionToken: rina.sessionToken,
    clientRef: "uji-pengingat-ronda" }).duplikat, true);
  assert.strictEqual(relayPanggilan("kirim").length, jumlahKirim,
    "pengingat dobel-klik tidak kirim dua kali");
});

ok("v0.1.0-beta notifikasi ronda jam 18: petugas saja, dedupe, libur", () => {
  // Pengingat manual barusan menahan kiriman otomatis <1 jam:
  // mundurkan audit manual 2 jam agar jam 18 boleh jalan.
  const shAudit = ss.sheets.Audit;
  const ciAction = shAudit.data[0].indexOf("action");
  const ciTs = shAudit.data[0].indexOf("timestamp");
  shAudit.data.slice(1).forEach(r => {
    if (r[ciAction] === "kirim_pengingat_ronda") {
      r[ciTs] = new Date(Date.now() - 2 * 3600000).toISOString();
    }
  });
  const sebelum = relayPanggilan("kirim").length;
  const hasil18 = sandbox.pengingatRondaJam18WargaKu();
  assert.strictEqual(hasil18.status, "ok", JSON.stringify(hasil18));
  assert.ok(hasil18.penerima >= 1, "petugas malam ini penerima");
  const kirim18 = relayKirimTerakhir("ronda");
  assert.match(kirim18.payload.judul, /Ronda Malam Ini/);
  assert.match(kirim18.payload.isi, /Anda bertugas ronda malam ini/);
  assert.match(kirim18.payload.isi, /⭐⭐⭐/);
  assert.ok(kirim18.payload.penerimaWargaIds
    .includes(joko.profile.id), "ketua regu menerima jam 18");
  assert.ok(!kirim18.payload.penerimaWargaIds
    .includes(citra.profile.id), "bukan petugas tidak menerima");
  // Sekali per tanggal: panggilan ulang tidak mengirim lagi.
  const ulang18 = sandbox.pengingatRondaJam18WargaKu();
  assert.strictEqual(ulang18.duplikat, true);
  assert.strictEqual(relayPanggilan("kirim").length, sebelum + 1,
    "jam 18 dedupe sekali per tanggal");
  // Libur malam ini: tidak ada notifikasi (hapus audit jam 18
  // dulu agar dedupe tidak menutupi jalur libur).
  for (let i = shAudit.data.length - 1; i >= 1; i--) {
    if (shAudit.data[i][ciAction] === "pengingat_ronda_jam18") {
      shAudit.data.splice(i, 1);
    }
  }
  const bootRonda = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  const libur = post({ action: "saveRondaPengecualian",
    sessionToken: admin2.sessionToken,
    tanggal: bootRonda.ronda.tanggalHariIni, jenis: "libur",
    alasan: "Uji libur jam 18", clientRef: "uji-libur-jam18" });
  assert.strictEqual(libur.status, "ok", JSON.stringify(libur));
  const sebelumLibur = relayPanggilan("kirim").length;
  const hasilLibur = sandbox.pengingatRondaJam18WargaKu();
  assert.strictEqual(hasilLibur.terkirim, 0);
  assert.strictEqual(relayPanggilan("kirim").length, sebelumLibur,
    "libur: jam 18 tidak mengirim");
  // Dashboard membawa rondaFeed untuk kartu feed (libur berregu).
  const dash = post({ action: "dashboard",
    sessionToken: citra.sessionToken });
  assert.ok(dash.rondaFeed && dash.rondaFeed.hariIni,
    "dashboard rondaFeed ada untuk warga");
  assert.strictEqual(dash.rondaFeed.hariIni.libur, true);
  assert.strictEqual(dash.rondaFeed.hariIni.adaReguTerjadwal, true,
    "libur pada hari berregu terdeteksi");
  assert.ok(dash.rondaFeed.kemarin, "rondaFeed kemarin ada");
  // Batalkan libur agar tes berikutnya normal lagi.
  const boot2 = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  const pengLibur = boot2.ronda.pengecualian.find(x =>
    x.jenis === "libur" &&
    x.tanggal === bootRonda.ronda.tanggalHariIni &&
    x.status === "disetujui");
  assert.ok(pengLibur, "pengecualian libur tercatat");
  assert.strictEqual(post({ action: "batalPengecualianRonda",
    sessionToken: admin2.sessionToken, id: pengLibur.id,
    clientRef: "uji-batal-libur-jam18" }).status, "ok");
});

ok("v0.1.0-beta relay: peristiwa kegiatan/laporan/izin terpicu", () => {
  const keg = post({ action: "saveKegiatan",
    sessionToken: umar.sessionToken, judul: "Gotong Royong Relay",
    tanggal: "2099-02-01", jam: "07:00", lokasi: "Balai RT",
    pesertaMode: "semua", clientRef: "uji-kegiatan-relay" });
  assert.strictEqual(keg.status, "ok", JSON.stringify(keg));
  const kirimKeg = relayKirimTerakhir("kegiatan");
  assert.ok(kirimKeg.payload.penerimaWargaIds
    .includes(joko.profile.id));
  assert.ok(!kirimKeg.payload.penerimaWargaIds
    .includes(umar.profile.id), "pembuat tidak menerima sendiri");
  const boot = post({ action: "laporanBootstrap",
    sessionToken: citra.sessionToken });
  const jalan = boot.kategori.find(k => k.nama === "Jalan rusak");
  const lap = post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken, kategoriId: jalan.id,
    lokasi: "Gang 9", keterangan: "Jalan berlubang",
    fotoBase64: jpegKecilUji, clientRef: "uji-laporan-relay" });
  assert.strictEqual(lap.status, "ok", JSON.stringify(lap));
  const kirimLap = relayKirimTerakhir("laporan_lingkungan");
  assert.ok(kirimLap.payload.penerimaWargaIds
    .includes(rina.profile.id), "kelola_laporan menerima");
  assert.ok(kirimLap.payload.penerimaWargaIds
    .includes(umar.profile.id));
  assert.ok(!kirimLap.payload.isi.includes("Citra"),
    "isi push tanpa nama pelapor");
  assert.strictEqual(post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: lap.id,
    status: "diproses" }).status, "ok");
  const kirimStatus = relayKirimTerakhir("beranda");
  assert.ok(kirimStatus.payload.penerimaWargaIds
    .includes(citra.profile.id),
    "v0.1.0-beta status berubah umum termasuk pelapor");
  assert.ok(kirimStatus.payload.penerimaWargaIds
    .includes(umar.profile.id), "status berubah ke warga lain");
  assert.ok(!kirimStatus.payload.penerimaWargaIds
    .includes(rina.profile.id), "pelaku tidak menerima sendiri");
  const tanggalDepan = new Date(
    new Date(tanggalRondaUji + "T12:00:00Z").getTime() +
    14 * 86400000).toISOString().slice(0, 10);
  const izin = post({ action: "ajukanIzinRonda",
    sessionToken: joko.sessionToken, tanggal: tanggalDepan,
    jenis: "izin", alasan: "Dinas luar kota",
    clientRef: "uji-izin-relay" });
  assert.strictEqual(izin.status, "ok", JSON.stringify(izin));
  const kirimIzin = relayKirimTerakhir("ronda");
  assert.ok(kirimIzin.payload.penerimaWargaIds
    .includes(rina.profile.id), "izin diajukan ke kelola_ronda");
  assert.strictEqual(post({ action: "putuskanIzinRonda",
    sessionToken: rina.sessionToken, id: izin.id,
    setujui: true }).status, "ok");
  const kirimKeputusan = relayKirimTerakhir("ronda");
  assert.deepStrictEqual(kirimKeputusan.payload.penerimaWargaIds,
    [joko.profile.id], "keputusan izin ke pengaju");
});

ok("v0.1.0-beta relay: peristiwa tabungan/tagihan/pembayaran", () => {
  const setor = post({ action: "ajukanSetorTabungan",
    sessionToken: sariTab.sessionToken, programId: progTabQr,
    jumlah: 5000, metodeId: metodeMap.transfer.id,
    buktiRef: "BUKTI-RELAY", clientRef: "uji-setor-relay" });
  assert.strictEqual(setor.status, "ok", JSON.stringify(setor));
  let kirim = relayKirimTerakhir("tabungan");
  assert.ok(kirim.payload.penerimaWargaIds.includes(budiId),
    "pengajuan setor ke kelola_tabungan");
  assert.ok(!/Rp|saldo/i.test(kirim.payload.isi),
    "isi tabungan tanpa saldo rinci");
  assert.strictEqual(post({ action: "verifikasiSetorTabungan",
    sessionToken: budi2.sessionToken, transaksiId: setor.id,
    setujui: true }).status, "ok");
  kirim = relayKirimTerakhir("tabungan");
  assert.deepStrictEqual(kirim.payload.penerimaWargaIds,
    [sariTab.profile.id], "keputusan setor ke warga");
  const tarik = post({ action: "ajukanTarikTabungan",
    sessionToken: sariTab.sessionToken, programId: progTabQr,
    jumlah: 3000, clientRef: "uji-tarik-relay" });
  assert.strictEqual(tarik.status, "ok", JSON.stringify(tarik));
  kirim = relayKirimTerakhir("tabungan");
  assert.ok(kirim.payload.penerimaWargaIds.includes(budiId),
    "pengajuan tarik ke kelola_tabungan");
  assert.strictEqual(post({ action: "putuskanTarikTabungan",
    sessionToken: budi2.sessionToken, transaksiId: tarik.id,
    setujui: true }).status, "ok");
  kirim = relayKirimTerakhir("tabungan");
  assert.deepStrictEqual(kirim.payload.penerimaWargaIds,
    [sariTab.profile.id], "keputusan tarik ke warga");
  // Tagihan baru -> peserta berakun.
  const prog = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Kas Relay",
    nominal: 3000, periode: "bulanan", pesertaMode: "peserta",
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id],
    clientRef: "uji-prog-relay" });
  assert.strictEqual(post({ action: "savePesertaIuran",
    sessionToken: budi2.sessionToken, programId: prog.id,
    peserta: [{ kkId: kkNunung, peserta: true }] }).status, "ok");
  assert.strictEqual(post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: prog.id,
    periodeKey: "2027-03" }).status, "ok");
  kirim = relayKirimTerakhir("kas");
  assert.deepStrictEqual(kirim.payload.penerimaWargaIds,
    [sariTab.profile.id], "tagihan baru ke peserta berakun");
  assert.ok(kirim.payload.isi.includes("Kas Relay"));
  // Pembayaran mandiri terverifikasi -> warga.
  const tagihan = post({ action: "listTagihan",
    sessionToken: budi2.sessionToken, programId: prog.id }).tagihan
    .find(t => t.periodeKey === "2027-03");
  const bayar = post({ action: "bayarTagihan",
    sessionToken: sariTab.sessionToken, tagihanId: tagihan.id,
    jumlah: 3000, metodeId: metodeMap.transfer.id,
    buktiRef: "TRX-RELAY", mandiri: true,
    clientRef: "uji-bayar-relay" });
  assert.strictEqual(bayar.status, "ok", JSON.stringify(bayar));
  assert.strictEqual(post({ action: "verifikasiPembayaran",
    sessionToken: budi2.sessionToken,
    pembayaranId: bayar.pembayaran[0].id, setujui: true }).status,
    "ok");
  kirim = relayKirimTerakhir("kas");
  assert.deepStrictEqual(kirim.payload.penerimaWargaIds,
    [sariTab.profile.id], "pembayaran terverifikasi ke warga");
});

ok("v0.1.0-beta relay: pengganti/jimpitan/token/gagal best-effort", () => {
  const keamananId = jabatanIdByNama("Seksi Keamanan");
  const ajukan = post({ action: "ajukanPenggantiJabatan",
    sessionToken: rina.sessionToken, jabatanId: keamananId,
    penggantiWargaId: tono.profile.id, alasan: "Rotasi",
    clientRef: "uji-ganti-relay" });
  assert.strictEqual(ajukan.status, "ok", JSON.stringify(ajukan));
  let kirim = relayKirimTerakhir("pengganti_jabatan");
  assert.ok(kirim.payload.penerimaWargaIds
    .includes(admin2.profile.id), "pengajuan ke kelola_jabatan/admin");
  assert.strictEqual(post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukan.id,
    setujui: false, catatan: "Nanti dulu" }).status, "ok");
  kirim = relayKirimTerakhir("pengganti_jabatan");
  assert.ok(kirim.payload.penerimaWargaIds
    .includes(rina.profile.id) &&
    kirim.payload.penerimaWargaIds.includes(tono.profile.id),
    "keputusan ke pengaju + pengganti");
  const tanggalJimpitan = new Date(
    new Date(tanggalRondaUji + "T12:00:00Z").getTime() -
    14 * 86400000).toISOString().slice(0, 10);
  const sesi = post({ action: "saveJimpitanSesi",
    sessionToken: joko.sessionToken, tanggal: tanggalJimpitan,
    catatan: [{ kkId: kkNunung, status: "ada", nominal: 1000 }],
    lapor: true, clientRef: "uji-jimpitan-relay" });
  assert.strictEqual(sesi.status, "ok", JSON.stringify(sesi));
  kirim = relayKirimTerakhir("jimpitan");
  assert.ok(kirim.payload.penerimaWargaIds.includes(budiId),
    "jimpitan dilaporkan ke kelola_kas");
  // Token perangkat baru tersinkron; logout mencabut di relay.
  assert.strictEqual(post({ action: "registerPerangkat",
    sessionToken: joko.sessionToken, token: "fcm-joko-1",
    platform: "android" }).status, "ok");
  assert.ok(relayPanggilan("daftarToken").some(c =>
    c.payload.tokens.some(t => t.token === "fcm-joko-1" &&
      t.wargaId === joko.profile.id)));
  assert.strictEqual(post({ action: "unregisterPerangkat",
    sessionToken: joko.sessionToken, token: "fcm-joko-1" }).status,
    "ok");
  assert.ok(relayPanggilan("cabutToken").some(c =>
    c.payload.tokens.includes("fcm-joko-1")));
  // Relay gagal tidak menggagalkan aksi utama + diaudit.
  relayGagal = true;
  const keg = post({ action: "saveKegiatan",
    sessionToken: umar.sessionToken, judul: "Kegiatan Relay Mati",
    tanggal: "2099-03-01", pesertaMode: "semua",
    clientRef: "uji-kegiatan-relay-mati" });
  relayGagal = false;
  assert.strictEqual(keg.status, "ok",
    "aksi utama tetap berhasil saat relay gagal");
  assert.ok(sheetRows("Audit").some(r => r[4] === "relay_gagal"),
    "kegagalan relay diaudit");
  // Ganti relayUrl lewat updatePengaturan existing.
  const ubah = post({ action: "updatePengaturan",
    sessionToken: admin2.sessionToken,
    relayUrl: relayUrlUji2 });
  assert.strictEqual(ubah.status, "ok", JSON.stringify(ubah));
  assert.strictEqual(ubah.relay.relayUrl, relayUrlUji2);
  assert.ok(relayPanggilan("daftarRT")
    .some(c => c.url === relayUrlUji2));
  assert.ok(!JSON.stringify(ubah).includes(kunciRelayUji));
});


ok("v0.1.0-beta komentar laporan: idempoten, validasi, hapus, push", () => {
  const lap = post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken, lokasi: "Gang Komentar",
    keterangan: "Selokan mampet", fotoBase64: jpegKecilUji,
    clientRef: "uji-laporan-komentar" });
  assert.strictEqual(lap.status, "ok", JSON.stringify(lap));
  assert.strictEqual(post({ action: "tambahKomentarLaporan",
    sessionToken: sariTab.sessionToken, laporanId: lap.id,
    teks: "   " }).status, "error", "komentar kosong ditolak");
  assert.strictEqual(post({ action: "tambahKomentarLaporan",
    sessionToken: sariTab.sessionToken, laporanId: lap.id,
    teks: "x".repeat(501) }).status, "error",
    "komentar >500 ditolak");
  const kom = post({ action: "tambahKomentarLaporan",
    sessionToken: sariTab.sessionToken, laporanId: lap.id,
    teks: "Saran: kerja bakti Minggu pagi",
    clientRef: "uji-komentar-1" });
  assert.strictEqual(kom.status, "ok", JSON.stringify(kom));
  assert.strictEqual(kom.komentar.nama, sariTab.profile.nama);
  const retry = post({ action: "tambahKomentarLaporan",
    sessionToken: sariTab.sessionToken, laporanId: lap.id,
    teks: "Saran: kerja bakti Minggu pagi",
    clientRef: "uji-komentar-1" });
  assert.strictEqual(retry.duplikat, true);
  assert.strictEqual(sheetRows("KomentarLaporan")
    .filter(r => r[1] === lap.id).length, 1,
    "komentar dobel-klik hanya satu baris");
  const kirim = relayKirimTerakhir("laporan_lingkungan");
  assert.ok(kirim.payload.penerimaWargaIds.includes(citra.profile.id),
    "push komentar ke pelapor");
  assert.ok(kirim.payload.penerimaWargaIds.includes(rina.profile.id),
    "push komentar ke kelola_laporan");
  assert.ok(!kirim.payload.penerimaWargaIds
    .includes(sariTab.profile.id), "penulis tidak menerima sendiri");
  assert.ok(kirim.payload.isi.includes("Gang Komentar"),
    "isi push memuat lokasi laporan");
  const kom2 = post({ action: "tambahKomentarLaporan",
    sessionToken: joko.sessionToken, laporanId: lap.id,
    teks: "Saya bawa cangkul", clientRef: "uji-komentar-2" });
  assert.strictEqual(kom2.status, "ok");
  const boot = post({ action: "laporanBootstrap",
    sessionToken: budi2.sessionToken });
  const lapBoot = boot.laporan.find(x => x.id === lap.id);
  assert.deepStrictEqual(lapBoot.komentar.map(k => k.teks),
    ["Saran: kerja bakti Minggu pagi", "Saya bawa cangkul"],
    "komentar termuat di bootstrap urut lama ke baru");
  assert.strictEqual(lapBoot.komentar[0].nama, sariTab.profile.nama,
    "nama penulis komentar tampil untuk semua");
  assert.strictEqual(lapBoot.pelaporNama, "",
    "nama pelapor tetap privat untuk warga lain");
  assert.strictEqual(post({ action: "hapusKomentarLaporan",
    sessionToken: budi2.sessionToken, id: kom.id }).status,
    "error", "warga lain tidak bisa hapus komentar orang");
  assert.strictEqual(post({ action: "hapusKomentarLaporan",
    sessionToken: sariTab.sessionToken, id: kom.id }).status,
    "ok", "penulis bisa hapus komentar sendiri");
  assert.strictEqual(post({ action: "hapusKomentarLaporan",
    sessionToken: rina.sessionToken, id: kom2.id }).status,
    "ok", "pengurus bisa hapus komentar tidak pantas");
  assert.ok(sheetRows("Audit").some(r =>
    r[4] === "tambah_komentar_laporan"));
  assert.ok(sheetRows("Audit").some(r =>
    r[4] === "hapus_komentar_laporan"));
});

ok("v0.1.0-beta polling warga: suara, ganti, tutup, hasil, push", () => {
  assert.strictEqual(post({ action: "buatPoling",
    sessionToken: citra.sessionToken, pertanyaan: "Satu pilihan?",
    pilihan: ["Ya"] }).status, "error", "kurang dari 2 pilihan");
  assert.strictEqual(post({ action: "buatPoling",
    sessionToken: citra.sessionToken, pertanyaan: "Tujuh pilihan?",
    pilihan: ["1", "2", "3", "4", "5", "6", "7"] }).status,
    "error", "lebih dari 6 pilihan");
  assert.strictEqual(post({ action: "buatPoling",
    sessionToken: citra.sessionToken, pertanyaan: "  ",
    pilihan: ["Ya", "Tidak"] }).status, "error",
    "pertanyaan kosong ditolak");
  const pol = post({ action: "buatPoling",
    sessionToken: citra.sessionToken,
    pertanyaan: "Kerja bakti Minggu atau Sabtu?",
    pilihan: ["Minggu", "Sabtu", ""],
    clientRef: "uji-poling-1" });
  assert.strictEqual(pol.status, "ok", JSON.stringify(pol));
  assert.deepStrictEqual(pol.poling.pilihan, ["Minggu", "Sabtu"]);
  const retry = post({ action: "buatPoling",
    sessionToken: citra.sessionToken,
    pertanyaan: "Kerja bakti Minggu atau Sabtu?",
    pilihan: ["Minggu", "Sabtu"], clientRef: "uji-poling-1" });
  assert.strictEqual(retry.duplikat, true);
  assert.strictEqual(sheetRows("Poling")
    .filter(r => r[0] === pol.id).length, 1);
  const kirim = relayKirimTerakhir("polling");
  assert.ok(kirim.payload.penerimaWargaIds.includes(sariTab.profile.id),
    "push polling ke warga berakun aktif");
  assert.ok(kirim.payload.penerimaWargaIds.includes(rina.profile.id));
  assert.ok(!kirim.payload.penerimaWargaIds.includes(citra.profile.id),
    "pembuat polling tidak menerima sendiri");
  assert.ok(kirim.payload.judul.includes("—"),
    "judul push memuat nama wilayah");
  assert.strictEqual(post({ action: "pilihPoling",
    sessionToken: sariTab.sessionToken, polingId: pol.id,
    pilihanIndex: 0 }).status, "ok");
  assert.strictEqual(post({ action: "pilihPoling",
    sessionToken: joko.sessionToken, polingId: pol.id,
    pilihanIndex: 0 }).status, "ok");
  const ganti = post({ action: "pilihPoling",
    sessionToken: sariTab.sessionToken, polingId: pol.id,
    pilihanIndex: 1 });
  assert.strictEqual(ganti.status, "ok");
  assert.deepStrictEqual(ganti.poling.hasil, [1, 1],
    "ganti suara tidak menambah total");
  assert.strictEqual(ganti.poling.totalSuara, 2);
  assert.strictEqual(ganti.poling.suaraSaya, 1);
  assert.strictEqual(sheetRows("SuaraPoling")
    .filter(r => r[1] === pol.id).length, 2,
    "satu akun satu baris suara");
  const boot = post({ action: "laporanBootstrap",
    sessionToken: budi2.sessionToken });
  const polBoot = boot.poling.find(x => x.id === pol.id);
  assert.deepStrictEqual(polBoot.hasil, [1, 1]);
  assert.strictEqual(polBoot.suaraSaya, -1);
  assert.ok(!JSON.stringify(polBoot).includes(sariTab.profile.nama),
    "nama pemilih tidak bocor");
  assert.strictEqual(post({ action: "tutupPoling",
    sessionToken: joko.sessionToken, id: pol.id }).status,
    "error", "warga lain tidak bisa menutup polling");
  assert.strictEqual(post({ action: "tutupPoling",
    sessionToken: citra.sessionToken, id: pol.id }).status,
    "ok", "pembuat menutup polling");
  assert.strictEqual(post({ action: "pilihPoling",
    sessionToken: budi2.sessionToken, polingId: pol.id,
    pilihanIndex: 0 }).status, "error",
    "suara sesudah tutup ditolak");
  const lewat = post({ action: "buatPoling",
    sessionToken: citra.sessionToken, pertanyaan: "Sudah lewat?",
    pilihan: ["Ya", "Tidak"], tutupPada: "2020-01-01",
    clientRef: "uji-poling-lewat" });
  assert.strictEqual(lewat.status, "error",
    "tanggal tutup lampau ditolak sebelum polling dibuat");
  assert.ok(!sheetRows("Poling").some(r =>
    r.includes("uji-poling-lewat")),
    "polling tanggal lampau tidak tersimpan");
  const polHapus = post({ action: "buatPoling",
    sessionToken: citra.sessionToken, pertanyaan: "Hapus saya?",
    pilihan: ["Ya", "Tidak"], clientRef: "uji-poling-hapus" });
  assert.strictEqual(polHapus.status, "ok", JSON.stringify(polHapus));
  assert.strictEqual(post({ action: "hapusPoling",
    sessionToken: joko.sessionToken, id: polHapus.id }).status,
    "error", "warga lain tidak bisa menghapus polling");
  assert.strictEqual(post({ action: "hapusPoling",
    sessionToken: rina.sessionToken, id: polHapus.id }).status,
    "ok", "pengurus menghapus polling");
  assert.strictEqual(post({ action: "hapusPoling",
    sessionToken: citra.sessionToken, id: pol.id }).status, "ok");
  assert.strictEqual(sheetRows("SuaraPoling")
    .filter(r => r[1] === pol.id).length, 0,
    "suara ikut terhapus bersama polling");
  assert.ok(sheetRows("Audit").some(r => r[4] === "buat_poling"));
  assert.ok(sheetRows("Audit").some(r => r[4] === "hapus_poling"));
});

ok("v0.1.0-beta suka umpan + balas komentar satu tingkat", () => {
  const lap = post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken, lokasi: "Gang Suka",
    keterangan: "Lampu mati", fotoBase64: jpegKecilUji,
    clientRef: "uji-laporan-suka" });
  assert.strictEqual(lap.status, "ok", JSON.stringify(lap));
  const suka1 = post({ action: "toggleSukaUmpan",
    sessionToken: sariTab.sessionToken, targetJenis: "laporan",
    targetId: lap.id });
  assert.strictEqual(suka1.status, "ok", JSON.stringify(suka1));
  assert.strictEqual(suka1.sayaSuka, true);
  assert.strictEqual(suka1.jumlahSuka, 1);
  post({ action: "toggleSukaUmpan", sessionToken: joko.sessionToken,
    targetJenis: "laporan", targetId: lap.id });
  let boot = post({ action: "laporanBootstrap",
    sessionToken: sariTab.sessionToken });
  let lapBoot = boot.laporan.find(x => x.id === lap.id);
  assert.strictEqual(lapBoot.jumlahSuka, 2);
  assert.strictEqual(lapBoot.sayaSuka, true);
  assert.ok(!JSON.stringify(lapBoot).includes(joko.profile.nama) ||
    lapBoot.pelaporNama === "",
    "nama penyuka tidak dikirim");
  const batal = post({ action: "toggleSukaUmpan",
    sessionToken: sariTab.sessionToken, targetJenis: "laporan",
    targetId: lap.id });
  assert.strictEqual(batal.sayaSuka, false, "ketuk lagi membatalkan");
  assert.strictEqual(batal.jumlahSuka, 1);
  assert.strictEqual(sheetRows("SukaUmpan")
    .filter(r => r[1] === "laporan" && r[2] === lap.id).length, 1,
    "satu akun satu baris suka");
  assert.strictEqual(post({ action: "toggleSukaUmpan",
    sessionToken: sariTab.sessionToken, targetJenis: "ngawur",
    targetId: lap.id }).status, "error", "jenis suka tidak valid");
  assert.strictEqual(post({ action: "toggleSukaUmpan",
    sessionToken: sariTab.sessionToken, targetJenis: "laporan",
    targetId: "tidak-ada" }).status, "error",
    "target suka tidak ada ditolak");
  // Balas komentar satu tingkat.
  const kom = post({ action: "tambahKomentarLaporan",
    sessionToken: sariTab.sessionToken, laporanId: lap.id,
    teks: "Komentar induk", clientRef: "uji-kom-induk" });
  assert.strictEqual(kom.status, "ok");
  const balas = post({ action: "tambahKomentarLaporan",
    sessionToken: joko.sessionToken, laporanId: lap.id,
    indukId: kom.id, teks: "Balasan pertama",
    clientRef: "uji-kom-balas" });
  assert.strictEqual(balas.status, "ok", JSON.stringify(balas));
  assert.strictEqual(balas.komentar.indukId, kom.id);
  const kirimBalas = relayKirimTerakhir("laporan_lingkungan");
  assert.ok(kirimBalas.payload.penerimaWargaIds
    .includes(sariTab.profile.id),
    "notifikasi balasan ke penulis komentar induk");
  assert.strictEqual(kirimBalas.payload.penerimaWargaIds
    .filter(id => id === sariTab.profile.id).length, 1,
    "notifikasi balasan tidak dobel");
  assert.ok(!kirimBalas.payload.penerimaWargaIds
    .includes(joko.profile.id), "pembalas tidak menerima sendiri");
  const balas2 = post({ action: "tambahKomentarLaporan",
    sessionToken: budi2.sessionToken, laporanId: lap.id,
    indukId: balas.id, teks: "Balas balasan",
    clientRef: "uji-kom-balas2" });
  assert.strictEqual(balas2.komentar.indukId, kom.id,
    "balasan ke balasan menempel induk teratas");
  // Suka komentar + polling.
  const sukaKom = post({ action: "toggleSukaUmpan",
    sessionToken: citra.sessionToken, targetJenis: "komentar",
    targetId: kom.id });
  assert.strictEqual(sukaKom.jumlahSuka, 1);
  const pol = post({ action: "buatPoling",
    sessionToken: citra.sessionToken, pertanyaan: "Suka polling?",
    pilihan: ["Ya", "Tidak"], clientRef: "uji-poling-suka" });
  post({ action: "toggleSukaUmpan",
    sessionToken: sariTab.sessionToken, targetJenis: "poling",
    targetId: pol.id });
  boot = post({ action: "laporanBootstrap",
    sessionToken: sariTab.sessionToken });
  lapBoot = boot.laporan.find(x => x.id === lap.id);
  assert.strictEqual(lapBoot.komentar.length, 3,
    "jumlah komentar termasuk balasan");
  assert.strictEqual(
    lapBoot.komentar.find(k => k.id === kom.id).jumlahSuka, 1);
  const polBoot = boot.poling.find(x => x.id === pol.id);
  assert.strictEqual(polBoot.jumlahSuka, 1);
  assert.strictEqual(polBoot.sayaSuka, true);
  // Hapus induk menghapus balasan + suka komentar.
  assert.strictEqual(post({ action: "hapusKomentarLaporan",
    sessionToken: sariTab.sessionToken, id: kom.id }).status, "ok");
  assert.strictEqual(sheetRows("KomentarLaporan")
    .filter(r => r[1] === lap.id).length, 0,
    "hapus induk ikut menghapus balasan");
  assert.strictEqual(sheetRows("SukaUmpan")
    .filter(r => r[1] === "komentar").length, 0,
    "suka komentar ikut terhapus");
  assert.ok(sheetRows("Audit").some(r =>
    r[4] === "balas_komentar_laporan"));
});

/* ===== v0.1.0-beta: audit notifikasi ===== */
function kirimSejak(n) {
  return relayPanggilan("kirim").slice(n);
}
function penerimaDari(k) { return k.payload.penerimaWargaIds; }

ok("v0.1.0-beta daftar warga + lupa PIN push ke admin+kelola_warga sekali", () => {
  const n0 = relayPanggilan("kirim").length;
  const reg = post({ action: "registerWarga", nama: "Warga Notif",
    hp: "081200000099", pin: "987654", alamat: "Gang Notif",
    noRumah: "99", clientRef: "uji093-daftar" });
  assert.strictEqual(reg.status, "ok", JSON.stringify(reg));
  let baru = kirimSejak(n0);
  assert.strictEqual(baru.length, 1, "satu push pendaftaran");
  assert.strictEqual(baru[0].payload.data.menu, "persetujuan");
  const penerima = penerimaDari(baru[0]);
  assert.ok(penerima.includes(admin2.profile.id), "Ketua RT");
  assert.ok(penerima.includes(umar.profile.id), "kelola_warga");
  assert.ok(!penerima.includes(budi2.profile.id), "bendahara bukan");
  assert.ok(!penerima.includes(rina.profile.id), "rina bukan");
  assert.strictEqual(new Set(penerima).size, penerima.length,
    "tanpa dobel");
  assert.match(baru[0].payload.judul, /Warga baru mendaftar/);
  assert.match(baru[0].payload.isi, /Warga Notif/);
  assert.match(baru[0].payload.isi, /No\. rumah 99/);
  assert.ok(!baru[0].payload.isi.includes("987654"), "PIN tidak bocor");
  assert.ok(!baru[0].payload.isi.includes("081200000099"),
    "HP lengkap tidak bocor");
  // Duplikat clientRef tidak push lagi.
  const dup = post({ action: "registerWarga", nama: "Warga Notif",
    hp: "081200000099", pin: "987654", alamat: "Gang Notif",
    noRumah: "99", clientRef: "uji093-daftar" });
  assert.strictEqual(dup.duplikat, true);
  assert.strictEqual(kirimSejak(n0).length, 1, "duplikat tanpa push");
  // Setujui: push ke pendaftar (token belum ada, tidak error).
  const w = post({ action: "listWarga",
    sessionToken: admin2.sessionToken }).warga
    .find(x => x.nama === "Warga Notif");
  const n1 = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "approveWarga",
    sessionToken: admin2.sessionToken, wargaId: w.id }).status, "ok");
  baru = kirimSejak(n1);
  assert.strictEqual(baru.length, 1);
  assert.deepStrictEqual(penerimaDari(baru[0]), [w.id]);
  assert.match(baru[0].payload.judul, /Pendaftaran disetujui/);
  // Lupa PIN sekali; ulang belum diproses tanpa push lagi.
  const n2 = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "lupaPin",
    hp: "081200000099" }).status, "ok");
  baru = kirimSejak(n2);
  assert.strictEqual(baru.length, 1, "satu push lupa PIN");
  assert.strictEqual(baru[0].payload.data.menu, "persetujuan");
  assert.ok(penerimaDari(baru[0]).includes(admin2.profile.id));
  assert.ok(penerimaDari(baru[0]).includes(umar.profile.id));
  assert.match(baru[0].payload.isi, /Warga Notif/);
  assert.ok(!baru[0].payload.isi.includes("081200000099"));
  post({ action: "lupaPin", hp: "081200000099" });
  assert.strictEqual(kirimSejak(n2).length, 1,
    "lupa PIN ulang tanpa push berulang");
  // Relay gagal tidak menggagalkan pendaftaran.
  relayGagal = true;
  const reg2 = post({ action: "registerWarga", nama: "Warga Relay Gagal",
    hp: "081200000098", pin: "111111", alamat: "Gang", noRumah: "98",
    clientRef: "uji093-relaygagal" });
  relayGagal = false;
  assert.strictEqual(reg2.status, "ok", "daftar tetap ok saat relay gagal");
});

ok("v0.1.0-beta laporan baru ke semua aktif + suka ke pemilik + polling tutup", () => {
  const n0 = relayPanggilan("kirim").length;
  const lap = post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken, lokasi: "Gang Notif",
    keterangan: "Lampu mati total", mendesak: true,
    fotoDataUrl: "data:image/jpeg;base64," + jpegKecilUji,
    clientRef: "uji093-laporan" });
  assert.strictEqual(lap.status, "ok", JSON.stringify(lap));
  let baru = kirimSejak(n0);
  assert.strictEqual(baru.length, 1);
  const penerima = penerimaDari(baru[0]);
  assert.ok(!penerima.includes(citra.profile.id), "pengirim tidak");
  for (const a of [admin2, budi2, rina, umar]) {
    assert.ok(penerima.includes(a.profile.id),
      "semua aktif menerima: " + a.profile.nama);
  }
  assert.strictEqual(new Set(penerima).size, penerima.length);
  assert.match(baru[0].payload.judul, /Mendesak/);
  assert.match(baru[0].payload.isi, /Gang Notif/);
  // Duplikat laporan tanpa push lagi; langsung tampil tanpa persetujuan.
  post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken, lokasi: "Gang Notif",
    keterangan: "Lampu mati total", mendesak: true,
    fotoDataUrl: "data:image/jpeg;base64," + jpegKecilUji,
    clientRef: "uji093-laporan" });
  assert.strictEqual(kirimSejak(n0).length, 1);
  const boot = post({ action: "laporanBootstrap",
    sessionToken: budi2.sessionToken });
  assert.ok(boot.laporan.some(x => x.id === lap.id),
    "laporan langsung tampil tanpa persetujuan");
  // Suka baru -> pemilik; batal suka & suka sendiri tanpa push.
  const n1 = relayPanggilan("kirim").length;
  post({ action: "toggleSukaUmpan", sessionToken: budi2.sessionToken,
    targetJenis: "laporan", targetId: lap.id });
  baru = kirimSejak(n1);
  assert.strictEqual(baru.length, 1, "suka push sekali");
  assert.deepStrictEqual(penerimaDari(baru[0]), [citra.profile.id]);
  assert.match(baru[0].payload.isi, /menyukai laporan/);
  post({ action: "toggleSukaUmpan", sessionToken: budi2.sessionToken,
    targetJenis: "laporan", targetId: lap.id }); // batal
  post({ action: "toggleSukaUmpan", sessionToken: citra.sessionToken,
    targetJenis: "laporan", targetId: lap.id }); // suka sendiri
  assert.strictEqual(kirimSejak(n1).length, 1,
    "batal suka/suka sendiri tanpa push");
  // Komentar baru bersifat umum: semua aktif selain penulis.
  const nK = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "tambahKomentarLaporan",
    sessionToken: budi2.sessionToken, laporanId: lap.id,
    teks: "Siap, saya cek kabelnya", clientRef: "uji093-komentar" })
    .status, "ok");
  baru = kirimSejak(nK);
  assert.strictEqual(baru.length, 1);
  assert.ok(!penerimaDari(baru[0]).includes(budi2.profile.id));
  for (const a of [admin2, citra, rina, umar]) {
    assert.ok(penerimaDari(baru[0]).includes(a.profile.id),
      "komentar umum ke " + a.profile.nama);
  }
  // Polling ditutup -> semua aktif selain penutup, hasil ringkas.
  const pol = post({ action: "buatPoling",
    sessionToken: citra.sessionToken, pertanyaan: "Warna pos?",
    pilihan: ["Hijau", "Biru"], clientRef: "uji093-poling" });
  post({ action: "pilihPoling", sessionToken: budi2.sessionToken,
    polingId: pol.id, pilihanIndex: 0 });
  const n2 = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "tutupPoling",
    sessionToken: citra.sessionToken, id: pol.id }).status, "ok");
  baru = kirimSejak(n2);
  assert.strictEqual(baru.length, 1);
  assert.ok(!penerimaDari(baru[0]).includes(citra.profile.id));
  assert.ok(penerimaDari(baru[0]).includes(budi2.profile.id));
  assert.match(baru[0].payload.isi, /Hijau/);
  post({ action: "tutupPoling", sessionToken: citra.sessionToken,
    id: pol.id });
  assert.strictEqual(kirimSejak(n2).length, 1,
    "tutup ulang tanpa push");
});

ok("v0.1.0-beta program/jabatan/ronda/kegiatan/foto push", () => {
  // Program kas baru mode semua -> peserta berakun selain pembuat.
  let n = relayPanggilan("kirim").length;
  const prog = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Kas Notif 093",
    nominal: 10000, periode: "bulanan", pesertaMode: "semua",
    metodeIds: [metodeMap.tunai.id], clientRef: "uji093-progkas" });
  assert.strictEqual(prog.status, "ok", JSON.stringify(prog));
  let baru = kirimSejak(n).filter(k => /Jenis iuran baru/
    .test(k.payload.judul));
  assert.strictEqual(baru.length, 1);
  assert.ok(penerimaDari(baru[0]).includes(citra.profile.id));
  assert.ok(!penerimaDari(baru[0]).includes(budi2.profile.id),
    "pembuat tidak menerima sendiri");
  // Program tabungan baru peserta pilihan.
  n = relayPanggilan("kirim").length;
  const tab = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Tabungan Notif 093",
    jenis: "bebas", pesertaMode: "pilihan",
    pesertaKkIds: [citra.profile.kkId],
    clientRef: "uji093-progtab" });
  assert.strictEqual(tab.status, "ok", JSON.stringify(tab));
  baru = kirimSejak(n).filter(k => /Jenis tabungan baru/
    .test(k.payload.judul));
  assert.strictEqual(baru.length, 1);
  assert.ok(penerimaDari(baru[0]).includes(citra.profile.id));
  assert.ok(!penerimaDari(baru[0]).includes(budi2.profile.id));
  // Jabatan diberikan -> orangnya.
  n = relayPanggilan("kirim").length;
  beriJabatan(citra.profile.id, "Sekretaris");
  baru = kirimSejak(n).filter(k => /Jabatan Anda berubah/
    .test(k.payload.judul));
  assert.strictEqual(baru.length, 1);
  assert.deepStrictEqual(penerimaDari(baru[0]), [citra.profile.id]);
  assert.match(baru[0].payload.isi, /Sekretaris/);
  // Regu ronda berubah -> anggota hari itu selain pengubah.
  const bootK = post({ action: "kegiatanBootstrap",
    sessionToken: admin2.sessionToken });
  const hari = bootK.ronda.hariIni;
  n = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "saveRondaRegu",
    sessionToken: admin2.sessionToken, hari,
    kkIds: [citra.profile.kkId, budi2.profile.kkId],
    clientRef: "uji093-regu" }).status, "ok");
  baru = kirimSejak(n).filter(k => /Jadwal ronda berubah/
    .test(k.payload.judul));
  assert.strictEqual(baru.length, 1);
  assert.ok(penerimaDari(baru[0]).includes(citra.profile.id));
  assert.ok(!penerimaDari(baru[0]).includes(admin2.profile.id));
  // Ketua regu ditunjuk -> orangnya.
  n = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "saveKetuaRegu",
    sessionToken: admin2.sessionToken, hari,
    ketuaWargaId: citra.profile.id,
    clientRef: "uji093-ketua" }).status, "ok");
  baru = kirimSejak(n).filter(k => /ketua regu ronda/i
    .test(k.payload.judul));
  assert.strictEqual(baru.length, 1);
  assert.deepStrictEqual(penerimaDari(baru[0]), [citra.profile.id]);
  // Kegiatan diubah lalu diarsipkan -> peserta selain pengubah.
  const keg = post({ action: "saveKegiatan",
    sessionToken: umar.sessionToken, judul: "Kerja Bakti Notif",
    tanggal: "2027-01-10", jam: "07:00", lokasi: "Balai",
    pesertaMode: "semua", clientRef: "uji093-keg" });
  assert.strictEqual(keg.status, "ok", JSON.stringify(keg));
  n = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "saveKegiatan",
    sessionToken: umar.sessionToken, id: keg.id,
    judul: "Kerja Bakti Notif", tanggal: "2027-01-11",
    jam: "07:00", lokasi: "Balai", pesertaMode: "semua",
    clientRef: "uji093-keg-ubah" }).status, "ok");
  baru = kirimSejak(n).filter(k => /Kegiatan diubah/
    .test(k.payload.judul));
  assert.strictEqual(baru.length, 1);
  assert.ok(penerimaDari(baru[0]).includes(citra.profile.id));
  assert.ok(!penerimaDari(baru[0]).includes(umar.profile.id));
  n = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "arsipKegiatan",
    sessionToken: umar.sessionToken, id: keg.id }).status, "ok");
  baru = kirimSejak(n).filter(k => /diarsipkan/.test(k.payload.judul));
  assert.strictEqual(baru.length, 1);
  assert.ok(penerimaDari(baru[0]).includes(citra.profile.id));
  // Foto warga menunggu -> kelola_kegiatan; keputusan -> pengunggah.
  const keg2 = post({ action: "saveKegiatan",
    sessionToken: umar.sessionToken, judul: "Foto Notif",
    tanggal: "2027-01-12", pesertaMode: "semua",
    clientRef: "uji093-keg2" });
  n = relayPanggilan("kirim").length;
  const foto = post({ action: "uploadFotoKegiatan",
    sessionToken: budi2.sessionToken, kegiatanId: keg2.id,
    dataBase64: jpegKecilUji, mimeType: "image/jpeg",
    keterangan: "Sebelum", jenisFoto: "sebelum",
    clientRef: "uji093-foto" });
  assert.strictEqual(foto.status, "ok", JSON.stringify(foto));
  baru = kirimSejak(n).filter(k => /Foto kegiatan menunggu/
    .test(k.payload.judul));
  assert.strictEqual(baru.length, 1,
    "foto warga menunggu persetujuan push");
  assert.ok(penerimaDari(baru[0]).includes(umar.profile.id));
  assert.ok(!penerimaDari(baru[0]).includes(budi2.profile.id));
  n = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "putuskanFotoKegiatan",
    sessionToken: umar.sessionToken, id: foto.id || foto.foto.id,
    setujui: true }).status, "ok");
  baru = kirimSejak(n).filter(k => /Foto kegiatan disetujui/
    .test(k.payload.judul));
  assert.strictEqual(baru.length, 1);
  assert.deepStrictEqual(penerimaDari(baru[0]), [budi2.profile.id]);
});

/* ===== v0.1.0-beta: token FCM sejak pendaftaran ===== */
function barisPerangkat(token) {
  return ss.sheets.Perangkat.data.slice(1).find(r => r[3] === token);
}
ok("v0.1.0-beta daftar membawa token: tersimpan + sinkron relay, setujui push sekali", () => {
  const nSinkron = relayPanggilan("daftarToken").length;
  const reg = post({ action: "registerWarga", nama: "Pendaftar Token",
    hp: "081200000077", pin: "654321", alamat: "Gang Token",
    noRumah: "77", clientRef: "uji094-daftar",
    fcmToken: "fcm-pendaftar-77", platform: "android",
    appVersion: "0.1.0-beta" });
  assert.strictEqual(reg.status, "ok", JSON.stringify(reg));
  assert.strictEqual(reg.tokenTersimpan, true);
  const w = post({ action: "listWarga",
    sessionToken: admin2.sessionToken }).warga
    .find(x => x.nama === "Pendaftar Token");
  assert.ok(w && w.status === "menunggu");
  const row = barisPerangkat("fcm-pendaftar-77");
  assert.ok(row, "baris Perangkat pendaftar ada");
  assert.strictEqual(row[1], w.id, "token terikat warga menunggu");
  assert.strictEqual(String(row[7]), "1", "token aktif");
  assert.ok(relayPanggilan("daftarToken").slice(nSinkron)
    .some(c => c.payload.tokens.some(t =>
      t.token === "fcm-pendaftar-77" && t.wargaId === w.id)),
    "token menunggu tersinkron ke relay");
  // Setujui: push keputusan ke pendaftar tepat sekali.
  const n1 = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "approveWarga",
    sessionToken: admin2.sessionToken, wargaId: w.id }).status, "ok");
  let baru = kirimSejak(n1);
  assert.strictEqual(baru.length, 1, "satu push disetujui");
  assert.deepStrictEqual(penerimaDari(baru[0]), [w.id]);
  assert.match(baru[0].payload.judul, /Pendaftaran disetujui/);
  assert.match(baru[0].payload.isi, /Silakan login/);
  // Duplikat persetujuan: tanpa push dobel.
  const dup = post({ action: "approveWarga",
    sessionToken: admin2.sessionToken, wargaId: w.id });
  assert.strictEqual(dup.duplikat, true);
  assert.strictEqual(kirimSejak(n1).length, 1, "duplikat tanpa push");
  // Token tetap aktif sesudah disetujui; login memperbaruinya.
  assert.strictEqual(String(barisPerangkat("fcm-pendaftar-77")[7]), "1");
  const masuk = post({ action: "login", hp: "081200000077",
    pin: "654321", fcmToken: "fcm-pendaftar-77" });
  assert.strictEqual(masuk.status, "ok", JSON.stringify(masuk));
});

ok("v0.1.0-beta tolak: push alasan lalu token dilepas dari server+relay", () => {
  const reg = post({ action: "registerWarga", nama: "Pendaftar Tolak",
    hp: "081200000078", pin: "654322", alamat: "Gang Token",
    noRumah: "78", clientRef: "uji094-tolak",
    fcmToken: "fcm-pendaftar-78", platform: "android" });
  assert.strictEqual(reg.status, "ok", JSON.stringify(reg));
  const w = post({ action: "listWarga",
    sessionToken: admin2.sessionToken }).warga
    .find(x => x.nama === "Pendaftar Tolak");
  const n1 = relayPanggilan("kirim").length;
  const nCabut = relayPanggilan("cabutToken").length;
  assert.strictEqual(post({ action: "rejectWarga",
    sessionToken: admin2.sessionToken, wargaId: w.id,
    alasan: "Bukan warga RT ini" }).status, "ok");
  const baru = kirimSejak(n1);
  assert.strictEqual(baru.length, 1, "satu push ditolak");
  assert.deepStrictEqual(penerimaDari(baru[0]), [w.id]);
  assert.match(baru[0].payload.judul, /belum disetujui/);
  assert.match(baru[0].payload.isi, /Bukan warga RT ini/);
  assert.strictEqual(String(barisPerangkat("fcm-pendaftar-78")[7]), "0",
    "token dinonaktifkan di server");
  assert.ok(relayPanggilan("cabutToken").slice(nCabut)
    .some(c => (c.payload.wargaIds || []).includes(w.id)),
    "token dicabut dari relay");
  // Duplikat penolakan: tanpa push dobel.
  post({ action: "rejectWarga", sessionToken: admin2.sessionToken,
    wargaId: w.id, alasan: "Bukan warga RT ini" });
  assert.strictEqual(kirimSejak(n1).length, 1);
});

ok("v0.1.0-beta warga menunggu lama: login PIN benar daftarkan token, PIN salah tidak", () => {
  // Daftar tanpa token (cara lama).
  const reg = post({ action: "registerWarga", nama: "Pendaftar Lama",
    hp: "081200000079", pin: "654323", alamat: "Gang Token",
    noRumah: "79", clientRef: "uji094-lama" });
  assert.strictEqual(reg.status, "ok", JSON.stringify(reg));
  assert.strictEqual(reg.tokenTersimpan, false);
  // Orang asing hanya tahu nomor HP + PIN salah: token tidak
  // ditempel, status menunggu tidak bocor.
  const salah = post({ action: "login", hp: "081200000079",
    pin: "000000", fcmToken: "fcm-orang-asing" });
  assert.strictEqual(salah.status, "error");
  assert.match(salah.message, /PIN salah/);
  assert.ok(!barisPerangkat("fcm-orang-asing"),
    "PIN salah tidak mendaftarkan token");
  // Pemilik akun, PIN benar: tetap ditolak masuk (menunggu),
  // tetapi token HP-nya terdaftar untuk push keputusan.
  const benar = post({ action: "login", hp: "081200000079",
    pin: "654323", fcmToken: "fcm-pendaftar-79" });
  assert.strictEqual(benar.status, "error");
  assert.match(benar.message, /menunggu persetujuan/);
  const w = post({ action: "listWarga",
    sessionToken: admin2.sessionToken }).warga
    .find(x => x.nama === "Pendaftar Lama");
  const row = barisPerangkat("fcm-pendaftar-79");
  assert.ok(row && row[1] === w.id && String(row[7]) === "1",
    "token warga menunggu lama terdaftar");
  assert.ok(relayPanggilan("daftarToken")
    .some(c => c.payload.tokens.some(t =>
      t.token === "fcm-pendaftar-79" && t.wargaId === w.id)),
    "token tersinkron relay");
  // Retry pendaftaran clientRef sama dengan PIN salah tidak
  // menempelkan token; dengan PIN benar boleh menyusulkan.
  post({ action: "registerWarga", nama: "Pendaftar Lama",
    hp: "081200000079", pin: "000000", clientRef: "uji094-lama",
    fcmToken: "fcm-asing-2" });
  assert.ok(!barisPerangkat("fcm-asing-2"),
    "retry PIN salah tidak menempelkan token");
  const susul = post({ action: "registerWarga", nama: "Pendaftar Lama",
    hp: "081200000079", pin: "654323", clientRef: "uji094-lama",
    fcmToken: "fcm-pendaftar-79b" });
  assert.strictEqual(susul.duplikat, true);
  assert.ok(barisPerangkat("fcm-pendaftar-79b"),
    "retry PIN benar menyusulkan token");
  assert.strictEqual(String(barisPerangkat("fcm-pendaftar-79")[7]), "0",
    "token lama warga ini dinonaktifkan");
  // Keputusan berikutnya sampai ke token susulan itu.
  const n1 = relayPanggilan("kirim").length;
  assert.strictEqual(post({ action: "approveWarga",
    sessionToken: admin2.sessionToken, wargaId: w.id }).status, "ok");
  const baru = kirimSejak(n1);
  assert.strictEqual(baru.length, 1);
  assert.deepStrictEqual(penerimaDari(baru[0]), [w.id]);
});

/* ===== v0.1.0-beta: foto profil warga ===== */
ok("v0.1.0-beta foto profil: unggah sendiri, idempoten, tampil di daftar+umpan, ganti buang lama", () => {
  const siti = buatWargaUji("Siti Profil", "081200000081", "81");
  const up1 = post({ action: "unggahFotoProfil",
    sessionToken: siti.sessionToken, dataBase64: jpegKecilUji,
    mimeType: "image/jpeg", clientRef: "uji100-foto-1" });
  assert.strictEqual(up1.status, "ok", JSON.stringify(up1));
  assert.ok(up1.fotoProfilUrl, "URL foto profil kembali");
  const berkasProfil = () => Object.values(sandbox.DriveApp.__files)
    .filter(f => f.getName().indexOf("profil-") === 0 &&
      !f.__trashed);
  assert.strictEqual(berkasProfil().length, 1, "satu berkas di Drive");
  assert.ok(sandbox.DriveApp.getFoldersByName("WargaKu").hasNext(),
    "folder WargaKu ada");
  // Retry clientRef sama: tidak ada berkas dobel.
  const upRetry = post({ action: "unggahFotoProfil",
    sessionToken: siti.sessionToken, dataBase64: jpegKecilUji,
    mimeType: "image/jpeg", clientRef: "uji100-foto-1" });
  assert.strictEqual(upRetry.fotoProfilUrl, up1.fotoProfilUrl);
  assert.strictEqual(berkasProfil().length, 1, "retry tidak dobel");
  // Profil + daftar warga + KK memuat URL foto.
  const loginUlang = post({ action: "login", hp: "081200000081",
    pin: "111111" });
  assert.strictEqual(loginUlang.profile.fotoProfilUrl,
    up1.fotoProfilUrl, "profile.fotoProfilUrl");
  const boot = post({ action: "lainnyaBootstrap",
    sessionToken: admin2.sessionToken });
  const wSiti = boot.warga.find(w => w.nama === "Siti Profil");
  assert.strictEqual(wSiti.fotoProfilUrl, up1.fotoProfilUrl);
  const kkSiti = boot.kk.find(k => k.namaKepala === "Siti Profil");
  assert.strictEqual(kkSiti.fotoProfilUrl, up1.fotoProfilUrl);
  assert.strictEqual(kkSiti.hp, "081200000081",
    "hp akun untuk tombol WhatsApp");
  assert.ok(kkSiti.akunDetail && kkSiti.akunDetail[0].id ===
    siti.profile.id);
  // Komentar + polling membawa foto penulis/pembuat.
  const lap = post({ action: "buatLaporanLingkungan",
    sessionToken: siti.sessionToken, lokasi: "Gang Profil",
    keterangan: "Uji foto profil", fotoBase64: jpegKecilUji,
    clientRef: "uji100-lap" });
  assert.strictEqual(lap.status, "ok", JSON.stringify(lap));
  const kom = post({ action: "tambahKomentarLaporan",
    sessionToken: siti.sessionToken, laporanId: lap.id,
    teks: "Komentar berfoto", clientRef: "uji100-kom" });
  assert.strictEqual(kom.status, "ok", JSON.stringify(kom));
  const pol = post({ action: "buatPoling",
    sessionToken: siti.sessionToken, pertanyaan: "Foto profil?",
    pilihan: ["Bagus", "Biasa"], clientRef: "uji100-pol" });
  assert.strictEqual(pol.status, "ok", JSON.stringify(pol));
  const umpan = post({ action: "laporanBootstrap",
    sessionToken: siti.sessionToken });
  const lapOut = umpan.laporan.find(x => x.id === lap.id);
  assert.strictEqual(lapOut.pelaporFotoUrl, up1.fotoProfilUrl,
    "foto pelapor tampil untuk pelapor sendiri");
  const komOut = (lapOut.komentar || []).find(k =>
    k.teks === "Komentar berfoto");
  assert.ok(komOut, "komentar di bootstrap");
  assert.strictEqual(komOut.fotoProfilUrl, up1.fotoProfilUrl,
    "foto penulis komentar");
  const polOut = (umpan.poling || []).find(x => x.id === pol.id);
  assert.strictEqual(polOut.fotoProfilUrl, up1.fotoProfilUrl,
    "foto pembuat polling");
  // Privasi: warga lain tidak melihat nama/foto pelapor.
  const umpanBudi = post({ action: "laporanBootstrap",
    sessionToken: budi2.sessionToken });
  const lapBudi = umpanBudi.laporan.find(x => x.id === lap.id);
  assert.strictEqual(lapBudi.pelaporNama, "");
  assert.strictEqual(lapBudi.pelaporFotoUrl, "",
    "foto pelapor tersembunyi bersama namanya");
  // Ganti foto: berkas lama ke sampah, tetap satu berkas aktif.
  const up2 = post({ action: "unggahFotoProfil",
    sessionToken: siti.sessionToken, dataBase64: jpegKecilUji,
    mimeType: "image/jpeg", clientRef: "uji100-foto-2" });
  assert.strictEqual(up2.status, "ok");
  assert.strictEqual(berkasProfil().length, 1,
    "foto lama dibuang saat diganti");
});

ok("v0.1.0-beta foto profil: hapus sendiri + pengurus, warga lain ditolak", () => {
  const siti = post({ action: "login", hp: "081200000081",
    pin: "111111" });
  // Warga biasa tidak boleh menghapus foto orang lain.
  const tolak = post({ action: "hapusFotoProfil",
    sessionToken: budi2.sessionToken, wargaId: siti.profile.id });
  assert.notStrictEqual(tolak.status, "ok",
    "warga biasa tidak bisa hapus foto orang lain");
  // Pengurus (Ketua RT) boleh menghapus.
  const hapusAdmin = post({ action: "hapusFotoProfil",
    sessionToken: admin2.sessionToken, wargaId: siti.profile.id });
  assert.strictEqual(hapusAdmin.status, "ok",
    JSON.stringify(hapusAdmin));
  const boot = post({ action: "lainnyaBootstrap",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(boot.warga.find(w =>
    w.nama === "Siti Profil").fotoProfilUrl, "");
  // Unggah lagi lalu hapus sendiri; hapus ulang tetap ok.
  assert.strictEqual(post({ action: "unggahFotoProfil",
    sessionToken: siti.sessionToken, dataBase64: jpegKecilUji,
    mimeType: "image/jpeg", clientRef: "uji100-foto-3" }).status,
    "ok");
  assert.strictEqual(post({ action: "hapusFotoProfil",
    sessionToken: siti.sessionToken }).status, "ok");
  assert.strictEqual(post({ action: "hapusFotoProfil",
    sessionToken: siti.sessionToken }).status, "ok",
    "hapus tanpa foto idempoten");
});

ok("v0.1.0-beta foto sampul: unggah sendiri idempoten, tampil profil, hapus", () => {
  const siti = post({ action: "login", hp: "081200000081",
    pin: "111111" });
  const up = post({ action: "unggahFotoSampul",
    sessionToken: siti.sessionToken, dataBase64: jpegKecilUji,
    mimeType: "image/jpeg", clientRef: "uji110-sampul-1" });
  assert.strictEqual(up.status, "ok", JSON.stringify(up));
  assert.ok(up.fotoSampulUrl, "url sampul kembali");
  const lagi = post({ action: "unggahFotoSampul",
    sessionToken: siti.sessionToken, dataBase64: jpegKecilUji,
    mimeType: "image/jpeg", clientRef: "uji110-sampul-1" });
  assert.strictEqual(lagi.duplikat, true, "retry idempoten");
  const boot = post({ action: "lainnyaBootstrap",
    sessionToken: admin2.sessionToken });
  assert.ok(boot.warga.find(w =>
    w.nama === "Siti Profil").fotoSampulUrl, "sampul di daftar warga");
  const tolak = post({ action: "hapusFotoSampul",
    sessionToken: budi2.sessionToken, wargaId: siti.profile.id });
  assert.notStrictEqual(tolak.status, "ok",
    "warga biasa tidak bisa hapus sampul orang lain");
  assert.strictEqual(post({ action: "hapusFotoSampul",
    sessionToken: siti.sessionToken }).status, "ok");
  assert.strictEqual(post({ action: "hapusFotoSampul",
    sessionToken: siti.sessionToken }).status, "ok",
    "hapus sampul idempoten");
});


/* ===== v0.1.0-beta: Beranda umpan + status warga + entri perubahan ===== */
ok("v0.1.0-beta status warga teks/foto/video tampil + push umum", () => {
  const siti = post({ action: "login", hp: "081200000081",
    pin: "111111" });
  const kirimSebelum = relayPanggilan("kirim").length;
  const st = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken,
    teks: "Selamat pagi warga, pos ronda dicat ulang!",
    clientRef: "uji120-status-teks" });
  assert.strictEqual(st.status, "ok", JSON.stringify(st));
  assert.strictEqual(st.statusWarga.nama, "Siti Profil");
  assert.strictEqual(st.statusWarga.mediaJenis, "");
  const retry = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken,
    teks: "Selamat pagi warga, pos ronda dicat ulang!",
    clientRef: "uji120-status-teks" });
  assert.strictEqual(retry.duplikat, true, "retry status idempoten");
  assert.strictEqual(sheetRows("StatusWarga")
    .filter(r => r[0] === st.id).length, 1, "status tidak dobel");
  const kirim = relayKirimTerakhir("beranda");
  assert.ok(kirim, "push status menu beranda");
  assert.ok(kirim.payload.judul.includes("Status warga baru"));
  assert.ok(kirim.payload.penerimaWargaIds
    .includes(budi2.profile.id), "push umum ke warga aktif lain");
  assert.ok(kirim.payload.penerimaWargaIds
    .includes(admin2.profile.id), "push umum ke admin juga");
  assert.ok(!kirim.payload.penerimaWargaIds
    .includes(siti.profile.id), "pengirim tidak menerima sendiri");
  assert.strictEqual(relayPanggilan("kirim").length,
    kirimSebelum + 1, "retry tidak push dobel");
  // Foto + video kecil tampil di umpan Beranda & laporanBootstrap.
  const stFoto = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken, teks: "Hasil kerja bakti",
    mediaJenis: "foto", mediaBase64: jpegKecilUji,
    mediaMimeType: "image/jpeg", clientRef: "uji120-status-foto" });
  assert.strictEqual(stFoto.status, "ok", JSON.stringify(stFoto));
  assert.strictEqual(stFoto.statusWarga.mediaJenis, "foto");
  assert.ok(stFoto.statusWarga.mediaUrl.includes("drive.example"));
  const videoKecil = Buffer.concat([
    Buffer.from([0, 0, 0, 24]), Buffer.from("ftypisom"),
    Buffer.from("video-mp4-uji-kecil")]).toString("base64");
  const stVideo = post({ action: "buatStatusWarga",
    sessionToken: budi2.sessionToken, teks: "Video ronda malam",
    mediaJenis: "video", mediaBase64: videoKecil,
    mediaMimeType: "video/mp4", namaFile: "ronda.mp4",
    clientRef: "uji120-status-video" });
  assert.strictEqual(stVideo.status, "ok", JSON.stringify(stVideo));
  assert.strictEqual(stVideo.statusWarga.mediaJenis, "video");
  assert.strictEqual(stVideo.statusWarga.mimeType, "video/mp4");
  assert.ok(stVideo.statusWarga.mediaUrl.includes("export=download"),
    "URL video langsung untuk pemutar halaman");
  // v0.1.0-beta: URL untuk pemutar asli Android + poster thumbnail
  // + berkas Drive ANYONE_WITH_LINK VIEW (wajib dipertahankan).
  assert.ok(stVideo.statusWarga.mediaUrl.startsWith(
      "https://drive.usercontent.google.com/download?id=") &&
    stVideo.statusWarga.mediaUrl.includes("&confirm=t"),
    "URL video usercontent confirm=t untuk pemutar native");
  assert.ok(stVideo.statusWarga.mediaThumbnailUrl.includes(
      "drive.google.com/thumbnail?id="),
    "poster thumbnail Drive untuk umpan");
  const fileVideo134 = Object.values(sandbox.DriveApp.__files)
    .filter(f => !f.__trashed).pop();
  assert.strictEqual(fileVideo134.__sharing,
    "ANYONE_WITH_LINK/VIEW",
    "unggah video setSharing ANYONE_WITH_LINK VIEW");
  const beranda = post({ action: "berandaBootstrap",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(beranda.status, "ok");
  const idsUmpan = beranda.umpan.statusWarga.map(x => x.id);
  assert.ok(idsUmpan.includes(st.id) && idsUmpan.includes(stFoto.id) &&
    idsUmpan.includes(stVideo.id), "status di umpan Beranda");
  assert.ok(Array.isArray(beranda.umpan.entriLaporan));
  assert.ok(Array.isArray(beranda.umpan.kegiatan),
    "kegiatan ikut aliran umpan");
  const lapBoot = post({ action: "laporanBootstrap",
    sessionToken: admin2.sessionToken });
  assert.ok(lapBoot.statusWarga.some(x => x.id === stVideo.id),
    "status di laporanBootstrap untuk muat lagi");
  // Kosong ditolak.
  assert.strictEqual(post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken, teks: "  ",
    clientRef: "uji120-status-kosong" }).status, "error");
  // v0.1.0-beta: media wajib yang tidak sampai tidak jadi teks saja.
  const hilang = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken, teks: "Yayaya",
    mediaWajib: true, ukuranMedia: 123456,
    clientRef: "uji133-media-hilang" });
  assert.strictEqual(hilang.status, "error");
  assert.match(hilang.message, /tidak sampai ke server/);
  assert.ok(!sheetRows("StatusWarga").some(r => r[3] === "Yayaya"),
    "status teks saja tidak dibuat");
});

ok("v0.1.0-beta video >20MB ditolak jelas di server", () => {
  const siti = post({ action: "login", hp: "081200000081",
    pin: "111111" });
  const besar = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken, teks: "Video besar",
    mediaJenis: "video", mediaBase64: "AAAA",
    mediaMimeType: "video/mp4", ukuranMedia: 21 * 1024 * 1024,
    clientRef: "uji120-video-besar" });
  assert.strictEqual(besar.status, "error");
  assert.match(besar.message, /20 MB/, "pesan batas 20 MB jelas");
  assert.ok(!sheetRows("StatusWarga").some(r =>
    r[3] === "Video besar"), "video besar tidak tersimpan");
});

ok("v0.1.0-beta suka + komentar/balasan status, hapus status", () => {
  const siti = post({ action: "login", hp: "081200000081",
    pin: "111111" });
  const boot = post({ action: "laporanBootstrap",
    sessionToken: admin2.sessionToken });
  const st = boot.statusWarga.find(x =>
    x.teks.includes("pos ronda dicat"));
  assert.ok(st, "status teks ditemukan");
  const suka = post({ action: "toggleSukaUmpan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: st.id });
  assert.strictEqual(suka.status, "ok", JSON.stringify(suka));
  assert.strictEqual(suka.jumlahSuka, 1);
  const kirimSuka = relayKirimTerakhir("beranda");
  assert.deepStrictEqual(kirimSuka.payload.penerimaWargaIds,
    [siti.profile.id], "suka status pribadi ke pemilik");
  const kom = post({ action: "tambahKomentarLaporan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: st.id, teks: "Mantap, makin rapi!",
    clientRef: "uji120-komentar-status" });
  assert.strictEqual(kom.status, "ok", JSON.stringify(kom));
  assert.strictEqual(kom.komentar.targetJenis, "status");
  const balas = post({ action: "tambahKomentarLaporan",
    sessionToken: siti.sessionToken, targetJenis: "status",
    targetId: st.id, indukId: kom.id,
    teks: "Makasih Pak Budi", clientRef: "uji120-balas-status" });
  assert.strictEqual(balas.status, "ok", JSON.stringify(balas));
  const boot2 = post({ action: "berandaBootstrap",
    sessionToken: admin2.sessionToken });
  const stUmpan = boot2.umpan.statusWarga.find(x => x.id === st.id);
  assert.strictEqual(stUmpan.jumlahSuka, 1);
  assert.deepStrictEqual(stUmpan.komentar.map(k => k.teks),
    ["Mantap, makin rapi!", "Makasih Pak Budi"],
    "komentar+balasan status di umpan");
  // Warga lain tidak bisa menghapus status orang lain.
  assert.strictEqual(post({ action: "hapusStatusWarga",
    sessionToken: budi2.sessionToken, id: st.id }).status, "error");
  // Penulis menghapus status foto: media ke sampah, komentar bersih.
  const stFoto = boot.statusWarga.find(x =>
    x.teks === "Hasil kerja bakti");
  const komFoto = post({ action: "tambahKomentarLaporan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: stFoto.id, teks: "Keren",
    clientRef: "uji120-komentar-foto" });
  assert.strictEqual(komFoto.status, "ok");
  const berkasFoto = Object.values(sandbox.DriveApp.__files).filter(f =>
    (f.getName().startsWith("foto-") || f.getName().startsWith("video-")) && !f.__trashed);
  assert.ok(berkasFoto.length >= 1, "media status ada di Drive");
  assert.strictEqual(post({ action: "hapusStatusWarga",
    sessionToken: siti.sessionToken, id: stFoto.id,
    clientRef: "uji120-hapus-foto" }).status, "ok");
  assert.ok(!sheetRows("StatusWarga").some(r => r[0] === stFoto.id),
    "baris status terhapus");
  assert.ok(!sheetRows("KomentarLaporan").some(r =>
    r[9] === stFoto.id), "komentar status ikut bersih");
  assert.ok(Object.values(sandbox.DriveApp.__files).some(f =>
    (f.getName().startsWith("foto-") || f.getName().startsWith("video-")) && f.__trashed),
    "media status ke sampah Drive");
  // Pengurus (admin) bisa menghapus status warga lain.
  const stVideo = boot.statusWarga.find(x =>
    x.teks === "Video ronda malam");
  assert.strictEqual(post({ action: "hapusStatusWarga",
    sessionToken: admin2.sessionToken, id: stVideo.id,
    clientRef: "uji120-hapus-video" }).status, "ok",
    "pengurus hapus status warga lain");
});

ok("v0.1.0-beta perubahan status laporan = entri umpan baru, tidak menimpa", () => {
  const siti = post({ action: "login", hp: "081200000081",
    pin: "111111" });
  const lap = post({ action: "buatLaporanLingkungan",
    sessionToken: siti.sessionToken, lokasi: "Gang Umpan 12",
    keterangan: "Selokan mampet", fotoBase64: jpegKecilUji,
    clientRef: "uji120-laporan-umpan" });
  assert.strictEqual(lap.status, "ok", JSON.stringify(lap));
  const diproses = post({ action: "ubahStatusLaporan",
    sessionToken: admin2.sessionToken, id: lap.id,
    status: "diproses", catatan: "Petugas meluncur",
    clientRef: "uji120-lap-diproses" });
  assert.strictEqual(diproses.status, "ok", JSON.stringify(diproses));
  assert.ok(diproses.riwayatStatus, "riwayat perubahan kembali");
  const kirim = relayKirimTerakhir("beranda");
  assert.ok(kirim.payload.judul.includes("Diproses"));
  assert.ok(kirim.payload.penerimaWargaIds
    .includes(siti.profile.id), "push umum termasuk pelapor");
  assert.ok(kirim.payload.penerimaWargaIds
    .includes(budi2.profile.id), "push umum ke warga lain");
  assert.ok(!kirim.payload.penerimaWargaIds
    .includes(admin2.profile.id), "pelaku tidak menerima sendiri");
  const selesai = post({ action: "ubahStatusLaporan",
    sessionToken: admin2.sessionToken, id: lap.id,
    status: "selesai", catatan: "Sudah dibersihkan",
    fotoSesudahBase64: jpegKecilUji,
    clientRef: "uji120-lap-selesai" });
  assert.strictEqual(selesai.status, "ok", JSON.stringify(selesai));
  // Komentar dari entri perubahan menempel ke laporan sama.
  const kom = post({ action: "tambahKomentarLaporan",
    sessionToken: budi2.sessionToken, targetJenis: "laporan",
    targetId: lap.id, teks: "Terima kasih pengurus",
    clientRef: "uji120-komentar-entri" });
  assert.strictEqual(kom.status, "ok");
  const beranda = post({ action: "berandaBootstrap",
    sessionToken: budi2.sessionToken });
  const entri = beranda.umpan.entriLaporan
    .filter(x => x.id === lap.id);
  assert.strictEqual(entri.length, 3,
    "tiga entri: Selesai, Diproses, awal (tidak menimpa)");
  const urut = entri.slice().sort((a, b) =>
    String(b.entriCreatedAt).localeCompare(String(a.entriCreatedAt)) ||
    String(b.entriKey).localeCompare(String(a.entriKey)));
  assert.deepStrictEqual(urut.map(x => x.entriStatus),
    ["selesai", "diproses", "baru"], "urut waktu terbaru di atas");
  assert.ok(urut[0].fotoSesudahUrl, "entri Selesai berfoto sesudah");
  assert.strictEqual(urut[1].entriCatatan, "Petugas meluncur");
  assert.ok(entri.every(x => (x.komentar || [])
    .some(k => k.teks === "Terima kasih pengurus")),
    "komentar tampil di semua entri laporan sama");
  assert.strictEqual(new Set(entri.map(x => x.entriKey)).size, 3,
    "entriKey unik");
  // Menu Laporan: satu baris keadaan terakhir.
  const lapBoot = post({ action: "laporanBootstrap",
    sessionToken: budi2.sessionToken });
  const baris = lapBoot.laporan.filter(x => x.id === lap.id);
  assert.strictEqual(baris.length, 1, "menu Laporan satu baris");
  assert.strictEqual(baris[0].status, "selesai");
  assert.strictEqual(lapBoot.riwayatStatus
    .filter(r => r.laporanId === lap.id).length, 2,
    "riwayat perubahan tersimpan");
});

ok("v0.1.0-beta media kedaluwarsa: foto laporan 90 hari, status 30 hari", () => {
  const siti = post({ action: "login", hp: "081200000081",
    pin: "111111" });
  const HARI = 86400000;
  const isoLalu = (hari) => new Date(Date.now() - hari * HARI)
    .toISOString();
  function setSel(sheet, id, kolom, nilai) {
    const sh = ss.sheets[sheet];
    const ci = sh.data[0].indexOf(kolom);
    const row = sh.data.find(r => r[0] === id);
    assert.ok(row && ci >= 0, sheet + "." + kolom);
    row[ci] = nilai;
  }
  // Laporan selesai 89 hari: foto tetap. 91 hari: foto terhapus.
  const lap89 = post({ action: "buatLaporanLingkungan",
    sessionToken: siti.sessionToken, lokasi: "Gang Retensi 89",
    keterangan: "Foto masih ada", fotoBase64: jpegKecilUji,
    clientRef: "uji120-retensi-89" });
  assert.strictEqual(post({ action: "ubahStatusLaporan",
    sessionToken: admin2.sessionToken, id: lap89.id,
    status: "selesai", fotoSesudahBase64: jpegKecilUji,
    clientRef: "uji120-retensi-89-selesai" }).status, "ok");
  const lap91 = post({ action: "buatLaporanLingkungan",
    sessionToken: siti.sessionToken, lokasi: "Gang Retensi 91",
    keterangan: "Foto kedaluwarsa", fotoBase64: jpegKecilUji,
    clientRef: "uji120-retensi-91" });
  assert.strictEqual(post({ action: "ubahStatusLaporan",
    sessionToken: admin2.sessionToken, id: lap91.id,
    status: "selesai", fotoSesudahBase64: jpegKecilUji,
    clientRef: "uji120-retensi-91-selesai" }).status, "ok");
  // Status 31 hari + status segar; foto profil tidak ikut.
  const stTua = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken, teks: "Status tua berfoto",
    mediaJenis: "foto", mediaBase64: jpegKecilUji,
    mediaMimeType: "image/jpeg", clientRef: "uji120-status-tua" });
  assert.strictEqual(stTua.status, "ok");
  assert.strictEqual(post({ action: "unggahFotoProfil",
    sessionToken: siti.sessionToken, dataBase64: jpegKecilUji,
    mimeType: "image/jpeg", clientRef: "uji120-foto-profil" })
    .status, "ok");
  const berkasProfilSebelum = Object.values(sandbox.DriveApp.__files).filter(f =>
    f.getName().startsWith("profil-") && !f.__trashed).length;
  assert.ok(berkasProfilSebelum >= 1);
  setSel("LaporanLingkungan", lap89.id, "updatedAt", isoLalu(89));
  setSel("LaporanLingkungan", lap91.id, "updatedAt", isoLalu(91));
  setSel("StatusWarga", stTua.id, "createdAt", isoLalu(31));
  sandbox.__cache = {};
  const hasil = sandbox.bersihkanMediaKedaluwarsa_(true);
  assert.ok(hasil.laporanDibersihkan >= 1, "laporan 91 hari dibersihkan");
  assert.ok(hasil.statusDibersihkan >= 1, "status 31 hari dibersihkan");
  const boot = post({ action: "laporanBootstrap",
    sessionToken: admin2.sessionToken });
  const out89 = boot.laporan.find(x => x.id === lap89.id);
  assert.ok(out89.fotoUrl, "selesai 89 hari foto tetap");
  assert.strictEqual(out89.mediaTerhapusAt, "");
  const out91 = boot.laporan.find(x => x.id === lap91.id);
  assert.strictEqual(out91.fotoUrl, "", "selesai 91 hari foto terhapus");
  assert.strictEqual(out91.fotoSesudahUrl, "");
  assert.ok(out91.mediaTerhapusAt, "penanda mediaTerhapusAt");
  assert.strictEqual(out91.keterangan, "Foto kedaluwarsa",
    "teks laporan tetap");
  const outSt = boot.statusWarga.find(x => x.id === stTua.id);
  assert.strictEqual(outSt.mediaUrl, "", "status 31 hari media terhapus");
  assert.ok(outSt.mediaTerhapusAt);
  assert.strictEqual(outSt.teks, "Status tua berfoto", "teks status tetap");
  assert.strictEqual(Object.values(sandbox.DriveApp.__files).filter(f =>
    f.getName().startsWith("profil-") && !f.__trashed).length,
    berkasProfilSebelum, "foto profil tidak ikut terhapus");
  assert.ok(sheetRows("Audit").some(r =>
    r[4] === "bersihkan_media_kedaluwarsa"), "audit pembersihan");
  // Idempoten: jalan lagi tidak membersihkan yang sama.
  const hasil2 = sandbox.bersihkanMediaKedaluwarsa_(true);
  assert.strictEqual(hasil2.laporanDibersihkan, 0);
  assert.strictEqual(hasil2.statusDibersihkan, 0);
  // Trigger harian idempoten (ScriptApp mock bila ada; tanpa mock
  // server menjawab terpasang:false dengan pesan jelas).
  const trig = post({ action: "pasangTriggerHarianWargaKu",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(trig.status, "ok", JSON.stringify(trig));
  const trig2 = post({ action: "pasangTriggerHarianWargaKu",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(trig2.status, "ok");
  if (trig.terpasang) {
    assert.strictEqual(trig2.sudahAda, true, "trigger tidak dobel");
    const daftarTrig = sandbox.ScriptApp.__triggers.map(t =>
      t.getHandlerFunction() + "@" + t.__hour);
    assert.ok(daftarTrig.includes("bersihkanMediaHarianWargaKu@3"),
      "trigger pembersihan jam 3: " + daftarTrig.join(","));
    assert.ok(daftarTrig.includes("pengingatRondaJam18WargaKu@18"),
      "trigger pengingat ronda jam 18: " + daftarTrig.join(","));
    assert.strictEqual(
      daftarTrig.filter(x => x.startsWith("pengingatRonda")).length,
      1, "trigger jam 18 tidak dobel");
  }
});

ok("v0.1.0-beta aktivitas menaikkan umpan: suara/komentar/suka", () => {
  const siti = post({ action: "login", hp: "081200000081",
    pin: "111111" });
  function setSel121(sheet, id, kolom, nilai) {
    const sh = ss.sheets[sheet];
    const ci = sh.data[0].indexOf(kolom);
    const row = sh.data.find(r => r[0] === id);
    assert.ok(row && ci >= 0, sheet + "." + kolom);
    row[ci] = nilai;
  }
  const lama = new Date(Date.now() - 3 * 86400000).toISOString();
  const tengah = new Date(Date.now() - 2 * 86400000).toISOString();
  // Polling lama terbenam status yang lebih baru.
  const pol = post({ action: "buatPoling",
    sessionToken: siti.sessionToken,
    pertanyaan: "Setuju iuran keamanan naik?",
    pilihan: ["Setuju", "Tidak setuju"],
    clientRef: "uji121-poling" });
  assert.strictEqual(pol.status, "ok", JSON.stringify(pol));
  setSel121("Poling", pol.id, "createdAt", lama);
  setSel121("Poling", pol.id, "updatedAt", lama);
  const stBaru = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken, teks: "Kabar penimbun polling",
    clientRef: "uji121-status-baru" });
  setSel121("StatusWarga", stBaru.id, "createdAt", tengah);
  let boot = post({ action: "berandaBootstrap",
    sessionToken: admin2.sessionToken });
  let polOut = boot.umpan.poling.find(x => x.id === pol.id);
  assert.ok(String(polOut.aktivitasTerakhirAt) <
    String(boot.umpan.statusWarga.find(x => x.id === stBaru.id)
      .aktivitasTerakhirAt), "polling awalnya terbenam");
  // Suara baru menaikkan polling ke atas lagi.
  const suara = post({ action: "pilihPoling",
    sessionToken: budi2.sessionToken, polingId: pol.id,
    pilihanIndex: 0 });
  assert.strictEqual(suara.status, "ok", JSON.stringify(suara));
  assert.strictEqual(suara.poling.aktivitasJenis, "suara");
  assert.ok(String(suara.poling.aktivitasTerakhirAt) >
    tengah, "aktivitas suara terbaru");
  boot = post({ action: "berandaBootstrap",
    sessionToken: admin2.sessionToken });
  polOut = boot.umpan.poling.find(x => x.id === pol.id);
  assert.strictEqual(boot.umpan.poling[0].id, pol.id,
    "polling naik ke atas daftar polling");
  assert.ok(String(polOut.aktivitasTerakhirAt) >
    String(boot.umpan.statusWarga.find(x => x.id === stBaru.id)
      .aktivitasTerakhirAt), "polling di atas status penimbun");
  assert.strictEqual(boot.umpan.poling
    .filter(x => x.id === pol.id).length, 1, "polling tidak dobel");
  // Komentar baru menaikkan status lama.
  const stLama = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken, teks: "Status lama v121",
    clientRef: "uji121-status-lama" });
  setSel121("StatusWarga", stLama.id, "createdAt", lama);
  assert.strictEqual(post({ action: "tambahKomentarLaporan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: stLama.id, teks: "Naik lagi ya",
    clientRef: "uji121-komentar-naik" }).status, "ok");
  boot = post({ action: "berandaBootstrap",
    sessionToken: admin2.sessionToken });
  const stOut = boot.umpan.statusWarga.find(x => x.id === stLama.id);
  assert.strictEqual(stOut.aktivitasJenis, "komentar");
  assert.ok(String(stOut.aktivitasTerakhirAt) > tengah,
    "komentar menaikkan status lama");
  assert.strictEqual(boot.umpan.statusWarga[0].id, stLama.id,
    "status berkomentar terbaru di atas");
  // Suka baru menaikkan; batal suka tidak menaikkan.
  const stSuka = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken, teks: "Status suka v121",
    clientRef: "uji121-status-suka" });
  setSel121("StatusWarga", stSuka.id, "createdAt", lama);
  assert.strictEqual(post({ action: "toggleSukaUmpan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: stSuka.id }).status, "ok");
  boot = post({ action: "berandaBootstrap",
    sessionToken: admin2.sessionToken });
  let sukaOut = boot.umpan.statusWarga.find(x => x.id === stSuka.id);
  assert.strictEqual(sukaOut.aktivitasJenis, "suka",
    "suka baru aktivitas");
  assert.ok(String(sukaOut.aktivitasTerakhirAt) > tengah,
    "suka baru menaikkan status");
  assert.strictEqual(post({ action: "toggleSukaUmpan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: stSuka.id }).status, "ok");
  boot = post({ action: "berandaBootstrap",
    sessionToken: admin2.sessionToken });
  sukaOut = boot.umpan.statusWarga.find(x => x.id === stSuka.id);
  assert.strictEqual(sukaOut.aktivitasTerakhirAt, lama,
    "batal suka tidak menaikkan");
  // Polling ditutup naik sebagai aktivitas terbaru.
  setSel121("Poling", pol.id, "updatedAt", lama);
  const tutup = post({ action: "tutupPoling",
    sessionToken: siti.sessionToken, id: pol.id });
  assert.strictEqual(tutup.status, "ok", JSON.stringify(tutup));
  assert.strictEqual(tutup.poling.aktivitasJenis, "ditutup");
  assert.ok(String(tutup.poling.aktivitasTerakhirAt) > tengah,
    "polling ditutup naik lagi");
});

ok("v0.1.0-beta izin hapus umpan tiap jenis", () => {
  const siti = post({ action: "login", hp: "081200000081",
    pin: "111111" });
  // Status: warga lain ditolak, penulis bisa, pengurus bisa.
  const st1 = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken, teks: "Hapus oleh penulis",
    clientRef: "uji121-hapus-status1" });
  assert.strictEqual(post({ action: "hapusStatusWarga",
    sessionToken: budi2.sessionToken, id: st1.id }).status,
    "error", "status orang lain ditolak");
  assert.strictEqual(post({ action: "hapusStatusWarga",
    sessionToken: siti.sessionToken, id: st1.id }).status, "ok",
    "penulis hapus status sendiri");
  const st2 = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken, teks: "Hapus oleh pengurus",
    clientRef: "uji121-hapus-status2" });
  assert.strictEqual(post({ action: "hapusStatusWarga",
    sessionToken: admin2.sessionToken, id: st2.id }).status, "ok",
    "pengurus hapus status warga");
  // Polling: warga lain ditolak, pembuat bisa, pengurus bisa.
  const pol1 = post({ action: "buatPoling",
    sessionToken: siti.sessionToken, pertanyaan: "Hapus polling?",
    pilihan: ["Ya", "Tidak"], clientRef: "uji121-hapus-pol1" });
  assert.strictEqual(post({ action: "hapusPoling",
    sessionToken: budi2.sessionToken, id: pol1.id }).status,
    "error", "polling orang lain ditolak");
  assert.strictEqual(post({ action: "hapusPoling",
    sessionToken: siti.sessionToken, id: pol1.id }).status, "ok",
    "pembuat hapus polling sendiri");
  const pol2 = post({ action: "buatPoling",
    sessionToken: siti.sessionToken, pertanyaan: "Hapus polling 2?",
    pilihan: ["Ya", "Tidak"], clientRef: "uji121-hapus-pol2" });
  assert.strictEqual(post({ action: "hapusPoling",
    sessionToken: admin2.sessionToken, id: pol2.id }).status, "ok",
    "pengurus hapus polling warga");
  // Laporan: pelapor masih Baru bisa; sesudah Diproses tidak;
  // pengurus bisa kapan pun + komentar/riwayat ikut bersih.
  const lapBaru = post({ action: "buatLaporanLingkungan",
    sessionToken: siti.sessionToken, lokasi: "Gang Hapus Baru",
    keterangan: "Salah lapor", fotoBase64: jpegKecilUji,
    clientRef: "uji121-lap-baru" });
  assert.strictEqual(post({ action: "hapusLaporanLingkungan",
    sessionToken: budi2.sessionToken, id: lapBaru.id }).status,
    "error", "laporan orang lain ditolak");
  assert.strictEqual(post({ action: "hapusLaporanLingkungan",
    sessionToken: siti.sessionToken, id: lapBaru.id }).status, "ok",
    "pelapor hapus laporan sendiri masih Baru");
  const lapProses = post({ action: "buatLaporanLingkungan",
    sessionToken: siti.sessionToken, lokasi: "Gang Hapus Proses",
    keterangan: "Berbahaya", fotoBase64: jpegKecilUji,
    clientRef: "uji121-lap-proses" });
  assert.strictEqual(post({ action: "ubahStatusLaporan",
    sessionToken: admin2.sessionToken, id: lapProses.id,
    status: "diproses", catatan: "Dicek",
    clientRef: "uji121-lap-proses-ubah" }).status, "ok");
  assert.strictEqual(post({ action: "tambahKomentarLaporan",
    sessionToken: budi2.sessionToken, targetJenis: "laporan",
    targetId: lapProses.id, teks: "Komentar ikut bersih",
    clientRef: "uji121-lap-proses-komentar" }).status, "ok");
  assert.strictEqual(post({ action: "hapusLaporanLingkungan",
    sessionToken: siti.sessionToken, id: lapProses.id }).status,
    "error", "pelapor tidak bisa hapus sesudah Diproses");
  assert.strictEqual(post({ action: "hapusLaporanLingkungan",
    sessionToken: admin2.sessionToken, id: lapProses.id }).status,
    "ok", "pengurus hapus laporan kapan pun");
  assert.ok(!sheetRows("LaporanLingkungan")
    .some(r => r[0] === lapProses.id), "laporan hilang");
  assert.ok(!sheetRows("RiwayatStatusLaporan")
    .some(r => r[1] === lapProses.id), "riwayat ikut bersih");
  assert.ok(!sheetRows("KomentarLaporan")
    .some(r => r[9] === lapProses.id || r[1] === lapProses.id),
    "komentar ikut bersih");
  assert.ok(sheetRows("Audit").some(r =>
    r[4] === "hapus_laporan_lingkungan" && r[5] === lapProses.id),
    "audit hapus laporan pengurus");
  // Kegiatan: warga biasa ditolak arsip, pengurus bisa.
  const keg = post({ action: "saveKegiatan",
    sessionToken: admin2.sessionToken, judul: "Kegiatan Hapus Uji",
    tanggal: "2099-02-01", jam: "07:00", lokasi: "Balai",
    keterangan: "Uji arsip", pesertaMode: "semua",
    clientRef: "uji121-kegiatan" });
  assert.strictEqual(keg.status, "ok", JSON.stringify(keg));
  const kegId = keg.id || (keg.kegiatan && keg.kegiatan.id);
  assert.ok(kegId, "id kegiatan");
  assert.strictEqual(post({ action: "arsipKegiatan",
    sessionToken: budi2.sessionToken, id: kegId }).status,
    "error", "warga biasa tidak bisa arsip kegiatan");
  assert.strictEqual(post({ action: "arsipKegiatan",
    sessionToken: admin2.sessionToken, id: kegId }).status, "ok",
    "pengurus arsip kegiatan");
  // Komentar: warga lain ditolak, penulis bisa, pengurus bisa.
  const stKom = post({ action: "buatStatusWarga",
    sessionToken: siti.sessionToken, teks: "Status komentar hapus",
    clientRef: "uji121-status-komentar" });
  const kom1 = post({ action: "tambahKomentarLaporan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: stKom.id, teks: "Komentar Budi",
    clientRef: "uji121-kom1" });
  assert.strictEqual(post({ action: "hapusKomentarLaporan",
    sessionToken: siti.sessionToken, id: kom1.id }).status,
    "error", "komentar orang lain ditolak untuk warga biasa");
  assert.strictEqual(post({ action: "hapusKomentarLaporan",
    sessionToken: budi2.sessionToken, id: kom1.id }).status, "ok",
    "penulis hapus komentar sendiri");
  const kom2 = post({ action: "tambahKomentarLaporan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: stKom.id, teks: "Komentar Budi dua",
    clientRef: "uji121-kom2" });
  assert.strictEqual(post({ action: "hapusKomentarLaporan",
    sessionToken: admin2.sessionToken, id: kom2.id }).status, "ok",
    "pengurus hapus komentar warga");
});

ok("v0.1.0-beta tagihan pertama periode berikutnya + tanggal Indonesia", () => {
  // Aturan inti dengan tanggal tetap: dibuat 31 Des, jatuh tempo 10.
  assert.strictEqual(
    sandbox.periodeMulaiKeyUntuk_("bulanan",
      new Date("2026-12-31T10:00:00+07:00")), "2027-01");
  assert.strictEqual(
    sandbox.periodeMulaiKeyUntuk_("tahunan",
      new Date("2026-12-31T10:00:00+07:00")), "2027");
  assert.strictEqual(
    sandbox.periodeMulaiKeyUntuk_("sekali",
      new Date("2026-12-31T10:00:00+07:00")), "");
  assert.strictEqual(sandbox.labelTagihanPertama_({
    periode: "bulanan", jatuhTempoHari: 10,
    periodeMulaiKey: "2027-01" }),
    "Tagihan pertama: Januari 2027, jatuh tempo 10 Januari 2027");
  // Label lama mentah Inggris/GMT tidak diteruskan apa adanya.
  assert.strictEqual(sandbox.labelPeriodeTersimpan_(
    { periode: "bulanan" },
    "Tue Dec 01 2026 00:00:00 GMT+0700 (Waktu Indonesia Barat)",
    "2026-12"), "Desember 2026");
  assert.strictEqual(sandbox.tanggalIndo_(
    "Tue Dec 01 2026 00:00:00 GMT+0700 (Waktu Indonesia Barat)",
    true), "Selasa, 1 Desember 2026");
  assert.strictEqual(sandbox.tanggalIndo_("2027-01-10"),
    "10 Januari 2027");

  // Program baru hari ini: pembuatan otomatis periode berjalan
  // tidak membuat tagihan; label pertama periode berikutnya.
  const buat = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Uji Periode Pertama",
    nominal: 30000, periode: "bulanan", jatuhTempoHari: 10,
    pesertaMode: "peserta", petugasIds: [],
    metodeIds: [metodeMap.tunai.id],
    clientRef: "uji126-program" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  const kiniWib = new Date(Date.now() + 7 * 3600 * 1000);
  const blnBerikut = kiniWib.getUTCMonth() === 11 ? 1
    : kiniWib.getUTCMonth() + 2;
  const thnBerikut = kiniWib.getUTCFullYear() +
    (kiniWib.getUTCMonth() === 11 ? 1 : 0);
  const keyBerikut = thnBerikut + "-" +
    String(blnBerikut).padStart(2, "0");
  assert.strictEqual(buat.periodeMulaiKey, keyBerikut);
  assert.match(buat.tagihanPertamaLabel, /Tagihan pertama: /);
  assert.match(buat.tagihanPertamaLabel, /jatuh tempo 10 /);
  assert.strictEqual(post({ action: "savePesertaIuran",
    sessionToken: budi2.sessionToken, programId: buat.id,
    peserta: [{ kkId: budi2.profile.kkId, peserta: true }] }).status,
    "ok");
  const otomatis = post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: buat.id });
  assert.strictEqual(otomatis.status, "ok", JSON.stringify(otomatis));
  assert.strictEqual(otomatis.dibuat, 0,
    "periode berjalan tidak ditagih untuk program baru");
  assert.match(otomatis.message, /Tagihan pertama:/);
  const boot126 = post({ action: "kasBootstrap",
    sessionToken: budi2.sessionToken });
  assert.ok(!boot126.tagihanSaya.some(t =>
    t.programId === buat.id), "kasBootstrap tidak membuat tagihan bulan ini");
  // Periode berikutnya: tagihan terbit, label + jatuh tempo Indonesia.
  const berikut = post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: buat.id,
    periodeKey: keyBerikut });
  assert.strictEqual(berikut.dibuat, 1, JSON.stringify(berikut));
  const t126 = post({ action: "listTagihan",
    sessionToken: budi2.sessionToken, programId: buat.id })
    .tagihan.find(t => t.periodeKey === keyBerikut);
  assert.ok(t126);
  assert.ok(!/GMT|Tue|Dec|202\d-\d\d/.test(t126.labelPeriode),
    "label periode Indonesia: " + t126.labelPeriode);
  assert.strictEqual(t126.jatuhTempo, keyBerikut + "-10");
  // Peserta baru di tengah periode mulai periode berikutnya.
  assert.strictEqual(post({ action: "savePesertaIuran",
    sessionToken: budi2.sessionToken, programId: buat.id,
    peserta: [{ kkId: citra.profile.kkId, peserta: true }] }).status,
    "ok");
  const headerPeserta = ss.sheets.PesertaIuran.data[0];
  const idxMulai = headerPeserta.indexOf("periodeMulaiKey");
  assert.ok(idxMulai >= 0, "kolom periodeMulaiKey peserta ada");
  const barisCitra = ss.sheets.PesertaIuran.data.slice(1).find(r =>
    r[1] === buat.id && r[2] === citra.profile.kkId);
  assert.strictEqual(barisCitra[idxMulai], keyBerikut,
    "peserta baru mulai periode berikutnya");
});


/* ===== Regresi audit menyeluruh: perbaikan server (fungsional) =====
 * Kelompok di bawah menguji perilaku hasil audit+perbaikan yang belum
 * tercakup suite lama. Aktor/program baru dibuat khusus agar tidak
 * bergantung sisa keadaan kelompok sebelumnya, selain aktor tetap
 * (admin2, budi2 bendahara, citra sekretaris, dedi, sariTab/KK Nunung,
 * rina kelola_ronda, joko, umar ketua) dan relay yang sudah terpasang. */
const regBootAwal = post({ action: "kegiatanBootstrap",
  sessionToken: admin2.sessionToken });
const regTglHariIni = regBootAwal.ronda.tanggalHariIni;
const regHariIni = regBootAwal.ronda.hariIni;
function regTgl(n) {
  const d = new Date(regTglHariIni + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function regSaldoKas(programId) {
  const lap = post({ action: "kasLaporan",
    sessionToken: budi2.sessionToken }).laporan;
  const p = lap.program.find(x => x.programId === programId);
  assert.ok(p, "program kas ada di laporan");
  return p.saldo;
}
let regProgKas, regTagihanDedi, regAuth;

ok("regresi audit tabungan: metodeIds [] ditolak, peserta dicabut/arsip tetap bisa tarik pengembalian", () => {
  // metodeIds eksplisit kosong ditolak saat buat maupun edit.
  const kosong = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Regresi Tanpa Metode",
    model: "bebas", pesertaMode: "pilihan", pesertaKkIds: [kkNunung],
    metodeIds: [], clientRef: "reg-tab-tanpa-metode" });
  assert.strictEqual(kosong.status, "error");
  assert.match(kosong.message, /minimal satu cara bayar/);
  const buat = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Regresi Tabungan Cabut",
    model: "bebas", pesertaMode: "pilihan", pesertaKkIds: [kkNunung],
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id],
    clientRef: "reg-tab-cabut" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  const progId = buat.id;
  const editKosong = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, id: progId,
    nama: "Regresi Tabungan Cabut", model: "bebas",
    pesertaMode: "pilihan", pesertaKkIds: [kkNunung], metodeIds: [] });
  assert.strictEqual(editKosong.status, "error",
    "edit metodeIds [] eksplisit ditolak");
  let bootBudi = post({ action: "tabunganBootstrap",
    sessionToken: budi2.sessionToken });
  assert.deepStrictEqual(
    bootBudi.program.find(p => p.id === progId).metodeIds.sort(),
    [metodeMap.tunai.id, metodeMap.transfer.id].sort(),
    "metode lama tidak terhapus edit yang ditolak");
  assert.strictEqual(post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progId,
    kkId: kkNunung, jumlah: 100000, metodeId: metodeMap.tunai.id,
    clientRef: "reg-tab-cabut-setor" }).saldo, 100000);
  // Cabut peserta: saldo tetap terlihat, setor ditolak, tarik boleh.
  assert.strictEqual(post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, id: progId,
    nama: "Regresi Tabungan Cabut", model: "bebas",
    pesertaMode: "pilihan", pesertaKkIds: [],
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id] }).status,
    "ok");
  let bootSari = post({ action: "tabunganBootstrap",
    sessionToken: sariTab.sessionToken });
  let progSari = bootSari.program.find(p => p.id === progId);
  assert.ok(progSari, "peserta dicabut: program bersaldo tetap tampil");
  assert.strictEqual(progSari.sayaPeserta, false);
  assert.strictEqual(progSari.saldoSaya, 100000);
  assert.strictEqual(post({ action: "ajukanSetorTabungan",
    sessionToken: sariTab.sessionToken, programId: progId,
    jumlah: 10000, metodeId: metodeMap.transfer.id,
    buktiRef: "REG-CABUT" }).status, "error",
    "bukan peserta tidak bisa setor mandiri");
  assert.strictEqual(post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progId,
    kkId: kkNunung, jumlah: 10000, metodeId: metodeMap.tunai.id })
    .status, "error", "pengurus tidak bisa setor untuk bukan peserta");
  const nPush = relayPanggilan("kirim").length;
  const ajukan = post({ action: "ajukanTarikTabungan",
    sessionToken: sariTab.sessionToken, programId: progId,
    jumlah: 40000, clientRef: "reg-tab-cabut-tarik" });
  assert.strictEqual(ajukan.status, "ok", JSON.stringify(ajukan));
  const pushTarik = kirimSejak(nPush)
    .filter(k => /tarik tabungan/i.test(k.payload.judul));
  assert.strictEqual(pushTarik.length, 1,
    "push pengajuan tarik terkirim sekali ke relay");
  assert.ok(penerimaDari(pushTarik[0]).includes(budi2.profile.id),
    "push tarik sampai ke bendahara");
  const putus = post({ action: "putuskanTarikTabungan",
    sessionToken: budi2.sessionToken, transaksiId: ajukan.id,
    setujui: true });
  assert.strictEqual(putus.status, "ok", JSON.stringify(putus));
  assert.strictEqual(putus.saldo, 60000);
  // Arsip: saldo tetap terlihat, setor ditolak, tarik pengembalian boleh.
  assert.strictEqual(post({ action: "arsipProgramTabungan",
    sessionToken: budi2.sessionToken, id: progId }).status, "ok");
  bootSari = post({ action: "tabunganBootstrap",
    sessionToken: sariTab.sessionToken });
  progSari = bootSari.program.find(p => p.id === progId);
  assert.ok(progSari && progSari.aktif === false &&
    progSari.saldoSaya === 60000,
    "program arsip bersaldo tetap tampil ke warga");
  assert.strictEqual(post({ action: "ajukanSetorTabungan",
    sessionToken: sariTab.sessionToken, programId: progId,
    jumlah: 10000, metodeId: metodeMap.transfer.id,
    buktiRef: "REG-ARSIP" }).status, "error",
    "setor mandiri ke program arsip ditolak");
  assert.strictEqual(post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progId,
    kkId: kkNunung, jumlah: 10000, metodeId: metodeMap.tunai.id })
    .status, "error", "setor pengurus ke program arsip ditolak");
  const ajukanArsip = post({ action: "ajukanTarikTabungan",
    sessionToken: sariTab.sessionToken, programId: progId,
    jumlah: 60000, clientRef: "reg-tab-arsip-tarik" });
  assert.strictEqual(ajukanArsip.status, "ok",
    JSON.stringify(ajukanArsip));
  assert.strictEqual(post({ action: "putuskanTarikTabungan",
    sessionToken: budi2.sessionToken, transaksiId: ajukanArsip.id,
    setujui: true }).saldo, 0, "titipan arsip bisa dikembalikan penuh");
});

ok("regresi audit tabungan: koreksi tidak menembus pending tarik + batas kumulatif asal + push tarik tercatat", () => {
  const buat = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Regresi Tabungan Koreksi",
    model: "bebas", pesertaMode: "pilihan", pesertaKkIds: [kkNunung],
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id],
    clientRef: "reg-tab-koreksi" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  const progId = buat.id;
  const setorA = post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progId,
    kkId: kkNunung, jumlah: 100000, metodeId: metodeMap.tunai.id,
    clientRef: "reg-tab-koreksi-a" });
  const setorB = post({ action: "catatSetorTabungan",
    sessionToken: budi2.sessionToken, programId: progId,
    kkId: kkNunung, jumlah: 50000, metodeId: metodeMap.tunai.id,
    clientRef: "reg-tab-koreksi-b" });
  assert.strictEqual(setorB.saldo, 150000);
  const pending = post({ action: "ajukanTarikTabungan",
    sessionToken: sariTab.sessionToken, programId: progId,
    jumlah: 120000, clientRef: "reg-tab-koreksi-pending" });
  assert.strictEqual(pending.status, "ok", JSON.stringify(pending));
  // Saldo 150rb, tersedia 30rb: koreksi -40rb tidak membuat saldo
  // minus, tetapi menembus reservasi pending -> ditolak.
  const tembus = post({ action: "koreksiTabungan",
    sessionToken: budi2.sessionToken, transaksiId: setorB.id,
    jumlah: -40000, alasan: "Salah catat" });
  assert.strictEqual(tembus.status, "error");
  assert.match(tembus.message, /bisa ditarik|pengajuan tarik menunggu/);
  const koreksi1 = post({ action: "koreksiTabungan",
    sessionToken: budi2.sessionToken, transaksiId: setorB.id,
    jumlah: -30000, alasan: "Salah catat sebagian",
    clientRef: "reg-tab-koreksi-1" });
  assert.strictEqual(koreksi1.status, "ok", JSON.stringify(koreksi1));
  assert.strictEqual(koreksi1.saldo, 120000);
  assert.strictEqual(post({ action: "putuskanTarikTabungan",
    sessionToken: budi2.sessionToken, transaksiId: pending.id,
    setujui: false, alasan: "Tunda dulu" }).status, "ok");
  // Kumulatif pembalikan setorB (50rb) sudah 30rb: -20001 melebihi asal.
  const lebih = post({ action: "koreksiTabungan",
    sessionToken: budi2.sessionToken, transaksiId: setorB.id,
    jumlah: -20001, alasan: "Kelebihan" });
  assert.strictEqual(lebih.status, "error");
  assert.match(lebih.message, /melebihi nominal transaksi asal/);
  assert.strictEqual(post({ action: "koreksiTabungan",
    sessionToken: budi2.sessionToken, transaksiId: setorB.id,
    jumlah: -20000, alasan: "Sisa pembalikan",
    clientRef: "reg-tab-koreksi-2" }).saldo, 100000);
  // Tarik langsung tercatat: push ke pemilik KK tercatat di relay.
  const nPush = relayPanggilan("kirim").length;
  const tarik = post({ action: "catatTarikTabungan",
    sessionToken: budi2.sessionToken, programId: progId,
    kkId: kkNunung, jumlah: 30000, metodeId: metodeMap.tunai.id,
    clientRef: "reg-tab-koreksi-tarik" });
  assert.strictEqual(tarik.status, "ok", JSON.stringify(tarik));
  assert.strictEqual(tarik.saldo, 70000);
  const pushTarik = kirimSejak(nPush)
    .filter(k => /Penarikan tabungan tercatat/.test(k.payload.judul));
  assert.strictEqual(pushTarik.length, 1,
    "push penarikan tercatat terkirim sekali");
  assert.ok(penerimaDari(pushTarik[0]).includes(sariTab.profile.id),
    "push penarikan sampai ke pemilik KK");
  // Batas kumulatif juga untuk pembalikan transaksi tarik (positif).
  const lebihTarik = post({ action: "koreksiTabungan",
    sessionToken: budi2.sessionToken, transaksiId: tarik.id,
    jumlah: 30001, alasan: "Kelebihan" });
  assert.strictEqual(lebihTarik.status, "error");
  assert.match(lebihTarik.message, /melebihi nominal transaksi asal/);
  assert.strictEqual(post({ action: "koreksiTabungan",
    sessionToken: budi2.sessionToken, transaksiId: tarik.id,
    jumlah: 10000, alasan: "Tarik kelebihan catat",
    clientRef: "reg-tab-koreksi-3" }).saldo, 80000);
  assert.strictEqual(post({ action: "koreksiTabungan",
    sessionToken: budi2.sessionToken, transaksiId: tarik.id,
    jumlah: 20001, alasan: "Kelebihan kumulatif" }).status, "error",
    "kumulatif 10000+20001 melebihi asal 30000");
  assert.ok(setorA.id, "setor asal pertama utuh");
});

ok("regresi audit tabungan: semua menunggu tetap muncul walau riwayat >500", () => {
  const buat = post({ action: "saveProgramTabungan",
    sessionToken: budi2.sessionToken, nama: "Regresi Tabungan Riwayat",
    model: "bebas", pesertaMode: "pilihan", pesertaKkIds: [kkNunung],
    metodeIds: [metodeMap.tunai.id], clientRef: "reg-tab-riwayat" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  const progId = buat.id;
  // Suntik langsung ke sheet: 505 tercatat (terbaru) + 5 menunggu lama.
  const sh = ss.sheets.TransaksiTabungan;
  const header = sh.data[0];
  const baris = (id, jenis, jumlah, status, createdAt) => {
    const r = header.map(() => "");
    const isi = { id, programId: progId, kkId: kkNunung, jenis,
      jumlah, status, metodeId: metodeMap.tunai.id,
      metodeNama: "Tunai", metodeJenis: "tunai",
      dicatatOlehId: budi2.profile.id, dicatatOlehNama: "Budi",
      darurat: "0", createdAt, updatedAt: createdAt,
      clientRef: "", sumber: "manual" };
    Object.keys(isi).forEach(k => { r[header.indexOf(k)] = isi[k]; });
    return r;
  };
  const dasar = Date.now();
  const idTercatat = [], idMenunggu = [];
  for (let i = 0; i < 505; i++) {
    const id = "reg-injeksi-tercatat-" + i;
    idTercatat.push(id);
    sh.data.push(baris(id, "setor", 1000, "tercatat",
      new Date(dasar + i * 1000).toISOString()));
  }
  for (let i = 0; i < 3; i++) {
    const id = "reg-injeksi-tarik-" + i;
    idMenunggu.push(id);
    sh.data.push(baris(id, "tarik", -1000, "menunggu_persetujuan",
      "2020-01-0" + (i + 1) + "T00:00:00.000Z"));
  }
  for (let i = 0; i < 2; i++) {
    const id = "reg-injeksi-setor-" + i;
    idMenunggu.push(id);
    sh.data.push(baris(id, "setor", 1000, "menunggu_verifikasi",
      "2020-02-0" + (i + 1) + "T00:00:00.000Z"));
  }
  try {
    const boot = post({ action: "tabunganBootstrap",
      sessionToken: budi2.sessionToken });
    assert.strictEqual(boot.status, "ok", JSON.stringify(boot).slice(0, 200));
    const ids = boot.transaksi.map(t => t.id);
    for (const id of idMenunggu)
      assert.ok(ids.includes(id),
        "pengajuan menunggu lama tetap muncul: " + id);
    const nonMenunggu = boot.transaksi.filter(t =>
      t.status !== "menunggu_verifikasi" &&
      t.status !== "menunggu_persetujuan");
    assert.ok(nonMenunggu.length <= 500,
      "riwayat non-menunggu dibatasi 500, dapat " + nonMenunggu.length);
    assert.ok(ids.includes(idTercatat[504]),
      "tercatat terbaru ikut termuat");
    assert.ok(!ids.includes(idTercatat[0]),
      "tercatat tertua dari suntikan terpotong batas 500");
  } finally {
    sh.data = sh.data.filter(r =>
      !String(r[0] || "").startsWith("reg-injeksi-"));
  }
});

ok("regresi audit kas: pembayaran menunggu mereservasi sisa, pengeluaran > saldo + periode invalid ditolak", () => {
  const buat = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Regresi Kas Reservasi",
    nominal: 50000, periode: "bulanan", jatuhTempoHari: 10,
    pesertaMode: "peserta", petugasIds: [citra.profile.id],
    metodeIds: [metodeMap.tunai.id, metodeMap.transfer.id],
    clientRef: "reg-kas-reservasi" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  regProgKas = buat.id;
  assert.strictEqual(post({ action: "savePesertaIuran",
    sessionToken: budi2.sessionToken, programId: regProgKas, peserta: [
      { kkId: kkNunung, peserta: true },
      { kkId: dedi.profile.kkId, peserta: true } ] }).status, "ok");
  for (const key of ["2026-13", "2026-1", "bukan-periode"]) {
    const r = post({ action: "generateTagihan",
      sessionToken: budi2.sessionToken, programId: regProgKas,
      periodeKey: key });
    assert.strictEqual(r.status, "error",
      "periode invalid ditolak: " + key);
    assert.match(r.message, /tidak sesuai periode/);
  }
  const gen = post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: regProgKas,
    periodeKey: "2020-01" });
  assert.strictEqual(gen.status, "ok", JSON.stringify(gen));
  assert.strictEqual(gen.dibuat, 2);
  const tagihan = post({ action: "listTagihan",
    sessionToken: budi2.sessionToken, programId: regProgKas }).tagihan;
  const tNunung = tagihan.find(t => t.kkId === kkNunung);
  regTagihanDedi = tagihan.find(t => t.kkId === dedi.profile.kkId);
  assert.ok(tNunung && regTagihanDedi);
  const bayar1 = post({ action: "bayarTagihan",
    sessionToken: sariTab.sessionToken, tagihanId: tNunung.id,
    jumlah: 30000, metodeId: metodeMap.transfer.id, mandiri: true,
    buktiRef: "REG-RES-1", clientRef: "reg-kas-res-1" });
  assert.strictEqual(bayar1.status, "ok", JSON.stringify(bayar1));
  assert.strictEqual(bayar1.pembayaran[0].status, "menunggu_verifikasi");
  // Sisa tereservasi 30rb: bayar 30rb lagi melebihi sisa efektif 20rb.
  const dobel = post({ action: "bayarTagihan",
    sessionToken: sariTab.sessionToken, tagihanId: tNunung.id,
    jumlah: 30000, metodeId: metodeMap.transfer.id, mandiri: true,
    buktiRef: "REG-RES-2", clientRef: "reg-kas-res-2" });
  assert.strictEqual(dobel.status, "error");
  assert.match(dobel.message, /melebihi sisa tagihan/);
  assert.match(dobel.message, /menunggu diperiksa/);
  const bayar2 = post({ action: "bayarTagihan",
    sessionToken: sariTab.sessionToken, tagihanId: tNunung.id,
    jumlah: 20000, metodeId: metodeMap.transfer.id, mandiri: true,
    buktiRef: "REG-RES-3", clientRef: "reg-kas-res-3" });
  assert.strictEqual(bayar2.status, "ok", JSON.stringify(bayar2));
  for (const b of [bayar1, bayar2])
    assert.strictEqual(post({ action: "verifikasiPembayaran",
      sessionToken: budi2.sessionToken,
      pembayaranId: b.pembayaran[0].id, setujui: true }).status, "ok");
  const tAkhir = post({ action: "listTagihan",
    sessionToken: budi2.sessionToken, programId: regProgKas }).tagihan
    .find(t => t.id === tNunung.id);
  assert.strictEqual(tAkhir.status, "lunas");
  assert.strictEqual(tAkhir.terbayar, 50000);
  assert.strictEqual(regSaldoKas(regProgKas), 50000);
  const lebih = post({ action: "kasPengeluaran",
    sessionToken: budi2.sessionToken, programId: regProgKas,
    jumlah: 50001, keterangan: "Melebihi saldo" });
  assert.strictEqual(lebih.status, "error");
  assert.match(lebih.message, /tidak cukup/);
  assert.strictEqual(regSaldoKas(regProgKas), 50000,
    "pengeluaran ditolak tidak mengubah saldo");
  assert.strictEqual(post({ action: "kasPengeluaran",
    sessionToken: budi2.sessionToken, programId: regProgKas,
    jumlah: 50000, keterangan: "Habiskan saldo regresi",
    clientRef: "reg-kas-habis" }).saldo, 0);
  assert.strictEqual(post({ action: "kasPengeluaran",
    sessionToken: budi2.sessionToken, programId: regProgKas,
    jumlah: 1, keterangan: "Saldo kosong" }).status, "error");
});

ok("regresi audit kas: hapus program bermutasi ditolak, koreksiKasMutasi manual idempoten tidak dua kali", () => {
  // Program ber-pembayaran+mutasi tidak bisa dihapus permanen.
  const hapus = post({ action: "hapusProgramIuran",
    sessionToken: budi2.sessionToken, programId: regProgKas });
  assert.strictEqual(hapus.status, "error");
  assert.strictEqual(hapus.code, "PROGRAM_ADA_PEMBAYARAN");
  assert.strictEqual(hapus.arsipTersedia, true);
  // Program sumber saldo untuk mutasi manual + transfer.
  const buat = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Regresi Kas Mutasi",
    nominal: 40000, periode: "bulanan", pesertaMode: "peserta",
    metodeIds: [metodeMap.tunai.id], clientRef: "reg-kas-mutasi" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  const progId = buat.id;
  assert.strictEqual(post({ action: "savePesertaIuran",
    sessionToken: budi2.sessionToken, programId: progId,
    peserta: [{ kkId: kkNunung, peserta: true }] }).status, "ok");
  assert.strictEqual(post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: progId,
    periodeKey: "2020-02" }).dibuat, 1);
  const t = post({ action: "listTagihan",
    sessionToken: budi2.sessionToken, programId: progId }).tagihan[0];
  assert.strictEqual(post({ action: "bayarTagihan",
    sessionToken: budi2.sessionToken, tagihanId: t.id, jumlah: 40000,
    metodeId: metodeMap.tunai.id, clientRef: "reg-kas-mutasi-bayar" })
    .status, "ok");
  assert.strictEqual(regSaldoKas(progId), 40000);
  const keluar = post({ action: "kasPengeluaran",
    sessionToken: budi2.sessionToken, programId: progId,
    jumlah: 15000, keterangan: "Pengeluaran salah catat regresi",
    clientRef: "reg-kas-mutasi-keluar" });
  assert.strictEqual(keluar.status, "ok", JSON.stringify(keluar));
  assert.strictEqual(regSaldoKas(progId), 25000);
  const koreksi = post({ action: "koreksiKasMutasi",
    sessionToken: budi2.sessionToken, mutasiId: keluar.id,
    alasan: "Ternyata bukan pengeluaran program ini",
    clientRef: "reg-kas-mutasi-koreksi" });
  assert.strictEqual(koreksi.status, "ok", JSON.stringify(koreksi));
  assert.strictEqual(koreksi.saldo, 40000);
  const retry = post({ action: "koreksiKasMutasi",
    sessionToken: budi2.sessionToken, mutasiId: keluar.id,
    alasan: "Ternyata bukan pengeluaran program ini",
    clientRef: "reg-kas-mutasi-koreksi" });
  assert.strictEqual(retry.duplikat, true,
    "retry clientRef sama idempoten");
  assert.strictEqual(regSaldoKas(progId), 40000,
    "retry koreksi tidak mengembalikan saldo dua kali");
  const duaKali = post({ action: "koreksiKasMutasi",
    sessionToken: budi2.sessionToken, mutasiId: keluar.id,
    alasan: "Koreksi kedua", clientRef: "reg-kas-mutasi-koreksi-2" });
  assert.strictEqual(duaKali.status, "error");
  assert.match(duaKali.message, /sudah pernah dikoreksi/);
  const idxRefType = colIdx("KasMutasi", "refType");
  const idxRefId = colIdx("KasMutasi", "refId");
  assert.strictEqual(sheetRows("KasMutasi").filter(r =>
    r[idxRefType] === "koreksi_mutasi" && r[idxRefId] === keluar.id)
    .length, 1, "hanya satu mutasi koreksi untuk mutasi asal");
  // Program hanya bermutasi (transfer masuk, tanpa pembayaran):
  // hapus permanen tetap ditolak.
  const tujuan = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Regresi Kas Mutasi Saja",
    nominal: 0, periode: "fleksibel", pesertaMode: "peserta",
    metodeIds: [metodeMap.tunai.id], clientRef: "reg-kas-mutasi-saja" });
  assert.strictEqual(tujuan.status, "ok", JSON.stringify(tujuan));
  assert.strictEqual(post({ action: "kasTransferAntarProgram",
    sessionToken: budi2.sessionToken, dariProgramId: progId,
    keProgramId: tujuan.id, jumlah: 5000,
    keterangan: "Isi mutasi regresi",
    clientRef: "reg-kas-mutasi-transfer" }).status, "ok");
  const hapusMutasi = post({ action: "hapusProgramIuran",
    sessionToken: budi2.sessionToken, programId: tujuan.id });
  assert.strictEqual(hapusMutasi.status, "error");
  assert.strictEqual(hapusMutasi.code, "PROGRAM_ADA_PEMBAYARAN");
  assert.match(hapusMutasi.message, /mutasi kas\/serah terima/);
  assert.strictEqual(regSaldoKas(tujuan.id), 5000,
    "program bermutasi utuh sesudah hapus ditolak");
});

ok("regresi audit kas: janji bayar lampau/KK-tagihan tak cocok ditolak, bendahara serah terima ke diri ditolak", () => {
  const lampau = post({ action: "catatJanjiBayar",
    sessionToken: budi2.sessionToken, programId: regProgKas,
    kkId: dedi.profile.kkId, tagihanId: regTagihanDedi.id,
    jenis: "janji", tanggalJanji: regTgl(-1),
    keterangan: "Janji lampau" });
  assert.strictEqual(lampau.status, "error");
  assert.match(lampau.message, /hari ini atau sesudahnya/);
  const kkSalah = post({ action: "catatJanjiBayar",
    sessionToken: budi2.sessionToken, programId: regProgKas,
    kkId: kkNunung, tagihanId: regTagihanDedi.id, jenis: "janji",
    tanggalJanji: regTgl(1), keterangan: "KK tidak cocok" });
  assert.strictEqual(kkSalah.status, "error");
  assert.match(kkSalah.message, /tidak cocok/);
  const progSalah = post({ action: "catatJanjiBayar",
    sessionToken: budi2.sessionToken, programId: progJimpitan,
    kkId: dedi.profile.kkId, tagihanId: regTagihanDedi.id,
    jenis: "janji", tanggalJanji: regTgl(1),
    keterangan: "Program tidak cocok" });
  assert.strictEqual(progSalah.status, "error",
    "tagihan program lain ditolak (hak program/tagihan tidak cocok)");
  const janji = post({ action: "catatJanjiBayar",
    sessionToken: budi2.sessionToken, programId: regProgKas,
    kkId: dedi.profile.kkId, tagihanId: regTagihanDedi.id,
    jenis: "janji", tanggalJanji: regTgl(1),
    keterangan: "Janji regresi", clientRef: "reg-kas-janji" });
  assert.strictEqual(janji.status, "ok", JSON.stringify(janji));
  // Bendahara mencatat tunai: langsung masuk kas, tidak serah terima
  // ke diri sendiri.
  assert.strictEqual(post({ action: "bayarTagihan",
    sessionToken: budi2.sessionToken, tagihanId: regTagihanDedi.id,
    jumlah: 10000, metodeId: metodeMap.tunai.id,
    clientRef: "reg-kas-bendahara-tunai" }).status, "ok");
  const serahBendahara = post({ action: "buatSerahTerima",
    sessionToken: budi2.sessionToken, programId: regProgKas });
  assert.strictEqual(serahBendahara.status, "error");
  assert.match(serahBendahara.message,
    /bendahara sudah langsung masuk kas|hanya untuk petugas/);
  // Petugas yang kemudian jadi bendahara tidak mengonfirmasi
  // serah terimanya sendiri bila ada bendahara lain.
  const petugas = buatWargaUji("Regresi Petugas Serah",
    "081200000210", "210");
  const progPetugas = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Regresi Kas Serah Diri",
    nominal: 30000, periode: "bulanan", pesertaMode: "peserta",
    petugasIds: [petugas.profile.id],
    metodeIds: [metodeMap.tunai.id], clientRef: "reg-kas-serah-diri" });
  assert.strictEqual(progPetugas.status, "ok",
    JSON.stringify(progPetugas));
  assert.strictEqual(post({ action: "savePesertaIuran",
    sessionToken: budi2.sessionToken, programId: progPetugas.id,
    peserta: [{ kkId: kkNunung, peserta: true }] }).status, "ok");
  assert.strictEqual(post({ action: "generateTagihan",
    sessionToken: budi2.sessionToken, programId: progPetugas.id,
    periodeKey: "2020-03" }).dibuat, 1);
  const tSerah = post({ action: "listTagihan",
    sessionToken: budi2.sessionToken,
    programId: progPetugas.id }).tagihan[0];
  assert.strictEqual(post({ action: "bayarTagihan",
    sessionToken: petugas.sessionToken, tagihanId: tSerah.id,
    jumlah: 30000, metodeId: metodeMap.tunai.id,
    clientRef: "reg-kas-serah-bayar" }).status, "ok");
  const serah = post({ action: "buatSerahTerima",
    sessionToken: petugas.sessionToken, programId: progPetugas.id,
    clientRef: "reg-kas-serah-buat" });
  assert.strictEqual(serah.status, "ok", JSON.stringify(serah));
  beriJabatan(petugas.profile.id, "Bendahara");
  const konfirmasiSendiri = post({ action: "konfirmasiSerahTerima",
    sessionToken: petugas.sessionToken, serahTerimaId: serah.id,
    setujui: true });
  assert.strictEqual(konfirmasiSendiri.status, "error");
  assert.match(konfirmasiSendiri.message,
    /tidak boleh diputuskan sendiri/);
  assert.strictEqual(post({ action: "konfirmasiSerahTerima",
    sessionToken: budi2.sessionToken, serahTerimaId: serah.id,
    setujui: true }).status, "ok",
    "bendahara lain tetap bisa mengonfirmasi");
  assert.strictEqual(regSaldoKas(progPetugas.id), 30000);
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: petugas.profile.id,
    jabatanIds: [] }).status, "ok", "jabatan bendahara sementara dicabut");
});

ok("regresi audit ronda: pengecualian lampau/pengganti terjadwal + kehadiran depan/bukan regu ditolak, izin sendiri tidak disetujui sendiri", () => {
  // Keadaan akhir suite lama: regu hari ini [Citra, Budi], ketua Citra.
  const boot = post({ action: "kegiatanBootstrap",
    sessionToken: rina.sessionToken });
  const reguHariIni = boot.ronda.regu.find(r => r.hari === regHariIni);
  assert.ok(reguHariIni.kkIds.includes(citra.profile.kkId) &&
    reguHariIni.kkIds.includes(budi2.profile.kkId),
    "regu hari ini Citra+Budi: " + JSON.stringify(reguHariIni.kkIds));
  const lampau = post({ action: "saveRondaPengecualian",
    sessionToken: rina.sessionToken, tanggal: regTgl(-7),
    jenis: "izin", kkId: citra.profile.kkId, alasan: "Lampau" });
  assert.strictEqual(lampau.status, "error");
  assert.match(lampau.message, /sudah lewat/);
  assert.strictEqual(post({ action: "ajukanIzinRonda",
    sessionToken: citra.sessionToken, tanggal: regTgl(-7),
    jenis: "izin", alasan: "Lampau" }).status, "error",
    "pengajuan warga tanggal lampau ditolak");
  const penggantiTerjadwal = post({ action: "saveRondaPengecualian",
    sessionToken: rina.sessionToken, tanggal: regTgl(7),
    jenis: "izin", kkId: citra.profile.kkId,
    penggantiKkId: budi2.profile.kkId, alasan: "Pengganti sama regu" });
  assert.strictEqual(penggantiTerjadwal.status, "error");
  assert.match(penggantiTerjadwal.message, /sudah terjadwal ronda/);
  assert.strictEqual(post({ action: "ajukanIzinRonda",
    sessionToken: citra.sessionToken, tanggal: regTgl(7),
    jenis: "tukar", penggantiKkId: budi2.profile.kkId,
    alasan: "Tukar sama regu" }).status, "error",
    "tukar dengan pengganti sudah terjadwal ditolak");
  const tidakTerjadwal = post({ action: "saveRondaPengecualian",
    sessionToken: rina.sessionToken, tanggal: regTgl(7),
    jenis: "izin", kkId: kkNunung, alasan: "Bukan regu" });
  assert.strictEqual(tidakTerjadwal.status, "error");
  assert.match(tidakTerjadwal.message, /tidak terjadwal ronda/);
  const hadirDepan = post({ action: "catatKehadiranRonda",
    sessionToken: rina.sessionToken, tanggal: regTgl(1),
    kkId: citra.profile.kkId, status: "hadir" });
  assert.strictEqual(hadirDepan.status, "error");
  assert.match(hadirDepan.message, /mendatang belum bisa dicatat/);
  const hadirBukanRegu = post({ action: "catatKehadiranRonda",
    sessionToken: rina.sessionToken, tanggal: regTglHariIni,
    kkId: kkNunung, status: "hadir" });
  assert.strictEqual(hadirBukanRegu.status, "error");
  assert.match(hadirBukanRegu.message, /tidak bertugas ronda/);
  assert.strictEqual(post({ action: "catatKehadiranRonda",
    sessionToken: rina.sessionToken, tanggal: regTglHariIni,
    kkId: citra.profile.kkId, status: "hadir",
    clientRef: "reg-ronda-hadir" }).status, "ok",
    "kehadiran anggota regu hari ini tetap bisa dicatat");
  // Self-approval izin: Rina (kelola_ronda) masuk regu, mengajukan
  // izin untuk KK-nya, tidak boleh memutuskan sendiri (admin lain ada).
  assert.strictEqual(post({ action: "saveRondaRegu",
    sessionToken: rina.sessionToken, hari: regHariIni,
    kkIds: [citra.profile.kkId, budi2.profile.kkId, rina.profile.kkId],
    clientRef: "reg-ronda-regu-rina" }).status, "ok");
  const izinRina = post({ action: "ajukanIzinRonda",
    sessionToken: rina.sessionToken, tanggal: regTgl(7),
    jenis: "izin", alasan: "Ada keperluan keluarga",
    clientRef: "reg-ronda-izin-rina" });
  assert.strictEqual(izinRina.status, "ok", JSON.stringify(izinRina));
  const putusSendiri = post({ action: "putuskanIzinRonda",
    sessionToken: rina.sessionToken, id: izinRina.id, setujui: true });
  assert.strictEqual(putusSendiri.status, "error");
  assert.match(putusSendiri.message, /tidak boleh diputuskan sendiri/);
  assert.strictEqual(post({ action: "putuskanIzinRonda",
    sessionToken: admin2.sessionToken, id: izinRina.id,
    setujui: true }).status, "ok",
    "pengurus ronda lain tetap bisa memutuskan");
  assert.strictEqual(post({ action: "saveRondaRegu",
    sessionToken: rina.sessionToken, hari: regHariIni,
    kkIds: [citra.profile.kkId, budi2.profile.kkId],
    clientRef: "reg-ronda-regu-pulih" }).status, "ok",
    "regu dipulihkan Citra+Budi");
});

ok("regresi audit kegiatan: arsip menolak RSVP, kehadiran, dan foto", () => {
  const buat = post({ action: "saveKegiatan",
    sessionToken: umar.sessionToken, judul: "Regresi Kegiatan Arsip",
    tanggal: regTgl(3), jam: "07:00", lokasi: "Balai RT",
    pesertaMode: "semua", clientRef: "reg-kegiatan-arsip" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  assert.strictEqual(post({ action: "responKegiatan",
    sessionToken: citra.sessionToken, kegiatanId: buat.id,
    status: "hadir", clientRef: "reg-kegiatan-rsvp" }).status, "ok");
  assert.strictEqual(post({ action: "arsipKegiatan",
    sessionToken: umar.sessionToken, id: buat.id }).status, "ok");
  const rsvp = post({ action: "responKegiatan",
    sessionToken: dedi.sessionToken, kegiatanId: buat.id,
    status: "hadir" });
  assert.strictEqual(rsvp.status, "error");
  assert.match(rsvp.message, /sudah diarsipkan/);
  const hadir = post({ action: "catatKehadiranKegiatan",
    sessionToken: umar.sessionToken, kegiatanId: buat.id,
    kkId: kkEkoQr, status: "hadir" });
  assert.strictEqual(hadir.status, "error");
  assert.match(hadir.message, /sudah diarsipkan/);
  const foto = post({ action: "uploadFotoKegiatan",
    sessionToken: citra.sessionToken, kegiatanId: buat.id,
    dataBase64: jpegKecilUji, mimeType: "image/jpeg",
    keterangan: "Foto arsip", jenisFoto: "umum" });
  assert.strictEqual(foto.status, "error");
  assert.match(foto.message, /sudah diarsipkan/);
});

ok("regresi audit jimpitan: masa depan/catatan kosong/nominal 0/program kas arsip ditolak, ketua bendahara tidak konfirmasi sendiri", () => {
  const boot = post({ action: "kegiatanBootstrap",
    sessionToken: rina.sessionToken });
  assert.strictEqual(boot.jimpitan.pengaturan.aktif, true);
  assert.strictEqual(boot.jimpitan.pengaturan.programKasId, progJimpitan);
  const depan = post({ action: "saveJimpitanSesi",
    sessionToken: citra.sessionToken, tanggal: regTgl(1),
    catatan: [{ kkId: kkNunung, status: "ada", nominal: 1000 }],
    lapor: true });
  assert.strictEqual(depan.status, "error");
  assert.match(depan.message, /mendatang belum bisa dicatat/);
  const kosong = post({ action: "saveJimpitanSesi",
    sessionToken: citra.sessionToken, tanggal: regTgl(-21),
    catatan: [], lapor: true });
  assert.strictEqual(kosong.status, "error");
  assert.match(kosong.message, /Catatan jimpitan kosong/);
  const nol = post({ action: "saveJimpitanSesi",
    sessionToken: citra.sessionToken, tanggal: regTgl(-21),
    catatan: [{ kkId: kkNunung, status: "ada", nominal: 0 }],
    lapor: false });
  assert.strictEqual(nol.status, "error");
  assert.match(nol.message, /Nominal jimpitan .* lebih dari 0/);
  // Kas tujuan ditentukan server (Keamanan): programKasId kiriman
  // klien diabaikan, jadi mengarahkan ke program lain/arsip tidak
  // mengubah tujuan. Sesi tetap ditolak bila tujuan yang tersimpan
  // terlanjur arsip (disimulasikan langsung di sheet).
  const progArsip = post({ action: "saveProgramIuran",
    sessionToken: budi2.sessionToken, nama: "Regresi Jimpitan Arsip",
    nominal: 0, periode: "fleksibel", pesertaMode: "peserta",
    metodeIds: [metodeMap.tunai.id], clientRef: "reg-jimpitan-arsip" });
  assert.strictEqual(progArsip.status, "ok", JSON.stringify(progArsip));
  const aturLain = post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: true, nominalAnjuran: 500,
    programKasId: progArsip.id,
    clientRef: "reg-jimpitan-atur-arsip" });
  assert.strictEqual(aturLain.status, "ok");
  assert.strictEqual(aturLain.pengaturan.programKasId, progJimpitan,
    "programKasId klien diabaikan, tujuan tetap Keamanan");
  assert.strictEqual(post({ action: "arsipProgramIuran",
    sessionToken: budi2.sessionToken, programId: progArsip.id }).status,
    "ok", "program bukan tujuan boleh diarsipkan");
  const shAturReg = ss.sheets.JimpitanPengaturan;
  const ciKasReg = shAturReg.data[0].indexOf("programKasId");
  shAturReg.data[1][ciKasReg] = progArsip.id;
  const sesiArsip = post({ action: "saveJimpitanSesi",
    sessionToken: citra.sessionToken, tanggal: regTgl(-21),
    catatan: [{ kkId: kkNunung, status: "ada", nominal: 1000 }],
    lapor: true });
  assert.strictEqual(sesiArsip.status, "error");
  assert.match(sesiArsip.message, /sudah diarsipkan/);
  shAturReg.data[1][ciKasReg] = progJimpitan;
  assert.strictEqual(post({ action: "saveJimpitanPengaturan",
    sessionToken: rina.sessionToken, aktif: true, nominalAnjuran: 500,
    clientRef: "reg-jimpitan-atur-pulih" }).status, "ok",
    "pengaturan jimpitan dipulihkan ke kas Keamanan");
  // Ketua regu = bendahara: tidak mengonfirmasi jimpitannya sendiri.
  assert.strictEqual(post({ action: "saveKetuaRegu",
    sessionToken: rina.sessionToken, hari: regHariIni,
    ketuaWargaId: budi2.profile.id,
    clientRef: "reg-jimpitan-ketua-budi" }).status, "ok");
  const sesi = post({ action: "saveJimpitanSesi",
    sessionToken: budi2.sessionToken, tanggal: regTgl(-21),
    catatan: [{ kkId: kkNunung, status: "ada", nominal: 1000 }],
    lapor: true, clientRef: "reg-jimpitan-sesi-budi" });
  assert.strictEqual(sesi.status, "ok", JSON.stringify(sesi));
  assert.strictEqual(sesi.sesi.ketuaNama, budi2.profile.nama);
  const konfirmasiSendiri = post({ action: "konfirmasiJimpitan",
    sessionToken: budi2.sessionToken, id: sesi.id });
  assert.strictEqual(konfirmasiSendiri.status, "error");
  assert.match(konfirmasiSendiri.message,
    /tidak boleh diputuskan sendiri/);
  assert.strictEqual(post({ action: "konfirmasiJimpitan",
    sessionToken: admin2.sessionToken, id: sesi.id }).status, "ok",
    "bendahara/pengurus kas lain tetap bisa mengonfirmasi");
  assert.strictEqual(post({ action: "saveKetuaRegu",
    sessionToken: rina.sessionToken, hari: regHariIni,
    ketuaWargaId: citra.profile.id,
    clientRef: "reg-jimpitan-ketua-pulih" }).status, "ok",
    "ketua regu dipulihkan ke Citra");
});

ok("regresi audit beranda: suka keadaan tujuan idempoten + push sekali, polling lampau/pilihan dobel ditolak", () => {
  const status = post({ action: "buatStatusWarga",
    sessionToken: citra.sessionToken,
    teks: "Status regresi suka idempoten",
    clientRef: "reg-suka-status" });
  assert.strictEqual(status.status, "ok", JSON.stringify(status));
  const nPush = relayPanggilan("kirim").length;
  const suka = post({ action: "toggleSukaUmpan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: status.id, sayaSuka: true, clientRef: "reg-suka-1" });
  assert.strictEqual(suka.status, "ok", JSON.stringify(suka));
  assert.strictEqual(suka.sayaSuka, true);
  assert.strictEqual(suka.jumlahSuka, 1);
  assert.strictEqual(suka.duplikat, false);
  const pushSuka = kirimSejak(nPush)
    .filter(k => /Suka baru/.test(k.payload.judul));
  assert.strictEqual(pushSuka.length, 1, "push suka terkirim sekali");
  assert.deepStrictEqual(penerimaDari(pushSuka[0]),
    [citra.profile.id], "push suka hanya ke pemilik status");
  const nRetry = relayPanggilan("kirim").length;
  const retry = post({ action: "toggleSukaUmpan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: status.id, sayaSuka: true, clientRef: "reg-suka-1" });
  assert.strictEqual(retry.sayaSuka, true,
    "retry tujuan suka tidak toggle balik");
  assert.strictEqual(retry.jumlahSuka, 1);
  assert.strictEqual(retry.duplikat, true);
  assert.strictEqual(kirimSejak(nRetry)
    .filter(k => /Suka baru/.test(k.payload.judul)).length, 0,
    "retry suka tidak push lagi");
  const batal = post({ action: "toggleSukaUmpan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: status.id, sayaSuka: false, clientRef: "reg-suka-2" });
  assert.strictEqual(batal.sayaSuka, false);
  assert.strictEqual(batal.jumlahSuka, 0);
  const batalRetry = post({ action: "toggleSukaUmpan",
    sessionToken: budi2.sessionToken, targetJenis: "status",
    targetId: status.id, sayaSuka: false, clientRef: "reg-suka-2" });
  assert.strictEqual(batalRetry.sayaSuka, false,
    "retry batal suka tidak menyukai lagi");
  assert.strictEqual(batalRetry.duplikat, true);
  const lampau = post({ action: "buatPoling",
    sessionToken: citra.sessionToken,
    pertanyaan: "Polling regresi lampau?",
    pilihan: ["Ya", "Tidak"], tutupPada: regTgl(-1) });
  assert.strictEqual(lampau.status, "error");
  assert.match(lampau.message, /tidak boleh tanggal lampau/);
  const dobel = post({ action: "buatPoling",
    sessionToken: citra.sessionToken,
    pertanyaan: "Polling regresi dobel?",
    pilihan: ["Setuju", "setuju"], tutupPada: regTgl(7) });
  assert.strictEqual(dobel.status, "error");
  assert.match(dobel.message, /dobel/);
  const pol = post({ action: "buatPoling",
    sessionToken: citra.sessionToken,
    pertanyaan: "Polling regresi sah?",
    pilihan: ["Setuju", "Tidak"], tutupPada: regTgl(7),
    clientRef: "reg-poling-sah" });
  assert.strictEqual(pol.status, "ok", JSON.stringify(pol));
  assert.strictEqual(post({ action: "pilihPoling",
    sessionToken: budi2.sessionToken, polingId: pol.id,
    pilihanIndex: 0 }).status, "ok");
  const pilihUlang = post({ action: "pilihPoling",
    sessionToken: budi2.sessionToken, polingId: pol.id,
    pilihanIndex: 0 });
  assert.strictEqual(pilihUlang.status, "ok");
  assert.strictEqual(pilihUlang.poling.totalSuara, 1,
    "memilih pilihan sama tidak menambah suara");
});

ok("regresi audit laporan: batas lokasi/keterangan/catatan, ubah catatan status sama + kosongkan eksplisit, foto sesudah hanya selesai", () => {
  const foto = "data:image/jpeg;base64," + jpegKecilUji;
  const lokasiPanjang = post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken, lokasi: "L".repeat(121),
    keterangan: "Keterangan sah", fotoDataUrl: foto });
  assert.strictEqual(lokasiPanjang.status, "error");
  assert.match(lokasiPanjang.message, /Lokasi laporan maksimal 120/);
  const keteranganPanjang = post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken, lokasi: "Gang Regresi",
    keterangan: "K".repeat(1001), fotoDataUrl: foto });
  assert.strictEqual(keteranganPanjang.status, "error");
  assert.match(keteranganPanjang.message,
    /Keterangan laporan maksimal 1000/);
  const buat = post({ action: "buatLaporanLingkungan",
    sessionToken: citra.sessionToken, lokasi: "Gang Regresi",
    keterangan: "Laporan regresi catatan status", fotoDataUrl: foto,
    clientRef: "reg-laporan-catatan" });
  assert.strictEqual(buat.status, "ok", JSON.stringify(buat));
  const riwayatCount = () => sheetRows("RiwayatStatusLaporan")
    .filter(r => r[1] === buat.id).length;
  const diproses = post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: buat.id, status: "diproses",
    catatanStatus: "Sedang dicek regresi",
    clientRef: "reg-laporan-diproses" });
  assert.strictEqual(diproses.status, "ok", JSON.stringify(diproses));
  assert.strictEqual(riwayatCount(), 1);
  const sama = post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: buat.id, status: "diproses",
    catatanStatus: "Sedang dicek regresi" });
  assert.strictEqual(sama.duplikat, true,
    "status+catatan sama idempoten");
  assert.strictEqual(riwayatCount(), 1,
    "tidak ada entri riwayat baru untuk perubahan kosong");
  const catatanPanjang = post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: buat.id, status: "diproses",
    catatanStatus: "C".repeat(501) });
  assert.strictEqual(catatanPanjang.status, "error");
  assert.match(catatanPanjang.message, /Catatan status maksimal 500/);
  // Tanpa field catatan: catatan lama dipertahankan (duplikat).
  const tanpaCatatan = post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: buat.id, status: "diproses" });
  assert.strictEqual(tanpaCatatan.duplikat, true);
  assert.strictEqual(tanpaCatatan.laporan.catatanStatus,
    "Sedang dicek regresi", "catatan lama dipertahankan");
  // Catatan eksplisit kosong: catatan lama dihapus, riwayat bertambah.
  const kosongkan = post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: buat.id, status: "diproses",
    catatanStatus: "", clientRef: "reg-laporan-kosongkan" });
  assert.strictEqual(kosongkan.status, "ok", JSON.stringify(kosongkan));
  assert.strictEqual(kosongkan.laporan.catatanStatus, "",
    "catatan eksplisit kosong menghapus catatan lama");
  assert.strictEqual(kosongkan.laporan.status, "diproses",
    "status tetap sama saat hanya catatan diubah");
  assert.strictEqual(riwayatCount(), 2);
  const fotoAwal = post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: buat.id, status: "diproses",
    fotoSesudahDataUrl: foto });
  assert.strictEqual(fotoAwal.status, "error");
  assert.match(fotoAwal.message, /Foto sesudah hanya boleh.*selesai/);
  const selesaiTanpaFoto = post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: buat.id, status: "selesai",
    catatanStatus: "Selesai regresi" });
  assert.strictEqual(selesaiTanpaFoto.status, "error");
  assert.match(selesaiTanpaFoto.message, /wajib foto sesudah/);
  const selesai = post({ action: "ubahStatusLaporan",
    sessionToken: rina.sessionToken, id: buat.id, status: "selesai",
    catatanStatus: "Selesai regresi", fotoSesudahDataUrl: foto,
    clientRef: "reg-laporan-selesai" });
  assert.strictEqual(selesai.status, "ok", JSON.stringify(selesai));
  assert.ok(selesai.laporan.fotoSesudahUrl,
    "foto sesudah tampil pada status selesai");
});

ok("regresi audit warga/auth: mustSetPin memblokir aksi lain, reset/ganti/nonaktif mencabut sesi", () => {
  regAuth = buatWargaUji("Regresi Auth", "081200000201", "201");
  const sesiKedua = post({ action: "login", hp: "081200000201",
    pin: "111111" });
  assert.strictEqual(sesiKedua.status, "ok");
  const reset = post({ action: "resetPin",
    sessionToken: admin2.sessionToken, wargaId: regAuth.profile.id,
    clientRef: "reg-auth-reset" });
  assert.strictEqual(reset.status, "ok", JSON.stringify(reset));
  assert.match(reset.pinSementara, /^\d{6}$/);
  assert.strictEqual(post({ action: "me",
    sessionToken: regAuth.sessionToken }).status, "error",
    "sesi lama dicabut reset PIN");
  assert.strictEqual(post({ action: "me",
    sessionToken: sesiKedua.sessionToken }).status, "error",
    "sesi kedua dicabut reset PIN");
  assert.strictEqual(post({ action: "login", hp: "081200000201",
    pin: "111111" }).status, "error", "PIN lama tidak berlaku");
  const loginTemp = post({ action: "login", hp: "081200000201",
    pin: reset.pinSementara });
  assert.strictEqual(loginTemp.status, "ok", JSON.stringify(loginTemp));
  assert.strictEqual(loginTemp.profile.mustSetPin, true);
  const terblokir = post({ action: "dashboard",
    sessionToken: loginTemp.sessionToken });
  assert.strictEqual(terblokir.status, "error");
  assert.strictEqual(terblokir.code, "MUST_SET_PIN");
  assert.strictEqual(post({ action: "listWarga",
    sessionToken: loginTemp.sessionToken }).code, "MUST_SET_PIN",
    "mustSetPin memblokir aksi selain me/changePin/logout/perangkat");
  assert.strictEqual(post({ action: "me",
    sessionToken: loginTemp.sessionToken }).status, "ok",
    "me tetap boleh saat mustSetPin");
  assert.strictEqual(post({ action: "changePin",
    sessionToken: loginTemp.sessionToken,
    pinLama: reset.pinSementara, pinBaru: "222222",
    clientRef: "reg-auth-ganti-1" }).status, "ok");
  assert.strictEqual(post({ action: "dashboard",
    sessionToken: loginTemp.sessionToken }).status, "ok",
    "sesudah ganti PIN aksi lain terbuka");
  // Ganti PIN mencabut sesi HP lain, sesi yang dipakai tetap jalan.
  const sesiLain = post({ action: "login", hp: "081200000201",
    pin: "222222" });
  assert.strictEqual(sesiLain.status, "ok");
  assert.strictEqual(post({ action: "changePin",
    sessionToken: loginTemp.sessionToken, pinLama: "222222",
    pinBaru: "333333", clientRef: "reg-auth-ganti-2" }).status, "ok");
  assert.strictEqual(post({ action: "me",
    sessionToken: sesiLain.sessionToken }).status, "error",
    "sesi lain dicabut ganti PIN");
  assert.strictEqual(post({ action: "me",
    sessionToken: loginTemp.sessionToken }).status, "ok",
    "sesi yang mengganti PIN tetap jalan");
  // Nonaktif mencabut sesi + login ditolak.
  assert.strictEqual(post({ action: "nonaktifWarga",
    sessionToken: admin2.sessionToken,
    wargaId: regAuth.profile.id }).status, "ok");
  assert.strictEqual(post({ action: "me",
    sessionToken: loginTemp.sessionToken }).status, "error",
    "sesi dicabut saat akun dinonaktifkan");
  assert.strictEqual(post({ action: "login", hp: "081200000201",
    pin: "333333" }).status, "error",
    "akun nonaktif tidak bisa login");
});

ok("regresi audit warga: Ketua RT dilindungi, QR KK nonaktif ditolak, saveKK mempertahankan urutanRute", () => {
  // Citra = Sekretaris (kelola_warga), bukan admin utama.
  const resetAdmin = post({ action: "resetPin",
    sessionToken: citra.sessionToken, wargaId: admin2.profile.id });
  assert.strictEqual(resetAdmin.status, "error");
  assert.match(resetAdmin.message,
    /PIN Ketua RT tidak bisa direset/);
  assert.strictEqual(post({ action: "nonaktifWarga",
    sessionToken: citra.sessionToken,
    wargaId: admin2.profile.id }).status, "error",
    "Ketua RT tidak bisa dinonaktifkan kelola_warga");
  const jabatan = post({ action: "listJabatan",
    sessionToken: admin2.sessionToken }).jabatan;
  const adminUtama = jabatan.find(j => j.nama === "Ketua RT");
  assert.ok(adminUtama);
  assert.strictEqual(post({ action: "saveJabatan",
    sessionToken: admin2.sessionToken, nama: "Ketua RT",
    hakAkses: [] }).status, "error",
    "nama Ketua RT tidak bisa dipakai jabatan lain");
  assert.strictEqual(post({ action: "deleteJabatan",
    sessionToken: admin2.sessionToken, id: adminUtama.id }).status,
    "error", "jabatan Ketua RT tidak bisa dihapus");
  // Edit jabatan Ketua RT: nama+hak penuh terkunci walau dikosongkan.
  assert.strictEqual(post({ action: "saveJabatan",
    sessionToken: admin2.sessionToken, id: adminUtama.id,
    nama: "Diganti", hakAkses: [] }).status, "ok");
  const sesudah = post({ action: "listJabatan",
    sessionToken: admin2.sessionToken }).jabatan
    .find(j => j.id === adminUtama.id);
  assert.strictEqual(sesudah.nama, "Ketua RT");
  assert.strictEqual(sesudah.hakAkses.length, 8,
    "hak Ketua RT tetap penuh: " + sesudah.hakAkses.join(","));
  // Jabatan Ketua RT tidak bisa diberikan ke warga lain, dan
  // tidak bisa dicabut dari Ketua RT sendiri.
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: dedi.profile.id,
    jabatanIds: [adminUtama.id] }).status, "ok");
  assert.deepStrictEqual(post({ action: "me",
    sessionToken: dedi.sessionToken }).profile.hakAkses, [],
    "warga lain tidak mendapat hak Ketua RT");
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: admin2.profile.id,
    jabatanIds: [] }).status, "ok");
  const meAdmin = post({ action: "me",
    sessionToken: admin2.sessionToken });
  assert.ok(meAdmin.profile.jabatan.some(j => j.nama === "Ketua RT"),
    "jabatan Ketua RT dipertahankan untuk Ketua RT");
  assert.strictEqual(meAdmin.profile.hakAkses.length, 8);
  // saveKK: edit tanpa urutanRute mempertahankan urutan rute lama.
  const kkRute = post({ action: "saveKK",
    sessionToken: admin2.sessionToken, namaKepala: "Regresi Rute",
    alamat: "Gang Regresi", noRumah: "301", urutanRute: 7,
    clientRef: "reg-kk-rute" });
  assert.strictEqual(kkRute.status, "ok", JSON.stringify(kkRute));
  const cariKK = id => post({ action: "listKK",
    sessionToken: admin2.sessionToken }).kk.find(k => k.id === id);
  assert.strictEqual(Number(cariKK(kkRute.id).urutanRute), 7);
  assert.strictEqual(post({ action: "saveKK",
    sessionToken: admin2.sessionToken, id: kkRute.id,
    namaKepala: "Regresi Rute", alamat: "Gang Regresi Baru",
    noRumah: "301" }).status, "ok");
  assert.strictEqual(Number(cariKK(kkRute.id).urutanRute), 7,
    "edit tanpa urutanRute tidak menghapus urutan rute");
  assert.strictEqual(cariKK(kkRute.id).alamat, "Gang Regresi Baru");
  assert.strictEqual(post({ action: "saveKK",
    sessionToken: admin2.sessionToken, id: kkRute.id,
    namaKepala: "Regresi Rute", urutanRute: 9 }).status, "ok");
  assert.strictEqual(Number(cariKK(kkRute.id).urutanRute), 9,
    "urutanRute eksplisit tetap bisa diubah");
  // QR KK nonaktif ditolak validasi + buat ulang.
  const kkQr = post({ action: "saveKK",
    sessionToken: admin2.sessionToken, namaKepala: "Regresi QR Mati",
    alamat: "Gang Regresi", noRumah: "302",
    clientRef: "reg-kk-qr-mati" });
  assert.strictEqual(kkQr.status, "ok", JSON.stringify(kkQr));
  assert.ok(kkQr.qrPayload);
  assert.strictEqual(post({ action: "validasiQrKK",
    sessionToken: budi2.sessionToken,
    qrPayload: kkQr.qrPayload }).status, "ok",
    "QR KK aktif valid sebelum dinonaktifkan");
  const idxStatusKK = colIdx("KK", "status");
  const barisKK = ss.sheets.KK.data.find(r => r[0] === kkQr.id);
  barisKK[idxStatusKK] = "nonaktif";
  const qrMati = post({ action: "validasiQrKK",
    sessionToken: budi2.sessionToken, qrPayload: kkQr.qrPayload });
  assert.strictEqual(qrMati.status, "error");
  assert.match(qrMati.message, /tidak aktif/);
  assert.strictEqual(post({ action: "buatUlangQrKK",
    sessionToken: admin2.sessionToken, kkId: kkQr.id }).status,
    "error", "QR KK nonaktif tidak bisa dibuat ulang");
});

ok("regresi audit warga: pengganti pending + pengaju/penerima tidak memutuskan sendiri, daftar ulang sesudah ditolak/nonaktif", () => {
  const jabA = post({ action: "saveJabatan",
    sessionToken: admin2.sessionToken, nama: "Jabatan Regresi A",
    hakAkses: ["kelola_jabatan"], clientRef: "reg-jabatan-a" });
  const jabB = post({ action: "saveJabatan",
    sessionToken: admin2.sessionToken, nama: "Jabatan Regresi B",
    hakAkses: ["kelola_jabatan"], clientRef: "reg-jabatan-b" });
  assert.strictEqual(jabA.status, "ok", JSON.stringify(jabA));
  assert.strictEqual(jabB.status, "ok", JSON.stringify(jabB));
  const pengaju = buatWargaUji("Regresi Pengaju", "081200000202", "202");
  const penerima = buatWargaUji("Regresi Penerima",
    "081200000203", "203");
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: pengaju.profile.id,
    jabatanIds: [jabA.id] }).status, "ok");
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: penerima.profile.id,
    jabatanIds: [jabB.id] }).status, "ok");
  const ajukan = post({ action: "ajukanPenggantiJabatan",
    sessionToken: pengaju.sessionToken, jabatanId: jabA.id,
    penggantiWargaId: penerima.profile.id,
    alasan: "Gantian regresi", clientRef: "reg-pengganti-ajukan" });
  assert.strictEqual(ajukan.status, "ok", JSON.stringify(ajukan));
  assert.strictEqual(ajukan.penggantiJabatan.status, "pending");
  const pendingLagi = post({ action: "ajukanPenggantiJabatan",
    sessionToken: pengaju.sessionToken, jabatanId: jabA.id,
    penggantiWargaId: dedi.profile.id, alasan: "Lagi" });
  assert.strictEqual(pendingLagi.status, "error");
  assert.match(pendingLagi.message, /Sudah ada pengajuan.*menunggu/);
  for (const aktor of [pengaju, penerima]) {
    const boot = post({ action: "lainnyaBootstrap",
      sessionToken: aktor.sessionToken });
    const entri = boot.penggantiJabatan.find(x => x.id === ajukan.id);
    assert.ok(entri, "pengajuan tampil ke pihak terkait");
    assert.strictEqual(entri.bolehPutuskan, false,
      aktor.profile.nama + " tidak boleh memutuskan sendiri");
    const putus = post({ action: "putuskanPenggantiJabatan",
      sessionToken: aktor.sessionToken, id: ajukan.id,
      setujui: true });
    assert.strictEqual(putus.status, "error",
      aktor.profile.nama + " ditolak memutuskan sendiri");
    assert.match(putus.message, /melibatkan diri Anda sendiri/);
  }
  const bootAdmin = post({ action: "lainnyaBootstrap",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(bootAdmin.penggantiJabatan
    .find(x => x.id === ajukan.id).bolehPutuskan, true);
  assert.strictEqual(post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: ajukan.id,
    setujui: true, catatan: "Silakan regresi" }).status, "ok");
  assert.ok(!post({ action: "me", sessionToken: pengaju.sessionToken })
    .profile.jabatan.some(j => j.id === jabA.id),
    "pengaju kehilangan jabatan sesudah pengganti disetujui");
  assert.ok(post({ action: "me", sessionToken: penerima.sessionToken })
    .profile.jabatan.some(j => j.id === jabA.id),
    "penerima memegang jabatan pengganti");
  // Daftar ulang sesudah ditolak.
  assert.strictEqual(post({ action: "registerWarga",
    nama: "Regresi Tolak", hp: "081200000204", pin: "111111",
    alamat: "Gang Regresi", noRumah: "204" }).status, "ok");
  let wTolak = post({ action: "listWarga",
    sessionToken: admin2.sessionToken }).warga
    .find(w => w.hp === "081200000204");
  assert.strictEqual(post({ action: "rejectWarga",
    sessionToken: admin2.sessionToken, wargaId: wTolak.id,
    alasan: "Data belum lengkap" }).status, "ok");
  assert.strictEqual(post({ action: "registerWarga",
    nama: "Regresi Tolak", hp: "081200000204", pin: "222222",
    alamat: "Gang Regresi", noRumah: "204" }).status, "ok",
    "daftar ulang sesudah ditolak diterima sebagai menunggu");
  wTolak = post({ action: "listWarga",
    sessionToken: admin2.sessionToken }).warga
    .find(w => w.hp === "081200000204");
  assert.strictEqual(wTolak.status, "menunggu");
  assert.strictEqual(post({ action: "approveWarga",
    sessionToken: admin2.sessionToken, wargaId: wTolak.id }).status,
    "ok");
  assert.strictEqual(post({ action: "login", hp: "081200000204",
    pin: "222222" }).status, "ok",
    "login PIN baru sesudah daftar ulang ditolak");
  // Daftar ulang sesudah nonaktif: KK lama dipertahankan.
  assert.strictEqual(post({ action: "registerWarga",
    nama: "Regresi Auth", hp: "081200000201", pin: "444444",
    alamat: "Gang Uji", noRumah: "201" }).status, "ok",
    "daftar ulang sesudah nonaktif diterima sebagai menunggu");
  const wAuth = post({ action: "listWarga",
    sessionToken: admin2.sessionToken }).warga
    .find(w => w.hp === "081200000201");
  assert.strictEqual(wAuth.status, "menunggu");
  assert.strictEqual(post({ action: "approveWarga",
    sessionToken: admin2.sessionToken, wargaId: wAuth.id }).status,
    "ok");
  const loginUlang = post({ action: "login", hp: "081200000201",
    pin: "444444" });
  assert.strictEqual(loginUlang.status, "ok", JSON.stringify(loginUlang));
  assert.strictEqual(loginUlang.profile.kkId, regAuth.profile.kkId,
    "KK lama dipertahankan agar riwayat menyambung");
  assert.deepStrictEqual(loginUlang.profile.jabatan, [],
    "jabatan lama tidak hidup lagi sesudah daftar ulang");
});

ok("regresi audit sistem: URL relay non-Apps Script ditolak, transfer aktif tanpa detail ditolak", () => {
  const sebelum = post({ action: "statusRelay",
    sessionToken: admin2.sessionToken });
  assert.strictEqual(sebelum.relayUrl, relayUrlUji2,
    "relay uji masih terpasang");
  const nRelay = relayCalls.length;
  for (const url of ["https://example.com/exec",
                     "http://script.google.com/macros/s/" +
                       "AKfycbRelayUji1234567890abcdef/exec",
                     "https://script.google.com/macros/s/pendek/exec",
                     "https://evil.example/script.google.com/exec"]) {
    const r = post({ action: "saveRelayPengaturan",
      sessionToken: admin2.sessionToken, relayUrl: url });
    assert.strictEqual(r.status, "error",
      "URL relay non-Apps Script ditolak: " + url);
    assert.match(r.message, /script\.google\.com\/macros\/s/);
  }
  assert.strictEqual(post({ action: "updatePengaturan",
    sessionToken: admin2.sessionToken,
    relayUrl: "https://example.com/exec" }).status, "error",
    "updatePengaturan juga menolak URL relay sembarang");
  assert.strictEqual(relayCalls.length, nRelay,
    "tidak ada panggilan relay ke URL yang ditolak");
  assert.strictEqual(post({ action: "statusRelay",
    sessionToken: admin2.sessionToken }).relayUrl, relayUrlUji2,
    "URL relay lama tidak berubah");
  // Transfer aktif wajib detail tujuan.
  const metodeAwal = post({ action: "listMetodePembayaran",
    sessionToken: budi2.sessionToken }).metode
    .find(m => m.id === metodeMap.transfer.id);
  assert.strictEqual(String(metodeAwal.aktif), "1");
  assert.ok(String(metodeAwal.detail || "").trim(),
    "detail transfer awal terisi");
  for (const detail of ["", "   "]) {
    const r = post({ action: "saveMetodePembayaran",
      sessionToken: budi2.sessionToken, id: metodeMap.transfer.id,
      nama: "Transfer", jenis: "transfer", aktif: true, detail });
    assert.strictEqual(r.status, "error",
      "transfer aktif detail kosong ditolak");
    assert.match(r.message, /wajib mengisi detail tujuan/);
  }
  const metodeAkhir = post({ action: "listMetodePembayaran",
    sessionToken: budi2.sessionToken }).metode
    .find(m => m.id === metodeMap.transfer.id);
  assert.strictEqual(String(metodeAkhir.aktif), "1");
  assert.strictEqual(metodeAkhir.detail, metodeAwal.detail,
    "detail transfer lama tidak terhapus edit yang ditolak");
  // Edit tanpa field detail mempertahankan detail lama.
  assert.strictEqual(post({ action: "saveMetodePembayaran",
    sessionToken: budi2.sessionToken, id: metodeMap.transfer.id,
    nama: "Transfer", jenis: "transfer", aktif: true }).status, "ok");
  assert.strictEqual(post({ action: "listMetodePembayaran",
    sessionToken: budi2.sessionToken }).metode
    .find(m => m.id === metodeMap.transfer.id).detail,
    metodeAwal.detail, "edit tanpa detail mempertahankan detail");
});

ok("serah terima Ketua RT: hanya calon menyetujui, admin ikut pindah, sesi dicabut", () => {
  const calon = buatWargaUji("Calon Ketua", "081200000301", "301");
  const pengurus = buatWargaUji("Pengurus Jabatan Uji",
    "081200000302", "302");
  const jabatan = post({ action: "listJabatan",
    sessionToken: admin2.sessionToken }).jabatan;
  const ketuaId = jabatan.find(j => j.nama === "Ketua RT").id;
  const bendaharaId = jabatan.find(j => j.nama === "Bendahara").id;
  const sekretarisId = jabatan.find(j => j.nama === "Sekretaris").id;
  const jabPengurus = post({ action: "saveJabatan",
    sessionToken: admin2.sessionToken, nama: "Pengurus Jabatan Serah",
    hakAkses: ["kelola_jabatan"], clientRef: "serah-jabatan" });
  assert.strictEqual(jabPengurus.status, "ok");
  // Ketua lama juga Sekretaris; calon juga Bendahara: keduanya
  // harus tetap melekat sesudah serah terima.
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: admin2.profile.id,
    jabatanIds: [ketuaId, sekretarisId] }).status, "ok");
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: calon.profile.id,
    jabatanIds: [bendaharaId] }).status, "ok");
  assert.strictEqual(post({ action: "updateWargaJabatan",
    sessionToken: admin2.sessionToken, wargaId: pengurus.profile.id,
    jabatanIds: [jabPengurus.id] }).status, "ok");
  const bootKetua = post({ action: "lainnyaBootstrap",
    sessionToken: admin2.sessionToken });
  assert.ok(bootKetua.jabatanSaya.some(j => j.id === ketuaId),
    "Ketua RT tampil di jabatan saya dan bisa diajukan pengganti");
  const ajukan = () => post({ action: "ajukanPenggantiJabatan",
    sessionToken: admin2.sessionToken, jabatanId: ketuaId,
    penggantiWargaId: calon.profile.id,
    alasan: "Serah terima berkala" });
  const a1 = ajukan();
  assert.strictEqual(a1.status, "ok", JSON.stringify(a1));
  assert.strictEqual(a1.penggantiJabatan.iniKetuaRt, true);
  assert.strictEqual(ajukan().status, "error",
    "satu pengajuan Ketua RT pending saja");
  const bootCalon = post({ action: "lainnyaBootstrap",
    sessionToken: calon.sessionToken });
  const entriCalon = bootCalon.penggantiJabatan
    .find(x => x.id === a1.id);
  assert.strictEqual(entriCalon.bolehSetujui, true,
    "calon boleh menyetujui menerima Ketua RT");
  const bootPengurus = post({ action: "lainnyaBootstrap",
    sessionToken: pengurus.sessionToken });
  assert.strictEqual(bootPengurus.penggantiJabatan
    .find(x => x.id === a1.id).bolehPutuskan, false,
    "pengurus lain tidak boleh memutuskan Ketua RT");
  assert.strictEqual(post({ action: "putuskanPenggantiJabatan",
    sessionToken: pengurus.sessionToken, id: a1.id,
    setujui: true }).status, "error",
    "pengurus kelola_jabatan tidak bisa menyetujui Ketua RT");
  assert.strictEqual(post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: a1.id,
    setujui: true }).status, "error",
    "ketua pengaju tidak menyetujui sendiri");
  assert.strictEqual(post({ action: "putuskanPenggantiJabatan",
    sessionToken: calon.sessionToken, id: a1.id,
    setujui: false }).status, "error",
    "penolakan calon wajib catatan");
  assert.strictEqual(post({ action: "putuskanPenggantiJabatan",
    sessionToken: calon.sessionToken, id: a1.id, setujui: false,
    catatan: "Belum siap" }).status, "ok", "calon menolak");
  assert.strictEqual(post({ action: "me",
    sessionToken: admin2.sessionToken }).profile.isAdminUtama, true,
    "penolakan tidak mengubah Ketua RT");
  const a2 = ajukan();
  assert.strictEqual(a2.status, "ok");
  assert.strictEqual(post({ action: "putuskanPenggantiJabatan",
    sessionToken: admin2.sessionToken, id: a2.id, setujui: false,
    catatan: "Batal, lanjut dulu" }).status, "ok",
    "pengaju bisa membatalkan");
  const a3 = ajukan();
  assert.strictEqual(a3.status, "ok");
  const terima = post({ action: "putuskanPenggantiJabatan",
    sessionToken: calon.sessionToken, id: a3.id, setujui: true });
  assert.strictEqual(terima.status, "ok", JSON.stringify(terima));
  assert.strictEqual(post({ action: "me",
    sessionToken: admin2.sessionToken }).status, "error",
    "sesi ketua lama dicabut");
  assert.strictEqual(post({ action: "me",
    sessionToken: calon.sessionToken }).status, "error",
    "sesi ketua baru dicabut agar hak segar");
  const ketuaBaru = post({ action: "login", hp: "081200000301",
    pin: "111111" });
  assert.strictEqual(ketuaBaru.status, "ok", JSON.stringify(ketuaBaru));
  assert.strictEqual(ketuaBaru.profile.isAdminUtama, true,
    "status admin utama ikut berpindah");
  assert.strictEqual(ketuaBaru.profile.hakAkses.length, 8,
    "ketua baru hak penuh");
  assert.ok(ketuaBaru.profile.jabatan.some(j => j.nama === "Ketua RT") &&
    ketuaBaru.profile.jabatan.some(j => j.nama === "Bendahara"),
    "jabatan lain calon tetap melekat");
  const ketuaLama = post({ action: "login", hp: "081200000001",
    pin: "123456" });
  assert.strictEqual(ketuaLama.status, "ok", JSON.stringify(ketuaLama));
  assert.strictEqual(ketuaLama.profile.isAdminUtama, false);
  assert.ok(!ketuaLama.profile.jabatan.some(
      j => j.nama === "Ketua RT") &&
    ketuaLama.profile.jabatan.some(j => j.nama === "Sekretaris"),
    "ketua lama kehilangan Ketua RT, Sekretaris tetap");
  assert.ok(!ketuaLama.profile.hakAkses.includes("kelola_jabatan"),
    "hak penuh ketua lama hilang");
  assert.strictEqual(post({ action: "resetPin",
    sessionToken: ketuaLama.sessionToken,
    wargaId: calon.profile.id }).status, "error",
    "ketua lama tidak bisa reset PIN Ketua RT baru");
});

console.log("\nSemua " + passed + " kelompok tes lolos.");
