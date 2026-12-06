<?php
// Aggregate request counts only. No IP, lookup input, URL, token, raw UA, or identifier is stored.
// Provision a private sibling ipbulucu-metrics directory, or set IPBULUCU_METRICS_DIR.
// No directory is automatically created; metrics remain disabled until provisioned.
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'usage.php') { http_response_code(404); exit; }
$ipbMetricsDir = getenv('IPBULUCU_METRICS_DIR') ?: (isset($_SERVER['DOCUMENT_ROOT']) ? dirname($_SERVER['DOCUMENT_ROOT']) . '/ipbulucu-metrics' : false);
$ipbDocroot = realpath($_SERVER['DOCUMENT_ROOT'] ?? '') ?: '';
$ipbResolved = $ipbMetricsDir ? realpath($ipbMetricsDir) : false;
if ($ipbResolved && $ipbDocroot && strpos($ipbResolved . '/', $ipbDocroot . '/') !== 0 && is_writable($ipbResolved)) {
    $endpoint = basename($_SERVER['SCRIPT_FILENAME'] ?? '', '.php');
    if (!in_array($endpoint, ['ip','dns','whois','ssl','headers','port','blacklist','propagation','email-security','subnet','watch'], true)) return;
    $claimed = $_SERVER['HTTP_X_IPBULUCU_CLIENT'] ?? '';
    $client = in_array($claimed, ['web','chrome-extension','node-sdk','python-sdk','mcp'], true) ? $claimed . '_claimed' : 'unattributed';
    $ua = strtolower($_SERVER['HTTP_USER_AGENT'] ?? '');
    if ($client === 'unattributed' && preg_match('/gptbot|claudebot|google-extended|bytespider/', $ua)) $client = 'ai_crawler_claimed';
    elseif ($client === 'unattributed' && preg_match('/chatgpt-user|claude-user|perplexity-user|oai-searchbot|perplexitybot/', $ua)) $client = 'ai_agent_or_search_claimed';
    elseif ($client === 'unattributed' && preg_match('/googlebot|bingbot|ahrefsbot|semrushbot/', $ua)) $client = 'search_crawler_claimed';
    // Self-declared QA is separate from clients and people; never trust it as identity.
    if (($_SERVER['HTTP_X_IPBULUCU_CONTEXT'] ?? '') === 'operational_qa') $client = 'operational_qa_claimed';
    $action = $_SERVER['HTTP_X_IPBULUCU_ACTION'] ?? 'unspecified';
    if (!in_array($action, ['auto','user'], true)) $action = 'unspecified';
    register_shutdown_function(function () use ($ipbResolved, $endpoint, $client, $action, $ua) {
        $day = gmdate('Y-m-d');
        $fp = @fopen($ipbResolved . '/' . $day . '.json', 'c+');
        if (!$fp) return;
        if (!flock($fp, LOCK_EX)) { fclose($fp); return; }
        $stats = json_decode(stream_get_contents($fp), true) ?: ['schema'=>1,'date_utc'=>gmdate('Y-m-d'),'counts'=>[]];
        $status = http_response_code() ?: 200;
        $key = $endpoint . '|' . $client . '|' . $action . '|' . (int)floor($status/100) . 'xx';
        $stats['counts'][$key] = ($stats['counts'][$key] ?? 0) + 1;
        // Store bounded categories in the same locked aggregate as the request.
        // Old SDKs have no client label. Runtime hints must never promote them to SDK traffic.
        $stats['attribution_v2']['observed'] = ($stats['attribution_v2']['observed'] ?? 0) + 1;
        $detail = null;
        if ($client === 'unattributed') {
            $runtime = 'other';
            if (in_array($ua, ['node','undici'], true) || strpos($ua, 'node.js/') === 0) $runtime = 'node_like';
            elseif (strpos($ua, 'python-requests/') === 0) $runtime = 'python_requests_like';
            elseif (strpos($ua, 'mozilla/') === 0) $runtime = 'browser_like';
            elseif (strpos($ua, 'curl/') === 0) $runtime = 'curl_like';
            $detail = 'unknown|' . $endpoint . '|' . (int)floor($status/100) . 'xx|' . $runtime;
        }
        if ($client === 'mcp_claimed' && $status >= 200 && $status < 300 &&
            ($_SERVER['REQUEST_METHOD'] ?? '') === 'GET' &&
            in_array($endpoint, ['ip', 'dns', 'port', 'blacklist', 'subnet'], true)) {
            $installation = $_SERVER['HTTP_X_IPBULUCU_INSTALL_ACTIVITY'] ?? '';
            $activity = $installation !== '' ? $installation : ($_SERVER['HTTP_X_IPBULUCU_ACTIVITY'] ?? '');
            $signal = 'no_signal';
            if ($activity !== '') {
                $signal = 'invalid_signal';
                if (preg_match('~^([0-9]{4}-[0-9]{2}-[0-9]{2})/([0-9a-f]{4})$~D', $activity, $parts) && $parts[1] === $day) {
                    $signal = 'storage_failed';
                    $prefix = $installation !== '' ? 'mcp-install-' : 'mcp-active-';
                    $slots = @fopen($ipbResolved . '/' . $prefix . $day . '.bin', 'c+b');
                    if ($slots) {
                        if (flock($slots, LOCK_EX)) {
                            if (fseek($slots, hexdec($parts[2])) === 0 && fwrite($slots, chr(1)) === 1 && fflush($slots)) {
                                $signal = $installation !== '' ? 'install_recorded' : 'profile_recorded';
                            }
                            flock($slots, LOCK_UN);
                        }
                        fclose($slots);
                    }
                }
            }
            $detail = 'mcp|' . $signal;
        }
        if ($detail !== null) {
            $stats['attribution_v2']['counts'][$detail] = ($stats['attribution_v2']['counts'][$detail] ?? 0) + 1;
        }
        rewind($fp); ftruncate($fp, 0); fwrite($fp, json_encode($stats)); fflush($fp); flock($fp, LOCK_UN); fclose($fp);
        // Keep provider outcomes separate from HTTP success and from the request-count schema.
        // Fixed labels only: no target, provider response, error string or user identifier.
        $outcome = $GLOBALS['ipbGeoOutcome'] ?? null;
        if ($endpoint !== 'ip' || !in_array($outcome, [
            'text_bypass', 'provider_available', 'provider_rate_limited', 'provider_http_error',
            'provider_timeout', 'provider_transport_error', 'provider_invalid_response',
            'provider_rejected', 'provider_ip_mismatch', 'provider_runtime_unavailable', 'budget_denied'
        ], true)) return;
        $fp = @fopen($ipbResolved . '/geo-outcomes-' . gmdate('Y-m-d') . '.json', 'c+');
        if (!$fp) return;
        if (!flock($fp, LOCK_EX)) { fclose($fp); return; }
        $stats = json_decode(stream_get_contents($fp), true) ?: ['schema'=>1,'date_utc'=>gmdate('Y-m-d'),'counts'=>[]];
        $stats['counts'][$outcome] = ($stats['counts'][$outcome] ?? 0) + 1;
        rewind($fp); ftruncate($fp, 0); fwrite($fp, json_encode($stats)); fflush($fp); flock($fp, LOCK_UN); fclose($fp);
    });
}
