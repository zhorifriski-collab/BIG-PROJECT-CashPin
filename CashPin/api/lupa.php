<?php
// api/lupa.php : lupa password (minta link reset, lalu simpan password baru)
require 'bootstrap.php';
$in = ambilInput();
$aksi = $in['aksi'] ?? '';

if ($aksi === 'minta') {
  $email = strtolower(trim($in['email'] ?? ''));
  $st = $db->prepare("SELECT id FROM users WHERE email = ?");
  $st->execute([$email]);
  $u = $st->fetch();
  $hasil = ['ok' => true];
  if ($u) {
    $token = bin2hex(random_bytes(16));                       // kode acak sekali pakai
    $db->prepare("DELETE FROM reset_password WHERE user_id = ?")->execute([$u['id']]);
    $db->prepare("INSERT INTO reset_password(user_id,token,kadaluarsa) VALUES(?,?,?)")
       ->execute([$u['id'], hash('sha256', $token), time() + 900]);   // berlaku 15 menit
    // Prototipe belum punya server email, jadi link ditampilkan langsung di layar.
    $hasil['link'] = 'lupa.html?token=' . $token;
  }
  kirim($hasil);
}

if ($aksi === 'reset') {
  $pass = (string)($in['password'] ?? '');
  if (strlen($pass) < 6) kirim(['error' => 'Password baru minimal 6 karakter.'], 400);
  $st = $db->prepare("SELECT user_id FROM reset_password WHERE token = ? AND kadaluarsa > ?");
  $st->execute([hash('sha256', (string)($in['token'] ?? '')), time()]);
  $r = $st->fetch();
  if (!$r) kirim(['error' => 'Link reset tidak valid atau sudah kedaluwarsa.'], 400);
  $db->prepare("UPDATE users SET password = ? WHERE id = ?")->execute([password_hash($pass, PASSWORD_DEFAULT), $r['user_id']]);
  $db->prepare("DELETE FROM reset_password WHERE user_id = ?")->execute([$r['user_id']]);
  kirim(['ok' => true]);
}

kirim(['error' => 'Aksi tidak dikenal'], 400);
