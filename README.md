# Web Belajar

Website belajar sederhana untuk GitHub Pages. Materi diisi sendiri lewat panel admin, tanpa perlu edit kode.

## Isi folder

- `index.html` : seluruh website (tampilan, kuis, panel admin)
- `data/materials.json` : tempat materi dan soal kuis disimpan (diubah otomatis oleh panel admin)

## Cara pasang di GitHub Pages

1. Buat repo baru di GitHub, misalnya `web-belajar` (Public).
2. Upload `index.html`, `data/materials.json`, dan `README.md` (pertahankan folder `data`).
3. Buka **Settings > Pages**. Pada *Build and deployment*, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
4. Tunggu 1 sampai 2 menit. Alamat webnya: `https://USERNAME.github.io/web-belajar/`

## Cara membuat token admin

1. Buka GitHub > **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.
2. Isi nama (misalnya `web-belajar-admin`) dan pilih masa berlaku.
3. Pada *Repository access*, pilih **Only select repositories**, lalu pilih repo web belajarmu.
4. Pada *Permissions > Repository permissions*, set **Contents** ke **Read and write**.
5. Klik **Generate token** dan salin tokennya (diawali `github_pat_`). Simpan di tempat aman.

## Cara pakai panel admin

1. Buka websitemu, klik tombol **Admin** di pojok kanan bawah.
2. Isi repo (`username/web-belajar`), branch (`main`), dan token. Klik **Masuk**.
3. Gunakan bar ungu di atas:
   - **+ Materi** untuk menambah materi (judul, penjelasan, contoh, ringkasan, gambar).
   - Tombol **↑ ↓ Edit Hapus** pada tiap kartu untuk mengatur urutan, mengubah, atau menghapus.
   - **Kelola kuis** untuk soal pilihan ganda.
   - **Pengaturan web** untuk judul, subjudul, dan pesan penutup.
4. Klik **Simpan ke GitHub**. Perubahan tayang untuk semua pelajar dalam sekitar 1 menit.
5. **Unduh JSON** membuat cadangan `materials.json`.

## Catatan keamanan

- Yang melindungi data adalah token GitHub-mu, bukan tombol Admin. Orang lain bisa membuka form login, tapi tanpa token milikmu mereka tidak bisa mengubah apa pun.
- Jangan membagikan token. Token hanya disimpan di tab browser saat kamu login dan hilang saat tab ditutup.
- Progres belajar tiap pelajar disimpan di browser mereka sendiri.

## Menambah gambar

Upload file gambar ke folder `images/` di repo, lalu tulis `images/namafile.png` pada kolom *Link gambar* di form materi.
