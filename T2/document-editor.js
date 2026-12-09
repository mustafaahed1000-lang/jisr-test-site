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
    <div class="document-editor-workspace">
      <main class="document-editor-pages" id="documentEditorHost" aria-label="معاينة المستند الأصلي"></main>
    </div>`;

  const previewPane = document.getElementById('previewPane');
  if (previewPane) previewPane.append(shell);
  else document.body.append(shell);

  // Pure mirror mode: no overlay toolbar or status bar in the interactive preview.
  const status = { textContent: '' };
  const host = shell.querySelector('#documentEditorHost');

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
  async function request(url, options) {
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
    await loadScript('/T2/vendor/pdf.min.js', () => Boolean(window.pdfjsLib))
      .catch(() => loadScript(`https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfJsVersion}/pdf.min.js`, () => Boolean(window.pdfjsLib)));
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = '/T2/vendor/pdf.worker.min.js';
    return window.pdfjsLib;
  }
  async function loadDocxPreview() {
    await loadScript('/T2/vendor/jszip.min.js', () => Boolean(window.JSZip))
      .catch(() => loadScript('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js', () => Boolean(window.JSZip)));
    await loadScript('/T2/vendor/docx-preview.min.js', () => Boolean(window.docx?.renderAsync))
      .catch(() => loadScript('https://cdn.jsdelivr.net/npm/docx-preview@0.3.5/dist/docx-preview.min.js', () => Boolean(window.docx?.renderAsync)));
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

  async function renderDocx(buffer, preserveOldView = false) {
    const docx = await loadDocxPreview();
    const target = preserveOldView ? document.createElement('div') : host;
    await docx.renderAsync(buffer, target, null, { className: 'jisr-docx', inWrapper: true, ignoreWidth: false, ignoreHeight: false });
    // Map legacy Symbol/Wingdings private-use-area bullet glyphs (render as □ without the proprietary font)
    // to real Unicode characters, and drop the proprietary font-family so web fonts can draw them.
    const PUA_BULLET_MAP = { '\uF0B7': '•', '\uF0A7': '▪', '\uF06C': '•', '\uF075': '•', '\uF0A8': '◦', '\uF0FC': '✓', '\uF0E0': '→', '\uF0E8': '→', '\uF02D': '–' };
    const puaRe = /[\uF000-\uF0FF]/g;
    const puaWalker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
    const puaTexts = [];
    while (puaWalker.nextNode()) puaTexts.push(puaWalker.currentNode);
    puaTexts.forEach(t => {
      if (!puaRe.test(t.nodeValue)) return;
      t.nodeValue = t.nodeValue.replace(puaRe, ch => PUA_BULLET_MAP[ch] || '•');
      const el = t.parentElement;
      if (el && /symbol|wingdings|webdings/i.test(el.style.fontFamily || '')) el.style.fontFamily = 'inherit';
    });
    if (preserveOldView) {
      units = [];
      pdfPages = [];
      host.replaceChildren(...target.childNodes);
    }
    host.querySelectorAll('.jisr-docx p').forEach(p => {
      const pt = p.textContent || '';
      if (/[\u0600-\u06FF]/.test(pt) && !p.getAttribute('dir')) {
        p.dir = 'rtl';
      }
    });
    host.querySelectorAll('span').forEach(span => {
      if (span.querySelector('span') || !span.textContent.trim()) return;
      const t = span.textContent.trim();
      if (/^(?:\+|00)?\d[\d\s.\-()]{5,}\d$/.test(t) || /^\d{4}\s*[-–]\s*(?:\d{4}|الآن|Present)$/i.test(t) || /@|https?:\/\//i.test(t)) {
        span.dir = 'ltr';
        span.style.unicodeBidi = 'isolate';
      }
      const unit = { text: span.textContent, sourceText: span.textContent, orig: span.textContent, el: span, docx: true };
      span.dataset.unit = String(units.length);
      units.push(unit);
    });
    // Fit wide A4/Letter Word pages & tables proportionally inside the preview pane so edges never clip
    requestAnimationFrame(() => {
      host.style.zoom = '1';
      const pageEl = host.querySelector('.jisr-docx');
      if (pageEl && host.clientWidth > 100) {
        const widestTable = Math.max(0, ...[...host.querySelectorAll('.jisr-docx table')].map(tb => {
          const rect = tb.getBoundingClientRect();
          return Math.max(tb.scrollWidth || 0, tb.offsetWidth || 0, rect.width || 0);
        }));
        const contentW = Math.max(pageEl.offsetWidth || 0, pageEl.scrollWidth || 0, widestTable + 36);
        const availW = host.clientWidth - 36;
        if (contentW > availW) {
          const fitRatio = Math.max(0.42, availW / contentW);
          host.style.zoom = String(Number(fitRatio.toFixed(3)));
        }
      }
    });
  }

  async function fetchDocument(id) {
    const response = await fetch(`${apiRoot}/${id}/file`, { cache: 'no-store' });
    if (!response.ok) throw new Error('تعذر تحميل نسخة الملف المستورد.');
    return response.arrayBuffer();
  }

  async function mount(id, preserveScroll = false, extHint = '', nameHint = '') {
    if (!id) return;
    const prevTop = preserveScroll ? host.scrollTop : 0;
    activeId = id;
    if (extHint) activeExt = String(extHint).replace(/^\./, '').toLowerCase();
    if (!activeExt) activeExt = String(sessionStorage.getItem('jisr-document-ext') || '').toLowerCase() || 'docx';
    if (nameHint) activeName = String(nameHint);
    if (!activeName) activeName = sessionStorage.getItem('jisr-document-name') || 'resume.docx';
    try {
      sessionStorage.setItem('jisr-document-id', activeId);
      sessionStorage.setItem('jisr-document-ext', activeExt);
      sessionStorage.setItem('jisr-document-name', activeName);
    } catch {}
    shell.hidden = false;
    previewPane?.classList.add('has-document-editor');
    notifyStudio(true);
    if (!preserveScroll) {
      status.textContent = 'جارٍ تجهيز معاينة الملف الأصلي…';
      clearView();
    }
    const buffer = await fetchDocument(id);
    if (activeExt === 'pdf') {
      if (preserveScroll) clearView();
      await renderPdf(buffer);
    } else if (activeExt === 'docx') {
      await renderDocx(buffer, preserveScroll);
    } else throw new Error('المحرر يدعم ملفات DOCX وPDF.');
    if (preserveScroll && prevTop > 0) host.scrollTop = prevTop;
    status.textContent = units.length
      ? `${activeExt.toUpperCase()} الأصلي · عدّل الحقول أو الألوان أو الخطوط أو بدّل اللغة، وستتحدث المعاينة والملف مباشرة.`
      : activeExt === 'pdf'
        ? 'تم عرض الصفحات، لكن لم أجد نصًا داخلها. قد يكون PDF ممسوحًا ضوئيًا.'
        : 'تم عرض ملف Word، لكن لم أجد مقاطع نصية قابلة للتحرير.';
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
    const response = await fetch(`${apiRoot}/${activeId}/file`, { cache: 'no-store' });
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
    notifyStudio(false);
    clearView();
  }

  window.JisrDocumentEditor = {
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
        const downloadButton = document.getElementById('btnDownloadOriginalResume');
        if (downloadButton) downloadButton.innerHTML = `<span>📥</span> تنزيل ${ext === 'pdf' ? 'PDF' : 'Word'} المعدّل`;
        await mount(activeId);
      } catch (error) {
        status.textContent = error.message || 'تعذر فتح الملف المستورد.';
        throw error;
      }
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
    async mutateDocx(payload) {
      if (!activeId || activeExt !== 'docx') return { success: false, skipped: true };
      status.textContent = 'جارٍ مزامنة التعديلات والتنسيق داخل ملف Word الأصلي…';
      const result = await request(`${apiRoot}/${activeId}/mutate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload || {})
      });
      await mount(activeId, true);
      status.textContent = '✓ تم تحديث ملف Word الأصلي بنفس التنسيق وترتيب الأقسام.';
      return result;
    },
    getActiveInfo() {
      return { id: activeId, ext: activeExt, name: activeName, isOpen: !shell.hidden };
    },
    mount(id, preserveScroll = false, extHint = '', nameHint = '') {
      return mount(id || activeId, Boolean(preserveScroll), extHint, nameHint);
    },
    async getDocxRenderedHtmlForPdf() {
      if (!host || !host.innerHTML.trim()) return '';
      const clone = host.cloneNode(true);
      clone.style.zoom = '1';
      // Convert every blob: URL image (embedded Word photos/icons/shapes) to inline base64 data URI
      // so the server-side Chromium PDF renderer draws a 100% exact mirror of the interactive preview!
      const imgs = [...clone.querySelectorAll('img[src^="blob:"]')];
      await Promise.all(imgs.map(async (img) => {
        try {
          const resp = await fetch(img.getAttribute('src'));
          if (!resp.ok) return;
          const blob = await resp.blob();
          const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          if (typeof dataUrl === 'string' && dataUrl.startsWith('data:')) {
            img.setAttribute('src', dataUrl);
          }
        } catch {}
      }));
      const baseHref = `${window.location.origin}/T2/`;
      const styles = [...document.querySelectorAll('head style, head link[rel="stylesheet"]')]
        .filter(el => el.tagName === 'STYLE' || /fonts\.googleapis\.com|document-editor\.css|resume-studio\.css/i.test(el.href || ''))
        .map(el => el.outerHTML).join('\n');
      return `<!doctype html><html><head><meta charset="utf-8"><base href="${escapeHtml(baseHref)}">${styles}<style>
        @page { size: A4; margin: 0; }
        html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        .document-editor-pages { padding: 0 !important; margin: 0 !important; zoom: 1 !important; overflow: visible !important; }
        .docx-wrapper, .jisr-docx-wrapper { padding: 0 !important; margin: 0 !important; background: #fff !important; display: block !important; }
        .docx, .jisr-docx { box-shadow: none !important; margin: 0 auto !important; page-break-after: always; break-after: page; }
        .docx:last-child, .jisr-docx:last-child { page-break-after: auto; break-after: auto; }
        .jisr-docx table[style*="border: none"] { border: none; }
      </style></head><body>${clone.innerHTML}</body></html>`;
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
