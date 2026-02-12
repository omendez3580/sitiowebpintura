<?php
declare(strict_types=1);
require __DIR__ . '/_bootstrap.php';

no_cache();
out(['ok' => true, 'is_admin' => is_admin()]);
