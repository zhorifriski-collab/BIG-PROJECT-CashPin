<?php
// api/profil.php : mengubah nama/email dan password akun
require 'bootstrap.php';
$uid = wajibLogin();
$in = ambilInput();

if (($in['aksi'] ?? '') === 'info') {
  $nama = substr(trim($in['nama'] ?? ''), 0, 50);
  $email = strtolower(trim($in['email'] ?? ''));
  if ($nama === '' || $email === '' || strlen($email) > 100) kirim(['error' => 'Nama dan email/nomor HP wajib diisi.'], 400);
  $cek = $db->prepare("SELECT id FROM users WHERE email = ? AND id <> ?");
  $cek->execute([$email, $uid]);
  if ($cek->fetch()) kirim(['error' => 'Email/nomor HP sudah dipakai akun lain.'], 409);
  $db->prepare("UPDATE users SET nama = ?, email = ? WHERE id = ?")->execute([$nama, $email, $uid]);
  kirim(['ok' => true]);
}

if (($in['aksi'] ?? '') === 'password') {
  $baru = (string)($in['baru'] ?? '');
  if (strlen($baru) < 6) kirim(['error' => 'Password baru minimal 6 karakter.'], 400);
  $st = $db->prepare("SELECT password FROM users WHERE id = ?");
  $st->execute([$uid]);
  $u = $st->fetch();
  if (!$u || !password_verify((string)($in['lama'] ?? ''), $u['password'])) kirim(['error' => 'Password lama salah.'], 400);
  $db->prepare("UPDATE users SET password = ? WHERE id = ?")->execute([password_hash($baru, PASSWORD_DEFAULT), $uid]);
  kirim(['ok' => true]);
}

kirim(['error' => 'Aksi tidak dikenal'], 400);
