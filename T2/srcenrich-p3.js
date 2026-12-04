/* enrich1: source-to-form recovery of items the parser drops: contact links (LinkedIn/GitHub), education branch, credit hours. Evidence = the imported file's own text (PDF spans / DOCX paragraphs). Only EMPTY fields are filled, or the degree gets a missing parenthetical appended; existing user text is never replaced. The original-design bases are updated with the same value so the original route sees no edit. */
(function () {
  const AR = /[\u0600-\u06FF]/;
  let doneKey = '';
  const val = id => { const e = document.getElementById(id); return e ? (e.value || '').trim() : ''; };
  const put = (id, v) => { const e = document.getElementById(id); if (!e) return false; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); ['__origPdf', '__origDocx'].forEach(k => { const S = window[k]; if (S && S.on !== undefined && S.base && typeof S.base === 'object' && Object.keys(S.base).length) { if (k === '__origDocx' && id === 'inpEduLoc') S.base['inp-edu-loc#0'] = v; else S.base[id] = v; } }); return true; };
  async function srcLines() {
    const P = window.__origPdf, D = window.__origDocx;
    if (P && P.pages && P.pages.length) return [].concat(...P.pages.map(pg => (pg.spans || []).map(s => String(s.text || '')))); 
    if (D && D.bytes && window.JSZip) { const zip = await JSZip.loadAsync(D.bytes); const f = zip.file('word/document.xml'); if (!f) return []; const x = await f.async('string'); return (x.match(/<w:p[ >][\s\S]*?<\/w:p>/g) || []).map(p => (p.match(/<w:t[^>]*>([^<]*)<\/w:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')); }
    return [];
  }
  async function run() {
    const lines = await srcLines(); if (!lines.length) return;
    const out = {};
    const allForm = [...document.querySelectorAll('input[id^=inp],textarea[id^=inp]')].map(e => e.value || '').join(' ');
    /* links on contact-like lines */
    const urlRe = /(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}\/[^\s|،,]*/gi;
    lines.forEach(l => { (l.match(urlRe) || []).forEach(u => { u = u.replace(/[.)\]]+$/, ''); if (/linkedin/i.test(u) && !val('inpLinkedin') && !out.inpLinkedin && allForm.indexOf(u) < 0) out.inpLinkedin = u; else if (/github/i.test(u) && !val('inpGithub') && !out.inpGithub && allForm.indexOf(u) < 0) out.inpGithub = u; }); });
    /* education branch: "<school> — <branch>" in the source while the school field holds only the school */
    const sch = val('inpSchool');
    if (sch && !val('inpEduLoc')) { for (const l of lines) { const i = l.indexOf(sch); if (i >= 0) { const rest = l.slice(i + sch.length).replace(/^[\s\u2014\u2013\-:،,|]+/, '').trim(); if (rest && rest.length <= 40 && /(^|\s)(فرع|branch|campus|حرم)(\s|$)/i.test(rest) && allForm.indexOf(rest) < 0 && AR.test(rest) === AR.test(sch)) { out.inpEduLoc = rest; break; } } } }
    if (sch && !val('inpEduLoc') && !out.inpEduLoc) { const ws = sch.split(/\s+/).filter(w => w.length >= 4); for (const l of lines) { if (!ws.length || !ws.every(w => l.indexOf(w) >= 0)) continue; let m = /(فرع\s+[\u0600-\u06FF]+)/.exec(l); let r = m ? m[1] : null; const m2 = /([\u0600-\u06FF]+)\s+فرع\s*[\u2014\u2013-]/.exec(l); if (m2) r = 'فرع ' + m2[1]; if (r && allForm.indexOf(r) < 0) { out.inpEduLoc = r; break; } } }
    /* credit hours "(132 ساعة معتمدة)" / "(120 credits)" present in the source degree line but in no field */
    const deg = val('inpDegree');
    for (const l of lines) { const m = /\(\s*\d{2,3}\s*(?:ساعة|ساعات|credits?|credit hours|hours)[^)]*\)/i.exec(l); if (m && allForm.indexOf(m[0]) < 0 && /بكالوريوس|ماجستير|دبلوم|bachelor|master|diploma|B\.?Sc/i.test(l)) { if (deg) out.inpDegree = deg + ' ' + m[0]; break; } }
    const ks = Object.keys(out); if (!ks.length) { window.__srcEnrich = { filled: [] }; return; }
    ks.forEach(k => put(k, out[k])); window.__srcEnrich = { filled: ks, vals: out };
  }
  setInterval(() => { try { const st = window.__jisrImpState && window.__jisrImpState(); const key = st + '|' + (window.__jisrImportStartedAt || 0); if (st === 'applied' && key !== doneKey && ((window.__origPdf && window.__origPdf.pages) || (window.__origDocx && window.__origDocx.bytes && window.JSZip))) { doneKey = key; run(); } } catch (e) { window.__srcEnrichErr = String(e); } }, 1500);
})();
