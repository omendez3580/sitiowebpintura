<?php
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

no_cache();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// (Opcional) por si algún día hay preflight (no debería si es mismo dominio)
if ($method === 'OPTIONS') {
  header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
  header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
  out(['ok' => true]);
}

$siteFile = __DIR__ . '/site.json'; // public_html/api/site.json

// ---------- GET: público ----------
if ($method === 'GET') {
  $data = [];
  if (file_exists($siteFile)) {
    $raw = file_get_contents($siteFile);
    $decoded = json_decode($raw ?: '[]', true);
    if (is_array($decoded)) $data = $decoded;
  }
  out($data);
}

// ---------- POST/PUT: admin guarda ----------
if ($method === 'POST' || $method === 'PUT') {
  require_admin();

  // lee JSON (puede venir grande)
  $raw = file_get_contents('php://input') ?: '';
  $decoded = json_decode($raw, true);

  if (!is_array($decoded)) {
    out(['ok' => false, 'error' => 'Invalid JSON body'], 400);
  }

  // guardado atómico (tmp + rename)
  $tmp = $siteFile . '.tmp_' . bin2hex(random_bytes(6));

  $json = json_encode($decoded, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  if ($json === false) {
    out(['ok' => false, 'error' => 'JSON encode failed'], 500);
  }

  if (file_put_contents($tmp, $json, LOCK_EX) === false) {
    out(['ok' => false, 'error' => 'Cannot write tmp file'], 500);
  }

  if (!rename($tmp, $siteFile)) {
    @unlink($tmp);
    out(['ok' => false, 'error' => 'Cannot finalize save'], 500);
  }

  // permisos razonables
  @chmod($siteFile, 0644);

  out(['ok' => true]);
}

// ---------- cualquier otro método ----------
out(['ok' => false, 'error' => 'Method not allowed'], 405);