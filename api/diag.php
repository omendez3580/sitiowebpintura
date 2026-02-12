<?php
header('Content-Type: application/json; charset=utf-8');

error_reporting(E_ALL);
ini_set('display_errors', '1');
ini_set('log_errors', '1');
ini_set('error_log', __DIR__ . '/__php_errors.log');

$secure = false;
if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') $secure = true;
if (!empty($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https') $secure = true;

echo json_encode([
  'ok' => true,
  'php_version' => PHP_VERSION,
  'php_version_id' => PHP_VERSION_ID,
  'https' => $secure,
  'cwd' => __DIR__,
  '_bootstrap_exists' => file_exists(__DIR__ . '/_bootstrap.php'),
  'session_save_path' => session_save_path(),
  'server_software' => $_SERVER['SERVER_SOFTWARE'] ?? null,
], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
