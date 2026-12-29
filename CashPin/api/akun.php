<?php
// api/akun.php : daftar, masuk, dan keluar
require 'bootstrap.php';
$in = ambilInput();
$aksi = $in['aksi'] ?? '';

if ($aksi === 'keluar') {
  session_destroy();
  kirim(['ok' => true]);
}

$email = strtolower(trim($in['email'] ?? ''));
$pass = (string)($in['password'] ?? '');
if ($email === '' || strlen($email) > 100 || strlen($pass) < 6) {
  kirim(['error' => 'Isi email/nomor HP dan password minimal 6 karakter.'], 400);
}

if ($aksi === 'daftar') {
  $cek = $db->prepare("SELECT id FROM users WHERE email = ?");
  $cek->execute([$email]);
  if ($cek->fetch()) kirim(['error' => 'Email/nomor HP sudah terdaftar.'], 409);

  $nama = substr(trim($in['nama'] ?? ''), 0, 50) ?: 'Pengguna';
  $db->prepare("INSERT INTO users(nama,email,password) VALUES(?,?,?)")
     ->execute([$nama, $email, password_hash($pass, PASSWORD_DEFAULT)]);
  $uid = (int)$db->lastInsertId();

  // akun baru mulai tanpa riwayat transaksi (pemasukan dan pengeluaran dari awal)

  $st = $db->prepare("INSERT INTO anggaran(user_id,kategori,batas) VALUES(?,?,?)");
  foreach ([['Makanan',1000000],['Transport',500000],['Hiburan',300000],['Belanja',1200000],['Tagihan',1000000]] as $a)
    $st->execute([$uid, ...$a]);

  $st = $db->prepare("INSERT INTO target(user_id,nama,terkumpul,target,tenggat) VALUES(?,?,?,?,?)");
  foreach ([['Dana Darurat',4500000,10000000,'2027-06-30'],['Laptop Baru',3200000,8000000,'2027-09-30'],['Liburan',1000000,5000000,'2027-12-31']] as $t)
    $st->execute([$uid, ...$t]);

  session_regenerate_id(true);
  $_SESSION['uid'] = $uid;
  kirim(['ok' => true]);
}

if ($aksi === 'masuk') {
  $st = $db->prepare("SELECT id, password FROM users WHERE email = ?");
  $st->execute([$email]);
  $u = $st->fetch();
  if (!$u || !password_verify($pass, $u['password'])) kirim(['error' => 'Email/nomor HP atau password salah.'], 401);
  session_regenerate_id(true);
  $_SESSION['uid'] = (int)$u['id'];
  kirim(['ok' => true]);
}

kirim(['error' => 'Aksi tidak dikenal'], 400);
