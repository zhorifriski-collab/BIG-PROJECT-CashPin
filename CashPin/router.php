<?php
// Hanya untuk "php -S" (server bawaan PHP): blokir akses langsung ke database.
// Di XAMPP file ini tidak dipakai, perlindungan dilakukan oleh storage/.htaccess.
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (preg_match('#^/(storage|api/bootstrap\.php)#', $path)) { http_response_code(403); exit('Forbidden'); }
return false;
