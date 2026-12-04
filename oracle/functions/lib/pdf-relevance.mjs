// JISR_CB_FIX53: a discovered PDF is shown for a course/topic request only if its CONTENT (first pages, read with PyMuPDF) matches the requested topic,
// not because its filename/HTTP status looks right. Unreadable (scanned/garbled) PDFs are reported as "unverified" and left out of topic answers.
// Arabic PDF extraction is lossy (dropped/doubled alephs, split ligatures, reversed words), so matching is a bounded-edit-distance
// substring check on both the text and a per-word-reversed variant. "relevant" requires the full topic phrase prominently
// (near the start, or repeated). A document that enumerates many course codes (a study plan / catalog listing the topic as
// one row among many) is capped at "mentions": it is about something else and only lists the topic.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
const run = promisify(execFile);
const STOP = new Set(['جيبلي','اعطيني','ابغى','بدي','ملف','ملفات','pdf','بي','دي','اف','لمقرر','مقرر','مساق','لمساق','من','عن','في','جامعه','القدس','المفتوحه','ال','كتاب','ملخص','امتحان','سنوات','سابقه','رابط','حمل','نزل','لي','لو','سمحت','او','و','على','الى','هذا','هاد']);
const norm = s => String(s || '').normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ا+/g, 'ا').toLowerCase();
// strip clitic prefixes word-wise (same rule as topicTokens) so the definite article kept by extraction does not eat the match budget
const bare = s => s.split(/\s+/).map(w => w.replace(/^(?:لل|ال|ل|ب|و)(?=.{3,})/u, '')).join(' ');
const FILE_WORDS = /^(?:word|docx?|pdf|وورد|ورد|ملف|ملفات|file|files|جيبلي|جيب|هات|اعطني|ارسل|حمل|تحميل|رابط)$/u;
export function topicTokens(query) {
  return [...new Set(norm(query).replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).map(w => w.replace(/^(?:لل|ال|ل|ب|و)(?=.{3,})/u, '')).filter(w => w.length >= 3 && !FILE_WORDS.test(w) && !STOP.has(w) && !STOP.has('ال' + w)))];
}
// Best bounded edit distance between needle and any substring of hay (match may start anywhere). O(m*n), texts here are small.
export function approxFind(hay, needle) {
  const m = needle.length, n = hay.length;
  if (!m) return { d: 0, end: 0 };
  if (!n) return { d: m, end: 0 };
  let prev = new Array(n + 1).fill(0);
  let best = { d: m, end: 0 };
  for (let i = 1; i <= m; i++) {
    const cur = new Array(n + 1);
    cur[0] = i;
    const ni = needle.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const sub = prev[j - 1] + (ni === hay.charCodeAt(j - 1) ? 0 : 1);
      const del = prev[j] + 1;
      const ins = cur[j - 1] + 1;
      cur[j] = sub < del ? (sub < ins ? sub : ins) : (del < ins ? del : ins);
    }
    if (i === m) for (let j = 1; j <= n; j++) if (cur[j] < best.d) best = { d: cur[j], end: j };
    prev = cur;
  }
  return best;
}
// All end positions where needle matches a substring ending there within maxD edits (local minima only).
function approxPositions(hay, needle, maxD, limit = 40) {
  const m = needle.length, n = hay.length;
  if (!m || !n) return [];
  let prev = new Array(n + 1).fill(0);
  const ends = [];
  for (let i = 1; i <= m; i++) {
    const cur = new Array(n + 1);
    cur[0] = i;
    const ni = needle.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const sub = prev[j - 1] + (ni === hay.charCodeAt(j - 1) ? 0 : 1);
      const del = prev[j] + 1;
      const ins = cur[j - 1] + 1;
      cur[j] = sub < del ? (sub < ins ? sub : ins) : (del < ins ? del : ins);
    }
    if (i === m) {
      for (let j = 1; j <= n; j++) {
        if (cur[j] <= maxD && cur[j] <= (j + 1 <= n ? cur[j + 1] : maxD + 1)) ends.push(j);
        if (ends.length >= limit) break;
      }
    }
    prev = cur;
  }
  return ends;
}
// End positions of an in-order chain of all tokens, each matching within its own budget, consecutive ends at most GAP apart.
function phraseChainEnds(perTokenEnds, limit = 6) {
  const GAP = 30;
  let chains = perTokenEnds[0].map(e => e);
  for (let i = 1; i < perTokenEnds.length; i++) {
    const next = [];
    for (const cur of chains) {
      const e = perTokenEnds[i].find(x => x >= cur && x - cur <= GAP);
      if (e !== undefined) next.push(e);
    }
    chains = [...new Set(next)];
    if (!chains.length) break;
  }
  return chains.slice(0, limit);
}
const tokenBudget = t => (t.length >= 7 ? 2 : 1); // tight: with aleph-collapse + article-stripping, genuine headings match within 1 edit; looser budgets matched arbitrary 3-char fragments
const HEAD = 400; // heading region: a file ABOUT the topic states it up front
const distinctCourseCodes = hay => new Set((hay.match(/\b\d{4}\b/g) || []).filter(c => !/^(19|20)\d{2}$/.test(c))).size;
const cache = new Map();
async function readPdf(url, root) {
  const hit = cache.get(url); if (hit && Date.now() - hit.t < 3600_000) return hit.v;
  let v = null;
  try {
    const { stdout } = await run('python3', [path.join(root, 'scripts', 'pdf_text.py'), url], { cwd: root, timeout: 60_000, maxBuffer: 6_000_000 });
    const r = JSON.parse(stdout); v = r.ok ? (r.matches || []).slice(0, 5).map(m => m.text).join('\n') : null;
  } catch {}
  cache.set(url, { t: Date.now(), v }); return v;
}
export function judgePdfText(tokens, title, text) {
  if (!tokens.length) return { verdict: 'unknown' };
  if (!text || text.replace(/\s+/g, '').length < 200) return { verdict: 'unverified', reason: 'no readable text' };
  const hay = bare(norm(`${title} ${text}`));
  const rev = hay.split(/\s+/).map(w => [...w].reverse().join('')).join(' ');
  const revLines = hay.split('\n').map(l => [...l].reverse().join('')).join('\n');
  const found = [];
  const perTokenEnds = [];
  for (const t of tokens) {
    const b = tokenBudget(t);
    const ends = [...approxPositions(hay, t, b), ...approxPositions(rev, t, b), ...approxPositions(revLines, t, b)].sort((x, y) => x - y);
    if (ends.length) found.push(t);
    perTokenEnds.push(ends);
  }
  if (found.length / tokens.length < 0.6) return { verdict: 'irrelevant', found: found.length, of: tokens.length };
  // phrase = every token matching in order, close together, each within its own per-token budget
  const ends = phraseChainEnds(perTokenEnds);
  const catalog = distinctCourseCodes(hay) >= 5;
  if (!ends.length) return { verdict: 'mentions', found: found.length, of: tokens.length, reason: catalog ? 'course catalog/plan, topic phrase not intact' : 'tokens present but topic phrase not intact' };
  if (catalog) return { verdict: 'mentions', found: found.length, of: tokens.length, reason: 'document enumerates many courses (plan/catalog), topic is one row' };
  if (ends.some(e => e <= HEAD) || ends.length >= 2) return { verdict: 'relevant', found: found.length, of: tokens.length, where: ends.some(e => e <= HEAD) ? 'heading' : 'repeated' };
  return { verdict: 'mentions', found: found.length, of: tokens.length, reason: 'topic phrase appears once, away from the heading' };
}
import { readQouDocx } from './docx-text.mjs';
export async function filterPdfSourcesByContent(sources, query, root, { max = 6 } = {}) {
  const tokens = topicTokens(query); const out = []; const report = [];
  const list = (sources || []);
  const pdfs = list.filter(s => /\.(?:pdf|docx?)(?:[?#]|$)/i.test(String(s?.url || ''))).slice(0, max);
  const verdicts = new Map();
  for (const s of pdfs) { // sequential: bounded load
    let host = ''; try { host = new URL(s.url).hostname; } catch {}
    if (!/(^|\.)qou\.edu$/.test(host)) { verdicts.set(s, { verdict: 'unknown', reason: 'host not content-checkable; kept as discovered' }); continue; }
    if (/\.doc(?:[?#]|$)/i.test(s.url)) { verdicts.set(s, { verdict: 'unknown', reason: 'legacy .doc not content-checkable; kept as discovered, not verified' }); continue; }
    if (/\.docx(?:[?#]|$)/i.test(s.url)) {
      const dtext = await readQouDocx(s.url);
      const dv = judgePdfText(tokens, s.title, dtext);
      verdicts.set(s, dv);
      if (dv.verdict === 'relevant') {
        s._contentVerified = true; for (const m of (s.media || [])) m.verified = true;
        // JISR_CB_FIX58: real document title (best heading line that matches the topic) instead of a search-engine label such as "DOCX www.qou.edu"
        const lines = dtext.split(/\n+/).map(l => l.trim()).filter(l => l.length >= 8 && l.length <= 120).slice(0, 20);
        let best = null, bs = 0;
        for (const l of lines) { const hay = bare(norm(l)); let c = 0; for (const t of tokens) if (approxFind(hay, t).d <= tokenBudget(t)) c++; if (c > bs) { bs = c; best = l; } }
        if (best && bs >= Math.min(3, tokens.length)) { s.title = best; for (const m of (s.media || [])) m.title = best; }
      }
      continue;
    }
    const text = await readPdf(s.url, root);
    const pv = judgePdfText(tokens, s.title, text);
    verdicts.set(s, pv);
    if (pv.verdict === 'relevant' && text) { // JISR_CB_FIX148: show the document's real heading as the card title, de-reversed when extraction flipped it (was: search-engine label such as a garbled "PDF ..." title)
      const cand = []; for (const l of text.split(/\n+/).map(x => x.trim()).filter(x => x.length >= 8 && x.length <= 120).slice(0, 30)) { cand.push(l); cand.push([...l].reverse().join('')); }
      let best = null, bs = 0;
      for (const c of cand) { const hay = bare(norm(c)); let k = 0; for (const t of tokens) if (approxFind(hay, t).d <= tokenBudget(t)) k++; if (k > bs) { bs = k; best = c; } }
      if (best && bs >= Math.min(3, tokens.length)) { s.title = best; for (const m of (s.media || [])) m.title = best; }
    }
    if (text) { // JISR_CB_FIX149: a title whose Arabic is stored reversed (e.g. from a search-engine label) flips back when the document itself contains the flipped form
      const tt = String(s.title || ''); const m = tt.match(/[\u0621-\u064A][\u0621-\u064A\s]{2,}/);
      if (m) { const ar = m[0].trim(); const flipped = [...ar].reverse().join(''); const hayN = norm(text); if (ar.length >= 3 && hayN.includes(norm(flipped)) && !hayN.includes(norm(ar))) { s.title = tt.replace(ar, flipped); for (const mm of (s.media || [])) mm.title = s.title; } }
    }
  }
  for (const s of list) {
    const v = verdicts.get(s);
    if (!v) { out.push(s); continue; }
    report.push({ url: s.url, ...v });
    if (v.verdict === 'relevant' || v.verdict === 'unknown') out.push(s);
  }
  return { sources: out, report, tokens };
}
