<?php
// api/bootstrap.php : dipakai semua file PHP (koneksi database, sesi, fungsi bantu)
date_default_timezone_set('Asia/Jakarta');
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();
header('Content-Type: application/json; charset=utf-8');

// Database SQLite otomatis dibuat di folder storage (tidak perlu import apa pun)
$db = new PDO('sqlite:' . __DIR__ . '/../storage/cashpin.sqlite');
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$db->exec("PRAGMA foreign_keys = ON");
$db->exec("CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT, nama TEXT, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS transaksi(
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tanggal TEXT, nama TEXT, kategori TEXT, nominal INTEGER);
CREATE TABLE IF NOT EXISTS anggaran(
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kategori TEXT NOT NULL, batas INTEGER NOT NULL, UNIQUE(user_id, kategori));
CREATE TABLE IF NOT EXISTS target(
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nama TEXT, terkumpul INTEGER DEFAULT 0, target INTEGER, tenggat TEXT);
CREATE TABLE IF NOT EXISTS reset_password(
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, token TEXT NOT NULL, kadaluarsa INTEGER NOT NULL)");

// kirim hasil JSON lalu berhenti
function kirim($data, $kode = 200) {
  http_response_code($kode);
  echo json_encode($data);
  exit;
}
// ambil data JSON dari browser (hanya POST + JSON, ini sekaligus menolak form dari situs lain)
function ambilInput() {
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') kirim(['error' => 'Metode harus POST'], 405);
  if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') === false) kirim(['error' => 'Format salah'], 415);
  return json_decode(file_get_contents('php://input'), true) ?: [];
}
// pastikan sudah login, kembalikan id pengguna
function wajibLogin() {
  if (empty($_SESSION['uid'])) kirim(['error' => 'Belum login'], 401);
  return (int)$_SESSION['uid'];
}
