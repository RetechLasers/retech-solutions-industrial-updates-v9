<?php
// ===========================================================================
// Retech Solutions — admin content storage API
//
//   GET  → returns content.json (all admin-published site content)
//   POST → { "secret": "...", "content": { "retech_*": ... } }
//          verifies the secret and atomically rewrites content.json
//
// ---------------------------------------------------------------------------
// SETUP (one time):
//   1. CHANGE $SECRET below. It must be EXACTLY the password you type into
//      the site's Admin login. If you later change your admin password from
//      the panel, change it here too — otherwise saves are rejected (403).
//   2. Make sure this folder is writable by PHP (on cPanel it usually is).
//      content.json is created automatically on first save.
// ===========================================================================

$SECRET = 'retech2026'; // <-- CHANGE THIS

$FILE = __DIR__ . '/content.json';
$MAX_BYTES = 12 * 1024 * 1024; // 12 MB cap (photos are stored as base64)
$DENY = ['retech_admin_v1', 'retech_admin_password_v1', 'retech_admin_accounts_v1', 'retech_api_secret_v1'];

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$method = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET';

if ($method === 'GET') {
    if (is_file($FILE)) {
        readfile($FILE);
    } else {
        echo '{}';
    }
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    echo '{"error":"method_not_allowed"}';
    exit;
}

$raw = file_get_contents('php://input', false, null, 0, $MAX_BYTES + 1);
if ($raw === false || strlen($raw) > $MAX_BYTES) {
    http_response_code(413);
    echo '{"error":"payload_too_large"}';
    exit;
}

$body = json_decode($raw, true);
if (!is_array($body) || !isset($body['secret']) || !isset($body['content']) || !is_array($body['content'])) {
    http_response_code(400);
    echo '{"error":"bad_request"}';
    exit;
}

if (!hash_equals((string) $SECRET, (string) $body['secret'])) {
    http_response_code(403);
    echo '{"error":"wrong_password"}';
    exit;
}

$content = $body['content'];
foreach ($DENY as $k) {
    unset($content[$k]);
}
foreach (array_keys($content) as $k) {
    if (strpos($k, 'retech_') !== 0) {
        unset($content[$k]);
    }
}

$json = json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if ($json === false) {
    http_response_code(500);
    echo '{"error":"encode_failed"}';
    exit;
}

$tmp = $FILE . '.tmp';
if (file_put_contents($tmp, $json, LOCK_EX) === false || !rename($tmp, $FILE)) {
    http_response_code(500);
    echo '{"error":"write_failed_check_folder_permissions"}';
    exit;
}

echo '{"ok":true}';
