// Local document storage stays outside the web root. IDs are random capabilities.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execFileAsync = promisify(execFile);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const storage = process.env.JISR_EXPERIMENTAL_DOCUMENT_STORAGE || path.join(os.tmpdir(), 'jisr-document-editor-experimental');
await fs.mkdir(storage, { recursive: true });
const secretPath = path.join(storage, 'jwt-secret');
try { await fs.writeFile(secretPath, crypto.randomBytes(48).toString('hex'), { flag: 'wx', mode: 0o600 }); } catch (e) { if (e.code !== 'EEXIST') throw e; }
export const secret = await fs.readFile(secretPath, 'utf8');
const service = process.env.ONLYOFFICE_URL || 'http://localhost:8082';
const limit = 30 * 1024 * 1024;
const json = (res, code, data) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)); };
export function sign(payload) {
  const a = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const b = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${a}.${b}.${crypto.createHmac('sha256', secret).update(`${a}.${b}`).digest('base64url')}`;
}
function verify(token) {
  const [a,b,c] = String(token || '').split('.');
  const expected = crypto.createHmac('sha256', secret).update(`${a}.${b}`).digest();
  const signature = Buffer.from(c || '', 'base64url');
  if (signature.length !== expected.length || !crypto.timingSafeEqual(signature, expected)) throw new Error('Invalid signature');
  const header = JSON.parse(Buffer.from(a, 'base64url'));
  const payload = JSON.parse(Buffer.from(b, 'base64url'));
  if (header.alg !== 'HS256' || (payload.exp && payload.exp < Date.now()/1000)) throw new Error('Invalid token');
  return payload.payload || payload;
}
async function bytes(stream) {
  const chunks = []; let size = 0;
  for await (const chunk of stream) { size += chunk.length; if (size > limit) throw new Error('File exceeds 30 MB'); chunks.push(Buffer.from(chunk)); }
  return Buffer.concat(chunks);
}
export async function handleDocuments(req, res, pathname, port) {
  if (!pathname.startsWith('/api/experimental/documents/')) return false;
  try {
    const base = process.env.ONLYOFFICE_APP_URL || `http://host.docker.internal:${port}`;
    if (pathname === '/api/experimental/documents/health') {
      const r = await fetch(`${service}/healthcheck`, { signal: AbortSignal.timeout(4000) });
      return json(res, 200, { ready: r.ok && (await r.text()).trim() === 'true' }), true;
    }
    if (pathname === '/api/experimental/documents/upload' && req.method === 'POST') {
      const health = await fetch(`${service}/healthcheck`, { signal: AbortSignal.timeout(4000) });
      if (!health.ok || (await health.text()).trim() !== 'true') throw new Error('Editor not ready');
      const name = path.basename(decodeURIComponent(req.headers['x-file-name'] || 'resume.docx'));
      const ext = path.extname(name).slice(1).toLowerCase();
      if (!['docx','pdf'].includes(ext)) return json(res, 400, { error: 'اختر ملف DOCX أو PDF.' }), true;
      const data = await bytes(req);
      if (!(ext === 'pdf' ? data.subarray(0,5).toString() === '%PDF-' : data[0] === 80 && data[1] === 75)) return json(res, 400, { error: 'محتوى الملف لا يطابق صيغته.' }), true;
      const id = crypto.randomBytes(32).toString('hex');
      await fs.writeFile(path.join(storage, id), data);
      await fs.writeFile(path.join(storage, `${id}.json`), JSON.stringify({ name, ext, key: crypto.randomUUID() }));
      return json(res, 201, { id }), true;
    }
    const match = pathname.match(/^\/api\/experimental\/documents\/([a-f0-9]{64})\/(config|file|callback|delete|text|update)$/);
    if (!match) return json(res, 404, { error: 'Not found' }), true;
    const [,id,action] = match;
    const file = path.join(storage, id), metadata = `${file}.json`;
    const info = JSON.parse(await fs.readFile(metadata, 'utf8'));
    if (action === 'config' && req.method === 'GET') {
      const config = {
        documentType: info.ext === 'pdf' ? 'pdf' : 'word', width: '100%', height: '100%',
        document: { fileType: info.ext, key: info.key, title: info.name, url: `${base}/api/experimental/documents/${id}/file`, permissions: { edit: true, download: true, print: true } },
        editorConfig: { mode: 'edit', lang: 'ar', region: 'ar-SA', callbackUrl: `${base}/api/experimental/documents/${id}/callback`, user: { id: id.slice(0,20), name: 'طالب جسر' }, customization: { forcesave: true, autosave: true } }
      };
      return json(res, 200, { config: { ...config, token: sign(config) }, script: `${service}/web-apps/apps/api/documents/api.js` }), true;
    }
    if (action === 'file' && req.method === 'GET') {
      const data = await fs.readFile(file);
      res.writeHead(200, { 'Content-Type': info.ext === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Content-Length': data.length, 'Cache-Control': 'no-store' }); res.end(data); return true;
    }
    if (action === 'text' && req.method === 'GET') {
      if (!['docx', 'pdf'].includes(info.ext)) return json(res, 415, { error: 'صيغة المستند غير مدعومة.' }), true;
      const analysisPath = `${file}.analysis.${info.ext}`;
      try {
        await fs.copyFile(file, analysisPath);
        const parserPath = path.join(projectRoot, 'scripts', 'parse_resume_file.py');
        const { stdout } = await execFileAsync('python', [parserPath, analysisPath], { cwd: projectRoot, timeout: 35000, maxBuffer: 2 * 1024 * 1024 });
        const parsed = JSON.parse(stdout.trim());
        return json(res, 200, { success: true, sourceText: parsed.sourceText || '', data: parsed.data || {}, language: parsed.language || 'ar' }), true;
      } finally {
        try { await fs.unlink(analysisPath); } catch {}
      }
    }
    if (action === 'update' && req.method === 'POST') {
      if (info.ext !== 'docx') return json(res, 415, { error: 'تطبيق تعديلات الحقول على الملف الأصلي متاح لملفات Word فقط؛ صيغة PDF لا تدعم استبدال نصها مع الحفاظ على تصميمها.' }), true;
      const body = JSON.parse((await bytes(req)).toString('utf8'));
      const replacements = Array.isArray(body.replacements) ? body.replacements : [];
      if (replacements.length > 60) return json(res, 400, { error: 'عدد التعديلات كبير. احفظ التعديلات على دفعات.' }), true;
      const jsonPath = `${file}.update.json`;
      try {
        await fs.writeFile(jsonPath, JSON.stringify(replacements), 'utf8');
        const script = path.join(projectRoot, 'scripts', 'patch_resume_docx.py');
        const { stdout } = await execFileAsync('python', [script, file, jsonPath], { cwd: projectRoot, timeout: 20000, maxBuffer: 256 * 1024 });
        const result = JSON.parse(stdout.trim());
        if (result.updated) {
          info.key = crypto.randomUUID();
          await fs.writeFile(metadata, JSON.stringify(info));
        }
        return json(res, 200, result), true;
      } finally { try { await fs.unlink(jsonPath); } catch {} }
    }
    if (action === 'callback' && req.method === 'POST') {
      const body = JSON.parse((await bytes(req)).toString());
      const payload = verify(body.token || req.headers.authorization?.replace(/^Bearer /, ''));
      if (payload.key !== info.key) throw new Error('Wrong document');
      if ([2,6].includes(payload.status)) {
        const url = new URL(payload.url);
        if (url.origin !== new URL(service).origin) throw new Error('Unexpected save URL');
        const saved = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000) });
        if (!saved.ok) throw new Error('Save failed');
        const data = await bytes(saved.body);
        await fs.writeFile(`${file}.pending`, data); await fs.rename(`${file}.pending`, file);
        if (payload.status === 2) { info.key = crypto.randomUUID(); await fs.writeFile(metadata, JSON.stringify(info)); }
      }
      return json(res, 200, { error: 0 }), true;
    }
    if (action === 'delete' && req.method === 'DELETE') {
      await fs.unlink(metadata); await fs.unlink(file);
      return json(res, 200, { deleted: true }), true;
    }
    json(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    json(res, error.code === 'ENOENT' ? 404 : 503, { error: 'تعذر فتح أو حفظ المستند. تأكد من تشغيل خدمة محرر المستندات ثم أعد المحاولة.' });
    console.error('Document editor:', error.message);
  }
  return true;
}
