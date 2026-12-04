// JISR_CB_MEMORY: per-student private memory. Keyed server-side to the verified account id.
// Guests (no valid session) never read or write memory. Only facts the student stated about themselves are stored.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import { fileURLToPath } from 'node:url';

export const memoryContext = new AsyncLocalStorage();
const DIR = process.env.JISR_STUDENT_MEMORY_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../data/student-memory');
const MAX_FACTS = 12, MAX_QUESTIONS = 0; // questions are no longer stored (data minimization)

const fileFor = id => path.join(DIR, crypto.createHash('sha256').update('jisr-mem:' + String(id)).digest('hex').slice(0, 40) + '.json');

// JISR_CB_FIX18: files are AES-256-GCM encrypted (v:2) and expire (default 30 days, JISR_STUDENT_MEMORY_TTL_DAYS); expired or old plain files are removed/upgraded on read.
const TTL_MS = Math.max(1, Number(process.env.JISR_STUDENT_MEMORY_TTL_DAYS) || 30) * 86400000;
function memoryKey() {
  if (process.env.JISR_STUDENT_MEMORY_KEY) return crypto.createHash('sha256').update(String(process.env.JISR_STUDENT_MEMORY_KEY)).digest();
  fs.mkdirSync(DIR, { recursive: true, mode: 0o700 });
  const kf = path.join(DIR, '.key');
  if (!fs.existsSync(kf)) fs.writeFileSync(kf, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
  return Buffer.from(fs.readFileSync(kf, 'utf8').trim(), 'hex');
}
function encryptMem(mem) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', memoryKey(), iv);
  const data = Buffer.concat([c.update(JSON.stringify(mem), 'utf8'), c.final()]);
  return JSON.stringify({ v: 2, iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') });
}
function decryptMem(raw) {
  const o = JSON.parse(raw);
  if (o && o.v === 2) {
    const d = crypto.createDecipheriv('aes-256-gcm', memoryKey(), Buffer.from(o.iv, 'base64'));
    d.setAuthTag(Buffer.from(o.tag, 'base64'));
    return JSON.parse(Buffer.concat([d.update(Buffer.from(o.data, 'base64')), d.final()]).toString('utf8'));
  }
  return { ...o, _legacy: true };
}
export function loadStudentMemory(studentId) {
  if (!studentId) return null;
  const f = fileFor(studentId);
  try {
    const mem = decryptMem(fs.readFileSync(f, 'utf8'));
    if (mem.expiresAt && Date.parse(mem.expiresAt) < Date.now()) { try { fs.unlinkSync(f); } catch {} return { facts: [], questions: [] }; }
    if (mem._legacy) { delete mem._legacy; mem.expiresAt = new Date(Date.now() + TTL_MS).toISOString(); saveStudentMemory(studentId, mem); }
    return mem;
  } catch { return { facts: [], questions: [] }; }
}

export function pruneExpiredMemories() {
  let n = 0;
  try {
    for (const name of fs.readdirSync(DIR)) {
      if (!name.endsWith('.json')) continue;
      const f = path.join(DIR, name);
      try { const m = decryptMem(fs.readFileSync(f, 'utf8')); if (!m.expiresAt || Date.parse(m.expiresAt) < Date.now()) { if (m.expiresAt) { fs.unlinkSync(f); n++; } } } catch {}
    }
  } catch {}
  return n;
}

function saveStudentMemory(studentId, mem) {
  if (!studentId) return;
  fs.mkdirSync(DIR, { recursive: true, mode: 0o700 });
  const f = fileFor(studentId);
  mem.expiresAt = new Date(Date.now() + TTL_MS).toISOString();
  fs.writeFileSync(f + '.tmp', encryptMem(mem), { mode: 0o600 });
  fs.renameSync(f + '.tmp', f);
}

const FACT_RULES = [
  [/(?:اسمي|أنا اسمي)\s+([\u0600-\u06FFA-Za-z]{2,20}(?:\s[\u0600-\u06FFA-Za-z]{2,20}){0,2}?)(?=\s+(?:و|أنا|انا|في|من|طالب)|[،,.!؟?]|$)/, m => `اسم الطالب كما ذكره: ${m[1].trim()}`],
  [/(?:أنا|انا)?\s*(?:طالب|طالبة)?\s*(?:في\s+)?تخصص(?:ي)?\s*(?:هو\s*)?([\u0600-\u06FFA-Za-z]{2,20}(?:\s[\u0600-\u06FFA-Za-z]{2,20}){0,2}?)(?=\s+(?:و|في|من|بفرع|فرع)|[،,.!؟?]|$)/, m => `تخصص الطالب كما ذكره: ${m[1].trim()}`],
  [/(?:أنا|انا)\s+(?:في|ب)\s*(?:فرع|منطقة)\s+([\u0600-\u06FF ]{2,30})/, m => `فرع الطالب كما ذكره: ${m[1].trim()}`],
  [/(?:فصلي|أنا في الفصل)\s*(?:هو)?\s*([0-9]{4}|[\u0600-\u06FF ]{2,20})/, m => `الفصل كما ذكره الطالب: ${m[1].trim()}`]
];

export function recordStudentTurn(studentId, question, replyOk = true) {
  if (process.env.JISR_STUDENT_MEMORY !== '1') return; // FIX113: student memory is OFF unless explicitly enabled
  if (!studentId || !replyOk || typeof question !== 'string') return;
  const mem = loadStudentMemory(studentId);
  const q = question.trim().slice(0, 300);
  for (const [re, fn] of FACT_RULES) {
    const m = q.match(re);
    if (m) { const fact = fn(m).slice(0, 120); const key = fact.split(':')[0]; mem.facts = [...mem.facts.filter(x => !x.startsWith(key)), fact].slice(-MAX_FACTS); }
  }
  mem.questions = [];
  if (!mem.facts.length) return; // nothing worth keeping: write nothing
  mem.updatedAt = new Date().toISOString();
  saveStudentMemory(studentId, mem);
}

export function memoryPromptFor(studentId) {
  if (process.env.JISR_STUDENT_MEMORY !== '1') return '';
  const mem = loadStudentMemory(studentId);
  if (!mem || (!mem.facts.length && !mem.questions.length)) return '';
  return '\n[ذاكرة خاصة بهذا الطالب المسجّل فقط — معلومات قالها الطالب بنفسه، وليست مصدرًا رسميًا؛ استخدمها للتخصيص فقط ولا تستخدمها كمصدر لأرقام أو مواعيد]\n'
    + (mem.facts.length ? mem.facts.map(f => '- ' + f).join('\n') + '\n' : '')
    ;
}

export function forgetStudent(studentId) { try { fs.unlinkSync(fileFor(studentId)); } catch {} }

try { pruneExpiredMemories(); } catch {}
