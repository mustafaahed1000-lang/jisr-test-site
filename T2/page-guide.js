/* flow332: "معاينة صفحات PDF" = the real exported PDF, shown page by page (pdf.js) before downloading.
   One server render per press of the button (never automatic). The editable live preview is unchanged.
   The download button in this view saves the exact PDF shown. If the content changes afterwards the view says so and asks for an update. */
(function () {
  'use strict';
  const paper = document.getElementById('resumePaper');
  if (!paper || !window.__buildPdfSnapshotHtml) return;
  const bar = document.querySelector('.preview-topbar');
  if (!bar) return;
  let blob = null, shownHash = '', dirty = false, busy = false, modal = null, pdfjsReady = null, token = 0;
  const hashStr = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); };
  const curHash = () => { try { return hashStr(paper.className + '|' + (paper.getAttribute('style') || '') + '|' + (paper.getAttribute('dir') || '') + '|' + document.documentElement.getAttribute('lang') + '|' + paper.innerHTML.replace(/<div class="pg-guide".*?<\/div>/g, '')); } catch (e) { return ''; } };
  const isEn = () => document.documentElement.getAttribute('lang') === 'en';
  const T = (ar, en) => isEn() ? en : ar;
  function loadPdfjs() {
    if (window.pdfjsLib) return Promise.resolve();
    if (!pdfjsReady) pdfjsReady = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/pdf.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    return pdfjsReady;
  }
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'pg-guide-btn'; btn.id = 'btnPdfPagePreview';
  btn.style.cssText = 'margin:0 6px;padding:4px 10px;border-radius:8px;border:1px solid #475569;background:transparent;color:inherit;cursor:pointer;font:inherit;font-size:12px';
  btn.textContent = 'معاينة صفحات PDF';
  bar.appendChild(btn);

  function ensureModal() {
    if (modal) return modal;
    modal = document.createElement('div'); modal.id = 'pdfPageModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(2,6,23,.94);display:none;flex-direction:column;color:#e2e8f0;font:14px sans-serif';
    modal.innerHTML = '<div id="pdfPmBar" style="display:flex;gap:10px;align-items:center;padding:10px 14px;background:#0f172a;border-bottom:1px solid #334155;flex-wrap:wrap"><strong id="pdfPmTitle"></strong><span id="pdfPmStatus" style="flex:1;opacity:.85"></span><button id="pdfPmUpdate" type="button"></button><button id="pdfPmDl" type="button"></button><button id="pdfPmClose" type="button"></button></div><div id="pdfPmBody" style="flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;align-items:center;gap:16px"></div>';
    document.body.appendChild(modal);
    modal.querySelectorAll('button').forEach(b => { b.style.cssText = 'padding:6px 12px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;cursor:pointer;font:inherit'; });
    modal.querySelector('#pdfPmClose').onclick = () => { modal.style.display = 'none'; };
    modal.querySelector('#pdfPmUpdate').onclick = () => render(true);
    modal.querySelector('#pdfPmDl').onclick = () => {
      if (!blob) return; const a = document.createElement('a'); const u = URL.createObjectURL(blob);
      const nm = ((window.resumeData && (resumeData.fullName || resumeData.name)) || 'CV').toString().replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 40) || 'CV';
      a.href = u; a.download = nm + '-CV.pdf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000);
    };
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.style.display !== 'none') modal.style.display = 'none'; });
    return modal;
  }
  function labels() {
    const m = ensureModal();
    m.dir = isEn() ? 'ltr' : 'rtl';
    m.querySelector('#pdfPmTitle').textContent = T('معاينة صفحات الـPDF الفعلية (A4)', 'Actual PDF pages (A4)');
    m.querySelector('#pdfPmUpdate').textContent = T('تحديث الصفحات', 'Update pages');
    m.querySelector('#pdfPmDl').textContent = T('تنزيل هذا الـPDF', 'Download this PDF');
    m.querySelector('#pdfPmClose').textContent = T('إغلاق', 'Close');
  }
  function status(t, warn) { const s = ensureModal().querySelector('#pdfPmStatus'); s.textContent = t; s.style.color = warn ? '#fbbf24' : '#e2e8f0'; }

  function setStale() {
    if (!modal) return; if (window.__pdfPagePreview) window.__pdfPagePreview.state = 'stale';
    modal.querySelector('#pdfPmDl').disabled = true;
    modal.querySelector('#pdfPmBody').style.opacity = '.45';
    status(T('نسخة قديمة: تغيّر المحتوى بعد إنشاء هذه الصفحات. اضغط «تحديث الصفحات» (التنزيل معطّل لهذه النسخة).', 'OUTDATED: the content changed after these pages were made. Press "Update pages" (download is disabled for this version).'), true);
  }
  async function render(force) {
    if (busy) return; const m = ensureModal(); labels(); m.style.display = 'flex';
    const body = m.querySelector('#pdfPmBody'); const h = curHash();
    if (!force && blob && h === shownHash) { status(T('هذا هو الـPDF الحالي: ', 'This is the current PDF: ') + body.querySelectorAll('canvas').length + T(' صفحات', ' pages')); return; }
    busy = true; dirty = false; const my = ++token; status(T('جارٍ إنشاء الـPDF…', 'Generating the PDF…'));
    m.querySelector('#pdfPmUpdate').disabled = true; m.querySelector('#pdfPmDl').disabled = true;
    try {
      await loadPdfjs(); pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
      try { if (document.fonts && document.fonts.ready) await document.fonts.ready; window.__applyFit && window.__applyFit(); } catch (e) {}
      const html = window.__buildPdfSnapshotHtml(); const hh = curHash();
      const resp = await fetch('/api/cv/preview-pdf', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ html }) });
      if (!resp.ok) throw new Error('http ' + resp.status);
      const b = await resp.blob(); if (!b.size) throw new Error('empty');
      const doc = await pdfjsLib.getDocument({ data: await b.arrayBuffer() }).promise;
      if (my !== token) return;
      body.innerHTML = ''; body.style.opacity = '1';
      const w = Math.min(820, Math.max(280, (m.clientWidth || 600) - 32));
      for (let i = 1; i <= doc.numPages; i++) {
        const pg = await doc.getPage(i); const vp0 = pg.getViewport({ scale: 1 }); const dpr = Math.min(2, window.devicePixelRatio || 1);
        const sc = (w / vp0.width) * dpr; const vp = pg.getViewport({ scale: sc });
        const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;box-shadow:0 8px 30px rgba(0,0,0,.6);background:#fff;width:' + w + 'px';
        const cv = document.createElement('canvas'); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height); cv.style.cssText = 'display:block;width:' + w + 'px;height:' + Math.round(w * vp0.height / vp0.width) + 'px';
        await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
        const lab = document.createElement('div'); lab.textContent = T('صفحة ', 'Page ') + i + ' / ' + doc.numPages; lab.style.cssText = 'position:absolute;top:6px;' + (isEn() ? 'right' : 'left') + ':6px;background:#0f172a;color:#e2e8f0;font:11px/16px sans-serif;padding:0 8px;border-radius:4px;opacity:.85';
        wrap.appendChild(cv); wrap.appendChild(lab); body.appendChild(wrap);
      }
      if (my !== token) return;
      blob = b; shownHash = hh;
      const nowH = curHash();
      if (nowH !== hh) { window.__pdfPagePreview = { pages: doc.numPages, hash: hh, bytes: b.size, state: 'stale' }; setStale(); }
      else { window.__pdfPagePreview = { pages: doc.numPages, hash: hh, bytes: b.size, state: 'current' }; m.querySelector('#pdfPmDl').disabled = false; status(T('هذا هو الـPDF الحالي: ', 'This is the current PDF: ') + doc.numPages + T(' صفحات', ' pages')); }
    } catch (e) { status(T('تعذّر إنشاء المعاينة، أعد المحاولة', 'Could not generate the preview, try again'), true); window.__pdfPagePreview = { state: 'error', err: String(e && e.message || e).slice(0, 80) }; }
    finally { busy = false; m.querySelector('#pdfPmUpdate').disabled = false; if (!window.__pdfPagePreview || window.__pdfPagePreview.state !== 'current') m.querySelector('#pdfPmDl').disabled = true; }
  }
  btn.addEventListener('click', () => render(false));
  /* edit invalidation: while the view is open and the content changed, say so (no automatic render) */
  const mo = new MutationObserver(() => {
    if (busy) return;
    if (!modal || !blob) return;
    if (curHash() !== shownHash) { if (modal.style.display !== 'none') setStale(); else if (window.__pdfPagePreview) window.__pdfPagePreview.state = 'stale'; }
  });
  mo.observe(paper, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style'] });
  window.__pdfPagePreviewRun = () => render(true);
})();
