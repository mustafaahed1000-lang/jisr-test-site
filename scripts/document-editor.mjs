// Local document storage stays outside the web root. IDs are random capabilities.
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execFileAsync = promisify(execFile);
const pythonBin = [
  process.env.PYTHON_BIN,
  process.platform === 'win32' && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Programs', 'Python', 'Python313', 'python.exe') : '',
  process.platform === 'win32' && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Programs', 'Python', 'Python312', 'python.exe') : '',
  process.platform === 'win32' ? 'python' : 'python3'
].find(p => p && (p === 'python' || p === 'python3' || existsSync(p))) || 'python';
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const storage = process.env.JISR_DOCUMENT_STORAGE || path.join(os.tmpdir(), 'jisr-document-editor');
await fs.mkdir(storage, { recursive: true });
const sourceTextCache = new Map();
const limit = 30 * 1024 * 1024;
const json = (res, code, data) => {
  try {
    if (!res.headersSent && !res.destroyed) {
      res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(data));
    }
  } catch {}
};
async function bytes(stream) {
  const chunks = []; let size = 0;
  for await (const chunk of stream) { size += chunk.length; if (size > limit) throw new Error('File exceeds 30 MB'); chunks.push(Buffer.from(chunk)); }
  return Buffer.concat(chunks);
}
export async function handleDocuments(req, res, pathname) {
  if (!pathname.startsWith('/api/documents/')) return false;
  try {
    if (pathname === '/api/documents/upload' && req.method === 'POST') {
      const name = path.basename(decodeURIComponent(req.headers['x-file-name'] || 'resume.docx'));
      const ext = path.extname(name).slice(1).toLowerCase();
      if (!['docx','pdf'].includes(ext)) return json(res, 400, { error: 'اختر ملف DOCX أو PDF.' }), true;
      const data = await bytes(req);
      if (!(ext === 'pdf' ? data.subarray(0,5).toString() === '%PDF-' : data[0] === 80 && data[1] === 75)) return json(res, 400, { error: 'محتوى الملف لا يطابق صيغته.' }), true;
      const id = crypto.randomBytes(32).toString('hex');
      await fs.writeFile(path.join(storage, id), data);
      await fs.writeFile(path.join(storage, `${id}.orig`), data);
      await fs.writeFile(path.join(storage, `${id}.json`), JSON.stringify({ name, ext }));
      return json(res, 201, { id }), true;
    }
    const match = pathname.match(/^\/api\/documents\/([a-f0-9]{64})\/(file|orig|delete|text|update|mutate)$/);
    if (!match) return json(res, 404, { error: 'Not found' }), true;
    const [,id,action] = match;
    const file = path.join(storage, id), origFile = `${file}.orig`, metadata = `${file}.json`;
    const info = JSON.parse(await fs.readFile(metadata, 'utf8'));
    if ((action === 'file' || action === 'orig') && req.method === 'GET') {
      const targetPath = action === 'orig' ? origFile : file;
      const fallbackPath = action === 'orig' ? file : file;
      let data;
      try { data = await fs.readFile(targetPath); } catch { data = await fs.readFile(fallbackPath); }
      res.writeHead(200, { 'Content-Type': info.ext === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Content-Length': data.length, 'Cache-Control': 'no-store' }); res.end(data); return true;
    }
    if (action === 'text' && req.method === 'GET') {
      if (!['docx', 'pdf'].includes(info.ext)) return json(res, 415, { error: 'صيغة المستند غير مدعومة لاستخراج النص.' }), true;
      const { mtimeMs } = await fs.stat(file);
      const cachedText = sourceTextCache.get(id);
      if (cachedText?.mtimeMs === mtimeMs) return json(res, 200, cachedText.result), true;
      const analysisPath = `${file}.analysis.${info.ext}`;
      try {
        await fs.copyFile(file, analysisPath);
        const parserPath = path.join(projectRoot, 'scripts', 'parse_resume_file.py');
        const { stdout } = await execFileAsync(pythonBin, [parserPath, analysisPath], { cwd: projectRoot, timeout: 35000, maxBuffer: 2 * 1024 * 1024 });
        const parsed = JSON.parse(stdout.trim());
        const result = { success: true, sourceText: parsed.sourceText || '', data: parsed.data || {}, language: parsed.language || 'ar' };
        sourceTextCache.set(id, { mtimeMs, result });
        if (sourceTextCache.size > 100) sourceTextCache.delete(sourceTextCache.keys().next().value);
        return json(res, 200, result), true;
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
        const { stdout } = await execFileAsync(pythonBin, [script, file, jsonPath], { cwd: projectRoot, timeout: 20000, maxBuffer: 256 * 1024 });
        const result = JSON.parse(stdout.trim());
        if (result.updated) sourceTextCache.delete(id);
        return json(res, 200, result), true;
      } finally { try { await fs.unlink(jsonPath); } catch {} }
    }
    if (action === 'mutate' && req.method === 'POST') {
      if (info.ext !== 'docx') return json(res, 415, { error: 'تطبيق التعديلات الهيكلية على الملف الأصلي متاح لملفات Word فقط؛ ملفات PDF تُعرض وتُحرَّر عبر مصمم المعاينة وتُصدَّر كملف جديد.' }), true;
      const body = JSON.parse((await bytes(req)).toString('utf8'));
      try { await fs.access(origFile); } catch { await fs.copyFile(file, origFile); }
      const jsonPath = `${file}.mutate.json`;
      try {
        await fs.writeFile(jsonPath, JSON.stringify(body), 'utf8');
        const script = path.join(projectRoot, 'scripts', 'mutate_resume_docx.py');
        const { stdout } = await execFileAsync(pythonBin, [script, origFile, file, jsonPath], { cwd: projectRoot, timeout: 25000, maxBuffer: 512 * 1024 });
        const result = JSON.parse(stdout.trim());
        sourceTextCache.delete(id);
        return json(res, 200, result), true;
      } finally { try { await fs.unlink(jsonPath); } catch {} }
    }
    if (action === 'delete' && req.method === 'DELETE') {
      await fs.unlink(metadata);
      await fs.unlink(file);
      try { await fs.unlink(origFile); } catch {}
      sourceTextCache.delete(id);
      return json(res, 200, { deleted: true }), true;
    }
    json(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    try {
      if (!res.headersSent && !res.destroyed) {
        json(res, error.code === 'ENOENT' ? 404 : 503, { error: 'تعذر حفظ نسخة العمل للملف المستورد. تحقق من مساحة التخزين ثم أعد المحاولة.' });
      }
    } catch {}
    console.error('Document editor:', error.message);
  }
  return true;
}
