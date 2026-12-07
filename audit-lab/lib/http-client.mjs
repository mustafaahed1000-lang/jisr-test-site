const DEFAULT_LIVE_TARGET = 'https://xn--rgbkf.store';

export function resolveAuditTarget(explicitTarget = '') {
  const raw = String(explicitTarget || process.env.AUDIT_TARGET_URL || DEFAULT_LIVE_TARGET).trim().replace(/\/+$/, '');
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`Invalid audit target URL: ${raw}`);
  }
  const allowLocal = process.env.AUDIT_ALLOW_LOCAL === '1';
  const isLocalHost = /^(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i.test(parsed.hostname);
  if (isLocalHost && !allowLocal) {
    throw new Error(`Refusing local target (${raw}) without AUDIT_ALLOW_LOCAL=1. Production target is ${DEFAULT_LIVE_TARGET}.`);
  }
  return parsed.origin;
}

export async function askAssistant(targetBaseUrl, question, {
  history = [],
  includeAuditTrace = true,
  timeoutMs = 95_000,
  extraBody = null
} = {}) {
  const base = resolveAuditTarget(targetBaseUrl);
  const startedAt = Date.now();
  const messages = [
    ...(Array.isArray(history) ? history : []),
    { role: 'user', content: String(question || '') }
  ];
  const body = {
    messages,
    includeAuditTrace,
    ...(extraBody && typeof extraBody === 'object' ? extraBody : {})
  };
  let response;
  let data = {};
  let rawText = '';
  try {
    response = await fetch(`${base}/api/university-assistant`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json'
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs)
    });
    rawText = await response.text();
    try {
      data = JSON.parse(rawText);
    } catch {
      data = { parseError: true, rawSnippet: rawText.slice(0, 400) };
    }
  } catch (error) {
    return {
      ok: false,
      status: 0,
      durationMs: Date.now() - startedAt,
      error: error?.message || String(error),
      data: {}
    };
  }
  return {
    ok: response.ok,
    status: response.status,
    durationMs: Date.now() - startedAt,
    data
  };
}

export async function probeRawEndpoint(targetBaseUrl, relativePath, {
  method = 'GET',
  headers = {},
  body = undefined,
  timeoutMs = 15_000,
  redirect = 'manual'
} = {}) {
  const base = resolveAuditTarget(targetBaseUrl);
  const url = `${base}${relativePath.startsWith('/') ? relativePath : `/${relativePath}`}`;
  const startedAt = Date.now();
  try {
    const response = await fetch(url, {
      method,
      headers,
      body,
      redirect,
      signal: AbortSignal.timeout(timeoutMs)
    });
    const text = await response.text().catch(() => '');
    return {
      ok: response.ok,
      status: response.status,
      contentType: response.headers.get('content-type') || '',
      location: response.headers.get('location') || '',
      durationMs: Date.now() - startedAt,
      text: text.slice(0, 1200)
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      contentType: '',
      location: '',
      durationMs: Date.now() - startedAt,
      text: '',
      error: error?.message || String(error)
    };
  }
}
