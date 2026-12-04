// JISR_CB_FIX74: deterministic, ask-date-aware answers for academic-calendar questions. One semester per block, never mixed, source and freshness stated, no pipe tables.
const AR_DIGITS = { '٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9' };
const normAr = t => String(t || '').replace(/[٠-٩]/g, d => AR_DIGITS[d]).replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const toDate = s => { const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])) : null; };
const SEM_NAME = { 1: 'الفصل الأول', 2: 'الفصل الثاني', 3: 'الفصل الصيفي' };
export function parseAcademicCalendar(text) {
  const out = {}; let cur = null;
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim();
    const h = normAr(line).match(/الفصل\s+(الاول|الثاني|الصيفي)\s*\((\d{4})\)/);
    if (h) { cur = Number(h[2]); out[cur] = { code: cur, term: Number(String(cur).slice(-1)), rows: [] }; continue; }
    if (!cur || !line.startsWith('|') || /---/.test(line) || /الموضوع/.test(line)) continue;
    const c = line.split('|').slice(1, -1).map(x => x.trim());
    if (c.length < 4) continue;
    const [topic, day, from, to] = c; const f = toDate(from), t = toDate(to);
    if (!topic || (!f && !t)) continue;
    out[cur].rows.push({ topic, day, from: from || '', to: to || '', f, t });
  }
  if (!Object.values(out).some(x => x.rows.length >= 5)) return parseFlatCalendar(text);
  return out;
}
// The portal page is often read as flattened text (no table pipes): split by semester header, then by "topic day date [date]".
function parseFlatCalendar(text) {
  const out = {}; const t = String(text || '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
  const heads = [...t.matchAll(/الفصل\s+(?:الأول|الاول|الثاني|الصيفي)\s*\((\d{4})\)/g)];
  heads.forEach((h, i) => {
    const code = Number(h[1]); const body = t.slice(h.index + h[0].length, i + 1 < heads.length ? heads[i + 1].index : undefined).replace(/الموضوع\s+الاسبوع\s+اليوم\s+من\s+الى/g, ' ');
    const DAYS = '(?:السبت|الأحد|الاحد|الاثنين|الإثنين|الثلاثاء|الاربعاء|الأربعاء|الخميس|الجمعة)';
    const re = new RegExp(`(.+?)\\s+(${DAYS}(?:\\s*-\\s*${DAYS})?)\\s+(\\d{2}\\/\\d{2}\\/\\d{4})(?:\\s+(\\d{2}\\/\\d{2}\\/\\d{4}))?`, 'g');
    const rows = []; for (const m of body.matchAll(re)) { const topic = m[1].trim(); if (!topic || topic.length > 120) continue; const kind = rowKind(topic); const d1 = m[3], d2 = m[4] || ''; const from = kind === 'end' && !d2 ? '' : d1; const to = d2 || (kind === 'end' ? d1 : ''); rows.push({ topic, day: m[2], from, to, f: toDate(from), t: toDate(to) }); }
    out[code] = { code, term: Number(String(code).slice(-1)), rows };
  });
  return out;
}
const rowKind = topic => { const n = normAr(topic);
  if (/نهايه الفصل/.test(n)) return 'end'; if (/بدء الفصل|بدايه الفصل/.test(n)) return 'start';
  if (/نهائيه/.test(n)) return 'final'; if (/نصفيه/.test(n)) return 'mid';
  if (/سحب|اضافه/.test(n)) return 'withdraw'; if (/التحاق|طلبات/.test(n)) return 'apply'; if (/تسجيل/.test(n)) return 'register';
  return 'other'; };
export function questionKinds(q) { const n = normAr(q); const k = new Set();
  if (/نهائ|امتحانات النهائيه|امتحان النهائي/.test(n)) k.add('final'); if (/نصفي/.test(n)) k.add('mid');
  if (/امتحان|اختبار/.test(n) && !k.size) { k.add('final'); k.add('mid'); }
  if (/سحب|انسحاب|اضافه/.test(n)) k.add('withdraw'); if (/التحاق|قبول/.test(n)) k.add('apply'); if (/تسجيل/.test(n)) k.add('register');
  if (/بدايه|بدء|يبدا|يبدأ|دوام/.test(n)) k.add('start'); if (/نهايه|ينتهي|انتهاء/.test(n)) k.add('end');
  return k; }
export function isCalendarDateQuestion(q) { const n = normAr(q);
  if (/صور|ملف|pdf|مساق|مادة|ماده|رمز|شعبه|دكتور|بيرزيت|بوليتكنك|النجاح|الجامعه الاسلاميه/.test(n)) return false;
  return /(موعد|مواعيد|متي|تاريخ|بدايه|بدء|نهايه|اخر يوم|كم يوم)/.test(n) && /(امتحان|اختبار|تسجيل|سحب|انسحاب|اضافه|التحاق|الفصل|التقويم|الدوام|عطله)/.test(n) && !/(سعر|رسوم|ساعه معتمده)/.test(n); }
export function pickSemesters(cal, question, now = new Date()) {
  const n = normAr(question); const codes = Object.keys(cal).map(Number).sort();
  if (!codes.length) return { primary: null, next: null, reason: 'no-data' };
  const explicit = n.match(/\b(1\d{2}[123])\b/); if (explicit && cal[explicit[1]]) return { primary: Number(explicit[1]), next: null, reason: 'explicit-code' };
  const want = /الفصل\s+(الاول|الثاني|الصيفي)|(الاول|الثاني|الصيفي)\s+(?:من\s+)?(?:العام|الفصل)|فصل\s+(الاول|الثاني|الصيفي)|للفصل\s+(الاول|الثاني|الصيفي)/.exec(n);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const span = c => { const r = cal[c].rows; const s = r.find(x => rowKind(x.topic) === 'start')?.f, e = r.find(x => rowKind(x.topic) === 'end')?.t; return { s, e }; };
  let current = null, upcoming = null;
  for (const c of codes) { const { s, e } = span(c); if (s && e && today >= s.getTime() && today <= e.getTime()) current = c; else if (s && s.getTime() > today && !upcoming) upcoming = c; }
  if (!current) current = upcoming || codes[codes.length - 1];
  if (want) { const w = want.slice(1).find(Boolean); const term = { 'الاول': 1, 'الثاني': 2, 'الصيفي': 3 }[w]; const hit = codes.find(c => cal[c].term === term && c >= current - 2 && c <= current + 2) ; if (hit) return { primary: hit, next: null, reason: 'explicit-term' }; }
  const wantsNext = /(القادم|التالي|المقبل|بعد)/.test(n);
  const idx = codes.indexOf(current);
  if (wantsNext && codes[idx + 1]) return { primary: codes[idx + 1], next: null, reason: 'asked-next' };
  return { primary: current, next: codes[idx + 1] || null, reason: 'by-date', current };
}
const fmtRow = r => { const a = r.from, b = r.to; const day = r.day && !/^\s*-?\s*$/.test(r.day) ? `${r.day.replace(/\s*-\s*/, ' إلى ')}: ` : ''; return `${r.topic}: ${a && b ? `من ${a} إلى ${b}` : (a || b)}${day ? '' : ''}`; };
export function buildCalendarAnswer({ question, cal, now = new Date(), live, lastVerified, url = 'https://portal.qou.edu/calendarProposed.do', fetchedLabel = '' }) {
  const kinds = questionKinds(question); const pick = pickSemesters(cal, question, now);
  if (!pick.primary) return null;
  // FIX121: a term that is not in the official table is reported as not published yet (no hardcoded term numbers).
  { const nq = normAr(question); const codesAll = Object.keys(cal).map(Number).sort(); const newest = codesAll[codesAll.length - 1];
    const ex = nq.match(/\b(1\d{2}[123])\b/); const beyondNext = /(بعد\s+القادم|الفصل\s+الذي\s+بعده|بعد\s+الفصل\s+القادم|بعد\s+التالي)/.test(nq);
    const wantsNext = /(القادم|التالي|المقبل)/.test(nq);
    let missing = null;
    if (ex && !cal[ex[1]]) missing = Number(ex[1]);
    else if (beyondNext) { const i = codesAll.indexOf(pick.current || pick.primary); if (!codesAll[i + 2]) missing = 'beyond'; }
    else if (wantsNext && pick.reason === 'by-date' && !pick.next) missing = 'next';
    if (missing) { const nm = typeof missing === 'number' ? `الفصل ${missing}` : 'الفصل الذي سألت عنه'; const sem = cal[newest]; const lastRow = sem?.rows?.slice(-1)[0];
      return `${nm} لم يُنشر تقويمه الأكاديمي بعد في المصدر الرسمي حتى الآن، فلا توجد مواعيد رسمية له لأعرضها (امتحانات نصفية أو نهائية) ولن أخمّنها.\nآخر فصل منشور حالياً: ${SEM_NAME[sem.term]} (${newest}). اسألني عنه إن أردت مواعيده، وسأعرض أي فصل جديد تلقائياً بمجرد نشره في البوابة.\nالمصدر: [التقويم الأكاديمي الرسمي](${url})`; } }
  const kindSet = kinds.size ? kinds : new Set(['start', 'mid', 'final', 'end']);
  const block = code => { const sem = cal[code]; const rows = sem.rows.filter(r => kindSet.has(rowKind(r.topic))); if (!rows.length) return ''; return `${SEM_NAME[sem.term]} (${code}):\n` + rows.map(r => `- ${fmtRow(r)}`).join('\n'); };
  const parts = []; const main = block(pick.primary); if (main) parts.push(main);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const pastAll = main && cal[pick.primary].rows.filter(r => kindSet.has(rowKind(r.topic))).every(r => (r.t || r.f) && (r.t || r.f).getTime() < today);
  if (pick.next && (pastAll || !main)) { const nx = block(pick.next); if (nx) parts.push(`وبما أن مواعيد الفصل الحالي انتهت، فهذه مواعيد الفصل التالي:\n${nx}`); }
  if (!parts.length) {
    if (!kinds.size) return null;
    const lbl = { mid: 'الامتحانات النصفية', final: 'الامتحانات النهائية', withdraw: 'السحب والإضافة', apply: 'طلبات الالتحاق', register: 'التسجيل', start: 'بدء الفصل', end: 'نهاية الفصل' };
    const what = [...kinds].map(k => lbl[k]).filter(Boolean).join(' / ');
    const sem = cal[pick.primary]; const have = sem.rows.slice(0, 12).map(r => `- ${fmtRow(r)}`).join('\n');
    return `مواعيد ${what} للفصل ${SEM_NAME[sem.term]} (${pick.primary}) لم تُنشر بعد في التقويم الأكاديمي الرسمي حتى الآن، ولن أخمّنها.\nالمنشور حالياً لهذا الفصل:\n${have}\nسأعرضها تلقائياً بمجرد نشرها في البوابة.\nالمصدر: [التقويم الأكاديمي الرسمي](${url})`;
  }
  const d = new Intl.DateTimeFormat('ar', { timeZone: 'Asia/Jerusalem', dateStyle: 'long' }).format(now);
  const why = pick.reason === 'by-date' ? `تاريخ اليوم ${d}، لذلك اعتمدتُ الفصل الدراسي الجاري (${pick.primary}).` : pick.reason.startsWith('explicit') ? `حسب الفصل الذي حددته (${pick.primary}).` : `الفصل المطلوب (${pick.primary}).`;
  const fresh = live ? `قُرئ التقويم الرسمي للبكالوريوس مباشرة الآن من البوابة الأكاديمية.` : `تعذّر التحقق من البوابة الآن؛ هذه آخر نسخة محفوظة${lastVerified ? ` (آخر تحقق: ${lastVerified})` : ''} وقد تكون المواعيد تغيّرت، فتأكد من الرابط الرسمي.`;
  return `${parts.join('\n\n')}\n\n${why}\n${fresh}\nالمصدر: [التقويم الأكاديمي الرسمي](${url})\nهذه تواريخ التقويم العامة؛ جدولك الفردي (المساقات والقاعات) يظهر داخل حسابك في البوابة.`;
}

export function isExamScheduleMediaAsk(q) { const n = normAr(q); return /(امتحان|اختبار)/.test(n) && /(صور|جدول|ترتيب|ملف)/.test(n) && !/(بيرزيت|بوليتكنك|النجاح|مساق|مادة|ماده)/.test(n); }
// Keep model prose from contradicting the deterministic block: drop any line with a dd/mm/yyyy date that is not in the block.
export function reconcileDates(reply, allowed) {
  return String(reply || '').split('\n').filter(l => { const ds = l.match(/\d{1,2}\/\d{1,2}\/\d{4}/g); return !ds || ds.every(d => allowed.has(d.replace(/\b(\d)\//g, '0$1/').replace(/\/(\d)\//, '/0$1/'))); }).join('\n');
}
// Pipe tables render as raw pipes in some views: turn them into plain bullet lines.
export function pipeTablesToLists(text) {
  const lines = String(text || '').split('\n'); const out = []; let i = 0;
  while (i < lines.length) {
    if (/^\s*\|.*\|\s*$/.test(lines[i])) {
      const blk = []; while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) blk.push(lines[i++]);
      const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const rows = blk.filter(l => !/^\s*\|?\s*:?-{2,}/.test(l.replace(/\s/g, '').replace(/^\|/, '') ? l.replace(/^\s*\|/, '').trim() : l)).map(cells);
      const sep = blk.findIndex(l => /^\s*\|[\s:|-]+\|\s*$/.test(l) && /-/.test(l));
      const header = sep > 0 ? cells(blk[0]) : null; const data = sep > 0 ? blk.filter((_, k) => k !== 0 && k !== sep).map(cells) : rows;
      for (const r of data) { if (!r.filter(Boolean).length) continue; if (r.length === 2) out.push(`- ${r[0]}: ${r[1]}`); else out.push(`- ${r[0]}${r.slice(1).map((c, k) => c ? ` — ${header?.[k + 1] ? header[k + 1] + ': ' : ''}${c}` : '').join('')}`); }
    } else out.push(lines[i++]);
  }
  return out.join('\n');
}

export function isCalendarFileQuestion(q) { const n = normAr(q); if (/بيرزيت|بوليتكنك|النجاح|الجامعه الاسلاميه|الملك عبد|الازهر|الاردنيه/.test(n)) return false; return /(ملف|pdf|وورد|word|docx|تحميل|حمل|نسخه|رابط)/.test(n) && /التقويم\s+(الاكاديمي|الدراسي)|الاكاديمي\s+التقويم/.test(n); } // FIX123
