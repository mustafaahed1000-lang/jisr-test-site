// Per-account studio memory for Jisr: CV versions, assistant conversation,
// target-job note. Account identity ALWAYS comes from the session token, never
// from the request body or URL. Files live outside the web root, one file per
// account (filename = hash of the account email), mode 0600.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { json, parseBody } from './lib/portal.mjs';
import { requireSessionUser } from './lib/auth-store.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const dir = process.env.JISR_STUDIO_MEMORY_DIR || path.join(root, '..', `jisr-studio-memory-${path.basename(root)}`);
const MAX_VERSIONS = 30, MAX_VERSION_BYTES = 70_000, MAX_MESSAGES = 300, MAX_MESSAGE_CHARS = 6000, MAX_JOB_CHARS = 6000, MAX_DRAFT_BYTES = 140_000;
const locks = new Map();

const fileFor = email => path.join(dir, crypto.createHash('sha256').update('jisr-studio-memory:' + String(email).trim().toLowerCase()).digest('hex').slice(0, 48) + '.json');
const empty = () => ({ v: 1, versions: [], conversation: [], jobContext: null, draft: null });

async function load(email) {
  try {
    const data = JSON.parse(await fs.readFile(fileFor(email), 'utf8'));
    return { ...empty(), ...data };
  } catch { return empty(); }
}
async function save(email, data) {
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  const file = fileFor(email), tmp = `${file}.tmp-${process.pid}-${Date.now()}`;
  await fs.writeFile(tmp, JSON.stringify(data), { mode: 0o600 });
  await fs.rename(tmp, file);
}
function withLock(email, task) {
  const key = String(email).toLowerCase();
  const prev = locks.get(key) || Promise.resolve();
  const next = prev.catch(() => {}).then(task);
  locks.set(key, next.finally(() => { if (locks.get(key) === next) locks.delete(key); }));
  return next;
}
const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const cleanFinal = c => {
  if (!c || typeof c !== 'object') return null;
  const n = (x) => Number.isFinite(Number(x)) ? Number(x) : null;
  return { fp: str(c.fp, 4000), template: str(c.template, 80), font: str(c.font, 200), theme: str(c.theme, 20), headingSize: str(c.headingSize, 12), bodySize: str(c.bodySize, 12), lang: c.lang === 'en' ? 'en' : 'ar', at: n(c.at), found: n(c.found), total: n(c.total), lost: n(c.lost), critical: n(c.critical), textfix: str(c.textfix, 20), kind: 'final-pdf-text-detection' };
};
const cleanDesign = d => {
  if (!d || typeof d !== 'object') return null;
  return { template: str(d.template, 80), theme: /^#[0-9a-fA-F]{6}$/.test(d.theme || '') ? d.theme : '', font: str(d.font, 200), headingSize: str(d.headingSize, 12), bodySize: str(d.bodySize, 12), userFont: !!d.userFont };
};
const meta = v => ({ id: v.id, at: v.at, title: v.title, lang: v.lang, template: v.template, score: v.score, scoreKind: v.scoreKind, summary: v.summary, finalFile: v.finalFile || null });

export default async request => {
  try {
    const user = await requireSessionUser(request);
    const email = user.email;
    if (request.method === 'GET') {
      const url = new URL(request.url, 'http://localhost');
      const mem = await load(email);
      const wanted = url.searchParams.get('version');
      if (wanted) {
        const found = mem.versions.find(v => v.id === wanted);
        return found ? json({ version: found }) : json({ error: 'النسخة غير موجودة في حسابك.' }, 404);
      }
      return json({ versions: mem.versions.map(meta), conversation: mem.conversation, jobContext: mem.jobContext, draft: mem.draft });
    }
    if (request.method !== 'POST') return json({ error: 'طريقة الطلب غير مدعومة.' }, 405);
    const body = await parseBody(request, 160_000);
    const action = str(body?.action, 40);
    return await withLock(email, async () => {
      const mem = await load(email);
      if (action === 'appendMessages') {
        const list = Array.isArray(body.messages) ? body.messages.slice(0, 6) : [];
        for (const m of list) {
          if (!m || (m.role !== 'user' && m.role !== 'assistant')) continue;
          const content = str(m.content, MAX_MESSAGE_CHARS).trim();
          if (content) mem.conversation.push({ id: crypto.randomUUID(), at: new Date().toISOString(), role: m.role, content });
        }
        mem.conversation = mem.conversation.slice(-MAX_MESSAGES);
      } else if (action === 'saveVersion') {
        const data = body.data;
        if (!data || typeof data !== 'object' || Array.isArray(data)) return json({ error: 'بيانات السيرة غير صالحة.' }, 400);
        const serialized = JSON.stringify(data);
        if (serialized.length > MAX_VERSION_BYTES) return json({ error: 'السيرة أكبر من حد الحفظ.' }, 413);
        const score = Number.isFinite(Number(body.score)) ? Math.max(0, Math.min(100, Math.round(Number(body.score)))) : null;
        mem.versions.push({ id: crypto.randomUUID(), at: new Date().toISOString(), title: str(body.title, 160) || 'سيرتي', lang: body.lang === 'en' ? 'en' : 'ar', template: str(body.template, 80), score, scoreKind: str(body.scoreKind, 60) || 'internal-structure', summary: str(body.summary, 300), data, finalFile: cleanFinal(body.finalFile), design: cleanDesign(body.design) });
        mem.versions = mem.versions.slice(-MAX_VERSIONS);
      } else if (action === 'attachFinalCheck') {
        const v = mem.versions.find(x => x.id === str(body.versionId, 80));
        if (!v) return json({ error: 'النسخة غير موجودة في حسابك.' }, 404);
        v.finalFile = cleanFinal(body.finalFile);
      } else if (action === 'saveDraft') {
        const ar = body.ar && typeof body.ar === 'object' && !Array.isArray(body.ar) ? body.ar : null;
        const en = body.en && typeof body.en === 'object' && !Array.isArray(body.en) ? body.en : null;
        if (!ar && !en) return json({ error: 'لا توجد مسودة صالحة.' }, 400);
        if (JSON.stringify({ ar, en }).length > MAX_DRAFT_BYTES) return json({ error: 'المسودة أكبر من حد الحفظ.' }, 413);
        mem.draft = { at: new Date().toISOString(), clientAt: Number.isFinite(Number(body.clientAt)) ? Number(body.clientAt) : null, design: cleanDesign(body.design) || mem.draft?.design || null, ar: ar || mem.draft?.ar || null, en: en || mem.draft?.en || null };
      } else if (action === 'setJobContext') {
        const text = str(body.text, MAX_JOB_CHARS).trim();
        mem.jobContext = text ? { text, updatedAt: new Date().toISOString() } : null;
      } else if (action === 'clearConversation') {
        mem.conversation = [];
      } else if (action === 'deleteAll') {
        await fs.rm(fileFor(email), { force: true });
        return json({ ok: true, versions: [], conversation: [], jobContext: null });
      } else {
        return json({ error: 'إجراء غير معروف.' }, 400);
      }
      await save(email, mem);
      return json({ ok: true, versions: mem.versions.map(meta), conversationCount: mem.conversation.length, jobContext: mem.jobContext, draftAt: mem.draft ? mem.draft.at : null });
    });
  } catch (error) { return json({ error: error.message || 'تعذر الوصول إلى ذاكرة الاستوديو.' }, error.status || 500); }
};
