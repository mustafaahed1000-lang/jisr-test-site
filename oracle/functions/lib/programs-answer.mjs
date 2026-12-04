// JISR_CB_FIX125: dynamic list of bachelor/diploma programs read from the official page at runtime (no hardcoded names), with a snapshot diff.
import fs from 'node:fs';
import path from 'node:path';
const SRC = 'https://www.qou.edu/ar/admission_Reg/bachelor.jsp';
const norm = s => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
export function isProgramsQuestion(q) {
  const n = norm(q);
  if (/بيرزيت|بوليتكنك|النجاح|الجامعه الاسلاميه|الملك عبد|الازهر|الاردنيه|ماجستير|دكتوراه|دراسات عليا/.test(n)) return false;
  if (/(معدل|رسوم|ساعه|مساق|موعد|تسجيل|امتحان|فرع)/.test(n)) return false;
  return /(تخصص|تخصصات|برنامج|برامج)/.test(n) && /(جديد|جديده|مستحدث|حديث|حديثه|طرح|مطروح|متاح|متوفر|موجود|كل|جميع|قائمه|ايش|شو)/.test(n);
}
export function parsePrograms(text) {
  const out = []; let cur = null; let on = false;
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim();
    if (!on) { if (/^درجة البكالوريوس والدبلوم\s*$/.test(line)) on = true; continue; }
    const f = line.match(/^\[(كلية[^\]]+)\]\(/);
    if (f) { cur = { name: f[1].trim(), programs: [] }; out.push(cur); continue; }
    const p = line.match(/^\d+\.\s*\[([^\]]+)\]\(/);
    if (p && cur) { const name = p[1].replace(/\s+/g, ' ').trim(); cur.programs.push({ name, frozen: /مجمد|مجمَّد/.test(name), sub: /تخصص فرعي|فرعي/.test(name) }); continue; }
    if (/^(\*|#)/.test(line) && out.length) break;
  }
  return out.filter(f => f.programs.length);
}
async function load(fetchImpl) {
  for (const u of [SRC, 'https://r.jina.ai/' + SRC]) {
    try { const r = await fetchImpl(u, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(12000) }); if (!r.ok) continue; const t = await r.text(); const p = parsePrograms(u === SRC ? htmlToText(t) : t); if (p.length) return p; } catch {}
  }
  return null;
}
function htmlToText(h) { // minimal: turn the direct HTML into the markdown-ish lines parsePrograms expects
  const body = String(h).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '');
  const lines = []; lines.push('درجة البكالوريوس والدبلوم');
  const re = /<a[^>]*href="[^"]*faculties\/[^"]*"[^>]*>([\s\S]*?)<\/a>/gi; let m, n = 0;
  while ((m = re.exec(body))) { const t = m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); if (!t) continue; if (/^كلية/.test(t)) { n = 0; lines.push(`[${t}](x)`); } else if (n >= 0) { n++; lines.push(`${n}. [${t}](x)`); } }
  return lines.join('\n');
}
export async function buildProgramsAnswer({ dataDir, fetchImpl = fetch, now = new Date() }) {
  const file = path.join(dataDir, 'programs_snapshot.json'); let prev = null;
  try { prev = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
  const fresh = prev?.list && prev?.checkedAt && (now.getTime() - Date.parse(prev.checkedAt)) < 24 * 3600 * 1000; // at most one qou.edu fetch per day
  let cur = fresh ? prev.list : await load(fetchImpl);
  if (!cur && prev?.list) cur = prev.list;
  if (!cur) return null;
  const names = new Set(cur.flatMap(f => f.programs.map(p => f.name + '|' + p.name.replace(/\s*\(.*$/, '').trim())));
  let added = [], removed = [];
  if (prev?.names) { const old = new Set(prev.names); added = [...names].filter(x => !old.has(x)); removed = [...old].filter(x => !names.has(x)); }
  if (!fresh) { try { fs.mkdirSync(dataDir, { recursive: true }); fs.writeFileSync(file, JSON.stringify({ checkedAt: now.toISOString(), names: [...names], list: cur, prevCheckedAt: prev?.checkedAt || null })); } catch {} }
  const lines = [`البرامج والتخصصات المطروحة حالياً لدرجة البكالوريوس والدبلوم، كما قرأتها الآن من صفحة الجامعة الرسمية (${cur.reduce((a, f) => a + f.programs.filter(p => !p.frozen).length, 0)} برنامجاً مفتوحاً):`, ''];
  for (const f of cur) { lines.push(`**${f.name}**`); f.programs.forEach((p, i) => lines.push(`${i + 1}. ${p.name.replace(/\s*\(مجمَّد[^)]*\)?|\s*\(مجمد[^)]*\)?/g, '')}${p.frozen ? ' (مجمّد حالياً)' : ''}`)); lines.push(''); }
  if (prev?.checkedAt && !fresh) lines.push(added.length ? `جديد منذ آخر فحص لي (${String(prev.checkedAt).slice(0, 10)}): ${added.map(x => x.split('|')[1]).join('، ')}.` : `لا يوجد تخصص جديد مضاف على الصفحة الرسمية منذ آخر فحص لي (${String(prev.checkedAt).slice(0, 10)}).`);
  else if (!prev?.checkedAt) lines.push('هذا أول فحص محفوظ لي، فلن أدّعي أي تخصص "جديد" إلا إذا ظهر على الصفحة بعد هذا الفحص. القائمة تتحدث تلقائياً.');
  if (removed.length) lines.push(`اختفى من الصفحة: ${removed.map(x => x.split('|')[1]).join('، ')}.`);
  lines.push('', `المصدر: [صفحة البكالوريوس والدبلوم الرسمية](${SRC})`);
  return lines.join('\n');
}
