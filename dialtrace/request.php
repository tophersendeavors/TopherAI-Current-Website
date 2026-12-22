<?php
// Send only a request for a reviewed report to the site's own quote mailbox.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function result($code, $reason) {
    http_response_code($code);
    echo json_encode(['accepted' => $code === 200, 'status' => $reason]);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    result(405, 'POST required');
}
if (!in_array($_SERVER['HTTP_ORIGIN'] ?? '', ['https://topherai.com','https://www.topherai.com'], true)) result(403,'Origin rejected');
if (($_SERVER['CONTENT_LENGTH'] ?? 0) > 8192 || !empty($_FILES) || !empty($_POST['site'])) result(400,'Invalid request');
function field($key, $limit) {
    $v = $_POST[$key] ?? '';
    if (!is_string($v) || strlen($v)>$limit || trim($v)==='' || preg_match('/[\\x00-\\x1f\\x7f<>]/', $v)) result(422, 'Check the contact details');
    return trim($v);
}
$name = field('person', 240);
$company = field('company', 300);
$email = field('email',160);
if (!filter_var($email,FILTER_VALIDATE_EMAIL)) result(422,'Check the email address');
if (!function_exists('mail')) result(503,'Email unavailable');
// Short-lived per-address throttle. Never write names, email or messages to disk.
$key = hash('sha256', __FILE__ . ':' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
$guard = @fopen(sys_get_temp_dir() . '/dt-pilot-' . substr($key,0,4), 'c+');
if (!$guard || !flock($guard,LOCK_EX)) result(503,'Please try again');
$stamp = (int)stream_get_contents($guard);
if (time() < $stamp+90) result(429,'Please wait before retrying');
$text = "A plumber requested the DialTrace USD 25 field pilot.\n\nName: $name\nCompany: $company\nEmail: $email\n\nPlease confirm meter compatibility and arrange the video handoff. No payment or video has been collected.";
$headers = "From: DialTrace <hello@topherai.com>\r\nReply-To: $email\r\nContent-Type: text/plain; charset=UTF-8";
$ok = @mail('hello@topherai.com', 'DialTrace | New report request', $text, $headers);
if ($ok) {
    ftruncate($guard,0); rewind($guard);
    fwrite($guard,(string)time()); fflush($guard);
}
flock($guard,LOCK_UN); fclose($guard);
result($ok ? 200 : 503, $ok ? 'Accepted for delivery' : 'Email unavailable');
