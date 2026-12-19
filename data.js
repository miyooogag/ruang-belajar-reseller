const chapters = [
{
 id:"01", title:"Pengenalan Istilah App Premium", emoji:"🧸", subtitle:"Istilah dasar yang wajib dipahami reseller.",
 sections:[
  {title:"Jenis akun",items:[
   ["1P1U","1 profil hanya digunakan oleh 1 orang saja."],
   ["1P2U","1 profil digunakan oleh 2 orang, yaitu kamu dan buyer lainnya."],
   ["Private","Akun yang digunakan oleh 1 orang saja."],
   ["Sharing","Akun yang digunakan bersama oleh banyak orang. Biasanya bisa digunakan pada 5–10 perangkat, tergantung ketentuan aplikasi."]
  ]},
  {title:"Asal akun",items:[
   ["Acc cust / buyer","Akun yang berasal dari kamu atau pembeli."],
   ["Acc seller","Akun yang berasal dari owner atau penjual."]
  ]},
  {title:"Durasi & perpanjangan",items:[
   ["PPJ / Renew","Akun atau langganan yang bisa diperpanjang masa aktifnya."],
   ["Durasi","Jangka waktu yang diberikan kepada pembeli untuk menggunakan akun premium."]
  ]},
  {title:"Garansi",items:[
   ["FW / Fullgar","Singkatan dari Full Warranty atau garansi penuh."],
   ["NW / Nogar","Singkatan dari No Warranty atau tanpa garansi."],
   ["Full garansi","Jika terjadi error atau langganan tercancel/batal, pembeli dapat meminta akun pengganti kepada owner/seller selama tidak melanggar S&K."],
   ["No garansi","Jika terjadi error atau masalah lainnya pada akun premium, pembeli tidak mendapatkan akun pengganti."]
  ]},
  {title:"Status & istilah lain",items:[
   ["S & K","Singkatan dari Syarat dan Ketentuan yang berlaku pada aplikasi premium."],
   ["Nonaktif / Banned","Kondisi ketika akun dinonaktifkan atau diblokir karena terdeteksi adanya aktivitas mencurigakan."],
   ["BF / Back Free","Kondisi ketika langganan premium pada akun hilang atau tidak aktif karena pembayaran terdeteksi tidak sah."]
  ]},
 ],
 note:"Sebelum mengambil order, periksa jenis akun, durasi, asal akun, dan ketentuan garansinya. Jangan menjanjikan garansi yang tidak diberikan supplier."
},
{
 id:"02",title:"Ketentuan Akun Sharing",emoji:"🧸",subtitle:"Pahami aturan penggunaan dan penanganan screen limit.",
 sections:[
  {title:"Ketentuan utama",items:[
   ["Tidak boleh dijual kembali","Akun sharing tidak boleh dijual kembali kepada orang lain. Jika akun menjadi limit karena diperjualbelikan kembali, hal tersebut bukan tanggung jawab owner."],
   ["Ketentuan garansi","Garansi hanya berlaku apabila pengguna tidak melanggar S&K yang sudah ditentukan."],
   ["Komplain screen limit","Tidak menerima komplain mengenai limit screen pada akun sharing."],
   ["Pahami sebelum order","Baca dan pahami seluruh ketentuan sebelum melakukan pemesanan. Jika masih belum paham, pelajari kembali atau cari informasi tambahan terlebih dahulu."]
  ]},
  {title:"Panduan screen limit",items:[
   ["Coba tonton offline","Jika aplikasi mendukung fitur download, unduh film terlebih dahulu lalu tonton secara offline."],
   ["Tunggu akses kembali","Jika belum bisa, tunggu sampai akses menonton kembali tersedia."]
  ]},
  {title:"Penting",items:[
   ["Tulisan On Hold","Jika muncul tulisan “On Hold”, klik tanda X atau pilih “Not Right Now” saja."],
   ["Refund","Tidak menerima refund dalam bentuk apa pun. Refund hanya dikecualikan jika terdapat error pada akun atau kesalahan saat owner memproses akun."]
  ]}
 ],
 note:"ORDER = MENGERTI & SABAR. Dengan melakukan order, buyer dianggap sudah membaca dan memahami ketentuan."
},
{
 id:"03",title:"Pengenalan Garansi Refill",emoji:"🎐",subtitle:"Mengenal jenis garansi refill dan cara mengajukannya.",
 sections:[
  {title:"Apa itu refill?",items:[
   ["Refill","Refill adalah pengisian atau penggantian kembali layanan ketika layanan yang dibeli mengalami drop, sesuai ketentuan garansi dari penyedia."]
  ]},
  {title:"Jenis garansi refill",items:[
   ["No Refill","Tidak ada garansi. Jika layanan drop, meskipun baru selesai diproses, tidak ada refill atau refund. Pilih layanan bergaransi jika membutuhkan perlindungan lebih."],
   ["Refill 30 Days","Garansi jika layanan drop. Pengajuan harus dilakukan dalam 30 hari setelah order dan kesempatan refill hanya 1 kali."],
   ["Refill 365 Days","Garansi jika layanan drop. Pengajuan harus dilakukan dalam 365 hari setelah order dan kesempatan refill hanya 1 kali."]
  ]},
  {title:"Ketentuan pengajuan",items:[
   ["Masa garansi","Pengajuan refill tidak diterima setelah masa garansi berakhir."],
   ["Proses refill","Seller hanya menerima pengajuan dan tidak memantau penyelesaian refill. Proses refill ditangani oleh website, bukan admin."],
   ["Setelah refill","Admin tidak bertanggung jawab jika layanan kembali drop setelah proses refill selesai."],
   ["Jangan order bersamaan","Jangan melakukan order ke link yang sama secara bersamaan. Tunggu order pertama selesai terlebih dahulu."],
   ["Akun private atau dihapus","Jika akun diatur menjadi private atau dihapus, order dapat otomatis ditandai selesai dan refund tidak dijamin."]
  ]}
 ],
 note:"Selalu cek jenis refill, masa garansi, dan ketentuan supplier sebelum menawarkan layanan kepada buyer."
},
{
 id:"04",title:"Perbedaan YouTube & Viu Premium",emoji:"🥪",subtitle:"Mengenal sistem paket YouTube dan perbedaan paket Viu.",
 sections:[
  {title:"YouTube Famplan",items:[
   ["Sistem invite email","Menggunakan sistem undangan melalui email."],
   ["Data yang dibutuhkan","Hanya membutuhkan email customer, tidak perlu password."],
   ["Batas undangan","Menurut informasi supplier, satu email hanya bisa di-invite 2 kali per tahun."],
   ["Perpanjangan","Untuk YouTube di atas 1 bulan, sistem perpanjangan menggunakan email fresh setiap selesai masa billing."]
  ]},
  {title:"YouTube Indplan",items:[
   ["Data yang dibutuhkan","Membutuhkan email dan password akun."],
   ["Syarat akun","Gunakan fresh email atau akun yang belum pernah berlangganan Premium maupun menggunakan trial."]
  ]},
  {title:"Keluar dari Google Family — Android",items:[
   ["Langkah 1–2","Buka Play Store, lalu klik foto profil akun Google."],
   ["Langkah 3–4","Pilih menu Keluarga, lalu Kelola keluarga."],
   ["Langkah 5–6","Cari pengaturan/edit yang tersedia, kemudian pilih opsi Keluar dari grup keluarga."]
  ]},
  {title:"Keluar dari Google Family — iOS",items:[
   ["Langkah 1–3","Buka Safari, masuk ke Google, lalu login. Klik foto profil dan pilih Kelola Akun Google Anda."],
   ["Langkah 4–6","Masuk ke Orang & berbagi. Cari Keluarga Anda di Google, lalu klik Lihat grup keluarga."],
   ["Langkah 7–8","Klik ikon garis tiga di pojok kiri atas, lalu pilih Keluar dari grup keluarga."]
  ]},
  {title:"Viu Premium Basic",items:[
   ["Limit","Bukan anti-limit dan masih bisa mengalami limit, misalnya muncul banner hijau besar."],
   ["Perangkat","Maksimal login 2 perangkat."],
   ["Harga & akses","Harga lebih terjangkau dan tidak termasuk akses Viu Premium+."]
  ]},
  {title:"Viu Premium Anti Limit",items:[
   ["Limit","Menurut keterangan paket supplier, anti-limit dan tidak mengalami banner hijau besar seperti Basic."],
   ["Perangkat","Maksimal login 2 perangkat dan bisa login ke TV."],
   ["Harga & akses","Harga lebih mahal dibanding Basic dan tidak termasuk akses Viu Premium+."]
  ]},
  {title:"Viu Premium+",items:[
   ["Paket tersendiri","Memiliki plan sendiri, bukan termasuk paket Basic ataupun Anti Limit."],
   ["Sharing & perangkat","Biasanya sharing account sekitar 5 pengguna dengan batas 5 perangkat, sesuai paket supplier."],
   ["Akses konten","Hanya dapat mengakses film atau konten yang memiliki tanda (+)."]
  ]},
  {title:"Info fitur Viu terbaru",items:[
   ["Akses episode lebih awal","Fitur ini mirip WeTV Fast Track dan Vidio Express. Episode yang seharusnya tayang minggu depan bisa dibuka lebih awal dengan pembayaran tambahan."],
   ["Konten Premium+","Ada beberapa film atau konten yang hanya tersedia untuk pengguna Viu Premium+, bukan Viu Premium biasa."]
  ]}
 ],
 note:"Catatan supplier: akun Viu Basic dan Anti Limit yang dijelaskan bersifat private. Limit disebut berasal dari sistem Viu, bukan otomatis karena akun dibagikan ke banyak orang. Detail paket dan fitur dapat berbeda menurut supplier."
}
];

