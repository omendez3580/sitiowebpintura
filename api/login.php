<?php
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

no_cache();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
  out(['ok' => false, 'error' => 'Method not allowed'], 405);
}

$body = read_json_body();
$user = (string)($body['user'] ?? '');
$pass = (string)($body['password'] ?? '');

if ($user === ADMIN_USER && hash_equals(ADMIN_PASS, $pass)) {
  $_SESSION['is_admin'] = 1;
  out(['ok' => true]);
}

out(['ok' => false, 'error' => 'Invalid credentials'], 401);
