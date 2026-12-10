/* WebGIS RDTR Interaktif
 * Ubah bagian KONFIGURASI di bawah untuk menyesuaikan dengan data RDTR wilayah Anda.
 * Daftar RDTR ada di data/catalog.js; tiap wilayah punya file data/rdtr-<id>.js (data contoh fiktif). Pengguna juga bisa memuat GeoJSON/Shapefile .zip lewat panel Data.
 */
{
// ================= KONFIGURASI =================
// Nama kolom atribut yang dicari otomatis (tidak peka huruf besar/kecil, tanda _ diabaikan).
const FIELD_CANDIDATES = {
  kodszn: ['KODSZN','KODESUBZONA','KDSUBZONA','KDSZN','SUBZONA','KODESZN'],
  namszn: ['NAMSZN','NAMASUBZONA','NMSZN','NAMSUBZONA'],
  kodzon: ['KODZON','KODEZONA','KDZONA','KDZON','ZONA'],
  namzon: ['NAMZON','NAMAZONA','NMZON','NAMZONA'],
  jns:    ['JNSRPR','JENISPOLARUANG','JNSPOLA','POLARUANG','JENIS'],
  wp:     ['KODWP','WP','KODEWP'],
  kec:    ['WADMKC','KECAMATAN','KEC'],
  sbl:    ['KODSBL','SUBBLOK','KODESUBBLOK'],
  khs:    ['KTNKHS','KETENTUANKHUSUS','TPZ'],
  swp:    ['KODSWP','SWP','KODESWP'],
  blok:   ['KODBLK','KODEBLOK','BLOK','NOBLOK'],
  kel:    ['WADMKD','KELURAHAN','DESA','NAMKEL','KEL'],
  kdb:    ['KDB','KDBMAX'],
  klb:    ['KLB','KLBMAX'],
  kdh:    ['KDH','KDHMIN'],
  ktb:    ['KTB'],
  tinggi: ['TINGGI','KETINGGIAN','TB','JMLLANTAI','MAXLANTAI','LANTAI']
};
const FIELD_LABELS = {kodzon:'Kode Zona',namzon:'Nama Zona',kodszn:'Kode Subzona',namszn:'Nama Subzona',jns:'Jenis Rencana Pola Ruang',
  wp:'Kode WP',swp:'Kode SWP',blok:'Kode Blok',sbl:'Kode Sub-Blok',kel:'Desa/Kelurahan',kec:'Kecamatan',khs:'Ketentuan khusus',kdb:'KDB maks. (%)',klb:'KLB maks.',kdh:'KDH min. (%)',ktb:'KTB maks. (%)',tinggi:'Ketinggian maks. (lantai)'};

// Warna per kode subzona (dipakai juga untuk awalan kode: "R-4" memakai warna "R" jika tidak ada).
const COLORS = {
  'R-1':'#f5c842','R-2':'#f8d96b','R-3':'#fbe79c','R':'#f8d96b',
  'K-1':'#e8504a','K-2':'#f07a6f','K-3':'#f6a397','K':'#f07a6f',
  'KT':'#f59e5b','KPI':'#a0695a','I':'#a0695a',
  'SPU-1':'#7d4fb3','SPU-2':'#8e63c2','SPU-3':'#a07ad0','SPU-4':'#b893dc','SPU-5':'#cdb0e8','SPU':'#a07ad0',
  'RTH-1':'#2f8f3a','RTH-2':'#4caf50','RTH-3':'#66bb6a','RTH-4':'#7ccf6a','RTH-5':'#9adf86','RTH-6':'#b4e8a2','RTH-7':'#8fbc8f','RTH-8':'#6fdc7a','RTH':'#7ccf6a',
  'BJ':'#f4c6c3','BA':'#9fd3f0','TR':'#b5b5b5','HK':'#6b7f3a','PL':'#d9d9d9','PL-3':'#6fa8dc','PL-4':'#3d85a6','PL-6':'#c9a27e','PP':'#8c6d46','PTL':'#ffb000',
  'HL':'#2d6a1f','EM':'#2a9d8f','PS':'#9cc59a','HPT':'#a3c585','HP':'#7fa65a','HPK':'#c3d9a5','P-1':'#e6f5a3','P-2':'#cfe8a0','P-3':'#a9d18e','P-4':'#f2dfb0','W':'#f28cc8','R-4':'#fff0b8','R-5':'#fff7d9'
};

// Matriks ITBX diambil dari data tiap RDTR (meta.itbx). I = Diizinkan, T = Terbatas, B = Bersyarat, X = Tidak diizinkan.
const ITBX_NAMES = {I:'Diizinkan',T:'Terbatas',B:'Bersyarat',X:'Tidak diizinkan',N:'Tidak ada ketentuan'};
const ITBX_COLORS = {I:'#2e8b57',T:'#d4a017',B:'#e07b24',X:'#c0392b',N:'#c4ccd4'};

// Tempat menyimpan masukan. Di pratinjau Claude memakai database bersama; di hosting sendiri memakai localStorage browser.
// Untuk mengumpulkan masukan secara terpusat di hosting sendiri (mis. GitHub Pages), isi SHEET_URL dengan
// URL Web App Google Apps Script (lihat google-apps-script/Code.gs). Kosongkan untuk memakai localStorage.
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbzWtiyPLEkY781GwHQwxJiabZJw6cRSh58MURYw4H2QwlIEOu0qcZdG_fwiW5SK5nHU/exec';
const BASEMAPS = [
  // Basemap pertama = basemap awal saat halaman dibuka
  {id:'sat',name:'Citra satelit (Esri)',url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',attr:'Tiles &copy; Esri, Maxar, Earthstar Geographics',max:19},
  {id:'osm',name:'OpenStreetMap',url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',attr:'&copy; OpenStreetMap contributors',max:19},
  {id:'topo',name:'Peta topografi (Esri)',url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',attr:'Tiles &copy; Esri',max:19},
  {id:'none',name:'Tanpa basemap'}
];
// ================ AKHIR KONFIGURASI ================

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g,'');
const EMPTY = {type:'FeatureCollection', features:[]};
const CATALOG = window.RDTR_CATALOG || [];
let S = {pola:EMPTY, batas:EMPTY, transport:EMPTY, telekom:EMPTY, sda:EMPTY, pusat:EMPTY}, curId = '', swp = '';
const uploads = {};

let picking = false, lastClick = null;
let pola = EMPTY, fmap = {}, mode = 'pola', intParam = '', kegIdx = -1, hidden = new Set(), selected = null;
const ops = {pola:.75, batas:1, transport:1, telekom:1, sda:1, pusat:1};

function detectFields(fc){
  const keys = Object.keys(fc.features[0]?.properties || {});
  const m = {};
  for (const [k, cands] of Object.entries(FIELD_CANDIDATES)) {
    m[k] = keys.find(p => cands.includes(norm(p))) || '';
  }
  return m;
}
const val = (f, k) => fmap[k] ? f.properties[fmap[k]] : undefined;
const code = f => String(val(f,'kodszn') ?? val(f,'kodzon') ?? '').trim();
function colorOf(c){
  if (COLORS[c]) return COLORS[c];
  const pre = c.split(/[-.\s]/)[0];
  if (COLORS[pre]) return COLORS[pre];
  let h = 0; for (const ch of c) h = (h*31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h},55%,68%)`;
}
let IT = null;
function itbxRaw(c, i){ if (!IT || i < 0) return null; const j = IT.cols.indexOf(c); return j < 0 ? null : IT.vals[i][j]; }
function itbxCat(v){ if (!v || v === '-') return 'N'; if (v === 'I' || v === 'X') return v; return /B/.test(v) ? 'B' : 'T'; }
function itbxOf(c, i){ return itbxCat(itbxRaw(c, i)); }
function legendHtml(codes){
  const L = IT?.legend || {};
  const ks = [...new Set(codes.flatMap(v => (v || '').split(',')).filter(k => k && L[k] && k !== 'I' && k !== 'X'))].sort();
  return ks.length ? `<dl style="margin-top:8px">${ks.map(k => `<dt>${esc(k)}</dt><dd>${esc(L[k])}</dd>`).join('')}</dl>` : '';
}

// ---------- Peta ----------
// Pola ruang digambar di kanvas tersendiri (pane polaPane) dengan warna penuh;
// transparansi diatur lewat opacity pane, sehingga tidak muncul garis putih/sambungan antar-poligon.
// Layer lain memakai SVG agar klik tetap tembus ke kanvas pola.
const map = L.map('map', {zoomControl:false, renderer:L.svg({padding:.3}), minZoom:3, maxZoom:20});
map.createPane('polaPane').style.zIndex = 350;
map.getPane('polaPane').style.opacity = ops.pola;
const canvas = L.canvas({padding:.3, pane:'polaPane'});
map.createPane('batasPane').style.zIndex = 450;
const batasSvg = L.svg({padding:.3, pane:'batasPane'});
L.control.scale({imperial:false, position:'bottomright'}).addTo(map);

let tiles = null, tileOk = false, tileErr = 0, warned = false, bmId = BASEMAPS[0].id;
function setBasemap(id){
  bmId = id;
  if (tiles) map.removeLayer(tiles);
  tiles = null;
  const b = BASEMAPS.find(x => x.id === id);
  $('map').classList.toggle('blank', id === 'none');
  if (b.url) {
    tileOk = false; tileErr = 0;
    tiles = L.tileLayer(b.url, {attribution:b.attr, maxZoom:20, maxNativeZoom:b.max, subdomains:'abcd'}).addTo(map);
    tiles.on('tileload', () => tileOk = true);
    tiles.on('tileerror', () => {
      if (++tileErr > 4 && !tileOk && !warned) {
        warned = true;
        $('map').classList.add('blank');
        toast('Basemap online tidak bisa dimuat di jendela ini. Data RDTR tetap tampil. Buka index.html dari server/hosting Anda untuk melihat basemap.', 7000);
      }
    });
  }
  renderBm();
}
function renderBm(){
  $('bmPanel').innerHTML = BASEMAPS.map(b => `<button data-bm="${b.id}" aria-pressed="${b.id===bmId}">${esc(b.name)}</button>`).join('');
}
$('bmPanel').addEventListener('click', e => { const b = e.target.closest('[data-bm]'); if (b) { setBasemap(b.dataset.bm); } });
$('bmBtn').onclick = () => { const p = $('bmPanel'); p.hidden = !p.hidden; $('bmBtn').setAttribute('aria-pressed', !p.hidden); };

// Pola ruang
const RAMPS = {KDB:['#fff3d1','#fdd49e','#fc8d59','#d7301f','#7f0000'],KLB:['#fff3d1','#fdd49e','#fc8d59','#d7301f','#7f0000'],
  TINGGI:['#f1eef6','#bdc9e1','#74a9cf','#2b8cbe','#045a8d'],KDH:['#edf8e9','#bae4b3','#74c476','#31a354','#006d2c']};
const IKEY = {KDB:'kdb',KLB:'klb',KDH:'kdh',TINGGI:'tinggi'};
let breaks = [];
function intVal(f){ const v = parseFloat(val(f, IKEY[intParam])); return isNaN(v) ? null : v; }
function computeBreaks(){
  const vs = [...new Set(pola.features.map(intVal).filter(v => v !== null && v > 0))].sort((a,b) => a-b);
  if (!vs.length) { breaks = []; return; }
  const n = Math.min(5, vs.length);
  breaks = Array.from({length:n}, (_, i) => vs[Math.floor((i+1) * vs.length / n) - 1]);
}
function fillOf(f){
  const c = code(f);
  if (mode === 'int' && intParam) {
    const v = intVal(f);
    if (v === null || v <= 0) return '#d5dbe1';
    const i = breaks.findIndex(b => v <= b);
    return RAMPS[intParam][Math.max(0, i < 0 ? breaks.length-1 : i) + (5 - breaks.length)];
  }
  if (mode === 'keg' && kegIdx >= 0) return ITBX_COLORS[itbxOf(c, kegIdx)];
  return colorOf(c);
}
function polaStyle(f){
  if (hidden.has(code(f))) return {stroke:false, fill:false};
  if (swp && String(val(f,'swp')) !== swp) return {renderer:canvas, color:'#c9d1d9', weight:1, opacity:1, fillColor:'#c9d1d9', fillOpacity:1};
  const fc = fillOf(f);
  // garis tepi berwarna sama dengan isian menutup celah antialias antar-poligon
  return {renderer:canvas, color:fc, weight:1, opacity:1, fillColor:fc, fillOpacity:1};
}
let polaLayer, labelLayer = L.layerGroup();
function buildPola(){
  if (polaLayer) map.removeLayer(polaLayer);
  labelLayer.clearLayers();
  polaLayer = L.geoJSON(pola, {style:polaStyle, renderer:canvas, onEachFeature:(f, l) => {
    l.on('click', e => { if (hidden.has(code(f)) || measuring || picking) return; lastClick = e.latlng; select(f, l); });
  }});
  if (layerOn.pola) { polaLayer.addTo(map); hl.bringToFront(); }
  polaLayer.eachLayer(l => {
    const c = code(l.feature);
    if (!c || ['BJ','BA','RTH-8'].includes(c) || (swp && String(val(l.feature,'swp')) !== swp)) return;
    const b = l.getBounds(), sz = map.distance(b.getSouthWest(), b.getNorthEast());
    if (sz < 40) return;
    let p; try { p = l.getCenter(); } catch { p = b.getCenter(); }
    labelLayer.addLayer(L.marker(p, {interactive:false, keyboard:false, icon:L.divIcon({className:'zlab', html:esc(c)})}));
  });
  updateLabels();
}
function restyle(){ polaLayer && polaLayer.setStyle(polaStyle); }
function updateLabels(){
  const show = layerOn.pola && map.getZoom() >= 17 && mode === 'pola';
  if (show && !map.hasLayer(labelLayer)) labelLayer.addTo(map);
  if (!show && map.hasLayer(labelLayer)) map.removeLayer(labelLayer);
}
map.on('zoomend', updateLabels);
const blkZoom = () => map.getContainer().classList.toggle('lowzoom', map.getZoom() < 12);
map.on('zoomend', blkZoom); map.whenReady(blkZoom);

// Struktur ruang dan batas
const PT = (color, r=6) => (f, ll) => L.circleMarker(ll, {radius:r, color:'#fff', weight:2, fillColor:color, fillOpacity:1});
const STRUK_DEF = [
  {id:'transport', name:'Rencana Jaringan Transportasi', color:'#c0392b'},
  {id:'telekom', name:'Rencana Jaringan Telekomunikasi', color:'#8e44ad', dash:'2 6'},
  {id:'energi', name:'Rencana Jaringan Energi', color:'#e67e22', dash:'8 4'},
  {id:'sda', name:'Rencana Jaringan Sumber Daya Air', color:'#1f78b4'},
  {id:'air', name:'Rencana Jaringan Air Minum', color:'#17a2b8', dash:'6 3'},
  {id:'drainase', name:'Rencana Jaringan Drainase', color:'#4fa3d9', dash:'3 4'},
  {id:'limbah', name:'Rencana Jaringan Air Limbah dan B3', color:'#7f6000'},
  {id:'sampah', name:'Rencana Jaringan Persampahan', color:'#6b4f2a'},
  {id:'lain', name:'Rencana Prasarana Lainnya', color:'#5d6d7e', dash:'4 4'},
  {id:'pusat', name:'Rencana Pusat Pelayanan', color:'#16324f'}
];
function jalanW(p){ const s = (p.JENIS || '') + ' ' + (p.KELAS || ''); return /Tol|Arteri/i.test(s) ? 5 : /Kolektor/i.test(s) ? 3.5 : /Lokal/i.test(s) ? 2 : 1.5; }
function strukLayer(def){
  const fc = (window.RDTR_STRUK?.[curId] || []).find(x => x.id === def.id)?.fc || EMPTY;
  if (def.id === 'pusat') return L.geoJSON(fc, {pointToLayer:(f, ll) => L.circleMarker(ll, {radius:/Kota|PPK/i.test(f.properties.JENIS || f.properties.NAMA) ? 12 : 8, color:def.color, weight:3, fillColor:'#fff', fillOpacity:.9, opacity:ops[def.id]}), onEachFeature:tipStruct});
  return L.geoJSON(fc, {style:f => ({color:def.color, weight:def.id === 'transport' ? jalanW(f.properties) : 2.5, dashArray:def.dash || null, opacity:ops[def.id]}), pointToLayer:PT(def.color, 6), onEachFeature:tipStruct});
}
const LYR = {
  batas: () => {
    const fc = S.batas || EMPTY, g = L.layerGroup();
    const poly = {type:'FeatureCollection', features:fc.features.filter(f => (f.properties.LEVEL || 'blok') === 'blok')};
    const swpL = {type:'FeatureCollection', features:fc.features.filter(f => f.properties.LEVEL === 'swp')};
    // batas blok: garis putus-putus tipis, tooltip berisi blok, SWP dan desa/kelurahan
    L.geoJSON(poly, {renderer:batasSvg, style:{color:'#16324f', weight:1.4, dashArray:'5 4', fill:false, opacity:.9},
      onEachFeature:(f,l) => { const p = f.properties; l.bindTooltip(`<b>Blok ${esc(p.KODBLK || '-')}</b>${p.KODSWP ? ' · ' + esc(p.KODSWP) : ''}<br>${esc(p.NAMA || '')}${p.KECAMATAN ? ', ' + esc(p.KECAMATAN) : ''}${p.LUASHA ? '<br>' + Number(p.LUASHA).toLocaleString('id-ID') + ' ha' : ''}`, {sticky:true}); }}).addTo(g);
    // batas SWP: garis tegas
    // garis putih di bawahnya agar tetap terlihat di atas citra satelit
    L.geoJSON(swpL, {renderer:batasSvg, interactive:false, style:{color:'#ffffff', weight:6, opacity:.85}}).addTo(g);
    L.geoJSON(swpL, {renderer:batasSvg, interactive:false, style:{color:'#0b1f33', weight:3.2, opacity:1}}).addTo(g);
    // label kode blok
    fc.features.filter(f => f.properties.LEVEL === 'label').forEach(f => {
      const [x, y] = f.geometry.coordinates;
      L.marker([y, x], {pane:'batasPane', interactive:false, keyboard:false,
        icon:L.divIcon({className:'blk-lbl', html:`<span>${esc(f.properties.KODBLK)}</span>`, iconSize:null})}).addTo(g);
    });
    return g;
  }
};
STRUK_DEF.forEach(d => { LYR[d.id] = () => strukLayer(d); ops[d.id] = 1; });
function tipStruct(f, l){
  const p = f.properties;
  l.bindTooltip(`<b>${esc(p.NAMA)}</b><br>${esc([p.KELAS, p.JENIS !== p.NAMA ? p.JENIS : '', p.STATUS].filter(Boolean).join(' · '))}${p.KET ? '<br>' + esc(p.KET) : ''}`, {sticky:true});
}
const layers = {};
const layerOn = {pola:true, batas:true};
STRUK_DEF.forEach(d => layerOn[d.id] = false);
function setLayer(id, on){
  layerOn[id] = on;
  if (id === 'pola') { on ? polaLayer.addTo(map) : map.removeLayer(polaLayer); updateLabels(); return; }
  if (on && STRUK_DEF.some(d => d.id === id) && !window.RDTR_STRUK?.[curId]) {
    const c = CATALOG.find(x => x.id === curId);
    if (c?.struktur) { toast('Memuat data struktur ruang ...', 2500); loadScript(c.struktur).then(() => { if (layerOn[id]) { if (layers[id]) map.removeLayer(layers[id]); layers[id] = LYR[id](); layers[id].addTo(map); } }).catch(() => toast('Gagal memuat ' + c.struktur)); return; }
  }
  if (!layers[id]) layers[id] = LYR[id]();
  on ? layers[id].addTo(map) : map.removeLayer(layers[id]);
}
function setOpacity(id, v){
  ops[id] = v;
  if (id === 'pola') { map.getPane('polaPane').style.opacity = v; return; }
  if (id === 'batas') { map.getPane('batasPane').style.opacity = v; return; }
  if (layers[id]) layers[id].eachLayer(l => l.setStyle({opacity:v, fillOpacity:l instanceof L.CircleMarker ? v : 0}));
}

// ---------- Panel layer ----------
const TREE = [
  {id:'pola', name:'Rencana Pola Ruang RDTR'},
  {id:'batas', name:'Batas SWP dan Blok'},
  {group:'Rencana Struktur Ruang', items:STRUK_DEF}
];
const lyrRow = (it, sub) => `<div class="${sub ? 'sub' : ''}" style="margin-top:${sub ? 8 : 0}px">
  <label><input type="checkbox" data-l="${it.id}" ${layerOn[it.id] ? 'checked' : ''}> ${esc(it.name)}</label>
  <div class="op"><input type="range" min="0" max="100" value="${ops[it.id]*100}" data-o="${it.id}" aria-label="Transparansi ${esc(it.name)}"><span>${Math.round(ops[it.id]*100)}%</span></div></div>`;
$('layerList').innerHTML = TREE.map(t => t.group
  ? `<div class="lyr"><label><input type="checkbox" data-g="1"> ${esc(t.group)}</label>${t.items.map(i => lyrRow(i, true)).join('')}</div>`
  : `<div class="lyr">${lyrRow(t)}</div>`).join('');
$('layerList').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.l) setLayer(t.dataset.l, t.checked);
  if (t.dataset.g) t.closest('.lyr').querySelectorAll('[data-l]').forEach(c => { c.checked = t.checked; setLayer(c.dataset.l, t.checked); });
  if (t.dataset.l && t.closest('.sub')) { const g = t.closest('.lyr'); g.querySelector('[data-g]').checked = [...g.querySelectorAll('[data-l]')].some(c => c.checked); }
});
$('layerList').addEventListener('input', e => {
  const t = e.target; if (!t.dataset.o) return;
  t.nextElementSibling.textContent = t.value + '%';
  setOpacity(t.dataset.o, t.value / 100);
});

function renderLegend(){
  const cnt = {}, name = {};
  pola.features.forEach(f => { const c = code(f); cnt[c] = (cnt[c] || 0) + 1; name[c] = val(f,'namszn') || val(f,'namzon') || ''; });
  const codes = Object.keys(cnt).sort((a, b) => a.localeCompare(b, 'id', {numeric:true}));
  $('legend').innerHTML = codes.map(c => `<button class="lg ${hidden.has(c) ? 'off' : ''}" data-c="${esc(c)}"><span class="sw" style="background:${colorOf(c)}"></span><b>${esc(c || '(kosong)')}</b>${esc(name[c])}<em>${cnt[c]}</em></button>`).join('');
}
$('legend').addEventListener('click', e => {
  const b = e.target.closest('[data-c]'); if (!b) return;
  const c = b.dataset.c; hidden.has(c) ? hidden.delete(c) : hidden.add(c);
  b.classList.toggle('off'); restyle();
});

// ---------- Tab ----------
document.querySelector('.tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  ['data','int','keg','msk'].forEach(t => $('pane-' + t).hidden = t !== b.dataset.tab);
  mode = b.dataset.tab === 'int' ? 'int' : b.dataset.tab === 'keg' ? 'keg' : 'pola';
  restyle(); updateLabels();
});
$('intSel').onchange = e => { intParam = e.target.value; computeBreaks(); renderIntLegend(); restyle(); };
function renderIntLegend(){
  if (!intParam) { $('intLegend').innerHTML = ''; return; }
  const r = RAMPS[intParam], off = 5 - breaks.length;
  if (!breaks.length) { $('intLegend').innerHTML = '<p class="note">Kolom intensitas tidak ditemukan di data ini.</p>'; return; }
  const fmt = v => intParam === 'KLB' ? v.toFixed(1) : Math.round(v);
  $('intLegend').innerHTML = breaks.map((b, i) => `<div class="lg"><span class="sw" style="background:${r[i+off]}"></span>${i ? '&gt; ' + fmt(breaks[i-1]) + ' sampai ' : 'sampai '}${fmt(b)}</div>`).join('')
    + '<div class="lg"><span class="sw" style="background:#d5dbe1"></span>Tidak berlaku (jalan, air, jalur hijau)</div>';
}
function renderActs(){
  if (!IT) { $('acts').innerHTML = '<p class="note" style="padding:8px">RDTR ini belum memiliki tabel ITBX.</p>'; return; }
  const q = $('kegQ').value.toLowerCase().trim();
  const hits = []; for (let i = 0; i < IT.rows.length && hits.length < 120; i++) { const r = IT.rows[i]; if (!q || r[1].toLowerCase().includes(q) || r[0].startsWith(q)) hits.push(i); }
  $('acts').innerHTML = hits.map(i => `<button data-k="${i}" aria-pressed="${i===kegIdx}"><small style="opacity:.7">${esc(IT.rows[i][0])}</small> ${esc(IT.rows[i][1])}</button>`).join('') || '<p class="note" style="padding:8px">Tidak ada kegiatan yang cocok.</p>';
  $('kegN').textContent = `${IT.rows.length.toLocaleString('id-ID')} kegiatan (KBLI) di tabel ITBX. ${q ? 'Hasil pencarian: ' + hits.length + (hits.length >= 120 ? '+' : '') : 'Ketik nama kegiatan atau kode KBLI.'}`;
}
$('kegQ').oninput = renderActs;
$('acts').addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if (!b) return;
  kegIdx = +b.dataset.k; renderActs(); restyle();
  const cnt = {I:0,T:0,B:0,X:0,N:0};
  pola.features.forEach(f => cnt[itbxOf(code(f), kegIdx)]++);
  $('kegLegend').innerHTML = `<p class="note" style="margin:0 0 4px"><b>${esc(IT.rows[kegIdx][1])}</b> (KBLI ${esc(IT.rows[kegIdx][0])})</p>` + Object.keys(cnt).map(k => `<div class="lg"><span class="itbx ${k}">${k === 'N' ? '–' : k}</span>${ITBX_NAMES[k]}<em>${cnt[k]} zona</em></div>`).join('')
    + `<details style="margin-top:8px"><summary class="note" style="cursor:pointer">Ketentuan per subzona</summary><dl>${(NM => IT.cols.map((c, j) => `<dt>${esc(c)}${NM[c] ? `<br><small style="font-weight:500;color:var(--mute)">${esc(NM[c])}</small>` : ''}</dt><dd><span class="itbx ${itbxCat(IT.vals[kegIdx][j])}" style="width:auto;padding:0 6px">${esc(IT.vals[kegIdx][j])}</span></dd>`).join(''))(szName())}</dl>${legendHtml(IT.vals[kegIdx])}</details>`;
});

// ---------- Info zona ----------
const hl = L.geoJSON(null, {style:{color:'#e4572e', weight:4, fill:false}, interactive:false}).addTo(map);
let itab = 'a';
function select(f){
  selected = f; hl.clearLayers(); hl.addData(f);
  $('info').hidden = false; $('iTitle').textContent = 'Rencana Pola Ruang RDTR'; renderInfo();
}
function renderInfo(){
  const f = selected; if (!f) return;
  document.querySelectorAll('.itabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.it === itab));
  const c = code(f);
  if (itab === 'a') {
    const keys = ['kodzon','namzon','kodszn','namszn','jns','wp','swp','blok','sbl','kel','kec','khs'].filter(k => fmap[k] && val(f,k) !== '' && val(f,k) != null);
    const used = new Set(Object.values(fmap));
    const rest = Object.entries(f.properties).filter(([k]) => !used.has(k));
    $('iBody').innerHTML = `<dl>${keys.map(k => `<dt>${FIELD_LABELS[k]}</dt><dd>${esc(val(f,k))}</dd>`).join('')}</dl>`
      + (rest.length ? `<details style="margin-top:10px"><summary class="note" style="cursor:pointer">Atribut lain (${rest.length})</summary><dl>${rest.map(([k,v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>` : '');
  } else if (itab === 'i') {
    const keys = ['kdb','klb','kdh','ktb','tinggi'].filter(k => fmap[k]);
    const fv = (k, v) => v == null || v === '' ? 'Tidak ditetapkan' : (k === 'kdb' || k === 'kdh' ? v + '%' : v);
    const tb = S.meta?.tatabangunan?.[c];
    const fj = ['Arteri Primer','Kolektor','Lokal','Lingkungan'];
    $('iBody').innerHTML = (keys.length ? `<dl>${keys.map(k => `<dt>${FIELD_LABELS[k]}</dt><dd>${esc(fv(k, val(f,k)))}</dd>`).join('')}</dl>` : '<p class="note">Data ini tidak memiliki kolom intensitas.</p>')
      + (tb ? `<h2>Tata bangunan menurut fungsi jalan</h2><div class="scroll"><table class="tb"><thead><tr><th>Fungsi jalan</th><th>Tinggi maks. (m)</th><th>Lantai maks.</th><th>GSB min. (m)</th></tr></thead><tbody>${fj.map((n, i) => `<tr><td>${n}</td><td>${tb.tinggi?.[i] ?? '-'}</td><td>${tb.lantai?.[i] ?? '-'}</td><td style="white-space:nowrap">${esc(tb.gsb?.[i] ?? '-')}</td></tr>`).join('')}</tbody></table></div><dl style="margin-top:8px"><dt>Jarak bebas samping min.</dt><dd>${tb.samping != null ? esc(tb.samping) + ' m' : '-'}</dd><dt>Jarak bebas belakang min.</dt><dd>${tb.belakang != null ? esc(tb.belakang) + ' m' : '-'}</dd></dl><p class="note" style="margin:4px 0 0">Rumija = ruang milik jalan. "½ rumija + 1" = setengah lebar rumija ditambah 1 m.</p>` : '')
      + lampButtons();
  } else {
    if (!IT || !IT.cols.includes(c)) { $('iBody').innerHTML = `<p class="note">Belum ada ketentuan kegiatan untuk subzona ${esc(c)} di tabel ITBX RDTR ini.</p>`; return; }
    const j = IT.cols.indexOf(c), cnt = {I:0,T:0,B:0,X:0};
    IT.vals.forEach(v => { const k = itbxCat(v[j]); if (cnt[k] != null) cnt[k]++; });
    $('iBody').innerHTML = `<p class="note">Subzona <b>${esc(c)}</b>: ${cnt.I} diizinkan, ${cnt.T} terbatas, ${cnt.B} bersyarat, ${cnt.X} tidak diizinkan.</p>
      <input class="txt" id="iKegQ" placeholder="Cari kegiatan atau KBLI" aria-label="Cari kegiatan">
      <label class="note" style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" id="iKegX"> Tampilkan juga yang tidak diizinkan</label>
      <div id="iKegList"></div>`;
    const draw = () => {
      const q = $('iKegQ').value.toLowerCase().trim(), showX = $('iKegX').checked, out = [], codes = [];
      for (let i = 0; i < IT.rows.length && out.length < 150; i++) {
        const v = IT.vals[i][j], k = itbxCat(v);
        if (k === 'X' && !showX) continue;
        if (q && !IT.rows[i][1].toLowerCase().includes(q) && !IT.rows[i][0].startsWith(q)) continue;
        codes.push(v);
        out.push(`<div class="krow"><span class="itbx ${k}" style="width:auto;min-width:24px;padding:0 5px">${esc(v)}</span><span><small style="opacity:.7">${esc(IT.rows[i][0])}</small> ${esc(IT.rows[i][1])}</span></div>`);
      }
      $('iKegList').innerHTML = (out.join('') || '<p class="note">Tidak ada kegiatan yang cocok.</p>') + (out.length >= 150 ? '<p class="note">Menampilkan 150 pertama. Persempit dengan pencarian.</p>' : '') + legendHtml(codes);
    };
    $('iKegQ').oninput = draw; $('iKegX').onchange = draw; draw();
  }
}
document.querySelector('.itabs').addEventListener('click', e => { const b = e.target.closest('[data-it]'); if (b) { itab = b.dataset.it; renderInfo(); } });
$('iClose').onclick = () => { $('info').hidden = true; hl.clearLayers(); selected = null; };

// ---------- Koordinat dan pencarian ----------
const fmtLat = v => `${Math.abs(v).toFixed(6)}°${v < 0 ? 'S' : 'N'}`;
const fmtLon = v => `${Math.abs(v).toFixed(6)}°${v < 0 ? 'W' : 'E'}`;
map.on('mousemove', e => { $('cLat').textContent = fmtLat(e.latlng.lat); $('cLon').textContent = fmtLon(e.latlng.lng); });
map.on('click', e => {
  if (measuring) return;
  if (picking) { picking = false; $('map').style.cursor = ''; $('mskMode').textContent = ''; openMsk(e.latlng); return; }
  $('cLat').textContent = fmtLat(e.latlng.lat); $('cLon').textContent = fmtLon(e.latlng.lng);
  $('sInp').value = `${e.latlng.lat.toFixed(7)}, ${e.latlng.lng.toFixed(7)}`;
});
function inRing(pt, ring){
  let ins = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function inGeom(pt, g){
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
  return polys.some(p => inRing(pt, p[0]) && !p.slice(1).some(h => inRing(pt, h)));
}
let pin = null, accC = null;
const findPola = (lat, lon) => pola.features.find(f => inGeom([lon, lat], f.geometry));
async function gotoPoint(lat, lon, opt = {}){
  let f = findPola(lat, lon);
  if (!f) {
    const c = CATALOG.find(c => c.id !== curId && c.bbox && L.latLngBounds(c.bbox).contains([lat, lon]));
    if (c) { await setRdtr(c.id); f = findPola(lat, lon); }
  }
  if (pin) map.removeLayer(pin);
  if (accC) { map.removeLayer(accC); accC = null; }
  if (opt.acc) accC = L.circle([lat, lon], {radius:opt.acc, color:'#1b7fb5', weight:1, fillColor:'#1b7fb5', fillOpacity:.12, interactive:false}).addTo(map);
  pin = L.circleMarker([lat, lon], {radius:8, color:'#fff', weight:3, fillColor:opt.acc ? '#1b7fb5' : '#e4572e', fillOpacity:1}).addTo(map);
  if (opt.label) pin.bindTooltip(esc(opt.label), {direction:'top', offset:[0,-8]}).openTooltip();
  map.setView([lat, lon], Math.max(map.getZoom(), opt.zoom || 17), {animate:false});
  if (f && innerWidth <= 760) map.panBy([0, Math.round(map.getSize().y * .22)], {animate:false});
  lastClick = L.latLng(lat, lon);
  if (f) select(f); else { $('iClose').click(); toast(opt.outMsg || 'Lokasi ini berada di luar wilayah RDTR yang dikonsultasikan.'); }
}
function bintanBox(){
  const b = L.latLngBounds([]); CATALOG.forEach(c => c.bbox && b.extend(c.bbox));
  if (!b.isValid()) return null; const p = b.pad(.25);
  return [p.getWest(), p.getNorth(), p.getEast(), p.getSouth()].map(v => v.toFixed(4)).join(',');
}
let geoSeq = 0;
async function geocode(q, seq){
  const vb = bintanBox();
  const u = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&countrycodes=id&accept-language=id&q=' + encodeURIComponent(q) + (vb ? '&bounded=1&viewbox=' + vb : '');
  const box = $('osmRes'); if (!box) return;
  try {
    const r = await fetch(u, {headers:{'Accept':'application/json'}});
    const js = r.ok ? await r.json() : [];
    if (seq !== geoSeq || !$('osmRes')) return;
    box.innerHTML = js.length ? js.map(x => {
      const parts = String(x.display_name || '').split(',').map(t => t.trim());
      return `<button data-lat="${+x.lat}" data-lon="${+x.lon}" data-lab="${esc(parts[0])}"><b>${esc(parts[0])}</b><small>${esc(parts.slice(1, 4).join(', '))}</small></button>`;
    }).join('') : '<p class="note rnote">Tidak ada alamat yang cocok di OpenStreetMap.</p>';
  } catch {
    if (seq === geoSeq && $('osmRes')) box.innerHTML = '<p class="note rnote">Pencarian alamat online tidak tersedia saat ini.</p>';
  }
}
$('sForm').onsubmit = e => {
  e.preventDefault();
  const q = $('sInp').value.trim(); if (!q) return;
  const nums = q.match(/-?\d+(?:[.,]\d+)?/g);
  if (nums && nums.length === 2 && /^[\s\d.,\-°NSEWnsew]+$/.test(q)) {
    let [a, b] = nums.map(n => parseFloat(n.replace(',', '.')));
    if (/s/i.test(q) && a > 0) a = -a;
    if (Math.abs(a) > 90) [a, b] = [b, a];
    if (Math.abs(a) <= 90 && Math.abs(b) <= 180) { $('sRes').hidden = true; return gotoPoint(a, b); }
  }
  const nq = q.toLowerCase();
  const kels = [...new Set(pola.features.map(f => val(f,'kel')).filter(k => k && String(k).toLowerCase().includes(nq)))].slice(0, 6);
  const bloks = [...new Set(pola.features.map(f => val(f,'blok')).filter(k => k && String(k).toLowerCase().includes(nq)))].slice(0, 6);
  const hits = pola.features.filter(f => ['kodszn','namszn'].some(k => String(val(f,k) ?? '').toLowerCase().includes(nq))).slice(0, 15);
  let h = '';
  if (kels.length || bloks.length || hits.length) {
    h += '<div class="rh">Di peta RDTR ini</div>'
      + kels.map(k => `<button data-kel="${esc(k)}"><b>Desa/Kel. ${esc(k)}</b><small>Perbesar ke wilayah desa</small></button>`).join('')
      + bloks.map(k => `<button data-blok="${esc(k)}"><b>Blok ${esc(k)}</b><small>Perbesar ke blok</small></button>`).join('')
      + hits.map(f => `<button data-i="${pola.features.indexOf(f)}"><b>${esc(code(f))} ${esc(val(f,'namszn') ?? '')}</b><small>Blok ${esc(val(f,'blok') ?? '-')} · ${esc(val(f,'kel') ?? '')}</small></button>`).join('');
  }
  h += '<div class="rh">Alamat dan tempat (OpenStreetMap)</div><div id="osmRes"><p class="note rnote">Mencari ...</p></div>';
  $('sRes').hidden = false; $('sRes').innerHTML = h;
  geocode(q, ++geoSeq);
};
function fitFeatures(fs){
  if (!fs.length) return;
  map.fitBounds(L.geoJSON({type:'FeatureCollection', features:fs}).getBounds(), {maxZoom:17, padding:[40,40]});
  hl.clearLayers(); hl.addData({type:'FeatureCollection', features:fs});
}
$('sRes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $('sRes').hidden = true; $('side').classList.remove('open');
  if (b.dataset.lat) return gotoPoint(+b.dataset.lat, +b.dataset.lon, {label:b.dataset.lab});
  if (b.dataset.kel) { $('iClose').click(); return fitFeatures(pola.features.filter(f => val(f,'kel') === b.dataset.kel)); }
  if (b.dataset.blok) { $('iClose').click(); return fitFeatures(pola.features.filter(f => val(f,'blok') === b.dataset.blok)); }
  if (b.dataset.i == null) return;
  const f = pola.features[+b.dataset.i];
  map.fitBounds(L.geoJSON(f).getBounds(), {maxZoom:18, padding:[60,60]});
  select(f);
});

// ---------- Lokasi saya (GPS) ----------
$('gpsBtn').onclick = () => {
  if (!navigator.geolocation) return toast('Peramban ini tidak mendukung lokasi (GPS).');
  const b = $('gpsBtn'); b.classList.add('busy'); toast('Mencari lokasi Anda ...', 15000);
  navigator.geolocation.getCurrentPosition(p => {
    b.classList.remove('busy'); $('toast').hidden = true;
    const {latitude:la, longitude:lo, accuracy:ac} = p.coords;
    gotoPoint(la, lo, {acc:ac, label:'Lokasi Anda (± ' + Math.round(ac) + ' m)', outMsg:'Lokasi Anda berada di luar wilayah RDTR yang dikonsultasikan.'});
  }, err => {
    b.classList.remove('busy');
    toast(err.code === 1 ? 'Izin lokasi ditolak. Aktifkan izin lokasi untuk situs ini di pengaturan peramban.' : 'Lokasi tidak dapat ditemukan. Pastikan GPS aktif lalu coba lagi.', 6000);
  }, {enableHighAccuracy:true, timeout:15000, maximumAge:30000});
};

// ---------- Kontrol ----------
$('zIn').onclick = () => map.zoomIn();
$('zOut').onclick = () => map.zoomOut();
let homeBounds;
$('home').onclick = () => map.fitBounds(homeBounds);
$('fsBtn').onclick = async () => {
  const on = !(document.fullscreenElement || document.body.classList.contains('fs'));
  try {
    if (on) await document.documentElement.requestFullscreen(); else if (document.fullscreenElement) await document.exitFullscreen();
  } catch {}
  document.body.classList.toggle('fs', on);
  $('fsBtn').setAttribute('aria-pressed', on);
  setTimeout(() => map.invalidateSize(), 120);
};
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) { document.body.classList.remove('fs'); $('fsBtn').setAttribute('aria-pressed', false); setTimeout(() => map.invalidateSize(), 120); }
});
$('menuBtn').onclick = () => $('side').classList.toggle('open');

// ---------- Pengukuran ----------
let measuring = null, mPts = [], mShape = null, mDots = L.layerGroup().addTo(map);
function areaM2(pts){
  const R = 6378137; let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i], p2 = pts[(i+1) % pts.length];
    s += (p2.lng - p1.lng) * Math.PI / 180 * (2 + Math.sin(p1.lat * Math.PI / 180) + Math.sin(p2.lat * Math.PI / 180));
  }
  return Math.abs(s * R * R / 2);
}
const fmtLen = m => m >= 1000 ? (m/1000).toLocaleString('id-ID', {maximumFractionDigits:2}) + ' km' : Math.round(m).toLocaleString('id-ID') + ' m';
const fmtArea = a => a >= 10000 ? (a/10000).toLocaleString('id-ID', {maximumFractionDigits:2}) + ' ha (' + Math.round(a).toLocaleString('id-ID') + ' m²)' : Math.round(a).toLocaleString('id-ID') + ' m²';
function mUpdate(cursor){
  const pts = cursor ? [...mPts, cursor] : mPts;
  if (mShape) map.removeLayer(mShape);
  mShape = null;
  if (pts.length >= 2) mShape = (measuring === 'area' ? L.polygon(pts, {color:'#e4572e', weight:3, fillOpacity:.15, dashArray:'6 4', interactive:false}) : L.polyline(pts, {color:'#e4572e', weight:3, dashArray:'6 4', interactive:false})).addTo(map);
  let len = 0; for (let i = 1; i < pts.length; i++) len += map.distance(pts[i-1], pts[i]);
  $('mTxt').innerHTML = !pts.length ? 'Klik di peta untuk mulai mengukur.' : measuring === 'area'
    ? (pts.length < 3 ? 'Tambahkan titik. Klik dua kali untuk selesai.' : `Luas <b>${fmtArea(areaM2(pts))}</b> · Keliling <b>${fmtLen(len + map.distance(pts[pts.length-1], pts[0]))}</b>`)
    : `Jarak <b>${fmtLen(len)}</b>`;
}
function startMeasure(kind){
  const same = measuring === kind;
  stopMeasure(true);
  if (same) return;
  measuring = kind; mPts = [];
  $(kind === 'area' ? 'mArea' : 'mLine').setAttribute('aria-pressed', true);
  map.doubleClickZoom.disable(); $('map').style.cursor = 'crosshair';
  $('mbar').hidden = false; mUpdate();
}
function stopMeasure(clear){
  if (clear) { if (mShape) map.removeLayer(mShape); mShape = null; mDots.clearLayers(); $('mbar').hidden = true; }
  else mUpdate();
  measuring = null; ['mArea','mLine'].forEach(id => $(id).setAttribute('aria-pressed', false));
  map.doubleClickZoom.enable(); $('map').style.cursor = '';
}
$('mLine').onclick = () => startMeasure('line');
$('mArea').onclick = () => startMeasure('area');
$('mDone').onclick = () => stopMeasure(false);
$('mClear').onclick = () => stopMeasure(true);
map.on('click', e => {
  if (!measuring) return;
  mPts.push(e.latlng);
  mDots.addLayer(L.circleMarker(e.latlng, {radius:4, color:'#e4572e', fillColor:'#fff', fillOpacity:1, weight:2, interactive:false}));
  mUpdate();
});
map.on('mousemove', e => { if (measuring && mPts.length) mUpdate(e.latlng); });
map.on('dblclick', () => { if (measuring) { mPts.pop(); stopMeasure(false); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (measuring) stopMeasure(true); $('bmPanel').hidden = true; $('sRes').hidden = true; } });

// ---------- Memuat data pengguna ----------
let pending = null;
function loadScript(src){ return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function readFile(file){
  $('loadMsg').textContent = 'Membaca ' + file.name + ' ...';
  try {
    let fc;
    if (/\.zip$/i.test(file.name)) {
      if (!window.shp) await loadScript('vendor/shp.min.js');
      let r = await shp(await file.arrayBuffer());
      if (Array.isArray(r)) r = r.sort((a, b) => b.features.length - a.features.length)[0];
      fc = r;
    } else {
      fc = JSON.parse(await file.text());
      if (fc.type === 'Feature') fc = {type:'FeatureCollection', features:[fc]};
    }
    fc.features = (fc.features || []).filter(f => f.geometry && /Polygon/.test(f.geometry.type));
    if (!fc.features.length) throw new Error('Tidak ada poligon di file ini.');
    const c = JSON.stringify(fc.features[0].geometry.coordinates).match(/-?\d+(\.\d+)?/g).slice(0, 2).map(Number);
    if (Math.abs(c[0]) > 180 || Math.abs(c[1]) > 90) throw new Error('Koordinat bukan derajat (WGS84). Ekspor ulang ke EPSG:4326, atau sertakan file .prj di dalam .zip.');
    pending = {fc, name:file.name};
    openMapDlg(fc);
    $('loadMsg').textContent = '';
  } catch (err) { $('loadMsg').textContent = 'Gagal memuat: ' + err.message; }
}
function openMapDlg(fc){
  const keys = Object.keys(fc.features[0].properties || {}), m = detectFields(fc);
  $('mapDlgN').textContent = `${fc.features.length} poligon ditemukan. Pilih kolom yang sesuai; kolom yang terdeteksi otomatis sudah terisi.`;
  $('mapFields').innerHTML = Object.keys(FIELD_CANDIDATES).map(k => `<label for="mf-${k}">${FIELD_LABELS[k]}</label><select id="mf-${k}" data-k="${k}"><option value="">(tidak ada)</option>${keys.map(p => `<option ${p === m[k] ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>`).join('');
  $('mapDlg').hidden = false;
}
$('mapCancel').onclick = () => { $('mapDlg').hidden = true; pending = null; };
$('mapOk').onclick = () => {
  const m = {}; $('mapFields').querySelectorAll('select').forEach(s => m[s.dataset.k] = s.value);
  if (!m.kodszn && !m.kodzon) { $('mapDlgN').textContent = 'Pilih minimal kolom Kode Subzona atau Kode Zona untuk pewarnaan.'; return; }
  $('mapDlg').hidden = true;
  const id = 'up' + (Object.keys(uploads).length + 1);
  uploads[id] = {nama:'Unggahan: ' + pending.name, data:{pola:pending.fc, batas:EMPTY}, fmap:m};
  renderRdtrSel();
  setRdtr(id);
  $('loadMsg').textContent = `Dimuat: ${pending.name} (${pending.fc.features.length} poligon). Data ini ditambahkan ke daftar Pilih RDTR.`;
};
$('file').onchange = e => e.target.files[0] && readFile(e.target.files[0]);
const drop = $('drop');
['dragenter','dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('on'); }));
['dragleave','drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('on'); }));
drop.addEventListener('drop', e => e.dataTransfer.files[0] && readFile(e.dataTransfer.files[0]));

function useData(fc, m){
  pola = fc; fmap = m || detectFields(fc); hidden.clear(); selected = null; $('info').hidden = true; hl.clearLayers();
  if (intParam) computeBreaks();
  buildPola(); renderLegend(); renderIntLegend();
  if (kegIdx >= 0) $('acts').querySelector(`[data-k="${kegIdx}"]`)?.click();
}

// ---------- Pilih RDTR dan wilayah perencanaan ----------
function renderRdtrSel(){
  $('rdtrSel').innerHTML = CATALOG.map(c => `<option value="${esc(c.id)}">${esc(c.nama)}</option>`).join('')
    + Object.entries(uploads).map(([id, u]) => `<option value="${esc(id)}">${esc(u.nama)}</option>`).join('');
  $('rdtrSel').value = curId;
}
const others = L.layerGroup().addTo(map);
function renderOthers(){
  others.clearLayers();
  CATALOG.filter(c => c.id !== curId && c.bbox).forEach(c => {
    const r = L.rectangle(c.bbox, {color:'#16324f', weight:2, dashArray:'6 6', fillColor:'#16324f', fillOpacity:.06});
    r.bindTooltip(esc(c.nama) + '<br><small>Klik untuk membuka</small>', {permanent:true, direction:'center', className:'rlab'});
    r.on('click', e => { L.DomEvent.stopPropagation(e); setRdtr(c.id); });
    others.addLayer(r);
  });
}
async function setRdtr(id){
  const c = CATALOG.find(x => x.id === id), u = uploads[id];
  if (!c && !u) return;
  $('wpInfo').textContent = 'Memuat data ...';
  try {
    if (c && !(window.RDTR_DATA || {})[id]) await loadScript(c.file);
  } catch { $('wpInfo').textContent = 'Gagal memuat ' + c.file; return; }
  curId = id; swp = '';
  S = c ? window.RDTR_DATA[id] : u.data;
  const it = S.meta?.itbx; IT = it ? {...it, vals:it.rows.map(r => r[2].split('|'))} : null; kegIdx = -1; renderActs(); $('kegLegend').innerHTML = '';
  for (const k of Object.keys(layers)) { map.removeLayer(layers[k]); delete layers[k]; }
  useData(S.pola, u ? u.fmap : null);
  for (const k of Object.keys(layerOn)) if (k !== 'pola' && layerOn[k]) setLayer(k, true);
  renderRdtrSel(); renderSwp(); renderOthers(); if (typeof renderMsk === 'function') renderMsk();
  $('dataBadge').hidden = !!c; $('dataBadge').textContent = 'Data unggahan';
  $('lampBtn').hidden = !(c && c.lampiran && c.lampiran.length);
  fitCurrent();
}
function swpList(){
  const s = new Set(); pola.features.forEach(f => { const v = val(f,'swp'); if (v != null && v !== '') s.add(String(v)); });
  return [...s].sort((a, b) => a.localeCompare(b, 'id', {numeric:true}));
}
function kelOf(s){
  const k = new Set(); pola.features.forEach(f => { if (String(val(f,'swp')) === s && val(f,'kel')) k.add(val(f,'kel')); });
  return [...k].join(', ');
}
function renderSwp(){
  const l = swpList();
  $('swpSel').disabled = !l.length;
  $('swpSel').innerHTML = `<option value="">${l.length ? 'Semua SWP' : 'Kolom SWP tidak ada di data ini'}</option>` + l.map(s => `<option value="${esc(s)}">SWP ${esc(s)}${kelOf(s) ? ' · ' + esc(kelOf(s)) : ''}</option>`).join('');
  $('swpSel').value = swp;
  updateWpInfo();
}
function updateWpInfo(){
  const c = CATALOG.find(x => x.id === curId);
  const fs = swp ? pola.features.filter(f => String(val(f,'swp')) === swp) : pola.features;
  const ha = fs.reduce((t, f) => t + (parseFloat(f.properties.LUASHA) || 0), 0);
  const wp = [...new Set(fs.map(f => val(f,'wp')).filter(Boolean))].join(', ');
  $('wpInfo').textContent = [c && c.wilayah, wp && 'WP ' + wp, fs.length + ' zona', ha ? ha.toLocaleString('id-ID', {maximumFractionDigits:1}) + ' ha' : ''].filter(Boolean).join(' · ');
}
function fitCurrent(){
  const fs = swp ? pola.features.filter(f => String(val(f,'swp')) === swp) : pola.features;
  if (!fs.length) return;
  homeBounds = L.geoJSON({type:'FeatureCollection', features:fs}).getBounds();
  map.fitBounds(homeBounds, {padding:[20,20]});
}
$('allBtn').onclick = () => { const b = L.latLngBounds([]); CATALOG.forEach(c => c.bbox && b.extend(c.bbox)); if (polaLayer) b.extend(polaLayer.getBounds()); map.fitBounds(b, {padding:[40,40]}); $('side').classList.remove('open'); };
$('rdtrSel').onchange = e => setRdtr(e.target.value);
$('swpSel').onchange = e => {
  swp = e.target.value; restyle(); buildPola(); updateWpInfo(); fitCurrent();
  if (selected && swp && String(val(selected,'swp')) !== swp) $('iClose').click();
};
window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (!CATALOG.some(c => c.id === id)) return; try { history.replaceState(null, '', location.pathname + location.search); } catch {} if (id !== curId) setRdtr(id); if (typeof showLanding === 'function') showLanding(false); });


// ---------- Masukan publik ----------
const JENIS = {zona:['Perubahan zona/subzona','mz','#e4572e'], intensitas:['Perubahan intensitas','mi','#2b6cb0'], lain:['Lainnya','ml','#6b7280']};
const LKEY = 'rdtr-masukan-v1';
const Store = {
  mode:'local', items:[], db:null,
  init(){
    const inClaude = window.claude && typeof window.claude.use === 'function';
    if (SHEET_URL && !inClaude) { this.mode = 'sheet'; return this.loadSheet(); }
    try { this.items = JSON.parse(localStorage.getItem(LKEY) || '[]'); } catch { this.items = []; }
    renderMsk();
    if (window.claude && typeof window.claude.use === 'function') {
      window.claude.use('db').then(db => {
        if (!db) return;
        this.db = db; this.mode = 'db';
        db.collection('masukan').onSnapshot(s => { this.items = s.docs.map(d => ({...d.data(), id:d.id})); renderMsk(); },
          () => { $('mskMode').textContent = 'Gagal membaca masukan bersama.'; });
      }).catch(() => {});
    }
  },
  async loadSheet(){
    try {
      const r = await fetch(SHEET_URL + '?t=' + Date.now());
      const j = await r.json();
      this.items = (j.items || []).map(m => typeof m.usul === 'string' ? {...m, usul:(() => { try { return JSON.parse(m.usul || '{}'); } catch { return {}; } })()} : m);
    } catch { $('mskMode').textContent = 'Gagal memuat daftar masukan dari Google Sheets.'; }
    renderMsk();
  },
  async add(it){
    if (this.mode === 'sheet') {
      // form-urlencoded (tanpa preflight CORS); Apps Script membaca e.parameter.data
      await fetch(SHEET_URL, {method:'POST', mode:'no-cors', body:new URLSearchParams({data:JSON.stringify({...it, usul:JSON.stringify(it.usul || {})})})});
      const {kontak, fileData, ...pub} = it; this.items.push(pub); renderMsk();
      setTimeout(() => this.loadSheet(), 4000);
      return;
    }
    if (this.mode === 'db') { await this.db.collection('masukan').doc(it.id).set(it); return; }
    this.items.push(it);
    try { localStorage.setItem(LKEY, JSON.stringify(this.items)); } catch {}
    renderMsk();
  }
};
const mskLayer = L.layerGroup().addTo(map);
function mskVisible(){ return Store.items.filter(m => $('mskAll').checked || m.rdtr === curId).sort((a, b) => (b.waktu || '').localeCompare(a.waktu || '')); }
function mskSummary(m){
  if (m.jenis === 'zona') return `${m.subzonaLama || '?'} → ${m.subzonaUsul || '?'}`;
  if (m.jenis === 'intensitas') return ['KDB','KLB','KDH','TINGGI'].filter(k => m.usul && m.usul[k] !== '' && m.usul[k] != null).map(k => `${k} ${m.lama?.[k] ?? '?'} → ${m.usul[k]}`).join(', ') || 'Intensitas';
  return 'Masukan umum';
}
const fmtTime = t => { try { return new Date(t).toLocaleString('id-ID', {dateStyle:'medium', timeStyle:'short'}); } catch { return ''; } };
function mskHtml(m){
  const j = JENIS[m.jenis] || JENIS.lain;
  return `<span class="mtag ${j[1]}">${esc(j[0])}</span><b>${esc(mskSummary(m))}</b><small>${esc(m.nama)}${m.instansi ? ' · ' + esc(m.instansi) : ''}${m.lokasi ? ' · ' + esc(m.lokasi) : ''}</small><small>${esc(m.rdtrNama || '')}${m.blok ? ' · Blok ' + esc(m.blok) : ''} · ${esc(fmtTime(m.waktu))}</small>`;
}
function renderMsk(){
  const list = mskVisible();
  $('mskList').innerHTML = list.length ? list.map(m => `<button class="mitem" data-m="${esc(m.id)}">${mskHtml(m)}</button>`).join('')
    : '<p class="note">Belum ada masukan untuk RDTR ini.</p>';
  mskLayer.clearLayers();
  list.forEach(m => {
    if (typeof m.lat !== 'number' || typeof m.lon !== 'number') return;
    const j = JENIS[m.jenis] || JENIS.lain;
    const mk = L.circleMarker([m.lat, m.lon], {radius:9, color:'#fff', weight:3, fillColor:j[2], fillOpacity:1});
    mk.bindPopup(() => `<div style="max-width:260px">${mskHtml(m)}<p style="margin:6px 0 0">${esc(m.alasan)}</p>${/^https:\/\//.test(m.lampiran || '') ? `<p style="margin:4px 0"><a href="${esc(m.lampiran)}" target="_blank" rel="noopener">Lihat lampiran</a></p>` : ''}${m.status ? `<small>Status: ${esc(m.status)}</small><br>` : ''}<small>${m.lat.toFixed(6)}, ${m.lon.toFixed(6)}</small></div>`);
    mk.on('click', e => { L.DomEvent.stopPropagation(e); });
    mskLayer.addLayer(mk);
  });
  $('mskGeo').hidden = window.self !== window.top;
}
$('mskAll').onchange = renderMsk;
$('mskList').addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b) return;
  const m = Store.items.find(x => x.id === b.dataset.m); if (!m) return;
  map.setView([m.lat, m.lon], 18);
  mskLayer.eachLayer(l => { const p = l.getLatLng(); if (p.lat === m.lat && p.lng === m.lon) l.openPopup(); });
  $('side').classList.remove('open');
});
function startPick(){
  if (measuring) stopMeasure(true);
  picking = true; $('map').style.cursor = 'crosshair'; $('mskDlg').hidden = true;
  $('mskMode').textContent = 'Klik lokasi yang ingin diberi masukan di peta. Tekan Esc untuk batal.';
  toast('Klik lokasi yang ingin diberi masukan di peta.');
  $('side').classList.remove('open');
}
$('mskNew').onclick = () => { $('side').classList.remove('open'); openMsk(); };
$('iMsk').onclick = () => {
  if (!selected) return;
  openMsk(lastClick || L.geoJSON(selected).getBounds().getCenter());
};
document.addEventListener('keydown', e => { if (e.key === 'Escape' && picking) { picking = false; $('map').style.cursor = ''; $('mskMode').textContent = ''; } });
let draft = null;

let mMap = null, mMk = null;
const PIN = L.divIcon({className:'', iconSize:[30,40], iconAnchor:[15,39],
  html:'<svg width="30" height="40" viewBox="0 0 30 40"><path d="M15 1C7.3 1 1 7.2 1 14.8 1 25 15 39 15 39s14-14 14-24.2C29 7.2 22.7 1 15 1z" fill="#1f2a8a" stroke="#fff" stroke-width="2"/><circle cx="15" cy="15" r="5.5" fill="#fff"/></svg>'});
// isi draft (WP/SWP/blok/subzona) dari koordinat lokasi usulan
function setMskLoc(ll){
  const f = pola.features.find(x => inGeom([ll.lng, ll.lat], x.geometry));
  const g = k => f ? val(f, k) : undefined;
  draft = {lat:+ll.lat.toFixed(7), lon:+ll.lng.toFixed(7), blok:g('blok') ?? '', kel:g('kel') ?? '', swp:g('swp') ?? '', wp:g('wp') ?? '',
    subzonaLama:f ? code(f) : '', lama:{KDB:g('kdb') ?? '', KLB:g('klb') ?? '', KDH:g('kdh') ?? '', TINGGI:g('tinggi') ?? ''}};
  if (pin) map.removeLayer(pin);
  pin = L.circleMarker(ll, {radius:8, color:'#fff', weight:3, fillColor:'#e4572e', fillOpacity:1}).addTo(map);
  $('mKoord').textContent = `Koordinat: ${draft.lat.toFixed(5)}, ${draft.lon.toFixed(5)}`;
  $('mskLoc').innerHTML = f ? `${draft.swp ? 'SWP ' + esc(draft.swp) : ''}${draft.blok ? ' · Blok ' + esc(draft.blok) : ''}${draft.kel ? ' · ' + esc(draft.kel) : ''}<br>Subzona saat ini: <b>${esc(draft.subzonaLama)}</b> ${esc(val(f,'namszn') || '')}`
    : 'Lokasi berada di luar zona RDTR yang sedang dibuka.';
  $('curSzn').textContent = draft.subzonaLama ? `(saat ini ${draft.subzonaLama})` : '';
  [['cKDB','KDB'],['cKLB','KLB'],['cKDH','KDH'],['cTB','TINGGI']].forEach(([id, k]) => $(id).textContent = draft.lama[k] !== '' ? `(saat ini ${draft.lama[k]})` : '');
}
function openMsk(ll){
  ll = ll || lastClick || map.getCenter();
  const szn = {}; pola.features.forEach(x => { const k = code(x); if (k && !szn[k]) szn[k] = val(x,'namszn') || ''; });
  $('mSzn').innerHTML = Object.keys(szn).sort((p, q) => p.localeCompare(q, 'id', {numeric:true})).map(k => `<option value="${esc(k)}">${esc(k)} · ${esc(szn[k])}</option>`).join('');
  try { const n = localStorage.getItem('rdtr-nama'); if (n && !$('mNama').value) $('mNama').value = n; } catch {}
  $('fFile').hidden = Store.mode !== 'sheet';
  $('mRdtr').textContent = 'Usulan untuk: ' + ($('rdtrSel').selectedOptions[0]?.textContent || '');
  $('mErr').textContent = '';
  $('mskDlg').hidden = false;
  const b = BASEMAPS.find(x => x.id === bmId && x.url) || BASEMAPS.find(x => x.id === 'osm');
  if (!mMap) {
    mMap = L.map('mMap', {zoomControl:true, attributionControl:true});
    mMap.on('click', e => { mMk.setLatLng(e.latlng); setMskLoc(e.latlng); });
  }
  mMap.eachLayer(l => mMap.removeLayer(l));
  L.tileLayer(b.url, {attribution:b.attr, maxZoom:20, maxNativeZoom:b.max, subdomains:'abcd'}).addTo(mMap);
  L.geoJSON(pola, {interactive:false, style:f => ({stroke:false, fillColor:fillOf(f), fillOpacity:.45})}).addTo(mMap);
  mMk = L.marker(ll, {draggable:true, icon:PIN, autoPan:true}).addTo(mMap);
  mMk.on('dragend', () => setMskLoc(mMk.getLatLng()));
  mMap.setView(ll, Math.max(map.getZoom(), 15));
  setTimeout(() => mMap.invalidateSize(), 50);
  setMskLoc(ll);
  $('mNama').focus();
}
$('mJenis').onchange = () => { const j = $('mJenis').value; $('fZona').hidden = j !== 'zona'; $('fInt').hidden = j !== 'intensitas'; };
$('mskCancel').onclick = $('mskX').onclick = () => { $('mskDlg').hidden = true; draft = null; };
const readB64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(f); });
$('mskForm').onsubmit = async e => {
  e.preventDefault();
  if (!draft) return;
  const err = (m, id) => { $('mErr').textContent = m; if (id) $(id).focus(); };
  const nama = $('mNama').value.trim(), instansi = $('mInstansi').value.trim(), alasan = $('mAlasan').value.trim(), jenis = $('mJenis').value;
  const usul = {KDB:$('mKDB').value, KLB:$('mKLB').value, KDH:$('mKDH').value, TINGGI:$('mTB').value};
  if (!nama) return err('Nama pengusul wajib diisi.', 'mNama');
  if (!instansi) return err('Instansi / daerah tempat tinggal wajib diisi.', 'mInstansi');
  if (!jenis) return err('Pilih kategori usulan.', 'mJenis');
  if (jenis === 'intensitas' && !Object.values(usul).some(v => v !== '')) return err('Isi minimal satu nilai intensitas yang diusulkan.');
  if (alasan.length < 20) return err('Uraian masalah / kebutuhan minimal 20 karakter.', 'mAlasan');
  if (/\b\d{16}\b/.test(alasan + ' ' + nama + ' ' + instansi)) return err('Jangan mencantumkan NIK (16 digit) pada formulir.');
  if (/(\+62|\b0)8\d{7,11}\b/.test((alasan + ' ' + nama + ' ' + instansi + ' ' + $('mLokasi').value).replace(/[\s-]/g, ''))) return err('Jangan mencantumkan nomor telepon pada formulir.');
  const file = !$('fFile').hidden && $('mFile').files[0];
  if (file && !/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(file.type)) return err('Format file harus JPG, PNG, WebP, atau PDF.', 'mFile');
  if (file && file.size > 5 * 1024 * 1024) return err('Ukuran file maksimal 5 MB.', 'mFile');
  if (!$('mSetuju').checked) return err('Centang persetujuan terlebih dahulu.', 'mSetuju');
  const it = {...draft, id:'m' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), jenis, nama, instansi,
    lokasi:$('mLokasi').value.trim(), alasan, rdtr:curId, rdtrNama:$('rdtrSel').selectedOptions[0]?.textContent || '',
    subzonaUsul:jenis === 'zona' ? $('mSzn').value : '', usul:jenis === 'intensitas' ? usul : {}, status:'Baru', waktu:new Date().toISOString()};
  $('mskSave').disabled = true; $('mskSave').textContent = file ? 'Mengunggah ...' : 'Mengirim ...';
  try {
    if (file) Object.assign(it, {fileName:file.name, fileType:file.type, fileData:await readB64(file)});
    await Store.add(it);
    try { localStorage.setItem('rdtr-nama', nama); } catch {}
    $('mskDlg').hidden = true; draft = null;
    ['mLokasi','mAlasan','mKDB','mKLB','mKDH','mTB','mFile','mJenis'].forEach(id => $(id).value = '');
    $('mSetuju').checked = false; $('fZona').hidden = $('fInt').hidden = true;
    toast(Store.mode !== 'local' ? 'Usulan terkirim dan tersimpan. Terima kasih.' : 'Usulan tersimpan di browser ini. Lihat tab Masukan.');
  } catch (x) { err('Gagal mengirim: ' + (x && x.message || x)); }
  $('mskSave').disabled = false; $('mskSave').textContent = 'Kirim Usulan';
};
function mskRows(){ return mskVisible().map(m => ({waktu:m.waktu, nama:m.nama, instansi:m.instansi, jenis:(JENIS[m.jenis] || JENIS.lain)[0], rdtr:m.rdtrNama, wp:m.wp, swp:m.swp, blok:m.blok, kelurahan:m.kel,
  lokasi:m.lokasi, lat:m.lat, lon:m.lon, subzona_lama:m.subzonaLama, subzona_usul:m.subzonaUsul, usulan:mskSummary(m), alasan:m.alasan, lampiran:m.lampiran || '', status:m.status})); }
$('mskCsv').onclick = async () => {
  const rows = mskRows(); if (!rows.length) return toast('Belum ada masukan untuk disalin.');
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [Object.keys(rows[0]).join(','), ...rows.map(r => Object.values(r).map(q).join(','))].join('\n');
  try { await navigator.clipboard.writeText(csv); toast(rows.length + ' masukan disalin sebagai CSV. Tempel di Excel/Sheets.'); } catch { toast('Browser menolak akses clipboard.'); }
};
$('mskGeo').onclick = () => {
  const fc = {type:'FeatureCollection', features:mskRows().map(r => ({type:'Feature', properties:r, geometry:{type:'Point', coordinates:[r.lon, r.lat]}}))};
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(fc)], {type:'application/geo+json'}));
  a.download = 'masukan-rdtr.geojson'; a.click();
};

// ---------- Lampiran ----------
const topLevel = window.self === window.top;
function lampButtons(){
  const c = CATALOG.find(x => x.id === curId);
  if (!c?.lampiran?.length) return '';
  return `<h2>Lampiran</h2><div style="display:flex;flex-wrap:wrap;gap:6px">${c.lampiran.map((l, i) => `<button class="btn" data-lamp="${i}">${esc(l.nama)}</button>`).join('')}</div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-lamp]'); if (b) openLamp(+b.dataset.lamp); });
function openLamp(i){
  const c = CATALOG.find(x => x.id === curId); if (!c) return;
  const docs = c.lampiran;
  if (i == null) {
    $('lampBody').innerHTML = `<p class="note">${esc(c.nama)}</p>` + docs.map((l, k) => `<button class="mitem" data-lamp="${k}"><b>${esc(l.nama)}</b><small>${l.pages.length ? l.pages.length + ' halaman' : 'Tabel lengkap ada di tab Kegiatan'}</small></button>`).join('');
  } else {
    const l = docs[i];
    $('lampBody').innerHTML = `<button class="btn" data-lamp-list="1">Semua lampiran</button> <b style="margin-left:8px">${esc(l.nama)}</b>`
      + (topLevel ? ` <a class="btn" href="${encodeURI(l.pdf)}" target="_blank" rel="noopener">Buka PDF asli</a>` : '')
      + (l.pages.length ? l.pages.map((p, k) => `<img src="${encodeURI(p)}" alt="${esc(l.nama)} halaman ${k + 1}" loading="lazy" style="width:100%;display:block;margin-top:10px;border:1px solid var(--line);border-radius:6px">`).join('')
        : `<p class="note">Isi tabel ITBX sudah dimuat ke aplikasi. Buka tab Kegiatan untuk mencari kegiatan, atau klik zona lalu tab Kegiatan di panel info.${topLevel ? '' : ' PDF asli tersedia di paket aplikasi yang di-hosting.'}</p>`);
  }
  $('lampDlg').hidden = false;
}
document.addEventListener('click', e => { if (e.target.closest('[data-lamp-list]')) openLamp(); });
$('lampBtn').onclick = () => openLamp();
$('lampClose').onclick = () => $('lampDlg').hidden = true;

let toastT;
function toast(msg, ms = 4000){ const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms); }

// ---------- Mulai ----------
map.setView([1.04, 104.39], 11);
setBasemap(BASEMAPS[0].id);
renderActs();
Store.init();
const START_HASH = location.hash.slice(1);
// alamat selalu bersih (tanpa #): refresh selalu kembali ke Beranda
if (location.hash) try { history.replaceState(null, '', location.pathname + location.search); } catch {}
{ const h = START_HASH; setRdtr(CATALOG.some(c => c.id === h) ? h : CATALOG[0]?.id); }
// ---------- Halaman depan ----------
$('landRdtr').innerHTML = CATALOG.map(c => `<div class="rcard"><b>${esc(c.nama)}</b><small>${esc(c.wilayah || '')}</small>
  <div class="ract"><button class="rbtn" data-open="${esc(c.id)}">Lihat peta</button><button class="rbtn y" data-open="${esc(c.id)}" data-msk="1">Beri usulan</button></div></div>`).join('');
function showLanding(on){ $('landing').hidden = !on; if (!on) setTimeout(() => map.invalidateSize(), 30); }
async function goRdtr(id, msk){
  if (id && id !== curId) { await setRdtr(id); }
  showLanding(false);
  if (msk) { document.querySelector('[data-tab="msk"]')?.click(); setTimeout(() => openMsk(map.getCenter()), 400); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-open],[data-pick]'); if (!b || !$('landing').contains(b)) return;
  if (b.dataset.pick) { // "Sampaikan Usulan": minta pengguna memilih RDTR dulu
    const box = $('landPick'); box.scrollIntoView({behavior:'smooth', block:'center'});
    box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
    $('landPickT').textContent = 'Pilih RDTR yang ingin Anda beri usulan';
    return;
  }
  goRdtr(b.dataset.open || curId, !!b.dataset.msk);
});
$('homeBtn').onclick = () => showLanding(true);
document.querySelectorAll('.dbar').forEach(d => {
  const t = () => { const o = d.classList.toggle('open'); d.setAttribute('aria-expanded', o); };
  d.addEventListener('click', t);
  d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
});
showLanding(!CATALOG.some(c => c.id === START_HASH));
// ---------- Kartu WP di Beranda ----------
const fmtN = (v, d = 0) => Number(v).toLocaleString('id-ID', {maximumFractionDigits:d, minimumFractionDigits:d});
function wpCard(c){
  const r = c.ringkasan; if (!r) return '';
  const tot = r.komposisi.reduce((a, x) => a + x[1], 0) || 1;
  const bar = r.komposisi.map(([k, v]) => `<i style="width:${(v / tot * 100).toFixed(3)}%;background:${colorOf(k)}" title="${esc(k)} ${fmtN(v / tot * 100, 1)}%"></i>`).join('');
  const lg = r.komposisi.slice(0, 7).map(([k, v]) => `<span><i style="background:${colorOf(k)}"></i>${esc(k)} ${fmtN(v / tot * 100, 1)}%</span>`).join('');
  return `<div class="wpc"><div class="wph"><span class="wptag">${esc(c.wp || 'WP')}</span><h3>${esc(c.nama.replace(/^RDTR\s+/, ''))}</h3>
   <small>${r.swp} SWP · ${r.blok} blok · ${r.desa} desa/kelurahan</small></div>
   <div class="wpb">${c.tujuan ? `<p class="tuj"><b>Tujuan:</b> ${esc(c.tujuan)}</p>` : ''}
   <div class="tiles"><div class="tile"><b>${fmtN(r.luas)}</b><small>ha luas WP</small></div><div class="tile"><b>${r.zona}</b><small>zona</small></div><div class="tile"><b>${r.subzona}</b><small>sub-zona</small></div></div>
   <div><div style="font-size:13px;margin-bottom:6px"><b>Komposisi pola ruang</b> · lindung ${fmtN(r.lindung, 1)}% · budi daya ${fmtN(r.budidaya, 1)}%</div><div class="cbar">${bar}</div><div class="clg">${lg}</div></div>
   ${r.pusat.length ? `<ul>${r.pusat.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
   <div class="wpbtn"><button class="pb b" data-open="${esc(c.id)}">Peta</button><button class="pb g" data-pzopen="${esc(c.id)}">Peraturan Zonasi</button><button class="pb y" data-open="${esc(c.id)}" data-msk="1">Beri usulan</button></div></div></div>`;
}
$('wpCards').innerHTML = CATALOG.map(wpCard).join('');

// ---------- Halaman Peraturan Zonasi ----------
const KBLI_CAT = [['A','01','03','Pertanian, Kehutanan dan Perikanan'],['B','05','09','Pertambangan dan Penggalian'],['C','10','33','Industri Pengolahan'],['D','35','35','Listrik, Gas, Uap'],['E','36','39','Air, Limbah dan Daur Ulang'],['F','41','43','Konstruksi'],['G','45','47','Perdagangan Besar dan Eceran'],['H','49','53','Pengangkutan dan Pergudangan'],['I','55','56','Akomodasi dan Makan Minum'],['J','58','63','Informasi dan Komunikasi'],['K','64','66','Jasa Keuangan dan Asuransi'],['L','68','68','Real Estat'],['M','69','75','Jasa Profesional, Ilmiah dan Teknis'],['N','77','82','Jasa Persewaan dan Penunjang Usaha'],['O','84','84','Administrasi Pemerintahan'],['P','85','85','Jasa Pendidikan'],['Q','86','88','Kesehatan dan Kegiatan Sosial'],['R','90','93','Kesenian, Hiburan dan Rekreasi'],['S','94','96','Jasa Lainnya'],['T','97','98','Rumah Tangga'],['U','99','99','Badan Internasional']];
const SINONIM = {warung:['eceran','rumah makan','warung'], toko:['eceran'], bengkel:['reparasi','perawatan'], kos:['pondok','akomodasi','kos'], kost:['pondok','akomodasi'], kafe:['minuman','kafe'], cafe:['minuman'], restoran:['restoran','rumah makan'], laundry:['pencucian','binatu'], salon:['pangkas','kecantikan'], apotek:['farmasi','apotek'], klinik:['klinik','praktik'], sekolah:['pendidikan'], hotel:['hotel'], gudang:['pergudangan']};
const kbliCat = k => { const g = String(k).slice(0, 2); const c = KBLI_CAT.find(x => g >= x[1] && g <= x[2]); return c ? c[0] : '?'; };
let pzTab = 'itbx', pzLimit = 300, pzF = {pzQ:'', pzCat:'', pzSz:'', pzSt:''};
const SZ_FALLBACK = {'PL-3':'Instalasi Pengolahan Air Minum (IPAM)','PL-4':'Instalasi Pengolahan Air Limbah (IPAL)','PL-6':'Pergudangan','RTH-8':'Jalur Hijau'};
function szName(){ const m = {...SZ_FALLBACK}; pola.features.forEach(f => { const k = code(f), n = val(f, 'namszn'); if (k && n && (!m[k] || m[k] === SZ_FALLBACK[k])) m[k] = n; }); return m; }
function codeTip(v){ if (!v || v === '-') return 'Tidak ada ketentuan'; if (v === 'I') return 'Diizinkan'; if (v === 'X') return 'Tidak diizinkan';
  return v.split(',').map(t => t.trim()).map(t => `${t}: ${(IT && IT.legend && IT.legend[t]) || (t[0] === 'B' ? 'Bersyarat' : 'Terbatas')}`).join('\n'); }
async function openPZ(id){
  if (id && id !== curId) await setRdtr(id);
  $('pzRdtr').innerHTML = CATALOG.map(c => `<option value="${esc(c.id)}"${c.id === curId ? ' selected' : ''}>${esc(c.nama)}</option>`).join('');
  const c = CATALOG.find(x => x.id === curId);
  $('pzTitle').textContent = 'Peraturan Zonasi · ' + (c ? c.nama.replace(/^RDTR\s+/, '') : '');
  const nInt = Object.values(S.meta?.intensitas || {}).filter(v => v && v.KDB != null).length;
  $('pzMeta').textContent = `${fmtN(IT ? IT.rows.length : 0)} kegiatan KBLI · ${IT ? IT.cols.length : 0} sub-zona · ${nInt} sub-zona dengan ketentuan intensitas${IT && IT.sumber ? ' · ITBX: ' + IT.sumber.replace(/\.pdf$/i, '') : ''}`;
  $('pzPage').hidden = false; pzLimit = 300; renderPZ();
}
function setPZTab(t){ pzTab = t; document.querySelectorAll('#pzTabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.pz === t)); renderPZ(); }
function renderPZ(){
  const B = $('pzBody'), nm = szName();
  const sz = k => `<span class="szc"><i style="background:${colorOf(k)}"></i>${esc(k)}</span>`;
  if (!IT) { B.innerHTML = '<p class="note">Data peraturan zonasi belum tersedia untuk RDTR ini.</p>'; return; }
  if (pzTab === 'itbx') {
    if (!$('pzQ')) {
      B.innerHTML = `<div class="pzf"><div><label for="pzQ">Cari kegiatan / KBLI</label><input class="txt" id="pzQ" placeholder="mis. warung, 47111, bengkel"></div>
       <div><label for="pzCat">Kategori KBLI</label><select id="pzCat"><option value="">Semua kategori</option>${KBLI_CAT.map(c => `<option value="${c[0]}">${c[0]} · ${esc(c[3])}</option>`).join('')}</select></div>
       <div><label for="pzSz">Sub-zona acuan filter</label><select id="pzSz"><option value="">–</option>${IT.cols.map(k => `<option value="${esc(k)}">${esc(k)}${nm[k] ? ' – ' + esc(nm[k]) : ''}</option>`).join('')}</select></div>
       <div><label for="pzSt">Status pada sub-zona acuan</label><select id="pzSt"><option value="">Semua</option><option value="I">Diizinkan (I)</option><option value="T">Terbatas (T)</option><option value="B">Bersyarat (B)</option><option value="X">Tidak diizinkan (X)</option></select></div></div>
       <div class="pzleg"><span><span class="c cI">I</span>Diizinkan</span><span><span class="c cT">T1</span>Terbatas</span><span><span class="c cB">B1</span>Bersyarat</span><span><span class="c cX">X</span>Tidak diizinkan</span><span class="note" style="margin:0">· Arahkan kursor ke sel untuk keterangan kode. Klik nama sub-zona untuk menjadikannya acuan.</span></div>
       <p class="note" id="pzN"></p><div class="mx" id="pzMx"></div>`;
      Object.keys(pzF).forEach(id => $(id).value = pzF[id]);
      ['pzQ','pzCat','pzSz','pzSt'].forEach(id => $(id).addEventListener(id === 'pzQ' ? 'input' : 'change', () => { pzLimit = 300; drawMx(); }));
    }
    drawMx(); return;
  }
  const keep = B.querySelector('#pzQ'); if (keep) { Object.keys(pzF).forEach(id => pzF[id] = $(id).value); B.innerHTML = ''; }
  const cols = IT.cols;
  if (pzTab === 'ring') {
    const ha = {}; pola.features.forEach(f => { const k = code(f); ha[k] = (ha[k] || 0) + (+f.properties.LUASHA || 0); });
    B.innerHTML = `<div class="mx" style="max-height:none"><table class="pzt2"><thead><tr><th>Sub-zona</th><th>Nama</th><th class="n">Luas (ha)</th><th class="n">I</th><th class="n">T</th><th class="n">B</th><th class="n">X</th><th class="n">KDB</th><th class="n">KLB</th><th class="n">KDH</th></tr></thead><tbody>${cols.map((k, j) => {
      const n = {I:0,T:0,B:0,X:0,N:0}; IT.vals.forEach(r => n[itbxCat(r[j])]++); const t = (S.meta.intensitas || {})[k] || {};
      return `<tr><td>${sz(k)}</td><td>${esc(nm[k] || '')}</td><td class="n">${ha[k] ? fmtN(ha[k], 1) : '-'}</td><td class="n cI">${n.I}</td><td class="n cT">${n.T}</td><td class="n cB">${n.B}</td><td class="n cX">${n.X}</td><td class="n">${t.KDB ?? '-'}${t.KDB != null ? '%' : ''}</td><td class="n">${t.KLB ?? '-'}</td><td class="n">${t.KDH ?? '-'}${t.KDH != null ? '%' : ''}</td></tr>`; }).join('')}</tbody></table></div>`;
  } else if (pzTab === 'int') {
    const I = S.meta.intensitas || {};
    B.innerHTML = `<p class="note">Ketentuan intensitas pemanfaatan ruang per sub-zona (lampiran Intensitas Pemanfaatan Ruang).</p><div class="mx" style="max-height:none"><table class="pzt2"><thead><tr><th>Sub-zona</th><th>Nama</th><th class="n">KDB maks. (%)</th><th class="n">KLB maks.</th><th class="n">KDH min. (%)</th></tr></thead><tbody>${Object.keys(I).map(k => `<tr><td>${sz(k)}</td><td>${esc(nm[k] || '')}</td><td class="n">${I[k].KDB ?? '-'}</td><td class="n">${I[k].KLB ?? '-'}</td><td class="n">${I[k].KDH ?? '-'}</td></tr>`).join('')}</tbody></table></div>`;
  } else if (pzTab === 'tb') {
    const T = S.meta.tatabangunan || {}, fj = ['Arteri Primer','Kolektor','Lokal','Lingkungan'];
    B.innerHTML = `<p class="note">Ketinggian bangunan maksimum menurut fungsi jalan di depan persil (lampiran Tata Bangunan).</p><div class="mx" style="max-height:none"><table class="pzt2"><thead><tr><th rowspan="2">Sub-zona</th><th rowspan="2">Nama</th>${fj.map(f => `<th colspan="2" style="text-align:center">${f}</th>`).join('')}</tr><tr>${fj.map(() => '<th class="n">Tinggi (m)</th><th class="n">Lantai</th>').join('')}</tr></thead><tbody>${Object.keys(T).map(k => `<tr><td>${sz(k)}</td><td>${esc(nm[k] || '')}</td>${fj.map((f, i) => `<td class="n">${T[k].tinggi?.[i] ?? '-'}</td><td class="n">${T[k].lantai?.[i] ?? '-'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
      + `<h3 style="margin:22px 0 4px;color:#0b3f60">Garis Sempadan Bangunan (GSB) dan jarak bebas</h3><p class="note">GSB minimum menurut fungsi jalan di depan persil, serta jarak bebas samping dan belakang bangunan minimum (lampiran Tata Bangunan). Rumija = ruang milik jalan; "½ rumija + 1" berarti setengah lebar rumija ditambah 1 m.</p><div class="mx" style="max-height:none"><table class="pzt2"><thead><tr><th rowspan="2">Sub-zona</th><th rowspan="2">Nama</th><th colspan="4" style="text-align:center">GSB minimum (m) menurut fungsi jalan</th><th rowspan="2" class="n">Jarak bebas samping min. (m)</th><th rowspan="2" class="n">Jarak bebas belakang min. (m)</th></tr><tr>${fj.map(f => `<th>${f}</th>`).join('')}</tr></thead><tbody>${Object.keys(T).map(k => `<tr><td>${sz(k)}</td><td style="min-width:200px">${esc(nm[k] || '')}</td>${fj.map((f, i) => `<td style="white-space:nowrap">${esc(T[k].gsb?.[i] ?? '-')}</td>`).join('')}<td class="n">${esc(T[k].samping ?? '-')}</td><td class="n">${esc(T[k].belakang ?? '-')}</td></tr>`).join('')}</tbody></table></div>`;
  } else if (pzTab === 'sar') {
    const c = CATALOG.find(x => x.id === curId), l = c && c.lampiran.find(x => /Sarana/i.test(x.nama));
    B.innerHTML = l ? `<p class="note">Ketentuan sarana dan prasarana minimal (halaman lampiran RDTR).${topLevel ? ` <a href="${encodeURI(l.pdf)}" target="_blank" rel="noopener">Buka PDF asli</a>` : ''}</p>` + l.pages.map((p, k) => `<img src="${encodeURI(p)}" alt="${esc(l.nama)} halaman ${k + 1}" loading="lazy" style="width:100%;max-width:1100px;display:block;margin:10px auto;border:1px solid var(--line);border-radius:8px">`).join('') : '<p class="note">Lampiran sarpras minimal belum tersedia.</p>';
  } else if (pzTab === 'khs') {
    const g = {}; pola.features.forEach(f => { const v = f.properties.KTNKHS; if (!v) return; v.split(/[;,]/).map(x => x.trim()).filter(Boolean).forEach(x0 => { const x = x0.charAt(0).toUpperCase() + x0.slice(1).replace(/\b(Di|Dalam|Luar)\b/g, w => w.toLowerCase()); const o = g[x] = g[x] || {n:0, ha:0, sz:new Set()}; o.n++; o.ha += +f.properties.LUASHA || 0; o.sz.add(code(f)); }); });
    const ks = Object.keys(g).sort((a, b) => g[b].ha - g[a].ha);
    B.innerHTML = ks.length ? `<p class="note">Ketentuan khusus yang berlaku di atas zona (tumpang susun), dari atribut basis data RDTR.</p><div class="mx" style="max-height:none"><table class="pzt2"><thead><tr><th>Ketentuan khusus</th><th class="n">Poligon</th><th class="n">Luas (ha)</th><th>Sub-zona terdampak</th></tr></thead><tbody>${ks.map(k => `<tr><td><b>${esc(k)}</b></td><td class="n">${g[k].n}</td><td class="n">${fmtN(g[k].ha, 1)}</td><td>${[...g[k].sz].sort().map(sz).join(' ')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="note">Tidak ada ketentuan khusus pada data ini.</p>';
  } else if (pzTab === 'kode') {
    const L = IT.legend || {};
    B.innerHTML = `<p class="note">Keterangan kode pada Matriks ITBX${IT.sumber ? ' (sumber: ' + esc(IT.sumber.replace(/\.pdf$/i, '')) + ')' : ''}.</p><div class="mx" style="max-height:none"><table class="pzt2"><thead><tr><th style="width:90px">Kode</th><th>Keterangan</th></tr></thead><tbody>${Object.keys(L).sort((a, b) => a.localeCompare(b, 'id', {numeric:true})).map(k => `<tr><td><span class="c ${'c' + itbxCat(k)}" style="display:inline-grid;place-items:center;min-width:30px;height:22px;border-radius:5px;font-weight:700">${esc(k)}</span></td><td>${esc(L[k])}</td></tr>`).join('')}</tbody></table></div>`;
  }
}
function drawMx(){
  const q = $('pzQ').value.trim().toLowerCase(), cat = $('pzCat').value, szf = $('pzSz').value, st = $('pzSt').value;
  const j0 = szf ? IT.cols.indexOf(szf) : -1;
  const idx = []; IT.rows.forEach((r, i) => {
    if (q) { const t = (r[0] + ' ' + r[1]).toLowerCase(); if (!t.includes(q) && !(SINONIM[q] || []).some(w => t.includes(w))) return; }
    if (cat && kbliCat(r[0]) !== cat) return;
    if (j0 >= 0 && st && itbxCat(IT.vals[i][j0]) !== st) return;
    idx.push(i);
  });
  $('pzN').textContent = `${fmtN(idx.length)} kegiatan ditampilkan${idx.length > pzLimit ? ` (${pzLimit} pertama)` : ''}.`;
  const NM = szName();
  const head = `<tr><th class="k">Kegiatan (KBLI 2025)</th>${IT.cols.map((k, j) => `<th class="v${j === j0 ? ' hl' : ''}" data-szc="${esc(k)}" style="cursor:pointer" title="${esc(k + (NM[k] ? ' – ' + NM[k] : ''))}">${esc(k)}<span class="sw" style="background:${colorOf(k)}"></span></th>`).join('')}</tr>`;
  const body = idx.slice(0, pzLimit).map(i => { const r = IT.rows[i];
    return `<tr><td class="k"><small>${esc(r[0])}</small>${esc(r[1])}</td>${IT.vals[i].map((v, j) => `<td class="c${itbxCat(v)}${j === j0 ? ' hl' : ''}" title="${esc(IT.cols[j] + ' · ' + codeTip(v))}">${esc(v || '-')}</td>`).join('')}</tr>`; }).join('');
  $('pzMx').innerHTML = `<table><thead>${head}</thead><tbody>${body}</tbody></table>` + (idx.length > pzLimit ? `<button class="btn more" id="pzMore">Tampilkan ${fmtN(Math.min(300, idx.length - pzLimit))} kegiatan lagi</button>` : '');
}
document.addEventListener('click', e => {
  const t = e.target;
  const o = t.closest('[data-pzopen]'); if (o) { openPZ(o.dataset.pzopen); return; }
  const tb = t.closest('[data-pz]'); if (tb) { setPZTab(tb.dataset.pz); return; }
  if (t.closest('#pzMore')) { pzLimit += 300; drawMx(); return; }
  const h = t.closest('[data-szc]'); if (h && $('pzSz')) { $('pzSz').value = $('pzSz').value === h.dataset.szc ? '' : h.dataset.szc; drawMx(); }
});
$('pzBtn').onclick = () => openPZ(curId);
$('pzBack').onclick = () => { $('pzPage').hidden = true; };
$('pzRdtr').onchange = async () => { $('pzBody').innerHTML = ''; pzF.pzSz = ''; await openPZ($('pzRdtr').value); };

}
