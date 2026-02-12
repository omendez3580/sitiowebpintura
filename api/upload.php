<?php
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

no_cache();

// SOLO POST
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
  out(['ok' => false, 'error' => 'Method not allowed'], 405);
}

// requiere sesión admin
require_admin();

// valida archivo
if (!isset($_FILES['file'])) {
  out(['ok' => false, 'error' => 'Missing file field'], 400);
}

$f = $_FILES['file'];

if (!is_array($f) || ($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
  $err = (int)($f['error'] ?? -1);
  out(['ok' => false, 'error' => 'Upload error', 'code' => $err], 400);
}

$tmp = (string)$f['tmp_name'];
$orig = (string)($f['name'] ?? 'upload');

// seguridad básica
if (!is_uploaded_file($tmp)) {
  out(['ok' => false, 'error' => 'Invalid upload'], 400);
}

// valida que sea imagen real
$imgInfo = @getimagesize($tmp);
if (!$imgInfo) {
  out(['ok' => false, 'error' => 'File is not a valid image'], 415);
}

$mime = (string)($imgInfo['mime'] ?? '');
$allowed = [
  'image/jpeg' => 'jpg',
  'image/png'  => 'png',
  'image/webp' => 'webp',
  'image/gif'  => 'gif',
];

if (!isset($allowed[$mime])) {
  out(['ok' => false, 'error' => "Unsupported image type ($mime)"], 415);
}

$ext = $allowed[$mime];

// carpeta /uploads (afuera de /api)
$root = dirname(__DIR__);              // public_html
$uploadsDir = $root . '/uploads';

if (!is_dir($uploadsDir)) {
  if (!mkdir($uploadsDir, 0755, true)) {
    out(['ok' => false, 'error' => 'Cannot create uploads dir'], 500);
  }
}

// nombre único
$rand = bin2hex(random_bytes(10));
$base = preg_replace('/[^a-zA-Z0-9_\-\.]/', '_', pathinfo($orig, PATHINFO_FILENAME));
$base = $base ?: 'img';
$filename = $base . '_' . date('Ymd_His') . '_' . $rand . '.' . $ext;

$dest = $uploadsDir . '/' . $filename;

if (!move_uploaded_file($tmp, $dest)) {
  out(['ok' => false, 'error' => 'Cannot move uploaded file'], 500);
}

@chmod($dest, 0644);

// URL pública que tu React guardará en el JSON
$url = '/uploads/' . $filename;

out(['ok' => true, 'url' => $url, 'mime' => $mime, 'size' => (int)filesize($dest)]);