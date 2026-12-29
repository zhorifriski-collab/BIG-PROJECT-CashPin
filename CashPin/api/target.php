<?php
// api/target.php : membuat target tabungan dan menambahkan tabungan
require 'bootstrap.php';
$uid = wajibLogin();
$in = ambilInput();

if (($in['aksi'] ?? '') === 'tambah') {
  $nama = substr(trim($in['nama'] ?? ''), 0, 50);
  $nominal = (int)($in['nominal'] ?? 0);
  $tenggat = $in['tenggat'] ?? '';
  $d = DateTime::createFromFormat('Y-m-d', $tenggat);
  if ($tenggat !== '' && (!$d || $d->format('Y-m-d') !== $tenggat)) kirim(['error' => 'Tanggal tenggat tidak valid.'], 400);
  if ($nama === '' || $nominal <= 0 || $nominal > 1000000000000) kirim(['error' => 'Nama dan nominal target wajib diisi.'], 400);
  $db->prepare("INSERT INTO target(user_id,nama,terkumpul,target,tenggat) VALUES(?,?,0,?,?)")
     ->execute([$uid, $nama, $nominal, $tenggat]);
  kirim(['ok' => true]);
}

if (($in['aksi'] ?? '') === 'setor') {
  $nominal = (int)($in['nominal'] ?? 0);
  if ($nominal <= 0 || $nominal > 1000000000000) kirim(['error' => 'Nominal tabungan tidak valid.'], 400);
  $st = $db->prepare("UPDATE target SET terkumpul = terkumpul + ? WHERE id = ? AND user_id = ?");
  $st->execute([$nominal, (int)($in['id'] ?? 0), $uid]);
  if (!$st->rowCount()) kirim(['error' => 'Target tidak ditemukan.'], 404);
  kirim(['ok' => true]);
}

kirim(['error' => 'Aksi tidak dikenal'], 400);
