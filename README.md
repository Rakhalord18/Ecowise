# EcoWise

Website demo pengelolaan sampah Kelompok 3 Prestige Pro. Seluruh 12 tampilan dalam PDF Modul 9 tersedia, termasuk **Profil → Edit Password**. Proyek memakai HTML, CSS, dan JavaScript biasa. Semua gambar dan video disertakan di folder `assets`.

## Coba website

Ekstrak ZIP, buka `index.html` di Chrome atau Edge, lalu pilih **Coba akun demo**. Akun ini dimulai dengan 500 EcoPoint. Untuk mencoba alur dari nol, buka **Daftar**. Simpan kode pemulihan yang muncul setelah pendaftaran untuk menggunakan **Lupa password**.

Untuk menjalankan melalui HTTP lokal, buka terminal di folder yang berisi `index.html`. Jika Python tersedia, jalankan `python -m http.server 8000` dan buka [EcoWise lokal](http://localhost:8000/).

## Unggah ke GitHub Pages

1. Buat atau buka repositori GitHub tujuan. Untuk akun GitHub Free, gunakan repositori publik.
2. Unggah **isi hasil ekstraksi** ke direktori utama repositori sehingga `index.html`, `css/`, `js/`, dan `assets/` berada di tingkat yang sama. Simpan perubahan di branch `main`.
3. Buka **Settings → Pages → Build and deployment**. Pilih **Deploy from a branch**, pilih **main** dan **/(root)**, lalu klik **Save**.
4. Setelah deployment selesai, buka alamat situs yang ditampilkan pada halaman **Pages**.

Navigasi memakai hash, misalnya `#pickup` dan `#marketplace/2`, sehingga tautan langsung dan refresh bekerja pada URL repositori. [Panduan sumber publikasi GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Alur yang dapat dicoba

| Fitur | Cara mencoba |
| --- | --- |
| Penjemputan dan dampak | Isi formulir **Pick Up Sampah** dan konfirmasi. Di riwayat, pilih **Catat hasil demo** untuk memasukkan berat dan, jika tersedia, angka pengurangan emisi. Hasil memperbarui **Dampak Lingkungan** dan saldo EcoPoint. |
| Quest dan hadiah | Selesaikan quest setelah melakukan tugasnya. Periksa saldo di **Point & Reward**, klaim hadiah, dan lihat kode demo di riwayat. |
| Edukasi | Buka salah satu dari tiga artikel atau putar salah satu dari tiga panduan video lokal berteks bahasa Indonesia. |
| Marketplace | Cari dan pilih produk, tambahkan ke keranjang, ubah jumlah, lalu simpan pesanan demo. Riwayat pesanan tersedia di keranjang. |
| Akun | Daftar dan login dengan email atau nomor HP. Buka **Profile** untuk mengubah data, foto, atau kata sandi. Kata sandi awal akun contoh untuk mencoba **Edit Password** adalah `EcoWiseDemo1`. |

## Data dan aturan demo

- Akun, profil, dan aktivitas disimpan di `localStorage` browser. Sesi memakai `sessionStorage`, atau `localStorage` jika **Ingat saya** dipilih. Data terpisah per akun dan lokasi website. Menghapus data situs akan menghapus progres di perangkat tersebut.
- Akun ini untuk demonstrasi lokal. Gunakan identitas contoh dan kata sandi khusus demo. Kata sandi dan kode pemulihan disimpan sebagai hasil derivasi PBKDF2. Pemulihan hanya tersedia di browser tempat akun dibuat.
- Setiap quest memberi **70 EcoPoint** sekali per periode. Quest harian berganti setiap hari, mingguan setiap Senin, dan bulanan setiap awal bulan menurut waktu perangkat.
- Untuk menghubungkan layar pada prototipe, hasil penimbangan demo menghasilkan **10 EcoPoint per kg**. Saldo berlaku satu tahun sejak perolehan poin terakhir. Angka dampak diperbarui dari hasil yang dicatat pengguna.
- Permintaan penjemputan, klaim hadiah, dan pesanan merupakan simulasi di perangkat. Website berjalan tanpa database, backend, pembayaran, atau layanan pengiriman. Akun dan aktivitas tidak tersinkron antarperangkat.

