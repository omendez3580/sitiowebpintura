<?php
// public_html/api/_bootstrap.php

// (Opcional) si quieres ver errores en dev, ponlo en 1 temporalmente:
// ini_set('display_errors', '1');
// ini_set('display_startup_errors', '1');
// error_reporting(E_ALL);

// ===== DEBUG LOGGER (temporal) =====
error_reporting(E_ALL);

// 1) Log a un archivo dentro de /api
ini_set('log_errors', '1');
ini_set('error_log', __DIR__ . '/__php_errors.log');

// 2) (Temporal) mostrar errores en pantalla para ver el 500 directo.
//    Cuando lo arregles, regresa display_errors a '0'.
ini_set('display_errors', '1');
ini_set('display_startup_errors', '1');

// 3) Capturar FATAL errors (los que causan 500 sin salida)
register_shutdown_function(function () {
  $e = error_get_last();
  if ($e && in_array($e['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
    @file_put_contents(
      __DIR__ . '/__php_errors.log',
      "\n[FATAL] {$e['message']} in {$e['file']}:{$e['line']}\n",
      FILE_APPEND
    );
  }
});
// ===== END DEBUG LOGGER =====

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function no_cache(): void {
  header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
  header('Pragma: no-cache');
}

function out(array $data, int $status = 200) {
  http_response_code($status);
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

// ==== CONFIG (CAMBIA ESTO) ====
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'PAss'; // pon una fuerte
// ==============================

// Detecta HTTPS incluso detrás de proxy/CDN
$secure = false;
if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') $secure = true;
if (!empty($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https') $secure = true;

// Recomendado: nombre de sesión propio (evita choques con otras apps)
session_name('ppsid');

// Cookies de sesión: clave para que /api vea la sesión
if (PHP_VERSION_ID >= 70300) {
  session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'domain' => '',          // normalmente vacío
    'secure' => $secure,
    'httponly' => true,
    'samesite' => 'Lax',
  ]);
} else {
  // fallback PHP <7.3 (raro, pero por si acaso)
  session_set_cookie_params(0, '/; samesite=Lax', '', $secure, true);
}

session_start();

function is_admin(): bool {
  return !empty($_SESSION['is_admin']);
}

function require_admin(): void {
  if (!is_admin()) {
    no_cache();
    out(['ok' => false, 'error' => 'Unauthorized'], 401);
  }
}

function read_json_body(): array {
  $raw = file_get_contents('php://input') ?: '';
  $j = json_decode($raw, true);
  if (!is_array($j)) out(['ok' => false, 'error' => 'Invalid JSON'], 400);
  return $j;
}
