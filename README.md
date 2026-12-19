# Ruang Belajar Reseller

Template website belajar reseller versi awal. Sudah berisi materi yang terkumpul sejauh ini (Bab 01–04).

## Cara menjalankan
1. Ekstrak ZIP.
2. Buka `index.html` di browser untuk preview.
3. Untuk deploy, upload folder ini ke Netlify, Vercel (static), atau GitHub Pages.

Tidak perlu install Node.js atau database. Ini website statis HTML, CSS, dan JavaScript.

## Fitur
- Tampilan responsif untuk HP dan desktop.
- Daftar bab dan pencarian materi.
- Tombol salin per bab.
- Checklist selesai belajar dan progress tersimpan di browser perangkat tersebut.

## Mengubah atau menambah materi
Edit array `chapters` di file `app.js`. Setiap bab memiliki `id`, `title`, `emoji`, `subtitle`, `sections`, dan `note`.
Materi tambahan yang dikirim nanti bisa dimasukkan ke array tersebut.

## Catatan
Konten produk mengikuti materi yang diberikan pengguna. Detail paket, batas perangkat, garansi, dan fitur layanan dapat berbeda menurut supplier atau berubah sewaktu-waktu. Pastikan ketentuan terkini sebelum menjual.
