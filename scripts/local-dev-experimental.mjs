import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.JISR_EXPERIMENTAL_PORT || 8889);

try {
  const envText = await fs.readFile(path.join(root, '.env'), 'utf8');
  for (const line of envText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || match[1] in process.env) continue;
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
} catch { /* .env is optional; Functions report missing services honestly */ }

const functions = {
  'portal-health': './oracle/functions/portal-health.mjs',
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
  'google-auth-config': './oracle/functions/google-auth-config.mjs',
  'portal-profile': './oracle/functions/portal-profile.mjs',
  'portal-resumes': './oracle/functions/portal-resumes.mjs',
  'resume-export-docx': './oracle/functions/resume-export-docx.mjs'
};
const routes = {
  '/api/health': 'portal-health', '/api/cv/generate': 'resume-generate', '/api/ai/create-resume': 'resume-generate',
  '/api/cv/improve': 'resume-improve', '/api/ai/improve-resume': 'resume-improve', '/api/ai/tailor-resume': 'resume-tailor',
  '/api/cv/parse': 'resume-parse', '/api/ai/analyze-ats': 'ats-analyze', '/api/ats/analyze': 'ats-analyze',
  '/api/jobs/search': 'career-jobs', '/api/profile': 'portal-profile', '/api/resumes': 'portal-resumes',
  '/api/university-assistant': 'university-assistant', '/api/career-assistant': 'career-assistant',
  '/api/experimental-chat': 'experimental-chat'
};
const mimeTypes = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.ico': 'image/x-icon'
};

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
    process.stderr.write(`Local function failed: ${name} (${error?.name || 'Error'})\n`);
  }
}

function sendJson(response, status, value) {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  response.end(JSON.stringify(value));
}

const server = http.createServer(async (request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, `http://localhost:${port}`).pathname); }
  catch { return sendJson(response, 400, { error: 'عنوان غير صالح.' }); }

  if (pathname.startsWith('/api/experimental/documents/')) {
    const { handleDocuments } = await import('./document-editor-experimental.mjs');
    if (await handleDocuments(request, response, pathname, port)) return;
  }

  if (pathname === '/api/run-live-browser-ats') {
    try {
      const child = spawn('python', ['scripts/live_ats_browser_test.py', 'resume-ar-rtl.docx', '20'], {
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
    try {
      const { execFile } = await import('node:child_process');
      const { promisify } = await import('node:util');
      const execFileAsync = promisify(execFile);
      const { stdout } = await execFileAsync('python', ['scripts/external_ats_scanner.py', 'resume-ar-rtl.docx'], { cwd: root, timeout: 40000 });
      const parsed = JSON.parse(stdout.trim());
      return sendJson(response, 200, parsed);
    } catch (err) {
      return sendJson(response, 500, { success: false, error: 'تعذر إتمام الفحص الخارجي: ' + err.message });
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
      const { stdout } = await execFileAsync('python', ['scripts/parse_resume_file.py', tmpPath], { cwd: root, timeout: 35000 });
      try { await fs.unlink(tmpPath); } catch {}
      const parsed = JSON.parse(stdout.trim());
      return sendJson(response, 200, parsed);
    } catch (err) {
      return sendJson(response, 500, { success: false, error: 'تعذر استخراج بيانات السيرة من الملف: ' + err.message });
    }
  }

  if (pathname === '/api/research/live' && request.method === 'POST') {
    response.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-store',
      'connection': 'keep-alive'
    });
    response.end('data: {"type":"browser_done","sources":[]}\n\n');
    return;
  }

  const functionName = routes[pathname] || (pathname.startsWith('/api/') ? pathname.split('/').at(-1) : null);
  if (functionName) return serveFunction(functionName, request, response);
  // البوابة القديمة أُزيلت: أي رابط قديم إلى /portal يُحوَّل إلى الصفحة الرئيسية للموقع (302 غير دائم).
  if (pathname === '/portal' || pathname.startsWith('/portal/')) {
    response.writeHead(302, { location: '/T2/index.html', 'cache-control': 'no-store' });
    return response.end();
  }
  if (pathname === '/') pathname = '/index.html';
  if (pathname === '/T2' || pathname === '/T2/') pathname = '/T2/index.html';
  let filePath = path.resolve(root, `.${pathname}`);
  try {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');
  } catch {}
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
    response.writeHead(200, { 'content-type': mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    response.end(data);
  } catch { sendJson(response, 404, { error: 'الملف غير موجود.' }); }
});

server.listen(port, '127.0.0.1', () => {
  process.stdout.write(`Experimental preview: http://localhost:${port}/T2-experimental/resume-studio.html\n`);
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) process.stdout.write('Supabase: not configured (sign-in, CV persistence, and authenticated AI requests will fail honestly)\n');
});

