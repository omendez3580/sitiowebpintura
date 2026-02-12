<?php
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

require_admin();
no_cache();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') out(['ok' => false, 'error' => 'Method not allowed'], 405);

$body = read_json_body();
$src = (string)($body['src'] ?? '');
if ($src === '') out(['ok' => false, 'error' => 'Missing src'], 400);

$pos = strpos($src, '/uploads/');
if ($pos === false) out(['ok' => false, 'error' => 'Invalid src'], 400);

$rel = substr($src, $pos); // /uploads/...
$root = dirname(__DIR__);
$uploadsDir = realpath($root . '/uploads');
if (!$uploadsDir) out(['ok' => false, 'error' => 'Uploads dir missing'], 500);

$full = realpath($root . $rel);
if (!$full || !file_exists($full)) out(['ok' => true]); // idempotente

if (strpos($full, $uploadsDir) !== 0) out(['ok' => false, 'error' => 'Forbidden'], 403);
if (!unlink($full)) out(['ok' => false, 'error' => 'Cannot delete file'], 500);

out(['ok' => true]);
