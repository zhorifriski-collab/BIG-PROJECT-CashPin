# CashPin - Aplikasi Pengatur Keuangan Pribadi

CashPin = **Cash** + **Pintar**. Aplikasi web untuk mengelola keuangan pribadi agar lebih teratur, terkontrol, dan terencana.
Tampilan memakai **HTML, CSS, JavaScript**. **PHP** dipakai agar data tersimpan dinamis di database (SQLite).

## Cara menjalankan (XAMPP)
1. Ekstrak folder `CashPin` ke `C:\xampp\htdocs\` sehingga menjadi `C:\xampp\htdocs\CashPin`.
2. Buka XAMPP Control Panel, klik **Start** pada **Apache** (MySQL tidak diperlukan).
3. Pastikan ekstensi `pdo_sqlite` aktif (default XAMPP sudah aktif). Jika belum: buka `php.ini`, hapus tanda `;` di depan `extension=pdo_sqlite`, lalu restart Apache.
4. Buka `http://localhost/CashPin/login.html`
5. Klik **Daftar**, isi nama, email/nomor HP, dan password minimal 6 karakter. Akun baru mulai tanpa riwayat transaksi (berisi contoh anggaran dan target tabungan).

Jika sebelumnya sudah memakai versi lama, hapus file `storage/cashpin.sqlite` lalu daftar ulang.
Jangan buka file HTML dengan klik dua kali (`file://...`) karena PHP hanya jalan lewat server.
Tanpa XAMPP: `php -S localhost:8000 router.php` di folder CashPin, lalu buka `http://localhost:8000/login.html`.

## Fitur (sesuai PPT)
| Halaman | File | Fungsi |
|---|---|---|
| Login | login.html | Verifikasi email dan password; ada Daftar dan Lupa password (lupa.html) |
| Beranda | beranda.html | Ringkasan saldo, total pemasukan, total pengeluaran, transaksi terbaru |
| Tambah Transaksi | tambah.html | Pilih jenis (pemasukan/pengeluaran), nominal, kategori, tanggal |
| Riwayat Transaksi | riwayat.html | Daftar semua transaksi dengan filter tanggal dan kategori |
| Anggaran | anggaran.html | Pengguna menetapkan batas pengeluaran per kategori |
| Target Tabungan | target.html | Buat target, tambah tabungan, lihat progres |
| Laporan | laporan.html | Laporan harian, mingguan, dan bulanan |
| Dompet | dompet.html | Saldo = total pemasukan - total pengeluaran |
| Profil | profil.html | Lihat info akun, ubah informasi akun dan password, keluar |

`index.html` hanya mengarahkan ke `login.html`.

## Struktur file
- `css/style.css` : gaya semua halaman
- `js/app.js` : logika tampilan; mengambil/mengirim data ke PHP lewat `fetch`
- `api/bootstrap.php` : koneksi database, sesi, fungsi bantu
- `api/akun.php` : daftar, masuk, keluar
- `api/lupa.php` : lupa password (link reset berlaku 15 menit; ditampilkan di layar karena belum ada server email)
- `api/data.php` : mengirim data pengguna yang login
- `api/transaksi.php`, `api/anggaran.php`, `api/target.php`, `api/profil.php` : menyimpan data
- `storage/` : database `cashpin.sqlite` (dibuat otomatis saat pertama dibuka)

## Alur kerja singkat
Halaman HTML dibuka -> `app.js` memanggil `api/data.php` -> PHP memeriksa sesi login dan mengambil data dari database ->
JavaScript menampilkan data ke halaman. Saat menyimpan data, `app.js` mengirim JSON ke file PHP yang sesuai.

## Keamanan yang dipakai
- Password disimpan dengan `password_hash()` dan dicek dengan `password_verify()`
- Query memakai prepared statement (PDO)
- Halaman data wajib login (sesi PHP); data tiap pengguna terpisah
- Input divalidasi di server (nominal, kategori, tanggal)
- Token reset password disimpan dalam bentuk hash dan hanya berlaku 15 menit
