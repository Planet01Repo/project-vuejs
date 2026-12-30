<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$root = dirname(__DIR__);
$dataDir = __DIR__ . '/data';
$ordersFile = $dataDir . '/orders.json';
$configFile = $root . '/montaro-config.json';
$imagesDir = $root . '/images';

$local = __DIR__ . '/local-config.php';
$adminPassword = 'montaro';
if (is_readable($local)) {
    $cfg = include $local;
    if (is_array($cfg) && !empty($cfg['admin_password'])) {
        $adminPassword = (string) $cfg['admin_password'];
    }
}

$statuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

function jsonOut(int $code, array $payload): void
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function readBody(): array
{
    $raw = file_get_contents('php://input') ?: '{}';
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function adminPwd(): ?string
{
    $h = $_SERVER['HTTP_X_ADMIN_PASSWORD'] ?? '';
    return $h !== '' ? $h : null;
}

function checkAuth(string $expected): void
{
    if (adminPwd() !== $expected) {
        jsonOut(401, ['message' => 'Unauthorized']);
    }
}

function statusLabel(string $status): string
{
    return ucwords(str_replace('_', ' ', $status));
}

function publicOrder(array $order): array
{
    $c = $order['customer'] ?? [];
    return [
        'id' => $order['id'] ?? '',
        'placedAt' => $order['placedAt'] ?? '',
        'status' => $order['status'] ?? 'pending',
        'statusLabel' => statusLabel($order['status'] ?? 'pending'),
        'deliverySlot' => $order['deliverySlot'] ?? ($c['deliverySlot'] ?? ''),
        'customer' => [
            'name' => $c['name'] ?? '',
            'phone' => $c['phone'] ?? '',
            'address' => $c['address'] ?? '',
            'mapUrl' => $c['mapUrl'] ?? '',
        ],
        'lines' => $order['lines'] ?? [],
        'subtotal' => $order['subtotal'] ?? 0,
        'payment' => $order['payment'] ?? 'Cash on Delivery',
        'history' => $order['history'] ?? [],
    ];
}

function readOrders(string $file): array
{
    if (!is_readable($file)) {
        return [];
    }
    $data = json_decode(file_get_contents($file) ?: '[]', true);
    return is_array($data) ? $data : [];
}

function saveOrders(string $file, array $orders): void
{
    global $dataDir;
    if (!is_dir($dataDir)) {
        mkdir($dataDir, 0755, true);
    }
    file_put_contents($file, json_encode($orders, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n");
}

$uri = $_SERVER['REQUEST_URI'] ?? '/';
$path = parse_url($uri, PHP_URL_PATH) ?: '/';
$path = preg_replace('#^/api#', '', $path) ?: '/';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($path === '/orders' && $method === 'POST') {
    $body = readBody();
    $now = date('c');
    $order = array_merge($body, [
        'id' => $body['id'] ?? ('MT-' . strtoupper(substr(base_convert((string) time(), 10, 36), -6))),
        'placedAt' => $body['placedAt'] ?? $now,
        'status' => 'pending',
        'history' => [['status' => 'pending', 'at' => $now, 'note' => 'Order received']],
    ]);
    $orders = readOrders($ordersFile);
    array_unshift($orders, $order);
    saveOrders($ordersFile, $orders);
    jsonOut(200, ['ok' => true, 'order' => publicOrder($order)]);
}

if (preg_match('#^/orders/([^/]+)$#', $path, $m) && $method === 'GET') {
    $id = urldecode($m[1]);
    foreach (readOrders($ordersFile) as $order) {
        if (($order['id'] ?? '') === $id) {
            jsonOut(200, publicOrder($order));
        }
    }
    jsonOut(404, ['message' => 'Order not found']);
}

if ($path === '/admin/login' && $method === 'POST') {
    $body = readBody();
    if (($body['password'] ?? '') === $adminPassword) {
        jsonOut(200, ['ok' => true]);
    }
    jsonOut(401, ['message' => 'Wrong password']);
}

if ($path === '/admin/config' && $method === 'GET') {
    if (!is_readable($configFile)) {
        jsonOut(500, ['message' => 'montaro-config.json not found']);
    }
    readfile($configFile);
    exit;
}

if ($path === '/admin/config' && $method === 'PUT') {
    checkAuth($adminPassword);
    $body = readBody();
    $json = json_encode($body, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n";
    if (file_put_contents($configFile, $json) === false) {
        jsonOut(500, ['message' => 'Could not write montaro-config.json']);
    }
    jsonOut(200, ['ok' => true, 'message' => 'Saved. Config updated on server.']);
}

if ($path === '/admin/orders' && $method === 'GET') {
    checkAuth($adminPassword);
    jsonOut(200, ['statuses' => $statuses, 'orders' => readOrders($ordersFile)]);
}

if (preg_match('#^/admin/orders/([^/]+)/status$#', $path, $m) && $method === 'PATCH') {
    checkAuth($adminPassword);
    $id = urldecode($m[1]);
    $body = readBody();
    $newStatus = $body['status'] ?? '';
    if (!in_array($newStatus, $statuses, true)) {
        jsonOut(400, ['message' => 'Invalid status']);
    }
    $orders = readOrders($ordersFile);
    $found = null;
    foreach ($orders as &$order) {
        if (($order['id'] ?? '') === $id) {
            $now = date('c');
            $order['status'] = $newStatus;
            $order['history'] = $order['history'] ?? [];
            $order['history'][] = ['status' => $newStatus, 'at' => $now, 'note' => 'Updated in admin'];
            $found = $order;
            break;
        }
    }
    unset($order);
    if (!$found) {
        jsonOut(404, ['message' => 'Order not found']);
    }
    saveOrders($ordersFile, $orders);
    jsonOut(200, ['ok' => true, 'order' => $found]);
}

if ($path === '/admin/upload' && $method === 'POST') {
    checkAuth($adminPassword);
    $body = readBody();
    $safe = preg_replace('/[^a-zA-Z0-9._-]/', '-', (string) ($body['filename'] ?? 'upload.png'));
    $b64 = (string) ($body['dataBase64'] ?? '');
    $b64 = preg_replace('#^data:[^;]+;base64,#', '', $b64);
    if ($b64 === '') {
        jsonOut(400, ['message' => 'Missing dataBase64']);
    }
    $bin = base64_decode($b64, true);
    if ($bin === false) {
        jsonOut(400, ['message' => 'Invalid base64']);
    }
    if (!is_dir($imagesDir)) {
        mkdir($imagesDir, 0755, true);
    }
    file_put_contents($imagesDir . '/' . $safe, $bin);
    jsonOut(200, ['url' => '/images/' . $safe]);
}

jsonOut(404, ['message' => 'API route not found', 'path' => $path]);