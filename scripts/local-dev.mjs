import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { StringDecoder } from 'node:string_decoder';
import { isProxyImageHost } from '../oracle/functions/lib/rich-html.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 8888);
const pythonBin = [
  process.env.PYTHON_BIN,
  process.env.HOME ? path.join(process.env.HOME, '.local/share/jisr/research-venv/bin/python') : '',
  process.platform === 'win32' && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Programs', 'Python', 'Python313', 'python.exe') : '',
  process.platform === 'win32' && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Programs', 'Python', 'Python312', 'python.exe') : '',
  process.platform === 'win32' ? 'python' : 'python3'
].find(p => p && (p === 'python' || p === 'python3' || existsSync(p))) || 'python';
const liveBrowserRequests = new Map();
let liveBrowserSessions = 0;
const liveBrowserQueue = [];
const LIVE_BROWSER_MAX_WAITING = 4;
const LIVE_BROWSER_REQUESTS_PER_MINUTE = 12;
let latestLiveFrame = null;
process.env.PLAYWRIGHT_BROWSERS_PATH ||= path.join(root, '.cache', 'playwright');

try {
  const envText = await fs.readFile(path.join(root, '.env'), 'utf8');
  for (const line of envText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || match[1] in process.env) continue;
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
} catch { /* .env is optional; Functions report missing services honestly */ }

// Local browser research captures viewport frames through the private CDP port.
process.env.NEKO_CDP_HOST ||= '127.0.0.1';
process.env.NEKO_CDP_PORT ||= '9225';

function acquireLiveBrowserSlot(response, sendEvent) {
  return new Promise(resolve => {
    let settled = false;
    const cancel = () => {
      if (settled) return;
      settled = true;
      const index = liveBrowserQueue.indexOf(waitingRequest);
      if (index >= 0) liveBrowserQueue.splice(index, 1);
      resolve(null);
    };
    const grant = () => {
      if (settled || response.destroyed) return cancel();
      settled = true;
      response.off('close', cancel);
      liveBrowserSessions += 1;
      let released = false;
      resolve(() => {
        if (released) return;
        released = true;
        liveBrowserSessions = Math.max(0, liveBrowserSessions - 1);
        while (liveBrowserQueue.length) {
          const next = liveBrowserQueue.shift();
          if (!next.response.destroyed) {
            next.grant();
            break;
          }
          next.cancel();
        }
      });
    };
    const waitingRequest = { response, grant, cancel };
    if (liveBrowserSessions < 1) return grant();
    if (liveBrowserQueue.length >= LIVE_BROWSER_MAX_WAITING) return resolve(false);
    liveBrowserQueue.push(waitingRequest);
    response.once('close', cancel);
    sendEvent({ type: 'progress', source: 'متصفح البحث', label: 'الجلسة مشغولة؛ أضفت بحثك إلى قائمة الانتظار.' });
  });
}

const functions = {
  'portal-health': './oracle/functions/portal-health.mjs',
  'qou-health': './oracle/functions/qou-health.mjs',
  'portal-config': './oracle/functions/portal-config.mjs',
  'resume-generate': './oracle/functions/resume-generate.mjs',
  'resume-improve': './oracle/functions/resume-improve.mjs',
  'resume-tailor': './oracle/functions/resume-tailor.mjs',
  'ats-analyze': './oracle/functions/ats-analyze.mjs',
  'resume-parse': './oracle/functions/resume-parse.mjs',
  'career-jobs': './oracle/functions/career-jobs.mjs',
  'career-assistant': './oracle/functions/career-assistant.mjs',
  'experimental-chat': './oracle/functions/experimental-chat.mjs',
  'university-assistant': './oracle/functions/university-assistant.mjs',
  'auth': './oracle/functions/auth.mjs',
  'google-auth-config': './oracle/functions/google-auth-config.mjs',
  'portal-profile': './oracle/functions/portal-profile.mjs',
  'portal-resumes': './oracle/functions/portal-resumes.mjs',
  'portal-ats-results': './oracle/functions/portal-ats-results.mjs',
  'portal-chats': './oracle/functions/portal-chats.mjs',
  'resume-export-docx': './oracle/functions/resume-export-docx.mjs'
};
const routes = {
  '/api/qou-health': 'qou-health', '/api/health': 'portal-health', '/api/cv/generate': 'resume-generate', '/api/ai/create-resume': 'resume-generate',
  '/api/cv/improve': 'resume-improve', '/api/ai/improve-resume': 'resume-improve', '/api/ai/tailor-resume': 'resume-tailor',
  '/api/cv/parse': 'resume-parse', '/api/ai/analyze-ats': 'ats-analyze', '/api/ats/analyze': 'ats-analyze',
  '/api/jobs/search': 'career-jobs', '/api/career-assistant': 'career-assistant', '/api/university-assistant': 'university-assistant',
  '/api/experimental-chat': 'experimental-chat',
  '/api/profile': 'portal-profile', '/api/resumes': 'portal-resumes'
};
const mimeTypes = {
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.odttf': 'application/octet-stream'
};

const storyFrameBatches = new Map();
const storyFirstFrame = 30;
const storyLastFrame = 300;
const storyBatchSize = 16;

const MAX_PROXY_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_PROXY_IMAGE_MIME_RE = /^image\/(?:jpeg|jpg|png|webp|gif|avif)$/i;

function parseSafeProxyUrl(rawUrl, baseUrl) {
  try {
    const parsed = baseUrl ? new URL(rawUrl, baseUrl) : new URL(rawUrl);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
    if (parsed.port && parsed.port !== '443') return null;
    if (!isProxyImageHost(parsed.hostname)) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function serveProxyImage(request, response) {
  if (!['GET', 'HEAD'].includes(request.method || 'GET')) {
    return sendJson(response, 405, { error: 'Method not allowed' });
  }
  const reqUrl = new URL(request.url, `http://localhost:${port}`);
  let target = parseSafeProxyUrl(reqUrl.searchParams.get('url') || '');
  if (!target) {
    response.writeHead(400, { 'cache-control': 'no-store' });
    return response.end();
  }
  try {
    let upstream = null;
    for (let hop = 0; hop <= 3; hop += 1) {
      const headers = {
        'user-agent': 'Mozilla/5.0 (compatible; JisrPortal/1.0)',
        accept: 'image/avif,image/webp,image/apng,image/jpeg,image/png,image/*;q=0.8,*/*;q=0.5'
      };
      if (/(?:^|\.)qou\.edu$/i.test(target.hostname)) headers.referer = 'https://www.qou.edu/';
      upstream = await fetch(target.href, {
        method: request.method === 'HEAD' ? 'HEAD' : 'GET',
        headers,
        redirect: 'manual',
        signal: AbortSignal.timeout(10_000)
      });
      if ([301, 302, 303, 307, 308].includes(upstream.status)) {
        const location = upstream.headers.get('location') || '';
        target = parseSafeProxyUrl(location, target);
        if (!target) {
          response.writeHead(403, { 'cache-control': 'no-store' });
          return response.end();
        }
        continue;
      }
      break;
    }
    if (!upstream || !upstream.ok) {
      response.writeHead(upstream?.status === 404 ? 404 : 502, { 'cache-control': 'no-store' });
      return response.end();
    }
    const contentType = String(upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!ALLOWED_PROXY_IMAGE_MIME_RE.test(contentType)) {
      response.writeHead(415, { 'cache-control': 'no-store' });
      return response.end();
    }
    const declaredLen = Number(upstream.headers.get('content-length') || 0);
    if (Number.isFinite(declaredLen) && declaredLen > MAX_PROXY_IMAGE_BYTES) {
      response.writeHead(413, { 'cache-control': 'no-store' });
      return response.end();
    }
    if (request.method === 'HEAD') {
      response.writeHead(200, {
        'content-type': contentType,
        'cache-control': 'public, max-age=3600',
        'x-content-type-options': 'nosniff',
        'cross-origin-resource-policy': 'same-origin'
      });
      return response.end();
    }
    const buf = Buffer.from(await upstream.arrayBuffer());
    if (!buf.length || buf.length > MAX_PROXY_IMAGE_BYTES) {
      response.writeHead(buf.length ? 413 : 502, { 'cache-control': 'no-store' });
      return response.end();
    }
    response.writeHead(200, {
      'content-type': contentType,
      'content-length': buf.length,
      'cache-control': 'public, max-age=3600',
      'x-content-type-options': 'nosniff',
      'cross-origin-resource-policy': 'same-origin'
    });
    return response.end(buf);
  } catch {
    if (!response.headersSent && !response.destroyed) {
      response.writeHead(502, { 'cache-control': 'no-store' });
      return response.end();
    }
  }
}

async function serveStoryFrames(request, response) {
  const start = Number(new URL(request.url, "http://localhost").searchParams.get("start"));
  if (!Number.isInteger(start) || start < storyFirstFrame || start > storyLastFrame
    || (start - storyFirstFrame) % storyBatchSize !== 0) {
    return sendJson(response, 400, { error: "Invalid story frame batch" });
  }
  if (!storyFrameBatches.has(start)) {
    const count = Math.min(storyBatchSize, storyLastFrame - start + 1);
    const directory = path.join(root, "T2", "scroll_3d_4k", "scroll_3d_4k", "frames_webp");
    const pending = Promise.all(Array.from({ length: count }, (_, index) => {
      const name = "frame_" + String(start + index).padStart(4, "0") + ".webp";
      return fs.readFile(path.join(directory, name));
    })).then(frames => {
      const lengths = Buffer.alloc(count * 4);
      frames.forEach((frame, index) => lengths.writeUInt32BE(frame.length, index * 4));
      return Buffer.concat([lengths, ...frames]);
    });
    storyFrameBatches.set(start, pending);
  }
  try {
    const batch = await storyFrameBatches.get(start);
    response.writeHead(200, {
      "content-type": "application/octet-stream",
      "content-length": batch.length,
      "cache-control": "public, max-age=3600"
    });
    response.end(batch);
  } catch {
    storyFrameBatches.delete(start);
    sendJson(response, 404, { error: "Story frames are unavailable" });
  }
}

async function serveLiveResearchBrowser(request, response) {
  const forwardedIp = request.headers['x-real-ip'] || request.headers['x-forwarded-for'];
  const clientIp = String(forwardedIp || request.socket.remoteAddress || 'local').split(',')[0].trim();
  const now = Date.now();
  const recent = (liveBrowserRequests.get(clientIp) || []).filter(time => now - time < 60_000);
  if (recent.length >= LIVE_BROWSER_REQUESTS_PER_MINUTE) return sendJson(response, 429, { error: 'وصلت للحد المؤقت لعمليات البحث الحي. انتظر دقيقة ثم حاول مجددًا.' });
  recent.push(now);
  liveBrowserRequests.set(clientIp, recent);

  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > 16000) return sendJson(response, 413, { error: 'السؤال طويل جدًا.' });
    chunks.push(chunk);
  }
  let question = '';
  let contextMessages = [];
  let researchSources = [];
  try {
    const payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    contextMessages = (Array.isArray(payload.messages) ? payload.messages : [])
      .filter(message => ['user', 'assistant'].includes(message?.role) && typeof message.content === 'string' && message.content.trim())
      .slice(-8)
      .map(message => ({ role: message.role, content: message.content.trim().slice(-1200) }));
    question = [...contextMessages].reverse().find(message => message.role === 'user')?.content?.trim() || '';
    researchSources = (Array.isArray(payload.researchSources) ? payload.researchSources : [])
      .filter(source => source && /^https:\/\//i.test(String(source.url || '')) && String(source.url).length <= 1200)
      .map(source => ({
        url: String(source.url),
        title: String(source.title || '').slice(0, 180),
        sourceType: String(source.sourceType || '').slice(0, 100),
        content: String(source.content || '').slice(0, 1000),
        date: String(source.date || '').slice(0, 80),
        excerptType: String(source.excerptType || '').slice(0, 100)
      }))
      .slice(0, 6);
  } catch { return sendJson(response, 400, { error: 'تعذر قراءة السؤال.' }); }
  if (!question || question.length > 4000) return sendJson(response, 400, { error: 'أرسل سؤالًا قصيرًا لبدء البحث.' });

  response.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache, no-transform',
    'connection': 'keep-alive',
    'x-accel-buffering': 'no'
  });
  response.flushHeaders?.();
  const decoder = new StringDecoder('utf8');
  let pending = '';
  let sawError = false;
  const sendEvent = value => {
    if (!response.destroyed && !response.writableEnded) response.write(`data: ${JSON.stringify(value)}\n\n`);
  };
  const releaseSlot = await acquireLiveBrowserSlot(response, sendEvent);
  if (!releaseSlot) {
    if (releaseSlot === false) {
      sendEvent({ type: 'error', message: 'طابور متصفح البحث ممتلئ الآن؛ سيبقى البحث المعتاد متاحًا، أعد المحاولة بعد قليل.' });
      response.end();
    }
    return;
  }
  latestLiveFrame = null;
  let frameReadySent = false;
  const executable = process.env.JISR_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  const child = spawn(executable, ['scripts/live_research_browser.py', question, JSON.stringify(researchSources), JSON.stringify(contextMessages)], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    env: {
      ...process.env,
      NEKO_CDP_HOST: process.env.NEKO_CDP_HOST || '127.0.0.1',
      NEKO_CDP_PORT: process.env.NEKO_CDP_PORT || '9225',
      PYTHONIOENCODING: 'utf-8',
      PYTHONUTF8: '1'
    }
  });
  const onDisconnect = () => { if (!response.writableEnded && !child.killed) child.kill(); };
  response.on('close', onDisconnect);
  const workerTimeout = setTimeout(() => {
    sendEvent({ type: 'progress', source: 'متصفح البحث', label: 'تجاوز البحث المهلة المحددة؛ أوقف المتصفح لتحرير الجلسة.' });
    if (!child.killed) child.kill();
  }, 90_000);
  workerTimeout.unref?.();
  child.stdout.on('data', chunk => {
    pending += decoder.write(chunk);
    const lines = pending.split(/\r?\n/);
    pending = lines.pop() || '';
    for (const line of lines) {
      try {
        const event = JSON.parse(line);
        if (event.type === 'frame' && typeof event.data === 'string' && event.data.length <= 2_000_000) {
          const frame = Buffer.from(event.data, 'base64');
          if (frame.length >= 4 && frame.length <= 1_500_000 && frame[0] === 0xff && frame[1] === 0xd8) {
            latestLiveFrame = frame;
            if (!frameReadySent) {
              frameReadySent = true;
              sendEvent({ type: 'frame_ready', intervalMs: 200 });
            }
          }
          continue;
        }
        if (event.type === 'error') sawError = true;
        sendEvent(event);
      } catch { /* ignore malformed worker log lines */ }
    }
  });
  let stderr = '';
  child.stderr.on('data', chunk => { stderr = (stderr + chunk.toString('utf8')).slice(-1200); });
  child.on('error', error => sendEvent({ type: 'error', message: `تعذر تشغيل Chromium: ${error.message}` }));
  child.on('close', code => {
    clearTimeout(workerTimeout);
    releaseSlot();
    pending += decoder.end();
    if (pending.trim()) {
      try { const event = JSON.parse(pending); if (event.type === 'error') sawError = true; sendEvent(event); } catch {}
    }
    if (code !== 0 && !sawError) sendEvent({ type: 'error', message: `انتهت جلسة المتصفح برمز ${code}. ${stderr.trim().slice(-450)}` });
    if (!response.destroyed && !response.writableEnded) response.end();
  });
}

// JISR_EVALCV: independent ATS parse check by EvalCV (https://api.evalcv.com/v1/score-ats). Server-side only; optional EVALCV_API_KEY env (none needed, anonymous IP limit applies).
const evalCvCache = new Map();
let evalCvBlockedUntil = 0;
async function callEvalCv(filePath, language) {
  try {
    const buf = await fs.readFile(filePath);
    const crypto = await import('node:crypto');
    const lang = language === 'en' ? 'en' : 'ar';
    const hash = crypto.createHash('sha256').update(buf).update(lang).digest('hex');
    if (evalCvCache.has(hash)) return { ...evalCvCache.get(hash), cached: true };
    if (Date.now() < evalCvBlockedUntil) return { reachable: false, reason: 'rate_limited', resetAt: evalCvBlockedUntil };
    const isPdf = buf.slice(0, 4).toString() === '%PDF';
    const form = new FormData();
    form.append('file', new Blob([buf], { type: isPdf ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), isPdf ? 'resume.pdf' : 'resume.docx');
    form.append('language', lang);
    const headers = process.env.EVALCV_API_KEY ? { 'x-api-key': process.env.EVALCV_API_KEY } : {};
    let res = await fetch('https://api.evalcv.com/v1/score-ats', { method: 'POST', body: form, headers, signal: AbortSignal.timeout(15000) });
    let via = isPdf ? 'pdf' : 'docx';
    if (res.status === 400 && !isPdf) {
      // EvalCV rejects python-docx files as corrupted; resend the extracted plain text (TXT is a supported format)
      try {
        const { execFile } = await import('node:child_process'); const { promisify } = await import('node:util');
        const { stdout } = await promisify(execFile)(process.env.PYTHON_BIN || 'python3', [path.join(root, 'scripts/docx_to_txt.py'), filePath], { maxBuffer: 2 * 1024 * 1024, timeout: 10000 });
        if (stdout.trim().length > 50) {
          const f2 = new FormData(); f2.append('file', new Blob([stdout], { type: 'text/plain' }), 'resume.txt'); f2.append('language', lang);
          res = await fetch('https://api.evalcv.com/v1/score-ats', { method: 'POST', body: f2, headers, signal: AbortSignal.timeout(15000) }); via = 'text';
        }
      } catch (e) { console.error('[evalcv] txt fallback', e?.message); }
    }
    const remaining = Number(res.headers.get('x-ratelimit-remaining'));
    const reset = Number(res.headers.get('x-ratelimit-reset'));
    if (res.status === 429) { if (reset) evalCvBlockedUntil = reset * 1000; return { reachable: false, reason: 'rate_limited', resetAt: reset ? reset * 1000 : null }; }
    if (!res.ok) { const bt = await res.text().catch(() => ''); console.error('[evalcv] http', res.status, bt.slice(0, 300), 'size', buf.length, 'pdf', isPdf); return { reachable: false, reason: 'http_' + res.status, detail: bt.slice(0, 200) }; }
    const j = await res.json().catch(() => null);
    if (!j || typeof j.overall !== 'number') return { reachable: false, reason: 'bad_response' };
    const out = { reachable: true, via, overall: Math.max(0, Math.min(100, Math.round(j.overall))), breakdown: j.breakdown || null,
      missingSections: Array.isArray(j.missing_sections) ? j.missing_sections.map(String).slice(0, 8) : [], remaining: Number.isFinite(remaining) ? remaining : null };
    if (remaining === 0 && reset) evalCvBlockedUntil = reset * 1000;
    evalCvCache.set(hash, out); if (evalCvCache.size > 100) evalCvCache.delete(evalCvCache.keys().next().value);
    return out;
  } catch (e) { console.error("[evalcv]", e?.message); return { reachable: false, reason: "unavailable" }; }
}

async function serveFunction(name, request, response) {
  const modulePath = functions[name];
  if (!modulePath) return sendJson(response, 404, { error: 'المسار غير موجود.' });
  try {
    const { default: handler } = await import(pathToFileURL(path.join(root, modulePath)).href + '?t=' + Date.now());
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const body = Buffer.concat(chunks);
    const headers = new Headers();
    for (const [key, value] of Object.entries(request.headers)) if (value) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
    const method = request.method || 'GET';
    const webRequest = new Request(`http://localhost:${port}${request.url}`, {
      method, headers,
      ...(!['GET', 'HEAD'].includes(method) && body.length ? { body } : {})
    });
    const result = await handler(webRequest);
    response.writeHead(result.status, Object.fromEntries(result.headers.entries()));
    response.end(Buffer.from(await result.arrayBuffer()));
  } catch (error) {
    sendJson(response, 500, { error: 'تعذر تنفيذ الوظيفة محليًا.' });
    const detail = String(error?.message || '').replace(/[\r\n]+/g, ' ').slice(0, 240);
    process.stderr.write(`Local function failed: ${name} (${error?.name || 'Error'})${detail ? `: ${detail}` : ''}\n`);
  }
}

function sendJson(response, status, value) {
  try {
    if (!response.headersSent && !response.destroyed) {
      response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      response.end(JSON.stringify(value));
    }
  } catch {}
}

const server = http.createServer(async (request, response) => {
  try {
    let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, `http://localhost:${port}`).pathname); }
  catch { return sendJson(response, 400, { error: 'عنوان غير صالح.' }); }

  if (pathname.startsWith('/api/documents/')) {
    const { handleDocuments } = await import('./document-editor.mjs');
    if (await handleDocuments(request, response, pathname, port)) return;
  }

  if (pathname === '/api/ig-video' && (request.method === 'GET' || request.method === 'HEAD')) { // JISR_IG_VIDEO_PROXY: same-origin range-streaming of a public Instagram reel mp4 (the CDN blocks cross-origin <video>)
    try {
      const code = String(new URL(request.url, 'http://x').searchParams.get('c') || '');
      if (!/^[A-Za-z0-9_-]{6,14}$/.test(code)) return sendJson(response, 400, { error: 'bad code' });
      const { fetchInstagramVideoUrl } = await import('../oracle/functions/lib/ig-embed.mjs');
      const src = await fetchInstagramVideoUrl(code, 'reel').catch(() => '');
      if (!/^https:\/\/[\w.-]*(?:fbcdn\.net|cdninstagram\.com)\//.test(src || '')) return sendJson(response, 404, { error: 'no video' });
      const ac = new AbortController(); request.on('close', () => ac.abort());
      const up = await fetch(src, { signal: ac.signal, headers: { range: String(request.headers.range || 'bytes=0-'), 'user-agent': 'Mozilla/5.0' } });
      const h = { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=600' };
      for (const k of ['content-length', 'content-range']) if (up.headers.get(k)) h[k] = up.headers.get(k);
      response.writeHead(up.status === 200 || up.status === 206 ? up.status : 502, h);
      if (request.method === 'HEAD' || !up.body) return response.end();
      const { Readable } = await import('node:stream');
      Readable.fromWeb(up.body).on('error', () => response.destroy()).pipe(response);
    } catch { if (!response.headersSent) sendJson(response, 502, { error: 'video unavailable' }); else response.destroy(); }
    return;
  }

  if (pathname === '/api/research/frame' && request.method === 'GET') {
    response.setHeader('cache-control', 'no-store, no-cache, must-revalidate, max-age=0');
    response.setHeader('pragma', 'no-cache');
    response.setHeader('expires', '0');
    response.setHeader('x-content-type-options', 'nosniff');
    if (!latestLiveFrame) {
      response.writeHead(204);
      return response.end();
    }
    response.writeHead(200, {
      'content-type': 'image/jpeg',
      'content-length': latestLiveFrame.length
    });
    return response.end(latestLiveFrame);
  }

  if ((pathname === '/live/stream' || pathname === '/live/events') && request.method === 'GET') { // JISR_LIVE_PROXY: same-origin relay for the per-request AI live screen
    try {
      const relayBase = (process.env.JISR_LIVE_RELAY || 'http://127.0.0.1:8895').replace(/\/+$/, '');
      const target = relayBase + String(request.url || '').replace(/^\/live\//, '/'); /* relay serves /stream and /events without the /live prefix */
      await new Promise((resolve) => {
        const preq = http.get(target, { headers: { accept: String(request.headers.accept || '*/*') } }, pres => {
          response.writeHead(pres.statusCode || 200, { 'content-type': pres.headers['content-type'] || 'application/octet-stream', 'cache-control': 'no-store' });
          pres.pipe(response); pres.on('end', resolve); pres.on('error', resolve);
        });
        preq.on('error', () => { if (!response.headersSent) sendJson(response, 502, { error: 'live relay unavailable' }); resolve(); });
        request.on('close', () => preq.destroy());
      });
    } catch { if (!response.headersSent) sendJson(response, 502, { error: 'live relay unavailable' }); }
    return;
  }

  if (pathname === '/api/research/live' && request.method === 'POST') {
    return serveLiveResearchBrowser(request, response);
  }

  if (pathname === '/api/run-live-browser-ats') {
    try {
      const child = spawn(pythonBin, ['scripts/live_ats_browser_test.py', 'resume-ar-rtl.docx', '20'], {
        cwd: root,
        detached: true,
        stdio: 'ignore'
      });
      child.unref();
      return sendJson(response, 200, { success: true, message: 'تم إطلاق متصفح الفحص المباشر بنجاح على شاشة جهازك.' });
    } catch (err) {
      return sendJson(response, 500, { error: 'تعذر تشغيل المتصفح: ' + err.message });
    }
  }

  if (pathname === '/api/ats/external-live-scan') {
    const tmpPaths = [];
    try {
      const { execFile } = await import('node:child_process');
      const { promisify } = await import('node:util');
      const execFileAsync = promisify(execFile);
      let scanPath = path.join(root, 'resume-ar-rtl.docx');
      let noProbe = false;
      if (request.method === 'POST') {
        const chunks = [];
        for await (const chunk of request) chunks.push(chunk);
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
        noProbe = Boolean(body.noExternalProbe);
        if (body.documentId && /^[a-f0-9]{64}$/.test(body.documentId)) {
          const docStore = process.env.JISR_DOCUMENT_STORAGE || path.join((await import('node:os')).default.tmpdir(), 'jisr-document-editor');
          const cand = path.join(docStore, body.documentId);
          try { await fs.access(cand); scanPath = cand; } catch {}
        } else if (body.fileData) {
          const ext = path.extname(body.fileName || '.pdf').toLowerCase() || '.pdf';
          const tmpIn = path.join(root, `tmp_scan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}${ext}`);
          await fs.writeFile(tmpIn, Buffer.from(String(body.fileData).replace(/^data:.*?;base64,/, ''), 'base64'));
          tmpPaths.push(tmpIn);
          scanPath = tmpIn;
        } else if (body.data) {
          const tmpJson = path.join(root, `tmp_scan_${Date.now()}.json`);
          const tmpDocx = path.join(root, `tmp_scan_${Date.now()}.docx`);
          tmpPaths.push(tmpJson, tmpDocx);
          await fs.writeFile(tmpJson, JSON.stringify(body), 'utf8');
          await execFileAsync(pythonBin, ['scripts/export_resume_docx.py', tmpJson, tmpDocx], { cwd: root, timeout: 20000 });
          scanPath = tmpDocx;
        }
      }
      const args = ['scripts/external_ats_scanner.py', scanPath];
      if (noProbe) args.push('--no-external-probe');
      const { stdout } = await execFileAsync(pythonBin, args, { cwd: root, timeout: 40000, maxBuffer: 2 * 1024 * 1024 });
      const parsed = JSON.parse(stdout.trim());

      // Independent External AI-Recruiter ATS Auditor on the ACTUAL extracted text of the exported file
      if (!noProbe && parsed?.success && parsed.sourceTextExcerpt && parsed.sourceTextExcerpt.length >= 25) {
        try {
          const { default: careerHandler } = await import('../oracle/functions/career-assistant.mjs');
          const gradeReq = new Request('http://localhost/api/career-assistant', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-forwarded-for': '127.0.0.1' },
            body: JSON.stringify({
              action: 'external-ats-grade',
              extractedText: parsed.sourceTextExcerpt,
              language: parsed.language || 'ar',
              fileFormat: parsed.details?.format || 'docx'
            })
          });
          const gradeRes = await Promise.race([
            careerHandler(gradeReq),
            new Promise((_, reject) => setTimeout(() => reject(new Error('external AI auditor timeout (45s)')), 45000))
          ]);
          const gradeJson = await gradeRes.json().catch(() => null);
          if (gradeRes.ok && gradeJson?.success && typeof gradeJson.externalAtsScore === 'number') {
            parsed.externalAiAudit = gradeJson;
            const ltScore = (parsed.externalLanguageCheck?.reachable && typeof parsed.externalLanguageCheck.score === 'number')
              ? parsed.externalLanguageCheck.score
              : null;
            const combinedExternal = ltScore !== null
              ? Math.round(gradeJson.externalAtsScore * 0.78 + ltScore * 0.22)
              : gradeJson.externalAtsScore;
            parsed.externalScore = combinedExternal;
            const internalSc = typeof parsed.internalScore === 'number' ? parsed.internalScore : parsed.overallTechnicalScore;
            parsed.overallTechnicalScore = Math.max(0, Math.min(100, Math.round(internalSc * 0.65 + combinedExternal * 0.35)));
            parsed.enginesUsed = [
              ...(Array.isArray(parsed.enginesUsed) ? parsed.enginesUsed : []),
              `AI Content Review (${gradeJson.provider || 'AI Auditor'} — NOT a commercial ATS vendor)`
            ];
            if (Array.isArray(gradeJson.criticalWeaknesses) && gradeJson.criticalWeaknesses.length) {
              const merged = [...new Set([...(parsed.actionableWeaknesses || []), ...gradeJson.criticalWeaknesses])];
              parsed.actionableWeaknesses = merged.slice(0, 10);
            }
          }
        } catch (extErr) {
          parsed.externalAiAudit = { success: false, error: extErr?.message || 'External auditor unavailable' };
        }
      }
      // JISR_EVALCV: separate independent check. Does NOT change overallTechnicalScore.
      if (!noProbe && parsed?.success) {
        const ev = await callEvalCv(scanPath, parsed.language || 'ar');
        parsed.externalEvalCv = ev;
        if (ev.reachable && ev.missingSections.length) parsed.actionableWeaknesses = [...new Set([...(parsed.actionableWeaknesses || []), ...ev.missingSections.map(s => 'EvalCV: قسم/بيانات ناقصة — ' + s)])].slice(0, 12);
      }
      if (parsed && 'sourceTextExcerpt' in parsed) delete parsed.sourceTextExcerpt;
      return sendJson(response, 200, parsed);
    } catch (err) {
      return sendJson(response, 500, { success: false, error: 'تعذر إتمام الفحص الخارجي: ' + err.message });
    } finally {
      for (const tp of tmpPaths) { try { await fs.unlink(tp); } catch {} }
    }
  }

  if (pathname === '/api/cv/export-docx' && request.method === 'POST') {
    const tmpPaths = [];
    try {
      const { execFile } = await import('node:child_process');
      const { promisify } = await import('node:util');
      const execFileAsync = promisify(execFile);
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const tmpJson = path.join(root, `tmp_ex_${stamp}.json`);
      const tmpDocx = path.join(root, `tmp_ex_${stamp}.docx`);
      tmpPaths.push(tmpJson, tmpDocx);
      await fs.writeFile(tmpJson, JSON.stringify(body), 'utf8');
      await execFileAsync(pythonBin, ['scripts/export_resume_docx.py', tmpJson, tmpDocx], { cwd: root, timeout: 25000, maxBuffer: 1024 * 1024 });
      const buf = await fs.readFile(tmpDocx);
      response.writeHead(200, {
        'content-type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'content-length': buf.length,
        'cache-control': 'no-store'
      });
      return response.end(buf);
    } catch (err) {
      return sendJson(response, 500, { success: false, error: 'تعذر إنشاء ملف Word: ' + err.message });
    } finally {
      for (const tp of tmpPaths) { try { await fs.unlink(tp); } catch {} }
    }
  }

  if (pathname === '/api/cv/export-pdf' && request.method === 'POST') {
    const tmpPaths = [];
    try {
      const { execFile } = await import('node:child_process');
      const { promisify } = await import('node:util');
      const execFileAsync = promisify(execFile);
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const tmpJson = path.join(root, `tmp_pdf_${stamp}.json`);
      const tmpPdf = path.join(root, `tmp_pdf_${stamp}.pdf`);
      tmpPaths.push(tmpJson, tmpPdf);
      await fs.writeFile(tmpJson, JSON.stringify({ html: body.html || '' }), 'utf8');
      await execFileAsync(pythonBin, ['scripts/export_resume_pdf.py', tmpJson, tmpPdf], { cwd: root, timeout: 60000, maxBuffer: 1024 * 1024 });
      const buf = await fs.readFile(tmpPdf);
      response.writeHead(200, {
        'content-type': 'application/pdf',
        'content-length': buf.length,
        'cache-control': 'no-store'
      });
      return response.end(buf);
    } catch (err) {
      return sendJson(response, 500, { success: false, error: 'تعذر إنشاء ملف PDF المتجهي: ' + err.message });
    } finally {
      for (const tp of tmpPaths) { try { await fs.unlink(tp); } catch {} }
    }
  }

  if (pathname === '/api/cv/pdf-to-faithful-docx' && request.method === 'POST') {
    try {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      if (!body.fileData) return sendJson(response, 400, { success: false, error: 'لم يتم استلام ملف PDF.' });
      const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const tmpIn = path.join(root, `tmp_faith_${stamp}.pdf`);
      const tmpOut = path.join(root, `tmp_faith_${stamp}.docx`);
      try {
        await fs.writeFile(tmpIn, Buffer.from(String(body.fileData).replace(/^data:.*?;base64,/, ''), 'base64'));
        const { execFile } = await import('node:child_process');
        const { promisify } = await import('node:util');
        const execFileAsync = promisify(execFile);
        await execFileAsync(pythonBin, ['scripts/pdf_to_docx_faithful.py', tmpIn, tmpOut], { cwd: root, timeout: 40000, maxBuffer: 2 * 1024 * 1024 });
        const buf = await fs.readFile(tmpOut);
        return sendJson(response, 200, { success: true, fileData: buf.toString('base64'), fileName: String(body.fileName || 'resume.pdf').replace(/\.pdf$/i, '.docx') });
      } finally {
        try { await fs.unlink(tmpIn); } catch {}
        try { await fs.unlink(tmpOut); } catch {}
      }
    } catch (err) {
      return sendJson(response, 500, { success: false, error: 'تعذر التحويل الأمين للـ PDF: ' + err.message });
    }
  }

  if (pathname === '/api/cv/extract-file' && request.method === 'POST') {
    try {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      const rawBody = Buffer.concat(chunks).toString('utf8');
      const body = JSON.parse(rawBody);
      const { fileName, fileData } = body;
      if (!fileData) {
        return sendJson(response, 400, { success: false, error: 'لم يتم استلام ملف للمعالجة.' });
      }
      const rawExt = path.extname(fileName || '').toLowerCase();
      const ext = ['.docx', '.pdf', '.txt'].includes(rawExt) ? rawExt : '.docx';
      const cleanBase64 = fileData.replace(/^data:.*?;base64,/, '');
      const buffer = Buffer.from(cleanBase64, 'base64');
      const tmpPath = path.join(root, `tmp_uploaded_${Date.now()}_${Math.random().toString(36).slice(2, 7)}${ext}`);
      await fs.writeFile(tmpPath, buffer);

      const { execFile } = await import('node:child_process');
      const { promisify } = await import('node:util');
      const execFileAsync = promisify(execFile);
      const { stdout } = await execFileAsync(pythonBin, ['scripts/parse_resume_file.py', tmpPath], { cwd: root, timeout: 35000 });
      try { await fs.unlink(tmpPath); } catch {}
      const parsed = JSON.parse(stdout.trim());
      return sendJson(response, 200, parsed);
    } catch (err) {
      return sendJson(response, 500, { success: false, error: 'تعذر استخراج بيانات السيرة من الملف: ' + err.message });
    }
  }

  if (pathname === '/api/news-feed' && request.method === 'GET') { // JISR_CB_FIX97
    const { readNewsFeed } = await import('../oracle/functions/lib/news-feed.mjs');
    return sendJson(response, 200, readNewsFeed());
  }
  if (pathname === '/api/proxy-image') {
    const { serveProxiedAsset } = await import('../oracle/functions/lib/asset-proxy.mjs');
    return serveProxiedAsset(request, response, { mode: 'image' });
  }
  if (pathname === '/api/word-preview') {
    const { serveWordPreview } = await import('../oracle/functions/lib/word-preview.mjs');
    return serveWordPreview(request, response);
  }
  if (pathname === '/api/pdf-preview') {
    const { servePdfPreview } = await import('../oracle/functions/lib/pdf-preview.mjs');
    return servePdfPreview(request, response);
  }
  if (pathname === '/api/proxy-file') {
    const { serveProxiedAsset } = await import('../oracle/functions/lib/asset-proxy.mjs');
    return serveProxiedAsset(request, response, { mode: 'pdf' });
  }
  if (pathname === "/api/story-frame-batch" && request.method === "GET") {
    return serveStoryFrames(request, response);
  }
  const functionName = routes[pathname] || (pathname.startsWith('/api/') ? pathname.split('/').at(-1) : null);
  if (functionName) return serveFunction(functionName, request, response);
  if (pathname === '/portal' || pathname.startsWith('/portal/')) pathname = '/career-portal/index.html';
  if (pathname === '/' || pathname === '/index.html') {
    const search = new URL(request.url, 'http://localhost').search;
    response.writeHead(301, { location: '/T2/index.html' + search, 'cache-control': 'no-store' });
    return response.end();
  }
  if (pathname === '/T2' || pathname === '/T2/') pathname = '/T2/index.html';
  if (['/styles.css', '/script.js', '/chatbot.js', '/1009-background.mp4', '/river-poster.webp'].includes(pathname)) {
    pathname = `/T2${pathname}`;
  }
  let filePath = path.resolve(root, `.${pathname}`);
  try {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');
  } catch {
    const t2Fallback = path.resolve(root, 'T2', `.${pathname}`);
    try {
      const t2Stat = await fs.stat(t2Fallback);
      if (t2Stat.isFile()) filePath = t2Fallback;
    } catch {}
  }
  if (!filePath.startsWith(root + path.sep) || path.basename(filePath).startsWith('.')) return sendJson(response, 404, { error: 'الملف غير موجود.' });
  try {
    const extension = path.extname(filePath).toLowerCase();
    if (extension === '.mp4') {
      const { size } = await fs.stat(filePath);
      const headers = {
        'content-type': 'video/mp4',
        'accept-ranges': 'bytes',
        'cache-control': 'no-store'
      };
      const rangeHeader = request.headers.range;
      if (rangeHeader) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
        if (!match) {
          response.writeHead(416, { ...headers, 'content-range': `bytes */${size}` });
          return response.end();
        }
        const suffixLength = match[1] ? null : Number(match[2]);
        const start = match[1] ? Number(match[1]) : Math.max(0, size - suffixLength);
        const end = match[2] && match[1] ? Math.min(Number(match[2]), size - 1) : size - 1;
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || start > end) {
          response.writeHead(416, { ...headers, 'content-range': `bytes */${size}` });
          return response.end();
        }
        response.writeHead(206, {
          ...headers,
          'content-length': end - start + 1,
          'content-range': `bytes ${start}-${end}/${size}`
        });
        if (request.method === 'HEAD') return response.end();
        return createReadStream(filePath, { start, end }).pipe(response);
      }
      response.writeHead(200, { ...headers, 'content-length': size });
      if (request.method === 'HEAD') return response.end();
      return createReadStream(filePath).pipe(response);
    }
    const data = await fs.readFile(filePath);
    const storyFrameDirectory = path.join('scroll_3d_4k', 'scroll_3d_4k', 'frames_webp') + path.sep;
    const isStoryFrame = filePath.includes(storyFrameDirectory) && extension === '.webp';
    response.writeHead(200, {
      'content-type': mimeTypes[extension] || 'application/octet-stream',
      'cache-control': isStoryFrame ? 'public, max-age=31536000, immutable' : 'no-store'
    });
    response.end(data);
  } catch { sendJson(response, 404, { error: 'الملف غير موجود.' }); }
  } catch (err) {
    process.stderr.write('Unhandled server request error: ' + (err?.stack || err) + '\n');
    try {
      if (!response.headersSent && !response.destroyed) {
        response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ error: 'حدث خطأ في معالجة الطلب.' }));
      }
    } catch {}
  }
});

process.on('uncaughtException', (err) => {
  process.stderr.write('Uncaught exception: ' + (err?.stack || err) + '\n');
});
process.on('unhandledRejection', (reason) => {
  process.stderr.write('Unhandled rejection: ' + (reason?.stack || reason) + '\n');
});
server.on('clientError', (err, socket) => {
  if (err.code === 'ECONNRESET' || !socket.writable) return;
  socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
});

server.requestTimeout = 110_000;
server.headersTimeout = 60_000;
server.keepAliveTimeout = 65_000;

let shuttingDown = false;
function gracefulShutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  process.stdout.write(`Received ${signal}; draining HTTP connections cleanly...\n`);
  const forceTimer = setTimeout(() => process.exit(0), 10_000);
  forceTimer.unref();
  server.close(() => {
    clearTimeout(forceTimer);
    process.exit(0);
  });
}
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

import('../oracle/functions/lib/news-feed.mjs').then(m => m.startNewsFeed(`http://127.0.0.1:${port}`)).catch(() => {}); // JISR_CB_FIX97
server.listen(port, process.env.BIND_HOST || '127.0.0.1', () => {
  process.stdout.write(`Local preview: http://localhost:${port}/\nCareer Portal: http://localhost:${port}/portal\n`);
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) process.stdout.write('Supabase: not configured (sign-in, CV persistence, and authenticated AI requests will fail honestly)\n');
});
