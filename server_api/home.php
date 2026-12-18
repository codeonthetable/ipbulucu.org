<?php
// Only these three public pages may embed the connection address. The static export stays shareable.
header('Cache-Control: private, no-store, max-age=0');
header('X-LiteSpeed-Cache-Control: no-cache');
header('CDN-Cache-Control: no-store');
$path = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH);
$templates = ['/' => '/index.html', '/en/' => '/en/index.html', '/ip-sorgulama/' => '/ip-sorgulama/index.html'];
if (!is_string($path) || !isset($templates[$path])) {
    http_response_code(404);
    exit;
}

$html = file_get_contents(dirname(__DIR__) . $templates[$path]);
if ($html === false) {
    http_response_code(503);
    exit;
}
header('Content-Type: text/html; charset=utf-8');
if (!array_key_exists('ip', $_GET)) {
    require_once __DIR__ . '/common.php';
    $address = $_SERVER['REMOTE_ADDR'] ?? '';
    if (getenv('IPBULUCU_TRUST_PROXY_HEADERS') === '1') {
        $address = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['HTTP_X_REAL_IP'] ?? $address;
    }
    if (ipb_public_ip($address)) {
        $marker = 'data-ipb-initial="">';
        $html = str_replace($marker . '…</strong>', $marker . htmlspecialchars($address, ENT_QUOTES, 'UTF-8') . '</strong>', $html);
    }
}
echo $html;
