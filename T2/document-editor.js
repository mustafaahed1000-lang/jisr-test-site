/*
 * جسر's imported-document studio.
 * PDF pages are rendered with PDF.js and editable text overlays; DOCX is
 * rendered with docx-preview and edited at the text-run level. ONLYOFFICE is
 * intentionally not loaded by this page.
 */
(() => {
  const apiRoot = '/api/documents';
  const pdfJsVersion = '3.11.174';
  const shell = document.createElement('section');
  shell.className = 'document-editor-shell';
  shell.hidden = true;
  shell.innerHTML = `
    <header class="document-editor-toolbar">
      <div class="document-editor-heading"><strong>معاينة السيرة المستوردة</strong><span id="documentEditorStatus" role="status">عدّل من حقول السيرة المعتادة، ثم اخرج من الحقل لتحديث المعاينة.</span></div>
      <div class="document-editor-actions">
        <button type="button" id="documentEditorSave">حفظ التعديلات</button>
        <button type="button" id="documentEditorDownload">تنزيل النسخة المعدلة</button>
        <button type="button" id="closeDocumentEditor">✕ إغلاق والعودة للاستوديو</button>
        <button type="button" id="deleteDocumentEditor">مسح الملف المستورد</button>
      </div>
    </header>
    <div class="document-editor-workspace">
      <main class="document-editor-pages" id="documentEditorHost" aria-label="معاينة المستند الأصلي"></main>
    </div>`;

  const previewPane = document.getElementById('previewPane');
  if (previewPane) previewPane.append(shell);
  else document.body.append(shell);

  const status = shell.querySelector('#documentEditorStatus');
  const host = shell.querySelector('#documentEditorHost');
  const reopen = document.createElement('button');
  reopen.type = 'button';
  reopen.id = 'resumeOriginalDocument';
  reopen.className = 'btn-import-trigger';
  reopen.textContent = 'فتح المستند المستورد';
  reopen.hidden = !sessionStorage.getItem('jisr-document-id');
  document.querySelector('.resume-import-actions')?.append(reopen);

  let activeId = sessionStorage.getItem('jisr-document-id');
  let activeExt = sessionStorage.getItem('jisr-document-ext') || '';
  let activeName = sessionStorage.getItem('jisr-document-name') || 'resume';
  let units = [];
  let pdfPages = [];
  const scriptPromises = new Map();

  function notifyStudio(active) {
    window.dispatchEvent(new CustomEvent('jisr-document-editor-visibility', { detail: { active } }));
  }
  function safeFileBase(name) {
    return String(name || 'resume').replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]/g, '-').slice(0, 90) || 'resume';
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }
  function authHeaders(extra) {
    let token = null;
    try { const s = JSON.parse(localStorage.getItem('jisr_auth_session') || localStorage.getItem('jisr_session') || sessionStorage.getItem('jisr_session') || 'null'); token = s && s.token; } catch {}
    return Object.assign({}, extra || {}, token ? { authorization: 'Bearer ' + token } : {});
  }
  async function request(url, options) {
    options = Object.assign({}, options || {}); options.headers = authHeaders(options.headers);
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'تعذر معالجة الملف.');
    return data;
  }
  function loadScript(src, ready) {
    if (ready()) return Promise.resolve();
    if (scriptPromises.has(src)) return scriptPromises.get(src).then(() => { if (!ready()) throw new Error('تعذر تحميل مكتبة عرض المستند.'); });
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = () => ready() ? resolve() : reject(new Error('تم تحميل المكتبة لكن تعذر تهيئة عارض المستند.'));
      script.onerror = () => { script.remove(); reject(new Error('تعذر تحميل مكتبة عرض الملف. تحقق من اتصال الإنترنت ثم أعد المحاولة.')); };
      document.head.append(script);
    }).finally(() => { if (!ready()) scriptPromises.delete(src); });
    scriptPromises.set(src, promise);
    return promise;
  }

  async function loadPdfJs() {
    await loadScript(`https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfJsVersion}/pdf.min.js`, () => Boolean(window.pdfjsLib));
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfJsVersion}/pdf.worker.min.js`;
    return window.pdfjsLib;
  }
  async function loadDocxPreview() {
    // docx-preview needs the JSZip global; without it Word files fail with 'loadAsync' of undefined.
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', () => Boolean(window.JSZip));
    await loadScript('https://cdn.jsdelivr.net/npm/docx-preview@0.3.5/dist/docx-preview.min.js', () => Boolean(window.docx?.renderAsync));
    return window.docx;
  }
  async function loadJsPdf() {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', () => Boolean(window.jspdf?.jsPDF));
    return window.jspdf.jsPDF;
  }

  function clearView() {
    units = [];
    pdfPages = [];
    host.replaceChildren();
  }

  function setText(unit, value) {
    const next = String(value ?? '');
    if (unit.docx) {
      unit.el.textContent = next;
    } else {
      if (!unit.covered) coverPdfText(unit);
      unit.el.textContent = next;
      unit.el.dir = /[\u0590-\u08FF]/.test(next) ? 'rtl' : 'ltr';
      fitPdfOverlay(unit);
      persistPdfEdits();
    }
    unit.text = next;
  }

  function coverPdfText(unit) {
    const canvas = unit.canvas;
    const scale = canvas.width / unit.viewportWidth;
    const x = Math.max(0, Math.floor((unit.x - 2) * scale));
    const y = Math.max(0, Math.floor((unit.baseline - unit.fontSize) * scale));
    const w = Math.max(1, Math.min(canvas.width - x, Math.ceil((unit.width + 4) * scale)));
    const h = Math.max(1, Math.min(canvas.height - y, Math.ceil(unit.fontSize * 1.5 * scale)));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const data = ctx.getImageData(x, y, w, h).data;
    const counts = new Map();
    let background = [255, 255, 255], highest = 0;
    for (let i = 0; i < data.length; i += 16) {
      const key = `${data[i] >> 3},${data[i + 1] >> 3},${data[i + 2] >> 3}`;
      const count = (counts.get(key) || 0) + 1;
      counts.set(key, count);
      if (count > highest) { highest = count; background = [data[i], data[i + 1], data[i + 2]]; }
    }
    let ink = [24, 34, 48], farthest = -1;
    for (let i = 0; i < data.length; i += 4) {
      const distance = Math.abs(data[i] - background[0]) + Math.abs(data[i + 1] - background[1]) + Math.abs(data[i + 2] - background[2]);
      if (distance > farthest) { farthest = distance; ink = [data[i], data[i + 1], data[i + 2]]; }
    }
    ctx.fillStyle = `rgb(${background.join(',')})`;
    ctx.fillRect(x, y, w, h);
    unit.ink = `rgb(${ink.join(',')})`;
    unit.patchBackground = `rgb(${background.join(',')})`;
    unit.covered = true;
    unit.el.style.color = unit.ink;
    unit.el.style.backgroundColor = unit.patchBackground;
  }

  function fitPdfOverlay(unit) {
    const ratio = unit.el.scrollWidth > unit.el.clientWidth && unit.el.scrollWidth
      ? Math.max(0.58, unit.el.clientWidth / unit.el.scrollWidth)
      : 1;
    unit.el.style.fontSize = `${(unit.fontSize / unit.viewportWidth * 100 * ratio).toFixed(3)}cqw`;
    unit.el.title = ratio < 0.75 ? 'النص أطول من المساحة الأصلية؛ قد يحتاج مراجعة يدوية.' : '';
  }

  function persistPdfEdits() {
    if (!activeId || activeExt !== 'pdf') return;
    try {
      const edits = units.filter(unit => !unit.docx && unit.text !== unit.sourceText)
        .map(unit => ({ old: unit.sourceText, new: unit.text }));
      sessionStorage.setItem(`jisr-pdf-edits-${activeId}`, JSON.stringify(edits));
    } catch {}
  }

  async function renderPdf(buffer) {
    const pdfjs = await loadPdfJs();
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
    const savedEdits = (() => { try { return JSON.parse(sessionStorage.getItem(`jisr-pdf-edits-${activeId}`) || '[]'); } catch { return []; } })();
    for (let pageIndex = 0; pageIndex < pdf.numPages; pageIndex++) {
      const page = await pdf.getPage(pageIndex + 1);
      const viewport = page.getViewport({ scale: 1.35 });
      const baseViewport = page.getViewport({ scale: 1 });
      const renderScale = 2.4;
      const renderViewport = page.getViewport({ scale: renderScale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(renderViewport.width);
      canvas.height = Math.ceil(renderViewport.height);
      const context = canvas.getContext('2d', { willReadFrequently: true });
      await page.render({ canvasContext: context, viewport: renderViewport }).promise;

      const pageEl = document.createElement('div');
      pageEl.className = 'document-pdf-page';
      pageEl.style.width = `${viewport.width}px`;
      pageEl.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
      canvas.className = 'document-pdf-canvas';
      pageEl.append(canvas);
      host.append(pageEl);
      pdfPages.push({ canvas, viewport, baseViewport, pageEl });

      const textContent = await page.getTextContent();
      const pageUnits = [];
      for (const item of textContent.items) {
        if (!item.str?.trim() || !item.transform) continue;
        const transform = pdfjs.Util.transform(viewport.transform, item.transform);
        const fontSize = Math.hypot(transform[2], transform[3]);
        const x = transform[4];
        const width = item.width * viewport.scale;
        const baseline = transform[5];
        const previous = pageUnits[pageUnits.length - 1];
        if (previous && Math.abs(previous.baseline - baseline) < fontSize * 0.25 &&
            Math.abs(previous.fontSize - fontSize) < 1 &&
            x < previous.x + previous.width + fontSize * 0.7 &&
            x + width > previous.x - fontSize * 0.7) {
          const right = Math.max(previous.x + previous.width, x + width);
          previous.x = Math.min(previous.x, x);
          previous.width = right - previous.x;
          previous.text += item.str;
        } else {
          pageUnits.push({ pageIndex, text: item.str, x, width, baseline, fontSize, viewportWidth: viewport.width, viewportHeight: viewport.height, canvas, pageEl });
        }
      }

      for (const unit of pageUnits) {
        if (!unit.text.trim()) continue;
        const element = document.createElement('div');
        element.className = 'document-pdf-text';
        element.dataset.unit = String(units.length);
        element.dir = /[\u0590-\u08FF]/.test(unit.text) ? 'rtl' : 'ltr';
        element.textContent = unit.text;
        element.style.left = `${(unit.x - 1) / unit.viewportWidth * 100}%`;
        element.style.top = `${(unit.baseline - unit.fontSize * 1.02) / unit.viewportHeight * 100}%`;
        element.style.width = `${(unit.width + 2) / unit.viewportWidth * 100}%`;
        element.style.height = `${unit.fontSize * 1.5 / unit.viewportHeight * 100}%`;
        element.style.fontSize = `${unit.fontSize / unit.viewportWidth * 100}cqw`;
        unit.el = element;
        unit.sourceText = unit.text;
        unit.orig = unit.text;
        unit.docx = false;
        pageEl.append(element);
        units.push(unit);
      }
    }

    // Reapply PDF edits made during this tab session after reopening the file.
    for (const edit of savedEdits) {
      const matches = units.filter(unit => !unit.docx && unit.sourceText === edit.old);
      if (matches.length === 1) setText(matches[0], edit.new);
    }
  }

  async function renderDocx(buffer) {
    const docx = await loadDocxPreview();
    await docx.renderAsync(buffer, host, null, { className: 'jisr-docx', inWrapper: true, ignoreWidth: false, ignoreHeight: false });
    host.querySelectorAll('span').forEach(span => {
      if (span.querySelector('span') || !span.textContent.trim()) return;
      const unit = { text: span.textContent, sourceText: span.textContent, orig: span.textContent, el: span, docx: true };
      span.dataset.unit = String(units.length);
      units.push(unit);
    });
  }

  async function fetchDocument(id) {
    const response = await fetch(`${apiRoot}/${id}/file`, { cache: 'no-store', headers: authHeaders() });
    if (!response.ok) throw new Error('تعذر تحميل نسخة الملف المستورد.');
    return response.arrayBuffer();
  }

  async function mount(id) {
    if (!id) return;
    try { await window.__jisrDocRevertReady; } catch (e) {}
    activeId = id;
    shell.hidden = false;
    previewPane?.classList.add('has-document-editor');
    notifyStudio(true);
    status.textContent = 'جارٍ تجهيز معاينة الملف…';
    clearView();
    const buffer = await fetchDocument(id);
    if (activeExt === 'pdf') await renderPdf(buffer);
    else if (activeExt === 'docx') await renderDocx(buffer);
    else throw new Error('المحرر يدعم ملفات DOCX وPDF.');
    status.textContent = units.length
      ? `${activeExt.toUpperCase()} · عدّل الاسم والخبرة والتعليم وبقية البيانات من حقول السيرة، ثم اخرج من الحقل لتحديث المعاينة.`
      : activeExt === 'pdf'
        ? 'تم عرض الصفحات، لكن لم أجد نصًا داخلها. قد يكون PDF ممسوحًا ضوئيًا ويحتاج OCR.'
        : 'تم عرض ملف Word، لكن لم أجد مقاطع نصية قابلة للتحرير.';
    shell.querySelector('#documentEditorSave').textContent = activeExt === 'pdf' ? 'حفظ تعديلات PDF' : 'حفظ تعديلات Word';
    shell.querySelector('#documentEditorDownload').textContent = activeExt === 'pdf' ? 'تنزيل PDF كصورة (للعرض فقط، غير قابل للقراءة الآلية)' : 'تنزيل Word المعدّل';
  }

  function replacementsFromUnits() {
    return units.filter(unit => unit.docx && unit.text !== unit.sourceText)
      .map(unit => ({ old: unit.sourceText, new: unit.text }));
  }

  async function saveDocxEdits() {
    const replacements = replacementsFromUnits();
    if (!replacements.length) { status.textContent = 'لا توجد تعديلات جديدة للحفظ.'; return { updated: 0, skipped: 0 }; }
    status.textContent = 'جارٍ حفظ التعديلات في ملف Word…';
    const result = await request(`${apiRoot}/${activeId}/update`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ replacements })
    });
    if (result.updated) await mount(activeId);
    else status.textContent = 'لم تتغير نسخة Word: النص غير موجود أو غير فريد في الملف الأصلي.';
    if (result.skipped) status.textContent = `حُفظ ${result.updated} نص؛ وتُرك ${result.skipped} نص مكرر أو غير مطابق دون تغيير.`;
    return result;
  }

  async function downloadPdf() {
    const JsPDF = await loadJsPdf();
    let pdf;
    for (let index = 0; index < pdfPages.length; index++) {
      const pageInfo = pdfPages[index];
      const canvas = document.createElement('canvas');
      canvas.width = pageInfo.canvas.width;
      canvas.height = pageInfo.canvas.height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(pageInfo.canvas, 0, 0);
      const scale = canvas.width / pageInfo.viewport.width;
      for (const unit of units) {
        if (unit.docx || unit.pageIndex !== index || !unit.covered) continue;
        context.fillStyle = unit.ink || '#202020';
        context.font = `${unit.fontSize * scale}px Arial, sans-serif`;
        context.textBaseline = 'alphabetic';
        const rtl = /[\u0590-\u08FF]/.test(unit.text);
        context.direction = rtl ? 'rtl' : 'ltr';
        context.textAlign = rtl ? 'right' : 'left';
        const x = (rtl ? unit.x + unit.width : unit.x) * scale;
        context.fillText(unit.text, x, unit.baseline * scale, Math.max(1, unit.width * scale));
      }
      const width = pageInfo.baseViewport.width;
      const height = pageInfo.baseViewport.height;
      if (!pdf) pdf = new JsPDF({ unit: 'pt', format: [width, height], compress: true });
      else pdf.addPage([width, height]);
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.96), 'JPEG', 0, 0, width, height, undefined, 'FAST');
    }
    if (!pdf) throw new Error('لا توجد صفحات لتصديرها.');
    pdf.save(`${safeFileBase(activeName)}-edited.pdf`);
    status.textContent = 'تم تنزيل PDF مرئي بالتعديلات. التصدير يحول الصفحات إلى صور للحفاظ على شكلها.';
  }

  async function downloadDocx() {
    await saveDocxEdits();
    const response = await fetch(`${apiRoot}/${activeId}/file`, { cache: 'no-store', headers: authHeaders() });
    if (!response.ok) throw new Error('تعذر تنزيل ملف Word.');
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeFileBase(activeName)}-edited.docx`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  async function downloadEdited() {
    if (activeExt === 'pdf') return downloadPdf();
    return downloadDocx();
  }

  async function clear() {
    if (activeId) await request(`${apiRoot}/${activeId}/delete`, { method: 'DELETE' });
    if (activeId) sessionStorage.removeItem(`jisr-pdf-edits-${activeId}`);
    activeId = null;
    activeExt = '';
    activeName = 'resume';
    sessionStorage.removeItem('jisr-document-id');
    sessionStorage.removeItem('jisr-document-ext');
    sessionStorage.removeItem('jisr-document-name');
    const downloadButton = document.getElementById('btnDownloadOriginalResume');
    if (downloadButton) downloadButton.innerHTML = '<span>📥</span> تنزيل النسخة المعدلة';
    shell.hidden = true;
    previewPane?.classList.remove('has-document-editor');
    reopen.hidden = true;
    notifyStudio(false);
    clearView();
  }

  shell.querySelector('#closeDocumentEditor').addEventListener('click', () => {
    shell.hidden = true;
    previewPane?.classList.remove('has-document-editor');
    notifyStudio(false);
  });
  shell.querySelector('#deleteDocumentEditor').addEventListener('click', () => {
    clear().then(() => window.dispatchEvent(new Event('jisr-imported-document-cleared')))
      .catch(error => { status.textContent = error.message; });
  });
  shell.querySelector('#documentEditorSave').addEventListener('click', () => {
    (activeExt === 'pdf' ? downloadPdf() : saveDocxEdits()).catch(error => { status.textContent = error.message; });
  });
  shell.querySelector('#documentEditorDownload').addEventListener('click', () => {
    downloadEdited().catch(error => { status.textContent = error.message; });
  });
  reopen.addEventListener('click', () => {
    if (!host.childElementCount) mount(activeId).catch(error => { status.textContent = error.message; });
    else { shell.hidden = false; previewPane?.classList.add('has-document-editor'); notifyStudio(true); }
  });

  /* Unsaved working edits never survive a refresh: the server document returns to the last approved copy (or the import), PDF overlay edits likewise. «حفظ واعتماد» freezes the approved copy via approve(). */
  window.__jisrDocRevertReady = (async () => {
    try {
      if (!activeId || sessionStorage.getItem('jisr_keep_draft_once') === '1') return;
      if (activeExt === 'pdf') {
        const ap = sessionStorage.getItem(`jisr-pdf-approved-${activeId}`);
        if (ap) sessionStorage.setItem(`jisr-pdf-edits-${activeId}`, ap); else sessionStorage.removeItem(`jisr-pdf-edits-${activeId}`);
        return;
      }
      const r = await request(`${apiRoot}/${activeId}/revert`, { method: 'POST' });
      window.__jisrDocReverted = r && r.to;
    } catch (e) { window.__jisrDocReverted = 'error:' + (e && e.message); }
  })();
  window.JisrDocumentEditor = {
    close() {
      shell.hidden = true;
      previewPane?.classList.remove('has-document-editor');
      notifyStudio(false);
    },
    clear,
    async open(file) {
      const name = file.name || 'resume.docx';
      const ext = name.split('.').pop().toLowerCase();
      if (!['docx', 'pdf'].includes(ext)) throw new Error('اختر ملف DOCX أو PDF.');
      if (file.size > 30 * 1024 * 1024) throw new Error('الحد الأقصى للملف 30 MB.');
      shell.hidden = false;
      previewPane?.classList.add('has-document-editor');
      notifyStudio(true);
      status.textContent = 'جارٍ حفظ نسخة العمل…';
      try {
        const result = await request(`${apiRoot}/upload`, {
          method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'X-File-Name': encodeURIComponent(name) }, body: file
        });
        activeId = result.id;
        activeExt = ext;
        activeName = name;
        sessionStorage.setItem('jisr-document-id', activeId);
        sessionStorage.setItem('jisr-document-ext', activeExt);
        sessionStorage.setItem('jisr-document-name', activeName);
        reopen.hidden = false;
        const downloadButton = document.getElementById('btnDownloadOriginalResume');
        if (downloadButton) downloadButton.innerHTML = `<span>📥</span> ${ext === 'pdf' ? 'تنزيل الملف الأصلي (PDF)' : 'تنزيل Word المعدّل'}`;
        await mount(activeId);
      } catch (error) {
        status.textContent = error.message || 'تعذر فتح الملف المستورد.';
        throw error;
      }
    },
    async approve() {
      if (!activeId) return null;
      if (activeExt === 'pdf') { const e = sessionStorage.getItem(`jisr-pdf-edits-${activeId}`); if (e) sessionStorage.setItem(`jisr-pdf-approved-${activeId}`, e); else sessionStorage.removeItem(`jisr-pdf-approved-${activeId}`); return { approved: true }; }
      return request(`${apiRoot}/${activeId}/approve`, { method: 'POST' });
    },
    async getText() {
      if (!activeId) return null;
      const parsed = await request(`${apiRoot}/${activeId}/text`);
      const editedText = units.map(unit => unit.text).filter(Boolean).join('\n');
      if (editedText.trim()) return { ...parsed, sourceText: editedText.slice(0, 18000) };
      return parsed;
    },
    async updateFields(replacements) {
      if (!activeId || !replacements?.length) return { updated: 0, skipped: 0 };
      if (activeExt === 'pdf') {
        let updated = 0, skipped = 0;
        for (const replacement of replacements) {
          const matches = units.filter(unit => !unit.docx && unit.text.includes(replacement.old));
          if (matches.length !== 1) { skipped++; continue; }
          const unit = matches[0];
          const occurrences = unit.text.split(replacement.old).length - 1;
          if (occurrences !== 1) { skipped++; continue; }
          setText(unit, unit.text.replace(replacement.old, replacement.new));
          updated++;
        }
        status.textContent = `تعديلات PDF محفوظة في معاينة المتصفح: ${updated} نص.`;
        return { updated, skipped };
      }
      const result = await saveDocxEditsFromFields(replacements);
      return result;
    },
    setZoom(value) {
      const zoom = Math.max(0.5, Math.min(1.5, Number(value) || 1));
      host.style.zoom = String(zoom);
    },
    async download() { return downloadEdited(); }
  };

  async function saveDocxEditsFromFields(replacements) {
    status.textContent = 'جارٍ تطبيق تغييرات الحقول على ملف Word…';
    const result = await request(`${apiRoot}/${activeId}/update`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ replacements })
    });
    if (result.updated) await mount(activeId);
    return result;
  }
})();
