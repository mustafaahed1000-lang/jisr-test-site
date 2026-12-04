// JISR_CB_FIX82: separate `attachments` field (pdf / docx / doc / image links found in the sources) + python-docx reading of qou.edu .docx files.
// Pure post-processing of the JSON answer: never changes the answer text, never fetches anything except qou.edu .docx through scripts/docx_text.py (which has its own https/host/DNS/size guards).
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const MAX_ATTACH = 8;
// JISR_ZAM_ALL: Zamayl course-file links get a much higher cap so a complete course card is never truncated.
const MAX_ATTACH_ZAMAYL = 60;
const kindOfUrl = u => /\.pdf$/i.test(u.pathname) ? 'pdf' : /\.docx$/i.test(u.pathname) ? 'docx' : /\.doc$/i.test(u.pathname) ? 'doc' : /\.(?:png|jpe?g|webp|gif)$/i.test(u.pathname) ? 'image' : '';
const kindOfLabel = k => /pdf/i.test(k || '') ? 'pdf' : /word|docx?/i.test(k || '') ? 'word' : /صورة|image/i.test(k || '') ? 'image' : '';
export function collectAttachments(data) {
  const out = []; const seen = new Set();
  const add = (rawUrl, title, hint, from) => {
    let u; try { u = new URL(String(rawUrl || '')); } catch { return; }
    if (u.protocol !== 'https:' || u.username || u.password) return;
    let kind = kindOfUrl(u) || kindOfLabel(hint);
    if (!kind) return;
    if (kind === 'word') kind = /\.doc$/i.test(u.pathname) ? 'doc' : 'docx';
    const attachCap = /(^|\.)zamayl\.com$/i.test(u.hostname) ? MAX_ATTACH_ZAMAYL : MAX_ATTACH;
    if (seen.has(u.href) || out.length >= attachCap) return;
    seen.add(u.href);
    out.push({ kind, url: u.href, title: String(title || decodeURIComponent(u.pathname.split('/').pop() || '') || 'مرفق').replace(/\s+/g, ' ').slice(0, 140), from: String(from || '').slice(0, 120) });
  };
  for (const s of Array.isArray(data?.sources) ? data.sources : []) {
    if (!s) continue;
    add(s.url, s.title, '', s.title);
    for (const m of Array.isArray(s.media) ? s.media : []) add(m?.url, m?.title, m?.kind, s.title);
  }
  for (const f of Array.isArray(data?.files) ? data.files : []) add(f?.url, f?.title, f?.isPdf ? 'pdf' : f?.type, f?.title);
  return out;
}
export async function readDocxExcerpt(url, { exec = run, timeoutMs = 30000 } = {}) {
  try {
    const { stdout } = await exec('python3', [path.join(ROOT, 'scripts', 'docx_text.py'), url], { cwd: ROOT, timeout: timeoutMs, maxBuffer: 2_000_000, windowsHide: true });
    const r = JSON.parse(stdout);
    return r && r.ok && r.text ? { text: String(r.text).slice(0, 600), chars: Number(r.chars) || 0 } : null;
  } catch { return null; }
}
export async function attachAttachmentsResponse(response, opts = {}) {
  try {
    if (!response || response.status >= 400 || !/json/i.test(response.headers.get('content-type') || '')) return response;
    const data = JSON.parse(await response.clone().text());
    const list = collectAttachments(data);
    if (!list.length) return response;
    const reader = opts.readDocx || readDocxExcerpt;
    await Promise.all(list.filter(a => a.kind === 'docx' && /^https:\/\/(?:[a-z0-9-]+\.)*qou\.edu\//i.test(a.url)).slice(0, 2).map(async a => {
      try { const ex = await reader(a.url); if (ex) { a.excerpt = ex.text; a.readBy = 'python-docx'; } } catch {}
    }));
    data.attachments = list;
    const headers = new Headers(response.headers); headers.delete('content-length');
    return new Response(JSON.stringify(data), { status: response.status, headers });
  } catch { return response; }
}
