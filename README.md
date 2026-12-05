# RuangSaku

Aplikasi web untuk mencatat pemasukan, pengeluaran, dan perpindahan dana antarkategori. Proyek ini menggunakan HTML, CSS, dan JavaScript biasa. Berkas siap dijalankan langsung melalui server statis, tanpa instalasi paket, proses build, atau database.

## Coba di komputer

Ekstrak ZIP, lalu buka terminal di folder yang berisi `index.html`. Jika Python 3 terpasang, jalankan perintah berikut di Windows.

```sh
py -m http.server 8000 --bind 127.0.0.1
```

Di macOS atau Linux, gunakan `python3` sebagai pengganti `py`. Buka [http://localhost:8000](http://localhost:8000). Server lokal diperlukan karena aplikasi memuat modul JavaScript. Tekan Ctrl+C di terminal untuk menghentikannya.

## Simpan kode ke GitHub

1. Buat repositori baru, misalnya `ruangsaku`. Pilih **Private** jika kode dan contoh catatan hanya untuk Anda.
2. Dari halaman repositori, pilih opsi unggah berkas. Unggah **isi folder hasil ekstraksi**, termasuk folder `fonts/`. Pastikan `index.html` berada di tingkat teratas repositori.
3. Simpan perubahan dengan **Commit changes**.

## Terbitkan situs lewat GitHub Pages (opsional)

Di repositori yang mendukung Pages, buka **Settings → Pages**. Pada **Build and deployment**, pilih **Deploy from a branch**, lalu cabang **main** dan folder **/(root)**. Klik **Save**. Setelah proses publikasi selesai, tautan situs muncul pada halaman Pages.

GitHub Pages umumnya menerbitkan situs yang dapat dibuka publik. Login ChatGPT pada versi sebelumnya disediakan oleh hosting asal. Periksa nama dan nominal transaksi contoh di fungsi `exampleBook()` pada `model.js` sebelum mempublikasikannya. [Panduan resmi GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Catatan pribadi dan perpindahan data

Pilih **Kelola data → Buka catatan pribadi** untuk mulai dari saldo nol. Gunakan menu **Anggaran** untuk mengatur persentase dan **Tambah transaksi** untuk mencatat. Gaji dapat dibagi otomatis sesuai persentase. Pemasukan lain dapat dimasukkan seluruhnya ke satu kategori.

Transaksi pribadi tersimpan dalam browser untuk alamat situs yang sedang dibuka. Untuk pindah ke alamat baru, buka dompet pribadi di situs lama, lalu pilih **Kelola data → Unduh cadangan JSON**. Di situs baru, buka catatan pribadi dan pilih **Kelola data → Pulihkan dari cadangan**. Pemulihan menggantikan isi dompet yang dipilih. Simpan berkas cadangan pribadi di luar repositori.

## Mengatur kategori dan menu

Di formulir **Tambah transaksi** atau **Ubah transaksi**, klik **Edit kategori** di sebelah pilihan kategori. Ubah nama, warna, dan persentasenya, atau pilih **Tambah kategori**. Klik **Simpan kategori**, lalu lanjutkan transaksi. Nama dan warna berlaku untuk semua halaman dompet ini. Persentase yang diubah berlaku mulai bulan yang tertera pada editor. Total persentase harus 100%.

Dari panel kiri, pilih **Atur menu** untuk mengganti nama dan urutan halaman Ringkasan, Transaksi, dan Anggaran. Klik **Simpan menu**. Pilihan **Gunakan menu bawaan** mengembalikan susunan awal setelah disimpan. Pengaturan mengikuti dompet aktif dan disertakan dalam cadangan JSON.

## Berkas yang biasa diubah

| Berkas | Kegunaan |
| --- | --- |
| `index.html` | Struktur halaman, judul situs, dan navigasi dasar |
| `style.css` | Warna, tipografi, tata letak desktop dan ponsel |
| `app.js` | Formulir, navigasi, penyimpanan lokal, ekspor dan impor |
| `model.js` | Kategori awal, data contoh, pembagian anggaran dan perhitungan saldo |
| `charts.js` | Kartu saldo, diagram alokasi, dan grafik arus kas |
| `icons.js` dan `icon.svg` | Ikon antarmuka dan logo |
| `fonts/` | Font DM Sans beserta lisensinya |
