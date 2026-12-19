# Ruang Belajar Reseller

Web belajar dengan panel admin nama + password. Materi dan video yang
diupload admin **tayang untuk semua pengunjung** (disimpan publik di
Vercel Blob), bukan hanya di browser admin.

## Cara pakai (dari HP)

1. Buka https://ruang-belajar-reseller.vercel.app
2. Tap tombol **Admin** di pojok kanan bawah, isi nama + password.
3. **+ Materi** / **Edit**: isi materi, pilih file video (maks 20MB),
   lalu **Simpan**. Video langsung terupload ke server dan materi
   otomatis tersimpan & tayang.
4. Perubahan lain (kuis, pengaturan, urutan): klik
   **Simpan & Tayangkan**.

## Setup sekali saja (wajib agar upload jalan)

Di dashboard Vercel project `ruang-belajar-reseller`:
**Storage > Create Database > Blob > Connect to Project**, lalu
**Redeploy**. Itu menambahkan `BLOB_READ_WRITE_TOKEN` otomatis di
server. Token tidak pernah dikirim lewat chat dan tidak ada di kode.

## Struktur

- `index.html` — tampilan + panel admin
- `api/upload-token.js` — memberi izin upload video setelah cek
  nama/password admin; file dikirim langsung HP -> Vercel Blob
- `api/data.js` — baca/simpan data materi publik di Blob
  (`data/materials.json`)
- `materials.json` — data awal / cadangan bila Blob belum terhubung
