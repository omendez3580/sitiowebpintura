<?php
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

no_cache();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
  out(['ok' => false, 'error' => 'Method not allowed'], 405);
}

$_SESSION = [];
session_destroy();
out(['ok' => true]);
