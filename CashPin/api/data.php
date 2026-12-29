<?php
// api/data.php : mengirim semua data milik pengguna yang sedang login
require 'bootstrap.php';
$uid = wajibLogin();

function daftar($db, $sql, $uid) { $s = $db->prepare($sql); $s->execute([$uid]); return $s->fetchAll(); }

$u = daftar($db, "SELECT nama, email FROM users WHERE id = ?", $uid)[0] ?? null;
if (!$u) { session_destroy(); kirim(['error' => 'Akun tidak ditemukan'], 401); }

kirim([
  'user' => $u,
  'transaksi' => daftar($db, "SELECT tanggal, nama, kategori, nominal FROM transaksi WHERE user_id = ? ORDER BY tanggal DESC, id DESC", $uid),
  'anggaran' => daftar($db, "SELECT kategori, batas FROM anggaran WHERE user_id = ?", $uid),
  'target' => daftar($db, "SELECT id, nama, terkumpul, target, tenggat FROM target WHERE user_id = ? ORDER BY id", $uid),
]);
