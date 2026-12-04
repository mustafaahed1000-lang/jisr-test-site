/* Original-design mode for imported .docx (staging). Keeps the uploaded file, renders it with docx-preview,
   patches the original XML when form fields change, exports the patched .docx and a PDF of the same render. */
(function () {
  'use strict';

  /* shared retained-originals store (account-keyed). Retiring an imported document archives it here; only an explicit delete removes it. */
  if (!window.__origHist) {
    const open = () => new Promise((res, rej) => { const r = indexedDB.open('jisr-orig-hist', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction('k', mode); const out = fn(t.objectStore('k')); t.oncomplete = () => res(out && out.result !== undefined ? out.result : undefined); t.onerror = () => rej(t.error); }); };
    const acct = () => { try { return (window.__jisrAcctKey && window.__jisrAcctKey()) || 'guest'; } catch (e) { return 'guest'; } };
    window.__origHist = {
      acct,
      put: (k, v) => tx('readwrite', st => st.put(v, k)).catch(() => {}),
      get: (k) => tx('readonly', st => st.get(k)).catch(() => null),
      del: (k) => tx('readwrite', st => st.delete(k)).catch(() => {}),
      async add(rec) { rec.acct = rec.acct || acct(); rec.at = Date.now(); try { const ex = await this.list(); for (const x of ex) { if (x.rec.kind === rec.kind && x.rec.name === rec.name && ((x.rec.bytes && rec.bytes && x.rec.bytes.byteLength === rec.bytes.byteLength) || (x.rec.b64 && x.rec.b64 === rec.b64))) await this.del(x.key); } } catch (e) {} await this.put('hist-' + rec.at, rec); const l = await this.list(); l.slice(6).forEach(x => this.del(x.key)); },
      async list() { try { const db = await open(); return await new Promise((res) => { const out = []; const rq = db.transaction('k').objectStore('k').openCursor(); rq.onsuccess = () => { const c = rq.result; if (!c) { out.sort((a, b) => b.rec.at - a.rec.at); res(out.filter(x => x.rec.acct === acct()).map(x => ({ key: x.key, rec: x.rec }))); return; } if (String(c.key).startsWith('hist-')) out.push({ key: c.key, rec: c.value }); c.continue(); }; rq.onerror = () => res([]); }); } catch (e) { return []; } }
    };
    window.__origHistUI = async function (bar) {
      return; /* 2026-11-26: the saved-files list UI is hidden at the user's request; stored files in IndexedDB are untouched */
      if (!bar || bar.querySelector('.orig-hist-btn')) return;
      const items = await window.__origHist.list(); if (!items.length) return;
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'orig-hist-btn'; btn.textContent = 'ملفات محفوظة سابقاً (' + items.length + ')';
      btn.style.cssText = 'padding:4px 10px;border-radius:8px;border:1px solid #64748b;background:transparent;color:#fff;cursor:pointer';
      const box = document.createElement('div'); box.style.cssText = 'width:100%;display:none;flex-direction:column;gap:4px'; 
      btn.addEventListener('click', async () => {
        if (box.style.display === 'flex') { box.style.display = 'none'; return; }
        const cur = await window.__origHist.list(); box.textContent = '';
        cur.forEach(({ key, rec }) => { const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;align-items:center';
          const t = document.createElement('span'); t.textContent = (rec.kind === 'pdf' ? 'PDF' : 'Word') + ' - ' + (rec.name || '') + ' - ' + new Date(rec.at).toLocaleString('ar-EG');
          const r = document.createElement('button'); r.type = 'button'; r.textContent = 'استعادة'; r.addEventListener('click', async () => { await window.__origHist.del(key); box.style.display = 'none'; if (rec.kind === 'pdf') await window.__origPdfRestoreRec(rec); else await window.__origDocxRestoreRec(rec); });
          const x = document.createElement('button'); x.type = 'button'; x.textContent = 'حذف'; x.addEventListener('click', async () => { if (!confirm('حذف هذا الملف المحفوظ نهائياً؟')) return; await window.__origHist.del(key); row.remove(); });
          row.append(t, r, x); box.append(row); });
        box.style.display = 'flex';
      });
      bar.append(btn, box);
    };
  }
  /* orig101: the 4 anchored skill boxes are ~1 word wide (beside the bar graphics): only short items go in them, longer items go to the continuation 'More Skills' section instead of wrapping and being cropped */
  const skSplit = all => { const slot = [], rest = []; let acc = 0, full = false; all.forEach(x => { const n = String(x).trim().length + 2; if (!full && slot.length < 4 && String(x).trim().length <= 16) { slot.push(x); acc += n; } else { full = true; rest.push(x); } }); return { slot, rest }; };
  const FIELDS = ['inpName','inpTitle','inpEmail','inpPhone','inpCity','inpLinkedin','inpGithub','inpSummary','inpSchool','inpDegree','inpMajor','inpEduYear','inpGpa','inpTechSkills','inpTools','inpSoftSkills','inpLanguages','inpAchievements','inpCourses'];
  const S = { on: false, bytes: null, name: '', base: {}, photo: null, timer: null, bound: [], unbound: [] };
  const $ = id => document.getElementById(id);
  const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  let libs = null;
  const ensureLibs = () => libs || (libs = load('vendor/jszip.min.js?v=1').then(() => load('vendor/docx-preview.min.js?v=1')));
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const LISTS = ['inpTechSkills','inpTools','inpSoftSkills','inpLanguages','inpAchievements'];
  const REP = ['inp-exp-company','inp-exp-role','inp-exp-city','inp-exp-date','inp-exp-details','inp-proj-name','inp-proj-role','inp-proj-tech','inp-proj-details','inp-cert-name','inp-cert-issuer','inp-cert-year'];
  const splitList = v => (v || '').split(/\s{2,}|\n|•|،|,/).map(x => x.trim()).filter(Boolean);
  const splitLines = v => (v || '').split(/\n/).map(x => x.replace(/^[\s•\-*\u2012-\u2015]+/, '').trim()).filter(Boolean);
  const IDB = { open() { return new Promise((res, rej) => { const r = indexedDB.open('jisr-orig-docx', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
    async put(v, key) { try { const db = await IDB.open(); await new Promise((res, rej) => { const t = db.transaction('k', 'readwrite'); t.objectStore('k').put(v, key || 'cur'); t.oncomplete = res; t.onerror = rej; }); } catch (e) {} },
    async get(key) { try { const db = await IDB.open(); return await new Promise((res, rej) => { const q = db.transaction('k').objectStore('k').get(key || 'cur'); q.onsuccess = () => res(q.result); q.onerror = rej; }); } catch (e) { return null; } } };
  IDB.delKey = async function (key) { try { const db = await IDB.open(); await new Promise((res, rej) => { const t = db.transaction('k', 'readwrite'); t.objectStore('k').delete(key); t.oncomplete = res; t.onerror = rej; }); } catch (e) {} };
  IDB.clear = async function () { try { const db = await IDB.open(); await new Promise((res, rej) => { const t = db.transaction('k', 'readwrite'); t.objectStore('k').delete('cur'); t.oncomplete = res; t.onerror = rej; }); } catch (e) {} };
  /* one authoritative imported document: a new upload of any kind retires the previous Word document (bar, view, stored copy) so two stale modes never coexist */
  async function archiveCur() { if (S.bytes) await window.__origHist.add({ kind: 'docx', form: snap(), name: S.name, bytes: S.bytes, base: S.base, map: S.map || null, photo: S.photo || null }); }
  async function deactivate(noArchive) { if (!noArchive && S.bytes) { try { window.__jisrPrevDocx = Object.assign(rec(), { on: !!S.on }); } catch (e) {} } if (!noArchive) await archiveCur(); S.bytes = null; S.phBase = null; S.base = {}; S.map = null; S.photo = null; S.on = false; S.out = null; S.unbound = []; S.bound = []; const b = document.getElementById('origBar'); if (b) b.remove(); const v = document.getElementById('origDocView'); if (v) v.remove(); const paper = document.getElementById('resumePaper'); if (paper) paper.style.display = ''; return IDB.clear(); }
  async function restoreRec(rec) { await deactivate(); S.bytes = rec.bytes; S.name = rec.name; S.base = rec.base || {}; if (rec.map) S.map = rec.map; else initMap(); S.photo = rec.photo || null; try { window.__origPdfDeactivate && await window.__origPdfDeactivate(); } catch (e) {} ui(); if (rec.form && window.__jisrApplyFormSnapshot) window.__jisrApplyFormSnapshot(rec.form); persist(); setMode(false); ensureHistEntry(); }
  window.__origDocxRestoreRec = restoreRec;
  window.__jisrRestorePrevDocx = async function (rec) { await restoreRec(rec); if (rec && rec.on) { try { setMode(true); } catch (e) {} } }; /* docx76 */
  window.__origDocxDeactivate = deactivate;
  async function ensureHistEntry() { try { { const old0 = document.getElementById('origHistBar'); if (old0) old0.remove(); return; } const old = document.getElementById('origHistBar'); if (old) old.remove(); if (document.getElementById('origBar') || document.getElementById('origPdfBar')) return; const items = await window.__origHist.list(); if (!items.length) return; const pane = document.querySelector('.preview-pane') || document.body; const bar = document.createElement('div'); bar.id = 'origHistBar'; bar.style.cssText = 'padding:8px 12px;background:#0f172a;color:#fff;font:13px Cairo,sans-serif;display:flex;gap:10px;align-items:center;flex-wrap:wrap;direction:rtl'; bar.innerHTML = '<b>ملفات أصلية محفوظة لهذا الحساب</b>'; pane.insertBefore(bar, pane.firstChild); await window.__origHistUI(bar); } catch (e) {} }
  window.__origEnsureHistEntry = ensureHistEntry;
  let pst = null; document.addEventListener('input', (ev) => { if (!S.bytes || !ev.isTrusted) return; clearTimeout(pst); pst = setTimeout(() => { persist(); }, 1500); }, true);
  window.addEventListener('load', () => setTimeout(ensureHistEntry, 3500));
  const snap = () => { try { return window.__jisrFormSnapshot ? window.__jisrFormSnapshot() : null; } catch (e) { return null; } };
  const rec = () => ({ ts: Date.now(), form: snap(), acct: window.__origHist.acct(), bytes: S.bytes, name: S.name, base: S.base, map: S.map || null, photo: S.photo || null, on: S.on });
  const persist = () => IDB.put(rec());
  /* «حفظ واعتماد» freezes the approved copy (bytes + form); a refresh returns to it, never to unsaved edits */
  window.__origDocxApprove = () => (S.bytes ? IDB.put(rec(), 'appr') : Promise.resolve());
  function fieldValues() {
    const o = {};
    FIELDS.forEach(i => { const e = $(i); if (!e) return; const v = (e.value || '').trim(); if (LISTS.includes(i)) splitList(v).forEach((x, j) => { o[i + '~' + j] = x; }); else o[i] = v; });
    REP.forEach(c => document.querySelectorAll('.' + c).forEach((e, i) => {
      const v = (e.value || '').trim(); if (/details$/.test(c)) splitLines(v).forEach((x, j) => { o[c + '#' + i + '~' + j] = x; }); else o[c + '#' + i] = v; }));
    /* docx87: further degrees (cards after the first) and every degree's location are bound like the first degree: old value located once in the source, replaced in place; ambiguous or absent = reported as not placed */
    { const l0 = $('inpEduLoc'); if (l0) o['inp-edu-loc#0'] = (l0.value || '').trim();
      document.querySelectorAll('#eduRepeater .repeater-edu-item').forEach((it, i) => { ['school', 'degree', 'major', 'year', 'gpa', 'loc'].forEach(c => { const e = it.querySelector('.inp-edu-' + c); if (e) o['inp-edu-' + c + '#' + (i + 1)] = (e.value || '').trim(); }); });
      o.__edv = '1'; }
    return o;
  }
  function paraText(p) { return Array.from(p.getElementsByTagNameNS(W, 't')).map(t => t.textContent).join(''); }
  const clean = t => t.replace(/[●○◦]+/g, '').replace(/^[\s•\-*\u2012-\u2015]+/, '').replace(/\s+/g, ' ').trim();
  function replaceNth(doc, oldV, newV, occ, expected) {
    const pc = (window.__pc || {})[oldV] || 0; /* orig134: occurrences are counted on the PRISTINE doc, so an earlier edit that already rewrote one of the look-alike lines cannot make the remaining one look unique */
    const ps = Array.from(doc.getElementsByTagNameNS(W, 'p')); const target = oldV.replace(/\s+/g, ' ').trim();
    let n = 0;
    for (const p of ps) { const ts = Array.from(p.getElementsByTagNameNS(W, 't')); if (!ts.length) continue;
      if (clean(paraText(p)) === target || paraText(p).replace(/\s+/g, '') === target.replace(/\s+/g, '')) { if (n++ === occ) { const t0 = ts.find(t => t.textContent.trim()) || ts[0]; const keep = /^[\s•\-*\u2012-\u2015]+/.exec(paraText(p)); ts.forEach(t => { t.textContent = ''; }); Array.from(p.getElementsByTagNameNS(W, 'br')).forEach(br => { if (!br.getAttributeNS(W, 'type')) br.parentNode.removeChild(br); }); /* orig79: sentences separated by line breaks matched by text only; the old breaks must go with the old text */ t0.textContent = (keep ? keep[0] : '') + newV; return true; } } }
    n = 0;
    /* orig109: the substring fallback may only act when the old value occurs exactly as many times as the source fields that hold it; otherwise the target is ambiguous and the edit is left UNRESOLVED (source kept, field reported as not placed) instead of rewriting another line */
    { let tot = 0; for (const p of ps) { for (const t of Array.from(p.getElementsByTagNameNS(W, 't'))) { if (t.textContent.includes(oldV)) tot++; } } if (expected !== undefined && Math.max(tot, pc) > expected) return false; }
    for (const p of ps) { for (const t of Array.from(p.getElementsByTagNameNS(W, 't'))) { if (t.textContent.includes(oldV)) { if (n++ === occ) { t.textContent = t.textContent.replace(oldV, newV); return true; } } } }
    /* orig118: the old value may span several runs of one line (e.g. 'University' + ' · ' + 'Seattle'): replace inside the joined text of one paragraph, keep what surrounds it, and keep the same ambiguity guard (paragraph-level count) */
    { const hits = ps.filter(p => Array.from(p.getElementsByTagNameNS(W, 't')).map(t => t.textContent).join('').includes(oldV)); if (expected !== undefined && Math.max(hits.length, pc) > expected) return false;
      if (hits[occ]) { const ts = Array.from(hits[occ].getElementsByTagNameNS(W, 't')); const full = ts.map(t => t.textContent).join(''); const st = full.indexOf(oldV), en = st + oldV.length; let pos = 0, done = false;
        ts.forEach(t => { const a = pos, b = pos + t.textContent.length; pos = b; if (b <= st || a >= en) return; const txt = t.textContent; const from = Math.max(st, a) - a, to = Math.min(en, b) - a; t.textContent = txt.slice(0, from) + (!done ? newV : '') + txt.slice(to); t.setAttribute('xml:space', 'preserve'); done = true; }); return done; } }
    return false;
  }
  /* orig120: single education fields (year/school/degree/major) whose old value also appears elsewhere (e.g. '2019' in an experience date): use the education line itself as the anchor, i.e. the one paragraph that holds this value AND another education field's old value. Exactly one such paragraph, else unresolved. */
  function replaceInEdu(doc, BASE, k, oldV, newV) {
    try {
      const EDU = ['inpEduYear', 'inpSchool', 'inpDegree', 'inpMajor']; if (!EDU.includes(k) || !oldV) return false;
      const others = EDU.filter(j => j !== k && BASE[j] && BASE[j].length >= 4 && BASE[j] !== oldV).map(j => BASE[j].replace(/\s+/g, ''));
      const ps = Array.from(doc.getElementsByTagNameNS(W, 'p')).filter(p => { const t = paraText(p).replace(/\s+/g, ''); return t.includes(oldV.replace(/\s+/g, '')) && others.some(o => t.includes(o)); });
      const P0 = window.__eduP && window.__eduP[k]; const tgt = (P0 && P0.parentNode) ? P0 : (ps.length === 1 ? ps[0] : null); if (!tgt) return false;
      if (k === 'inpEduYear' && newV && paraText(tgt).includes(newV) && !paraText(tgt).includes(oldV)) return true; /* the line already carries the year the user typed (e.g. inside his own date range) */
      const ts = Array.from(tgt.getElementsByTagNameNS(W, 't')); const full = ts.map(t => t.textContent).join(''); const st = full.indexOf(oldV); if (st < 0 || full.indexOf(oldV, st + 1) >= 0) return false; const en = st + oldV.length; let pos = 0, done = false;
      ts.forEach(t => { const a = pos, b = pos + t.textContent.length; pos = b; if (b <= st || a >= en) return; const txt = t.textContent; const from = Math.max(st, a) - a, to = Math.min(en, b) - a; t.textContent = txt.slice(0, from) + (!done ? newV : '') + txt.slice(to); t.setAttribute('xml:space', 'preserve'); done = true; }); return done;
    } catch (e) { return false; }
  }
  /* orig121: education anchors are located on the PRISTINE document before any edit runs (immutable source identity), so editing school/degree first cannot remove the anchor of a later year edit */
  function precomputeEduAnchors(doc, BASE) {
    window.__eduP = {};
    ['inpEduYear', 'inpSchool', 'inpDegree', 'inpMajor'].forEach(k => { const oldV = BASE[k]; if (!oldV) return;
      const others = ['inpEduYear', 'inpSchool', 'inpDegree', 'inpMajor'].filter(j => j !== k && BASE[j] && BASE[j].length >= 4 && BASE[j] !== oldV).map(j => BASE[j].replace(/\s+/g, ''));
      const ps = Array.from(doc.getElementsByTagNameNS(W, 'p')).filter(p => { const t = paraText(p).replace(/\s+/g, ''); return t.includes(oldV.replace(/\s+/g, '')) && others.some(o => t.includes(o)); });
      if (ps.length === 1) { window.__eduP[k] = ps[0]; return; }
      /* orig123: no unique line holds this value together with another education field: take the unique line that STARTS with the value (the entry's own heading line); summary/course sentences that merely mention it do not start with it */
      if (k === 'inpEduYear') return; const nv = oldV.replace(/\s+/g, ' ').trim(); const st = Array.from(doc.getElementsByTagNameNS(W, 'p')).filter(p => paraText(p).replace(/\s+/g, ' ').trim().startsWith(nv));
      if (st.length === 1) window.__eduP[k] = st[0]; });
  }
  /* orig122: a field whose source text ends with a date range (the parser sometimes folds "September 2014 - June 2018" into Degree) must not take the dates with it: only the head is replaced, the date tail stays in the file. If the user's new text still ends with the same tail it is not duplicated. */
  const DATE_TAIL = /\s+((?:[A-Za-z]{3,9}\.?\s+)?\d{4}\s*[\u2013\u2014-]\s*(?:(?:[A-Za-z]{3,9}\.?\s+)?\d{4}|Present|Current))$/i;
  function replaceHeadKeepTail(doc, k, oldV, newV) {
    try {
      if (/^inp-/.test(k) || !oldV) return null; const m = DATE_TAIL.exec(oldV); if (!m) return null; const tail = m[1]; const head = oldV.slice(0, m.index); if (!head.trim()) return null;
      const nrm = x => x.replace(/\s+/g, ''); const ps = Array.from(doc.getElementsByTagNameNS(W, 'p')).filter(p => nrm(paraText(p)).includes(nrm(oldV))); if (ps.length !== 1) return null;
      const nn = newV.replace(/\s+/g, ' ').trim(); const mn = DATE_TAIL.exec(nn); const ntail = mn ? mn[1] : null; /* the user typed a date range of his own: head AND tail are replaced, one each; otherwise the source tail stays */
      const nh = mn ? nn.slice(0, mn.index).trim() : newV;
      const ts = Array.from(ps[0].getElementsByTagNameNS(W, 't')); const full = ts.map(t => t.textContent).join(''); const st = full.indexOf(head); if (st < 0) return false; const en = st + head.length; let pos = 0, done = false;
      ts.forEach(t => { const a = pos, b = pos + t.textContent.length; pos = b; if (b <= st || a >= en) return; const txt = t.textContent; const from = Math.max(st, a) - a, to = Math.min(en, b) - a; t.textContent = txt.slice(0, from) + (!done ? nh : '') + txt.slice(to); t.setAttribute('xml:space', 'preserve'); done = true; });
      if (done && ntail && ntail !== tail) { const ts2 = Array.from(ps[0].getElementsByTagNameNS(W, 't')); const full2 = ts2.map(t => t.textContent).join(''); const st2 = full2.lastIndexOf(tail); if (st2 < 0) return false; const en2 = st2 + tail.length; let p2 = 0, d2 = false; ts2.forEach(t => { const a = p2, b = p2 + t.textContent.length; p2 = b; if (b <= st2 || a >= en2) return; const txt = t.textContent; const from = Math.max(st2, a) - a, to = Math.min(en2, b) - a; t.textContent = txt.slice(0, from) + (!d2 ? ntail : '') + txt.slice(to); t.setAttribute('xml:space', 'preserve'); d2 = true; }); if (!d2) return false; }
      return done;
    } catch (e) { return null; }
  }
  /* orig108: an entry field (company/role/city of a card) is replaced inside the header line of ITS OWN entry: candidates are the lines holding the old value plus the entry's other header values; among look-alike entries the n-th identical entry takes the n-th candidate. This stops "Product Manager" in a second entry from rewriting the first match in the document (e.g. the page title). Falls back to the old search when no such line exists. */
  /* orig126: entry header paragraphs are found once on the pristine doc (immutable source identities), so edits made earlier in the same export can never hide a later entry's header */
  /* orig137: experience-entry binding uses ONLY the parser's source coordinates, bound to this exact file by its SHA-1. Missing, stale (hash differs: restored/reloaded/altered file) or unresolvable coordinates are never replaced by a text search: the file is re-parsed on the server and re-bound; when that is not possible the entry's fields stay UNPLACED (the values remain in the form). Form rows are matched to parsed entries by value (nth identical row = nth identical entry), not by index, so reordered/deleted/added rows cannot shift the target. Entries must follow each other in document order. */
  async function sha1hex(buf) { const u = buf instanceof ArrayBuffer ? buf : (buf && buf.buffer ? buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) : buf); const h = await crypto.subtle.digest('SHA-1', u); return Array.from(new Uint8Array(h)).map(x => x.toString(16).padStart(2, '0')).join(''); }
  async function ensureProv() {
    window.__provState = 'none';
    try {
      const h = await sha1hex(S.bytes); const P = window.__jisrProv;
      if (P && P.sha1 === h && Array.isArray(P.expSrc) && Array.isArray(P.exp)) { window.__provState = 'ok'; window.__provHow = 'import'; return; }
      let bin = ''; const u8 = new Uint8Array(S.bytes instanceof ArrayBuffer ? S.bytes : S.bytes.buffer); for (let i = 0; i < u8.length; i += 32768) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
      const resp = await fetch('/api/cv/extract-file', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: (S.name || 'cv') + '.docx', fileData: btoa(bin) }) });
      const j = await resp.json().catch(() => null);
      if (j && j.success && j._docxProv && j._docxProv.sha1 === h && Array.isArray(j.expSrc)) { window.__jisrProv = { expSrc: j.expSrc, exp: ((j.data && j.data.experience) || []).map(e => ({ company: e.company || '', role: e.role || '', city: e.city || '', date: e.date || '' })), sha1: h, size: u8.length }; window.__provState = 'ok'; window.__provHow = 'reparse'; return; }
      window.__provState = 'unavailable';
    } catch (e) { window.__provState = 'unavailable'; }
  }
  function applyProvAnchors(doc, BASE) {
    window.__entFail = {}; window.__provN = 0; window.__entFailWhy = {};
    const F = ['company', 'role', 'city', 'date'];
    const rows = []; for (let j = 0; j < 60; j++) { if (!F.some(f => BASE['inp-exp-' + f + '#' + j])) break; rows.push(j); }
    const fail = (j, why) => { window.__entFail[j] = true; window.__entFailWhy[j] = why; };
    try {
      const P = window.__jisrProv;
      if (window.__provState !== 'ok' || !P) { rows.forEach(j => fail(j, 'no-valid-provenance')); return; }
      const norm = x => String(x || '').replace(/[\u2060\ufeff]/g, '').replace(/[\s\u00a0]+/g, ' ').trim();
      const ps = Array.from(doc.getElementsByTagNameNS(W, 'p'));
      const key = (r) => F.map(f => norm(r[f])).join('\u0001');
      /* identity of a form row = its BASE row id (S.map: current row -> imported row, persisted); imported row -> parsed entry is fixed once, in imported order (nth identical imported row = nth identical entry) */
      const nB = baseCount(S.base, 'inp-exp-company'); const seenK = {}; const res = {}; let lastMax = -1;
      for (let b = 0; b < nB; b++) {
        const kk = key(F.reduce((a, f) => (a[f] = S.base['inp-exp-' + f + '#' + b], a), {})); const nth = (seenK[kk] = (seenK[kk] === undefined ? 0 : seenK[kk] + 1));
        if (!F.some(f => S.base['inp-exp-' + f + '#' + b])) continue;
        const idx = []; P.exp.forEach((pe, i) => { if (key(pe) === kk) idx.push(i); });
        const i = idx[nth]; const se = i === undefined ? null : P.expSrc[i];
        if (!se || !se.dfields) { res[b] = { why: 'no-matching-parsed-entry' }; continue; }
        const set = new Set(); let bad = false;
        F.forEach(f => { const v = norm(S.base['inp-exp-' + f + '#' + b]), src = se.dfields[f]; if (!v) return; if (!src) { bad = true; return; }
          const hit = src.filter(t => t[0] === 'word/document.xml' && ps[t[1]] && norm(paraText(ps[t[1]])).includes(v)); if (!hit.length) { bad = true; return; } hit.forEach(t => set.add(ps[t[1]])); });
        if (bad) { res[b] = { why: 'coordinate-does-not-hold-value' }; continue; }
        const arr = Array.from(set).sort((x, y) => ps.indexOf(x) - ps.indexOf(y)); if (!arr.length) { res[b] = { why: 'no-paragraph' }; continue; }
        const mn = ps.indexOf(arr[0]), mx = ps.indexOf(arr[arr.length - 1]);
        if (mn <= lastMax) { res[b] = { why: 'entry-out-of-document-order' }; continue; } lastMax = mx;
        res[b] = { anchor: arr.length === 1 ? arr[0] : arr };
      }
      const mp = (S.map && S.map['inp-exp-company']) || null;
      rows.forEach(j => { const b = mp ? mp[j] : j; const r = (b === null || b === undefined) ? null : res[b];
        if (!r) { fail(j, 'row-has-no-imported-source'); return; }
        if (!r.anchor) { fail(j, r.why); return; }
        window.__entP['inp-exp-' + j] = r.anchor; window.__provN++; });
    } catch (e) { rows.forEach(j => fail(j, 'exception')); }
  }
  function precomputeEntryAnchors(doc, BASE) {
    window.__entP = {};
    try {
      const norm = x => String(x || '').replace(/\s+/g, ' ').trim();
      const ps = Array.from(doc.getElementsByTagNameNS(W, 'p'));
      ['inp-exp-', 'inp-proj-', 'inp-cert-'].forEach(pre => {
        let from = 0;
        for (let j = 0; j < 40; j++) {
          const vals = ['company', 'name', 'role', 'city', 'issuer'].map(x => norm(BASE[pre + x + '#' + j])).filter(Boolean); if (!vals.length) break;
          let hit = -1, span = 1; const _dt = norm(BASE[pre + 'date#' + j]); const _lim = vals.reduce((a, v) => a + v.length, 0) * 3 + _dt.length + 40; /* orig135: an entry header holds its date and is a short line: a long paragraph (e.g. the summary) that merely mentions the role text is never the header */
          if (_dt) { for (let q = from; q < ps.length; q++) { const t = norm(paraText(ps[q])); if (vals.every(v => t.includes(v)) && t.includes(_dt)) { hit = q; break; } } }
          if (hit < 0) { for (let q = from; q < ps.length; q++) { const t = norm(paraText(ps[q])); if (t.length <= _lim && vals.every(v => t.includes(v))) { hit = q; break; } } }
          /* orig127: an entry header may span two consecutive lines ('Role | dates' then 'Company | City'): the pair holds all of the entry's values */
          if (hit < 0) { for (let q = from; q + 1 < ps.length; q++) { const t1 = norm(paraText(ps[q])), t2 = norm(paraText(ps[q + 1])); if (t1 && t2 && vals.every(v => (t1 + ' ' + t2).includes(v)) && vals.some(v => t1.includes(v)) && vals.some(v => t2.includes(v))) { hit = q; span = 2; break; } } }
          if (hit < 0) break; window.__entP[pre + j] = span === 2 ? [ps[hit], ps[hit + 1]] : ps[hit]; from = hit + span;
        }
      });
    } catch (e) {}
  }
  /* orig129: contact values (email/phone/linkedin) that also occur in other lines (e.g. reference entries with their own placeholder phone/email) are anchored on the pristine doc: the paragraph that holds this value together with the most other contact values is the contact line; a tie means no anchor (edit stays unplaced) */
  const CONTACT_KEYS = ['inpEmail', 'inpPhone', 'inpLinkedin', 'inpCity'];
  function precomputeContactAnchors(doc, BASE) {
    window.__conP = {};
    try {
      const nrm = x => String(x || '').replace(/\s+/g, '');
      const vals = CONTACT_KEYS.map(k => nrm(BASE[k])).filter(Boolean);
      const ps = Array.from(doc.getElementsByTagNameNS(W, 'p'));
      CONTACT_KEYS.forEach(k => { const isPh = k === 'inpPhone'; const nk = isPh ? (x => String(x || '').replace(/\D+/g, '')) : nrm; const ov = nk(BASE[k]); if (!ov) return;
        const c = ps.map(p => ({ p, t: nk(paraText(p)), t0: nrm(paraText(p)) })).filter(x => x.t.includes(ov)).map(x => ({ p: x.p, sc: vals.filter(v => x.t0.includes(v)).length }));
        if (c.length < 2) return; const mx = Math.max(...c.map(x => x.sc)); const top = c.filter(x => x.sc === mx);
        if (top.length === 1 && mx >= 2) { window.__conP[k] = top[0].p; return; }
        /* orig131: a sidebar contact block puts the value in its own line right under its label ('Phone' / '(123) 456-7890'): the unique candidate whose previous non-empty line is such a label is the contact line */
        const LBL = /^(?:phone|tel|telephone|mobile|cell|email|e-mail|mail|linkedin|city|address|location|هاتف|الهاتف|جوال|الجوال|بريد|البريد|البريد الإلكتروني|لينكدإن|المدينة|العنوان)\s*:?$/i;
        const lab = c.filter(x => { const i = ps.indexOf(x.p); for (let q = i - 1; q >= 0; q--) { const t = paraText(ps[q]).replace(/\s+/g, ' ').trim(); if (!t) continue; return LBL.test(t); } return false; });
        if (lab.length === 1) window.__conP[k] = lab[0].p; });
    } catch (e) {}
  }
  function replaceInPara(p, oldV, newV) {
    const ts = Array.from(p.getElementsByTagNameNS(W, 't')); const full = ts.map(t => t.textContent).join('');
    /* a phone the parser re-spaced ('(123) 4567890' for '(123) 456-7890'): when the whole line is that phone (same digits), the line's text is replaced as one */
    if (full.indexOf(oldV) < 0 && /\d/.test(oldV) && full.replace(/\D+/g, '') === oldV.replace(/\D+/g, '') && full.replace(/[\d\s()+\-.]/g, '') === '') { let first = true; ts.forEach(t => { if (first && t.textContent.trim()) { t.textContent = newV; first = false; } else t.textContent = ''; }); return !first; }
    const st = full.indexOf(oldV); if (st < 0) return false; const en = st + oldV.length; let pos = 0, done = false;
    ts.forEach(t => { const a = pos, b = pos + t.textContent.length; pos = b; if (b <= st || a >= en) return; const txt = t.textContent; const from = Math.max(st, a) - a, to = Math.min(en, b) - a; t.textContent = txt.slice(0, from) + (!done ? newV : '') + txt.slice(to); done = true; if (/^\s|\s$/.test(t.textContent)) t.setAttribute('xml:space', 'preserve'); });
    return done;
  }
  /* orig133: an entry date whose source text uses non-breaking spaces and word joiners around the dash ('06/2025 NBSP WJ-WJ NBSP 09/2025') is matched tolerant of those characters inside the entry's own header paragraph(s) */
  function replaceDateInEntry(k, oldV, newV) {
    try {
      const m = k.match(/^inp-exp-date#(\d+)$/); if (!m || !oldV) return false; const P = (window.__entP || {})['inp-exp-' + m[1]]; if (!P) return false;
      const ws = '[\\s\\u00a0\\u2060]*'; const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(String(oldV).trim().split(/\s*[\u2013\u2014-]\s*/).map(part => part.split(/\s+/).map(esc).join(ws)).join(ws + '[\\u2013\\u2014-]' + ws));
      for (const p of (Array.isArray(P) ? P : [P])) {
        const ts = Array.from(p.getElementsByTagNameNS(W, 't')); const full = ts.map(t => t.textContent).join(''); const mm = re.exec(full); if (!mm) continue;
        const st = mm.index, en = st + mm[0].length; let pos = 0, done = false;
        ts.forEach(t => { const a = pos, b = pos + t.textContent.length; pos = b; if (b <= st || a >= en) return; const txt = t.textContent; const from = Math.max(st, a) - a, to = Math.min(en, b) - a; t.textContent = txt.slice(0, from) + (!done ? newV : '') + txt.slice(to); done = true; });
        if (done) return true;
      }
      return false;
    } catch (e) { return false; }
  }
  function replaceInEntry(doc, BASE, k, oldV, newV) {
    try {
      const m = k.match(/^(inp-(?:exp|proj|cert)-)([a-z]+)#(\d+)$/); if (!m) return false;
      const pre = m[1], fld = m[2], i = +m[3]; if (!['company', 'role', 'city', 'name', 'issuer'].includes(fld)) return false;
      const fields = ['company', 'name', 'role', 'city', 'issuer'].filter(x => x !== fld && BASE[pre + x + '#' + i]);
      const norm = x => String(x || '').replace(/\s+/g, ' ').trim();
      const anchors = fields.map(x => norm(BASE[pre + x + '#' + i]));
      const ps = Array.from(doc.getElementsByTagNameNS(W, 'p')); const ov = norm(oldV); if (!ov) return false;
      /* the entry's header line = found in entry order: entry j is the first line after entry j-1's header that holds ALL of entry j's own header values (company/name, role, city/issuer) */
      let from = 0, p = null;
      const _pre = (window.__entP || {})[pre + i];
      if (Array.isArray(_pre)) { for (const pp of _pre) { if (!norm(paraText(pp)).includes(ov)) continue; for (const t of Array.from(pp.getElementsByTagNameNS(W, 't'))) { if (t.textContent.includes(oldV)) { t.textContent = t.textContent.replace(oldV, newV); return true; } } } return false; }
      if (_pre) { p = _pre; } else
      for (let j = 0; j <= i; j++) {
        const vals = ['company', 'name', 'role', 'city', 'issuer'].map(x => norm(BASE[pre + x + '#' + j])).filter(Boolean); if (!vals.length) return false;
        let hit = -1; for (let q = from; q < ps.length; q++) { const t = norm(paraText(ps[q])); if (vals.every(v => t.includes(v))) { hit = q; break; } }
        if (hit < 0) return false; if (j === i) p = ps[hit]; from = hit + 1;
      }
      if (!p || !norm(paraText(p)).includes(ov)) return false;
      for (const t of Array.from(p.getElementsByTagNameNS(W, 't'))) { if (t.textContent.includes(oldV)) { t.textContent = t.textContent.replace(oldV, newV); return true; } }
      return false;
    } catch (e) { return false; }
  }
  function findPara(doc, oldV, occ) {
    const ps = Array.from(doc.getElementsByTagNameNS(W, 'p')); const target = oldV.replace(/\s+/g, ' ').trim(); let n = 0;
    for (const p of ps) { if (!p.getElementsByTagNameNS(W, 't').length) continue; if (clean(paraText(p)) === target && n++ === occ) return p; }
    return null;
  }
  const GROUPS = { 'inp-exp-company': ['inp-exp-company','inp-exp-role','inp-exp-city','inp-exp-date','inp-exp-details'], 'inp-proj-name': ['inp-proj-name','inp-proj-role','inp-proj-tech','inp-proj-details'], 'inp-cert-name': ['inp-cert-name','inp-cert-issuer','inp-cert-year'] };
  const pElems = (el) => Array.from(el.getElementsByTagNameNS(W, 'p'));
  function anc(el, name) { let n = el.parentNode; while (n && n.localName !== name) n = n.parentNode; return n; }
  const isBulletP = p => !!p.getElementsByTagNameNS(W, 'numPr').length || /list|bullet|num/i.test(((p.getElementsByTagNameNS(W, 'pStyle')[0]) || { getAttributeNS: () => '' }).getAttributeNS(W, 'val') || '') || /^[\s]*[•\-*\u2022\u2012-\u2015]/.test(paraText(p));
  // one entry = one table row, or a header paragraph plus the bullet paragraphs after it
  function findUnits(doc, base, head) {
    const idx = Object.keys(base).filter(k => k.startsWith(head + '#') && !k.includes('~')).map(k => +k.split('#')[1]).sort((a, b) => a - b);
    if (!idx.length) return null;
    const ps = Array.from(doc.getElementsByTagNameNS(W, 'p')); let from = 0; const heads = [];
    for (const i of idx) {
      const v = (base[head + '#' + i] || '').replace(/\s+/g, ' ').trim(); if (!v) return null;
      const role = (base[head.replace(/company$|name$/, 'role') + '#' + i] || '').replace(/\s+/g, ' ').trim();
      let hit = -1;
      for (let q = from; q < ps.length; q++) { const t = paraText(ps[q]).replace(/\s+/g, ' '); if (t.includes(v) && (!role || t.includes(role) || head !== 'inp-exp-company' || (() => { let pv = ps[q].previousSibling; while (pv && pv.nodeType !== 1) pv = pv.previousSibling; return !!(pv && pv.localName === 'p' && paraText(pv).replace(/\s+/g, ' ').includes(role)); })())) { hit = q; break; } /* docx80: the role may sit on the line directly above the company line */
      }
      if (hit < 0) { for (let q = from; q < ps.length; q++) { const t = paraText(ps[q]).replace(/\s+/g, ' '); if (t.includes(v)) { hit = q; break; } } }
      if (hit < 0) return null; heads.push(ps[hit]); heads.roleOf = heads.roleOf || []; heads.roleOf.push(role); from = hit + 1;
    }
    const trs = heads.map(h => anc(h, 'tr'));
    if (trs.every(Boolean) && new Set(trs).size === trs.length && trs.every(t => t.parentNode === trs[0].parentNode)) return trs;
    // project cards laid out as cells of one row: each entry is a cell, the row is re-divided after adding or deleting
    const tcs = heads.map(h => anc(h, 'tc'));
    if (tcs.every(Boolean) && new Set(tcs).size === tcs.length && tcs.every(t => t.parentNode === tcs[0].parentNode)) return tcs;
    // card layout: each entry is its own small table (plus the empty spacer paragraphs after it)
    const tbs = heads.map(h => anc(h, 'tbl'));
    if (tbs.every(Boolean) && new Set(tbs).size === tbs.length && tbs.every(t => t.parentNode === tbs[0].parentNode) && tbs.every(t => !t.getElementsByTagNameNS(W, 'tbl').length)) {
      return tbs.map(t => { const u = [t]; let n = t.nextSibling, c = 0; while (n && c < 2) { if (n.nodeType === 1) { if (n.localName === 'p' && !paraText(n).trim() && !n.getElementsByTagNameNS(W, 'drawing').length) { u.push(n); c++; } else break; } n = n.nextSibling; } return u; });
    }
    const units = [];
    for (const h of heads) {
      if (anc(h, 'tc') && !(heads.every(x => x.parentNode === heads[0].parentNode && anc(x, 'tc') === anc(heads[0], 'tc')) && !anc(heads[0], 'tc').getElementsByTagNameNS(W, 'tbl').length)) return null; /* docx80: entries that all sit in ONE cell of a page-layout table (a two-column CV) are units inside that cell, like paragraphs in the body; any other header-in-cell shape stays unsupported */
      const u = [h]; let n = h.nextSibling;
      /* orig139: 'Role + dates' printed on its own line directly ABOVE the 'Company, City' line belongs to the same entry: deleting or cloning the entry must take that line with it, never leave an orphan header */
      { const _r = (heads.roleOf || [])[heads.indexOf(h)]; let pv = h.previousSibling; while (pv && pv.nodeType !== 1) pv = pv.previousSibling;
        if (_r && head === 'inp-exp-company' && pv && pv.localName === 'p' && !heads.includes(pv) && !isBulletP(pv) && paraText(pv).replace(/\s+/g, ' ').includes(_r) && !paraText(h).replace(/\s+/g, ' ').includes(_r)) u.unshift(pv); }
      while (n) { if (n.nodeType === 1) { if (n.localName === 'p' && isBulletP(n) && !heads.includes(n)) u.push(n); else break; } n = n.nextSibling; }
      units.push(u);
    }
    /* docx76: an entry owns everything up to the next entry (plain-paragraph details, sub-labels), so deleting or cloning it never leaves its details under the neighbour. The last entry extends only over paragraphs whose style is one the earlier entries' bodies use; any other paragraph (a section heading) ends it. Anything unclear leaves the unit as before. */
    try { if (units.length > 1 && (head === 'inp-exp-company' || head === 'inp-proj-name')) {
      const sty = p => { const e = p.getElementsByTagNameNS(W, 'pStyle')[0]; return e ? (e.getAttributeNS(W, 'val') || '') : ''; };
      const allowed = new Set();
      for (let i = 0; i < units.length - 1; i++) { const u = units[i]; const hp = u.indexOf(heads[i]); const lastE = u[u.length - 1]; let n = lastE.nextSibling; const stop = units[i + 1][0]; const add = []; while (n && n !== stop) { if (n.nodeType === 1) add.push(n); n = n.nextSibling; }
        if (n !== stop) continue; if (add.some(x => x.localName !== 'p' || x.getElementsByTagNameNS(W, 'sectPr').length || x.getElementsByTagNameNS(W, 'drawing').length)) continue;
        add.forEach(x => { u.push(x); }); u.slice(hp + 1).forEach(x => { if (x.localName === 'p' && paraText(x).trim()) allowed.add(sty(x)); }); }
      if (allowed.size) { const u = units[units.length - 1]; let n = u[u.length - 1].nextSibling; const keep = []; while (n) { if (n.nodeType === 1) { if (n.localName === 'p' && paraText(n).trim() && allowed.has(sty(n)) && !n.getElementsByTagNameNS(W, 'sectPr').length && !heads.includes(n)) keep.push(n); else break; } n = n.nextSibling; } keep.forEach(x => u.push(x)); }
    } } catch (e) {}
    /* docx77: the last (or only) entry whose unit holds no bullet yet: up to 2 plain lines (a date line, a summary line) that sit directly above the entry's bullet paragraphs belong to it. Nothing extends over a heading-looking paragraph (border, outline level, heading style, larger text), and if no bullet follows within that shape the unit stays as it was. */
    try { if ((head === 'inp-exp-company' || head === 'inp-proj-name') && units.length) { const u = units[units.length - 1]; const hd = heads[heads.length - 1];
      if (!u.some(x => x !== hd && x.localName === 'p' && isBulletP(x)) && u.every(x => x.localName === 'p')) {
        const szOf = q => Math.max(0, ...Array.from(q.getElementsByTagNameNS(W, 'sz')).map(z => +z.getAttributeNS(W, 'val') || 0));
        const headish = q => q.getElementsByTagNameNS(W, 'pBdr').length || q.getElementsByTagNameNS(W, 'outlineLvl').length || /head|title|عنوان/i.test(((q.getElementsByTagNameNS(W, 'pStyle')[0]) || { getAttributeNS: () => '' }).getAttributeNS(W, 'val') || '') || szOf(q) > szOf(hd);
        const pre = []; const bl = []; let n = u[u.length - 1].nextSibling; let okk = true;
        while (n) { if (n.nodeType === 1) { if (n.localName !== 'p' || n.getElementsByTagNameNS(W, 'sectPr').length || n.getElementsByTagNameNS(W, 'drawing').length) break; if (isBulletP(n)) { if (headish(n)) break; bl.push(n); } else if (!bl.length && pre.length < 2 && paraText(n).trim() && !headish(n)) pre.push(n); else break; } n = n.nextSibling; }
        if (bl.length) pre.concat(bl).forEach(x => u.push(x));
      } } } catch (e) {}
    return units;
  }
  const baseCount = (base, h) => Object.keys(base).filter(k => k.startsWith(h + '#') && !k.includes('~')).length;
  const newEntryKey = (base, k) => { const m = /^(inp-(?:exp|proj|cert)-[a-z]+)#(\d+)/.exec(k); if (!m) return false; const h = Object.keys(GROUPS).find(g => GROUPS[g].includes(m[1])); const mp = S.map && S.map[h]; return !!h && !!mp && mp[+m[2]] === null; };
  function effectiveBase() { const out = {}; Object.keys(S.base).forEach(k => { const m = /^(inp-(?:exp|proj|cert)-[a-z]+)#(\d+)(.*)$/.exec(k); if (!m) { out[k] = S.base[k]; return; } const h = Object.keys(GROUPS).find(g => GROUPS[g].includes(m[1])); const mp = S.map && S.map[h]; if (!mp) { out[k] = S.base[k]; return; } const p = mp.indexOf(+m[2]); if (p >= 0) out[m[1] + '#' + p + m[3]] = S.base[k]; }); return out; }
  function initMap() { S.map = {}; Object.keys(GROUPS).forEach(h => { S.map[h] = Array.from({ length: baseCount(S.base, h) }, (_, i) => i); }); }
  function equalizeRow(tr, total) {
    const tcs = Array.from(tr.childNodes).filter(n => n.localName === 'tc'); if (!tcs.length) return;
    const wOf = tc => { const w = Array.from(tc.getElementsByTagNameNS(W, 'tcW'))[0]; return w ? +w.getAttributeNS(W, 'w') || 0 : 0; };
    total = total || tcs.reduce((s, tc) => s + wOf(tc), 0);
    const each = Math.floor(total / tcs.length);
    tcs.forEach(tc => { const w = Array.from(tc.getElementsByTagNameNS(W, 'tcW'))[0]; if (w) { w.setAttributeNS(W, 'w:w', String(each)); w.setAttributeNS(W, 'w:type', 'dxa'); } });
    const tbl = anc(tr, 'tbl'); const grid = tbl && Array.from(tbl.childNodes).find(n => n.localName === 'tblGrid');
    if (grid) { while (grid.firstChild) grid.removeChild(grid.firstChild); tcs.forEach(() => { const g = grid.ownerDocument.createElementNS(W, 'w:gridCol'); g.setAttributeNS(W, 'w:w', String(each)); grid.appendChild(g); }); }
  }
  const unitEls = u => Array.isArray(u) ? u : [u];
  /* docx73: a bullet whose first run holds only the dash/bullet prefix (own colour) keeps that run; the text goes into the body run that follows, so edited/new bullet text takes the body style, not the prefix accent */
  /* docx74: a cloned paragraph must not repeat its source's w14:paraId (duplicate ids can make Word offer a repair): drop the id attributes on every repeat */
  function markArabicRuns(d) { try { /* docx82: a run holding mostly Arabic letters gets run-level complex-script formatting (w:rtl, cs font, szCs/bCs/iCs) like Word does for Arabic text; paragraph direction and the text itself are untouched */ const AR = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g, LAT = /[A-Za-z]/g; Array.from(d.getElementsByTagNameNS(W, 'r')).forEach(r => { const txt = Array.from(r.getElementsByTagNameNS(W, 't')).map(t => t.textContent).join(''); const na = (txt.match(AR) || []).length; if (!na || na < (txt.match(LAT) || []).length) return; let rp = null; for (const c of Array.from(r.childNodes)) if (c.localName === 'rPr' && c.namespaceURI === W) rp = c; if (!rp) { rp = d.createElementNS(W, 'w:rPr'); r.insertBefore(rp, r.firstChild); } const kid = n => Array.from(rp.childNodes).find(c => c.localName === n && c.namespaceURI === W); if (kid('rtl')) return; const rf = kid('rFonts'); if (rf) { const a = rf.getAttributeNS(W, 'ascii') || rf.getAttributeNS(W, 'hAnsi'); if (a && !rf.getAttributeNS(W, 'cs')) rf.setAttributeNS(W, 'w:cs', a); } const after = (n, node) => { const x = kid(n); if (x && x.nextSibling) rp.insertBefore(node, x.nextSibling); else if (x) rp.appendChild(node); }; const sz = kid('sz'); if (sz && !kid('szCs')) { const e = d.createElementNS(W, 'w:szCs'); e.setAttributeNS(W, 'w:val', sz.getAttributeNS(W, 'val')); after('sz', e); } const b = kid('b'); if (b && !kid('bCs')) { const e = d.createElementNS(W, 'w:bCs'); if (b.getAttributeNS(W, 'val')) e.setAttributeNS(W, 'w:val', b.getAttributeNS(W, 'val')); after('b', e); } const it = kid('i'); if (it && !kid('iCs')) { const e = d.createElementNS(W, 'w:iCs'); if (it.getAttributeNS(W, 'val')) e.setAttributeNS(W, 'w:val', it.getAttributeNS(W, 'val')); after('i', e); } const rtl = d.createElementNS(W, 'w:rtl'); const before = ['cs', 'em', 'lang', 'eastAsianLayout', 'specVanish', 'oMath'].map(kid).find(Boolean); if (before) rp.insertBefore(rtl, before); else rp.appendChild(rtl); }); } catch (e) {} return d; }
  function dedupParaIds(d) { try { markArabicRuns(d);  const seen = new Set(); Array.from(d.getElementsByTagName('w:p')).forEach(p => { const id = p.getAttribute('w14:paraId'); if (!id) return; if (seen.has(id)) { p.removeAttribute('w14:paraId'); p.removeAttribute('w14:textId'); } else seen.add(id); }); } catch (e) {} return d; }
  /* docx78: the source has no city slot; the city typed for a NEW entry is appended to the entry's company line (the line that carries the company), in the same run style, with the separator that line already uses. No slot, or an unclear line: false, so the export still fails closed. */
  function addCity(els, companyV, city) { try { companyV = String(companyV || '').replace(/\s+/g, ' ').trim(); city = String(city || '').trim(); if (!companyV || !city) return false; const ps = els.flatMap(el => el.localName === 'p' ? [el] : pElems(el)); const hits = ps.filter(q => paraText(q).replace(/\s+/g, ' ').includes(companyV)); if (hits.length !== 1) return false; const q = hits[0]; const ts = Array.from(q.getElementsByTagNameNS(W, 't')).filter(t => t.textContent.length); if (!ts.length) return false; const line = paraText(q); const rtl = q.getElementsByTagNameNS(W, 'bidi').length > 0; const sep = / \| /.test(line) ? ' | ' : (/, /.test(line) ? ', ' : (rtl || /[\u0600-\u06FF]/.test(line) ? '\u060C ' : ' | ')); const last = ts[ts.length - 1]; last.textContent = last.textContent.replace(/\s+$/, '') + sep + city; if (last.setAttribute) last.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve'); return true; } catch (e) { return false; } }
  function fillKeep(ts, newV) { const full = ts.map(t => t.textContent).join(''); const keep = /^[\s\u2022\-*\u2012-\u2015]+/.exec(full); const k = keep ? keep[0] : ''; const i0 = ts.findIndex(t => t.textContent.trim()); if (k && i0 >= 0 && ts[i0].textContent === k && ts.length > i0 + 1) { ts.forEach((t, i) => { if (i !== i0) t.textContent = ''; }); ts[i0].textContent = k; ts[i0 + 1].textContent = newV; return true; } return false; }
  function setText(p, newV) { const ts = Array.from(p.getElementsByTagNameNS(W, 't')); const t0 = ts.find(t => t.textContent.trim()) || ts[0]; if (!t0) return false; if (fillKeep(ts, newV)) return true; const keep = /^[\s•\-*\u2012-\u2015]+/.exec(ts.map(t => t.textContent).join('')); ts.forEach(t => { t.textContent = ''; }); t0.textContent = (keep ? keep[0] : '') + newV; return true; }
  // replace text inside one cloned entry (fields are located by their current wording)
  function addDateTab(els, anchors, text, docx) { try { /* docx83: when the other entries put the date after a TAB on the role line, put a typed date the same way (real w:tab) */ text = String(text || '').trim(); if (!text) return false; const allp = Array.from(docx.getElementsByTagNameNS(W, 'p')); const tabbed = allp.filter(q => q.getElementsByTagNameNS(W, 'tab').length && /\t\s*(?:[A-Za-z]{3,9}\.?\s+)?(?:19|20)\d{2}/.test(Array.from(q.childNodes).map(function f(n) { return n.localName === 'tab' ? '\t' : n.localName === 't' ? n.textContent : Array.from(n.childNodes).map(f).join(''); }).join(''))); if (tabbed.length < 2) return false; const ps = els.flatMap(el => el.localName === 'p' ? [el] : pElems(el)); let q = null; for (const a of anchors) { const av = String(a || '').replace(/\s+/g, ' ').trim(); if (!av) continue; const hits = ps.filter(x => paraText(x).replace(/\s+/g, ' ').includes(av)); if (hits.length === 1) { q = hits[0]; break; } } if (!q) return false; if (q.getElementsByTagNameNS(W, 'tab').length) return false; const runs = Array.from(q.childNodes).filter(n => n.localName === 'r' && n.getElementsByTagNameNS(W, 't').length); if (!runs.length) return false; const r = runs[runs.length - 1]; const r2 = r.cloneNode(true); Array.from(r2.childNodes).forEach(c => { if (c.localName !== 'rPr') r2.removeChild(c); }); r2.appendChild(docx.createElementNS(W, 'w:tab')); const t = docx.createElementNS(W, 'w:t'); t.textContent = text; r2.appendChild(t); r.parentNode.insertBefore(r2, r.nextSibling); return true; } catch (e) { return false; } }
  function addInline(els, anchors, text, before) { try { text = String(text || '').trim(); if (!text) return false; const ps = els.flatMap(el => el.localName === 'p' ? [el] : pElems(el)); let q = null; for (const a of anchors) { const av = String(a || '').replace(/\s+/g, ' ').trim(); if (!av) continue; const hits = ps.filter(x => paraText(x).replace(/\s+/g, ' ').includes(av)); if (hits.length === 1) { q = hits[0]; break; } } if (!q) return false; const ts = Array.from(q.getElementsByTagNameNS(W, 't')).filter(t => t.textContent.length); if (!ts.length) return false; const line = paraText(q); const rtl = q.getElementsByTagNameNS(W, 'bidi').length > 0; const sep = / \| /.test(line) ? ' | ' : (/, /.test(line) ? ', ' : (rtl || /[\u0600-\u06FF]/.test(line) ? '\u060C ' : ' | ')); const t0 = before ? ts[0] : ts[ts.length - 1]; if (before) t0.textContent = text + sep + t0.textContent; else t0.textContent = t0.textContent.replace(/\s+$/, '') + sep + text; if (t0.setAttributeNS) t0.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve'); return true; } catch (e) { return false; } }
  function fillClone(els, oldV, newV) {
    if (oldV === newV) return true; const o = (oldV || '').replace(/\s+/g, ' ').trim(); if (!o) return false;
    /* docx79: the template value can appear on more than one line of the same entry (a role+date line AND a company+date line); every occurrence in the cloned entry is replaced, so no old value is left behind */
    let n = 0;
    for (const el of els) for (const p of (el.localName === 'p' ? [el] : pElems(el))) {
      if (clean(paraText(p)) === o) { if (setText(p, newV)) n++; continue; }
      let hit = false; for (const t of Array.from(p.getElementsByTagNameNS(W, 't'))) if (t.textContent.includes(oldV)) { t.textContent = t.textContent.split(oldV).join(newV); hit = true; }
      if (hit) n++;
    }
    return n > 0;
  }
  const INSERTABLE = k => /^(inp-exp-details|inp-proj-details|inpLanguages|inpAchievements|inpSoftSkills|inpTechSkills|inpTools)/.test(k) && k.includes('~');

  // ---- placeholder-template binding (anchored text boxes). Fills only fields the user changed after import; slot map verified by labelled render (K-index = pair index of txbxContent).
  const PH_FIRST = { 0: 1, 11: 1, 17: 0, 25: 0, 32: 0, 41: 0 };
  function phFill(doc, cur, bound, unbound, xml0) {
    const all = Array.from(doc.getElementsByTagNameNS(W, 'txbxContent'));
    const pristine = Array.from(new DOMParser().parseFromString(xml0, 'application/xml').getElementsByTagNameNS(W, 'txbxContent'));
    if (pristine.length !== all.length) return false;
    if (all.length >= 90 && all.length % 2 === 0) all.forEach((e, i) => { /* orig77: the generic text replacement may already have edited boxes that no slot owns (stray 5th skill under another); every box starts from the source and only the mapped slots below are written */ while (e.firstChild) e.removeChild(e.firstChild); Array.from(pristine[i].childNodes).forEach(c => e.appendChild(doc.importNode(c, true))); });
    window.__phDbg = ['n=' + all.length]; if (all.length < 90 || all.length % 2) return false;
    const txt = e => Array.from(e.getElementsByTagNameNS(W, 't')).map(t => t.textContent).join('|');
    for (let i = 0; i < all.length; i += 2) if (txt(pristine[i]) !== txt(pristine[i + 1])) { const a1 = all[i].getElementsByTagNameNS(W, 'p').length, a2 = all[i + 1].getElementsByTagNameNS(W, 'p').length; if (a1 !== a2) window.__phDbg.push('pairdiff@' + i + ':' + a1 + '/' + a2); }
    const T0 = pristine.map(txt);
    const SIG = { 0: /الشهادة/, 1: /20XX/, 5: /الجامعة/, 6: /الأ/, 9: /^الاسم/, 12: /وظيف/, 15: /00\/00\/0000/, 17: /الشركة|اسم/, 19: /الوظيفة/, 20: /^Xxxx/, 21: /^xxxx/i, 22: /00\/00\/0000/, 25: /اسم/, 26: /الوظيفة/, 27: /الرياضة|وغيرها/, 28: /^xxxx/i, 29: /00\/00\/0000/, 32: /اسم/, 33: /الوظيفة/, 34: /^xxxx/i, 35: /الإنجليزية/, 36: /عربى/, 37: /الأسبانية/, 39: /المدينة/, 40: /00\/00\/0000/, 41: /اسم/, 42: /^Java$/, 43: /^Excel$/, 44: /^Word$/, 45: /^Prezi$/, 46: /^xxxx/i, 47: /الوظيفة/ };
    const jt = k => (T0[2 * k] || '').replace(/\|/g, '').trim();
    if (!Object.keys(SIG).every(k => SIG[k].test(jt(+k)))) { window.__phDbg.push('sig-mismatch:' + Object.keys(SIG).filter(k => !SIG[k].test(jt(+k))).map(k => k + '=' + jt(+k).slice(0, 14)).join(',')); return false; }
    if (!S.phBase) S.phBase = Object.assign({}, S.base || {});
    const B = S.phBase; const ch = k => (cur[k] || '') !== (B[k] || ''); window.__phDbg.push('go', Object.keys(B).length, B.inpName);
    const slots = {}; const put = (k, kind, vals) => { slots[k] = { kind, vals }; };
    const nm = (cur.inpName || '').trim().split(/\s+/); const first = nm[0] || '', last = nm.slice(1).join(' ');
    if (ch('inpName')) { put(6, 'all', [first]); put(9, 'all', [last]); bound.push('inpName'); }
    if (ch('inpTitle')) { put(12, 'all', [cur.inpTitle]); bound.push('inpTitle'); }
    if (ch('inpCity') || ch('inpEmail') || ch('inpPhone')) { put(20, 'all', [ch('inpCity') ? (cur.inpCity || '') : null, ch('inpEmail') ? (cur.inpEmail || '') : null, ch('inpPhone') ? (cur.inpPhone || '') : null]); /* orig125: an unchanged contact field leaves its source line alone (no silent removal of template text) */ bound.push('contact'); }
    if (ch('inpDegree') || ch('inpMajor')) { put(0, 'first', [[cur.inpDegree, cur.inpMajor].filter(Boolean).join(' - ')]); bound.push('inpDegree'); }
    if (ch('inpEduYear')) { put(1, 'all', [cur.inpEduYear]); bound.push('inpEduYear'); }
    if (ch('inpSchool')) { put(5, 'all', [cur.inpSchool]); bound.push('inpSchool'); }
    const J = [{ d: 15, c: 18, co: 17, r: 19, b: 21 }, { d: 22, c: 23, co: 25, r: 26, b: 28 }, { d: 29, c: 30, co: 32, r: 33, b: 34 }, { d: 40, c: 39, co: 41, r: 47, b: 46 }];
    J.forEach((j, i) => {
      if (ch('inp-exp-date#' + i)) put(j.d, 'all', [cur['inp-exp-date#' + i]]);
      if (ch('inp-exp-city#' + i)) put(j.c, 'all', [cur['inp-exp-city#' + i]]);
      if (ch('inp-exp-company#' + i)) put(j.co, 'all', [cur['inp-exp-company#' + i]]);
      if (ch('inp-exp-role#' + i)) put(j.r, 'all', [cur['inp-exp-role#' + i]]);
      const dk = Object.keys(cur).filter(k => k.startsWith('inp-exp-details#' + i + '~')).sort((a, b) => +a.split('~')[1] - +b.split('~')[1]);
      const bk = Object.keys(B).filter(k => k.startsWith('inp-exp-details#' + i + '~'));
      if (dk.some(k => ch(k)) || dk.length !== bk.length) put(j.b, 'list', dk.map(k => cur[k]));
    });
    const lst = (pre, n) => Object.keys(cur).filter(k => k.startsWith(pre + '~')).sort((a, b) => +a.split('~')[1] - +b.split('~')[1]).map(k => cur[k]).slice(0, n);
    const chl = pre => Object.keys(cur).concat(Object.keys(B)).some(k => k.startsWith(pre + '~') && ch(k));
    if (chl('inpTechSkills') || chl('inpTools')) { const v = skSplit(lst('inpTechSkills', 99).concat(lst('inpTools', 99))).slot; const __ar = (S.dir === 'rtl' || /[\u0600-\u06FF]/.test(v.join(''))); if (v.length) { [43, 44, 45, 42].forEach((k, i) => put(k, 'all', [i < v.length ? String(v[i]).trim() : ''])); } bound.push('skills'); }
    if (chl('inpLanguages')) { const v = lst('inpLanguages', 3); [35, 36, 37].forEach((k, i) => { if (v[i] !== undefined) put(k, 'all', [v[i]]); }); bound.push('inpLanguages'); }
    if (chl('inpAchievements')) { put(27, 'list', lst('inpAchievements', 8)); bound.push('inpAchievements'); }
    // fields the user changed that this layout has no slot for: reported, never silently dropped (export gate lists them)
    const un = [];
    ['inpSummary', 'inpLinkedin', 'inpGithub', 'inpGpa', 'inpSoftSkills', 'inpCourses', 'inpTagline'].forEach(k => { if (ch(k)) un.push(k); });
    ['inp-exp-company', 'inp-exp-role', 'inp-exp-city', 'inp-exp-date'].forEach(c => Object.keys(cur).forEach(k => { if (k.startsWith(c + '#') && +k.split('#')[1] >= 4 && cur[k]) un.push(k); }));
    Object.keys(cur).forEach(k => { if (/^inp-exp-details#(\d+)~/.test(k) && +/#(\d+)/.exec(k)[1] >= 4 && cur[k]) un.push(k); });
    ['inp-proj-name', 'inp-proj-role', 'inp-proj-tech', 'inp-cert-name'].forEach(c => Object.keys(cur).forEach(k => { if (k.startsWith(c + '#') && cur[k] && !(k in B && B[k] === cur[k])) un.push(k); }));
    { const tl = lst('inpTechSkills', 99).concat(lst('inpTools', 99)); if (skSplit(tl).rest.length && (chl('inpTechSkills') || chl('inpTools'))) un.push('inpTechSkills~overflow'); const ll = lst('inpLanguages', 99); if (ll.length > 3 && chl('inpLanguages')) un.push('inpLanguages~overflow'); }
    if (!ch('inpEduYear') || true) { /* second education block has no form field */ }
    un.forEach(k => { if (!unbound.includes(k)) unbound.push(k); });
    { const H = new Set(); const hb = { inpName: ['inpName'], inpTitle: ['inpTitle'], contact: ['inpCity', 'inpEmail', 'inpPhone'], inpDegree: ['inpDegree', 'inpMajor'], inpEduYear: ['inpEduYear'], inpSchool: ['inpSchool'], skills: ['inpTechSkills', 'inpTools'], inpLanguages: ['inpLanguages'], inpAchievements: ['inpAchievements'] };
      bound.forEach(x => (hb[x] || []).forEach(f => H.add(f)));
      const expMax = Math.min(4, Object.keys(cur).filter(k => /^inp-exp-company#\d+$/.test(k)).length);
      for (let q = unbound.length - 1; q >= 0; q--) { const u0 = String(unbound[q]); const me = /^inp-exp-(?:company|role|city|date|details)#(\d+)/.exec(u0); if (me && +me[1] < 4) { unbound.splice(q, 1); continue; } if (/^inp-exp-company\(عدد العناصر/.test(u0) && expMax <= 4) { unbound.splice(q, 1); continue; } }
      for (let q = unbound.length - 1; q >= 0; q--) { const pre = String(unbound[q]).split(/[~(]/)[0]; if (H.has(pre) && !/overflow/.test(unbound[q])) unbound.splice(q, 1); } }
    /* orig103: when the skills are replaced, the old skill labels and the proficiency bars of this template are removed and ONE wide text box (the first label box, widened to the bar+label width) carries the new skills in place under the Skills heading; items beyond the estimated capacity (about 6 lines, 34 chars per line, estimate not measured) go to the continuation page. Written for this one 48-box template; anchors identified by name, column offset and anchor paragraph */
    try {
      if (chl('inpTechSkills') || chl('inpTools')) {
        const WP3 = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing', MC3 = 'http://schemas.openxmlformats.org/markup-compatibility/2006', AN3 = 'http://schemas.openxmlformats.org/drawingml/2006/main';
        const b3 = doc.getElementsByTagNameNS(W, 'body')[0]; const K3 = Array.from(b3.childNodes).filter(n => n.localName === 'p');
        const all3 = []; [24, 25].forEach(pi => { if (K3[pi]) Array.from(K3[pi].getElementsByTagNameNS(MC3, 'AlternateContent')).forEach(ac => { const a = Array.from(ac.getElementsByTagNameNS(WP3, 'anchor'))[0]; if (!a) return; const d = Array.from(a.childNodes).find(c => c.localName === 'docPr'); const h = Array.from(a.childNodes).find(c => c.localName === 'positionH'); const v = Array.from(a.childNodes).find(c => c.localName === 'positionV'); const hp = h && Array.from(h.childNodes).find(c => c.localName === 'posOffset'); const vp = v && Array.from(v.childNodes).find(c => c.localName === 'posOffset'); all3.push({ ac, a, name: d ? d.getAttribute('name') || '' : '', ho: hp ? Math.floor(+hp.textContent / 9525) : null, vo: vp ? Math.floor(+vp.textContent / 9525) : null, hp, pi }); }); });
        const bars = all3.filter(o => /^Rect.ngulo: esquinas/.test(o.name) && o.ho !== null && o.ho <= -40 && o.ho >= -48);
        const labs = all3.filter(o => /^Rectangle 21/.test(o.name) && o.ho !== null && o.ho >= 130 && o.ho <= 140 && o.pi === 24).sort((x, y) => x.vo - y.vo);
        if (bars.length === 4 && labs.length === 4) {
          const first = labs[0]; const e = Array.from(first.a.childNodes).find(c => c.localName === 'extent');
          const sk3 = skSplit(lst('inpTechSkills', 99).concat(lst('inpTools', 99))).slot; const nch = sk3.join(', ').length; const LN3 = Math.max(1, Math.ceil(nch / 34)); const cy3 = LN3 * 14 + 8;
          const NEWW = 240 * 9525, NEWH = Math.round(cy3 * 12700);
          const setExt = a => { const ee = Array.from(a.childNodes).find(c => c.localName === 'extent'); ee.setAttribute('cx', String(NEWW)); ee.setAttribute('cy', String(NEWH)); Array.from(a.getElementsByTagNameNS(AN3, 'ext')).forEach(x => { if (x.getAttribute('cx')) { x.setAttribute('cx', String(NEWW)); x.setAttribute('cy', String(NEWH)); } }); };
          bars.sort((x, y) => x.vo - y.vo).forEach((o, i) => { if (i >= sk3.length) o.ac.parentNode.removeChild(o.ac); }); labs.forEach((o, i) => { if (i >= sk3.length) o.ac.parentNode.removeChild(o.ac); });
        }
      }
    } catch (e3) { /* skills in-place box is best effort; the label boxes keep their normal behaviour */ }
    /* orig97: Summary is inserted INSIDE the anchored green layout (not on an end page): a cloned heading+rule+text box takes Interests' place, the Interests/Languages blocks shift down by the block height, and Skills (+ the right column entries 3-4) move as a unit to a compact continuation page. LIMITS: written for this one 48-box template (fixed host-paragraph boundaries), height from a line estimate (about 34 chars per line, 15.2 pt pitch), LibreOffice-verified only */
    let advBrk = null; let sumDone = false; const inPage = new Set(); window.__phExtra = null; window.__phSummary = null;
    try {
      if (ch('inpSummary') && (cur.inpSummary || '').trim()) {
        const AR0 = (S.dir === 'rtl' || /[\u0600-\u06FF]/.test((cur.inpName || '') + (cur.inpTitle || '') + (cur.inpSummary || '') + (cur.inpMajor || '') + (S.phBase && S.phBase.inpTitle || ''))); const T = (en, ar) => AR0 ? ar : en;
        const WP = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing', MC = 'http://schemas.openxmlformats.org/markup-compatibility/2006', AN = 'http://schemas.openxmlformats.org/drawingml/2006/main';
        const bodyEl2 = doc.getElementsByTagNameNS(W, 'body')[0]; const K = Array.from(bodyEl2.childNodes).filter(n => n.localName === 'p');
        const ancs = i => { const o = []; if (!K[i]) return o; Array.from(K[i].getElementsByTagNameNS(MC, 'AlternateContent')).forEach(ac => Array.from(ac.childNodes).filter(c => c.localName === 'Choice').forEach(ch0 => Array.from(ch0.getElementsByTagNameNS(WP, 'anchor')).forEach(a => o.push([ac, a])))); return o; };
        const aname = a => { const d = Array.from(a.childNodes).find(c => c.localName === 'docPr'); return d ? d.getAttribute('name') || '' : ''; };
        const kid = (a, n) => Array.from(a.childNodes).find(c => c.localName === n);
        const isLeft = a => { const h = kid(a, 'positionH'); const po = h && Array.from(h.childNodes).find(c => c.localName === 'posOffset'); if (!po) return false; const o = Math.floor(+po.textContent / 9525); return (h.getAttribute('relativeFrom') === 'margin' && o <= -40) || (h.getAttribute('relativeFrom') === 'column' && o <= 150); };
        const setV = (a, d) => { const v = kid(a, 'positionV'); const po = Array.from(v.childNodes).find(c => c.localName === 'posOffset'); po.textContent = String(Math.round(+po.textContent + d * 12700)); };
        const find = (i, f) => ancs(i).find(([ac, a]) => f(a));
        const sane = K.length >= 27 && find(12, a => aname(a).startsWith('Rectangle 1045')) && find(13, a => aname(a).startsWith('Conector')) && find(14, a => aname(a).startsWith('Rectangle 21') && isLeft(a)) && find(0, a => aname(a).startsWith('Rectangle 17')) && find(5, a => aname(a).startsWith('Conector')) && find(5, a => aname(a).startsWith('Rectangle 1045')) && find(4, a => aname(a).startsWith('Circular'));
        if (sane) {
          const txt = cur.inpSummary.trim(); const LN = Math.max(2, Math.ceil(txt.length / 34)); const PITCH = 15.2; const SH = 36 + PITCH * LN + 20, TXTH = PITCH * LN + 8;
          const BRK = (656 + SH <= 800) ? 22 : 16; let nid = 9200;
          const cloneAc = (ac, nameP) => { const c = ac.cloneNode(true); Array.from(c.childNodes).filter(x => x.localName === 'Fallback').forEach(x => c.removeChild(x)); const aa = Array.from(c.getElementsByTagNameNS(WP, 'anchor'))[0]; nid++; const d = kid(aa, 'docPr'); d.setAttribute('id', String(nid)); d.setAttribute('name', nameP + nid); return [c, aa]; };
          const setCy = (aa, cy) => { const e = kid(aa, 'extent'); e.setAttribute('cy', String(Math.round(cy * 12700))); Array.from(aa.getElementsByTagNameNS(AN, 'ext')).forEach(x => { if (x.getAttribute('cy')) x.setAttribute('cy', String(Math.round(cy * 12700))); }); };
          const setText = (aa, t) => { let f = true; Array.from(aa.getElementsByTagNameNS(W, 't')).forEach(x => { if (f && x.textContent.trim()) { const parts = String(t).split('\n'); x.textContent = parts[0]; let prev = x; parts.slice(1).forEach(pt0 => { const br = doc.createElementNS(W, 'w:br'); const t2 = doc.createElementNS(W, 'w:t'); t2.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve'); t2.textContent = pt0; prev.parentNode.insertBefore(br, prev.nextSibling); br.parentNode.insertBefore(t2, br.nextSibling); prev = t2; }); f = false; } else x.textContent = ''; }); };
          const hdSrc = find(12, a => aname(a).startsWith('Rectangle 1045'))[0].cloneNode(true), ruSrc = find(13, a => aname(a).startsWith('Conector'))[0].cloneNode(true), txSrc = find(14, a => aname(a).startsWith('Rectangle 21') && isLeft(a))[0].cloneNode(true);
          const lst = (pre, n) => Object.keys(cur).filter(k => k.startsWith(pre + '~')).sort((a, b) => +a.split('~')[1] - +b.split('~')[1]).map(k => cur[k]).slice(0, n);
          const chl = pre => Object.keys(cur).concat(Object.keys(B)).some(k => k.startsWith(pre + '~') && ch(k));
          const pend = [];
          { const [ac, a] = find(12, a => aname(a).startsWith('Rectangle 1045')); const [c, aa] = cloneAc(ac, 'Added '); setText(aa, T('Professional Summary', 'الملخص المهني')); pend.push([ac, c]); }
          { const [ac, a] = find(13, a => aname(a).startsWith('Conector')); const [c] = cloneAc(ac, 'Added '); pend.push([ac, c]); }
          { const [ac, a] = find(14, a => aname(a).startsWith('Rectangle 21') && isLeft(a)); const [c, aa] = cloneAc(ac, 'Added '); setText(aa, txt); setCy(aa, TXTH); pend.push([ac, c]); }
          for (let i = 12; i < BRK; i++) ancs(i).forEach(([ac, a]) => { if (isLeft(a)) setV(a, SH); });
          pend.forEach(([ac, c]) => ac.parentNode.insertBefore(c, ac.nextSibling));
          const pbb = i => { let pp = Array.from(K[i].childNodes).find(n => n.localName === 'pPr'); if (!pp) { pp = doc.createElementNS(W, 'w:pPr'); K[i].insertBefore(pp, K[i].firstChild); } if (!Array.from(pp.childNodes).some(n => n.localName === 'pageBreakBefore')) { const ps = Array.from(pp.childNodes).find(n => n.localName === 'pStyle'); const pb = doc.createElementNS(W, 'w:pageBreakBefore'); if (ps) pp.insertBefore(pb, ps.nextSibling); else pp.insertBefore(pb, pp.firstChild); } };
          pbb(BRK); advBrk = () => pbb(26); /* orig98: the advert break is applied only when no end pages follow, otherwise page 3 is blank */
          for (let i = BRK; i < 26; i++) ancs(i).forEach(([ac, a]) => setV(a, isLeft(a) ? 30 : 62));
          const frame = (ac, ypt, cy) => { const [c, aa] = cloneAc(ac, 'Frame '); const v = kid(aa, 'positionV'); v.setAttribute('relativeFrom', 'page'); Array.from(v.childNodes).find(x => x.localName === 'posOffset').textContent = String(Math.round(ypt * 12700)); if (cy) setCy(aa, cy); return [c, aa]; };
          const r = doc.createElementNS(W, 'w:r');
          r.appendChild(frame(find(0, a => aname(a).startsWith('Rectangle 17'))[0], -8, 80)[0]); r.appendChild(frame(find(5, a => aname(a).startsWith('Conector'))[0], 80, 700)[0]);
          { const [hc, ha] = frame(find(5, a => aname(a).startsWith('Rectangle 1045'))[0], 70); setText(ha, T('Work Experience (cont.)', 'تجارب مهنية (تابع)')); r.appendChild(hc); }
          r.appendChild(frame(find(4, a => aname(a).startsWith('Circular'))[0], 68)[0]);
          /* orig98: absent fields that have no slot but fit the left column are placed on the continuation page under Skills (cloned heading, rule and text box with the template's own style), not on the end pages. Y positions are page-relative from a fixed start (Skills block of this template ends near 360 pt on that page); the estimate uses 34 chars/line and 15.2 pt pitch */
          { const sl0 = lst('inpSoftSkills', 99); const ex = [];
            if (chl('inpSoftSkills') && sl0.length) ex.push(['inpSoftSkills', T('Soft Skills', 'المهارات الشخصية'), sl0.join(AR0 ? '، ' : ', ')]);
            { const ln = []; [['inpLinkedin', 'LinkedIn: '], ['inpGithub', 'GitHub: ']].forEach(([id, l]) => { if (ch(id) && (cur[id] || '').trim()) ln.push(l + cur[id].trim()); }); if (ln.length) ex.push(['links', T('Links', 'الروابط'), ln.join('\n')]); }
            if (ch('inpGpa') && (cur.inpGpa || '').trim()) ex.push(['inpGpa', T('GPA', 'المعدل'), cur.inpGpa.trim()]);
            if (ch('inpCourses') && (cur.inpCourses || '').trim()) ex.push(['inpCourses', T('Courses', 'الدورات'), cur.inpCourses.trim()]);
            let y = 400; const hAc = hdSrc, rAc = ruSrc, tAc = txSrc;
            ex.forEach(([id, title, val]) => { const lines = String(val).split('\n').reduce((n, l0) => n + Math.max(1, Math.ceil(l0.length / 34)), 0); const th = PITCH * lines + 8; if (y + 36 + th > 780) return;
              { const [c, aa] = cloneAc(hAc, 'Extra '); const v = kid(aa, 'positionV'); v.setAttribute('relativeFrom', 'page'); Array.from(v.childNodes).find(x => x.localName === 'posOffset').textContent = String(Math.round(y * 12700)); setText(aa, title); r.appendChild(c); }
              { const [c, aa] = cloneAc(rAc, 'Extra '); const v = kid(aa, 'positionV'); v.setAttribute('relativeFrom', 'page'); Array.from(v.childNodes).find(x => x.localName === 'posOffset').textContent = String(Math.round((y + 26) * 12700)); r.appendChild(c); }
              { const [c, aa] = cloneAc(tAc, 'Extra '); const v = kid(aa, 'positionV'); v.setAttribute('relativeFrom', 'page'); Array.from(v.childNodes).find(x => x.localName === 'posOffset').textContent = String(Math.round((y + 38) * 12700)); setText(aa, val); setCy(aa, th); r.appendChild(c); }
              y += 36 + th + 18; inPage.add(id); if (id === 'links') { inPage.add('inpLinkedin'); inPage.add('inpGithub'); } }); }
          K[BRK].appendChild(r);
          window.__phSummary = { LN, SH, BRK, est: true }; sumDone = true;
          for (let q = unbound.length - 1; q >= 0; q--) if (String(unbound[q]).split(/[~(]/)[0] === 'inpSummary') unbound.splice(q, 1);
          bound.push('inpSummary');
          for (let q = unbound.length - 1; q >= 0; q--) { const u1 = String(unbound[q]).split(/[~(]/)[0]; if (inPage.has(u1)) unbound.splice(q, 1); }
        }
      }
    } catch (e) { console.error('phSummary', e && e.message); }
    /* orig75: fields this anchored layout has no slot for are written as real flowing text on NEW CV pages inserted before the source's advert page (same page size, Tahoma 15pt headings and 10pt body as the template's own boxes, right-aligned RTL like the source), so they reflow across pages and never overlap the anchored design */
    try {
      const bodyEl = doc.getElementsByTagNameNS(W, 'body')[0]; const kids = Array.from(bodyEl.childNodes).filter(n => n.localName === 'p');
      const pt = e => Array.from(e.getElementsByTagNameNS(W, 't')).map(t => t.textContent).join('');
      const adv = kids.find((n, i) => /المرشحين/.test(pt(n)) && kids[i + 1] && /نصائحنا/.test(pt(kids[i + 1]) + pt(kids[i + 2] || n)));
      const AR = (S.dir === 'rtl' || /[\u0600-\u06FF]/.test((cur.inpName || '') + (cur.inpTitle || '') + (cur.inpSummary || '') + (cur.inpMajor || '') + (S.phBase && S.phBase.inpTitle || '')));
      const T = (en, ar) => AR ? ar : en; const secs = []; const placed = [];
      const one = (id, title) => { if (!inPage.has(id) && ch(id) && (cur[id] || '').trim()) { secs.push([title, [cur[id].trim()]]); placed.push(id); } };
      if (!sumDone) one('inpSummary', T('Professional Summary', 'الملخص المهني'));
      { const lines = []; [['inpLinkedin', 'LinkedIn: '], ['inpGithub', 'GitHub: ']].forEach(([id, l]) => { if (!inPage.has(id) && ch(id) && (cur[id] || '').trim()) { lines.push(l + cur[id].trim()); placed.push(id); } }); if (lines.length) secs.push([T('Links', 'الروابط'), lines]); }
      one('inpGpa', T('GPA', 'المعدل')); one('inpCourses', T('Courses', 'الدورات')); one('inpTagline', T('Tagline', 'نبذة'));
      { const sl = lst('inpSoftSkills', 99); if (chl('inpSoftSkills') && sl.length && !inPage.has('inpSoftSkills')) { secs.push([T('Soft Skills', 'المهارات الشخصية'), [sl.join(AR ? '، ' : ', ')]]); placed.push('inpSoftSkills'); } }
      { const tl = lst('inpTechSkills', 99).concat(lst('inpTools', 99)); if (skSplit(tl).rest.length && (chl('inpTechSkills') || chl('inpTools'))) { secs.push([T('More Skills', 'مهارات إضافية'), [skSplit(tl).rest.join(AR ? '، ' : ', ')]]); placed.push('inpTechSkills~overflow'); }
        const ll = lst('inpLanguages', 99); if (ll.length > 3 && chl('inpLanguages')) { secs.push([T('More Languages', 'لغات إضافية'), [ll.slice(3).join(AR ? '، ' : ', ')]]); placed.push('inpLanguages~overflow'); } }
      { const nExp = Object.keys(cur).filter(k => /^inp-exp-company#\d+$/.test(k)).length; const l = []; for (let i = 4; i < nExp; i++) { const g = f => (cur[f + '#' + i] || '').trim(); const h = [[g('inp-exp-role'), g('inp-exp-company')].filter(Boolean).join(' - '), g('inp-exp-city'), g('inp-exp-date')].filter(Boolean).join('  '); if (h) l.push(h); Object.keys(cur).filter(k => k.startsWith('inp-exp-details#' + i + '~')).sort((a, b) => +a.split('~')[1] - +b.split('~')[1]).forEach(k => { if (cur[k]) l.push('\u2022 ' + cur[k]); }); } if (l.length) { secs.push([T('More Experience', 'خبرات إضافية'), l]); placed.push('exp4+'); } }
      { const l = []; const np = Object.keys(cur).filter(k => /^inp-proj-name#\d+$/.test(k)).length; for (let i = 0; i < np; i++) { const g = f => (cur[f + '#' + i] || '').trim(); const h = [g('inp-proj-name'), g('inp-proj-role')].filter(Boolean).join(' - '); if (h) l.push(h); if (g('inp-proj-tech')) l.push(g('inp-proj-tech')); Object.keys(cur).filter(k => k.startsWith('inp-proj-details#' + i + '~')).forEach(k => { if (cur[k]) l.push('\u2022 ' + cur[k]); }); } if (l.length) { secs.push([T('Projects', 'المشاريع'), l]); placed.push('proj'); }
        const c = []; Object.keys(cur).filter(k => /^inp-cert-name#\d+$/.test(k)).forEach(k => { const i = k.split('#')[1]; const h = [cur[k], cur['inp-cert-issuer#' + i], cur['inp-cert-year#' + i]].filter(x => x && x.trim()).join(' - '); if (h) c.push(h); }); if (c.length) { secs.push([T('Certifications', 'الشهادات'), c]); placed.push('cert'); } }
      if (secs.length && adv) {
        const mk = (text, sz, bold, first, gap) => { const p = doc.createElementNS(W, 'w:p'); const ppr = doc.createElementNS(W, 'w:pPr'); const add = (n, attrs) => { const e = doc.createElementNS(W, 'w:' + n); Object.keys(attrs || {}).forEach(k => e.setAttributeNS(W, 'w:' + k, attrs[k])); ppr.appendChild(e); return e; };
          if (first) add('pageBreakBefore'); if (bold) { const bd = add('pBdr', {}); const b = doc.createElementNS(W, 'w:bottom'); [['val', 'single'], ['sz', '6'], ['space', '4'], ['color', '8C8C8C']].forEach(([k, v]) => b.setAttributeNS(W, 'w:' + k, v)); bd.appendChild(b); } add('spacing', { before: String(gap), after: '60', line: '312', lineRule: 'auto' }); add('ind', { left: '3750' }); add('jc', { val: 'right' });
          const rp = () => { const r = doc.createElementNS(W, 'w:rPr'); const f = doc.createElementNS(W, 'w:rFonts'); ['ascii', 'hAnsi', 'cs'].forEach(k => f.setAttributeNS(W, 'w:' + k, 'Tahoma')); r.appendChild(f); if (bold) r.appendChild(doc.createElementNS(W, 'w:b')); const c = doc.createElementNS(W, 'w:color'); c.setAttributeNS(W, 'w:val', bold ? '262626' : '212121'); r.appendChild(c); ['sz', 'szCs'].forEach(k => { const e = doc.createElementNS(W, 'w:' + k); e.setAttributeNS(W, 'w:val', String(sz)); r.appendChild(e); }); if (/[\u0600-\u06FF]/.test(text)) r.appendChild(doc.createElementNS(W, 'w:rtl')); return r; };
          p.appendChild(ppr);
          if (first) { try { /* orig96: the continuation page keeps the template's own vertical divider (cloned from the source's 'Conector recto' line) and the text stays inside the right-hand column */
            const X = '<w:r xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><w:drawing><wp:anchor distT="0" distB="0" distL="114300" distR="114300" simplePos="0" relativeHeight="251659264" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:posOffset>2285658</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>540000</wp:posOffset></wp:positionV><wp:extent cx="0" cy="9600000"/><wp:effectExtent l="0" t="0" r="25400" b="19050"/><wp:wrapNone/><wp:docPr id="9901" name="Continuation divider"/><wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:wsp><wps:cNvCnPr/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="9600000"/></a:xfrm><a:prstGeom prst="line"><a:avLst/></a:prstGeom><a:ln w="6350"><a:solidFill><a:srgbClr val="000000"/></a:solidFill></a:ln></wps:spPr><wps:bodyPr/></wps:wsp></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>';
            p.appendChild(doc.importNode(new DOMParser().parseFromString(X, 'application/xml').documentElement, true)); } catch (e) { console.error('divider', e && e.message); } }
          const r = doc.createElementNS(W, 'w:r'); r.appendChild(rp()); const t = doc.createElementNS(W, 'w:t'); t.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve'); t.textContent = text; r.appendChild(t); p.appendChild(r); return p; };
        let first = true; secs.forEach(([ti, ls]) => { bodyEl.insertBefore(mk(ti, 30, true, first, first ? 0 : 240), adv); first = false; ls.forEach(x => bodyEl.insertBefore(mk(x, 20, false, false, 0), adv)); });
        { let pp = Array.from(adv.childNodes).find(n => n.localName === 'pPr'); if (!pp) { pp = doc.createElementNS(W, 'w:pPr'); adv.insertBefore(pp, adv.firstChild); } const pb = doc.createElementNS(W, 'w:pageBreakBefore'); const ps = Array.from(pp.childNodes).find(n => n.localName === 'pStyle'); if (ps && ps.nextSibling) pp.insertBefore(pb, ps.nextSibling); else if (ps) pp.appendChild(pb); else pp.insertBefore(pb, pp.firstChild); }
        window.__phExtra = placed.slice();
        for (let q = unbound.length - 1; q >= 0; q--) { const u = String(unbound[q]); const base = u.replace(/[\[(].*$/, '').replace(/~\d+$/, ''); if (placed.includes(base) || (placed.includes('exp4+') && (/^inp-exp-[a-z]+#(\d+)/.test(base) && +/#(\d+)/.exec(base)[1] >= 4)) || (placed.includes('proj') && /^inp-proj-/.test(base)) || (placed.includes('cert') && /^inp-cert-/.test(base))) unbound.splice(q, 1); }
      }
    } catch (e) { console.error('phExtra', e && e.message); }
    if (advBrk && !window.__phExtra) advBrk();
    const setPara = (pEl, text, kind) => {
      const ts = Array.from(pEl.getElementsByTagNameNS(W, 't')); const i0 = ts.findIndex(t => t.textContent.trim()); if (i0 < 0 && !ts.length) return;
      const t0 = ts[i0 < 0 ? 0 : i0];
      if (kind === 'all') ts.forEach(t => { t.textContent = ''; }); t0.textContent = text;
      /* orig107: a long unbreakable token (email) in a narrow source box would wrap mid-token; shrink that run's font so it stays on one line (size scaled by length, floor 6pt) */
      try { const tx = String(text); if (/^\S+@\S+$/.test(tx) && tx.length > 18) { const r = t0.parentNode; let rp = Array.from(r.childNodes).find(c => c.localName === 'rPr'); if (!rp) { rp = pEl.ownerDocument.createElementNS(W, 'w:rPr'); r.insertBefore(rp, r.firstChild); } const g = n => { let e = Array.from(rp.childNodes).find(c => c.localName === n); return e; }; const cur0 = g('sz') ? +g('sz').getAttributeNS(W, 'val') : 20; const nv = String(Math.max(12, Math.floor(cur0 * 18 / tx.length))); ['sz', 'szCs'].forEach(n => { let e = g(n); if (!e) { e = pEl.ownerDocument.createElementNS(W, 'w:' + n); rp.appendChild(e); } e.setAttributeNS(W, 'w:val', nv); }); } } catch (eq) {}
    };
    /* name boxes: the template's fixed height clips tall (Arabic) glyphs; grow the two name anchors 1.4x and lift them 0.2x (verified by render) */
    [6, 9].forEach(k => { if (!slots[k]) return; let n = all[2 * k]; while (n && n.localName !== 'anchor') n = n.parentNode; if (!n) return;
      const ex = Array.from(n.childNodes).find(c => c.localName === 'extent'); const cy = ex && +ex.getAttribute('cy'); if (!cy) return;
      ex.setAttribute('cy', String(Math.round(cy * 1.4)));
      Array.from(n.getElementsByTagName('*')).filter(e => e.localName === 'ext' && e.getAttribute('cy') === String(cy)).forEach(e => e.setAttribute('cy', String(Math.round(cy * 1.4))));
      const pv = Array.from(n.childNodes).find(c => c.localName === 'positionV'); const po = pv && Array.from(pv.childNodes).find(c => c.localName === 'posOffset'); if (po && !isNaN(+po.textContent)) po.textContent = String(Math.round(+po.textContent - cy * 0.2)); });
    all.forEach((tb, i) => {
      const sl = slots[Math.floor(i / 2)]; if (!sl) return;
      const ps = Array.from(tb.childNodes).filter(n => n.nodeType === 1 && n.localName === 'p');
      if (sl.kind === 'list') {
        const withT = ps.filter(q => q.getElementsByTagNameNS(W, 't').length && paraText(q).trim());
        const tpl = withT[0] || ps[0]; if (!tpl) return;
        const vals = sl.vals.filter(v => v !== undefined && String(v).trim() !== '');
        while (withT.length < vals.length) { const c = tpl.cloneNode(true); (withT[withT.length - 1] || tpl).parentNode.insertBefore(c, (withT[withT.length - 1] || tpl).nextSibling); withT.push(c); }
        withT.forEach((q, j) => { if (j < vals.length) setPara(q, vals[j], 'all'); else if (q.parentNode) q.parentNode.removeChild(q); });
        return;
      }
      const textPs = ps.filter(q => q.getElementsByTagNameNS(W, 't').length && paraText(q).trim());
      sl.vals.forEach((v, j) => { if (v === null) return; const q = textPs[j]; if (q) setPara(q, v || '', sl.kind === 'first' && j === 0 ? 'first' : 'all'); });
    });
    return true;
  }
  function phSigOk(xml0) {
    try {
      const all = Array.from(new DOMParser().parseFromString(xml0, 'application/xml').getElementsByTagNameNS(W, 'txbxContent'));
      if (all.length < 90 || all.length % 2) return false;
      const T0 = all.map(e => Array.from(e.getElementsByTagNameNS(W, 't')).map(t => t.textContent).join('|'));
      const SIG = { 0: /الشهادة/, 1: /20XX/, 5: /الجامعة/, 6: /الأ/, 9: /^الاسم/, 12: /وظيف/, 15: /00\/00\/0000/, 17: /الشركة|اسم/, 19: /الوظيفة/, 20: /^Xxxx/, 21: /^xxxx/i, 22: /00\/00\/0000/, 25: /اسم/, 26: /الوظيفة/, 27: /الرياضة|وغيرها/, 28: /^xxxx/i, 29: /00\/00\/0000/, 32: /اسم/, 33: /الوظيفة/, 34: /^xxxx/i, 35: /الإنجليزية/, 36: /عربى/, 37: /الأسبانية/, 39: /المدينة/, 40: /00\/00\/0000/, 41: /اسم/, 42: /^Java$/, 43: /^Excel$/, 44: /^Word$/, 45: /^Prezi$/, 46: /^xxxx/i, 47: /الوظيفة/ };
      const jt = k => (T0[2 * k] || '').replace(/\|/g, '').trim();
      return Object.keys(SIG).every(k => SIG[k].test(jt(+k)));
    } catch (e) { return false; }
  }
  async function patched() {
    await ensureLibs();
    const zip = await JSZip.loadAsync(S.bytes);
    const xml = await zip.file('word/document.xml').async('string');
    S.phOn = phSigOk(xml); /* verified anchored-template layout: its fields are bound into its own text boxes; generic end-of-body section insertion would duplicate them */
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    await ensureProv();
    const BASE = effectiveBase(); const cur = fieldValues(); const bound = []; const unbound = []; if (!('__edv' in S.base)) Object.keys(cur).forEach(k => { if (k === '__edv' || /^inp-edu-/.test(k)) delete cur[k]; }); /* docx87: a copy stored before these keys existed has no old values for them */
    /* docx89: further degrees are bound by position. Fewer cards than the source has = a degree was deleted; the source keeps its degrees (nothing is removed from it), so this is reported as not placed and the extra-card keys are left out instead of shifting values onto the wrong degree */
    { const bi = new Set(); Object.keys(BASE).forEach(k => { const m = /^inp-edu-[a-z]+#(\d+)$/.exec(k); if (m && +m[1] >= 1 && BASE[k]) bi.add(+m[1]); }); const nB = bi.size ? Math.max(...bi) : 0; const nC = document.querySelectorAll('#eduRepeater .repeater-edu-item').length;
      if (nC < nB) { unbound.push('inp-edu-school(عدد الدرجات تغيّر: ' + (nB + 1) + ' إلى ' + (nC + 1) + ')'); Object.keys(cur).forEach(k => { if (/^inp-edu-[a-z]+#[1-9]/.test(k)) delete cur[k]; }); Object.keys(BASE).forEach(k => { if (/^inp-edu-[a-z]+#[1-9]/.test(k)) delete BASE[k]; }); } } window.__dbgBase = BASE; window.__dbgCur = cur;
    const seen = {};
    const PM = {}; { const sn = {}; Object.keys(BASE).forEach(k => { const v = BASE[k]; if (!v || !k.includes('~')) return; const o = (sn[v] = (sn[v] || 0)); sn[v]++; PM[k] = findPara(doc, v, o); }); }
    const removeP = [];
    const UNITS = {}; Object.keys(GROUPS).forEach(h => { try { UNITS[h] = findUnits(doc, S.base, h); } catch (e) { UNITS[h] = null; } });
    S.entryOK = {}; Object.keys(UNITS).forEach(h => { S.entryOK[h] = !!UNITS[h]; });
    // a skills/tools line is one paragraph with separators: extra or fewer typed items must rewrite that line, never get dropped
    ['inpTechSkills', 'inpTools'].forEach(f => {
      const bk = Object.keys(BASE).filter(k => k.startsWith(f + '~')).sort((a, b) => +a.split('~')[1] - +b.split('~')[1]);
      const ck = Object.keys(cur).filter(k => k.startsWith(f + '~')).sort((a, b) => +a.split('~')[1] - +b.split('~')[1]);
      if (bk.length === 1 && ck.length !== 1) { const sep = /\|/.test(BASE[bk[0]]) ? ' | ' : (/،/.test(BASE[bk[0]]) ? '، ' : ', '); const all = ck.map(k => cur[k]); ck.forEach(k => delete cur[k]); if (all.length) cur[bk[0]] = all.join(sep); }
    });
    window.__pc = {}; try { const _ps = Array.from(doc.getElementsByTagNameNS(W, 'p')).map(p => Array.from(p.getElementsByTagNameNS(W, 't')).map(t => t.textContent).join('')); Object.keys(BASE).forEach(kk => { const v = BASE[kk]; if (v && !(v in window.__pc)) window.__pc[v] = _ps.filter(t => t.includes(v)).length; }); } catch (e) {}
    precomputeEduAnchors(doc, BASE);
    precomputeEntryAnchors(doc, BASE); applyProvAnchors(doc, BASE);
    precomputeContactAnchors(doc, BASE);
    Object.keys(BASE).forEach(k => {
      const oldV = BASE[k]; const occ = (seen[oldV] = (seen[oldV] || 0)); seen[oldV]++;
      if (!oldV) return; const newV = cur[k] === undefined ? '' : cur[k];
      if (oldV === newV) return;
      if (newV === '' && INSERTABLE(k) && PM[k] && Array.from(PM[k].parentNode.children).filter(c => c.localName === 'p').length > 1) { removeP.push(PM[k]); bound.push(k); return; }
      if (CONTACT_KEYS.includes(k) && window.__conP && window.__conP[k]) { if (replaceInPara(window.__conP[k], oldV, newV)) { bound.push(k); return; } }
      /* orig128: the contact city that the parser inferred from an experience entry has no line of its own in the source; editing it must not rewrite that job's city, so it is reported as unplaced instead */
      if (k === 'inpCity' && Object.keys(BASE).some(kk => /^inp-exp-city#\d+$/.test(kk) && BASE[kk] === oldV)) { const _ent = new Set(Object.values(window.__entP || {}).flat()); const _ov = String(oldV).replace(/\s+/g, ' ').trim(); const _own = Array.from(doc.getElementsByTagNameNS(W, 'p')).filter(pp => !_ent.has(pp) && paraText(pp).replace(/\s+/g, ' ').includes(_ov) && !(window.__eduP && JSON.stringify(Object.values(window.__eduP)).length < 0)); const _hdr = Array.from(doc.getElementsByTagNameNS(W, 'p')).slice(0, 15).filter(pp => !_ent.has(pp) && paraText(pp).replace(/\s+/g, ' ').includes(_ov)); if (!_hdr.length) { unbound.push(k); return; } }
      { const _mf = k.match(/^inp-exp-(?:company|role|city|date)#(\d+)$/); if (_mf && window.__entFail && window.__entFail[_mf[1]]) { unbound.push(k); return; } }
      if (/^inp-exp-date#\d+$/.test(k) && replaceDateInEntry(k, oldV, newV)) { bound.push(k); return; }
      { const ml = /^inp-edu-loc#(\d+)$/.exec(k); if (ml) { /* docx88: a degree's location is replaced inside the ONE paragraph that holds both its school and the old location (the same city may also be a job's city) */ const sch = ml[1] === '0' ? BASE.inpSchool : BASE['inp-edu-school#' + ml[1]]; if (sch) { const hits = Array.from(doc.getElementsByTagNameNS(W, 'p')).filter(pp => { const tx = paraText(pp); return tx.includes(sch) && tx.includes(oldV); }); if (hits.length === 1 && replaceInPara(hits[0], oldV, newV)) { bound.push(k); return; } } } }
      { const rh = replaceHeadKeepTail(doc, k, oldV, newV); if (rh !== null) { (rh ? bound : unbound).push(k); return; } }
      (replaceInEntry(doc, BASE, k, oldV, newV) || replaceInEdu(doc, BASE, k, oldV, newV) || replaceNth(doc, oldV, newV, occ, Object.keys(BASE).filter(kk => BASE[kk] === oldV).length) ? bound : unbound).push(k);
    });
    /* docx89: a degree added in the form (no source line) is a copy of the source's last degree block (same paragraphs, same styles) with that degree's values swapped for the new ones; checked afterwards, else removed and reported as not placed */
    try {
      const FLD = ['school', 'degree', 'major', 'year', 'gpa', 'loc'];
      const nb = new Set(); Object.keys(BASE).forEach(k => { const m = /^inp-edu-[a-z]+#(\d+)$/.exec(k); if (m && +m[1] >= 1 && BASE[k]) nb.add(+m[1]); }); const nB = nb.size ? Math.max(...nb) : 0;
      const newIdx = new Set(); Object.keys(cur).forEach(k => { const m = /^inp-edu-[a-z]+#(\d+)$/.exec(k); if (m && +m[1] > nB && cur[k]) newIdx.add(+m[1]); });
      if (newIdx.size) {
        const bk = (f, i) => i === 0 ? ({ school: 'inpSchool', degree: 'inpDegree', major: 'inpMajor', year: 'inpEduYear', gpa: 'inpGpa', loc: 'inp-edu-loc#0' })[f] : 'inp-edu-' + f + '#' + i;
        const tv = {}; FLD.forEach(f => { const v = (BASE[bk(f, nB)] || '').trim(); if (v) tv[f] = v; });
        const ps = Array.from(doc.getElementsByTagNameNS(W, 'p')); const has = (pp, v) => paraText(pp).includes(v);
        let unit = null;
        if (tv.school) {
          const cand = ps.map((pp, i) => [pp, i]).filter(([pp]) => has(pp, tv.school));
          const sc = cand.map(([pp, i]) => { let n = 0; for (let j = Math.max(0, i - 3); j <= Math.min(ps.length - 1, i + 3); j++) if (j !== i) FLD.forEach(f => { if (f !== 'school' && tv[f] && has(ps[j], tv[f])) n++; }); return n; });
          const mx = sc.length ? Math.max(...sc) : 0;
          if (cand.length && (cand.length === 1 || (mx > 0 && sc.filter(x => x === mx).length === 1))) {
            const a0 = cand[cand.length === 1 ? 0 : sc.indexOf(mx)][1]; let lo = a0, hi = a0; const own = pp => FLD.some(f => f !== 'school' && tv[f] && has(pp, tv[f])) || has(pp, tv.school);
            while (lo > 0 && a0 - lo < 3 && ps[lo - 1].parentNode === ps[a0].parentNode && own(ps[lo - 1])) lo--;
            while (hi < ps.length - 1 && hi - a0 < 3 && ps[hi + 1].parentNode === ps[a0].parentNode && own(ps[hi + 1])) hi++;
            unit = ps.slice(lo, hi + 1);
          }
        }
        let after = unit ? unit[unit.length - 1] : null; const idxs = Array.from(newIdx).sort((x, y) => x - y);
        idxs.forEach(i => {
          const keys = Object.keys(cur).filter(k => new RegExp('^inp-edu-[a-z]+#' + i + '$').test(k));
          if (!unit || !after) { keys.forEach(k => { unbound.push(k + '(جديد)'); delete cur[k]; }); return; }
          const nv = {}; FLD.forEach(f => { nv[f] = (cur['inp-edu-' + f + '#' + i] || '').trim(); });
          const clones = unit.map(pp => pp.cloneNode(true)); const toks = Object.keys(tv).sort((x, y) => tv[y].length - tv[x].length);
          const used = {}; clones.forEach(c => { toks.forEach(f => { if (used[f]) return; if (replaceInPara(c, tv[f], '\uE000' + FLD.indexOf(f) + '\uE001')) used[f] = 1; }); });
          /* docx90: what is left of the copied block must not carry the source degree's own data. A printed city ('Denton, TX') becomes this degree's location slot when the source field list had none; honours phrases after a separator are dropped; labels in capitals ('GRADUATED:') stay; any city, year or capitalised phrase that is still left means the block cannot be copied safely */
          let dirty = false; const CITY = /\b[A-Z][A-Za-z.]+(?:\s[A-Z][A-Za-z.]+)*,\s*[A-Z]{2}(?![a-z])/; const HON = /[\s·•|,–—-]*(?:Magna Cum Laude|Summa Cum Laude|Cum Laude|With (?:High )?Honou?rs|Honou?rs|Dean['’]s List)\b/i; const PHR = /[\s]*[·•|][\s]*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+/;
          clones.forEach(c => { for (let n = 0; n < 4; n++) { const tx = paraText(c); const mc = CITY.exec(tx); if (mc && !/\uE000|\uE001/.test(mc[0])) { const lead = new RegExp('[\\s,·•|–—-]*' + mc[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).exec(tx); if (!tv.loc && !used.loc) { replaceInPara(c, mc[0], '\uE000' + FLD.indexOf('loc') + '\uE001'); used.loc = 1; } else replaceInPara(c, lead ? lead[0] : mc[0], ''); continue; } const mh = HON.exec(tx); if (mh) { replaceInPara(c, mh[0], ''); continue; } const mp = PHR.exec(tx); if (mp && !/\uE000|\uE001/.test(mp[0])) { replaceInPara(c, mp[0], ''); continue; } break; } });
          { let rs = clones.map(paraText).join('\n').replace(/\uE000\d\uE001/g, ' '); if (CITY.test(rs) || /(?:19|20)\d{2}/.test(rs) || /[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,}/.test(rs)) dirty = true; }
          if (dirty) { keys.forEach(k => { unbound.push(k + '(جديد)'); delete cur[k]; }); return; }
          clones.forEach(c => { FLD.forEach(f => { Array.from(c.getElementsByTagNameNS(W, 't')).forEach(t => { if (t.textContent.includes('\uE000' + FLD.indexOf(f) + '\uE001')) { t.textContent = t.textContent.split('\uE000' + FLD.indexOf(f) + '\uE001').join(nv[f]); t.setAttribute('xml:space', 'preserve'); } }); }); });
          clones.forEach(c => { const ts = Array.from(c.getElementsByTagNameNS(W, 't')); const SEP = /[\s|·,–—-]+$/, SEP0 = /^[\s|·,–—-]+/; for (let q = ts.length - 1; q >= 0; q--) { if (!ts[q].textContent.trim()) continue; ts[q].textContent = ts[q].textContent.replace(SEP, ''); break; } for (let q = 0; q < ts.length; q++) { if (!ts[q].textContent.trim()) continue; ts[q].textContent = ts[q].textContent.replace(SEP0, ''); break; } });
          const alltext = clones.map(paraText).join('\n'); const wantF = FLD.filter(f => nv[f]);
          const okAll = wantF.every(f => used[f] ? alltext.includes(nv[f]) : false) || wantF.every(f => alltext.includes(nv[f]));
          const missing = wantF.filter(f => !alltext.includes(nv[f]));
          if (missing.length || /\uE000|\uE001/.test(alltext)) { keys.forEach(k => { if (nv[(/^inp-edu-([a-z]+)#/.exec(k) || [])[1]]) unbound.push(k + '(جديد)'); delete cur[k]; }); return; }
          const par = after.parentNode; let ref = after.nextSibling; clones.forEach(c => { if (!paraText(c).trim()) return; par.insertBefore(c, ref); }); after = clones.filter(c => paraText(c).trim()).pop() || after;
          keys.forEach(k => { bound.push(k + '(جديد)'); delete cur[k]; });
        });
      }
    } catch (eEdu) { window.__eduInsErr = String(eEdu); }
    const INS = {};
    Object.keys(cur).filter(k => !(k in BASE) && cur[k] && !newEntryKey(BASE, k)).sort((a, b) => (+a.split('~')[1] || 0) - (+b.split('~')[1] || 0)).forEach(k => {
      const pre = k.split('~')[0]; const j = +k.split('~')[1];
      let last = INSERTABLE(k) ? (INS[pre] || PM[pre + '~' + (j - 1)]) : null;
      if (last && last.parentNode) {
        const c = last.cloneNode(true); const ts = Array.from(c.getElementsByTagNameNS(W, 't')); const t0 = ts.find(t => t.textContent.trim()) || ts[0];
        if (t0 && fillKeep(ts, cur[k])) { last.parentNode.insertBefore(c, last.nextSibling); INS[pre] = c; bound.push(k + '(جديد)'); return; } if (t0) { const keep = /^[\s•\-*\u2012-\u2015]+/.exec(ts.map(t => t.textContent).join('')); ts.forEach(t => { t.textContent = ''; }); t0.textContent = (keep ? keep[0] : '') + cur[k]; last.parentNode.insertBefore(c, last.nextSibling); INS[pre] = c; bound.push(k + '(جديد)'); return; }
      }
      unbound.push(k + '(جديد)');
    });
    // sections typed for a document that lacks them: heading + paragraphs in the document's own heading/body styles
    const NEWSEC = {}; const noteDone = k => { NEWSEC[k] = 1; };
    const body = doc.getElementsByTagNameNS(W, 'body')[0];
    let tplH = null; try {
      const U0 = UNITS['inp-exp-company'] && UNITS['inp-exp-company'][0]; let top = U0 ? (Array.isArray(U0) ? U0[0] : U0) : null; while (top && top.parentNode !== body) top = top.parentNode;
      for (let n = top && top.previousSibling; n; n = n.previousSibling) { if (n.nodeType === 1 && n.localName === 'p' && paraText(n).trim() && paraText(n).trim().length < 40) { tplH = n; break; } }
      if (!tplH) { tplH = Array.from(doc.getElementsByTagNameNS(W, 'p')).find(q => { const t = paraText(q).trim(); return t && t.length < 30 && /[A-Za-z\u0600-\u06FF]/.test(t) && t === t.toUpperCase() && t !== t.toLowerCase(); }) || null; }
      if (!tplH) for (const q of Array.from(body.childNodes)) { if (q.nodeType === 1 && q.localName === 'p' && paraText(q).trim() && paraText(q).trim().length < 30 && q !== body.firstChild) { tplH = q; break; } }
    } catch (e) { tplH = null; }
    const setP = (c, text) => { const ts = Array.from(c.getElementsByTagNameNS(W, 't')); let t0 = ts.find(t => t.textContent.trim()) || ts[0]; if (!t0) { const r = doc.createElementNS(W, 'w:r'); t0 = doc.createElementNS(W, 'w:t'); r.appendChild(t0); c.appendChild(r); } ts.forEach(t => { t.textContent = ''; }); t0.setAttribute('xml:space', 'preserve'); t0.textContent = text; };
    const hTxt = (tplH ? Array.from(tplH.getElementsByTagNameNS(W, 't')).map(t => t.textContent).join('').trim() : ''); const hUp = hTxt.length > 3 && hTxt === hTxt.toUpperCase() && hTxt !== hTxt.toLowerCase(); /* orig92: new headings follow the source heading's case */
    /* orig95: a new section heading clones the heading of the section it FOLLOWS (nearest preceding short bordered/caps paragraph), so its rule matches its neighbours */
    const headNear = anc => { for (let n = anc; n; n = n.previousSibling) { if (n.nodeType !== 1 || n.localName !== 'p') continue; const t = paraText(n).trim(); const ppr = Array.from(n.childNodes).find(x => x.localName === 'pPr'); if (t && t.length < 40 && ppr && (ppr.getElementsByTagNameNS(W, 'pBdr')[0] || ppr.getElementsByTagNameNS(W, 'outlineLvl')[0] || ppr.getElementsByTagNameNS(W, 'pStyle')[0] && /head|title|عنوان/i.test(ppr.getElementsByTagNameNS(W, 'pStyle')[0].getAttributeNS(W, 'val') || ''))) return n; } return null; };
    const mkHeadAt = (t, anc) => { const h = headNear(anc); if (!h) return mkHead(t); const c = h.cloneNode(true); setP(c, hUp && !AR0() ? t.toUpperCase() : t); return c; };
    const mkHead = t => { const c = tplH.cloneNode(true); setP(c, hUp && !AR0() ? t.toUpperCase() : t); return c; };
    const AR0 = () => S.dir === 'rtl';
    /* orig92: body size and colour of a new line = the source's own body text (the most common run style in its longer paragraphs), not the document default */
    const bodyRef = (() => { const cnt = {}; Array.from(doc.getElementsByTagNameNS(W, 'p')).forEach(q => { const tx = Array.from(q.getElementsByTagNameNS(W, 't')).map(t => t.textContent).join(''); if (tx.length < 40) return; const r = Array.from(q.getElementsByTagNameNS(W, 'r')).find(r => r.getElementsByTagNameNS(W, 'sz')[0]); if (!r) return; const z = r.getElementsByTagNameNS(W, 'sz')[0].getAttributeNS(W, 'val'); const c = r.getElementsByTagNameNS(W, 'color')[0]; const k = z + '|' + (c ? c.getAttributeNS(W, 'val') : ''); cnt[k] = (cnt[k] || 0) + 1; }); const best = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0]; return best ? { sz: best.split('|')[0], col: best.split('|')[1] } : null; })();
    const labRef = (() => { for (const q of Array.from(doc.getElementsByTagNameNS(W, 'p'))) { const r = Array.from(q.getElementsByTagNameNS(W, 'r')).find(x => x.getElementsByTagNameNS(W, 't')[0] && x.getElementsByTagNameNS(W, 't')[0].textContent.trim()); if (!r) continue; const tt = r.getElementsByTagNameNS(W, 't')[0].textContent.trim(); const rp = r.getElementsByTagNameNS(W, 'rPr')[0]; if (rp && rp.getElementsByTagNameNS(W, 'b')[0] && /^[A-Za-z\u0600-\u06FF ]{3,26}:$/.test(tt) && Array.from(q.getElementsByTagNameNS(W, 'r')).length >= 2) return rp; } return null; })();
    const hasBul = Array.from(doc.getElementsByTagNameNS(W, 'p')).some(q => /^[•\-–]\s/.test(paraText(q).trim()));
    const mkBody = t => {
      const c = tplH.cloneNode(true); setP(c, t);
      const ppr = Array.from(c.childNodes).find(n => n.localName === 'pPr'); if (ppr) Array.from(ppr.childNodes).forEach(n => { if (['pStyle', 'outlineLvl', 'keepNext', 'pBdr', 'shd'].includes(n.localName)) ppr.removeChild(n); });
      const q = PM['inpSoftSkills~0'] || PM['inpTechSkills~0'] || PM['inpLanguages~0']; const bsz = q && q.getElementsByTagNameNS(W, 'sz')[0] ? q.getElementsByTagNameNS(W, 'sz')[0].getAttributeNS(W, 'val') : null;
      Array.from(c.getElementsByTagNameNS(W, 'rPr')).forEach(r => { Array.from(r.childNodes).forEach(n => { if (['b', 'bCs', 'color', 'caps', 'smallCaps', 'sz', 'szCs', 'rStyle', 'u'].includes(n.localName)) r.removeChild(n); }); const bz = bsz || (bodyRef && bodyRef.sz); if (bz) { const z = doc.createElementNS(W, 'w:sz'); z.setAttributeNS(W, 'w:val', bz); r.appendChild(z); const z2 = doc.createElementNS(W, 'w:szCs'); z2.setAttributeNS(W, 'w:val', bz); r.appendChild(z2); } if (!bsz && bodyRef && bodyRef.col) { const c = doc.createElementNS(W, 'w:color'); c.setAttributeNS(W, 'w:val', bodyRef.col); r.appendChild(c); } });
      /* orig93: a "Label: value" line gets the label run style of the source's own labelled lines (bold etc.) */
      try { const tx = t; const mm = /^([^:|]{2,26}:)(\s.*)$/.exec(tx); if (mm && labRef) { const rs = Array.from(c.getElementsByTagNameNS(W, 'r')); const r0 = rs.find(r => r.getElementsByTagNameNS(W, 't')[0] && r.getElementsByTagNameNS(W, 't')[0].textContent === tx); if (r0) { const r1 = r0.cloneNode(true); r0.getElementsByTagNameNS(W, 't')[0].textContent = mm[2].replace(/^\s+/, ''); r0.getElementsByTagNameNS(W, 't')[0].setAttribute('xml:space', 'preserve'); r1.getElementsByTagNameNS(W, 't')[0].textContent = mm[1] + '\u00a0'; r1.getElementsByTagNameNS(W, 't')[0].setAttribute('xml:space', 'preserve'); const rp = r1.getElementsByTagNameNS(W, 'rPr')[0]; if (rp) { ['b', 'bCs', 'color'].forEach(n => Array.from(rp.getElementsByTagNameNS(W, n)).forEach(x => rp.removeChild(x))); Array.from(labRef.childNodes).forEach(n => { if (['b', 'bCs', 'color'].includes(n.localName)) rp.insertBefore(n.cloneNode(true), rp.firstChild); }); } r0.parentNode.insertBefore(r1, r0); } } } catch (e) {}
      return c;
    };
    const AR = (S.dir === 'rtl' || /[\u0600-\u06FF]/.test((cur.inpName || '') + (cur.inpTitle || '') + (cur.inpSummary || '') + (cur.inpMajor || '') + (cur.inpSchool || ''))); const T = (en, ar) => AR ? ar : en;
    const listOf = f => Object.keys(cur).filter(k => k.startsWith(f + '~')).sort((a, b) => +a.split('~')[1] - +b.split('~')[1]).map(k => cur[k]).filter(Boolean);
    const hasBase = f => Object.keys(BASE).some(k => (k === f || k.startsWith(f + '~')) && BASE[k]);
    const sepOf = AR ? '، ' : ', ';
    const secs = [];
    window.__dbgSec = { tplH: !!tplH, base: Object.keys(BASE).filter(k => !k.includes('#')).map(k => k + '=' + String(BASE[k]).slice(0, 12)).join('; '), cur: Object.keys(cur).filter(k => !k.includes('#')).map(k => k + '=' + String(cur[k]).slice(0, 12)).join('; ') };
    if (tplH && !S.phOn) {
      if (cur.inpSummary && !BASE.inpSummary) secs.push({ before: true, title: T('Summary', 'الملخص'), lines: [cur.inpSummary], keys: ['inpSummary'] });
      if (!['inpSchool', 'inpDegree', 'inpMajor', 'inpEduYear', 'inpGpa'].some(hasBase)) {
        const ed = []; const deg = [cur.inpDegree, cur.inpMajor].filter(Boolean).join(AR ? ' - ' : ' in ');
        if (deg || cur.inpSchool || cur.inpEduYear) ed.push([deg, cur.inpSchool].filter(Boolean).join(' - ') + (cur.inpEduYear ? ' (' + cur.inpEduYear + ')' : ''));
        if (cur.inpGpa) ed.push(T('GPA: ', 'المعدل: ') + cur.inpGpa);
        if (ed.length) secs.push({ title: T('Education', 'التعليم'), lines: ed, keys: ['inpSchool', 'inpDegree', 'inpMajor', 'inpEduYear', 'inpGpa'] });
      }
      const sk = []; const skKeys = [];
      [['inpTechSkills', T('Technical: ', 'المهارات التقنية: ')], ['inpTools', T('Tools: ', 'الأدوات: ')], ['inpSoftSkills', T('Soft skills: ', 'المهارات الشخصية: ')], ['inpLanguages', T('Languages: ', 'اللغات: ')]].forEach(([f, lab]) => { if (!hasBase(f) && listOf(f).length) { sk.push(lab + listOf(f).join(sepOf)); skKeys.push(f); } });
      if (sk.length) {
        const have = ['inpTechSkills', 'inpTools', 'inpSoftSkills', 'inpLanguages'].some(hasBase);
        /* orig104: skills-type lines (technical, tools, soft) go after the Skills paragraph and language lines after the Languages paragraph; only when that kind has no paragraph in the source do they fall back to the last list paragraph */
        const __pick = re => { let r = Object.keys(PM).filter(k => re.test(k) && PM[k] && PM[k].parentNode).map(k => PM[k]).pop() || null; if (!r) { const ks = Object.keys(BASE).filter(k => re.test(k) && BASE[k]); const allP = Array.from(doc.getElementsByTagNameNS(W, 'p')); for (const k of ks) { const q = allP.find(x => paraText(x).includes(BASE[k])); if (q) r = q; } } return r; };
        const __any = /^(inpTechSkills|inpTools|inpSoftSkills|inpLanguages)~/;
        const __grp = [[/^(inpTechSkills|inpTools|inpSoftSkills)~/, /^(inpTechSkills|inpTools|inpSoftSkills)$/], [/^inpLanguages~/, /^inpLanguages$/]];
        let __placed = 0;
        if (have) __grp.forEach(([re, fre]) => { const idx = skKeys.map((f, i) => fre.test(f) ? i : -1).filter(i => i >= 0); if (!idx.length) return; const anc = __pick(re) || __pick(__any); if (!anc) return; let ref = anc; idx.forEach(i => { const n = mkBody(sk[i]); ref.parentNode.insertBefore(n, ref.nextSibling); ref = n; }); __placed += idx.length; });
        const anc2 = (have && __placed === sk.length) ? true : null;
        if (anc2) { skKeys.forEach(noteDone); bound.push(skKeys[0] + '(جديد)'); }
        else secs.push({ title: T('Skills', 'المهارات'), lines: sk, keys: skKeys });
      }
      if (!hasBase('inpAchievements') && listOf('inpAchievements').length) {
        /* place it in the same column/section flow as the last existing list section (languages, skills, certifications), not after the whole table at the page end */
        let ancA = null; const allP2 = Array.from(doc.getElementsByTagNameNS(W, 'p'));
        const kA = Object.keys(BASE).filter(k => /^(inpLanguages|inpSoftSkills|inpTools|inpTechSkills|inp-cert)/.test(k) && BASE[k]);
        for (const k of kA) { const q = allP2.find(x => paraText(x).includes(BASE[k]) && x.parentNode); if (q) { ancA = q; if (/^inpLanguages/.test(k)) break; } }
        if (ancA) { let ref = ancA; [mkHeadAt(T('Achievements', 'الإنجازات'), ancA)].concat(listOf('inpAchievements').map(x => mkBody((hasBul && !AR ? '•  ' : '') + x))).forEach(n2 => { ref.parentNode.insertBefore(n2, ref.nextSibling); ref = n2; }); noteDone('inpAchievements'); bound.push('inpAchievements(جديد)'); }
        else secs.push({ title: T('Achievements', 'الإنجازات'), lines: listOf('inpAchievements'), keys: ['inpAchievements'] });
      }
      if (!hasBase('inpCourses') && (cur.inpCourses || listOf('inpCourses').length)) {
        const cl = listOf('inpCourses').length ? listOf('inpCourses') : [cur.inpCourses];
        secs.push({ title: T('Courses', 'الدورات'), lines: cl, keys: ['inpCourses'] });
      }
      secs.forEach(sc => {
        const els = [mkHead(sc.title)].concat(sc.lines.map(mkBody));
        if (sc.before) els.forEach(e => tplH.parentNode.insertBefore(e, tplH));
        else { const sp = Array.from(body.childNodes).find(n => n.localName === 'sectPr'); els.forEach(e => body.insertBefore(e, sp || null)); }
        sc.keys.forEach(noteDone); bound.push(sc.keys[0] + '(جديد)');
      });
      // education exists in the source but has no GPA line: add one right after the education paragraph
      if (cur.inpGpa && !BASE.inpGpa && hasBase('inpSchool') && !NEWSEC.inpGpa) {
        const sc = BASE.inpSchool || BASE.inpDegree || ''; const ep = sc ? Array.from(doc.getElementsByTagNameNS(W, 'p')).find(q => paraText(q).includes(sc)) : null;
        if (ep && ep.parentNode) { const n = mkBody(T('GPA: ', 'المعدل: ') + cur.inpGpa); ep.parentNode.insertBefore(n, ep.nextSibling); noteDone('inpGpa'); bound.push('inpGpa(جديد)'); }
      }
      /* orig111: a template placeholder line for the city ("City, State ZIP Code") is the slot of an absent city: replaced in place, never duplicated onto the contact line */
      let cityDone = false;
      if (cur.inpCity && !BASE.inpCity) { const cph = Array.from(doc.getElementsByTagNameNS(W, 'p')).find(q => /^\s*city,\s*state(\s*zip(\s*code)?)?\s*$/i.test(paraText(q))); if (cph) { setP(cph, cur.inpCity); noteDone('inpCity'); bound.push('inpCity(placeholder)'); cityDone = true; } }
      const links = [cur.inpPhone && !BASE.inpPhone ? cur.inpPhone : '', cur.inpCity && !BASE.inpCity && !cityDone ? cur.inpCity : '', cur.inpLinkedin && !BASE.inpLinkedin ? cur.inpLinkedin : '', cur.inpGithub && !BASE.inpGithub ? cur.inpGithub : ''].filter(Boolean);
      if (links.length) {
        const em = BASE.inpEmail || cur.inpEmail || ''; const cp = em ? Array.from(doc.getElementsByTagNameNS(W, 'p')).find(q => paraText(q).includes(em)) : null;
        const ts = cp ? Array.from(cp.getElementsByTagNameNS(W, 't')) : [];
        /* orig91: a placeholder link of the same kind already on the contact line is REPLACED, never duplicated */
        [['inpLinkedin', /[\w.\-\/:]*linkedin[\w.\-\/%]*/i], ['inpGithub', /[\w.\-\/:]*github[\w.\-\/%]*/i]].forEach(([id, re]) => { const v = (cur[id] || '').trim(); if (!v || BASE[id]) return; const t = ts.find(x => re.test(x.textContent)); if (!t) return; t.textContent = t.textContent.replace(re, v); t.setAttribute('xml:space', 'preserve'); const ix = links.indexOf(cur[id]); if (ix >= 0) links.splice(ix, 1); noteDone(id); });
        if (ts.length && links.length) { const last = ts[ts.length - 1]; last.setAttribute('xml:space', 'preserve'); last.textContent += ' | ' + links.join(' | '); if (cur.inpPhone && !BASE.inpPhone) noteDone('inpPhone'); if (cur.inpCity && !BASE.inpCity) noteDone('inpCity'); if (cur.inpLinkedin && !BASE.inpLinkedin) noteDone('inpLinkedin'); if (cur.inpGithub && !BASE.inpGithub) noteDone('inpGithub'); bound.push('links(جديد)'); }
      }
    }
    const isNewSec = k => NEWSEC[k.split('~')[0]];
    for (let q = unbound.length - 1; q >= 0; q--) if (isNewSec(String(unbound[q]).replace(/\(.*$/, ''))) unbound.splice(q, 1);
    // a typed entry field (experience city, date, project role/tech, certificate issuer/year) the source line did not have: it joins that entry's own heading line, so the export carries it
    const META_DONE = new Set();
    Object.keys(cur).filter(k => cur[k] && !BASE[k] && !k.includes('~') && /#\d+$/.test(k) && !newEntryKey(BASE, k)).forEach(k => { /* orig141: a typed field of a NEW (added) row belongs to its own cloned entry, never to the heading line of the original entry at that form position */
      try {
        const f = k.replace(/#\d+$/, ''), i = +k.split('#')[1]; const h = Object.keys(GROUPS).find(g => GROUPS[g].includes(f)); if (!h || /details$/.test(f) || f === h) return;
        const U = UNITS[h] && UNITS[h][i]; let p0 = null;
        if (U) { const root = Array.isArray(U) ? U[0] : U; if (!root) return; const ps = root.localName === 'p' ? [root] : Array.from(root.getElementsByTagNameNS(W, 'p')); p0 = ps.find(q => paraText(q).trim()); }
        else { const hv = String(BASE[h + '#' + i] || cur[h + '#' + i] || '').replace(/\s+/g, ' ').trim(); if (hv) p0 = Array.from(doc.getElementsByTagNameNS(W, 'p')).find(q => paraText(q).replace(/\s+/g, ' ').includes(hv)); }
        if (!p0) return;
        const ts = Array.from(p0.getElementsByTagNameNS(W, 't')).filter(t => t.textContent.length); const tl = ts[ts.length - 1]; if (!tl) return;
        tl.textContent = tl.textContent.replace(/[\s|،,;]+$/, '') + ' | ' + cur[k]; tl.setAttribute('xml:space', 'preserve'); META_DONE.add(k); bound.push(k + '(أُضيف لسطر العنصر)');
      } catch (e) {}
    });
    Object.keys(cur).filter(k => cur[k] && !(BASE[k]) && !isNewSec(k) && !k.includes('~') && !newEntryKey(BASE, k) && !(k in BASE && BASE[k]) && !META_DONE.has(k)).forEach(k => unbound.push(k + '(لا يوجد مكانه في الملف الأصلي)'));
    removeP.forEach(p => p.parentNode && p.parentNode.removeChild(p));
    const ENTRY_DONE = {};
    Object.keys(GROUPS).forEach(h => {
      const map = (S.map && S.map[h]) || []; const nb = baseCount(S.base, h); const nc = document.querySelectorAll('.' + h).length; const U = UNITS[h];
      if (nb === 0 && nc > 0 && tplH && !S.phOn) {
        // the source has no such section: build one from the cards typed in the form (heading + lines in the document's own styles)
        const g = i => f => (cur[f + '#' + i] || '').trim(); const lines = [];
        for (let i = 0; i < nc; i++) { const v = g(i); const det = Object.keys(cur).filter(k => GROUPS[h].some(f => /details$/.test(f) && k.startsWith(f + '#' + i + '~'))).sort((x, y) => +x.split('~')[1] - +y.split('~')[1]).map(k => cur[k]).filter(Boolean);
          if (h === 'inp-exp-company') { const l1 = [[v('inp-exp-role'), v('inp-exp-company')].filter(Boolean).join(' - '), v('inp-exp-city'), v('inp-exp-date')].filter(Boolean).join('  '); if (l1) lines.push(l1); }
          else if (h === 'inp-proj-name') { const l1 = [v('inp-proj-name'), v('inp-proj-role')].filter(Boolean).join(' - '); if (l1) lines.push(l1); if (v('inp-proj-tech')) lines.push(T('Technologies: ', 'التقنيات: ') + v('inp-proj-tech')); }
          else { const l1 = [v('inp-cert-name'), v('inp-cert-issuer')].filter(Boolean).join(' - ') + (v('inp-cert-year') ? ' (' + v('inp-cert-year') + ')' : ''); if (l1.trim()) lines.push(l1); }
          det.forEach(d => lines.push('\u2022 ' + d)); }
        if (lines.length) { const els = [mkHead(h === 'inp-exp-company' ? T('Work Experience', 'الخبرة العملية') : h === 'inp-proj-name' ? T('Projects', 'المشاريع') : T('Certifications', 'الشهادات'))].concat(lines.map(mkBody)); const sp = Array.from(body.childNodes).find(n => n.localName === 'sectPr'); els.forEach(e => body.insertBefore(e, sp || null)); ENTRY_DONE[h] = true; bound.push(h + '(قسم جديد)'); }
        else if (!Array.from(document.querySelectorAll('.' + h)).some(e => e.value)) ENTRY_DONE[h] = true;
        return;
      }
      const changed = map.length !== nb || map.some((m, p) => m !== p);
      if (!changed && nc === nb) return;
      if (!U || U.length !== nb || map.length !== nc) return; // not supported or state unknown: the count check below blocks the export
      const fields = GROUPS[h]; let ok = true;
      const rowEl = U[0] && U[0].localName === 'tc' ? U[0].parentNode : null; const rowTotal = rowEl ? Array.from(rowEl.childNodes).filter(n => n.localName === 'tc').reduce((s, tc) => s + ((Array.from(tc.getElementsByTagNameNS(W, 'tcW'))[0] || { getAttributeNS: () => 0 }).getAttributeNS(W, 'w') * 1 || 0), 0) : 0;
      const present = new Set(map.filter(m => m !== null));
      for (let b = 0; b < nb; b++) if (!present.has(b)) { const _els = unitEls(U[b]); const _last = _els[_els.length - 1]; let _sp = _last && _last.nextSibling; while (_sp && _sp.nodeType !== 1) _sp = _sp.nextSibling; /* orig140: the empty spacer paragraph that follows a deleted entry goes with it, so two spacers never add up between the neighbours */ const _rm = (_sp && _sp.localName === 'p' && !paraText(_sp).trim() && !_sp.getElementsByTagNameNS(W, 'drawing').length && !_sp.getElementsByTagNameNS(W, 'sectPr').length && !_els.includes(_sp)) ? _sp : null; _els.forEach(el => el.parentNode && el.parentNode.removeChild(el)); if (_rm && _rm.parentNode) _rm.parentNode.removeChild(_rm); }
      const tb = map.find(m => m !== null); const tpos = map.indexOf(tb);
      const tmpl = tb === undefined ? null : unitEls(U[tb]).map(el => el.cloneNode(true));
      if (map.some(m => m === null) && !tmpl) ok = false;
      const lastEl = {}; // base index -> last element placed after it
      for (let p = 0; p < map.length && ok; p++) {
        if (map[p] !== null) continue;
        if (!Object.keys(cur).some(k => cur[k] && GROUPS[h].some(f => k === f + '#' + p || k.startsWith(f + '#' + p + '~')))) continue; /* untouched blank card: nothing to export, no empty stub */
        const clone = tmpl.map(el => el.cloneNode(true));
        fields.forEach(f => { if (/details$/.test(f)) {
          const lines = Object.keys(cur).filter(k => k.startsWith(f + '#' + p + '~')).sort((a, b) => +a.split('~')[1] - +b.split('~')[1]).map(k => cur[k]);
          const _dset = new Set(Object.keys(cur).filter(k => k.startsWith(f + '#' + tpos + '~')).map(k => String(cur[k] || '').replace(/\s+/g, ' ').trim()).filter(Boolean).filter(t => Array.from(doc.getElementsByTagNameNS(W, 'p')).filter(q => paraText(q).replace(/\s+/g, ' ').trim() === t).length < 2)); /* docx76: a line that repeats in several entries (a 'Key Achievements' label) is structure, not a detail slot */ const bps = clone.filter((el, ix) => ix > 0 && el.localName === 'p' && (isBulletP(el) || _dset.has(paraText(el).replace(/\s+/g, ' ').trim()))).concat(clone.flatMap(el => el.localName === 'p' ? [] : pElems(el).filter(isBulletP)));
          bps.forEach((bp, ix) => { if (ix < lines.length) setText(bp, lines[ix]); else { const ci = clone.indexOf(bp); if (ci >= 0) clone.splice(ci, 1); else if (ix > 0 || lines.length === 0) { if (bp.parentNode) bp.parentNode.removeChild(bp); } else setText(bp, ''); } });
          if (!bps.length && lines.length) { const o1 = cur[f + '#' + tpos + '~0'] || ''; if (!o1 || !fillClone(clone, o1, lines.join(' '))) { ok = false; (S.fail = S.fail || []).push('details:no-bullets'); } } else if (lines.length > bps.length) { if (!bps.length) { ok = false; } else { let last = bps[bps.length - 1]; for (let ix = bps.length; ix < lines.length; ix++) { const c = last.cloneNode(true); setText(c, lines[ix]); const ci = clone.indexOf(last); if (ci >= 0) clone.splice(ci + 1, 0, c); else last.parentNode.insertBefore(c, last.nextSibling); last = c; } } }
        } else { const o = cur[f + '#' + tpos] || '', v = cur[f + '#' + p] || ''; if (o && o !== v) { if (!fillClone(clone, o, v)) { ok = false; (S.fail = S.fail || []).push(f + ':' + o); } } else if (!o && v) { if (!((f === 'inp-exp-city' && addCity(clone, cur['inp-exp-company#' + p], v)) || (f === 'inp-exp-date' && addDateTab(clone, [cur['inp-exp-role#' + p], cur['inp-exp-role#' + tpos]], v, doc)) || (f === 'inp-exp-date' && addInline(clone, [cur['inp-exp-company#' + p], cur['inp-exp-company#' + tpos], cur['inp-exp-role#' + p], cur['inp-exp-role#' + tpos]], v, false)) || (f === 'inp-exp-role' && addInline(clone, [cur['inp-exp-company#' + p], cur['inp-exp-company#' + tpos]], v, true)))) { ok = false; (S.fail = S.fail || []).push(f + ':empty-template'); } } } });
        for (let _ci = clone.length - 1; _ci >= 0; _ci--) { const _e = clone[_ci]; if (_e.localName === 'p' && /[|\u060C,\-\u2013\u2014\u00B7]/.test(paraText(_e)) && !paraText(_e).replace(/[\s|\u060C,\-\u2013\u2014\u00B7]/g, '').length && _ci > 0) clone.splice(_ci, 1); } /* docx83: a company/city line left holding only separators (role-only new entry) is dropped, never a stray ' | ' line */
        const nextB = map.slice(p + 1).find(m => m !== null);
        if (nextB !== undefined) { const anchor = unitEls(U[nextB])[0]; clone.forEach(el => anchor.parentNode.insertBefore(el, anchor));
          /* orig144: a row added ABOVE the first entry: the old first entry now follows another entry, so its heading takes the spacing the later entries' headings have (the first heading's own spacing stays on the new first entry) */
          try { if (nextB === 0 && nb > 1 && anchor.localName === 'p' && U[1]) { const sp = e => { const pp = e && Array.from(e.childNodes).find(n => n.localName === 'pPr'); return pp && Array.from(pp.childNodes).find(n => n.localName === 'spacing'); }; const src = sp(unitEls(U[1])[0]), cur0 = sp(anchor); if (src && unitEls(U[1])[0].localName === 'p') { const nw = src.cloneNode(true); if (cur0) cur0.parentNode.replaceChild(nw, cur0); else { let pp = Array.from(anchor.childNodes).find(n => n.localName === 'pPr'); if (!pp) { pp = anchor.ownerDocument.createElementNS(W, 'w:pPr'); anchor.insertBefore(pp, anchor.firstChild); } pp.appendChild(nw); } } } } catch (e) {} }
        else { const prevB = map.slice(0, p).reverse().find(m => m !== null); const key = prevB === undefined ? tb : prevB; const after = lastEl[key] || unitEls(U[key])[unitEls(U[key]).length - 1]; let ref = after.nextSibling; clone.forEach(el => { after.parentNode.insertBefore(el, ref); }); lastEl[key] = clone[clone.length - 1]; }
      }
      /* docx80: entries added into one cell of a page-layout table make that row taller than before; a row that may not split would jump whole to the next page and leave page 1 empty, so such a row may split across pages */ try { if (ok && map.some(m => m === null) && Array.isArray(U[0])) { const tc0 = anc(U[0][0], 'tc'); const tr0 = tc0 && anc(tc0, 'tr'); if (tr0) Array.from(tr0.getElementsByTagNameNS(W, 'cantSplit')).forEach(e => e.parentNode.removeChild(e)); } } catch (e) {}
      if (ok && rowEl) equalizeRow(rowEl, rowTotal);
      if (ok) { ENTRY_DONE[h] = true; bound.push(h + '(إضافة/حذف عناصر)'); } else unbound.push(h + '(عنصر جديد: بعض حقوله ليس لها مكان في الملف الأصلي)');
    });
    // growth: added entries make the page longer; reclaim the empty spacer paragraphs between blocks (no text is shrunk)
    if (Object.keys(GROUPS).some(h => ((S.map && S.map[h]) || []).some(m => m === null))) {
      const el = (n) => doc.createElementNS(W, 'w:' + n);
      Array.from(doc.getElementsByTagNameNS(W, 'p')).forEach(p => {
        if (paraText(p).trim() || p.getElementsByTagNameNS(W, 'drawing').length || p.getElementsByTagNameNS(W, 'pict').length || p.getElementsByTagNameNS(W, 'br').length || p.getElementsByTagNameNS(W, 'sectPr').length) return;
        let ppr = Array.from(p.childNodes).find(x => x.localName === 'pPr'); if (!ppr) { ppr = el('pPr'); p.insertBefore(ppr, p.firstChild); }
        Array.from(ppr.childNodes).filter(x => x.localName === 'spacing' || x.localName === 'rPr').forEach(x => ppr.removeChild(x));
        const sp = el('spacing'); sp.setAttributeNS(W, 'w:before', '0'); sp.setAttributeNS(W, 'w:after', '0'); sp.setAttributeNS(W, 'w:line', '80'); sp.setAttributeNS(W, 'w:lineRule', 'exact'); ppr.appendChild(sp);
        const rp = el('rPr'); const sz = el('sz'); sz.setAttributeNS(W, 'w:val', '2'); rp.appendChild(sz); ppr.appendChild(rp);
      });
    }
    for (let q = unbound.length - 1; q >= 0; q--) { const m = /^(inp-(?:exp|proj|cert)-[a-z]+)#/.exec(String(unbound[q])); if (m) { const h = Object.keys(GROUPS).find(g => GROUPS[g].includes(m[1])); if (h && ENTRY_DONE[h] && baseCount(S.base, h) === 0) unbound.splice(q, 1); } }
    Object.keys(GROUPS).forEach(h => { const nc = document.querySelectorAll('.' + h).length; const nb = baseCount(S.base, h); const map = (S.map && S.map[h]) || []; const same = nb === nc && map.every((m, p) => m === p); if (!same && !ENTRY_DONE[h]) unbound.push(h + '(عدد العناصر تغيّر: ' + nb + ' إلى ' + nc + ')'); });
    Array.from(doc.getElementsByTagNameNS(W, 'p')).forEach(p => { let n = p.nextSibling; while (n && n.nodeType !== 1) n = n.nextSibling; if (n && n.localName === 'tbl' && paraText(p).trim()) { let ppr = Array.from(p.childNodes).find(x => x.localName === 'pPr'); if (!ppr) { ppr = doc.createElementNS(W, 'w:pPr'); p.insertBefore(ppr, p.firstChild); } if (!ppr.getElementsByTagNameNS(W, 'keepNext').length) { const k = doc.createElementNS(W, 'w:keepNext'); const ps = Array.from(ppr.childNodes).find(x => x.localName === 'pStyle'); ppr.insertBefore(k, ps ? ps.nextSibling : ppr.firstChild); } } }); // a heading right before a table stays with it
    // keep table rows together so a header row or a card is never left alone at the bottom of a page
    Array.from(doc.getElementsByTagNameNS(W, 'tbl')).forEach(t => {
      if (t.getElementsByTagNameNS(W, 'tbl').length || t.getElementsByTagNameNS(W, 'p').length > 14) return; // page-layout tables (they hold other tables or whole columns) are left alone
      const rows = Array.from(t.childNodes).filter(n => n.localName === 'tr');
      rows.forEach((tr, ri) => {
        let pr = Array.from(tr.childNodes).find(n => n.localName === 'trPr');
        if (!pr) { pr = doc.createElementNS(W, 'w:trPr'); const tp = Array.from(tr.childNodes).find(n => n.localName === 'tblPrEx'); tr.insertBefore(pr, tp ? tp.nextSibling : tr.firstChild); }
        if (!pr.getElementsByTagNameNS(W, 'cantSplit').length) pr.appendChild(doc.createElementNS(W, 'w:cantSplit'));
        if (ri < rows.length - 1 && rows.length <= 4) Array.from(tr.getElementsByTagNameNS(W, 'p')).forEach(p => {
          let ppr = Array.from(p.childNodes).find(n => n.localName === 'pPr'); if (!ppr) { ppr = doc.createElementNS(W, 'w:pPr'); p.insertBefore(ppr, p.firstChild); }
          if (!ppr.getElementsByTagNameNS(W, 'keepNext').length) { const k = doc.createElementNS(W, 'w:keepNext'); const first = Array.from(ppr.childNodes).find(n => n.localName === 'pStyle'); ppr.insertBefore(k, first ? first.nextSibling : ppr.firstChild); }
        });
      });
    });
    if (!S.phOn) try { /* orig80: a skills-type list whose source items all live in ONE paragraph ("Label: a • b • c") is rewritten as that paragraph, in place and in its own run style; item-level replace/clone/new-section output for the same field is removed */
      ['inpTechSkills', 'inpTools', 'inpSoftSkills', 'inpLanguages'].forEach(F => {
        const ks = Object.keys(BASE).filter(k => k.startsWith(F + '~') && BASE[k]).sort((x, y) => +x.split('~')[1] - +y.split('~')[1]);
        const LBL = { inpTechSkills: /^(Technical Skills|Skills)\s*:/i, inpTools: /^Tools/i, inpSoftSkills: /^Soft Skills\s*:/i, inpLanguages: /^Languages\s*:/i }[F]; const P = Array.from(doc.getElementsByTagNameNS(W, 'p')).find(q => { const t = q.getElementsByTagNameNS(W, 't'); return t.length >= 2 && LBL.test(t[0].textContent.trim()) ; }); if (!P) return;
        const ts = Array.from(P.getElementsByTagNameNS(W, 't')); if (ts.length < 2) return;
        const items = Object.keys(cur).filter(k => k.startsWith(F + '~') && cur[k]).sort((x, y) => +x.split('~')[1] - +y.split('~')[1]).map(k => cur[k]); if (!items.length && typeof cur[F] === 'string') String(cur[F]).split(/[,،\n]+/).map(z => z.trim()).filter(Boolean).forEach(z => items.push(z)); if (!items.length) return; if (ks.length && items.join('|') === ks.map(k => BASE[k]).join('|')) return; /* unchanged field: leave the source paragraph untouched */
        const label = ts[0].textContent; const dup = Array.from(doc.getElementsByTagNameNS(W, 'p')).filter(q => q !== P && q.parentNode && (() => { const t = paraText(q).trim(); return t.indexOf(label.trim()) === 0 && t.length > label.trim().length - 1 && (q.getElementsByTagNameNS(W, 't').length === 1 || /^[\s•]*$/.test(t.slice(label.trim().length))) && !/^(Technical|Tools|Soft|Languages)$/.test(t); })());
        const sameLabel = Array.from(doc.getElementsByTagNameNS(W, 'p')).filter(q => q !== P && q.parentNode && paraText(q).trim().indexOf(label.trim()) === 0);
        sameLabel.forEach(q => q.parentNode.removeChild(q));
        ts.forEach((t, i) => { if (i === 1) t.textContent = items.join(' • '); else if (i > 1) t.textContent = ''; });
        for (let q = unbound.length - 1; q >= 0; q--) if (String(unbound[q]).split(/[~(]/)[0] === F) unbound.splice(q, 1);
        if (!bound.includes(F)) bound.push(F);
      });
    } catch (e) { console.error('listpara', e && e.message); }
    try { phFill(doc, cur, bound, unbound, xml); } catch (e) { console.error('phFill', e && e.message); }
    S.bound = bound; S.unbound = unbound;
    zip.file('word/document.xml', new XMLSerializer().serializeToString(dedupParaIds(doc)));
    if (S.photo && !Object.keys(zip.files).some(n => /^word\/media\/.+\.(png|jpe?g)$/i.test(n))) {
      // the source has no picture: add one as a new first paragraph (3.5 cm tall, centred), with its relationship and content type
      try {
        const bm = await createImageBitmap(S.photo); const ar = bm.width / bm.height; bm.close && bm.close();
        const cy = 1260000; const cx = Math.round(cy * Math.min(1.3, Math.max(0.6, ar)));
        zip.file('word/media/jisrPhoto.png', await toImg(S.photo, 'image/png'));
        let rels = await zip.file('word/_rels/document.xml.rels').async('string');
        if (!/jisrPhoto/.test(rels)) rels = rels.replace('</Relationships>', '<Relationship Id="rIdJisrPhoto" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/jisrPhoto.png"/></Relationships>');
        zip.file('word/_rels/document.xml.rels', rels);
        let ct = await zip.file('[Content_Types].xml').async('string');
        if (!/Extension="png"/i.test(ct)) ct = ct.replace('<Override', '<Default Extension="png" ContentType="image/png"/><Override'); zip.file('[Content_Types].xml', ct);
        const d2 = new DOMParser().parseFromString(await zip.file('word/document.xml').async('string'), 'application/xml'); const body = d2.getElementsByTagNameNS(W, 'body')[0];
        if (!body.getElementsByTagName('wp:docPr').length || !Array.from(body.getElementsByTagName('wp:docPr')).some(x => x.getAttribute('name') === 'JisrPhoto')) {
          const frag = new DOMParser().parseFromString('<w:p xmlns:w="' + W + '" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="9901" name="JisrPhoto" descr="Photo"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="JisrPhoto.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdJisrPhoto"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>', 'application/xml').documentElement;
          body.insertBefore(d2.importNode(frag, true), body.firstChild);
          zip.file('word/document.xml', new XMLSerializer().serializeToString(dedupParaIds(d2)));
        }
      } catch (e) { console.error('photoAdd', e && e.message); S.unbound.push('photo(لا يمكن إضافتها)'); }
    }
    if (S.photo) {
      const media = Object.keys(zip.files).filter(n => /^word\/media\//.test(n) && /\.(png|jpe?g)$/i.test(n));
      /* photoguard: only the image that is known to be the photo is replaced: the one this export added, the one the student explicitly picked, or the only image in the file. Several images and no known photo: nothing is overwritten (a logo must never be replaced) and the photo is reported as unplaced */
      const own = media.find(n => /^word\/media\/jisrPhoto\.png$/i.test(n)); const tgt = own || (S.photoTarget && media.includes(S.photoTarget) ? S.photoTarget : (media.length === 1 ? media[0] : null));
      if (tgt) { const ext = tgt.split('.').pop().toLowerCase(); zip.file(tgt, await toImg(S.photo, ext === 'png' ? 'image/png' : 'image/jpeg')); }
      else if (media.length) { if (!S.unbound.some(u => String(u).indexOf('photo') === 0)) S.unbound.push('photo(في الملف أكثر من صورة ولم يتحدد أيها صورتك، لم تُستبدل أي صورة)'); }
    }
    return { zip, bidi: Array.from(doc.getElementsByTagNameNS(W, 'tbl')).map(t => !!t.getElementsByTagNameNS(W, 'bidiVisual').length) };
  }
  function toImg(file, mime) { return new Promise((res, rej) => { const img = new Image(); const u = URL.createObjectURL(file); img.onload = () => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); c.toBlob(b => { URL.revokeObjectURL(u); b.arrayBuffer().then(res); }, mime, 0.92); }; img.onerror = rej; img.src = u; }); }
  /* docx66: every render is tracked, so an export waits for the render that is already running (not only for a pending debounce) and always uses the latest output */
  function render() { const p = renderCore(); S.rp = p; const done = () => { if (S.rp === p) S.rp = null; }; p.then(done, done); return p; }
  async function settleRender() { for (let i = 0; i < 6 && S.rp; i++) { const cur = S.rp; try { await cur; } catch (e) {} if (S.rp === cur) S.rp = null; } }
  async function renderCore() {
    const host = $('origDocView'); if (!host) return;
    const tok = S.rtok = (S.rtok || 0) + 1; /* d86: the render number is taken first, so an older render that finishes later can never overwrite a newer one */
    { let ub0 = document.getElementById('origUpd'); if (!ub0) { ub0 = document.createElement('div'); ub0.id = 'origUpd'; ub0.textContent = host.querySelector('.docx-wrapper') ? 'جارٍ تحديث المعاينة…' : 'جارٍ تحضير المعاينة…'; ub0.style.cssText = 'position:sticky;top:4px;z-index:6;width:max-content;margin:0 auto 6px;padding:3px 10px;border-radius:12px;background:rgba(15,23,42,.85);color:#fde68a;font:12px Cairo,sans-serif;pointer-events:none'; host.insertBefore(ub0, host.firstChild); } }
    const { zip, bidi } = await patched();
    if (tok !== S.rtok) return;
    S.out = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    S.dir = /<w:bidi[ \/>]/.test(await zip.file('word/document.xml').async('string')) ? 'rtl' : 'ltr'; host.style.direction = S.dir; // direction comes from the document itself, not from the studio page
    /* orig68: keep the last preview on screen while the server draws the new one (no blank gap); a small badge shows it is updating; identical documents come from a cache; a newer edit aborts the older request */
    if (!host.querySelector('.docx-wrapper')) host.innerHTML = '';
    { let ub = document.getElementById('origUpd'); if (!ub) { ub = document.createElement('div'); ub.id = 'origUpd'; ub.textContent = 'جارٍ تحديث المعاينة…'; ub.style.cssText = 'position:sticky;top:4px;z-index:6;width:max-content;margin:0 auto 6px;padding:3px 10px;border-radius:12px;background:rgba(15,23,42,.85);color:#fde68a;font:12px Cairo,sans-serif;pointer-events:none'; host.insertBefore(ub, host.firstChild); } }
    /* orig55: the page is drawn by the server's LibreOffice from the patched DOCX (browser docx-preview scrambles anchored text boxes); falls back to docx-preview if the server route fails */
    let srv = null;
    S.__cache = S.__cache || new Map(); try { S.__ab && S.__ab.abort(); } catch (e) {} const ab = S.__ab = new AbortController();
    let ckey = ''; try { const dg = await crypto.subtle.digest('SHA-256', await S.out.arrayBuffer()); ckey = Array.from(new Uint8Array(dg)).map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { ckey = ''; }
    if (ckey && S.__cache.has(ckey)) { srv = S.__cache.get(ckey); window.__origCacheHit = (window.__origCacheHit || 0) + 1; }
    else try {
      const b64 = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(S.out); });
      const resp = await fetch('/api/cv/docx-render', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fileData: b64 }), signal: ab.signal });
      const j = await resp.json().catch(() => null); window.__origSrvErr = resp.status + ' ' + String(j && j.error || ''); if (j && j.success && j.pages && j.pages.length && j.engine === 'lo25') { srv = j; if (ckey) { S.__cache.set(ckey, j); while (S.__cache.size > 4) S.__cache.delete(S.__cache.keys().next().value); } } /* an older fallback engine mis-places shapes: not shown as the original */
    } catch (e) { srv = null; }
    if (tok !== S.rtok || !S.bytes || !$('origDocView')) return; /* a newer refresh or a clear happened meanwhile */
    { const ub = document.getElementById('origUpd'); if (ub) ub.remove(); }
    host.innerHTML = '';
    if (srv) {
      S.srvPdf = srv.pdf; const wrap = document.createElement('div'); wrap.className = 'docx-wrapper'; wrap.style.cssText = 'background:#d1d5db;display:flex;flex-direction:column;align-items:center;gap:10px';
      srv.pages.forEach(pg => { const sec = document.createElement('section'); sec.className = 'docx'; sec.style.cssText = 'width:794px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.3)'; const im = document.createElement('img'); im.src = (pg.png.slice(0, 4) === '/9j/' ? 'data:image/jpeg;base64,' : 'data:image/png;base64,') + pg.png; im.style.cssText = 'display:block;width:794px;height:auto'; im.alt = ''; sec.appendChild(im); wrap.appendChild(sec); });
      host.appendChild(wrap); window.__origSrvPages = srv.pages.length;
    } else {
      window.__origSrvPages = 0; S.srvPdf = null;
      const msg = document.createElement('div'); msg.style.cssText = 'padding:24px;text-align:center;font:14px Cairo,sans-serif;color:#7f1d1d;background:#fff'; msg.textContent = 'تعذّر عرض الملف بتصميمه الأصلي الآن. بياناتك محفوظة ولم تتغيّر، حاول مرة ثانية بعد قليل.'; host.appendChild(msg);
    }
    // docx-preview turns Word's 'auto' line spacing (a multiple of the font's own line height) into a multiple of the font SIZE, which overlaps lines; scale it to the font's natural line height (about 1.35)
    host.querySelectorAll('p').forEach(p => { const v = parseFloat(p.style.lineHeight); if (v > 0.5 && v < 1.15 && !/[a-z]/i.test(p.style.lineHeight)) p.style.lineHeight = (v * 1.35).toFixed(2); });
    // Word bullets use a private-use glyph of the Symbol/Wingdings fonts; machines without them draw an empty box, so draw a normal bullet instead
    host.querySelectorAll('style').forEach(st => { if (/font-family:\s*(Symbol|Wingdings)/i.test(st.textContent)) st.textContent = st.textContent.replace(/(content:\s*)"[^"]*"(;[^}]*?font-family:\s*)(?:Symbol|Wingdings[^;]*)/gi, '$1"\\2022\\a0"$2"DejaVu Sans", Arial'); });
    const tables = host.querySelectorAll('table'); bidi.forEach((b, i) => { if (b && tables[i]) tables[i].style.direction = 'rtl'; });
    // pagination honesty: a nearly empty last page is a stub; say so instead of hiding it (the real Word may paginate differently)
    S.pageWarn = ''; { const secs = Array.from(host.querySelectorAll('section.docx')); if (secs.length > 1) { const last = secs[secs.length - 1]; const lr = last.getBoundingClientRect(); let bottom = lr.top; last.querySelectorAll('p,td,th,img').forEach(e => { const r = e.getBoundingClientRect(); if (r.height > 0 && (e.textContent || e.tagName === 'IMG') && r.bottom > bottom) bottom = r.bottom; }); const fill = (bottom - lr.top) / Math.max(1, lr.height); S.pageWarn = fill < 0.25 ? ' | تنبيه: الملف صار ' + secs.length + ' صفحات والأخيرة شبه فارغة (' + Math.round(fill * 100) + '%). قلّل النص أو احذف عنصراً، فقد يظهر جزء صغير وحده في الصفحة الأخيرة.' : ''; } }
    fitView();
    const bar = $('origDocStatus'); if (bar) { bar.title = S.unbound.join(', '); } if (bar) bar.textContent = 'تعديلات مربوطة بالملف الأصلي: ' + (S.bound.length ? S.bound.length + ' حقل' : 'لا شيء بعد') + (S.unbound.length ? ' | غير مربوط: ' + unboundSummary(S.unbound) : '') + (S.pageWarn || ''); try { renderUnplacedNote(); } catch (e) {}
  }
  // fit the A4 page(s) to the visible width (phones and narrow panes), with +/- zoom; the page itself is untouched, only the view is scaled
  S.zoom = S.zoom || 0;
  function fitView() {
    const host = $('origDocView'); if (!host) return; const wrap = host.querySelector('.docx-wrapper'); if (!wrap) return;
    wrap.style.zoom = ''; host.style.padding = '8px';
    const secs = Array.from(host.querySelectorAll('section.docx')); const pw = Math.max(1, ...secs.map(x => x.offsetWidth), 1);
    const avail = Math.max(120, host.clientWidth - 16);
    const fit = Math.min(1, avail / (pw + 4));
    const z = S.zoom ? S.zoom : fit; S.fitZ = fit;
    wrap.style.padding = '0'; wrap.style.zoom = String(z);
    host.style.overflowX = z > fit + 0.01 ? 'auto' : 'hidden';
    const lab = $('origZoomLab'); if (lab) lab.textContent = Math.round(z * 100) + '%';
  }
  window.addEventListener('resize', () => { if (S.on) fitView(); });
  function zoomBy(f) { const cur = S.zoom || S.fitZ || 1; S.zoom = Math.max(S.fitZ || 0.3, Math.min(2, cur * f)); if (Math.abs(S.zoom - (S.fitZ || 1)) < 0.02) S.zoom = 0; fitView(); }
  function setIdle() { const bar = $('origDocStatus'); if (bar) { bar.title = ''; bar.textContent = 'ملف Word محفوظ' + (S.name ? ' («' + S.name + '»)' : '') + '. السيرة التفاعلية تعرض بياناتك الحالية، وتعديلاتك محفوظة. عرض الملف الأصلي يطبّق عليه تعديلاتك ويحسب الحقول التي لا مكان لها فيه.'; } }
  async function removeSaved() { if (!confirm('إزالة ملف Word المحفوظ من هذا المتصفح؟ سيرتك التفاعلية وتعديلاتك لن تُمسح.')) return; await deactivate(true); ensureHistEntry(); }
  function setMode(on) {
    if (on) pending(false); S.on = on; persist(); const paper = $('resumePaper'); const host = $('origDocView');
    { const tb = document.querySelector('.preview-topbar'); if (tb) tb.style.display = on ? 'none' : ''; }
    if (paper) paper.style.display = on ? 'none' : ''; if (host) host.style.display = on ? '' : 'none';
    $('origModeBtn').textContent = on ? 'العودة للقالب المقترح' : 'عرض بتصميم الملف الأصلي';
    if (on) render(); else setIdle();
  }
  function ui() {
    if ($('origBar')) return;
    const pane = document.querySelector('.preview-pane') || document.body;
    const bar = document.createElement('div'); bar.id = 'origBar'; bar.setAttribute('hidden', ''); /* orig52: user asked (19:40) to remove this bar from the UI; element kept hidden, nothing deleted */ bar.style.cssText = 'display:none !important;padding:8px 12px;background:#0f172a;color:#fff;font:13px Cairo,sans-serif;display:flex;gap:10px;align-items:center;flex-wrap:wrap;direction:rtl';
    bar.innerHTML = '<b>تم استيراد ملف Word</b><button id="origModeBtn" type="button" style="padding:6px 12px;border-radius:8px;border:0;background:#14b8a6;color:#04201d;font-weight:700;cursor:pointer">عرض بتصميم الملف الأصلي</button><span id="origDocStatus" style="opacity:.85"></span><span style="display:inline-flex;gap:4px;align-items:center"><button id="origZoomOut" type="button" style="padding:2px 10px;border-radius:8px;border:1px solid #64748b;background:transparent;color:#fff;cursor:pointer">-</button><span id="origZoomLab" style="min-width:42px;text-align:center">100%</span><button id="origZoomIn" type="button" style="padding:2px 10px;border-radius:8px;border:1px solid #64748b;background:transparent;color:#fff;cursor:pointer">+</button></span><button id="origRemoveBtn" type="button" style="padding:4px 10px;border-radius:8px;border:1px solid #64748b;background:transparent;color:#fff;cursor:pointer">إزالة الملف المحفوظ</button>';
    /* orig56: the bar's controls are rejected UI; the container lives off-screen and inert so no layout/CSS path can show it */
    bar.setAttribute('aria-hidden', 'true'); bar.setAttribute('inert', ''); bar.style.cssText = 'position:fixed;left:-99999px;top:0;width:0;height:0;overflow:hidden;visibility:hidden;display:none !important'; document.body.appendChild(bar);
    const host = document.createElement('div'); host.id = 'origDocView'; host.style.cssText = 'display:none;overflow:auto;background:#d1d5db;padding:8px'; const paper = $('resumePaper'); paper.parentNode.insertBefore(host, paper);
    $('origModeBtn').addEventListener('click', () => setMode(!S.on));
    $('origRemoveBtn').addEventListener('click', removeSaved);
    try { let lw = 0; new ResizeObserver(() => { const w = host.clientWidth; if (w && Math.abs(w - lw) > 2) { lw = w; if (S.on) fitView(); } }).observe(host); } catch (e) {}
    $('origZoomIn').addEventListener('click', () => zoomBy(1.25)); $('origZoomOut').addEventListener('click', () => zoomBy(0.8));
    window.__origHistUI && window.__origHistUI(bar);
  }
  function note(msg, ms) { const t = document.createElement('div'); t.textContent = msg; t.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:10px 16px;border-radius:10px;z-index:99999;font:14px Cairo,sans-serif'; document.body.appendChild(t); setTimeout(() => t.remove(), ms || 3500); }
  const UB_LABELS={'inp-edu-school':'التعليم: الجامعة (درجة إضافية)','inp-edu-degree':'التعليم: الدرجة (درجة إضافية)','inp-edu-major':'التعليم: التخصص (درجة إضافية)','inp-edu-year':'التعليم: السنة (درجة إضافية)','inp-edu-gpa':'التعليم: المعدل (درجة إضافية)','inp-edu-loc':'التعليم: مكان الجامعة',inpName:'الاسم',inpTitle:'المسمى المهني',inpEmail:'البريد',inpPhone:'الهاتف',inpCity:'المدينة',inpLinkedin:'LinkedIn',inpGithub:'GitHub',inpSummary:'الملخص',inpSchool:'الجامعة',inpTechSkills:'المهارات التقنية',inpSoftSkills:'المهارات الشخصية',inpTools:'الأدوات',inpLanguages:'اللغات','inp-exp-company':'الخبرة: الشركة','inp-exp-role':'الخبرة: المسمى','inp-exp-date':'الخبرة: التاريخ','inp-exp-city':'الخبرة: المدينة','inp-exp-details':'الخبرة: التفاصيل','inp-proj-name':'المشاريع: الاسم','inp-proj-role':'المشاريع: الدور','inp-proj-tech':'المشاريع: التقنيات','inp-proj-details':'المشاريع: التفاصيل','inp-cert-name':'الشهادات: الاسم','inp-cert-issuer':'الشهادات: الجهة','inp-cert-year':'الشهادات: السنة'};
function unboundSummary(list){const g={};list.forEach(k=>{const b=String(k).replace(/\(.*$/,'').replace(/\[.*$/,'').split(/[~#]/)[0];g[b]=(g[b]||0)+1});const parts=Object.keys(g).slice(0,6).map(b=>(UB_LABELS[b]||b)+(g[b]>1?' ×'+g[b]:''));return list.length+' حقل لا يوجد لها مكان في الملف الأصلي ('+parts.join('، ')+(Object.keys(g).length>6?'، …':'')+')';}
  /* orig114: persistent, touch-reachable notice for edits that have no place in the original design: names each field with a button that jumps to it; says plainly that nothing was downloaded and the values stay in the current fields (not durably saved unless the user saves); removed as soon as nothing is unplaced */
  function renderUnplacedNote() {
    let el = document.getElementById('origUnplacedNote');
    const list = (S.unbound || []); window.__origUnbound = list.slice(); window.__origBound = (S.bound || []).slice();
    if (!list.length) { if (el) el.remove(); return; }
    const ids = []; list.forEach(k => { const b = String(k).replace(/\(.*$/, '').replace(/\[.*$/, '').replace(/~\d+$/, ''); if (b && ids.indexOf(b) < 0) ids.push(b); });
    if (!el) { el = document.createElement('div'); el.id = 'origUnplacedNote'; el.setAttribute('role', 'alert'); el.style.cssText = 'margin:8px 0;padding:10px 12px;border:1px solid #f59e0b;background:rgba(245,158,11,.12);color:#fde68a;border-radius:10px;font:13px/1.7 Cairo,sans-serif;'; const f0 = document.getElementById('inpName') || document.querySelector('input[id^=inp]'); let host = f0 && f0.parentElement; while (host && host !== document.body) { const o = getComputedStyle(host).overflowY; if ((o === 'auto' || o === 'scroll') && host.scrollHeight > host.clientHeight) break; host = host.parentElement; } el.style.position = 'sticky'; el.style.top = '0'; el.style.zIndex = '50'; el.style.background = '#2b2210'; if (host && host !== document.body) host.insertBefore(el, host.firstChild); else document.body.insertBefore(el, document.body.firstChild); }
    el.innerHTML = '';
    const t = document.createElement('div'); t.textContent = 'لا مكان بعد لهذه الحقول في ملفك الأصلي، ولذلك لم يُنزَّل ملف حتى لا يفقد ما عدّلته. القيم ما زالت في الحقول الحالية.'; el.appendChild(t);
    ids.forEach(id => { const lab = UB_LABELS[id] || id; const b = document.createElement('button'); b.type = 'button'; b.textContent = 'اذهب إلى الحقل: ' + String(lab).replace(/[:：]\s*$/, ''); b.style.cssText = 'margin:6px 6px 0 0;padding:6px 10px;border-radius:8px;border:1px solid #f59e0b;background:transparent;color:#fde68a;cursor:pointer;min-height:36px'; b.addEventListener('click', () => { const mm = String(id).match(/^(.*)#(\d+)$/); const e = mm ? document.querySelectorAll('.' + mm[1])[+mm[2]] : (document.getElementById(id) || document.querySelector('.' + id)); if (e) { e.scrollIntoView({ block: 'center' }); try { e.focus(); } catch (x) {} } }); el.appendChild(b); });
  }
  function gate() { window.__gateUnbound = (S.unbound || []).slice(); if (!S.unbound.length) return true; renderUnplacedNote(); note('التصدير متوقف: ' + unboundSummary(S.unbound), 6000); return false; }
  function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }
  async function exportPdf() {
    /* orig58: the PDF is the server LibreOffice 25.8 render of the patched DOCX (real text layer), never a browser re-draw */
    if (S.srvPdf) { const bin = atob(S.srvPdf); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); download(new Blob([u8], { type: 'application/pdf' }), (S.name || 'CV') + '.pdf'); return; }
    if (S.out) { const out0 = S.out; /* docx67: cache only if the edit state did not change meanwhile */ /* orig73: the preview response no longer carries the PDF (faster); fetch it once, on export */
      const b64 = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(S.out); });
      const resp = await fetch('/api/cv/docx-render', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fileData: b64, wantPdf: true }) });
      const j = await resp.json().catch(() => null);
      if (j && j.success && j.engine === 'lo25' && j.pdf) { if (S.out === out0) S.srvPdf = j.pdf; const bin = atob(j.pdf); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); download(new Blob([u8], { type: 'application/pdf' }), (S.name || 'CV') + '.pdf'); return; }
    }
    throw new Error('لا توجد معاينة جاهزة للملف الأصلي حالياً');
    const host = $('origDocView'); const css = Array.from(host.querySelectorAll('style')).map(s => s.outerHTML).join('\n');
    const clone = host.cloneNode(true);
    for (const im of Array.from(clone.querySelectorAll('img'))) { try { const r = await fetch(im.src); const b = await r.blob(); im.src = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); }); } catch (e) {} }
    clone.querySelectorAll('table').forEach(t => { if (!t.querySelector('table') && t.querySelectorAll('p').length <= 14) { t.style.breakInside = 'avoid'; t.querySelectorAll('tr').forEach(r => { r.style.breakInside = 'avoid'; }); } }); // leaf tables only; page-layout tables must be free to break
    clone.querySelectorAll('p').forEach(p => { const nx = p.nextElementSibling; if (nx && nx.tagName === 'TABLE' && p.textContent.trim()) { p.style.breakAfter = 'avoid'; p.style.pageBreakAfter = 'avoid'; } }); // a heading never ends a page alone
    const body = clone.innerHTML;
    const html = '<!doctype html><html dir="' + (S.dir || 'rtl') + '"><head><meta charset="utf-8"><style>body{margin:0;background:#fff}.docx-wrapper{background:#fff!important;padding:0!important}.docx-wrapper>section.docx{box-shadow:none!important;margin:0!important}@page{size:A4;margin:0}</style>' + css + '</head><body>' + body.replace(/<style[\s\S]*?<\/style>/g, '') + '</body></html>';
    const resp = await fetch('/api/cv/preview-pdf', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ html }) });
    if (!resp.ok) throw new Error('http ' + resp.status); download(await resp.blob(), (S.name || 'CV') + '-original-design.pdf');
  }
  // the CV's own picture (largest word/media image) becomes the studio photo, so template fallback keeps it
  async function seedPhoto() {
    try {
      await ensureLibs(); const zip = await JSZip.loadAsync(S.bytes); const cands = [];
      for (const n of Object.keys(zip.files)) {
        if (!/^word\/media\/.+\.(png|jpe?g)$/i.test(n)) continue;
        const b = await zip.file(n).async('uint8array'); if (b.length < 2000) continue;
        let w = 0, h = 0; try { const bm = await createImageBitmap(new Blob([b])); w = bm.width; h = bm.height; bm.close && bm.close(); } catch (e) { continue; }
        // portrait-like only: roughly square/portrait, not tiny, not a page-size background
        const ar = w / h; if (Math.min(w, h) >= 90 && ar >= 0.7 && ar <= 1.4 && Math.max(w, h) <= 3000) {
          // flat icons (few distinct colours or mostly transparent) are not portrait candidates; photographs have many tones
          let flat = false; try { const bm2 = await createImageBitmap(new Blob([b])); const c = document.createElement('canvas'); c.width = 48; c.height = 48; const x = c.getContext('2d'); x.drawImage(bm2, 0, 0, 48, 48); bm2.close && bm2.close(); const px = x.getImageData(0, 0, 48, 48).data; const set = new Set(); let tr = 0; for (let i = 0; i < px.length; i += 4) { if (px[i + 3] < 40) { tr++; continue; } set.add((px[i] >> 4) + ',' + (px[i + 1] >> 4) + ',' + (px[i + 2] >> 4)); } flat = tr / 2304 > 0.35 || set.size < 14; } catch (e) {}
          if (!flat) cands.push({ n, b });
        }
      }
      window.__origPhotoCands = cands.length;
      // never choose automatically: shape cannot tell a portrait from a logo. Offer the candidates for explicit selection.
      const old = $('origPhotoPick'); if (old) old.remove();
      if (!cands.length || !$('inpPhotoFile')) return;
      const inpP = $('inpPhotoFile');
      const box = document.createElement('div'); box.id = 'origPhotoPick'; box.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0;padding:8px;border:1px solid #14b8a6;border-radius:10px';
      box.innerHTML = '<span>صورة في الملف:</span>';
      cands.slice(0, 4).forEach((c, i) => {
        const type = /png$/i.test(c.n) ? 'image/png' : 'image/jpeg'; const url = URL.createObjectURL(new Blob([c.b], { type }));
        const w = document.createElement('span'); w.style.cssText = 'display:inline-flex;gap:4px;align-items:center;padding:3px 6px;border-radius:8px';
        const im = document.createElement('img'); im.src = url; im.style.cssText = 'width:38px;height:38px;object-fit:cover;border-radius:6px'; w.appendChild(im);
        const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = 'استخدمها كصورتي'; bt.style.cssText = 'padding:4px 8px;border-radius:6px;border:0;background:#14b8a6;color:#04201d;font-weight:700;cursor:pointer';
        bt.addEventListener('click', () => { S.photoTarget = c.n; S._pick = true; const ph = $('inpPhotoFile'); const dt = new DataTransfer(); dt.items.add(new File([c.b], 'cv-photo.' + (type === 'image/png' ? 'png' : 'jpg'), { type })); ph.files = dt.files; ph.dispatchEvent(new Event('change', { bubbles: true })); box.remove(); });
        w.appendChild(bt); box.appendChild(w);
      });
      const skip = document.createElement('button'); skip.type = 'button'; skip.textContent = 'ليست صورة شخصية'; skip.style.cssText = 'padding:4px 8px;border-radius:6px;border:0;background:#475569;color:#fff;cursor:pointer'; skip.addEventListener('click', () => box.remove()); box.appendChild(skip);
      (inpP.closest('.form-group') || inpP.parentElement).insertAdjacentElement('afterend', box);
      window.__origPhotoOffered = cands.length;
      return;
      window.__origPhotoSeeded = true;
    } catch (e) { window.__seedErr = String(e); }
  }

  /* orig83: while an imported file's own-design preview is pending, the site template (and any earlier CV) must never be drawn: a neutral placeholder holds the pane, then the original view replaces it */
  function pending(on) {
    if (!on) window.__jisrOrigPrevFail = false; /* docx78: the original preview is ready or the user chose the site template */
    try {
      const paper = document.getElementById('resumePaper'); if (!paper || !paper.parentNode) return; let ov = document.getElementById('origPendingOv');
      if (on && !ov) { ov = document.createElement('div'); ov.id = 'origPendingOv'; ov.style.cssText = 'min-height:420px;display:flex;align-items:center;justify-content:center;background:#e5e7eb;color:#334155;font:600 15px Cairo,sans-serif;direction:rtl;text-align:center;padding:24px;border-radius:8px'; ov.textContent = 'جارٍ تجهيز معاينة ملفك بتصميمه الأصلي… التعديل في الحقول متوقف لحظياً حتى تجهز المعاينة حتى لا يضيع أي تعديل.'; paper.parentNode.insertBefore(ov, paper); }
      if (!document.getElementById('origPendCss')) { const st = document.createElement('style'); st.id = 'origPendCss'; st.textContent = 'body.orig-pending #resumePaper,body.orig-pending .preview-topbar{display:none!important}body.orig-pend-lock .editor-scroll-body,body.orig-pend-lock .ats-live-pill{visibility:hidden}body.orig-pending input[id^=inp],body.orig-pending textarea[id^=inp],body.orig-pending [class*="inp-exp-"],body.orig-pending [class*="inp-proj-"],body.orig-pending [class*="inp-cert-"]{pointer-events:none;opacity:.55}'; document.head.appendChild(st); }
      /* orig148: the form is read-only until the preview is ready, so an edit is never accepted and then absorbed into the baseline */
      if (!window.__origPendBlock) { window.__origPendBlock = e => { try { if (!document.body.classList.contains('orig-pending')) return; const t = e.target; if (!t || !t.matches || !t.matches('input,textarea')) return; if (e.type === 'keydown' && (e.ctrlKey || e.metaKey || e.altKey || ['Tab','Shift','Control','Alt','Meta','Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))) return; if (!t.matches('[id^=inp],[class*="inp-exp-"],[class*="inp-proj-"],[class*="inp-cert-"]')) return; e.preventDefault(); e.stopPropagation(); } catch (x) {} }; ['beforeinput','keydown','paste','drop','cut'].forEach(n => document.addEventListener(n, window.__origPendBlock, true)); }
      /* orig150: while pending, the editor, toolbar, actions, presets, assistant and score pill are inert (no click, key, focus) and the stale form/score are hidden, so no add/delete/AI/apply/save/restore/template action can run against stale data */
      try { document.body.classList.toggle('orig-pend-lock', !!on); const INERT = ['#editorPane', '#controlsPane', '.studio-center-toolbar', '.studio-actions-group', '.layout-presets-bar', '#btnOpenAtsAudit', '#tabContent_copilot', '.copilot-tab-container']; INERT.forEach(q => document.querySelectorAll(q).forEach(el => { if (on) { if (!el.hasAttribute('inert')) { el.setAttribute('inert', ''); el.setAttribute('data-pend-inert', '1'); } } else if (el.getAttribute('data-pend-inert') === '1') { el.removeAttribute('inert'); el.removeAttribute('data-pend-inert'); } })); } catch (x) {}
      document.body.classList.toggle('orig-pending', !!on); document.documentElement.classList.toggle('orig-pending', !!on); /* the site importer re-shows the template by itself; a !important rule keeps it hidden until the original view or an explicit failure releases it */
      if (ov) ov.style.display = on ? 'flex' : 'none'; if (!on) paper.style.display = paper.style.display === 'none' && !(document.getElementById('origDocView') && document.getElementById('origDocView').style.display !== 'none') && !(document.getElementById('origPdfView') && document.getElementById('origPdfView').style.display !== 'none') ? '' : paper.style.display;
      clearTimeout(window.__origPendT); if (on) window.__origPendT = setTimeout(() => pendingFail(), 45000);
    } catch (e) {}
  }
  /* orig85: if the original-design preview cannot be prepared, say so and offer a retry; never fall back to a site template */
  function pendingFail(msg) {
    window.__jisrOrigPrevFail = true; /* docx78: original preview could not be prepared: export is blocked until retry succeeds or the user explicitly continues with a site template */
    try {
      try { document.body.classList.remove('orig-pend-lock'); document.querySelectorAll('[data-pend-inert]').forEach(el => { el.removeAttribute('inert'); el.removeAttribute('data-pend-inert'); }); } catch (x) {} const ov = document.getElementById('origPendingOv'); if (!ov) return; ov.style.flexDirection = 'column'; ov.style.gap = '14px'; ov.textContent = '';
      const t = document.createElement('div'); t.textContent = msg || 'تعذّر تجهيز معاينة ملفك بتصميمه الأصلي. لم يُعرض أي قالب بديل ولم يُحذف شيء.'; ov.appendChild(t);
      const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = 'إعادة المحاولة'; bt.style.cssText = 'padding:8px 16px;border-radius:8px;border:0;background:#14b8a6;color:#04201d;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif';
      bt.addEventListener('click', () => { ov.textContent = 'جارٍ تجهيز معاينة ملفك بتصميمه الأصلي… التعديل في الحقول متوقف لحظياً حتى تجهز المعاينة حتى لا يضيع أي تعديل.'; ov.style.flexDirection = ''; if (window.__origRetry) window.__origRetry(); else location.reload(); });
      ov.appendChild(bt);
      const cb = document.createElement('button'); cb.type = 'button'; cb.textContent = 'متابعة بقالب الموقع (يغيّر التصميم الأصلي)'; cb.style.cssText = 'padding:8px 16px;border-radius:8px;border:0;background:#334155;color:#fff;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif'; cb.addEventListener('click', () => { pending(false); }); ov.appendChild(cb); /* docx78: explicit design-change consent */
    } catch (e) {}
  }
  window.__origPendingFail = pendingFail;
  window.__origPending = pending;
  function hook() {
    const inp = $('inpResumeFileInput');
    const onFile = async f => {
      if (!f) return;
      const __my = (S.fileTok = (S.fileTok || 0) + 1); /* docx75: a newer file supersedes this one */
      if (S.bytes) { try { window.__jisrPrevDocx = Object.assign(rec(), { on: !!S.on }); } catch (e) {} } /* docx76: the coherent pair, restorable if this import fails */
      window.__origRetry = () => onFile(f);
      if (!/\.docx$/i.test(f.name)) { deactivate(); return; }
      pending(true);
      try { window.__origPdfDeactivate && window.__origPdfDeactivate(); } catch (err) {}
      await deactivate();
      const bufP = f.arrayBuffer(); S.bytes = await bufP; S.name = f.name.replace(/\.docx$/i, ''); S.photo = null;
      const before = fieldValues(); let tries = 0;
      const wait = setInterval(async () => { tries++; if (__my !== S.fileTok) { clearInterval(wait); return; } if (window.__jisrImpState && window.__jisrImpState() === 'failed') { clearInterval(wait); try { pending(false); } catch (e) {} return; } if (window.__jisrImpState && window.__jisrImpState() === 'pending') { tries--; return; } const cur = fieldValues(); const changed = JSON.stringify(cur) !== JSON.stringify(before);
        if (changed || tries > 20) { clearInterval(wait); /* orig67: activate even when the imported values equal the form's current values (e.g. the file holds the same data as the sample); never fall back to a site template */ await new Promise(r => setTimeout(r, 800)); if (__my !== S.fileTok) return; S.base = fieldValues(); initMap(); ui(); persist(); IDB.put(rec(), 'base0').then(() => IDB.delKey('appr')); seedPhoto(); setMode(true); /* original design first (Mustafa's rule); the button returns to the closest template */ } }, 500);
    };
    inp && inp.addEventListener('change', e => { onFile(e.target.files && e.target.files[0]); }, true);
    /* orig69: the drag-and-drop zone calls the site importer directly (no change event); the original view must start for dropped files too */
    { const ban = document.getElementById('resumeImportBanner'); ban && ban.addEventListener('drop', e => { onFile(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]); }, true); }
    document.addEventListener('input', ev => { if (!S.on || !ev.target) return; const t = ev.target; if (!(FIELDS.includes(t.id) || t.id === 'inpEduLoc' || (t.classList && /(^|\s)inp-edu-/.test(t.className)) || REP.some(c => t.classList && t.classList.contains(c)))) return; clearTimeout(S.timer); S.pend = true; S.timer = setTimeout(() => { S.pend = false; render(); }, 350); }, true);
    /* docx89: adding or deleting a degree card re-renders (a click is not an input event, so the stored result would otherwise stay stale) */
    document.addEventListener('click', ev => { if (!S.on || !ev.target || !ev.target.closest) return; if (!ev.target.closest('#btnAddEdu,.btn-del-edu')) return; clearTimeout(S.timer); S.pend = true; S.timer = setTimeout(() => { S.pend = false; render().catch(() => {}); }, 700); }, true);
    // entries are bound by position: adding/deleting would shift positions and overwrite the wrong entries, so it is blocked in this mode
    document.addEventListener('click', ev => {
      if (!S.on || !ev.target || !ev.target.closest) return;
      const b = ev.target.closest('#btnAddExperience,#btnAddProject,#btnAddCert,.btn-del-exp,.btn-del-proj,.btn-del-cert'); if (!b) return;
      const grp = b.matches('#btnAddExperience,.btn-del-exp') ? 'inp-exp-company' : b.matches('#btnAddProject,.btn-del-proj') ? 'inp-proj-name' : 'inp-cert-name'; if (baseCount(S.base, grp) === 0) return; /* source has no such section: the form card is turned into a new section on export */
      if (!S.entryOK && !b.__jisrRetry) { /* docx85: entry binding is still being computed (right after import): hold ONE click, repeat it once ready, only for the same import; extra early clicks are absorbed (no duplicates) */ ev.stopImmediatePropagation(); ev.preventDefault(); if (S.holdIv) return; const base0 = S.base; note('جارٍ تجهيز ربط عناصر ملفك… سيُنفَّذ طلبك تلقائياً خلال لحظات.'); let tries = 0; S.holdIv = setInterval(() => { tries++; const gone = !S.on || S.base !== base0 || !b.isConnected; if (S.entryOK || tries > 60 || gone) { clearInterval(S.holdIv); S.holdIv = null; if (S.entryOK && !gone) { b.__jisrRetry = true; try { b.click(); } finally { b.__jisrRetry = false; } } } }, 250); return; }
      if (S.entryOK && S.entryOK[grp] && S.map && S.map[grp]) {
        /* supported: patched() clones or removes the entry in the original file; S.map tracks which original entry each form position holds */
        const vals = () => Array.from(document.querySelectorAll('.' + grp)).map(e => e.value);
        if (b.matches('.btn-del-exp,.btn-del-proj,.btn-del-cert')) { const di = parseInt(b.dataset.idx, 10); if (di >= 0 && di < S.map[grp].length) { S.map[grp].splice(di, 1); persist(); clearTimeout(S.timer); S.pend = true; S.timer = setTimeout(() => { S.pend = false; render().catch(() => {}); }, 700); } return; }
        const before = vals();
        setTimeout(() => {
          const after = vals(); let ni = 0; while (ni < before.length && before[ni] === after[ni]) ni++;
          if (after.length !== before.length + 1) return;
          S.map[grp].splice(ni, 0, null);
          /* docx84: the studio fills a new entry with example text; in original mode it starts empty so no invented facts reach the file. Only the example text is cleared: a value the user typed after the card appeared is never wiped */
          const base1 = S.base; const snap = GROUPS[grp].map(c => { const e = document.querySelectorAll('.' + c)[ni]; if (e) { e.__jisrTouched = false; e.addEventListener('input', () => { e.__jisrTouched = true; }, { once: true, capture: true }); } return e ? e.value : null; });
          const set = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
          persist();
          setTimeout(() => { if (!S.on || S.base !== base1) return; GROUPS[grp].forEach((c, k) => { const e = document.querySelectorAll('.' + c)[ni]; if (e && snap[k] !== null && !e.__jisrTouched && e.value === snap[k]) set(e, ''); }); persist(); }, 150); /* docx85: only example text the user has not touched (no input event since the card appeared) is cleared; typed text equal to an example is kept */
          note('أُضيف عنصر فارغ: املأ حقوله لتظهر في ملفك الأصلي.');
        }, 0);
        return;
      }
      ev.stopImmediatePropagation(); ev.preventDefault();
      note('إضافة أو حذف عناصر غير مدعوم في وضع التصميم الأصلي (حتى لا تُستبدل عناصر ملفك بالخطأ). عدّل العناصر الموجودة، أو ارجع للقالب المقترح لإضافة عناصر.');
    }, true);
    const ph = $('inpPhotoFile'); ph && ph.addEventListener('change', e => { if (S.bytes && S.on && e.target.files[0]) { e.stopImmediatePropagation(); if (!S._pick) S.photoTarget = null; S._pick = false; S.photo = e.target.files[0]; persist(); render().then(() => note('تم تبديل الصورة داخل ملف التصميم الأصلي (المعاينة والتصدير).')); } }, true);
    const w = $('btnDownloadWordTop'), p = $('btnPrintPdfTop');
    w && w.addEventListener('click', async e => { if (!S.on) return; e.stopImmediatePropagation(); e.preventDefault(); if (S.pend) { clearTimeout(S.timer); S.pend = false; await render(); } await settleRender(); if (!S.out) await render(); if (!gate()) return; download(S.out, (S.name || 'CV') + '-original-design.docx'); }, true);
    p && p.addEventListener('click', async e => { if (!S.on) return; e.stopImmediatePropagation(); e.preventDefault(); try { if (S.pend) { clearTimeout(S.timer); S.pend = false; await render(); } await settleRender(); if (!S.out) await render(); if (!gate()) return; await exportPdf(); } catch (err) { alert('تعذر إنشاء PDF للتصميم الأصلي: ' + err.message); } }, true);
  }
  async function H(buf) { try { const u = buf instanceof ArrayBuffer ? buf : (buf && buf.buffer ? buf.buffer : buf); const h = await crypto.subtle.digest('SHA-256', u); return Array.from(new Uint8Array(h)).map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return ''; } }
  /* orig146: the stored copy of the working state follows the form (debounced), so the unsaved edits exist in storage and the recover notice can bring them back after a reload */
  (function () { let t = null; document.addEventListener('input', ev => { if (!S.bytes || !ev.target || !ev.target.closest || !ev.target.closest('#resumeForm, form, [id^="inp"], .inp-exp-role, .inp-exp-company, .inp-exp-city, .inp-exp-date, .inp-exp-details') && !(ev.target.id || '').startsWith('inp')) return; clearTimeout(t); t = setTimeout(() => { try { persist().catch(() => {}); } catch (e) {} }, 1500); }, true); })();
  async function restore() {
    let r = await IDB.get(); if (!r || !r.bytes) return; if (r.acct && r.acct !== window.__origHist.acct()) return; const wasOn = r.on === true; /* docx72: guard BEFORE any slot write: a trusted edit already made in this page session wins over the late stored copy */ if (window.__jisrImportStartedAt || window.__jisrInputSeen) return; await new Promise(x => setTimeout(x, 300)); if (window.__jisrImportStartedAt || window.__jisrInputSeen) return; /* the view mode (original design vs template) is restored with the document */
    if (!window.__jisrKeepOnceWas) {
      /* unsaved edits do not survive a refresh: back to the last approved copy of THIS document, else the import itself. The unsaved state is kept in slot 'unsaved' (recoverable, not shown). */
      const ap = await IDB.get('appr'), b0 = await IDB.get('base0');
      const hr = await H(r.bytes); const same = async x => !!(x && x.bytes && (!x.acct || x.acct === r.acct) && hr && (await H(x.bytes)) === hr); /* identity = SHA-256 of the file bytes, never the file name: two different CVs with the same name stay distinct */
      const pick = (await same(ap)) ? ap : ((await same(b0)) ? b0 : null);
      if (pick && !(window.__jisrImportStartedAt || window.__jisrInputSeen)) { try { await IDB.put(r, 'unsaved'); } catch (e) {} window.__origUnsavedRec = r; window.__origPickedRec = pick; r = pick; window.__origRestoredTo = pick === ap ? 'approved' : 'import'; try { await IDB.put(pick); } catch (e) {} }
    }
    await new Promise(x => setTimeout(x, 300)); if (window.__jisrImportStartedAt || window.__jisrInputSeen) return; /* docx69: a late startup restore never overwrites what the user already typed */ /* a CV imported in this page session is newer than the stored one: the startup restore never overwrites it */ S.bytes = r.bytes; S.name = r.name; S.base = r.base || {}; if (r.map) S.map = r.map; else initMap(); S.photo = r.photo || null; ui(); setMode(wasOn); if (!wasOn) pending(false); if (window.__origRestoredTo && r.form && window.__jisrApplyFormSnapshot) { try { window.__jisrSettleWindow && window.__jisrSettleWindow(2500); window.__jisrApplyFormSnapshot(r.form); } catch (e) {} } /* a reload never silently re-enters original mode over the current form; the user opens it explicitly */
    /* orig145: the unsaved edits are not applied after a reload (last-approved semantics), but they are never silently gone: a persistent, tap-friendly notice offers to bring them back (same document by SHA-256, same row map) */
    try { const ur = window.__origUnsavedRec, pk = window.__origPickedRec; /* orig147: offered only for a genuinely different draft of THE SAME document (SHA-256) that is newer than the picked copy; an identical or older state never shows it, and restoring only fills the form: the approved/base slots are never overwritten */
      const sameDoc = !!(ur && pk && ur.bytes && pk.bytes && (await H(ur.bytes)) === (await H(pk.bytes))); const j = x => { try { return JSON.stringify(x && x.form || null); } catch (e) { return ''; } }; const differs = !!ur && !!pk && j(ur) !== j(pk); const newer = !!ur && !!pk && (!pk.ts || (ur.ts || 0) > pk.ts);
      window.__origRecoverGate = { sameDoc, differs, newer };
      if (ur && ur.form && window.__origRestoredTo && sameDoc && differs && newer && !document.getElementById('origRecover')) {
      const box = document.createElement('div'); box.id = 'origRecover'; box.setAttribute('style', 'position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:99998;background:#fff8e1;color:#4a3b00;border:1px solid #e0b100;border-radius:10px;padding:10px 14px;max-width:92vw;box-shadow:0 2px 10px rgba(0,0,0,.2);font:14px/1.5 sans-serif;direction:rtl;text-align:right');
      box.innerHTML = '<span>عندك تعديلات غير محفوظة من قبل تحديث الصفحة. الصفحة رجعت لآخر نسخة معتمدة (أو للملف المستورد).</span> <button type="button" id="origRecoverBtn" style="margin-inline-start:8px;min-height:40px;padding:6px 14px;border:0;border-radius:8px;background:#e0b100;color:#222;font-weight:700;cursor:pointer">استرجاع التعديلات</button> <button type="button" id="origRecoverX" style="min-height:40px;padding:6px 12px;border:1px solid #bbb;border-radius:8px;background:#fff;cursor:pointer">إخفاء</button>';
      document.body.appendChild(box);
      document.getElementById('origRecoverX').onclick = () => box.remove();
      document.getElementById('origRecoverBtn').onclick = async () => { try { if (ur.map) S.map = ur.map; window.__jisrApplyFormSnapshot && window.__jisrApplyFormSnapshot(ur.form); await persist(); const e = document.getElementById('inpName'); if (e) e.dispatchEvent(new Event('input', { bubbles: true })); window.__origRecovered = true; } catch (e) { window.__origRecovered = 'error'; } box.remove(); };
    } } catch (e) {}
  }
  /* orig87: reload with a saved original of THIS account: hold a neutral placeholder from the first paint (marker keyed by account); released by the original view, by a stale marker (nothing stored for this account), or by an explicit failure + retry */
  (function () {
    const MK = 'jisr_orig_marker'; const acct = () => { try { return window.__origHist.acct(); } catch (e) { return 'guest'; } };
    const setM = () => { try { localStorage.setItem(MK, acct()); } catch (e) {} }, clrM = () => { try { localStorage.removeItem(MK); } catch (e) {} };
    const ip = IDB.put; IDB.put = function (v, k) { if (!k || k === 'cur') setM(); return ip.apply(IDB, arguments); };
    const ic = IDB.clear; IDB.clear = function () { clrM(); return ic.apply(IDB, arguments); };
    try { const hp = window.__origHist.put, hd = window.__origHist.del; window.__origHist.put = function (k) { if (k === 'pdf:cur') setM(); return hp.apply(this, arguments); }; window.__origHist.del = function (k) { if (k === 'pdf:cur') clrM(); return hd.apply(this, arguments); }; } catch (e) {}
    let m = null; try { m = localStorage.getItem(MK); } catch (e) {}
    if (m && m !== acct()) { document.documentElement.classList.remove('orig-pending'); document.body.classList.remove('orig-pending'); }
    if (m && m === acct()) { window.__origReloadPend = true; try { if (!document.getElementById('origPendCss')) { const st = document.createElement('style'); st.id = 'origPendCss'; st.textContent = 'body.orig-pending #resumePaper,body.orig-pending .preview-topbar{display:none!important}body.orig-pending input[id^=inp],body.orig-pending textarea[id^=inp],body.orig-pending [class*="inp-exp-"],body.orig-pending [class*="inp-proj-"],body.orig-pending [class*="inp-cert-"]{pointer-events:none;opacity:.55}'; document.head.appendChild(st); } document.body.classList.add('orig-pending'); } catch (e) {} { let n = 0; const iv = setInterval(() => { n++; if (!document.body.classList.contains('orig-pending') || n > 400) return clearInterval(iv); if (document.getElementById('resumePaper')) { pending(true); clearInterval(iv); } }, 25); } window.__origRetry = () => location.reload(); }
    window.addEventListener('load', () => setTimeout(async () => {
      if (!window.__origReloadPend || window.__jisrImportStartedAt) return;
      const visible = id => { const e = document.getElementById(id); return e && e.style.display !== 'none'; };
      if (visible('origDocView') || visible('origPdfView') || S.on) return;
      const a = acct(); let has = false;
      try { const r = await IDB.get(); if (r && r.bytes && (!r.acct || r.acct === a)) has = true; const q = await window.__origHist.get('pdf:cur'); if (q && q.b64 && (!q.acct || q.acct === a)) has = true; } catch (e) {}
      if (!has) { clrM(); pending(false); }
      else if (!S.on && !visible('origDocView') && !visible('origPdfView') && S.bytes && !window.__origPdfBusy) { pending(false); }
    }, 7000));
  })();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
  window.addEventListener('load', restore); window.__origDocx = S;
})();
