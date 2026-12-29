<?php
// api/anggaran.php : menetapkan batas pengeluaran per kategori (batas 0 = hapus batas)
require 'bootstrap.php';
$uid = wajibLogin();
$in = ambilInput();

$kategori = ['Makanan','Transport','Belanja','Hiburan','Tagihan','Lainnya'];
$k = $in['kategori'] ?? '';
$batas = (int)($in['batas'] ?? 0);
if (!in_array($k, $kategori, true)) kirim(['error' => 'Kategori tidak valid.'], 400);
if ($batas > 1000000000000) kirim(['error' => 'Nominal terlalu besar.'], 400);

if ($batas <= 0) {
  $db->prepare("DELETE FROM anggaran WHERE user_id = ? AND kategori = ?")->execute([$uid, $k]);
} else {
  $db->prepare("INSERT INTO anggaran(user_id,kategori,batas) VALUES(?,?,?)
                ON CONFLICT(user_id,kategori) DO UPDATE SET batas = excluded.batas")->execute([$uid, $k, $batas]);
}
kirim(['ok' => true]);
