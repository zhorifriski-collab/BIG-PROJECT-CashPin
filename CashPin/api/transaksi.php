<?php
// api/transaksi.php : menyimpan transaksi baru
require 'bootstrap.php';
$uid = wajibLogin();
$in = ambilInput();

$kategori = ['Makanan','Transport','Belanja','Hiburan','Tagihan','Lainnya','Pemasukan'];
$nominal = (int)($in['nominal'] ?? 0);
$kat = $in['kategori'] ?? '';
$tgl = $in['tanggal'] ?? '';
$d = DateTime::createFromFormat('Y-m-d', $tgl);

if ($nominal == 0 || abs($nominal) > 1000000000000) kirim(['error' => 'Nominal tidak valid.'], 400);
if (!in_array($kat, $kategori, true)) kirim(['error' => 'Kategori tidak valid.'], 400);
if (!$d || $d->format('Y-m-d') !== $tgl) kirim(['error' => 'Tanggal tidak valid.'], 400);
// pemasukan harus positif, pengeluaran harus negatif
if (($kat === 'Pemasukan') !== ($nominal > 0)) kirim(['error' => 'Jenis dan nominal tidak sesuai.'], 400);

$nama = substr(trim($in['nama'] ?? ''), 0, 100) ?: $kat;
$db->prepare("INSERT INTO transaksi(user_id,tanggal,nama,kategori,nominal) VALUES(?,?,?,?,?)")
   ->execute([$uid, $tgl, $nama, $kat, $nominal]);
kirim(['ok' => true]);
