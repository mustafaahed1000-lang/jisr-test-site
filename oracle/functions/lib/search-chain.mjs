// JISR_CB_FIX78: user-directed search resilience, dev. Per-provider key pool (his own accounts, one key at a time, next key ONLY on quota/limit/auth HTTP errors, per-key cool-down), then provider failover chain (Tavily -> Exa when keys stored -> SearXNG self-hosted). Logs key INDEX only; key values are never logged.
export const CHAIN_LOG_PREFIX = '[search-chain]';
const QUOTA_STATUSES = [401, 402, 403, 429, 432];
export async function runKeyPool(provider, keys, attempt, { log = console.warn, isCooledDown = () => false, coolDown = () => {} } = {}) {
  const list = (keys || []).filter(Boolean);
  for (let i = 0; i < list.length; i++) {
    const slot = `${provider}:key${i}`;
    if (isCooledDown(slot)) { log(`${CHAIN_LOG_PREFIX} ${provider} key #${i} is cooling down; skipped`); continue; }
    try {
      const result = await attempt(list[i], i);
      if (result && Array.isArray(result.sources) && result.sources.length) {
        log(`${CHAIN_LOG_PREFIX} ${provider} key #${i} served`);
        return { ...result, servedKeyIndex: i };
      }
      return null; // successful but empty: not a quota error, do not burn the next key
    } catch (error) {
      if (error && QUOTA_STATUSES.includes(error.status)) {
        coolDown(slot, error.status === 429 ? 90_000 : 21_600_000);
        log(`${CHAIN_LOG_PREFIX} ${provider} key #${i} hit a quota/auth limit (HTTP ${error.status}); cooled down, trying the next key`);
        continue;
      }
      throw error; // network/timeout etc.: provider-level failure, the chain fails over
    }
  }
  log(`${CHAIN_LOG_PREFIX} ${provider}: all ${list.length} key(s) exhausted or cooling down`);
  return null;
}
export async function runProviderChain(providers, { log = console.warn } = {}) {
  const failovers = [];
  for (const p of providers || []) {
    if (!p || p.available === false) continue; // provider without a stored key is skipped entirely
    const label = p.name || 'provider';
    try {
      const result = await p.fn();
      if (result && Array.isArray(result.sources) && result.sources.length) {
        if (failovers.length) log(`${CHAIN_LOG_PREFIX} ${label} served the query after failover from: ${failovers.join(', ')}`);
        return { ...result, provider: label, chainFailovers: failovers.slice() };
      }
      failovers.push(label);
      log(`${CHAIN_LOG_PREFIX} ${label} failed or returned nothing usable; moving to the next provider`);
    } catch (error) {
      failovers.push(label);
      log(`${CHAIN_LOG_PREFIX} ${label} threw (${error?.name || 'Error'}${error?.status ? ' HTTP ' + error.status : ''}); moving to the next provider`);
    }
  }
  if (failovers.length) log(`${CHAIN_LOG_PREFIX} all chain providers failed: ${failovers.join(', ')}`);
  return null;
}
export async function searchWithExa(query, { apiKey = process.env.EXA_API_KEY, maxResults = 8, timeoutMs = 8000, fetchImpl = fetch, parentSignal } = {}) {
  if (!apiKey) return null;
  const response = await fetchImpl('https://api.exa.ai/search', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey },
    body: JSON.stringify({ query, type: 'auto', numResults: Math.max(1, Math.min(12, maxResults)), contents: { text: { maxCharacters: 1400 } } }),
    signal: parentSignal ? AbortSignal.any([parentSignal, AbortSignal.timeout(timeoutMs)]) : AbortSignal.timeout(timeoutMs)
  });
  if (!response.ok) {
    const err = new Error('Exa search failed');
    err.status = response.status;
    throw err;
  }
  const data = await response.json().catch(() => ({}));
  const sources = (Array.isArray(data.results) ? data.results : []).map(item => ({
    title: String(item?.title || 'نتيجة بحث').slice(0, 220),
    url: item?.url,
    content: String(item?.text || '').slice(0, 1400),
    sourceType: 'Exa'
  })).filter(s => s.url && s.content);
  return sources.length ? { sources, query, provider: 'Exa' } : null;
}

export async function searchWithSerper(query, { apiKey = process.env.SERPER_API_KEY, maxResults = 8, timeoutMs = 8000, fetchImpl = fetch, parentSignal } = {}) {
  if (!apiKey) return null;
  const response = await fetchImpl('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey },
    body: JSON.stringify({ q: query, gl: 'ps', hl: 'ar', num: Math.max(1, Math.min(12, maxResults)) }),
    signal: parentSignal ? AbortSignal.any([parentSignal, AbortSignal.timeout(timeoutMs)]) : AbortSignal.timeout(timeoutMs)
  });
  if (!response.ok) {
    const err = new Error('Serper search failed');
    err.status = response.status;
    throw err;
  }
  const data = await response.json().catch(() => ({}));
  const sources = (Array.isArray(data.organic) ? data.organic : []).map(item => ({
    title: String(item?.title || 'نتيجة بحث').slice(0, 220),
    url: item?.link,
    content: String(item?.snippet || '').slice(0, 1400),
    date: item?.date || '',
    sourceType: 'Serper'
  })).filter(x => x.url && x.content);
  return sources.length ? { sources, query, provider: 'Serper' } : null;
}
