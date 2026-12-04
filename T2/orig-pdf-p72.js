/* Original-design mode for imported PDFs (staging). The uploaded PDF's own pages are kept as the page picture;
   every text line gets a clickable box. Clicking a line lets the student replace its text: that line is covered
   with the page's own background colour and the new text is written on top. Untouched lines stay exactly as in the file. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const S = { on: false, pages: null, name: '', edits: 0 };
  function bgAt(img, px, py) {
    try { const c = document.createElement('canvas'); c.width = 1; c.height = 1; const x = c.getContext('2d'); x.drawImage(img, Math.max(0, px), Math.max(0, py), 1, 1, 0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')'; } catch (e) { return '#fff'; }
  }
  function ui() {
    if ($('origPdfBar')) return;
    const pane = document.querySelector('.preview-pane') || document.body;
    const bar = document.createElement('div'); bar.id = 'origPdfBar'; bar.style.cssText = 'display:none!important;padding:8px 12px;background:#0f172a;color:#fff;font:13px Cairo,sans-serif;display:flex;gap:10px;align-items:center;flex-wrap:wrap;direction:rtl';
    bar.innerHTML = '<b>تم استيراد ملف PDF</b><button id="origPdfBtn" type="button" style="padding:6px 12px;border-radius:8px;border:0;background:#14b8a6;color:#04201d;font-weight:700;cursor:pointer">عرض بتصميم الملف الأصلي</button><span id="origPdfStatus" style="opacity:.85">انقر أي سطر لتغيير نصه. ما لا تعدّله يبقى كما في ملفك. تصدير PDF يعدّل ملفك نفسه (بقية نصه يبقى نصاً حقيقياً قابلاً للبحث)، لكنه تعديل أسطر محدود وليس إعادة بناء كاملة. تنزيل Word يبقى على القالب الأقرب.</span>';
    pane.insertBefore(bar, pane.firstChild);
    if (!document.getElementById('origPdfCss')) { const st = document.createElement('style'); st.id = 'origPdfCss'; st.textContent = '.opdf-line{outline:none!important}'; document.head.appendChild(st); }
    const host = document.createElement('div'); host.id = 'origPdfView'; host.style.cssText = 'display:none;overflow:auto;background:#d1d5db;padding:8px;text-align:center'; const paper = $('resumePaper'); paper.parentNode.insertBefore(host, paper);
    $('origPdfBtn').addEventListener('click', () => { setMode(!S.on); persistPdf(); });
    { const st = $('origPdfStatus'); if (st && innerWidth < 700) { st.title = st.textContent; st.style.cssText += ';font-size:11px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden'; } }
    { const zb = document.createElement('span'); zb.style.cssText = 'display:inline-flex;gap:4px;align-items:center'; const bs = 'padding:2px 10px;border-radius:8px;border:1px solid #64748b;background:transparent;color:#fff;cursor:pointer'; zb.innerHTML = '<button id="origPdfZoomOut" type="button" style="' + bs + '">-</button><span id="origPdfZoomLab" style="min-width:42px;text-align:center">100%</span><button id="origPdfZoomIn" type="button" style="' + bs + '">+</button>'; $('origPdfBtn').after(zb); $('origPdfZoomIn').addEventListener('click', () => zoomBy(1.25)); $('origPdfZoomOut').addEventListener('click', () => zoomBy(0.8)); try { let lw = 0; new ResizeObserver(() => { const w = host.clientWidth; if (w && Math.abs(w - lw) > 2) { lw = w; if (S.on) fitView(); } }).observe(host); } catch (e) {} }
    window.__origHistUI && window.__origHistUI(bar);
  }
  function setMode(on) {
    if (on) { try { window.__origPending && window.__origPending(false); } catch (e) {} } S.on = on; if (on) { const fb = document.getElementById('origPdfFbBar'); if (fb) fb.remove(); } const paper = $('resumePaper'); const host = $('origPdfView');
    if (paper) paper.style.display = on ? 'none' : ''; host.style.display = on ? '' : 'none';
    $('origPdfBtn').textContent = on ? 'العودة للقالب المقترح' : 'عرض بتصميم الملف الأصلي';
    const ow = $('origDocView'); if (on && ow) ow.style.display = 'none';
    { const tb = document.querySelector('.preview-topbar'); if (tb) tb.style.display = on ? 'none' : ''; }
    if (on && !host.firstChild) build(host);
    if (on) fitView();
    try { persistPdf(); } catch (e) {}
  }
  // fit the page(s) to the visible width (phones, narrow panes) with +/- zoom; only the view is scaled, the document is untouched
  S.zoom = S.zoom || 0;
  function fitView() {
    const host = $('origPdfView'); if (!host || !S.on) return; const pgs = Array.from(host.querySelectorAll('.opdf-page')); if (!pgs.length) return;
    pgs.forEach(p => { p.style.zoom = ''; });
    const pw = Math.max(...pgs.map(p => p.offsetWidth)); const avail = Math.max(120, host.clientWidth - 16);
    const fit = Math.min(1, avail / (pw + 4)); S.fitZ = fit; const z = S.zoom || fit;
    pgs.forEach(p => { p.style.zoom = String(z); });
    host.style.overflowX = z > fit + 0.01 ? 'auto' : 'hidden';
    const lab = $('origPdfZoomLab'); if (lab) lab.textContent = Math.round(z * 100) + '%';
  }
  function zoomBy(f) { const cur = S.zoom || S.fitZ || 1; S.zoom = Math.max(S.fitZ || 0.3, Math.min(2, cur * f)); if (Math.abs(S.zoom - (S.fitZ || 1)) < 0.02) S.zoom = 0; fitView(); }
  window.addEventListener('resize', () => { if (S.on) fitView(); });
  const SC = 1.25;
  function build(host) {
    S.pages.forEach((p, pi) => {
      const pg = document.createElement('div'); pg.className = 'opdf-page'; pg.dataset.w = p.w; pg.dataset.h = p.h;
      pg.style.cssText = 'position:relative;margin:0 auto 12px;background:#fff;box-shadow:0 1px 6px #0004;width:' + p.w * SC + 'px;height:' + p.h * SC + 'px;overflow:hidden';
      const img = new Image(); img.src = 'data:image/png;base64,' + p.png; img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; img.className = 'opdf-bg'; pg.appendChild(img);
      p.spans.forEach(s => {
        const [x0, y0, x1, y1] = s.bbox; const d = document.createElement('div'); d.className = 'opdf-line'; d.dataset.orig = s.text; d.dataset.meta = JSON.stringify({ page: pi, bbox: s.bbox, size: s.size, rtl: s.rtl, color: s.color });
        d.style.cssText = 'position:absolute;left:' + x0 * SC + 'px;top:' + y0 * SC + 'px;width:' + (x1 - x0) * SC + 'px;height:' + (y1 - y0) * SC + 'px;cursor:default;pointer-events:none;outline:1px dashed transparent;box-sizing:border-box;overflow:hidden;white-space:nowrap;line-height:' + (y1 - y0) * SC + 'px;font-size:' + s.size * SC + 'px;color:transparent;font-family:Cairo,Arial,sans-serif;direction:' + (s.rtl ? 'rtl' : 'ltr') + ';text-align:' + (s.rtl ? 'right' : 'left');
        
        d.addEventListener('mouseenter', () => { if (!d.dataset.edited) d.style.outlineColor = '#14b8a6'; });
        d.addEventListener('mouseleave', () => { d.style.outlineColor = 'transparent'; });
        
        d.addEventListener('input', () => { d.dataset.edited = '1'; d.dataset.manual = '1'; d.dataset.byField = ''; S.edits = host.querySelectorAll('[data-edited]').length; $('origPdfStatus').textContent = 'أسطر معدّلة: ' + S.edits + '. ما لم تعدّله يبقى كما في ملفك.'; });
        pg.appendChild(d);
      });
      host.appendChild(pg);
    });
  }
  function start(d, s, img) {
    if (d.dataset.armed) return; d.dataset.armed = '1';
    const draw = () => {
      const [x0, y0] = s.bbox; const px = Math.round((x0 - 2) * 2), py = Math.round(((s.bbox[1] + s.bbox[3]) / 2) * 2);
      d.style.background = bgAt(img, px, py); d.style.color = s.color; d.style.overflow = 'visible'; d.style.outline = '1px solid #14b8a6';
      d.setAttribute('contenteditable', 'plaintext-only'); if (!d.dataset.edited) d.textContent = s.text; d.focus();   // a rebuilt page arms before its image loads: never overwrite an edit restored in the meantime
    };
    img.complete ? draw() : img.addEventListener('load', draw);
  }

  // ---- right-side form fields drive the PDF's own lines (edit only; adding or deleting entries is not supported for PDF originals)
  const FIELDS = ['inpName','inpTitle','inpEmail','inpPhone','inpCity','inpLinkedin','inpGithub','inpSummary','inpSchool','inpDegree','inpMajor','inpEduYear','inpGpa','inpTechSkills','inpTools','inpSoftSkills','inpLanguages','inpAchievements','inpCourses'];
  const LISTS = ['inpTechSkills','inpTools','inpSoftSkills','inpLanguages','inpAchievements'];
  const REP = ['inp-exp-company','inp-exp-role','inp-exp-city','inp-exp-date','inp-exp-details','inp-proj-name','inp-proj-role','inp-proj-tech','inp-proj-details','inp-cert-name','inp-cert-issuer','inp-cert-year'];
  const splitList = v => (v || '').split(/\s{2,}|\n|•|،|,/).map(x => x.trim()).filter(Boolean);
  const splitLines = v => (v || '').split(/\n/).map(x => x.replace(/^[\s•\-*]+/, '').trim()).filter(Boolean);
  function fieldValues() {
    const o = {};
    FIELDS.forEach(i => { const e = $(i); if (!e) return; const v = (e.value || '').replace(/\u2063/g, '').trim(); if (LISTS.includes(i)) {
      /* pdf49: a source list that is ONE ';'-separated sentence (one base item, wrapped over lines) is edited as one unit in the source's own separator; an unchanged field keeps the exact source text */
      const b0 = S.base && S.base[i + '~0']; if (b0 && !S.base[i + '~1'] && b0.indexOf(';') >= 0 && v) { const items = v.split(/\s*[;,\n\u2022\u060c]\s*/).map(x => x.trim()).filter(Boolean); o[i + '~0'] = sk(v) === sk(b0) ? b0 : items.join('; '); return; }
      splitList(v).forEach((x, j) => { o[i + '~' + j] = x; }); } else o[i] = v; });
    REP.forEach(c => document.querySelectorAll('.' + c).forEach((e, i) => { const v = (e.value || '').trim(); if (/details$/.test(c)) splitLines(v).forEach((x, j) => { o[c + '#' + i + '~' + j] = x; }); else o[c + '#' + i] = v; }));
    /* pdf69: further degrees and each degree's location are tracked like the first degree (old value located in its source line, else reported as not placed) */
    { const l0 = $('inpEduLoc'); if (l0) o['inp-edu-loc#0'] = (l0.value || '').replace(/\u2063/g, '').trim();
      document.querySelectorAll('#eduRepeater .repeater-edu-item').forEach((it, i) => { ['school', 'degree', 'major', 'year', 'gpa', 'loc'].forEach(c => { const e = it.querySelector('.inp-edu-' + c); if (e) o['inp-edu-' + c + '#' + (i + 1)] = (e.value || '').trim(); }); });
      o.__edv = '1'; }
    return o;
  }
  const norm = t => (t || '').replace(/[●○◦•\u2022]+/g, '').replace(/^[\s\-*]+/, '').replace(/\s+/g, ' ').trim();
  const snapAll = () => { const o = {}; document.querySelectorAll('input[id^=inp],textarea[id^=inp]').forEach(e => { if (e.type !== 'file' && e.type !== 'checkbox' && e.type !== 'hidden' && e.type !== 'radio') o[e.id] = (e.value || '').replace(/\u2063/g, '').trim(); }); return o; };
  const sk = t => (t || '').normalize('NFKC').replace(/[\u064B-\u0652\u0640\u200c-\u200f\u202a-\u202e]/g, '').replace(/[\s\u00a0]+/g, '').replace(/[●○◦•\u2022]+/g, '').replace(/^[-*]+/, '').toLowerCase();
  function findRange(text, key) { // key = sk()'d; map back onto the raw text
    if (!key) return null; const idx = []; let st = ''; const raw = text || '';
    for (let i = 0; i < raw.length; i++) { const c = sk('x' + raw[i]).slice(1); if (c) { for (let j = 0; j < c.length; j++) { st += c[j]; idx.push(i); } } }
    let p = st.indexOf(key);
    if (p < 0) return null; return [idx[p], idx[p + key.length - 1] + 1];
  }
  S.base = null; S.bound = []; S.unbound = [];
  // dates the importer missed are recovered server-side from the entry's own header line
  // (by:'detected'): adopt them into the still-empty date field so the field binds to that
  // exact span; a later edit replaces only the date, never the role/company around it.
  function adoptDetected() {
    Object.keys(S.prov || {}).forEach(k => {
      const pv = S.prov[k]; if (!pv || pv.by !== 'detected' || !pv.value) return;
      const m = k.match(/^(inp-[a-z-]+)#(\d+)$/); if (!m) return;
      const e = document.querySelectorAll('.' + m[1])[+m[2]];
      if (e && !(e.value || '').trim()) { e.value = pv.value; e.dispatchEvent(new Event('input', { bubbles: true })); }
    });
  }
  function lineAt(pg, idx) { const pgs = document.querySelectorAll('#origPdfView .opdf-page'); const P = pgs[pg]; if (!P) return null; return P.querySelectorAll('.opdf-line')[idx] || null; }
  function lineEls() { return Array.from(document.querySelectorAll('#origPdfView .opdf-line')); }
  let pvT = null, pvKey = '', pvInfo = null;
  function renderPv(ex, pg0, info) {
    pg0.querySelectorAll('.opdf-inplace').forEach(e => e.remove());
    const sc = (pg0.offsetWidth || 600) / (info.pageW || 612);
    (info.inplaceRects || []).forEach(q => { const d = document.createElement('div'); d.className = 'opdf-inplace'; d.textContent = q.text; d.title = S.extra && S.extra.rtl ? 'مضاف في مكانه' : 'Added in place'; d.style.cssText = 'position:absolute;pointer-events:none;white-space:nowrap;line-height:1;font-family:Montserrat,Lato,"Open Sans",Arial,sans-serif;left:' + (q.x * sc) + 'px;top:' + (q.y * sc) + 'px;font-size:' + (q.size * sc) + 'px;color:' + q.color; if (getComputedStyle(pg0).position === 'static') pg0.style.position = 'relative'; pg0.appendChild(d); });
    (info.insertedBlocks || []).forEach(q => { if (!q.png) return; const d = document.createElement('img'); d.className = 'opdf-inplace'; d.src = 'data:image/png;base64,' + q.png; d.style.cssText = 'position:absolute;pointer-events:none;left:' + (q.x * sc) + 'px;top:' + (q.y * sc) + 'px;width:' + (q.w * sc) + 'px;height:' + (q.h * sc) + 'px;background:#fff'; if (getComputedStyle(pg0).position === 'static') pg0.style.position = 'relative'; pg0.appendChild(d); });
    if (!(info.previews || []).length) { ex.style.display = 'none'; } else { ex.style.display = 'block'; }
    if ((info.previews || []).length) { ex.innerHTML = ''; ex.style.padding = '0'; ex.style.background = 'transparent'; ex.style.minHeight = '0'; ex.style.boxShadow = 'none'; info.previews.forEach(b => { const im = document.createElement('img'); im.src = 'data:image/png;base64,' + b; im.style.cssText = 'display:block;width:' + (pg0.offsetWidth || 600) + 'px;margin:0 auto 12px;box-shadow:0 1px 6px #0004;background:#fff'; ex.appendChild(im); }); }
  }
  function previewExtra(ex, pg0) { /* pdf44: the continuation page and in-place additions come from the same server routine that builds the export, so the preview is what prints */
    const key = JSON.stringify([S.extra && S.extra.sections, S.extra && S.extra.rtl, S.listExtend]); if (!S.b64) return;
    if (key === pvKey && pvInfo) { renderPv(ex, pg0, pvInfo); return; }
    clearTimeout(pvT);
    pvT = setTimeout(async () => { try {
      const r = await fetch('/api/cv/pdf-append', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fileData: S.b64, sections: S.extra.sections, rtl: S.extra.rtl, photo: '', listExtend: S.listExtend || [] }) });
      const j = await r.json(); if (!j.success || !j.info) return; pvKey = key; pvInfo = j.info;
      const ex2 = document.getElementById('opdfExtra'), pg2 = document.querySelector('#origPdfView .opdf-page'); if (ex2 && pg2) renderPv(ex2, pg2, j.info);
    } catch (e) {} }, 400);
  }
  function applyFields() {
    if (!S.on || !S.base) return;
    const cur = fieldValues(); const els = lineEls(); const used = new Set(); const seen = {}; const bound = [], unbound = []; if (!('__edv' in S.base)) Object.keys(cur).forEach(k => { if (k === '__edv' || /^inp-edu-/.test(k)) delete cur[k]; });
    const target = new Map(); // element -> new text
    /* pdf71: further degrees are bound by position. Fewer cards than the source has = an imported degree was deleted; the source keeps it, so this is reported as not placed (its lines are NOT blanked, nothing shifts onto another degree) */
    let eduSkip = false; { const bi = new Set(); Object.keys(S.base).forEach(k => { const m = /^inp-edu-[a-z]+#(\d+)$/.exec(k); if (m && +m[1] >= 1 && S.base[k] && !(S.cloned && S.cloned['inp-edu-' + m[1]])) bi.add(+m[1]); }); const nB = bi.size ? Math.max(...bi) : 0; const nC = document.querySelectorAll('#eduRepeater .repeater-edu-item').length;
      if (nC < nB) { eduSkip = true; unbound.push('inp-edu-school(عدد الدرجات تغيّر: ' + (nB + 1) + ' إلى ' + (nC + 1) + ')'); } }
    Object.keys(S.base).forEach(k => {
      if (eduSkip && /^inp-edu-[a-z]+#[1-9]/.test(k)) return;
      const oldV = S.base[k]; if (!oldV) return; const occ = (seen[oldV] = (seen[oldV] || 0)); seen[oldV]++;
      const newV = cur[k] === undefined ? '' : cur[k]; if (oldV === newV) return;
      const pv = S.prov && S.prov[k];
      if (pv && pv.edu && pv.more && pv.value === oldV) { /* pdf72: a wrapped degree value of a copied card: the new text is split over the same number of lines, or nothing is placed */
        const ids = [pv.idx].concat(pv.more); const ds = ids.map(ix => lineAt(pv.page, ix)); const txt = [pv.lineText].concat(pv.moreText || []);
        if (ds.some((d, q) => !d || d.dataset.orig !== txt[q])) { unbound.push(k + '[source line changed]'); return; }
        const cap = Math.max(...txt.map(t => t.length)) + 2; let parts = [];
        if (newV === '') parts = ids.map(() => ''); else { const words = newV.split(/\s+/); let curL = ''; words.forEach(wd => { if ((curL + ' ' + wd).trim().length <= cap) curL = (curL + ' ' + wd).trim(); else { parts.push(curL); curL = wd; } }); parts.push(curL); }
        if (parts.length > ids.length || parts.some(x => x.length > cap + 6)) { unbound.push(k + '[wraps beyond the source lines]'); return; }
        while (parts.length < ids.length) parts.push('');
        ds.forEach((d, q) => target.set(d, parts[q])); bound.push(k); return;
      }
      if (pv && pv.value === oldV && !pv.more) { // source line recorded by the importer for this exact field value
        const d = lineAt(pv.page, pv.idx);
        if (!d || d.dataset.orig !== pv.lineText) { unbound.push(k + '[source line changed]'); return; }
        const cur0 = target.has(d) ? target.get(d) : d.dataset.orig;
        if (pv.whole) { const pre = (cur0.match(/^[\s\u2022\u25cf\u25cb\u25e6\u25aa*-]+/) || [''])[0]; target.set(d, newV === '' ? '' : pre + newV); bound.push(k); return; }
        const m = findRange(cur0, sk(pv.lineValue || oldV)); if (!m) { unbound.push(k + '[value not found in its source line]'); return; }   // lineValue: raw span bytes when the field shows a reordered (chronological) value
        if (newV === '') { const b = cur0.slice(0, m[0]).replace(/[\s,;|\/\u2013-]+$/, ''), a = cur0.slice(m[1]).replace(/^[\s,;|\/\u2013-]+/, ''); const sep = b && a ? cur0.slice(b.length, m[0]) || ' ' : ''; target.set(d, b + sep + a); }
        else target.set(d, cur0.slice(0, m[0]) + newV + cur0.slice(m[1]));
        bound.push(k); return;
      }
      const olds = oldV.split(/\s*\|\s*/).filter(Boolean), news = newV.split(/\s*\|\s*/);
      const pieces = olds.length > 1 ? (news.length === olds.length || (newV === '' ) ? olds.map((p, i) => [p, newV === '' ? '' : news[i]]) : null) : [[oldV, newV]];
      if (!pieces) { unbound.push(k); return; }
      let ok = true, failP = '';
      for (const [po, pn] of pieces) {
        if (po === pn) continue;
        const key = sk(po); let n = 0, hit = null, rng = null; const occP = (seen['p:' + po] = (seen['p:' + po] || 0)); seen['p:' + po]++;
        const cand = [];
        for (const d of els) { const cur0 = target.has(d) ? target.get(d) : d.dataset.orig; const m = findRange(cur0, key); if (m) cand.push([d, cur0, m]); }
        const exact = cand.filter(c => sk(c[1]) === key);
        let pool = exact.length ? exact : cand;
        /* flow264: only when nothing matched exactly, retry once without trailing sentence punctuation the importer added; bind only if exactly one line holds it */
        if (!pool.length && /[.\u06d4\u3002!]+$/.test(po)) { const key2 = sk(po.replace(/[\s.\u06d4\u3002!]+$/, '')); if (key2.length >= 12) { const c2 = []; for (const d of els) { const cur0 = target.has(d) ? target.get(d) : d.dataset.orig; const m = findRange(cur0, key2); if (m) c2.push([d, cur0, m]); } if (c2.length === 1) pool = c2; } }
        const sameBase = Object.keys(S.base).filter(kk => sk(S.base[kk]) === key).length || 1;
        /* pdf51: the same text on several lines (two education entries with the same school). The studio form holds one education block, so pick the occurrence whose neighbouring lines (within 5, same page) hold the form's OTHER education values (degree, years); bind only if exactly one occurrence scores highest, else fail closed */
        /* pdf69: an education value that occurs on several lines (same school on two degrees): the line is the one next to THIS degree's other values (its own degree, major, year), never the first or the n-th by form order; no unique winner = not placed */
        { const mE = /^inp-edu-(school|degree|major|year|gpa|loc)#(\d+)$/.exec(k); const PR = { inpSchool: 'school', inpDegree: 'degree', inpMajor: 'major', inpEduYear: 'year', inpGpa: 'gpa' };
          const fld = mE ? mE[1] : PR[k]; const idx = mE ? +mE[2] : (PR[k] ? 0 : -1);
          if (fld && idx >= 0 && pool.length > 1) {
            const val = f => { const kk = idx === 0 ? ({ school: 'inpSchool', degree: 'inpDegree', major: 'inpMajor', year: 'inpEduYear', gpa: 'inpGpa', loc: 'inp-edu-loc#0' })[f] : 'inp-edu-' + f + '#' + idx; return sk((S.base[kk] || '')); };
            const anc = ['school', 'degree', 'major', 'year'].filter(f => f !== fld).map(val).filter(x => x.length >= 4 && x !== key);
            const sc = pool.map(c => { const i = els.indexOf(c[0]); const pgI = c[0].closest('.opdf-page'); let t = ''; for (let j = Math.max(0, i - 5); j <= Math.min(els.length - 1, i + 5); j++) if (els[j].closest('.opdf-page') === pgI && j !== i) t += ' ' + sk(els[j].dataset.orig || ''); return anc.filter(x => t.includes(x)).length; });
            const mx = sc.length ? Math.max(...sc) : 0;
            if (mx > 0 && sc.filter(x => x === mx).length === 1) pool = [pool[sc.indexOf(mx)]];
            else if (mE) { ok = false; failP = po + ' (ambiguous degree line: ' + pool.length + ' lines)'; break; }
          } }
        if (pool.length > sameBase && /^(inp(School|Degree|EduYear|City|Major|Gpa)|inp-exp-(company|city|date|role)#\d+)$/.test(k)) {
          const mExp = /^inp-exp-(company|city|date|role)#(\d+)$/.exec(k); /* pdf60: an experience field that repeats elsewhere (same company/city on several entries, or the header city): pick the occurrence next to the SAME entry's other values; bind only if exactly one wins */
          const anc = (mExp ? ['company', 'city', 'date', 'role'].filter(f => f !== mExp[1]).map(f => 'inp-exp-' + f + '#' + mExp[2]).map(x => sk(S.base[x] || '')).filter(x => x.length >= 4 && x !== key) : (k === 'inpCity' ? ['inpEmail', 'inpPhone', 'inpLinkedin'] : ['inpSchool', 'inpDegree', 'inpEduYear']).filter(x => x !== k).map(x => sk(S.base[x] || '')).filter(x => x.length >= 4));
          if (anc.length) { const sc = pool.map(c => { const i = els.indexOf(c[0]); const pgI = c[0].closest('.opdf-page'); let t = ''; for (let j = Math.max(0, i - 5); j <= Math.min(els.length - 1, i + 5); j++) if (els[j].closest('.opdf-page') === pgI && j !== i) t += ' ' + sk(els[j].dataset.orig || ''); return anc.filter(x => t.includes(x)).length; }); const mx = Math.max(...sc); if (mx > 0 && sc.filter(x => x === mx).length === 1) pool = [pool[sc.indexOf(mx)]]; }
        }
        if (pool.length > sameBase) { ok = false; failP = po + ' (ambiguous: ' + pool.length + ' lines)'; break; }
        if (!pool.length && key.length >= 12) { /* pdf48: the value wraps over several consecutive source lines of one page (e.g. a skills sentence): bind the whole run; the new text is re-wrapped over the same lines by their own character widths, extra lines are emptied, nothing goes to a detached dump */
          let run = null;
          for (let i0 = 0; i0 < els.length && !run; i0++) {
            const pgI = els[i0].closest('.opdf-page'); let acc = '', rr = [];
            for (let j0 = i0; j0 < els.length && els[j0].closest('.opdf-page') === pgI; j0++) { const t0 = target.has(els[j0]) ? target.get(els[j0]) : els[j0].dataset.orig; rr.push([els[j0], t0]); acc += sk(t0); if (acc === key) { if (rr.length > 1) run = rr.slice(); break; } if (!key.startsWith(acc)) break; }
          }
          if (run) {
            const ws = []; String(pn).split(/\s+/).filter(Boolean).forEach(w => { const parts = w.match(/[^-]+-+|[^-]+|-+/g) || [w]; parts.forEach((pt, k) => ws.push([pt, k > 0])); }); const lines = run.map(() => ''); let li = 0; /* pdf50: a hyphenated word may break after its hyphen (the source wrapped 'Wisconsin-' / 'Madison' the same way); the pieces are glued back without a space */
            ws.forEach(([w, glue]) => { const cap = run[Math.min(li, run.length - 1)][1].length; const cand = lines[li] ? lines[li] + (glue ? '' : ' ') + w : w; if (lines[li] && cand.length > cap && li < run.length - 1) { li++; lines[li] = w; } else lines[li] = cand; });
            run.forEach(([d0, t0], i) => { const pre = (t0.match(/^[\s\u2022\u25cf\u25cb\u25e6\u25aa*-]+/) || [''])[0]; target.set(d0, lines[i] ? (i === 0 ? pre : '') + lines[i] : ''); });
            continue;
          }
        }
        if (!pool.length && key.length >= 8) { /* pdf56: the value starts at the TAIL of one source line and continues over the next line(s) (e.g. 'A | B | C' wrapped, or a summary that starts mid-line). Bind only when exactly one such run exists; the new text is re-wrapped over the same segments by their raw lengths; fail closed otherwise */
          const runs = [];
          const tailStart = (t, L) => { let cnt = 0; for (let i = t.length - 1; i >= 0; i--) { cnt += sk('x' + t[i]).slice(1).length; if (cnt === L) return i; if (cnt > L) return -1; } return -1; };
          for (let i0 = 0; i0 < els.length; i0++) {
            const d0 = els[i0]; const pgI = d0.closest('.opdf-page'); const t0 = target.has(d0) ? target.get(d0) : d0.dataset.orig; const s0 = sk(t0); if (!s0) continue;
            let L0 = 0; for (let L = Math.min(key.length - 1, s0.length); L >= 3; L--) { if (s0.endsWith(key.slice(0, L))) { L0 = L; break; } }
            if (!L0) continue; const st0 = tailStart(t0, L0); if (st0 < 0) continue;
            const segs = [[d0, t0, st0, t0.length]]; let rem = key.slice(L0), j = i0 + 1;
            while (rem && j < els.length && els[j].closest('.opdf-page') === pgI) { const t = target.has(els[j]) ? target.get(els[j]) : els[j].dataset.orig; const sx = sk(t); if (!sx) break;
              if (rem.startsWith(sx)) { segs.push([els[j], t, 0, t.length]); rem = rem.slice(sx.length); } else if (sx.startsWith(rem)) { const m = findRange(t, rem); if (!m || m[0] > 1) break; segs.push([els[j], t, m[0], m[1]]); rem = ''; } else break; j++; }
            if (!rem && segs.length >= 2) runs.push(segs);
          }
          if (runs.length === 1) {
            const segs = runs[0]; const caps = segs.map(g => g[3] - g[2]); const lines = segs.map(() => ''); let li = 0;
            String(pn).split(/\s+/).filter(Boolean).forEach(w => { const cand = lines[li] ? lines[li] + ' ' + w : w; if (lines[li] && cand.length > caps[li] && li < segs.length - 1) { li++; lines[li] = w; } else lines[li] = cand; });
            segs.forEach(([d0, t0, st, en], i) => target.set(d0, t0.slice(0, st) + lines[i] + t0.slice(en)));
            continue;
          }
        }
        const pick = pool[Math.min(occP, pool.length - 1)];
        if (!pick) { ok = false; failP = po; break; }
        const [d, cur0, m] = pick; target.set(d, cur0.slice(0, m[0]) + pn + cur0.slice(m[1]));
      }
      if (!ok) { unbound.push(k + '[' + failP.slice(0, 24) + ']'); return; }
      bound.push(k);
    });
    const NEWMETA = ['inp-exp-city', 'inp-exp-date', 'inp-proj-role', 'inp-proj-tech', 'inp-cert-issuer', 'inp-cert-year'];
    Object.keys(cur).filter(k => cur[k] && !S.base[k]).forEach(k => {
      // a short meta field the source card left empty has no line of its own in the clone;
      // for a card the user added here, append it to the card's own header line instead of blocking the export
      const m = k.match(/^(inp-(?:exp|proj|cert)-[a-z]+)#(\d+)$/);
      const g = m && Object.values(GROUPS).find(g => m[1].startsWith(g.pre));
      if (g && NEWMETA.includes(m[1]) && S.cloned && S.cloned[g.pre + m[2]]) {
        const apv = S.prov && S.prov[g.anchor + '#' + m[2]];
        const d = apv && lineAt(apv.page, apv.idx);
        if (d) { const cur0 = target.has(d) ? target.get(d) : d.dataset.orig; target.set(d, cur0.replace(/[\s|،,;]+$/, '') + ' | ' + cur[k]); bound.push(k); return; }
      }
      unbound.push(k + '(لا مكان له في الملف الأصلي)');
    });
    ['inp-exp-company', 'inp-proj-name', 'inp-cert-name'].forEach(h => { const nb = Object.keys(S.base).filter(k => k.startsWith(h + '#') && !k.includes('~')).length; const nc = document.querySelectorAll('.' + h).length; if (nb !== nc) unbound.push(h + '(عدد العناصر تغيّر: ' + nb + ' إلى ' + nc + ')'); });
    els.forEach(d => {
      if (d.dataset.byField === '1' && !target.has(d)) { d.textContent = d.dataset.orig; d.dataset.byField = ''; d.dataset.edited = d.dataset.manual ? '1' : ''; if (!d.dataset.edited) delete d.dataset.edited; }
    });
    target.forEach((txt, d) => {
      const meta = JSON.parse(d.dataset.meta); const pg = d.closest('.opdf-page'); const img = pg && pg.querySelector('.opdf-bg');
      if (!d.dataset.armed && img) { start(d, { bbox: meta.bbox, color: meta.color, text: d.dataset.orig }, img); d.blur(); }
      d.textContent = txt; d.dataset.edited = '1'; d.dataset.byField = '1';
    });
    target.forEach((txt, d) => { if (txt === '' ) { const m = JSON.parse(d.dataset.meta); const idx = els.filter(x => x.closest('.opdf-page') === d.closest('.opdf-page')).indexOf(d); const b = bulletFor(m.page, spanOf(m.page, idx)); if (b >= 0) { const bd = lineAt(m.page, b); if (bd) { if (!bd.dataset.armed) { const img = bd.closest('.opdf-page').querySelector('.opdf-bg'); const bm = JSON.parse(bd.dataset.meta); start(bd, { bbox: bm.bbox, color: bm.color, text: bd.dataset.orig }, img); bd.blur(); } bd.textContent = ''; bd.dataset.edited = '1'; bd.dataset.byField = '1'; } } } });
    // fields/cards the source PDF has no place for: they are written as real text on an added continuation page at export
    S.extra = null; { const AR = /[\u0600-\u06FF]/.test((cur.inpName || '') + (cur.inpTitle || '') + (cur.inpSummary || '') + (S.base.inpSummary || '')); const T = (e, ar) => AR ? ar : e; const sep = AR ? '، ' : ', ';
      const has = f => Object.keys(S.base).some(k => (k === f || k.startsWith(f + '~')) && S.base[k]);
      const lst = f => Object.keys(cur).filter(k => k.startsWith(f + '~')).sort((x, y) => +x.split('~')[1] - +y.split('~')[1]).map(k => cur[k]).filter(Boolean);
      const secs = []; const done = new Set();
      if (cur.inpSummary && !has('inpSummary')) { secs.push({ title: T('Summary', 'الملخص'), lines: [cur.inpSummary] }); done.add('inpSummary'); }
      if (!['inpSchool', 'inpDegree', 'inpMajor', 'inpEduYear', 'inpGpa'].some(has)) { const l = []; const deg = [cur.inpDegree, cur.inpMajor].filter(Boolean).join(AR ? ' - ' : ' in '); const t = [deg, cur.inpSchool].filter(Boolean).join(' - ') + (cur.inpEduYear ? ' (' + cur.inpEduYear + ')' : ''); if (t.trim()) l.push(t); if (cur.inpGpa) l.push(T('GPA: ', 'المعدل: ') + cur.inpGpa); if (l.length) { secs.push({ title: T('Education', 'التعليم'), lines: l }); ['inpSchool', 'inpDegree', 'inpMajor', 'inpEduYear', 'inpGpa'].forEach(f => done.add(f)); } }
      const sk = []; [['inpTechSkills', T('Technical: ', 'المهارات التقنية: ')], ['inpTools', T('Tools: ', 'الأدوات: ')], ['inpSoftSkills', T('Soft skills: ', 'المهارات الشخصية: ')], ['inpLanguages', T('Languages: ', 'اللغات: ')]].forEach(([f, lab]) => { if (!has(f) && lst(f).length) { sk.push(lab + lst(f).join(sep)); done.add(f); } else if (has(f)) { const ex = Object.keys(cur).filter(k => k.startsWith(f + '~') && cur[k] && !S.base[k]).sort((x, y) => +x.split('~')[1] - +y.split('~')[1]).map(k => cur[k]); if (ex.length) { sk.push(lab + ex.join(sep)); done.add(f); } } });  /* pdf46: items added to a list the source already has are written on the continuation page instead of being dropped */
      if (sk.length) { const lx = []; [['inpTechSkills'], ['inpTools'], ['inpSoftSkills']].forEach(([f]) => { if (has(f)) Object.keys(cur).filter(k => k.startsWith(f + '~') && cur[k] && !S.base[k]).sort((x, y) => +x.split('~')[1] - +y.split('~')[1]).forEach(k => lx.push(cur[k])); }); S.listExtend = lx.length ? [{ section: 'skills', items: lx }] : []; secs.push({ title: T('Skills', 'المهارات'), lines: sk, listfallback: lx.length ? 'skills' : undefined }); } else S.listExtend = [];
      if (!has('inpAchievements') && lst('inpAchievements').length) { secs.push({ title: T('Achievements', 'الإنجازات'), lines: lst('inpAchievements') }); done.add('inpAchievements'); }
      const links = []; if (cur.inpLinkedin && !S.base.inpLinkedin) { links.push(cur.inpLinkedin); done.add('inpLinkedin'); } if (cur.inpGithub && !S.base.inpGithub) { links.push(cur.inpGithub); done.add('inpGithub'); }
      if (links.length) secs.push({ title: T('Links', 'الروابط'), lines: links });
      const doneGroups = new Set();
      [['inp-exp-company', T('Work Experience', 'الخبرة العملية')], ['inp-proj-name', T('Projects', 'المشاريع')], ['inp-cert-name', T('Certifications', 'الشهادات')]].forEach(([h, title]) => {
        if (Object.keys(S.base).some(k => k.startsWith(h + '#'))) return; const nc = document.querySelectorAll('.' + h).length; if (!nc) return;
        const g = i => f => (cur[f + '#' + i] || '').trim(); const l = [];
        for (let i = 0; i < nc; i++) { const v = g(i); const det = Object.keys(cur).filter(k => /details#/.test(k) && k.startsWith(h.replace(/company$|name$/, 'details') + '#' + i + '~')).sort((x, y) => +x.split('~')[1] - +y.split('~')[1]).map(k => cur[k]).filter(Boolean);
          if (h === 'inp-exp-company') { const t = [[v('inp-exp-role'), v('inp-exp-company')].filter(Boolean).join(' - '), v('inp-exp-city'), v('inp-exp-date')].filter(Boolean).join('  '); if (t) l.push(t); }
          else if (h === 'inp-proj-name') { const t = [v('inp-proj-name'), v('inp-proj-role')].filter(Boolean).join(' - '); if (t) l.push(t); if (v('inp-proj-tech')) l.push(T('Technologies: ', 'التقنيات: ') + v('inp-proj-tech')); }
          else { const t = [v('inp-cert-name'), v('inp-cert-issuer')].filter(Boolean).join(' - ') + (v('inp-cert-year') ? ' (' + v('inp-cert-year') + ')' : ''); if (t.trim()) l.push(t); }
          det.forEach(d => l.push('\u2022 ' + d)); }
        doneGroups.add(h); if (l.length) secs.push({ title, lines: l });
      });
      if (secs.length || S.photoFile) S.extra = { sections: secs, rtl: AR };
      const keyOf = u => String(u).replace(/[\[(].*$/, '').replace(/[~#].*$/, '');
      for (let q = unbound.length - 1; q >= 0; q--) { const u = String(unbound[q]); const kk = u.replace(/[\[(].*$/, ''); const base = kk.split('~')[0]; const hg = Object.keys({ 'inp-exp-company': 1, 'inp-proj-name': 1, 'inp-cert-name': 1 }).find(h => kk.startsWith(h.replace(/company$|name$/, '')) ); if (done.has(base) || (hg && doneGroups.has(hg))) unbound.splice(q, 1); }
    }
    { const host = $('origPdfView'); let ex = $('opdfExtra'); const pgs = host ? host.querySelectorAll('.opdf-page') : [];
      if (host && pgs.length && S.extra && (S.extra.sections.length || S.photoFile)) {
        if (!ex) { ex = document.createElement('div'); ex.id = 'opdfExtra'; ex.className = 'opdf-extra'; host.appendChild(ex); }
        const w = pgs[0].offsetWidth || 600, h = pgs[0].offsetHeight || 800; ex.style.cssText = 'position:relative;margin:0 auto 12px;background:#fff;box-shadow:0 1px 6px #0004;box-sizing:border-box;padding:40px;text-align:' + (S.extra.rtl ? 'right' : 'left') + ';width:' + w + 'px;min-height:' + h + 'px;direction:' + (S.extra.rtl ? 'rtl' : 'ltr') + ';color:#222;font:14px/1.5 Cairo,sans-serif;zoom:' + (pgs[0].style.zoom || '1');
        ex.innerHTML = '<div style="font-size:11px;color:#64748b;margin-bottom:8px">' + (S.extra.rtl ? 'صفحة إضافية تُضاف عند التصدير (الأقسام التي لا مكان لها في ملفك الأصلي)' : 'Added page: sections your original file has no place for') + '</div>';
        if (S.photoFile) { const im = document.createElement('img'); im.src = URL.createObjectURL(S.photoFile); im.style.cssText = 'width:72px;height:92px;object-fit:cover;display:block;margin-bottom:8px'; ex.appendChild(im); }
        previewExtra(ex, pgs[0]);
        S.extra.sections.forEach(sc => { const hh = document.createElement('div'); hh.textContent = sc.title; hh.style.cssText = 'font-weight:700;border-bottom:1px solid #94a3b8;margin:12px 0 4px;color:#334155'; ex.appendChild(hh); sc.lines.forEach(l => { const d = document.createElement('div'); d.textContent = l; ex.appendChild(d); }); });
      } else if (ex) ex.remove(); }
    S.bound = bound; S.unbound = unbound; S.edits = els.filter(d => d.dataset.edited).length;
const UB_LABELS={'inp-edu-school':'التعليم: الجامعة (درجة إضافية)','inp-edu-degree':'التعليم: الدرجة (درجة إضافية)','inp-edu-major':'التعليم: التخصص (درجة إضافية)','inp-edu-year':'التعليم: السنة (درجة إضافية)','inp-edu-gpa':'التعليم: المعدل (درجة إضافية)','inp-edu-loc':'التعليم: مكان الجامعة',inpName:'الاسم',inpTitle:'المسمى المهني',inpEmail:'البريد',inpPhone:'الهاتف',inpCity:'المدينة',inpLinkedin:'LinkedIn',inpGithub:'GitHub',inpSummary:'الملخص',inpSchool:'الجامعة',inpTechSkills:'المهارات التقنية',inpSoftSkills:'المهارات الشخصية',inpTools:'الأدوات',inpLanguages:'اللغات','inp-exp-company':'الخبرة: الشركة','inp-exp-role':'الخبرة: المسمى','inp-exp-date':'الخبرة: التاريخ','inp-exp-city':'الخبرة: المدينة','inp-exp-details':'الخبرة: التفاصيل','inp-proj-name':'المشاريع: الاسم','inp-proj-role':'المشاريع: الدور','inp-proj-tech':'المشاريع: التقنيات','inp-proj-details':'المشاريع: التفاصيل','inp-cert-name':'الشهادات: الاسم','inp-cert-issuer':'الشهادات: الجهة','inp-cert-year':'الشهادات: السنة'};
function unboundSummary(list){const g={};list.forEach(k=>{const b=String(k).replace(/\(جديد\)$/,'').split(/[~#\[]/)[0];g[b]=(g[b]||0)+1});const parts=Object.keys(g).slice(0,6).map(b=>(UB_LABELS[b]||b)+(g[b]>1?' ×'+g[b]:''));return list.length+' حقل لا يوجد لها مكان في الملف الأصلي ('+parts.join('، ')+(Object.keys(g).length>6?'، …':'')+') - مرّر المؤشر للتفاصيل';} window.__unboundSummary = unboundSummary;
    const st = $('origPdfStatus'); if (st) { st.title = unbound.join(', '); } if (st) st.textContent = 'أسطر معدّلة: ' + S.edits + (unbound.length ? ' | غير مربوط بالملف: ' + unboundSummary(unbound) : '');
  }
  let ft = null; document.addEventListener('input', e => { if (!S.on || !e.target || !e.target.id && !(e.target.className || '').toString().includes('inp-')) return; if (e.target.closest && e.target.closest('#origPdfView')) return; clearTimeout(ft); ft = setTimeout(applyFields, 500); });
  document.addEventListener('click', e => { if (!S.on || !e.target || !e.target.closest || !e.target.closest('#btnAddEdu,.btn-del-edu')) return; clearTimeout(ft); ft = setTimeout(applyFields, 700); }, true); /* pdf71: add/delete of a degree card re-binds (a click is not an input event) */
  // ---- add / delete entries inside the uploaded PDF (clone or remove a whole entry block of the original design)
  const GROUPS = { exp: { pre: 'inp-exp-', anchor: 'inp-exp-company', add: '#btnAddExperience', del: 'btn-del-exp', addPos: 'first' }, proj: { pre: 'inp-proj-', anchor: 'inp-proj-name', add: '#btnAddProject', del: 'btn-del-proj', addPos: 'last' }, cert: { pre: 'inp-cert-', anchor: 'inp-cert-name', add: '#btnAddCert', del: 'btn-del-cert', addPos: 'last' }, edu: { pre: 'inp-edu-', anchor: 'inp-edu-school', add: '#__no_add_edu', del: '__no_del_edu', addPos: 'last' } };
  const BULLET = /^[\s\u2022\u25cf\u25cb\u25e6\u25aa\u25a0*\-\u2013]+$/;
  const spanOf = (pg, idx) => S.pages[pg] && S.pages[pg].spans[idx];
  const keyRe = g => new RegExp('^' + g.pre + '[a-z]+#(\\d+)(~\\d+)?$');
  function cardIdxs(g) { const s = new Set(); Object.keys(S.base || {}).forEach(k => { const m = k.match(keyRe(g)); if (m) s.add(+m[1]); }); return Array.from(s).sort((a, b) => a - b); }
  function cardKeys(g, i) { return Object.keys(S.base).filter(k => { const m = k.match(keyRe(g)); return m && +m[1] === i; }); }
  function bulletFor(pg, sp) { // bullet glyph line on the same row, left of the text
    const P = S.pages[pg]; for (let j = 0; j < P.spans.length; j++) { const b = P.spans[j]; if (BULLET.test(b.text) && Math.abs(b.bbox[1] - sp.bbox[1]) < 3 && b.bbox[2] <= sp.bbox[0] + 2) return j; } return -1;
  }
  function blockOf(g, i, forClone) {
    const keys = cardKeys(g, i).filter(k => S.base[k]); const L = new Map(); let pg = null;
    for (const k of keys) {
      const pv = S.prov && S.prov[k]; if (!pv || pv.value !== S.base[k]) return { error: 'حقل «' + k + '» غير مربوط بسطر محدد في الملف الأصلي' };
      const sp = spanOf(pv.page, pv.idx); if (!sp || sk(sp.text) !== sk(pv.lineText)) return { error: 'سطر الحقل تغيّر' };
      if (pg === null) pg = pv.page; if (pg !== pv.page) return { error: 'العنصر يمتد على أكثر من صفحة' };
      L.set(pv.idx, sp);
      if (pv.more) for (const mi of pv.more) { const sm = spanOf(pv.page, mi); if (!sm) return { error: 'سطر استمرار تغيّر' }; L.set(mi, sm); }   // pdf61: a bullet that wraps over several source lines
    }
    if (!L.size) return { error: 'لا أسطر لهذا العنصر' };
    const idxs = Array.from(L.keys()); idxs.forEach(ix => { const b = bulletFor(pg, L.get(ix)); if (b >= 0) L.set(b, spanOf(pg, b)); });
    const bbs = Array.from(L.values()).map(s => s.bbox);
    const y0 = Math.min(...bbs.map(b => b[1])), x0 = Math.min(...bbs.map(b => b[0])), x1 = Math.max(...bbs.map(b => b[2])), y1all = Math.max(...bbs.map(b => b[3]));
    const top = Array.from(L.values()).filter(s => s.bbox[1] < y0 + 1.5).sort((a, b) => a.bbox[0] - b.bbox[0])[0];
    const y1 = Math.max(...idxs.map(ix => L.get(ix).bbox[3]));
    const stray = []; S.pages[pg].spans.forEach((s, ix) => { if (L.has(ix) || !s.text.trim()) return; const b = s.bbox; if (b[1] >= y0 - 0.5 && b[3] <= y1all + 1 && b[2] > x0 && b[0] < x1) stray.push(ix); });
    if (forClone && stray.length) return { error: 'في العنصر أسطر غير مرتبطة بحقول النموذج، فلا يمكن نسخه بأمان' };
    return { pg, idxs, all: Array.from(L.keys()), y0, yh: top.bbox[3], y1, y1all, x0, x1, stray };
  }
  function sectionHeadOf(g, i) { // the section's own header line directly above its last remaining card: nearest unbound text line in the same column
    const blk = blockOf(g, i, false); if (blk.error) return null;
    if (blk.y1all - blk.y0 > 350) return null;                  // a very tall card keeps the plain delete (server dy limit)
    const P = S.pages[blk.pg]; let best = -1;
    P.spans.forEach((s, ix) => {
      if (!s.text.trim() || BULLET.test(s.text)) return;
      if (s.bbox[3] > blk.y0 + 0.5) return;                     // ends above the card's first line
      if (s.bbox[2] < blk.x0 - 1 || s.bbox[0] > blk.x1 + 1) return;  // same column
      for (const k in S.prov) { const pv = S.prov[k]; if (pv && pv.page === blk.pg && pv.idx === ix) return; }  // a field's own line is never a header
      if (best < 0 || s.bbox[1] > P.spans[best].bbox[1]) best = ix;
    });
    if (best < 0) return null;
    const hb = P.spans[best].bbox;
    if (blk.y0 - hb[3] > 80) return null;                       // too far above to be this section's header
    return { page: blk.pg, idx: best, y0: hb[1], y1: hb[3] };
  }
  function gapFor(g, i, blk) { // the document's own spacing between sibling entries
    let best = null;
    cardIdxs(g).forEach(j => { if (j === i) return; const b = blockOf(g, j, false); if (b.error || b.pg !== blk.pg) return; if (b.y0 > blk.y1all) { const d = b.y0 - blk.y1all; if (best === null || d < best) best = d; } });
    if (best !== null) return best;
    cardIdxs(g).forEach(j => { if (j === i) return; const b = blockOf(g, j, false); if (b.error || b.pg !== blk.pg) return; if (b.y1all < blk.y0) { const d = blk.y0 - b.y1all; if (best === null || d < best) best = d; } });
    return best;
  }
  function shiftOf(op, pg, bb) {
    if (pg !== op.page) return 0; const cx = (bb[0] + bb[2]) / 2; if (cx < op.band[0] - 1 || cx > op.band[1] + 1) return 0;
    if (op.kind === 'clone') { if (bb[1] >= op.yB - 0.5) return op.D; if (bb[1] >= op.y1all - 0.5) return null; return 0; }
    if (bb[1] >= op.yB - 0.5) return -op.D; if (bb[1] >= op.y0 - 0.5) return null; return 0;
  }
  async function callRestructure(b64, a) {
    const r = await fetch('/api/cv/pdf-restructure', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fileData: b64, args: a }) });
    const j = await r.json(); if (!j.success) throw new Error(j.error || ('http ' + r.status)); return j;
  }
  async function pagesOf(b64) { const r = await fetch('/api/cv/pdf-pages', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fileName: 'x.pdf', fileData: b64 }) }); const j = await r.json(); if (!j.success) throw new Error('pages'); return j.pages; }
  function mapLine(newPages, pg, idx, shift) {
    const sp = spanOf(pg, idx); if (!sp || shift === null) return -1; let best = -1, bd = 1e9;
    newPages[pg].spans.forEach((n, j) => { if (sk(n.text) !== sk(sp.text)) return; const dx = Math.abs(n.bbox[0] - sp.bbox[0]), dyy = Math.abs(n.bbox[1] - (sp.bbox[1] + shift)); if (dx < 1.5 && dyy < 2.5 && dx + dyy < bd) { bd = dx + dyy; best = j; } });
    return best;
  }
  // apply one restructure op to the live state; reindex = function(key) -> new key or null (dropped)
  async function commitOp(g, i, kind, head) {
    S.busy = true;
    try {
      const blk = blockOf(g, i, kind === 'clone'); if (blk.error) throw new Error(blk.error);
      const gap = gapFor(g, i, blk);
      const a = { op: kind, page: blk.pg, y0: blk.y0, yh: blk.yh, y1: blk.y1, y1all: blk.y1all, x0: blk.x0, x1: blk.x1 }; if (gap !== null) a.gap = gap;
      if (head && kind === 'delete') { a.y0 = head.y0; a.yh = head.y1; delete a.gap; }  // last card: the section header goes with it, and the next section rises into its place
      const info = await callRestructure(S.b64, a);
      const op = { kind, page: blk.pg, band: info.info.band, D: Math.abs(info.info.dy), yB: info.info.yB, y0: blk.y0, y1all: blk.y1all };
      const newB64 = info.pdf; const newPages = await pagesOf(newB64);
      if (newPages.length !== S.pages.length) throw new Error('عدد الصفحات تغيّر');
      const nb = cardIdxs(g).length; const newProv = {}; const newBase = {}; const dropped = [];
      const mapKey = (k, pv, shift) => { const j = mapLine(newPages, pv.page, pv.idx, shift); return j; };
      for (const k of Object.keys(S.base)) {
        const m = k.match(keyRe(g)); const inGroup = !!m; let nk = k;
        if (kind === 'delete' && inGroup) { const ci = +m[1]; if (ci === i) continue; if (ci > i) nk = k.replace('#' + ci, '#' + (ci - 1)); }
        if (kind === 'clone' && inGroup) nk = k.replace('#' + m[1], '#' + (+m[1] + 1));   // the app puts a new card first: every existing card moves down one index
        newBase[nk] = S.base[k]; const pv = S.prov && S.prov[k]; if (!S.base[k]) continue;
        if (!pv) continue;
        const sp = spanOf(pv.page, pv.idx); let sh = shiftOf(op, pv.page, sp.bbox);
        if (kind === 'clone' && inGroup && +m[1] === i) sh = op.D;   // the source card now owns the copy below; the new first card owns the original lines above it
        const j = mapKey(k, pv, sh);
        if (j < 0) { throw new Error('تعذر إعادة ربط الحقل ' + k + ' بعد التغيير'); }
        const np = Object.assign({}, pv, { idx: j });
        if (pv.more) { np.more = []; for (const mi of pv.more) { const sm = spanOf(pv.page, mi); const jm = sm ? mapLine(newPages, pv.page, mi, sh) : -1; if (jm < 0) throw new Error('تعذر إعادة ربط سطر استمرار ' + k); np.more.push(jm); } }
        newProv[nk] = np;
      }
      if (kind === 'clone') {
        for (const k of cardKeys(g, i)) { const nk = k.replace('#' + i, '#0'); newBase[nk] = S.base[k]; const pv = S.prov[k]; if (!S.base[k] || !pv) continue; const j = mapLine(newPages, pv.page, pv.idx, 0); if (j < 0) { const q = spanOf(pv.page, pv.idx); throw new Error('تعذر ربط النسخة الجديدة ' + k + ' ' + JSON.stringify(q.bbox) + ' D=' + op.D); } const np2 = Object.assign({}, pv, { idx: j }); if (pv.more) { np2.more = []; for (const mi of pv.more) { const jm = mapLine(newPages, pv.page, mi, 0); if (jm < 0) throw new Error('تعذر ربط سطر استمرار النسخة ' + k); np2.more.push(jm); } } newProv[nk] = np2; }
        const nc = {}; Object.keys(S.cloned || {}).forEach(c => { const m = c.match(/^(.*?)(\d+)$/); if (m[1] !== g.pre) nc[c] = 1; else nc[m[1] + (+m[2] + 1)] = 1; }); nc[g.pre + (g.addPos === 'last' ? cardIdxs(g).length : 0)] = 1; S.cloned = nc;   // the new card sits where the app inserted it
      } else { const nc = {}; Object.keys(S.cloned || {}).forEach(c => { const m = c.match(/^(.*?)(\d+)$/); if (m[1] !== g.pre) nc[c] = 1; else if (+m[2] < i) nc[c] = 1; else if (+m[2] > i) nc[m[1] + (+m[2] - 1)] = 1; }); S.cloned = nc; }
      // manual line edits survive the rebuild
      const manual = []; document.querySelectorAll('#origPdfView .opdf-line[data-manual]').forEach(d => { const m = JSON.parse(d.dataset.meta); const pg = m.page; const idx = Array.from(d.closest('.opdf-page').querySelectorAll('.opdf-line')).indexOf(d); let sh = shiftOf(op, pg, m.bbox); if (kind === 'clone' && pg === blk.pg && m.bbox[1] >= blk.y0 - 0.5 && m.bbox[3] <= blk.y1all + 1 && sh === 0) sh = op.D; const j = mapLine(newPages, pg, idx, sh); if (j >= 0) manual.push([pg, j, d.textContent]); });
      S.pages = newPages; S.b64 = newB64; S.base = newBase; S.prov = newProv;
      const host = $('origPdfView'); host.innerHTML = ''; build(host);
      manual.forEach(([pg, j, t]) => { const d = lineAt(pg, j); if (d) { const meta = JSON.parse(d.dataset.meta); const img = d.closest('.opdf-page').querySelector('.opdf-bg'); start(d, { bbox: meta.bbox, color: meta.color, text: d.dataset.orig }, img); d.blur(); d.textContent = t; d.dataset.edited = '1'; d.dataset.manual = '1'; } });
      S.ops = (S.ops || []).concat([kind + ' ' + g.pre + i]);
      return true;
    } finally { S.busy = false; }
  }
  /* pdf72: add a degree card to the ORIGINAL pdf as a copy of the last degree block (isolated path; the experience/project/certification clone code is untouched). The copy sits below the source degree, owns synthesised line bindings, starts blank, and is removed again at export when it stays blank or its card is deleted. Any ambiguity or unbound line in the block = nothing changes. */
  const EDUF = ['school', 'degree', 'major', 'year', 'gpa', 'loc'];
  const eduKey = (f, d) => d === 0 ? ({ school: 'inpSchool', degree: 'inpDegree', major: 'inpMajor', year: 'inpEduYear', gpa: 'inpGpa', loc: 'inp-edu-loc#0' })[f] : 'inp-edu-' + f + '#' + d;
  const eduIdxAll = () => { const s = new Set([0]); Object.keys(S.base).forEach(k => { const m = /^inp-edu-[a-z]+#(\d+)$/.exec(k); if (m && +m[1] >= 1 && S.base[k]) s.add(+m[1]); }); return Array.from(s).sort((a, b) => a - b); };
  function eduLocate(d) { // -> {fields:{f:{page,idx,more,value,lineText,whole}}, pg, lines:[idx]} | {error}
    const vals = {}; EDUF.forEach(f => { const v = (S.base[eduKey(f, d)] || '').trim(); if (v) vals[f] = v; });
    if (!vals.school && !vals.degree) return { error: 'لا بيانات لهذه الدرجة' };
    const have = Object.keys(vals).every(f => S.prov && S.prov[eduKey(f, d)] && S.prov[eduKey(f, d)].value === vals[f]);
    const out = { fields: {}, lines: [], pg: null };
    if (have) { Object.keys(vals).forEach(f => { const pv = S.prov[eduKey(f, d)]; out.fields[f] = pv; out.pg = pv.page; out.lines.push(pv.idx); (pv.more || []).forEach(m => out.lines.push(m)); }); return out; }
    const cands = {};
    Object.keys(vals).forEach(f => {
      const key = sk(vals[f]); cands[f] = [];
      S.pages.forEach((P, pg) => P.spans.forEach((sp, i) => {
        const t = sk(sp.text); if (!t) return;
        if (t === key) { cands[f].push({ page: pg, idx: i, more: [], text: sp.text }); return; }
        if (key.startsWith(t) && t.length >= 3) { let acc = t; const more = []; for (let j = i + 1; j < P.spans.length && more.length < 3; j++) { const s2 = P.spans[j]; const t2 = sk(s2.text); if (!t2) continue; if (Math.abs(s2.bbox[0] - sp.bbox[0]) > 6 || s2.bbox[1] < sp.bbox[1]) break; acc += t2; more.push(j); if (acc === key) { cands[f].push({ page: pg, idx: i, more, text: sp.text }); break; } if (!key.startsWith(acc)) break; }
        }
      }));
    });
    const fs = Object.keys(vals); if (fs.some(f => !cands[f].length)) return { error: 'قيمة «' + vals[fs.find(f => !cands[f].length)] + '» ليست سطرًا مستقلًا في الملف' };
    /* the lines of THIS degree are the most compact combination of one candidate per field (the same school or city on two degrees must never be taken from the other degree) */
    const pool0 = fs.map(f => cands[f]); const combos = []; const rec = (q, cur) => { if (combos.length > 4000) return; if (q === pool0.length) { combos.push(cur.slice()); return; } pool0[q].forEach(c => { cur.push(c); rec(q + 1, cur); cur.pop(); }); }; rec(0, []);
    const scored = []; combos.forEach(cb => { if (new Set(cb.map(c => c.page)).size !== 1) return; const ids = []; cb.forEach(c => { ids.push(c.idx); c.more.forEach(m => ids.push(m)); }); if (new Set(ids).size !== ids.length) return; const ys = []; cb.forEach(c => { ys.push(spanOf(c.page, c.idx).bbox[1]); c.more.forEach(m => ys.push(spanOf(c.page, m).bbox[1])); }); const span = Math.max(...ys) - Math.min(...ys); if (span > 160) return; scored.push({ cb, span }); });
    scored.sort((a, b) => a.span - b.span);
    if (!scored.length || (scored.length > 1 && scored[1].span - scored[0].span < 5)) return { error: 'تعذر تحديد أسطر هذه الدرجة بلا لبس (' + scored.length + ')' };
    const sol = {}; fs.forEach((f, q) => { sol[f] = scored[0].cb[q]; });
    fs.forEach(f => { const c = sol[f]; const whole = sk(c.text) === sk(vals[f]); out.fields[f] = { page: c.page, idx: c.idx, value: vals[f], lineText: c.text, whole: true, edu: true, more: c.more.length ? c.more : undefined, moreText: c.more.length ? c.more.map(m => spanOf(c.page, m).text) : undefined }; out.pg = c.page; out.lines.push(c.idx); c.more.forEach(m => out.lines.push(m)); });
    if (out.fields[fs[0]] && !out.fields[fs[0]].more) { /* keep */ }
    return out;
  }
  function eduBlock(loc) {
    const pg = loc.pg; const L = loc.lines.map(ix => spanOf(pg, ix)); const bbs = L.map(s => s.bbox);
    const y0 = Math.min(...bbs.map(b => b[1])), y1all = Math.max(...bbs.map(b => b[3])), x0 = Math.min(...bbs.map(b => b[0])), x1 = Math.max(...bbs.map(b => b[2]));
    const top = L.filter(s => s.bbox[1] < y0 + 1.5).sort((a, b) => a.bbox[0] - b.bbox[0])[0];
    const stray = []; S.pages[pg].spans.forEach((s, ix) => { if (loc.lines.includes(ix) || !s.text.trim()) return; const b = s.bbox; if (b[1] >= y0 - 0.5 && b[3] <= y1all + 1 && b[2] > x0 && b[0] < x1) stray.push(ix); });
    return { pg, y0, yh: top.bbox[3], y1: y1all, y1all, x0, x1, stray };
  }
  window.__eduDbg = { eduLocate, S: () => S };
  let eduBusy = false;
  document.addEventListener('click', async ev => {
    if (!S.on || S.pass || eduBusy || !ev.target || !ev.target.closest || !ev.target.closest('#btnAddEdu')) return;
    ev.stopImmediatePropagation(); ev.preventDefault(); const btn = ev.target.closest('#btnAddEdu');
    eduBusy = true; S.busy = true;
    try {
      applyFields();
      const all = eduIdxAll(); const nC = document.querySelectorAll('#eduRepeater .repeater-edu-item').length;
      if (nC !== all[all.length - 1]) throw new Error('عدد بطاقات الدرجات في النموذج لا يطابق الملف');
      /* the source is the physically LAST degree block of the file */
      const locs = all.map(d => ({ d, loc: eduLocate(d) })); const bad = locs.find(x => x.loc.error); if (bad) throw new Error('الدرجة ' + (bad.d + 1) + ': ' + bad.loc.error);
      locs.forEach(x => { x.blk = eduBlock(x.loc); });
      const ordered = locs.slice().sort((a, b) => (a.blk.pg * 100000 + a.blk.y0) - (b.blk.pg * 100000 + b.blk.y0)); const src = ordered[ordered.length - 1]; const blk = src.blk;
      if (blk.stray.length) throw new Error('في كتلة الدرجة أسطر غير مرتبطة بحقول (مثل موقع أو ملاحظة) فلا يمكن نسخها بأمان');
      let gap = null; if (ordered.length > 1) { const pv = ordered[ordered.length - 2]; if (pv.blk.pg === blk.pg) gap = blk.y0 - pv.blk.y1all; }
      const a = { op: 'clone', page: blk.pg, y0: blk.y0, yh: blk.yh, y1: blk.y1, y1all: blk.y1all, x0: blk.x0, x1: blk.x1 }; if (gap !== null && gap > 0) a.gap = gap;
      const info = await callRestructure(S.b64, a);
      const op = { kind: 'clone', page: blk.pg, band: info.info.band, D: Math.abs(info.info.dy), yB: info.info.yB, y0: blk.y0, y1all: blk.y1all };
      const newB64 = info.pdf; const newPages = await pagesOf(newB64); if (newPages.length !== S.pages.length) throw new Error('عدد الصفحات تغيّر');
      /* provenance for every degree (synthesised) + the new card */
      const prov0 = Object.assign({}, S.prov || {}); locs.forEach(x => EDUF.forEach(f => { const pv = x.loc.fields[f]; if (pv) prov0[eduKey(f, x.d)] = pv; }));
      const N = nC + 1; const newBase = Object.assign({}, S.base); const newProv = {};
      for (const k of Object.keys(prov0)) { const pv = prov0[k]; if (!pv) continue; const sp = spanOf(pv.page, pv.idx); if (!sp) continue; const sh = shiftOf(op, pv.page, sp.bbox); const j = mapLine(newPages, pv.page, pv.idx, sh); if (j < 0) throw new Error('تعذر إعادة ربط الحقل ' + k + ' بعد التغيير'); const np = Object.assign({}, pv, { idx: j }); if (pv.more) { np.more = pv.more.map(mi => mapLine(newPages, pv.page, mi, sh)); if (np.more.some(x => x < 0)) throw new Error('تعذر إعادة ربط سطر استمرار ' + k); } newProv[k] = np; }
      EDUF.forEach(f => { const pv = src.loc.fields[f]; if (!pv) return; const j = mapLine(newPages, pv.page, pv.idx, op.D); if (j < 0) throw new Error('تعذر ربط النسخة الجديدة ' + f); const np = Object.assign({}, pv, { idx: j, edu: true, whole: true }); if (pv.more) { np.more = pv.more.map(mi => mapLine(newPages, pv.page, mi, op.D)); if (np.more.some(x => x < 0)) throw new Error('تعذر ربط سطر استمرار النسخة'); np.moreText = pv.more.map(mi => newPages[pv.page].spans[np.more[pv.more.indexOf(mi)]].text); } np.lineText = newPages[pv.page].spans[j].text; const kk = eduKey(f, N); newBase[kk] = S.base[eduKey(f, src.d)]; newProv[kk] = np; });
      if (!('__edv' in newBase)) newBase.__edv = '1';
      const nc = Object.assign({}, S.cloned || {}); nc['inp-edu-' + N] = 1;
      S.pages = newPages; S.b64 = newB64; S.base = newBase; S.prov = newProv; S.cloned = nc;
      const host = $('origPdfView'); host.innerHTML = ''; build(host); S.ops = (S.ops || []).concat(['clone edu ' + N]);
      S.pass = true; try { btn.click(); } finally { S.pass = false; }
      const cards = document.querySelectorAll('#eduRepeater .repeater-edu-item'); const last = cards[cards.length - 1];
      if (last) last.querySelectorAll('input,textarea').forEach(t => { if ((t.value || '').trim()) { t.value = ''; t.dispatchEvent(new Event('input', { bubbles: true })); } });
      setTimeout(applyFields, 300);
    } catch (err) { alert('لم تتم إضافة الدرجة في ملفك الأصلي: ' + (err && err.message || err) + '. لم يتغيّر شيء.'); $('origPdfStatus').textContent = 'لم يتغيّر شيء في الملف.'; }
    finally { S.busy = false; eduBusy = false; }
  }, true);
  document.addEventListener('click', async ev => {
    if (!S.on || !ev.target || !ev.target.closest || S.pass) return;
    const t = ev.target; let gk = null, kind = null;
    for (const k of Object.keys(GROUPS)) { const g = GROUPS[k]; if (t.closest(g.add)) { gk = k; kind = 'clone'; } else if (t.closest('.' + g.del)) { gk = k; kind = 'delete'; } }
    if (!gk) return; ev.stopImmediatePropagation(); ev.preventDefault();
    const g = GROUPS[gk]; const btn = t.closest(kind === 'clone' ? g.add : '.' + g.del);
    if (S.busy) return;
    try {
      applyFields();
      let i;
      if (kind === 'clone') {
        const idxs = cardIdxs(g); if (!idxs.length) throw new Error('لا يوجد في ملفك عنصر من هذا النوع ليُستخدم كتصميم للعنصر الجديد');
        let src = null, sy = -1; idxs.forEach(j => { const b = blockOf(g, j, true); if (!b.error && (sy < 0 || (b.pg * 10000 + b.y0) < sy)) { sy = b.pg * 10000 + b.y0; src = j; } });
        if (src === null) { const e = blockOf(g, idxs[idxs.length - 1], true); throw new Error(e.error || 'لا عنصر صالح للنسخ'); }
        i = src;
      } else {
        let c = btn; while (c && !c.querySelector('.' + g.anchor)) c = c.parentElement; const inp = c && c.querySelector('.' + g.anchor);
        i = Array.from(document.querySelectorAll('.' + g.anchor)).indexOf(inp); if (i < 0) throw new Error('تعذر تحديد العنصر');
        if (!cardKeys(g, i).length) throw new Error('هذا العنصر ليس من ملفك الأصلي');
      }
      $('origPdfStatus').textContent = kind === 'clone' ? 'جاري إضافة عنصر بنفس تصميم ملفك…' : 'جاري حذف العنصر من الملف…';
      const head = kind === 'delete' && cardIdxs(g).length === 1 ? sectionHeadOf(g, i) : null;
      await commitOp(g, i, kind, head);
      S.pass = true; try { btn.click(); } finally { S.pass = false; }
      if (kind === 'clone') { // if the app still filled the new card with sample text, blank exactly that card (experience inserts first; projects/certifications append) - never touch the user's own cards
        const cls = new Set();
        document.querySelectorAll('[class*="' + g.pre + '"]').forEach(e => { (e.className || '').toString().split(/\s+/).forEach(c => { if (c.startsWith(g.pre)) cls.add(c); }); });
        cls.forEach(cl => {
          const els = document.querySelectorAll('.' + cl); const t = g.addPos === 'first' ? els[0] : els[els.length - 1];
          if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && (t.value || '').trim()) { t.value = ''; t.dispatchEvent(new Event('input', { bubbles: true })); }
        });
      }
      setTimeout(applyFields, 300);
    } catch (err) { alert('لم يتم ' + (kind === 'clone' ? 'إضافة' : 'حذف') + ' العنصر في ملفك الأصلي: ' + (err && err.message || err) + '. لم يتغيّر شيء.'); $('origPdfStatus').textContent = 'لم يتغيّر شيء في الملف.'; }
  }, true);
  // before export: rows of an entry that the form left blank are removed from the file instead of leaving white gaps
  function planTrims() {
    const ops = []; const dropLines = new Set(); const domText = (pg, idx) => { const d = lineAt(pg, idx); return d ? (d.dataset.edited ? d.textContent : d.dataset.orig) : ''; };
    Object.keys(GROUPS).forEach(gk => {
      const g = GROUPS[gk];
      cardIdxs(g).forEach(i => {
        const blk = blockOf(g, i, false); if (blk.error) return;
        const keys = cardKeys(g, i).filter(k => S.base[k]);
        const allBlank = keys.every(k => { const pv = S.prov[k]; return pv && !domText(pv.page, pv.idx).trim(); });
        if (allBlank && S.cloned && S.cloned[g.pre + i]) { const gap = gapFor(g, i, blk); const a = { op: 'delete', page: blk.pg, y0: blk.y0, yh: blk.yh, y1: blk.y1, y1all: blk.y1all, x0: blk.x0, x1: blk.x1 }; if (gap !== null) a.gap = gap; ops.push(a); blk.all.concat(blk.stray).forEach(ix => dropLines.add(blk.pg + ':' + ix)); return; }
        const det = keys.filter(k => /-details#\d+~\d+$/.test(k)).map(k => ({ j: +k.split('~')[1], pv: S.prov[k] })).sort((a, b) => a.j - b.j);
        const tail = []; for (let t = det.length - 1; t >= 0; t--) { if (!domText(det[t].pv.page, det[t].pv.idx).trim()) tail.unshift(det[t]); else break; }
        if (!tail.length) return;
        const rows = tail.map(r => { const sp = spanOf(r.pv.page, r.pv.idx); const b = bulletFor(r.pv.page, sp); return { idxs: [r.pv.idx].concat(b >= 0 ? [b] : []), sp }; });
        const y0 = Math.min(...rows.map(r => r.sp.bbox[1])), yh = rows[0].sp.bbox[3];
        const lastRowBottom = Math.max(...rows.map(r => Math.max(...r.idxs.map(ix => spanOf(blk.pg, ix).bbox[3]))));
        const nonBlankBelow = blk.idxs.some(ix => { const s = spanOf(blk.pg, ix); return s.bbox[1] >= y0 - 0.5 && !tail.some(r => r.pv.idx === ix); });
        if (nonBlankBelow) return;
        let pitch; const prev = det[det.length - tail.length - 1];
        if (tail.length > 1) pitch = (rows[rows.length - 1].sp.bbox[1] - rows[0].sp.bbox[1]) / (tail.length - 1); else if (prev) pitch = rows[0].sp.bbox[1] - spanOf(blk.pg, prev.pv.idx).bbox[1]; else pitch = lastRowBottom - y0;
        const a = { op: 'delete', page: blk.pg, y0, yh, y1: lastRowBottom, y1all: lastRowBottom, x0: blk.x0, x1: blk.x1, dy: pitch * tail.length };
        ops.push(a); rows.forEach(r => r.idxs.forEach(ix => dropLines.add(blk.pg + ':' + ix)));
      });
    });
    ops.sort((a, b) => (b.page - a.page) || (b.y0 - a.y0));
    return { ops, dropLines };
  }
  function showFallbackPreview(um) {
    /* the original design cannot hold every entered field: show the closest editable template preview (the exact page the next download prints) and ask again; never download a different-looking file silently */
    setMode(false);
    const old = document.getElementById('origPdfFbBar'); if (old) old.remove();
    const bar = document.createElement('div'); bar.id = 'origPdfFbBar'; bar.style.cssText = 'padding:10px 12px;background:#78350f;color:#fff;font:13px Cairo,sans-serif;direction:rtl;line-height:1.7;border-radius:8px;margin:6px';
    let switched = false;
    { const hasPh = ['inpTagline', 'inpSkillLevels'].some(id => { const e = document.getElementById(id); return e && e.value && e.value.trim(); });
      const pp0 = document.getElementById('resumePaper'); const ph0 = !!(pp0 && /template-photoband|extra-photo-/.test(pp0.className));
      if (hasPh && !ph0) { const card = document.querySelector('.template-card[data-template="photo-arch"]'); if (card) { card.click(); switched = true; } } }
    const paper2 = document.getElementById('resumePaper'); const isPhoto = !!(paper2 && /template-photoband|extra-photo-/.test(paper2.className));
    const lost = []; [['inpTagline', 'الشعار النصي'], ['inpSkillLevels', 'مستويات المهارات']].forEach(([id, nm]) => { const e = document.getElementById(id); if (e && e.value && e.value.trim()) lost.push(nm); });
    const lostTxt = (!isPhoto && lost.length) ? (' تنبيه: ' + lost.join(' و') + ' محفوظة في الحقول لكنها لن تظهر في هذا القالب ولا في ملف PDF الناتج، لأنها تظهر فقط في القوالب ذات الصورة.') : '';
    const swTxt = (switched && isPhoto) ? ' اخترنا لك قالب «قوس شخصي» لأنه من القوالب التي تعرض الشعار النصي ومستويات المهارات، وإلا كانت ستُحذف من الملف. يمكنك اختيار قالب آخر من المعرض قبل التنزيل.' : '';
    bar.textContent = 'بعض الحقول لا مكان لها في تصميم ملفك الأصلي (' + um + '). هذه معاينة أقرب قالب قابل للتحرير، وهي نفس الصفحة التي سيطبعها زر «تنزيل PDF» عند الضغط عليه مرة ثانية.' + lostTxt + swTxt + ' الشكل الأصلي لا يُحفظ في هذا التنزيل. للعودة إلى الشكل الأصلي اضغط «عرض بتصميم الملف الأصلي».';
    const pane = document.querySelector('.preview-pane') || document.body; pane.insertBefore(bar, pane.firstChild);
    window.__origPdfFallbackShown = true;
  }
  async function exportPdf() {
    applyFields();
    { /* Tagline and SkillLevels have no place in an original-look file: a typed value must count as unplaced, never be dropped silently */
      const pp = document.getElementById('resumePaper'); const ph = !!(pp && /template-photoband|extra-photo-/.test(pp.className));
      ['inpTagline', 'inpSkillLevels'].forEach(id => { const e = document.getElementById(id); if (e && e.value && e.value.trim() && !S.unbound.some(u => String(u).indexOf(id) === 0)) S.unbound.push(id + '(لا يوجد مكانه في الملف الأصلي)'); });
    }
    /* pdf38: no template fallback and no export block. A value the source has no bindable place for is written as real text on a continuation page, and the export is reported as such */
    /* pdf57: guard. A form field the PDF editor does not track (not in FIELDS) that the user changed since the import must block the export instead of vanishing silently */
    if (S.allBase) { document.querySelectorAll('input[id^=inp],textarea[id^=inp]').forEach(e => { if (!(e.id in S.allBase) || FIELDS.includes(e.id) || ['inpTagline', 'inpSkillLevels', 'inpEduLoc'].includes(e.id)) return; const v = (e.value || '').replace(/\u2063/g, '').trim(); if (v !== S.allBase[e.id] && !S.unbound.some(u => String(u).indexOf(e.id) === 0)) S.unbound.push(e.id + '(حقل لا يدعمه تعديل PDF)'); }); }
    window.__origPdfUnplaced = S.unbound.slice();
    /* pdf51: an unplaced field is never appended to the original-design file (no 'Edited fields' page). The input is kept, the labelled closest-editable-template preview is shown, and nothing is downloaded from this click */
    /* pdf52: export BLOCKED while any field is unplaced. No template fallback is offered until a complete, verified template path exists. The input is kept and the user is told which fields have no place */
    if (S.unbound.length) { const um = typeof unboundSummary === 'function' ? unboundSummary(S.unbound) : S.unbound.map(u => String(u).replace(/[\[(].*$/, '')).join('، '); window.__origPdfBlocked = { list: S.unbound.slice(), um }; const msg = 'لم يتم تنزيل الملف: بعض الحقول المعدّلة لا مكان لها في تصميم ملفك الأصلي (' + um + '). لم نغيّر شيئاً في الملف، وكل ما أدخلته محفوظ في الحقول. أزل التعديل على هذه الحقول أو أعده إلى قيمته الأصلية ثم نزّل من جديد.'; const st = $('origPdfStatus'); if (st) st.textContent = msg; window.alert(msg); return; }
    const host = $('origPdfView'); const edits = []; let exportB64 = S.b64; const plan = planTrims(); const applied = [];
    for (const a of plan.ops) { const r = await callRestructure(exportB64, a); exportB64 = r.pdf; applied.push({ kind: 'delete', page: a.page, band: r.info.band, D: Math.abs(r.info.dy), yB: r.info.yB, y0: a.y0, y1all: a.y1all }); }
    S.lastTrims = applied.length;
    host.querySelectorAll('.opdf-page').forEach((P, pgi) => P.querySelectorAll('.opdf-line[data-edited]').forEach(d => {
      const idx = Array.from(P.querySelectorAll('.opdf-line')).indexOf(d); if (plan.dropLines.has(pgi + ':' + idx)) return;
      const m = JSON.parse(d.dataset.meta); m.text = d.textContent; let sh = 0, gone = false;
      for (const op of applied) { const s = shiftOf(op, pgi, m.bbox); if (s === null) { gone = true; break; } sh += s; }
      if (gone) return; m.bbox = [m.bbox[0], m.bbox[1] + sh, m.bbox[2], m.bbox[3] + sh]; edits.push(m);
    }));
    const resp = await fetch('/api/cv/pdf-edit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fileData: exportB64, edits }) });
    const j = await resp.json(); if (!j.success) throw new Error(j.error || 'http ' + resp.status);
    let outB64 = j.pdf;
    if (S.extra && (S.extra.sections.length || S.photoFile)) {
      let photo = ''; if (S.photoFile) { photo = await new Promise((res, rej) => { const im = new Image(); const u = URL.createObjectURL(S.photoFile); im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); URL.revokeObjectURL(u); res(c.toDataURL('image/png').split(',')[1]); }; im.onerror = rej; im.src = u; }); }
      const ar = await fetch('/api/cv/pdf-append', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fileData: outB64, sections: S.extra.sections, rtl: S.extra.rtl, photo, listExtend: S.listExtend || [] }) });
      const aj = await ar.json(); if (!aj.success) { window.alert('تعذر إضافة الأقسام الجديدة إلى الملف. لم يُنزَّل شيء.'); return; } outB64 = aj.pdf; window.__origPdfAppend = aj.info;
    }
    const bin = atob(outB64); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const shrunk0 = (j.report || []).filter(r => r.scale < 1 || !r.fit).length;
    window.__origPdfShrunk = shrunk0; window.__origPdfReport = j.report;
    if (shrunk0 && !window.confirm('تنبيه: ' + shrunk0 + ' سطر معدّل أطول من مساحته في الملف الأصلي، وسيُصغَّر خطه ليتّسع. اضغط إلغاء لتعديل النص أو اختصاره قبل التنزيل، أو موافق للتنزيل كما هو.')) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u8], { type: 'application/pdf' })); a.download = (S.name || 'CV') + '-original-design.pdf'; document.body.appendChild(a); a.click(); a.remove();
    const shrunk = (j.report || []).filter(r => r.scale < 1 || !r.fit).length;
    if (shrunk) window.alert('تنبيه: ' + shrunk + ' سطر معدّل كان أطول من المساحة، فصُغّر خطه ليبقى داخل التصميم. اختصر النص إن أردت حجماً أكبر.');
    window.__origPdfReport = j.report;
  }
  document.addEventListener('change', e => { if (e.target && e.target.id === 'inpPhotoFile') { S.photoFile = e.target.files && e.target.files[0] || null; if (S.on && S.photoFile) { const st = $('origPdfStatus'); if (st) st.textContent += ' | الصورة ستُضاف عند التصدير'; } } }, true);
  function hook() {
    const inp = $('inpResumeFileInput');
    const chg = async e => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      if (!/\.pdf$/i.test(f.name)) { window.__origPdfDeactivate && window.__origPdfDeactivate(); return; }
      try { window.__origPending && window.__origPending(true); } catch (e) {}
      /* pdf59: the form is editable while the preview is being prepared. Remember which fields the user touched in that window, so the baseline snapshot (taken later) does not absorb the edit as 'unchanged'. */
      S.pendEls = new Set(); if (window.__pdfPendL) document.removeEventListener('input', window.__pdfPendL, true); window.__pdfPendL = e => { try { if (S.base === null || !S.pages || S.pendOpen) S.pendEls.add(e.target); } catch (x) {} }; S.pendOpen = true; document.addEventListener('input', window.__pdfPendL, true);
      try { window.__origDocxDeactivate && window.__origDocxDeactivate(); } catch (err) {}
      S.pages = null; S.name = f.name.replace(/\.pdf$/i, ''); const old = $('origPdfBar'); if (old) old.remove(); const ov = $('origPdfView'); if (ov) ov.remove(); S.on = false; const paper = $('resumePaper'); if (paper) paper.style.display = '';
      try {
        const buf = new Uint8Array(await f.arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); S.b64 = btoa(bin);
        const r = await fetch('/api/cv/pdf-pages', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fileName: f.name, fileData: S.b64 }) });
        const j = await r.json(); if (!j.success) { try { window.__origPendingFail && window.__origPendingFail(); } catch (e) {} return; } S.pages = j.pages; S.prov = (j.prov && !j.prov.error) ? j.prov : {}; window.__origPdfLines = j.pages.reduce((n, p) => n + p.spans.length, 0); ui(); setTimeout(() => { try { setMode(true); } catch (e) {} adoptDetected(); S.base = fieldValues(); S.allBase = snapAll();
        /* pdf59: touched during import: base = the value the importer read (S.prov), so the edit is applied at export */
        try { S.pendOpen = false; document.removeEventListener('input', window.__pdfPendL, true); const lost = []; (S.pendEls ? [...S.pendEls] : []).forEach(el => { let key = null; if (el.id && FIELDS.includes(el.id) && !LISTS.includes(el.id)) key = el.id; else { for (const c of REP) { if (/details$/.test(c)) continue; const all = [...document.querySelectorAll('.' + c)]; const i = all.indexOf(el); if (i >= 0) { key = c + '#' + i; break; } } } if (!key || el.closest('#origPdfView')) return; const pv = S.prov && S.prov[key]; if (pv && pv.value && pv.value !== S.base[key]) { S.base[key] = pv.value; S.allBase[el.id || ''] = S.allBase[el.id || ''] ; } else if (!pv && key) lost.push(key); }); window.__pdfPendLost = lost; if (lost.length) console.warn('pdf59 edit during import, no source for', lost.join(',')); } catch (x) {} persistPdf(); try { window.__origHist.put('pdf:base0', pdfRec()); window.__origHist.put('pdf:appr', null); } catch (e) {} setMode(true); }, 1500);
      } catch (err) { window.__origPdfErr = String(err); try { window.__origPendingFail && window.__origPendingFail(); } catch (e) {} }
    };
    inp && inp.addEventListener('change', chg, true);
    { const ban = document.getElementById('resumeImportBanner'); ban && ban.addEventListener('drop', e => { chg({ target: { files: e.dataTransfer && e.dataTransfer.files } }); }, true); } /* pdf42: a dropped PDF starts the same original-design path (the site importer is called directly by the drop zone) */
    const p = $('btnPrintPdfTop');
    p && p.addEventListener('click', () => { const fb = document.getElementById('origPdfFbBar'); if (fb && !S.on) fb.remove(); }, true); /* the notice is not part of the CV: gone before the template page is printed */
    p && p.addEventListener('click', async ev => { if (!S.on) return; ev.stopImmediatePropagation(); ev.preventDefault(); try { await exportPdf(); } catch (err) { window.__origPdfExportErr = String((err && err.stack) || err).slice(0, 600); alert('تعذر إنشاء PDF للتصميم الأصلي. جرّب القالب المقترح.'); } }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
  window.__origPdfDeactivate = async function (noArchive) { try { if (!noArchive && S.pages && S.b64 && window.__origHist) await window.__origHist.add({ kind: 'pdf', form: (window.__jisrFormSnapshot ? window.__jisrFormSnapshot() : null), name: S.name, b64: S.b64, base: S.base || null, allBase: S.allBase || null }); if (window.__origHist) await window.__origHist.del('pdf:cur'); } catch (e) {} S.pages = null; S.on = false; S.base = null; const o = $('origPdfBar'); if (o) o.remove(); const v = $('origPdfView'); if (v) v.remove(); const paper = $('resumePaper'); if (paper) paper.style.display = ''; };
  function pdfRec() { return { kind: 'pdf', form: (window.__jisrFormSnapshot ? window.__jisrFormSnapshot() : null), acct: window.__origHist.acct(), name: S.name, b64: S.b64, base: S.base || null, allBase: S.allBase || null, at: Date.now() }; }
  /* «حفظ واعتماد» freezes the approved copy; a refresh returns to it, never to unsaved edits */
  window.__origPdfApprove = function () { try { if (S.pages && S.b64 && window.__origHist) return window.__origHist.put('pdf:appr', pdfRec()); } catch (e) {} return Promise.resolve(); };
  function persistPdf() { try { if (S.pages && S.b64 && window.__origHist) window.__origHist.put('pdf:cur', { kind: 'pdf', form: (window.__jisrFormSnapshot ? window.__jisrFormSnapshot() : null), acct: window.__origHist.acct(), name: S.name, b64: S.b64, base: S.base || null, allBase: S.allBase || null, on: !!S.on, at: Date.now() }); } catch (e) {} }
  async function loadPdfRec(rec) { S.b64 = rec.b64; S.name = rec.name; const r = await fetch('/api/cv/pdf-pages', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fileName: (rec.name || 'cv') + '.pdf', fileData: rec.b64 }) }); const j = await r.json(); if (!j.success) return false; S.pages = j.pages; S.prov = (j.prov && !j.prov.error) ? j.prov : {}; S.base = rec.base || fieldValues(); S.allBase = rec.allBase || null; S.on = false; if (!S.allBase) S.allBase = snapAll(); ui(); setMode(false); persistPdf(); return true; }
  async function loadPdfRecApply(rec) { const ok = await loadPdfRec(rec); if (ok && rec.form && window.__jisrApplyFormSnapshot) { window.__jisrApplyFormSnapshot(rec.form); } if (ok && !S.allBase) S.allBase = snapAll(); /* pdf58: older records have no import-time baseline, so the restored form is the baseline */ if (ok) persistPdf(); return ok; }
  let pdst = null; document.addEventListener('input', (ev) => { if (!S.pages || !ev.isTrusted) return; clearTimeout(pdst); pdst = setTimeout(persistPdf, 1500); }, true);
  window.__origPdfRestoreRec = async function (rec) { try { window.__origDocxDeactivate && await window.__origDocxDeactivate(); } catch (e) {} await window.__origPdfDeactivate(); await loadPdfRecApply(rec); window.__origEnsureHistEntry && window.__origEnsureHistEntry(); };
  window.addEventListener('load', async () => { try { await new Promise(x => setTimeout(x, 400)); if (window.__jisrImportStartedAt || window.__jisrInputSeen) return; if (document.getElementById('origBar') || !window.__origHist) return; let rec = await window.__origHist.get('pdf:cur'); if (!rec || !rec.b64 || (rec.acct && rec.acct !== window.__origHist.acct())) return; if (window.__jisrImportStartedAt || window.__jisrInputSeen) return; const wasOn = rec.on === true; if (!window.__jisrKeepOnceWas) { const ap = await window.__origHist.get('pdf:appr'), b0 = await window.__origHist.get('pdf:base0'); const ok = x => x && x.b64 && x.b64 === rec.b64 && (!x.acct || x.acct === rec.acct); /* identity = the file content itself, not its name */ const pick = ok(ap) ? ap : (ok(b0) ? b0 : null); if (pick && !(window.__jisrImportStartedAt || window.__jisrInputSeen)) { try { await window.__origHist.put('pdf:unsaved', rec); } catch (e) {} rec = pick; window.__origPdfRestoredTo = pick === ap ? 'approved' : 'import'; if (window.__jisrInputSeen) return; try { window.__jisrSettleWindow && window.__jisrSettleWindow(2500); } catch (e) {} await loadPdfRecApply(rec); if (wasOn) { setMode(true); try { applyFields(); } catch (e) {} /* pdf65: re-bind the restored form edits to the original-design view so the preview shows the saved values */ persistPdf(); } return; } } if (window.__jisrImportStartedAt || window.__jisrInputSeen) return; /* pdf68: a skipped pick must not fall through to a load */ await loadPdfRec(rec); if (wasOn) { setMode(true); persistPdf(); } } catch (e) { window.__origPdfErr = String(e); } });
  window.__origPdf = S;
})();
