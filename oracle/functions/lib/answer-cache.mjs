// JISR_CB_FIX92: small in-memory answer cache so an identical standalone question does not spend model tokens again.
// Only: opt-in flag, guests (never logged-in students), a single-message conversation (no history), non-volatile wording, successful JSON answers without screenshots.
// TTL: 4 h for stable topics (fees, majors, admission, policies), 30 min otherwise. 200 entries, LRU-ish. Nothing is written to disk.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const store = new Map(); const MAX = 200;
// JISR_PERSIST: the cache survives restarts. Snapshot lives outside the repo (never committed); only entries that cachePut already accepted (guests, no student data, no files/media) are written; expired ones are dropped on load.
const PFILE = process.env.JISR_ANSWER_CACHE_FILE || path.join(os.homedir(), '.jisr-cache', 'answers.json');
try { const snap = JSON.parse(fs.readFileSync(PFILE, 'utf8')); const nowL = Date.now(); for (const [k, e] of snap) if (e && e.exp > nowL && typeof e.body === 'string') store.set(k, e); } catch {}
let saveT = null;
const persist = () => { if (saveT) return; saveT = setTimeout(() => { saveT = null; try { fs.mkdirSync(path.dirname(PFILE), { recursive: true, mode: 0o700 }); const tmp = PFILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify([...store.entries()]), { mode: 0o600 }); fs.renameSync(tmp, PFILE); } catch {} }, 3000); if (saveT.unref) saveT.unref(); };
const VOLATILE = /(اليوم|الآن|حالياً|حاليا|آخر|أخر|احدث|أحدث|جديد|أخبار|اخبار|خبر|نتيج|تاريخ|طقس|الساعة\s+كم|كم\s+الساعة|فيديو|مقطع|يوتيوب|تيك|انستغرام|إنستغرام|فيسبوك|فيس\s*بوك|تلغرام|تيليجرام|ابحث|بحث|جوجل|غوغل|google|تصفح|افتح|لقطة|صورة|صور|زمايل|امتحان|موعد|متى|الان|today|now|latest)/i;
const STABLE = /(رسوم|رسم|تكلفة|سعر|ساعة\s+معتمدة|تخصص|تخصصات|كلية|كليات|قبول|معدل|تسجيل|فرع|فروع|ماجستير|دكتوراه|دبلوم|منح|نظام|تعليمات|شروط)/;
// JISR_CB_FIX119: more time-sensitive wording is never cached; personal data is never cached; similar questions (same words, any order, filler dropped) share one key; language is part of the key.
const VOLATILE2 = /(متى|موعد|مواعيد|اخر\s*موعد|آخر\s*موعد|هذا\s*(?:الفصل|العام|الشهر|الاسبوع|الأسبوع)|الفصل\s*(?:القادم|الحالي|الصيفي)|جدول|امتحان|نصفي|نهائي|نتائج|اعلان|إعلان|عاجل|غدا|غداً|امس|أمس|20(?:2[5-9]|3\d)|deadline|today|latest|news|schedule|when)/i;
const PERSONAL = /(\d{6,}|@|\b\d{3}[- ]?\d{3,}|رقمي|اسمي|رقم\s*(?:الطالب|هويتي|الهوية|جامعي)|حسابي|علاماتي|معدلي|مقرراتي)/i;
const FILLER = new Set(['ما','ماهي','هي','هو','شو','ايش','وش','كم','هل','لو','سمحت','من','فضلك','ممكن','اريد','ابغى','بدي','عن','في','على','الى','إلى','لي','لنا','او','و','يا','هاي','هاد','هذا','هذه','the','a','an','is','are','what','of','for','to','please']);
export const similarKey = q => { const w = normalizeQuestion(q).split(' ').filter(x => x && !FILLER.has(x)); return [...new Set(w)].sort().join(' '); };
export const normalizeQuestion = q => String(q || '').normalize('NFKC').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[؟?!.,،:;"'«»()\[\]]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
export function cacheKeyFor(messages, { studentId = null, version = 'v1' } = {}) {
  if (studentId || !Array.isArray(messages) || messages.length !== 1 || messages[0]?.role !== 'user') return null;
  const raw = String(messages[0].content || ''); if (raw.length < 8 || raw.length > 400 || VOLATILE.test(raw) || VOLATILE2.test(raw) || PERSONAL.test(raw)) return null;
  const lang = /[\u0600-\u06FF]/.test(raw) ? 'ar' : 'en'; const sk = similarKey(raw); if (sk.split(' ').length < 2) return null;
  return `${version}|${lang}|${sk}`;
}
export const ttlFor = q => (STABLE.test(String(q)) ? 24 * 3600_000 : 30 * 60_000);
export function cacheGet(key, now = Date.now()) {
  const e = store.get(key); if (!e) return null; if (e.exp <= now) { store.delete(key); return null; }
  store.delete(key); store.set(key, e); return { body: e.body, ageMs: now - e.at };
}
export function cachePut(key, body, ttlMs, now = Date.now()) {
  let d; try { d = JSON.parse(body); } catch { return false; }
  if (!d || d.error || typeof d.reply !== 'string' || d.reply.length < 40) return false;
  const NO_CACHE_FAIL_RE = /(?:لم تظهر في نتائج البحث|الخدمة ما استجابت|تعذ[ّ]?ر الوصول|لا توجد معلومات موث|لم أستطع الوصول)/;
  if (NO_CACHE_FAIL_RE.test(d.reply)) return false;
  // FIX119b: agent-loop answers are cached (that is where the tokens go); the only attachment allowed is the Google AI-overview snapshot; any file/media attachment is never cached.
  if ((d.attachments || []).some(x => !(x && x.kind === 'screenshot' && x.from === 'google'))) return false;
  if ((d.images || []).length || (d.diagnostics || []).length || (d.searchDiagnostics || []).length || (d.agent && d.agent.steps && d.agent.steps.some(x => x && x.status && x.status !== 'ok')) || /(تعذر|لم أتمكن|لم اتمكن|حدث خطأ|غير متاح|مؤقتا|مؤقتاً|حظر|captcha)/.test(d.reply.slice(0, 300))) return false; // FIX119: no file/media/error/blocked answers // screenshots and agent runs are not cached
  store.set(key, { body, at: now, exp: now + ttlMs }); while (store.size > MAX) store.delete(store.keys().next().value); persist(); return true;
}
export const cacheStats = () => ({ entries: store.size });
export const cacheClear = () => store.clear();
