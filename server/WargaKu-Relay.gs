/**
 * WargaKu Relay — pengirim push terpusat (Apps Script Web App).
 * =====================================================================
 * Relay ini dipasang SEKALI di akun Google pemilik Firebase
 * wargaku-2027 (akun Portal), TERPISAH dari server RT. Server tiap
 * RT mendaftar dengan kunci rahasia acak miliknya; relay hanya
 * mengirim ke token yang terdaftar untuk rtId itu. TIDAK ada
 * broadcast: penerima selalu eksplisit per warga.
 *
 * TANPA private key/service account: FCM HTTP v1 dipanggil memakai
 * token OAuth pemilik script (ScriptApp.getOAuthToken()) dengan
 * scope firebase.messaging. Akun pemilik script harus punya akses
 * ke project Firebase wargaku-2027 (pemilik/editor).
 *
 * Cara pasang:
 * 1. Buat Google Sheet baru di akun pemilik Firebase (mis. nama
 *    "WargaKu Relay"), Extensions > Apps Script, tempel file ini
 *    sebagai Code.gs.
 * 2. Project Settings > centang "Show appsscript.json manifest
 *    file", lalu isi manifest:
 *    {
 *      "timeZone": "Asia/Jakarta",
 *      "exceptionLogging": "STACKDRIVER",
 *      "runtimeVersion": "V8",
 *      "oauthScopes": [
 *        "https://www.googleapis.com/auth/spreadsheets",
 *        "https://www.googleapis.com/auth/script.external_request",
 *        "https://www.googleapis.com/auth/firebase.messaging"
 *      ],
 *      "webapp": { "executeAs": "USER_DEPLOYING",
 *                  "access": "ANYONE_ANONYMOUS" }
 *    }
 * 3. Opsional jalankan setup() sekali dan setujui izin (termasuk
 *    Firebase Cloud Messaging) saat diminta Google.
 * 4. Deploy > New deployment > Web app: Execute as Me, Who has
 *    access Anyone. Salin URL /exec, lalu pengurus tiap RT
 *    memasukkannya di aplikasi WargaKu (Pengaturan > Relay
 *    Notifikasi). Server RT mendaftar + sinkron token otomatis.
 * 5. Update kode: deploy versi baru dari deployment yang SAMA agar
 *    URL /exec tidak berubah.
 *
 * Keamanan:
 * - Kunci RT disimpan hanya sebagai hash SHA-256 di sheet RT.
 * - Registrasi RT pertama bersifat trust-on-first-use dengan rtId
 *   acak + kunci acak dari server RT; pendaftaran ulang rtId yang
 *   sama wajib kunci yang sama (ambil alih ditolak).
 * - Token/penerima RT lain ditolak; rate limit 60 kirim/jam dan
 *   500 penerima/hari per RT; tiap kiriman diaudit di AuditKirim.
 * - Isi push tanpa data sensitif (server RT yang menyusun judul/isi
 *   minim; data hanya menu + rtId untuk membuka layar aplikasi).
 * - Jangan membagikan spreadsheet relay ini ke publik.
 */

var RELAY_VERSION = "0.1.0-beta";
var FCM_PROJECT_ID = "wargaku-2027";
var FCM_ENDPOINT = "https://fcm.googleapis.com/v1/projects/" +
  FCM_PROJECT_ID + "/messages:send";
var RATE_KIRIM_PER_JAM = 60;
var RATE_PENERIMA_PER_HARI = 500;
var TIMEZONE_RELAY = "Asia/Jakarta";

var SCHEMA_RELAY = {
  RT: ["rtId", "namaWilayah", "kunciHash", "aktif", "createdAt",
       "updatedAt", "rateWindowStart", "rateKirimCount", "rateHari",
       "ratePenerimaCount"],
  Token: ["id", "rtId", "wargaId", "token", "platform", "aktif",
          "updatedAt"],
  AuditKirim: ["id", "timestamp", "rtId", "judul", "menu",
               "jumlahPenerima", "jumlahTerkirim", "jumlahGagal",
               "keterangan"]
};
var DB_RELAY = null;
var ROWS_RELAY = {};

function setup() {
  DB_RELAY = null; ROWS_RELAY = {};
  var db = ensureRelayDatabase_();
  Logger.log("WargaKu Relay siap. Spreadsheet: " + db.ss.getUrl());
  return "OK";
}
function doGet() {
  return jsonRelay_({ status: "ok", app: "WargaKu Relay",
    version: RELAY_VERSION });
}
function doPost(e) {
  DB_RELAY = null; ROWS_RELAY = {};
  var req = {};
  try {
    req = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return jsonRelay_({ status: "error", code: "PERMINTAAN_RUSAK",
      message: "Permintaan tidak valid" });
  }
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    return jsonRelay_(handleRelay_(req));
  } catch (err) {
    return jsonRelay_({ status: "error",
      code: err && err.code ? err.code : "RELAY_ERROR",
      message: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}
function jsonRelay_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
function handleRelay_(req) {
  switch (String(req.action || "")) {
    case "ping": return { status: "ok", app: "WargaKu Relay",
      version: RELAY_VERSION };
    case "daftarRT": return daftarRT_(req);
    case "daftarToken": return daftarToken_(req);
    case "cabutToken": return cabutToken_(req);
    case "kirim": return kirim_(req);
  }
  return { status: "error", code: "AKSI_TIDAK_DIKENAL",
    message: "Aksi tidak dikenal" };
}

/* ---------------- database registry ---------------- */
function ensureRelayDatabase_() {
  if (DB_RELAY) return DB_RELAY;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = {};
  Object.keys(SCHEMA_RELAY).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    var headers = SCHEMA_RELAY[name];
    var first = sh.getRange(1, 1, 1, headers.length).getValues()[0];
    if (String(first[0] || "") !== headers[0]) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers]);
      sh.setFrozenRows(1);
    } else {
      headers.forEach(function (h, i) {
        if (String(first[i] || "") !== h) {
          sh.getRange(1, i + 1).setValue(h);
        }
      });
    }
    sheets[name] = sh;
  });
  DB_RELAY = { ss: ss, sheets: sheets };
  return DB_RELAY;
}
function sheetRelay_(name) { return ensureRelayDatabase_().sheets[name]; }
function rowsRelay_(name) {
  if (ROWS_RELAY[name]) return ROWS_RELAY[name];
  var sh = sheetRelay_(name), headers = SCHEMA_RELAY[name];
  var last = sh.getLastRow(), hasil = [];
  if (last >= 2) {
    hasil = sh.getRange(2, 1, last - 1, headers.length).getValues()
      .filter(function (r) { return String(r[0] || "") !== ""; })
      .map(function (r) {
        var o = {};
        headers.forEach(function (h, i) { o[h] = r[i]; });
        return o;
      });
  }
  ROWS_RELAY[name] = hasil;
  return hasil;
}
function appendRelay_(name, obj) {
  var headers = SCHEMA_RELAY[name], sh = sheetRelay_(name);
  var rowNum = sh.getLastRow() + 1;
  sh.getRange(rowNum, 1, 1, headers.length).setValues([
    headers.map(function (h) {
      var v = obj[h];
      return v === undefined || v === null ? "" : v;
    })]);
  delete ROWS_RELAY[name];
  return obj;
}
function updateRowRelay_(name, idValue, patch) {
  var sh = sheetRelay_(name), headers = SCHEMA_RELAY[name];
  var last = sh.getLastRow();
  if (last < 2) return false;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(idValue)) {
      var rowNum = i + 2;
      var row = sh.getRange(rowNum, 1, 1, headers.length)
        .getValues()[0];
      Object.keys(patch).forEach(function (k) {
        var col = headers.indexOf(k);
        if (col >= 0) row[col] = patch[k];
      });
      sh.getRange(rowNum, 1, 1, headers.length).setValues([row]);
      delete ROWS_RELAY[name];
      return true;
    }
  }
  return false;
}
function uidRelay_() { return Utilities.getUuid(); }
function nowIsoRelay_() { return new Date().toISOString(); }
function sha256HexRelay_(s) {
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
  return bytes.map(function (b) {
    var v = b < 0 ? b + 256 : b;
    return ("0" + v.toString(16)).slice(-2);
  }).join("");
}
function errorRelay_(code, message) {
  var err = new Error(message);
  err.code = code;
  return err;
}
function auditKirim_(rtId, judul, menu, penerima, terkirim, gagal,
                     keterangan) {
  appendRelay_("AuditKirim", { id: uidRelay_(),
    timestamp: nowIsoRelay_(), rtId: rtId,
    judul: String(judul || "").slice(0, 160),
    menu: String(menu || ""), jumlahPenerima: penerima,
    jumlahTerkirim: terkirim, jumlahGagal: gagal,
    keterangan: String(keterangan || "").slice(0, 300) });
}

/* ---------------- autentikasi RT ---------------- */
function rtRow_(rtId) {
  return rowsRelay_("RT").filter(function (r) {
    return String(r.rtId) === String(rtId); })[0] || null;
}
function cekKunciRT_(req) {
  var rtId = String(req.rtId || "").trim();
  if (!rtId) throw errorRelay_("RT_KOSONG", "rtId wajib diisi");
  var rt = rtRow_(rtId);
  if (!rt) {
    throw errorRelay_("RT_TIDAK_TERDAFTAR",
      "RT ini belum terdaftar di relay");
  }
  if (String(rt.aktif) !== "1") {
    throw errorRelay_("RT_NONAKTIF", "RT ini dinonaktifkan di relay");
  }
  var kunci = String(req.kunci || "");
  if (!kunci || sha256HexRelay_(kunci) !== String(rt.kunciHash)) {
    throw errorRelay_("KUNCI_SALAH", "Kunci RT salah");
  }
  return rt;
}
function daftarRT_(req) {
  var rtId = String(req.rtId || "").trim();
  var kunci = String(req.kunci || "");
  if (!rtId) throw errorRelay_("RT_KOSONG", "rtId wajib diisi");
  if (kunci.length < 16) {
    throw errorRelay_("KUNCI_LEMAH",
      "Kunci RT harus acak dan minimal 16 karakter");
  }
  var namaWilayah = String(req.namaWilayah || "").trim()
    .slice(0, 120);
  var kunciHash = sha256HexRelay_(kunci);
  var rt = rtRow_(rtId), now = nowIsoRelay_();
  if (rt) {
    if (String(rt.kunciHash) !== kunciHash) {
      throw errorRelay_("KUNCI_SALAH",
        "rtId sudah terdaftar dengan kunci lain");
    }
    updateRowRelay_("RT", rtId, {
      namaWilayah: namaWilayah || rt.namaWilayah,
      aktif: "1", updatedAt: now });
    return { status: "ok", rtId: rtId, terdaftar: true,
      baru: false };
  }
  appendRelay_("RT", { rtId: rtId, namaWilayah: namaWilayah,
    kunciHash: kunciHash, aktif: "1", createdAt: now,
    updatedAt: now, rateWindowStart: "", rateKirimCount: 0,
    rateHari: "", ratePenerimaCount: 0 });
  return { status: "ok", rtId: rtId, terdaftar: true, baru: true };
}

/* ---------------- token perangkat ---------------- */
function daftarToken_(req) {
  var rt = cekKunciRT_(req);
  var tokens = Array.isArray(req.tokens) ? req.tokens : [];
  if (tokens.length > 1000) {
    throw errorRelay_("TOKEN_TERLALU_BANYAK",
      "Maksimal 1000 token per sinkronisasi");
  }
  var now = nowIsoRelay_(), terdaftar = 0;
  tokens.forEach(function (t) {
    var wargaId = String((t && t.wargaId) || "").trim();
    var token = String((t && t.token) || "").trim();
    if (!wargaId || !token) return;
    // Unik per (rtId, token): HP yang sama boleh terdaftar di
    // beberapa RT sekaligus; baris RT lain tidak boleh dicuri/
    // dipindah oleh pendaftaran RT ini.
    var samaToken = rowsRelay_("Token").filter(function (x) {
      return String(x.rtId) === String(rt.rtId) &&
        String(x.token) === token; })[0];
    // Satu warga satu token aktif per RT: token lama warga ini
    // dinonaktifkan (HP ganti / token FCM berputar).
    rowsRelay_("Token").forEach(function (x) {
      if (String(x.rtId) === String(rt.rtId) &&
          String(x.wargaId) === wargaId &&
          String(x.token) !== token && String(x.aktif) === "1") {
        updateRowRelay_("Token", x.id,
          { aktif: "0", updatedAt: now });
      }
    });
    if (samaToken) {
      // Token sama di RT ini bisa berpindah warga (HP dipakai
      // bergantian): ikat ulang ke warga pendaftar. Baris dobel
      // (rtId,token) lain dinonaktifkan agar tidak push dobel.
      rowsRelay_("Token").forEach(function (x) {
        if (x.id !== samaToken.id &&
            String(x.rtId) === String(rt.rtId) &&
            String(x.token) === token &&
            String(x.aktif) === "1") {
          updateRowRelay_("Token", x.id,
            { aktif: "0", updatedAt: now });
        }
      });
      updateRowRelay_("Token", samaToken.id, {
        rtId: rt.rtId, wargaId: wargaId,
        platform: String((t && t.platform) || "android"),
        aktif: "1", updatedAt: now });
    } else {
      appendRelay_("Token", { id: uidRelay_(), rtId: rt.rtId,
        wargaId: wargaId, token: token,
        platform: String((t && t.platform) || "android"),
        aktif: "1", updatedAt: now });
    }
    terdaftar++;
  });
  return { status: "ok", terdaftar: terdaftar };
}
function cabutToken_(req) {
  var rt = cekKunciRT_(req);
  var wargaIds = {}, tokens = {};
  (Array.isArray(req.wargaIds) ? req.wargaIds : [])
    .forEach(function (id) { wargaIds[String(id)] = true; });
  (Array.isArray(req.tokens) ? req.tokens : [])
    .forEach(function (t) { tokens[String(t)] = true; });
  var now = nowIsoRelay_(), dicabut = 0;
  rowsRelay_("Token").forEach(function (x) {
    if (String(x.rtId) !== String(rt.rtId)) return;
    if (String(x.aktif) !== "1") return;
    if (wargaIds[String(x.wargaId)] || tokens[String(x.token)]) {
      updateRowRelay_("Token", x.id,
        { aktif: "0", updatedAt: now });
      dicabut++;
    }
  });
  return { status: "ok", dicabut: dicabut };
}

/* ---------------- kirim push ---------------- */
function hariWibRelay_() {
  try {
    return Utilities.formatDate(new Date(), TIMEZONE_RELAY,
      "yyyy-MM-dd");
  } catch (e) {
    return new Date().toISOString().slice(0, 10);
  }
}
function cekRateLimit_(rt, jumlahPenerima, judul, menu) {
  var now = Date.now();
  var windowStart = Date.parse(String(rt.rateWindowStart || ""));
  var kirimCount = Number(rt.rateKirimCount) || 0;
  if (isNaN(windowStart) || now - windowStart >= 3600000) {
    windowStart = now; kirimCount = 0;
  }
  var hari = hariWibRelay_();
  var penerimaCount = String(rt.rateHari) === hari
    ? (Number(rt.ratePenerimaCount) || 0) : 0;
  if (kirimCount >= RATE_KIRIM_PER_JAM ||
      penerimaCount + jumlahPenerima > RATE_PENERIMA_PER_HARI) {
    auditKirim_(rt.rtId, judul, menu, jumlahPenerima, 0,
      jumlahPenerima, "rate limit");
    throw errorRelay_("RATE_LIMIT",
      "Batas kirim relay tercapai (" + RATE_KIRIM_PER_JAM +
      " kirim/jam, " + RATE_PENERIMA_PER_HARI +
      " penerima/hari per RT)");
  }
  updateRowRelay_("RT", rt.rtId, {
    rateWindowStart: new Date(windowStart).toISOString(),
    rateKirimCount: kirimCount + 1, rateHari: hari,
    ratePenerimaCount: penerimaCount + jumlahPenerima,
    updatedAt: nowIsoRelay_() });
}
function kirimFcmSatu_(token, judul, isi, data) {
  var payload = { message: {
    token: token,
    notification: { title: judul, body: isi },
    data: { menu: String(data.menu || ""),
            rtId: String(data.rtId || "") },
    android: { priority: "HIGH",
      notification: { channel_id: "warga_ku" } }
  } };
  var resp = UrlFetchApp.fetch(FCM_ENDPOINT, {
    method: "post", contentType: "application/json",
    headers: { Authorization: "Bearer " +
      ScriptApp.getOAuthToken() },
    payload: JSON.stringify(payload), muteHttpExceptions: true });
  var kode = resp.getResponseCode();
  var teks = resp.getContentText() || "";
  if (kode >= 200 && kode < 300) return { ok: true };
  var tokenMati = /UNREGISTERED/.test(teks) ||
    /not a valid FCM registration token/i.test(teks) ||
    /registration token is not registered/i.test(teks);
  return { ok: false, tokenMati: tokenMati,
    keterangan: "HTTP " + kode + " " + teks.slice(0, 160) };
}
function kirim_(req) {
  var rt = cekKunciRT_(req);
  var judul = String(req.judul || "").trim().slice(0, 160);
  var isi = String(req.isi || "").trim().slice(0, 500);
  if (!judul || !isi) {
    throw errorRelay_("PESAN_KOSONG", "Judul dan isi wajib diisi");
  }
  var penerima = [], lihat = {};
  (Array.isArray(req.penerimaWargaIds)
    ? req.penerimaWargaIds : []).forEach(function (id) {
      id = String(id || "").trim();
      if (id && !lihat[id]) { lihat[id] = true; penerima.push(id); }
    });
  if (!penerima.length) {
    // Tidak ada broadcast: penerima wajib eksplisit.
    throw errorRelay_("PENERIMA_KOSONG",
      "Penerima wajib eksplisit; relay tidak menyediakan broadcast");
  }
  var data = req.data || {};
  var menu = String(data.menu || "").slice(0, 60);
  // Isolasi antar-RT: penerima yang tokennya hanya ada di RT lain
  // menolak seluruh kiriman (fail closed).
  var tokenRows = rowsRelay_("Token");
  var penerimaRTLain = penerima.filter(function (wargaId) {
    var adaDiRTIni = tokenRows.some(function (x) {
      return String(x.rtId) === String(rt.rtId) &&
        String(x.wargaId) === wargaId; });
    var adaDiRTLain = tokenRows.some(function (x) {
      return String(x.rtId) !== String(rt.rtId) &&
        String(x.wargaId) === wargaId; });
    return !adaDiRTIni && adaDiRTLain;
  });
  if (penerimaRTLain.length) {
    auditKirim_(rt.rtId, judul, menu, penerima.length, 0,
      penerima.length, "penerima RT lain ditolak");
    throw errorRelay_("PENERIMA_RT_LAIN",
      "Penerima bukan warga RT ini; kiriman ditolak");
  }
  cekRateLimit_(rt, penerima.length, judul, menu);
  var tokenTerlihat = {};
  var tokenAktif = tokenRows.filter(function (x) {
    if (String(x.rtId) !== String(rt.rtId) ||
        String(x.aktif) !== "1" || !lihat[String(x.wargaId)]) {
      return false;
    }
    // Baris dobel token yang sama: kirim sekali saja.
    if (tokenTerlihat[String(x.token)]) return false;
    tokenTerlihat[String(x.token)] = true;
    return true;
  });
  var terkirim = 0, gagal = 0, tokenMati = 0, keterangan = "";
  tokenAktif.forEach(function (x) {
    var hasil;
    try {
      hasil = kirimFcmSatu_(String(x.token), judul, isi,
        { menu: menu, rtId: rt.rtId });
    } catch (e) {
      hasil = { ok: false, tokenMati: false,
        keterangan: String(e && e.message || e) };
    }
    if (hasil.ok) terkirim++;
    else {
      gagal++;
      if (!keterangan) keterangan = hasil.keterangan || "";
      if (hasil.tokenMati) {
        tokenMati++;
        updateRowRelay_("Token", x.id,
          { aktif: "0", updatedAt: nowIsoRelay_() });
      }
    }
  });
  var tanpaToken = penerima.filter(function (wargaId) {
    return !tokenAktif.some(function (x) {
      return String(x.wargaId) === wargaId; }); }).length;
  auditKirim_(rt.rtId, judul, menu, penerima.length, terkirim,
    gagal + tanpaToken,
    keterangan || (tanpaToken
      ? tanpaToken + " penerima tanpa token aktif" : ""));
  return { status: "ok", terkirim: terkirim, gagal: gagal,
    penerima: penerima.length, tanpaToken: tanpaToken,
    tokenMati: tokenMati };
}
