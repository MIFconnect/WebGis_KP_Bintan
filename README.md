# Webgis Konsultasi Publik RDTR Kabupaten Bintan

Peta zonasi RDTR berbasis Leaflet (HTML/JS murni, tanpa build). Semua library ada di folder `vendor/`, jadi bisa jalan tanpa CDN (kecuali basemap online).

## Menjalankan
- Cara cepat: buka `index.html` langsung di browser (Chrome/Edge/Firefox).
- Untuk publikasi: unggah seluruh folder ke hosting statis (GitHub Pages, Netlify, server Apache/Nginx, dll.).

## Struktur
- `index.html` : tampilan.
- `app.js` : logika peta. Bagian KONFIGURASI di atas file berisi nama kolom, warna per subzona, dan basemap.
- `data/catalog.js` : daftar RDTR di menu "Pilih RDTR" (id, nama, wilayah, file data, file struktur, bbox, lampiran).
- `data/rdtr-<id>.js` : pola ruang (atribut KUGI sudah diterjemahkan dari domain GDB), batas SWP/blok, intensitas, tata bangunan, dan tabel ITBX lengkap (KBLI).
- `data/rdtr-<id>-struktur.js` : rencana struktur ruang (transportasi, telekomunikasi, energi, SDA, air minum, drainase, limbah, persampahan, prasarana lain, pusat pelayanan). Dimuat saat layer struktur dinyalakan.
- `lampiran/<id>/` : PDF lampiran asli dan gambar halamannya.

Data RDTR WP Kawasan Perkotaan Tanjung Uban dan RDTR WP Kawasan Tembeling Tanjung dikonversi dari basis data 06122026 (GDB + lampiran PDF 09.12.2026). Jika basis data diperbarui, konversi ulang perlu dijalankan lagi.

## Mengganti dengan data RDTR Anda
**Cara 1 (tanpa coding):** di tab Data, bagian "Muat data RDTR Anda", pilih file GeoJSON atau Shapefile .zip (.shp, .dbf, .shx, .prj). Aplikasi mendeteksi kolom otomatis, lalu Anda bisa mencocokkan kolom secara manual.

**Cara 2 (permanen, bisa banyak wilayah):** ekspor tiap layer dari QGIS/ArcGIS ke GeoJSON dengan CRS **EPSG:4326**, buat file `data/rdtr-<id>.js`:
```js
(window.RDTR_DATA = window.RDTR_DATA || {})['kotaku'] = { pola: {...}, batas: {...}, transport: {...}, telekom: {...}, sda: {...}, pusat: {...} };
```
lalu tambahkan entri di `data/catalog.js`: `{id:'kotaku', nama:'RDTR WP ...', wilayah:'Kec. ..., Kab/Kota ...', file:'data/rdtr-kotaku.js', bbox:[[latMin,lonMin],[latMax,lonMax]]}`. Data tiap RDTR baru dimuat saat dipilih. Link langsung ke satu RDTR: `index.html#kotaku`.
Kolom pola ruang yang dikenali otomatis (lihat `FIELD_CANDIDATES` di app.js): KODZON, NAMZON, KODSZN, NAMSZN, JNSRPR, KODWP, KODSWP, KODBLK, WADMKD, KDB, KLB, KDH, KTB, TINGGI. Jika nama kolom Anda berbeda, tambahkan ke daftar tersebut.

Untuk data besar (ribuan poligon), sederhanakan geometri dulu (QGIS: Vector > Geometry Tools > Simplify, atau mapshaper.org) atau sajikan sebagai vector tiles / GeoServer WMS.

## Fitur
Pilih RDTR per wilayah perencanaan (WP) dan filter Sub-WP (SWP); kotak putus-putus di peta menandai RDTR lain dan bisa diklik.
Tab Masukan: formulir usulan perubahan zona/subzona atau intensitas (KDB/KLB/KDH/ketinggian) beserta nama, kontak, alamat, dan titik lokasi yang dipilih di peta; daftar masukan bisa disalin sebagai CSV atau diunduh GeoJSON. Di hosting sendiri masukan tersimpan di localStorage browser masing-masing pengunjung; untuk mengumpulkan masukan dari banyak orang, ganti `Store.add`/`Store.init` di app.js agar mengirim ke server/API Anda (mis. Google Apps Script, Supabase, atau backend PHP).
Tab Data (layer + transparansi + legenda yang bisa di-filter + unggah data), tab Intensitas (peta KDB/KLB/KDH/ketinggian), tab Kegiatan (peta ITBX per kegiatan), klik zona untuk atribut/intensitas/kegiatan, cari koordinat atau kode blok/subzona, lat/lon kursor, zoom, ukur jarak & luas, layar penuh, ganti basemap (Carto, OSM, citra satelit Esri, kosong).

Catatan: data, nilai intensitas, dan matriks ITBX di paket ini adalah contoh, bukan ketentuan resmi.
