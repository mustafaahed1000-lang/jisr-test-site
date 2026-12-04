// Free, deterministic "final exported file" extraction probe. Accepts the PDF
// the studio exports, runs PyMuPDF in two reading orders (content-stream order and
// geometric order) plus layout facts and returns RAW extraction facts. No AI, no
// third-party upload. The caller compares them with the CV the student entered.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { json, parseBody } from './lib/portal.mjs';
import { requireSessionUser } from './lib/auth-store.mjs';

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
let inFlight = 0;

export default async request => {
  if (request.method !== 'POST') return json({ error: 'طريقة الطلب غير مدعومة.' }, 405);
  let dir = null, counted = false;
  try {
    await requireSessionUser(request);
    if (inFlight >= 2) return json({ error: 'الفحص مشغول حاليًا؛ حاول بعد ثوانٍ.' }, 429);
    inFlight += 1; counted = true;
    const body = await parseBody(request, 9_000_000);
    const buf = Buffer.from(String(body.fileData || '').replace(/^data:.*?;base64,/, ''), 'base64');
    if (buf.length < 100 || buf.length > 6_000_000 || buf.subarray(0, 5).toString('latin1') !== '%PDF-') {
      return json({ error: 'أرسل ملف PDF صالحًا.' }, 400);
    }
    dir = await fs.mkdtemp(path.join(os.tmpdir(), 'jisr-parse-'));
    const file = path.join(dir, 'in.pdf');
    await fs.writeFile(file, buf, { mode: 0o600 });
    const mu = await run('python3', [path.join(here, '..', '..', 'scripts', 'pdf_parseability.py'), file], { timeout: 30_000, maxBuffer: 4_000_000 }).then(r => JSON.parse(r.stdout), () => null);
    if (!mu) return json({ error: 'تعذر تشغيل أداة الاستخراج على الخادم.' }, 502);
    return json({ extractor: 'PyMuPDF', pymupdf: mu });
  } catch (error) {
    return json({ error: error.message || 'تعذر فحص الملف.' }, error.status || 500);
  } finally {
    if (counted) inFlight -= 1;
    if (dir) await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
};
