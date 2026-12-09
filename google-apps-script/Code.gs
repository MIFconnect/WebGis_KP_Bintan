/**
 * Penampung masukan publik WebGIS RDTR (Google Sheets + Apps Script).
 * Cara pasang:
 * 1. Buat Google Sheet baru, lalu buka Ekstensi > Apps Script. Hapus isi Code.gs dan tempel seluruh file ini.
 * 2. Simpan, lalu Terapkan (Deploy) > Deployment baru > jenis "Aplikasi web".
 *    Jalankan sebagai: Saya. Yang memiliki akses: Siapa saja. Klik Terapkan dan izinkan aksesnya.
 *    Setiap kali kode diubah: Terapkan > Kelola deployment > ikon pensil > Versi: Versi baru > Terapkan.
 * 3. Salin URL Aplikasi web (berakhiran /exec) ke SHEET_URL di app.js.
 * Kolom "kontak" hanya tersimpan di Sheet dan TIDAK ditampilkan ke publik.
 */
const SHEET = 'Masukan';
const COLS = ['id','waktu','status','jenis','rdtr','rdtrNama','wp','swp','blok','kel','lat','lon','subzonaLama','subzonaUsul','usul','lokasi','alasan','nama','kontak'];
const PRIVATE = ['kontak'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(COLS); sh.setFrozenRows(1); }
  return sh;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet() {
  const v = sheet_().getDataRange().getValues();
  const head = v.shift() || [];
  const items = v.filter(r => r[0]).map(r => {
    const o = {};
    head.forEach((h, i) => { if (PRIVATE.indexOf(h) < 0) o[h] = r[i] instanceof Date ? r[i].toISOString() : r[i]; });
    o.lat = Number(o.lat); o.lon = Number(o.lon);
    return o;
  });
  return out_({items: items});
}

function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const raw = (e && e.parameter && e.parameter.data) || (e && e.postData && e.postData.contents);
    if (!raw) return out_({ok: false, error: 'tidak ada data (jangan jalankan doPost dari editor; kirim lewat WebGIS)'});
    const d = JSON.parse(raw);
    if (!d.nama || !d.alasan || isNaN(Number(d.lat))) return out_({ok: false, error: 'data tidak lengkap'});
    const row = COLS.map(c => { let x = d[c] == null ? '' : d[c]; if (typeof x === 'object') x = JSON.stringify(x); x = String(x).slice(0, 2000); return /^[=+\-@]/.test(x) && c !== 'lat' && c !== 'lon' ? "'" + x : x; });
    row[COLS.indexOf('status')] = 'Baru';
    sheet_().appendRow(row);
    return out_({ok: true});
  } finally { lock.releaseLock(); }
}
