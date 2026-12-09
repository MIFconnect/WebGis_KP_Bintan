/**
 * Penampung usulan publik WebGIS RDTR (Google Sheets + Apps Script).
 * Cara pasang:
 * 1. Di Google Sheet, buka Ekstensi > Apps Script. Hapus isi Code.gs dan tempel seluruh file ini, lalu simpan.
 * 2. Terapkan > Deployment baru > jenis "Aplikasi web". Jalankan sebagai: Saya. Yang memiliki akses: Siapa saja.
 *    Setiap kali kode diubah: Terapkan > Kelola deployment > ikon pensil > Versi: Versi baru > Terapkan.
 * 3. Salin URL Aplikasi web (berakhiran /exec) ke SHEET_URL di app.js.
 * Lampiran (foto/PDF) disimpan di Google Drive Anda, folder "Lampiran Usulan RDTR", dan bisa dilihat siapa saja yang punya link.
 * Jangan jalankan doPost dari editor: fungsi itu hanya dipanggil oleh WebGIS.
 */
const SHEET = 'Masukan';
const FOLDER = 'Lampiran Usulan RDTR';
const COLS = ['id','waktu','status','jenis','rdtr','rdtrNama','wp','swp','blok','kel','lat','lon','subzonaLama','subzonaUsul','usul','lokasi','alasan','nama','instansi','lampiran'];
const PRIVATE = ['kontak'];
const MAX_FILE = 5 * 1024 * 1024;
const TYPES = ['image/jpeg','image/png','image/webp','application/pdf'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(COLS); sh.setFrozenRows(1); return sh; }
  // tambahkan kolom baru bila header lama belum punya
  const head = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
  const miss = COLS.filter(c => head.indexOf(c) < 0);
  if (miss.length) sh.getRange(1, head.filter(String).length + 1, 1, miss.length).setValues([miss]);
  return sh;
}
function head_(sh) { return sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]; }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet() {
  const sh = sheet_();
  const v = sh.getDataRange().getValues();
  const head = v.shift() || [];
  const items = v.filter(r => r[0]).map(r => {
    const o = {};
    head.forEach((h, i) => { if (h && PRIVATE.indexOf(h) < 0) o[h] = r[i] instanceof Date ? r[i].toISOString() : r[i]; });
    o.lat = Number(o.lat); o.lon = Number(o.lon);
    return o;
  });
  return out_({items: items});
}

function saveFile_(d) {
  if (!d.fileData) return '';
  if (TYPES.indexOf(d.fileType) < 0) throw new Error('format file tidak diizinkan');
  const bytes = Utilities.base64Decode(d.fileData);
  if (bytes.length > MAX_FILE) throw new Error('file lebih dari 5 MB');
  const it = DriveApp.getFoldersByName(FOLDER);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER);
  const name = (d.id || 'usulan') + '_' + String(d.fileName || 'lampiran').replace(/[^\w.\- ]/g, '_').slice(0, 80);
  const f = folder.createFile(Utilities.newBlob(bytes, d.fileType, name));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return f.getUrl();
}

function doPost(e) {
  const raw = (e && e.parameter && e.parameter.data) || (e && e.postData && e.postData.contents);
  if (!raw) return out_({ok: false, error: 'tidak ada data (doPost hanya dipanggil oleh WebGIS)'});
  const d = JSON.parse(raw);
  if (!d.nama || !d.instansi || !d.alasan || String(d.alasan).length < 20 || isNaN(Number(d.lat))) return out_({ok: false, error: 'data tidak lengkap'});
  d.lampiran = saveFile_(d);
  d.status = 'Baru';
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = sheet_();
    const row = head_(sh).map(c => {
      let x = d[c] == null ? '' : d[c];
      if (typeof x === 'object') x = JSON.stringify(x);
      x = String(x).slice(0, 2000);
      return /^[=+\-@]/.test(x) && c !== 'lat' && c !== 'lon' ? "'" + x : x;
    });
    sh.appendRow(row);
    return out_({ok: true});
  } finally { lock.releaseLock(); }
}

/** Jalankan sekali dari editor (pilih fungsi "izinkan" lalu Jalankan) agar Google meminta izin Drive & Sheets. */
function izinkan() { sheet_(); DriveApp.getRootFolder(); }
