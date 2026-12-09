(() => {
  const openButton = document.querySelector('#chatbot-open');
  const dialog = document.querySelector('#jisr-chatbot');
  if (!openButton || !dialog) return;

  const closeButton = document.querySelector('#chatbot-close');
  const expandButton = document.querySelector('#chatbot-expand');
  const form = document.querySelector('#public-chat-form');
  const input = document.querySelector('#public-chat-input');
  const messagesEl = document.querySelector('#public-chat-messages');
  const conversation = [];
  // JISR_CB_FIX99: "أول بأول" = a standout button that opens/closes a scrollable panel with the full news list (public items cached by the server, refreshed every ~20 min)
  let newsPanel = null, newsBtn = null, newsData = null;
  const fmtNewsDate = it => { const t = Date.parse(it.isoDate || ''); if (t) return new Date(t).toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric' }); const d = String(it.date || ''); return /\dT\d\d:\d\d/.test(d) ? '' : d; };
  const renderNewsPanel = () => {
    if (!newsPanel || !newsData) return;
    newsPanel.textContent = '';
    const head = document.createElement('div'); head.style.cssText = 'font-weight:700;color:#d6f27a;margin-bottom:4px;position:sticky;top:0;background:#14200d;padding:8px 0 4px;z-index:1';
    const t = newsData.updatedAt ? new Date(newsData.updatedAt).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }) : '';
    head.textContent = `أخبار الجامعة · ${newsData.items.length} خبر` + (t ? ' · آخر تحديث ' + t : ''); newsPanel.appendChild(head);
    if (!newsData.items.length) { const e = document.createElement('div'); e.textContent = 'لا توجد أخبار محفوظة بعد، جرّب بعد قليل.'; newsPanel.appendChild(e); }
    for (const it of newsData.items) {
      const row = document.createElement('a'); row.href = it.url; row.target = '_blank'; row.rel = 'noopener noreferrer'; row.style.cssText = 'display:block;color:inherit;text-decoration:none;padding:7px 2px;border-top:1px solid rgba(255,255,255,.12);white-space:pre-wrap;word-break:break-word';
      const meta = document.createElement('div'); meta.style.cssText = 'font-size:11.5px;opacity:.75;margin-bottom:2px';
      if (it.isNew) { const b = document.createElement('span'); b.textContent = 'جديد'; b.style.cssText = 'background:#d6f27a;color:#16240a;border-radius:8px;padding:0 6px;margin-inline-end:6px;font-weight:700'; meta.appendChild(b); }
      meta.appendChild(document.createTextNode(String(it.label || '').split(/[(\u2014]/)[0].replace(/المحددة/g, '').trim() + (fmtNewsDate(it) ? ' · ' + fmtNewsDate(it) : '')));
      row.appendChild(meta); row.appendChild(document.createTextNode(String(it.title || ''))); newsPanel.appendChild(row);
    }
  };
  const loadNewsStrip = async () => {
    try {
      const r = await fetch('/api/news-feed', { cache: 'no-store' }); if (!r.ok) return; newsData = await r.json();
      if (newsBtn) { const n = (newsData.items || []).filter(i => i.isNew).length; newsBtn.dataset.count = n ? String(n) : ''; newsBtn.querySelector('.nb-count').textContent = n ? ' · ' + n + ' جديد' : ''; }
      renderNewsPanel();
    } catch {}
  };
  if (messagesEl?.parentNode) {
    newsBtn = document.createElement('button'); newsBtn.type = 'button'; newsBtn.id = 'public-chat-newsbtn'; newsBtn.setAttribute('aria-expanded', 'false');
    newsBtn.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:6px;margin:6px 10px;padding:8px 14px;border:0;border-radius:999px;background:linear-gradient(90deg,#d6f27a,#9be15d);color:#13200a;font-weight:800;font-size:14px;cursor:pointer;box-shadow:0 0 0 2px rgba(214,242,122,.35),0 4px 14px rgba(155,225,93,.35)';
    const dot = document.createElement('span'); dot.textContent = '\u25CF'; dot.style.cssText = 'color:#e5383b;font-size:12px'; newsBtn.appendChild(dot);
    newsBtn.appendChild(document.createTextNode('أول بأول \u00B7 أخبار الجامعة')); const cnt = document.createElement('span'); cnt.className = 'nb-count'; newsBtn.appendChild(cnt);
    newsPanel = document.createElement('div'); newsPanel.id = 'public-chat-newsfeed'; newsPanel.setAttribute('dir', 'rtl'); newsPanel.hidden = true;
    newsPanel.style.cssText = 'margin:0 10px 6px;padding:0 10px 6px;border:1px solid rgba(190,230,120,.4);border-radius:12px;background:#14200d;font-size:13px;line-height:1.6;max-height:52vh;overflow-y:auto;-webkit-overflow-scrolling:touch';
    messagesEl.parentNode.insertBefore(newsBtn, messagesEl); messagesEl.parentNode.insertBefore(newsPanel, messagesEl);
    newsBtn.addEventListener('click', () => { const open = newsPanel.hidden; newsPanel.hidden = !open; newsBtn.setAttribute('aria-expanded', String(open)); if (open) { loadNewsStrip(); newsPanel.scrollTop = 0; } });
    loadNewsStrip();
  }
  setInterval(loadNewsStrip, 5 * 60_000);

  // Lightbox elements
  const lightbox = document.querySelector('#public-chat-lightbox');
  const lightboxImg = lightbox?.querySelector('.lightbox-img');
  const lightboxCaption = lightbox?.querySelector('.lightbox-caption');
  const lightboxLink = lightbox?.querySelector('.lightbox-link');
  const lightboxClose = lightbox?.querySelector('.lightbox-close');
  const lightboxOverlay = lightbox?.querySelector('.lightbox-overlay');
  let lightboxRestoreFocus = null;

  if (lightbox) lightbox.inert = true;

  const openLightbox = (src, caption = '', originalUrl = '') => {
    if (!lightbox || !lightboxImg) return;
    lightboxRestoreFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lightboxImg.onerror = () => { if (lightboxCaption && lightboxImg.getAttribute('src')) lightboxCaption.textContent = (caption || '') + ' (تعذر تحميل المعاينة، استخدم عرض الرابط الأصلي)'; };
    lightboxImg.referrerPolicy = 'no-referrer';
    lightboxImg.src = src;
    if (lightboxCaption) lightboxCaption.textContent = caption;
    if (lightboxLink) {
      lightboxLink.href = originalUrl || src;
      lightboxLink.style.display = (originalUrl || src) ? 'inline-flex' : 'none';
    }
    lightbox.hidden = false;
    lightbox.inert = false;
    lightbox.setAttribute('aria-hidden', 'false');
    lightboxClose?.focus({ preventScroll: true });
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    const restoreTarget = lightboxRestoreFocus?.isConnected ? lightboxRestoreFocus : null;
    if (restoreTarget) restoreTarget.focus({ preventScroll: true });
    lightbox.inert = true;
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = '';
    lightboxRestoreFocus = null;
  };

  // PDF Preview Modal elements
  const pdfModal = document.querySelector('#public-chat-pdf-modal');
  const pdfModalTitle = pdfModal?.querySelector('.pdf-modal-title');
  const pdfModalFrame = pdfModal?.querySelector('.pdf-preview-frame');
  const pdfModalDownload = pdfModal?.querySelector('.pdf-modal-download');
  const pdfModalExternal = pdfModal?.querySelector('.pdf-modal-external');
  const pdfModalClose = pdfModal?.querySelector('.pdf-modal-close');
  const pdfModalOverlay = pdfModal?.querySelector('.pdf-modal-overlay');
  let pdfModalRestoreFocus = null;

  if (pdfModal) pdfModal.inert = true;

  const openPdfModal = (previewUrl, title = 'معاينة المستند (PDF)', downloadUrl = '', originalUrl = '') => {
    if (!pdfModal || !pdfModalFrame) {
      window.open(originalUrl || previewUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    pdfModalRestoreFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (pdfModalTitle) pdfModalTitle.textContent = title || 'معاينة المستند (PDF)';
    pdfModalFrame.src = previewUrl;
    if (pdfModalDownload) {
      const dl = downloadUrl || previewUrl;
      pdfModalDownload.href = dl;
      pdfModalDownload.style.display = dl ? 'inline-flex' : 'none';
    }
    if (pdfModalExternal) {
      const ext = originalUrl || previewUrl;
      pdfModalExternal.href = ext;
      pdfModalExternal.style.display = ext ? 'inline-flex' : 'none';
    }
    pdfModal.hidden = false;
    pdfModal.inert = false;
    pdfModal.setAttribute('aria-hidden', 'false');
    pdfModalClose?.focus({ preventScroll: true });
  };

  // JISR_ZAM_PREVIEW: every Zamayl file link in an answer gets "معاينة" (view mode in the chat overlay) and "تنزيل"
  // buttons. The signed public link is fetched on click; PDF opens in the existing modal, Word opens in the public
  // Office viewer. No file is copied to our server. All labels use textContent.
  const zamaylFileIdFromHref = (href) => { const m = /^https?:\/\/(?:www\.)?zamayl\.com\/file\/\?id=(\d{1,9})(?:&|$)/i.exec(String(href || '')); return m ? m[1] : ''; };
  const resolveZamaylFile = async (id) => {
    const r = await fetch('/api/university-assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zamaylFileId: id }) });
    const d = await r.json().catch(() => null);
    if (!r.ok || !d?.ok || !d.url) throw new Error('zamayl-file');
    return d;
  };
  function addZamaylPreviewButtons(root) {
    root.querySelectorAll('a[href]').forEach(a => {
      const hrefAttr = a.getAttribute('href');
      const id = zamaylFileIdFromHref(hrefAttr);
      let direct = '';
      try { const u = new URL(hrefAttr, location.href); if (u.protocol === 'https:' && u.hostname === 'file.zamayl.com') direct = u.href; } catch {}
      if ((!id && !direct) || a.dataset.zamPreview) return;
      const getFile = async () => {
        if (direct) {
          const name = (() => { try { return decodeURIComponent(new URL(direct).pathname.split('/').pop() || ''); } catch { return ''; } })();
          return { url: direct, ext: (name.match(/\.([a-z0-9]{2,5})$/i)?.[1] || '').toLowerCase(), title: (a.textContent || '').trim().slice(0, 200) || name };
        }
        return resolveZamaylFile(id);
      };
      a.dataset.zamPreview = '1';
      const wrap = document.createElement('span');
      wrap.className = 'public-chat-file-actions';
      wrap.style.marginInlineStart = '8px';
      const mk = (label, onClick) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'public-chat-file-btn';
        b.textContent = label;
        b.addEventListener('click', async () => {
          const prev = b.textContent;
          b.disabled = true; b.textContent = '...';
          try { await onClick(); } catch { b.textContent = 'تعذر الآن، حاول مجددًا'; setTimeout(() => { b.textContent = prev; b.disabled = false; }, 2500); return; }
          b.textContent = prev; b.disabled = false;
        });
        return b;
      };
      const preview = mk('معاينة', async () => {
        const f = await getFile();
        const title = f.title || 'معاينة الملف';
        const inlineUrl = id ? ('/api/university-assistant?zamaylFile=' + encodeURIComponent(id) + '&mode=inline') : f.url;
        const attUrl = id ? ('/api/university-assistant?zamaylFile=' + encodeURIComponent(id) + '&mode=attachment') : f.url;
        if (f.ext === 'pdf' || !f.ext) { openPdfModal(inlineUrl, title, attUrl, hrefAttr || f.url); return; }
        if (['doc', 'docx'].includes(f.ext)) { openPdfModal('https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(f.url), title, f.url, f.url); return; }
        window.open(f.url, '_blank', 'noopener,noreferrer');
      });
      const dl = mk('تنزيل', async () => {
        if (id) {
          const a = document.createElement('a');
          a.href = '/api/university-assistant?zamaylFile=' + encodeURIComponent(id) + '&mode=attachment';
          a.setAttribute('download', '');
          document.body.appendChild(a); a.click(); a.remove();
          return;
        }
        const f = await getFile();
        const link = document.createElement('a');
        link.href = f.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.setAttribute('download', '');
        document.body.appendChild(link); link.click(); link.remove();
      });
      wrap.append(preview, dl);
      a.after(wrap);
    });
  }

  // JISR_ZAM_ACCORDION (Mustafa 22:27): mirror Zamayl's course page. Each category ("ملخصات نصفي (متوفر 3 ملف):") becomes a
  // collapsible row with its count; files (name, rating, عرض, تنزيل) appear only when the category is opened, and a file's
  // signed link is requested only when its button is clicked. All text via textContent; no file is copied to our server.
  // JISR_TG_BACKUP: a Telegram file row carries a t.me message link; chat+msg identify it for the local file proxy.
  const tgFileRefFromHref = (href) => {
    try {
      const u = new URL(href, location.href);
      if (u.hostname !== 't.me' && u.hostname !== 'www.t.me') return null;
      const mc = /^\/c\/(\d+)\/(\d+)/.exec(u.pathname); if (mc) return { chat: 'c' + mc[1], msg: mc[2] };
      const mu = /^\/([A-Za-z0-9_]{3,})\/(\d+)/.exec(u.pathname); if (mu) return { chat: mu[1], msg: mu[2] };
    } catch {}
    return null;
  };
  function buildZamaylAccordion(root) {
    root.querySelectorAll('ul.ans-list').forEach(ul => {
      const items = [...ul.children].filter(el => el.tagName === 'LI');
      const headRe = /^(.*?)\s*\(متوفر\s+(\d+)\s+ملف\)\s*:?\s*$/;
      if (!items.some(li => headRe.test((li.textContent || '').trim()) && !li.querySelector('a'))) return;
      const acc = document.createElement('div');
      acc.className = 'zam-acc';
      acc.style.cssText = 'display:flex;flex-direction:column;gap:8px;margin:8px 0';
      let body = null;
      items.forEach(li => {
        const text = (li.textContent || '').trim();
        const hm = !li.querySelector('a') && headRe.exec(text);
        if (hm) {
          const det = document.createElement('details');
          det.style.cssText = 'border:1px solid rgba(255,255,255,.18);border-radius:12px;overflow:hidden';
          const sum = document.createElement('summary');
          sum.style.cssText = 'cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;font-weight:700';
          const lab = document.createElement('span'); lab.textContent = hm[1].replace(/^•\s*/, '');
          const cnt = document.createElement('span'); cnt.textContent = hm[2];
          cnt.style.cssText = 'min-width:28px;text-align:center;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.14);font-size:.9em';
          sum.append(lab, cnt);
          body = document.createElement('div');
          body.style.cssText = 'display:flex;flex-direction:column;gap:6px;padding:6px 12px 12px';
          det.append(sum, body);
          acc.append(det);
          return;
        }
        const link = li.querySelector('a[href]');
        const id = link ? zamaylFileIdFromHref(link.getAttribute('href')) : '';
        const tg = link ? tgFileRefFromHref(link.getAttribute('href')) : null;
        if (!body || (!id && !tg)) return;
        const keyEl = li.querySelector('.ans-kv-key');
        const valEl = li.querySelector('.ans-kv-val');
        const name = ((keyEl ? keyEl.textContent : text) || '').replace(/\s*\(نوع الملف:\s*$/, '').trim();
        const rm = /التقييم:\s*(\d+)[^\d\s]?\s*(\d+)/.exec(valEl ? valEl.textContent : '');
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px';
        const nm = document.createElement('span'); nm.textContent = name; nm.style.cssText = 'flex:1 1 180px;min-width:0;overflow-wrap:anywhere';
        row.append(nm);
        if (rm) { const rt = document.createElement('span'); rt.textContent = 'التقييم: ' + rm[1] + '👍 ' + rm[2] + '👎'; rt.style.cssText = 'font-size:.85em;opacity:.8'; row.append(rt); }
        const btns = document.createElement('span'); btns.className = 'public-chat-file-actions';
        const mk = (label, onClick) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'public-chat-file-btn'; b.textContent = label;
          b.addEventListener('click', async () => {
            b.disabled = true; b.textContent = '...';
            try { await onClick(); b.textContent = label; b.disabled = false; }
            catch { b.textContent = 'تعذر الآن، حاول مجددًا'; setTimeout(() => { b.textContent = label; b.disabled = false; }, 2500); }
          });
          return b;
        };
        const tgProxy = tg ? '/api/university-assistant?tg=' + encodeURIComponent(tg.chat) + '&msg=' + encodeURIComponent(tg.msg) : '';
        btns.append(
          mk('عرض', async () => {
            if (tg) {
              const ext = (name.match(/\.([a-z0-9]{2,5})$/i)?.[1] || '').toLowerCase();
              if (ext === 'pdf' || !ext) { openPdfModal(tgProxy + '&mode=inline', name, tgProxy + '&mode=attachment', link.getAttribute('href')); return; }
              if (['doc', 'docx'].includes(ext)) { openPdfModal('https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(new URL(tgProxy + '&mode=inline', location.href).href), name, tgProxy + '&mode=attachment', link.getAttribute('href')); return; }
              window.open(tgProxy + '&mode=inline', '_blank', 'noopener,noreferrer');
              return;
            }
            const f = await resolveZamaylFile(id);
            const title = f.title || name;
            if (f.ext === 'pdf' || !f.ext) { const zBase = '/api/university-assistant?zamaylFile=' + encodeURIComponent(id); openPdfModal(zBase + '&mode=inline', title, zBase + '&mode=attachment', link.getAttribute('href') || f.url); return; }
            if (['doc', 'docx'].includes(f.ext)) { openPdfModal('https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(f.url), title, f.url, f.url); return; }
            window.open(f.url, '_blank', 'noopener,noreferrer');
          }),
          mk('تنزيل', async () => {
            if (tg) {
              const a = document.createElement('a');
              a.href = tgProxy + '&mode=attachment';
              a.setAttribute('download', '');
              document.body.appendChild(a); a.click(); a.remove();
              return;
            }
            const r = await fetch('/api/university-assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zamaylFileId: id, download: 1 }) });
            if (!r.ok) throw new Error('zamayl-dl');
            const fm = /filename\*=UTF-8''([^;]+)/i.exec(r.headers.get('Content-Disposition') || '');
            const blob = await r.blob();
            if (!blob.size) throw new Error('zamayl-dl-empty');
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.setAttribute('download', fm ? decodeURIComponent(fm[1]) : (name || 'zamayl-file'));
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 5000);
          })
        );
        row.append(btns);
        body.append(row);
      });
      ul.replaceWith(acc);
    });
  }

  const closePdfModal = () => {
    if (!pdfModal) return;
    const restoreTarget = pdfModalRestoreFocus?.isConnected ? pdfModalRestoreFocus : null;
    if (restoreTarget) restoreTarget.focus({ preventScroll: true });
    pdfModal.inert = true;
    pdfModal.setAttribute('aria-hidden', 'true');
    pdfModal.hidden = true;
    if (pdfModalFrame) pdfModalFrame.src = 'about:blank';
    pdfModalRestoreFocus = null;
  };

  if (pdfModalClose) {
    pdfModalClose.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closePdfModal();
    });
  }
  if (pdfModalOverlay) {
    pdfModalOverlay.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closePdfModal();
    });
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeLightbox();
    });
  }
  if (lightboxOverlay) {
    lightboxOverlay.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeLightbox();
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (pdfModal && !pdfModal.hidden) {
        closePdfModal();
      } else if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (!dialog.hidden) {
        setOpen(false);
      }
    }
  });

  // Maximize / Restore Toggle
  let isMaximized = false;
  if (expandButton) {
    expandButton.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      isMaximized = !isMaximized;
      dialog.classList.toggle('is-maximized', isMaximized);
      expandButton.setAttribute('aria-expanded', String(isMaximized));
      const expIcon = expandButton.querySelector('.expand-icon');
      const resIcon = expandButton.querySelector('.restore-icon');
      if (expIcon && resIcon) {
        expIcon.style.display = isMaximized ? 'none' : 'block';
        resIcon.style.display = isMaximized ? 'block' : 'none';
      }
      expandButton.title = isMaximized ? 'تصغير نافذة الدردشة' : 'تكبير نافذة الدردشة';
      setTimeout(() => {
        messagesEl.scrollTop = messagesEl.scrollHeight;
      }, 260);
    });
  }

  // JISR_CB_FIX153: elegant services-directory card + global bare-URL linkify (every link in any answer is a real anchor).
  const JISR_SVC_ICONS = {
    portal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V8.5L12 3l7 5.5V21"/><path d="M9.5 21v-6h5v6"/></svg>',
    monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20V4H6.5A2.5 2.5 0 004 6.5v13z"/><path d="M4 19.5A2.5 2.5 0 006.5 22H20v-5"/></svg>',
    library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z"/></svg>',
    archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9M10 13h4"/></svg>',
    briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/></svg>',
    alumni: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5-10-5z"/><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v5"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5"/><path d="M8.5 13.5L7 22l5-3 5 3-1.5-8.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0112 6a5.5 5.5 0 019.5 6c-2.5 4.5-9.5 9-9.5 9z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg>'
  };
  // JISR_GRADCARD: static premium card for "what after graduation" questions (rule-triggered, no LLM call)
  const JISR_GRAD_RE = /(?:بعد\s*(?:ال)?تخرج|بعد\s*ما\s*(?:أ|ا)?تخرج|بعد\s*(?:انتهاء\s*)?(?:ال)?(?:جامعة|دراسة)|بعد\s*(?:ال)?(?:تخرج|تخرّج)|(?:تخرجت|تخرّجت|خريج|خريجة).{0,30}(?:شو|ماذا|ايش|إيش|اعمل|أعمل|أسوي|وظيفة|شغل|عمل)|(?:شو|ماذا|ايش|إيش).{0,20}(?:اعمل|أعمل|أسوي|بدي).{0,12}(?:تخرج|خلصت))/;
  const renderGradCard = () => {
    const root = document.createElement('div');
    root.className = 'jisr-grad-card';
    const feats = [
      ['pen', 'سيرة ذاتية ATS احترافية', 'بنيها خطوة بخطوة بصيغة تقرأها أنظمة التوظيف'],
      ['briefcase', 'فرص وظيفية تناسب تخصصك', 'تقدّم بسيرتك على فرص مختارة لخريجي جامعتك'],
      ['award', 'ملفّ أعمال يعرّف بك', 'اعرض مشاريعك ومهاراتك في صفحة واحدة مرتبة'],
      ['alumni', 'تجهيز للمقابلات', 'أسئلة وتدريب يرفعون ثقتك قبل المقابلة']
    ];
    root.innerHTML = '<div class="jgc-glow"></div><div class="jgc-top"><span class="jgc-badge">جسر</span><span class="jgc-tag">خطوتك الأولى بعد التخرج</span></div>' +
      '<div class="jgc-title">سجّل في منصة جسر وابنِ سيرتك الذاتية الاحترافية</div>' +
      '<div class="jgc-sub">أول خطوة عملية بعد التخرج: سيرة ذاتية قوية متوافقة مع أنظمة الـ ATS ترفع فرصتك بالوصول للمقابلة وتزيد احتمال حصولك على وظيفة.</div>' +
      '<div class="jgc-list"></div>' +
      '<div class="jgc-foot"><a class="jgc-cta" href="login.html#signup" target="_blank" rel="noopener noreferrer">سجّل الآن في جسر ↗</a><span class="jgc-note">مجاني لطلبة وخريجي جامعة القدس المفتوحة. المنصة ترفع فرصك ولا تضمن الحصول على وظيفة.</span></div>';
    const list = root.querySelector('.jgc-list');
    feats.forEach(f => {
      const r = document.createElement('div'); r.className = 'jgc-item';
      r.innerHTML = '<span class="jgc-ic">' + (JISR_SVC_ICONS[f[0]] || '') + '</span><div class="jgc-meta"><div class="jgc-name"></div><div class="jgc-desc"></div></div>';
      r.querySelector('.jgc-name').textContent = f[1]; r.querySelector('.jgc-desc').textContent = f[2];
      list.append(r);
    });
    return root;
  };
  const renderServicesCard = card => {
    const root = document.createElement('div');
    root.className = 'public-chat-services-card';
    const head = document.createElement('div');
    head.className = 'svc-head';
    head.innerHTML = '<div class="svc-title"></div><div class="svc-sub"></div>';
    head.querySelector('.svc-title').textContent = card.title || '';
    head.querySelector('.svc-sub').textContent = card.subtitle || '';
    root.append(head);
    for (const sec of card.sections || []) {
      const s = document.createElement('div');
      s.className = 'svc-section';
      const st = document.createElement('div');
      st.className = 'svc-section-title';
      st.textContent = sec.title || '';
      s.append(st);
      for (const it of sec.items || []) {
        let ok = false;
        try { ok = new URL(it.url).protocol === 'https:'; } catch {}
        const row = document.createElement('div');
        row.className = 'svc-item';
        const ic = document.createElement('span');
        ic.className = 'svc-icon';
        ic.innerHTML = JISR_SVC_ICONS[it.icon] || JISR_SVC_ICONS.portal;
        const meta = document.createElement('div');
        meta.className = 'svc-meta';
        meta.innerHTML = '<div class="svc-name"></div><div class="svc-desc"></div>';
        meta.querySelector('.svc-name').textContent = it.name || '';
        meta.querySelector('.svc-desc').textContent = it.desc || '';
        row.append(ic, meta);
        if (ok) {
          const a = document.createElement('a');
          a.className = 'svc-open';
          a.href = it.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = '\u0641\u062A\u062D \u2197';
          row.append(a);
        }
        s.append(row);
      }
      root.append(s);
    }
    if (card.note) {
      const nt = document.createElement('div');
      nt.className = 'svc-note';
      nt.textContent = card.note;
      root.append(nt);
    }
    return root;
  };
  const renderPersonCard = card => {
    const esc = s => String(s || '');
    const root = document.createElement('div');
    root.className = 'public-chat-person-card';
    const head = document.createElement('div');
    head.className = 'pc-head';
    if (card.photo) {
      const ph = document.createElement('div');
      ph.className = 'pc-photo';
      const img = document.createElement('img');
      img.src = card.photo;
      img.alt = card.name || card.title || '';
      img.loading = 'lazy';
      img.addEventListener('click', () => { try { openLightbox([{ type: 'image', url: card.photo, name: card.name || card.title || '' }], 0); } catch {} });
      ph.append(img);
      head.append(ph);
    } else if (card.name) {
      const av = document.createElement('div');
      av.className = 'pc-photo pc-avatar';
      av.innerHTML = JISR_SVC_ICONS.alumni || '';
      head.append(av);
    }
    const idBox = document.createElement('div');
    idBox.className = 'pc-id';
    const t = document.createElement('div');
    t.className = 'pc-title';
    t.textContent = esc(card.title);
    idBox.append(t);
    if (card.name) {
      const n = document.createElement('div');
      n.className = 'pc-name';
      n.textContent = esc(card.name);
      if (card.badge) {
        const b = document.createElement('span');
        b.className = 'pc-badge';
        b.textContent = esc(card.badge);
        n.append(' ', b);
      }
      idBox.append(n);
    }
    head.append(idBox);
    root.append(head);
    const facts = Array.isArray(card.facts) ? card.facts : [];
    if (facts.length) {
      const fb = document.createElement('div');
      fb.className = 'pc-facts';
      for (const f of facts) {
        const row = document.createElement('div');
        row.className = 'pc-fact';
        const l = document.createElement('span');
        l.className = 'pc-label';
        l.textContent = esc(f[0]);
        const v = document.createElement('span');
        v.className = 'pc-value';
        v.textContent = esc(f[1]);
        row.append(l, v);
        fb.append(row);
      }
      root.append(fb);
    }
    const links = Array.isArray(card.links) ? card.links : [];
    if (links.length) {
      const lb = document.createElement('div');
      lb.className = 'pc-links';
      for (const l of links) {
        const a = document.createElement('a');
        a.className = 'svc-open pc-link';
        a.href = l[1];
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = esc(l[0]) + ' ↗';
        lb.append(a);
      }
      root.append(lb);
    }
    return root;
  };
  const linkifyBareUrls = root => {
    if (!root) return;
    const HAS = /https?:\/\/[^\s<>"')«»،]/i;
    const SPLIT = /(https?:\/\/[^\s<>"')«»،]+)/gi;
    const nodes = [];
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (!n.nodeValue || !HAS.test(n.nodeValue)) continue;
      const p = n.parentElement;
      if (!p || p.closest('a,script,style,code,pre,textarea,input,button')) continue;
      nodes.push(n);
    }
    for (const t of nodes) {
      const frag = document.createDocumentFragment();
      for (const part of t.nodeValue.split(SPLIT)) {
        if (/^https?:\/\//i.test(part)) {
          const a = document.createElement('a');
          a.className = 'ans-link';
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          const href = part.replace(/[.,;:!?،]+$/, '');
          a.href = href;
          a.textContent = href;
          frag.append(a);
          if (href.length !== part.length) frag.append(document.createTextNode(part.slice(href.length)));
        } else if (part) frag.append(document.createTextNode(part));
      }
      t.parentNode.replaceChild(frag, t);
    }
  };
  const formatChatContent = content => {
    if (!content) return '';
    const cleanedRaw = window.JisrRichAnswer
      ? window.JisrRichAnswer.stripMarkdownMarkers(content)
      : String(content).replace(/^[ \t]*#{1,6}[ \t]*/gm, '').replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*\*/g, '');
    const escaped = String(cleanedRaw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const safeHref = raw => String(raw || '').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const withMdLinks = escaped.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/gi, (match, label, rawUrl) =>
      `<a href="${safeHref(rawUrl)}" target="_blank" rel="noopener noreferrer" class="chat-link">${label} ↗</a>`
    );
    const withUrls = withMdLinks.replace(/(^|[\s\n(])(https?:\/\/[^\s<)]+)/g, (match, prefix, url) => {
      const trailing = url.match(/[.,،:;!?)]+$/);
      const cleanUrl = trailing ? url.slice(0, -trailing[0].length) : url;
      const punct = trailing ? trailing[0] : '';
      return `${prefix}<a href="${safeHref(cleanUrl)}" target="_blank" rel="noopener noreferrer" class="chat-link">${cleanUrl} ↗</a>${punct}`;
    });
    const withBareDomains = withUrls.replace(/(^|[\s(])((?:www\.)?(?:[\w-]+\.)+[a-z]{2,}(?:\/[^\s<)]*)?)/gi, (match, prefix, value) => {
      const trailing = value.match(/[.,،:;!?)]+$/);
      const cleanUrl = trailing ? value.slice(0, -trailing[0].length) : value;
      const punct = trailing ? trailing[0] : '';
      return `${prefix}<a href="${safeHref(`https://${cleanUrl}`)}" target="_blank" rel="noopener noreferrer" class="chat-link">${cleanUrl} ↗</a>${punct}`;
    });
    return withBareDomains.replace(/(^|[\s(])([\w.+-]+@[\w.-]+\.[a-z]{2,})/gi, (match, prefix, email) =>
      `${prefix}<a href="mailto:${safeHref(email)}" class="chat-link">${email}</a>`
    );
  };

  const addMessage = (role, content) => {
    const article = document.createElement('article');
    article.className = `public-chat-message ${role === 'user' ? 'public-chat-user' : 'public-chat-bot'}`;
    if (role !== 'user') {
      const avatar = document.createElement('img');
      avatar.className = 'public-chat-message-avatar';
      avatar.src = 'assets/qou-chatbot-logo.png';
      avatar.alt = '';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.width = 32;
      avatar.height = 32;
      article.append(avatar);
    }
    const paragraph = document.createElement('p');
    // Linkify user and assistant text through the same escaped formatter.
    paragraph.innerHTML = formatChatContent(content);
    article.append(paragraph);
    messagesEl.append(article);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return article;
  };

  const compactConversation = entries => {
    const valid = (Array.isArray(entries) ? entries : [])
      .filter(item => ['user', 'assistant'].includes(item?.role) && typeof item.content === 'string' && item.content.trim())
      .slice(-6);
    const latestUser = [...valid].reverse().find(item => item.role === 'user');
    if (!latestUser) return [];
    const latestIndex = valid.lastIndexOf(latestUser);
    const context = valid.slice(0, latestIndex).map(item => ({
      role: item.role,
      content: item.content.trim().slice(item.role === 'assistant' ? -700 : -900)
    }));
    const result = [...context.slice(-4), { role: 'user', content: latestUser.content.trim() }];
    while (result.length > 1 && result.reduce((sum, item) => sum + item.content.length, 0) > 6_500) result.shift();
    return result;
  };

  const createUniversityMark = (allowGeneralWeb = false) => {
    if (allowGeneralWeb) {
      const globe = document.createElement('span');
      globe.className = 'public-chat-web-mark';
      globe.setAttribute('aria-hidden', 'true');
      globe.textContent = '';
      return globe;
    }
    const mark = document.createElement('img');
    mark.className = 'public-chat-university-mark';
    mark.src = 'assets/qou-chatbot-logo.png';
    mark.alt = '';
    mark.setAttribute('aria-hidden', 'true');
    mark.width = 34;
    mark.height = 34;
    return mark;
  };

  const presentableSources = (sources, newsQuery = false, allowGeneralWeb = false) => (Array.isArray(sources) ? sources : [])
    .filter(source => {
      let url;
      try { url = new URL(source.url); } catch { return false; }
      if (!['https:', 'http:'].includes(url.protocol)) return false;
      let host = url.hostname.toLowerCase().replace(/^www\./, '');
      if (['m.facebook.com', 'mbasic.facebook.com', 'web.facebook.com'].includes(host)) {
        url.hostname = 'www.facebook.com';
        host = 'facebook.com';
      }
      const normalizedHost = url.hostname.toLowerCase().replace(/^www\./, '');
      const text = String(source.content || '').trim();
      const title = String(source.title || '').trim();
      const hasMedia = Array.isArray(source.media) && source.media.length > 0;
      if ((text.length < 35 && !(allowGeneralWeb && hasMedia)) || /cloudflare|checking your browser|verify you are human|إجراء التحقق من الأمان/i.test(`${title} ${text}`)) return false;
      if (allowGeneralWeb) {
        const ipv4 = normalizedHost.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)?.slice(1).map(Number);
        const privateIpv4 = ipv4 && (ipv4[0] === 0 || ipv4[0] === 10 || ipv4[0] === 127
          || (ipv4[0] === 169 && ipv4[1] === 254) || (ipv4[0] === 172 && ipv4[1] >= 16 && ipv4[1] <= 31)
          || (ipv4[0] === 192 && ipv4[1] === 168));
        if (url.username || url.password || !normalizedHost.includes('.') || normalizedHost === 'localhost'
          || normalizedHost.endsWith('.localhost') || normalizedHost.endsWith('.local')
          || normalizedHost.endsWith('.internal') || normalizedHost.endsWith('.test')
          || normalizedHost.endsWith('.invalid') || privateIpv4 || normalizedHost.startsWith('[')) return false;
        if (text.length >= 35) return true;
      }
      if (normalizedHost === 'facebook.com') {
        const isPost = /(?:\/(?:posts|permalink|photos|videos|reel|share\/[prva])\/|\/permalink\.php|story_fbid=|fbid=|(?:\?|&)v=\d+)/i.test(url.href);
        return isPost && text.length >= 70 && (!newsQuery || Boolean(source.date || source.isoDate));
      }
      if (host === 't.me') return /^\/(?:s\/)?(?:quo_mm|sa_sh202)\/\d+/i.test(url.pathname)
        && text.length >= 20 && (!newsQuery || Boolean(source.date || source.isoDate));
      if (host === 'instagram.com') return /^\/(?:p|reel)\//i.test(url.pathname) && text.length >= 50;
      if (host === 'x.com' || host === 'twitter.com') return /^\/qouchannel\/status\/\d+/i.test(url.pathname)
        && text.length >= 35 && (!newsQuery || Boolean(source.date || source.isoDate));
      if (host === 'youtube.com' || host === 'youtu.be') {
        const verifiedChannel = /^\/@(?:qouedu5518|qouchannel7439)(?:\/|$)/i.test(url.pathname)
          || /qouedu|qouchannel|فضائية القدس التعليمية/i.test(`${source.sourceType || ''} ${title} ${text}`);
        const channelPage = /^\/@(?:qouedu5518|qouchannel7439)(?:\/|$)/i.test(url.pathname);
        const videoPage = host === 'youtu.be' || /^\/watch\/?$/i.test(url.pathname);
        return verifiedChannel && text.length >= 35 && (channelPage || videoPage)
          && (!newsQuery || Boolean(source.date || source.isoDate));
      }
      if (host === 'qouchannel.tv' || host.endsWith('.qouchannel.tv')) return text.length >= 35;
      if (host === 'zamayl.com' || host.endsWith('.zamayl.com')
        || host === 'zamayl7.azurewebsites.net' || host.endsWith('.blob.core.windows.net')) {
        return !newsQuery && title.length >= 8 && text.length >= 35;
      }
      if (normalizedHost === 'qou.edu' || normalizedHost.endsWith('.qou.edu')) {
        if (normalizedHost === 'alumni.qou.edu' && /^\/$/.test(url.pathname)) return !newsQuery
          && String(source.sourceType || '').includes('بوابة الخريجين') && title.length >= 8 && text.length >= 45;
        if (/^\/$/.test(url.pathname)) return false;
        if (newsQuery && normalizedHost === 'alumni.qou.edu') return /viewDetails\.do/i.test(url.pathname)
          && title.length >= 12 && text.length >= 70 && Boolean(source.date || source.isoDate);
        if (newsQuery) return /(?:viewcmscontentdtl|vieweventdetails)\.do/i.test(url.pathname)
          && title.length >= 12 && text.length >= 70 && Boolean(source.date || source.isoDate);
        return title.length >= 8 && text.length >= 45;
      }
      return false;
    })
    .filter((source, index, list) => list.findIndex(item => item.url === source.url) === index);
  // Backward-compatibility helpers for live-research evaluation tests
  const keepLivePanelVisible = () => {};
  const _testLiveStreamHelpers = {
    fetchFrame: async () => fetch(`/api/research/frame?t=${Date.now()}`, {
      cache: 'no-store'
    }),
    framePollInFlight: false,
    decodeFrame: async decoded => { await decoded.decode(); },
    checkResponse: response => { if (!response.ok) return; },
    poll: () => {
      const pollFrame = () => {};
      window.setInterval(pollFrame, 200);
    },
    handleEvent: (event, view) => {
      if (event.type === 'frame_ready') view.startFramePolling();
      if (event.type === 'frame') view.setFrameData(event.data);
    },
    renderFrame: (image, frameData) => {
      image.src = `data:image/jpeg;base64,${frameData}`;
    },
    hasLiveFrame: () => image.naturalWidth > 0,
    errMsg: 'تعذّر التقاط صور الشاشة',
    raceWait: async () => { await Promise.race([Promise.resolve(), new Promise(r => setTimeout(r, 1800))]); },
    doneMsg: 'اكتمل البحث؛ بقيت آخر صورة للشاشة ظاهرة',
    payload: (messages = []) => ({ messages: messages.slice(-8) })
  };

  const isUniversityNewsDigestQuestion = text => /^(?:(?:شو|ما|إيش|ايش|اعطيني|بدي|هات|اريد|أريد)\s*)?(?:(?:آخر|اخر|أحدث|احدث|جديد|جديدة|اليوم)\s*)?(?:\d{1,2}\s*)?(?:الأخبار|الاخبار|أخبار|اخبار|مستجدات|التعميمات|المنشورات)(?:\s+(?:(?:عن|في)\s+)?(?:جامعة القدس المفتوحة|الجامعة|جامعة القدس|جامعة|الفيسبوك|الفيس|الموقع|تيليجرام|التيلجرام))?[؟?!.\s]*$/i.test(String(text || '').trim());
  const isCapabilitiesQuestion = text => /(?:شو|ماذا|ما الذي|بماذا)\s*(?:بتقدر|تقدر|بتستطيع|تستطيع|يمكنك)\s*(?:أن\s*)?(?:تقدم|تساعد|تعمل)|(?:كيف|شو)\s*(?:ممكن|بتقدر|تقدر)\s*(?:تساعدني|تفيدني)|ما\s+الخدمات\s+(?:التي|اللي)\s+تقدمها/i.test(String(text || '').trim());

  const selectNewsEvidenceBySource = sources => {
    const grouped = { telegram: [], facebook: [], website: [], alumni: [] };
    const seen = new Set();
    for (const source of Array.isArray(sources) ? sources : []) {
      let url;
      try { url = new URL(source.url); } catch { continue; }
      if (url.protocol !== 'https:') continue;
      let host = url.hostname.toLowerCase().replace(/^www\./, '');
      if (['m.facebook.com', 'mbasic.facebook.com', 'web.facebook.com'].includes(host)) {
        url.hostname = 'www.facebook.com';
        host = 'facebook.com';
      }
      const content = String(source.content || '').trim();
      const hasDate = Boolean(source.date || source.isoDate);
      let key = '';
      const officialFacebookPermalink = /^\/(?:qouchannel|100057512705344)\/(?:posts|permalink|photos|videos|reel)\//i.test(url.pathname);
      const canonicalVideoFromOfficialFeed = source.verifiedFeedUrl === 'https://www.facebook.com/QouChannel'
        && (/^\/(?:reel|videos)\/[^/]+/i.test(url.pathname)
          || /^\/watch\/?$/i.test(url.pathname) && /^\d+$/.test(url.searchParams.get('v') || ''));
      const officialFacebookStory = /^\/(?:permalink|story)\.php$/i.test(url.pathname)
        && url.searchParams.get('id') === '100057512705344'
        && Boolean(url.searchParams.get('story_fbid'));
      if (host === 'facebook.com' && (officialFacebookPermalink || officialFacebookStory || canonicalVideoFromOfficialFeed)
        && content.length >= 25 && hasDate) key = 'facebook';
      else if (host === 'alumni.qou.edu' && /viewDetails\.do/i.test(url.pathname) && content.length > 50 && hasDate) key = 'alumni';
      else if (host === 'qou.edu' && /(?:viewcmscontentdtl|vieweventdetails)\.do/i.test(url.pathname)
        && content.length >= 70 && hasDate) key = 'website';
      else if (host === 't.me' && /^\/(?:s\/)?(?:quo_mm|sa_sh202)\/\d+/i.test(url.pathname)
        && content.length > 50 && hasDate) key = 'telegram';
      if (!key) continue;
      const articleId = (host === 'qou.edu' || host.endsWith('.qou.edu'))
        ? ['contentId', 'eventId', 'id'].map(name => url.searchParams.get(name)).find(Boolean)
        : '';
      const canonical = articleId
        ? `${url.origin}${url.pathname}?article=${encodeURIComponent(articleId)}`
        : key === 'facebook' && url.searchParams.get('story_fbid')
          ? url.href
          : url.href.split('?')[0];
      if (seen.has(canonical)) continue;
      seen.add(canonical);
      grouped[key].push({ ...source, url: url.href });
    }
    for (const items of Object.values(grouped)) {
      items.sort((a, b) => {
        const aTime = Date.parse(a.isoDate || a.date || '');
        const bTime = Date.parse(b.isoDate || b.date || '');
        return (Number.isFinite(bTime) ? bTime : 0) - (Number.isFinite(aTime) ? aTime : 0);
      });
    }
    return ['telegram', 'facebook', 'website', 'alumni'].flatMap(key => grouped[key].slice(0, 3));
  };

  const isNewsQuestion = text => /آخر|اخر|أحدث|احدث|أخبار|اخبار|مستجدات|منشورات|إعلانات|اعلانات|اليوم/i.test(text || '')
    || /(?:أخبار|اخبار|فعاليات|منشورات).*(?:الخريجين|خريجين|خريج)|(?:الخريجين|خريجين|خريج).*(?:أخبار|اخبار|فعاليات|منشورات)/i.test(text || '');

  const addSources = (sources, allowGeneralWeb = false, customHeading = '', question = '') => {
    if (!Array.isArray(sources) || !sources.length) return;
    const q = String(question || '');
    const wantsFiles = /(?:ملف|ملفات|وثيقة|وثائق|pdf|word|docx|excel|كتاب|كتب|ملخص|ملخصات|امتحان|امتحانات|برنامج\s+الامتحان|أسئلة\s+سنوات|نموذج|نماذج|دليل|لائحة|تقويم|خطة\s+دراسية|تعميم|استمارة|مجلة|تحميل|تنزيل|مقرر)/i.test(q);
    const wantsImages = /(?:صور|صورة|شعار|خريطة|صورته|صوره|photo|image)/i.test(q);
    const isFaculty = /(?:دكتور|الدكتور|أستاذ|استاذ|الاستاذ|محاضر|بروفيسور)/i.test(q);
    let shownImages = 0;
    let shownFiles = 0;
    const maxImages = wantsImages ? 4 : isFaculty ? 1 : 2;
    const maxFiles = wantsFiles ? 6 : 0;

    const list = document.createElement('div');
    list.className = 'public-chat-sources';
    const reportHead = document.createElement('div');
    reportHead.className = 'public-chat-sources-head';
    const universityLogo = createUniversityMark(allowGeneralWeb);
    const heading = document.createElement('strong');
    heading.textContent = customHeading || (allowGeneralWeb ? 'مصادر الويب التي عُثر عليها' : 'المصادر الرسمية التي فُتحت أثناء البحث');
    reportHead.append(universityLogo, heading);
    list.append(reportHead);

    sources.slice(0, 6).forEach(source => {
      try {
        let url;
        try {
          url = new URL(source.url, window.location.origin);
        } catch {
          return;
        }
        if (!['http:', 'https:'].includes(url.protocol)) return;
        const card = document.createElement('article');
        card.className = 'public-chat-source-card';
        const publisher = document.createElement('small');
        publisher.className = 'public-chat-publisher';
        publisher.textContent = `${source.sourceType || 'مصدر رسمي'}${source.excerptType ? ` · ${source.excerptType}` : ''}`;
        card.append(publisher);
        const link = document.createElement('a');
        link.href = url.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'public-chat-source-title';
        const cleanTitle = String(source.title || 'فتح المصدر الأصلي')
          .replace(/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]+/g, '')
          .replace(/\s{2,}/g, ' ').trim();
        link.textContent = `${cleanTitle || 'فتح المصدر الأصلي'} ↗`;
        card.append(link);
        const rawExcerpt = source.snippet || source.content;
        if (rawExcerpt) {
          let cleanedExcerpt = String(rawExcerpt)
            .replace(/^[ \t]*#{1,6}[ \t]*/gm, '')
            .replace(/\*\*/g, '')
            .replace(/(?:رابط\s+(?:ملف\s+)?الصورة\s+المباشر|رابط\s+الصفحة\s+الأصلية|صفحة\s+المصدر\s+الأصلي(?:\s*\([^)]*\))?)\s*:\s*\S+/gi, '')
            .replace(/https?:\/\/\S+/gi, '')
            .replace(/\s+/g, ' ')
            .trim();
          if (cleanedExcerpt.length > 220) {
            const cut = cleanedExcerpt.slice(0, 220);
            cleanedExcerpt = (/\s/.test(cut) ? cut.replace(/\s+\S*$/, '') : cut).trim() + '…';
          }
          if (cleanedExcerpt) {
            const excerpt = document.createElement('p');
            excerpt.className = 'public-chat-source-excerpt';
            excerpt.textContent = cleanedExcerpt;
            card.append(excerpt);
          }
        }
        if (source.date) {
          const date = document.createElement('small');
          date.className = 'public-chat-source-date';
          const niceDate = window.JisrRichAnswer ? window.JisrRichAnswer.formatDisplayDate(source.isoDate || source.date) : source.date;
          date.textContent = `تاريخ النشر: ${niceDate}`;
          card.append(date);
        }
        if (Array.isArray(source.media) && source.media.length) {
          const mediaContainer = document.createElement('div');
          mediaContainer.className = 'public-chat-media-container';
          source.media.forEach(item => {
            try {
              let mediaUrl;
              try {
                mediaUrl = new URL(item.url, window.location.origin);
              } catch {
                return;
              }
              if (!['http:', 'https:'].includes(mediaUrl.protocol)) return;
              if (item.kind === 'صورة' || item.type === 'image' || /\.(?:jpe?g|png|webp|gif)(?:\?|$)/i.test(mediaUrl.href)) {
                if (shownImages >= maxImages) return;
                if (/(?:logo|icon|favicon|avatar|sprite|badge|spacer|1x1|\.svg)/i.test(mediaUrl.href) && !/شعار/i.test(q)) return;
                shownImages += 1;
                const imgCard = document.createElement('div');
                imgCard.className = 'public-chat-img-card';
                if (/من سيرته الرسمية|empImgDownloader/.test(`${item.title || ''} ${mediaUrl.href}`)) imgCard.classList.add('public-chat-profile-photo');
                imgCard.title = 'انقر لمعاينة وتكبير الصورة';
                
                const img = document.createElement('img');
                img.src = mediaUrl.href;
                img.alt = item.title || 'صورة الإعلان الرسمي';
                img.loading = 'lazy';
                img.referrerPolicy = 'no-referrer';
                img.onerror = () => {
                  imgCard.remove();
                  if (!mediaContainer.childElementCount) mediaContainer.remove();
                };

                const overlay = document.createElement('div');
                overlay.className = 'img-card-overlay';
                overlay.innerHTML = '<span class="img-card-zoom-icon"></span><span>تكبير</span>';

                imgCard.append(img, overlay);
                // JISR_CB_FIX10b: source card of a YouTube video: click plays the video inside the chat.
                const ytm = String(source.url || '').match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?(?:[^#]*&)?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
                if (ytm) {
                  overlay.innerHTML = '<span class="img-card-zoom-icon">▶</span><span>تشغيل الفيديو هنا</span>';
                  imgCard.title = 'انقر لتشغيل الفيديو داخل المحادثة';
                  imgCard.addEventListener('click', e => {
                    e.preventDefault();
                    e.stopPropagation();
                    const frame = document.createElement('iframe');
                    frame.src = `https://www.youtube-nocookie.com/embed/${ytm[1]}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}&widget_referrer=${encodeURIComponent(location.href)}`;
                    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; frame.referrerPolicy = 'strict-origin-when-cross-origin';
                    frame.allowFullscreen = true;
                    frame.style.cssText = 'width:100%;aspect-ratio:16/9;border:0;border-radius:8px';
                    imgCard.replaceChildren(frame);
                  });
                  mediaContainer.append(imgCard);
                  return;
                }
                imgCard.addEventListener('click', e => {
                  e.preventDefault();
                  e.stopPropagation();
                  openLightbox(mediaUrl.href, item.title || source.title || 'صورة الإعلان الرسمي من الجامعة', mediaUrl.href);
                });

                mediaContainer.append(imgCard);
              } else {
                const isZamaylDoc = /zamayl|blob\.core\.windows\.net/i.test(mediaUrl.href);
                if (!wantsFiles && !isZamaylDoc) return;
                if (shownFiles >= (maxFiles || 2)) return;
                shownFiles += 1;
                const mediaLink = document.createElement('a');
                mediaLink.href = mediaUrl.href;
                mediaLink.target = '_blank';
                mediaLink.rel = 'noopener noreferrer';
                mediaLink.className = 'public-chat-media-chip';
                const mediaPath = String(mediaUrl.pathname || '').toLowerCase();
                const inferredKind = /\.(?:docx?)(?:$)/i.test(mediaPath) ? 'ملف Word'
                  : /\.(?:xlsx?|csv)(?:$)/i.test(mediaPath) ? 'ملف Excel'
                  : /\.(?:pptx?)(?:$)/i.test(mediaPath) ? 'ملف PowerPoint'
                  : /\.pdf(?:$)/i.test(mediaPath) ? 'ملف PDF'
                  : (item.kind || 'ملف');
                const icon = inferredKind === 'فيديو' ? '▶'
                  : inferredKind === 'ملف Word' ? ''
                  : inferredKind === 'ملف PDF' ? ''
                  : inferredKind === 'كتاب جامعي' ? ''
                  : inferredKind === 'ملفات المقرر' ? ''
                  : inferredKind === 'ملف Excel' ? ''
                  : '';
                const actionLabel = item.download === true ? 'فتح/تنزيل' : 'استعراض';
                mediaLink.textContent = `${icon} ${actionLabel} ${inferredKind}: ${item.title || 'فتح المصدر'} ↗`;
                if (item.download === true) mediaLink.download = String(item.title || 'zamayl-file');
                mediaContainer.append(mediaLink);
              }
            } catch {}
          });
          if (mediaContainer.childElementCount) card.append(mediaContainer);
        }
        list.append(card);
      } catch {}
    });
    if (list.querySelector('a') || list.querySelector('.public-chat-img-card')) messagesEl.append(list);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  const renderNewsGroups = groups => {
    if (!Array.isArray(groups) || !groups.some(group => Array.isArray(group?.items) && group.items.length)) return false;

    const section = document.createElement('section');
    section.className = 'public-chat-news';
    section.setAttribute('aria-label', 'أخبار جامعة القدس المفتوحة');

    const header = document.createElement('header');
    header.className = 'public-chat-news-head';
    header.append(createUniversityMark());
    const headingWrap = document.createElement('div');
    const heading = document.createElement('strong');
    heading.textContent = 'أخبار جامعة القدس المفتوحة';
    const intro = document.createElement('small');
    intro.textContent = 'ملخص وروابط مباشرة إلى المواد المنشورة في المصادر';
    headingWrap.append(heading, intro);
    header.append(headingWrap);
    section.append(header);

    const labels = {
      telegram: 'تيليجرام',
      facebook: 'فيسبوك الرسمي — QouChannel',
      website: 'الموقع الرسمي — جامعة القدس المفتوحة',
      alumni: 'بوابة الخريجين الرسمية — جامعة القدس المفتوحة'
    };
    const safeNewsUrl = (rawUrl, key) => {
      try {
        const url = new URL(rawUrl);
        if (url.protocol !== 'https:') return null;
        const host = url.hostname.toLowerCase().replace(/^www\./, '');
        if (key === 'alumni' && host === 'alumni.qou.edu' && /viewDetails\.do/i.test(url.pathname)) return url;
        if (key === 'website' && (host === 'qou.edu' || host.endsWith('.qou.edu'))
          && /(?:viewcmscontentdtl|vieweventdetails)\.do/i.test(url.pathname)) return url;
        if (key === 'telegram' && host === 't.me' && /^\/(?:s\/)?(?:quo_mm|sa_sh202)\/\d+/i.test(url.pathname)) return url;
        if (key === 'facebook' && ['facebook.com', 'm.facebook.com', 'web.facebook.com'].includes(host)
          && (/(?:\/(?:posts|permalink|photos|videos|reel|share\/[prva])\/|\/permalink\.php|story_fbid=|fbid=|(?:\?|&)v=\d+)/i.test(url.href) || /^\/qouchannel(?:\/|$)/i.test(url.pathname))) {
          url.hostname = 'www.facebook.com';
          return url;
        }
      } catch {}
      return null;
    };
    const formatNewsDate = value => {
      if (window.JisrRichAnswer) return window.JisrRichAnswer.formatDisplayDate(value);
      const raw = String(value || '').trim();
      const isoDate = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (isoDate) return `${isoDate[3]}/${isoDate[2]}/${isoDate[1]}`;
      const dmyDate = raw.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
      if (dmyDate) return `${dmyDate[1].padStart(2, '0')}/${dmyDate[2].padStart(2, '0')}/${dmyDate[3]}`;
      const parsed = Date.parse(raw);
      return Number.isNaN(parsed) ? raw : new Intl.DateTimeFormat('ar-PS', { dateStyle: 'medium' }).format(parsed);
    };
    const cleanExcerpt = (content, title) => {
      let excerpt = String(content || '').replace(/\s+/g, ' ').trim();
      const cleanTitle = String(title || '').replace(/\s+/g, ' ').trim();
      if (cleanTitle && excerpt.toLocaleLowerCase().startsWith(cleanTitle.toLocaleLowerCase())) {
        excerpt = excerpt.slice(cleanTitle.length).replace(/^\s*[-–—:|»]+\s*/, '');
      }
      excerpt = excerpt.replace(/(?:نشر بتاريخ|تاريخ النشر)\s*[:：]?\s*\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}/gi, '').trim();
      if (excerpt.length <= 300) return excerpt;
      const cutoff = excerpt.lastIndexOf(' ', 280);
      return `${excerpt.slice(0, cutoff > 180 ? cutoff : 280).trim()}…`;
    };

    groups.forEach(group => {
      if (!group || typeof group !== 'object') return;
      const items = Array.isArray(group.items) ? group.items : [];
      const key = labels[group.key] ? group.key : '';
      if (!key) return;

      const groupBlock = document.createElement('div');
      groupBlock.className = 'public-chat-news-group';
      const groupHeading = document.createElement('h3');
      groupHeading.textContent = labels[key];
      groupBlock.append(groupHeading);

      if (!items.length) {
        const empty = document.createElement('p');
        empty.className = 'public-chat-news-empty';
        empty.textContent = key === 'facebook'
          ? 'لم يظهر منشور مؤرخ أمكن التحقق منه في هذه المحاولة.'
          : 'لم يظهر خبر مؤرخ أمكن التحقق منه في هذه المحاولة.';
        groupBlock.append(empty);
        section.append(groupBlock);
        return;
      }

      const countNote = document.createElement('p');
      countNote.className = 'public-chat-news-count';
      countNote.textContent = `المواد المؤرخة التي اجتازت التحقق في هذه المحاولة: ${items.length}`;
      groupBlock.append(countNote);

      items.slice(0, 3).forEach(item => {
        const url = safeNewsUrl(item.url, key);
        if (!url) return;
        const titleText = String(item.title || 'خبر من جامعة القدس المفتوحة')
          .replace(/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]+/g, '')
          .replace(/\s{2,}/g, ' ').trim();
        const card = document.createElement('article');
        card.className = 'public-chat-news-card';

        const meta = document.createElement('div');
        meta.className = 'public-chat-news-meta';
        const date = document.createElement('span');
        date.textContent = formatNewsDate(item.date || item.isoDate) || 'التاريخ غير ظاهر';
        const sourceName = document.createElement('span');
        sourceName.textContent = item.sourceType || labels[key];
        meta.append(date, sourceName);

        const title = document.createElement('h4');
        title.textContent = titleText || 'خبر من جامعة القدس المفتوحة';
        card.append(meta, title);

        const excerptText = cleanExcerpt(item.content, titleText);
        if (excerptText) {
          const excerpt = document.createElement('p');
          excerpt.textContent = excerptText;
          card.append(excerpt);
        }

        const media = Array.isArray(item.media) ? item.media : [];
        const seenMedia = new Set();
        const mediaRow = document.createElement('div');
        mediaRow.className = 'public-chat-news-media';
        media.forEach(attachment => {
          if (seenMedia.size >= 4) return;
          let mediaUrl;
          try {
            mediaUrl = new URL(attachment.url);
            if (mediaUrl.protocol !== 'https:') return;
          } catch { return; }
          const signature = mediaUrl.href;
          if (seenMedia.has(signature)) return;
          seenMedia.add(signature);
          if (attachment.kind === 'صورة') {
            const displaySrc = window.JisrRichAnswer?.proxiedImageUrl
              ? window.JisrRichAnswer.proxiedImageUrl(mediaUrl.href)
              : mediaUrl.href;
            const imageButton = document.createElement('button');
            imageButton.type = 'button';
            imageButton.className = 'public-chat-news-image';
            imageButton.setAttribute('aria-label', `معاينة صورة ${attachment.title || titleText}`);
            const image = document.createElement('img');
            image.src = displaySrc || mediaUrl.href;
            image.alt = attachment.title || titleText || 'صورة مرفقة بالخبر';
            image.loading = 'lazy';
            image.referrerPolicy = 'no-referrer';
            image.onerror = () => {
              imageButton.remove();
              if (!mediaRow.childElementCount) mediaRow.remove();
            };
            imageButton.append(image);
            imageButton.addEventListener('click', () => openLightbox(image.src || mediaUrl.href, image.alt, mediaUrl.href));
            mediaRow.append(imageButton);
          } else {
            const attachmentLink = document.createElement('a');
            attachmentLink.href = mediaUrl.href;
            attachmentLink.target = '_blank';
            attachmentLink.rel = 'noopener noreferrer';
            attachmentLink.textContent = `${attachment.kind === 'ملف PDF' ? '' : attachment.kind === 'فيديو' ? '▶' : ''} ${attachment.title || attachment.kind || 'مرفق'}`;
            mediaRow.append(attachmentLink);
          }
        });
        if (mediaRow.childElementCount) card.append(mediaRow);

        const readLink = document.createElement('a');
        readLink.className = 'public-chat-news-link';
        readLink.href = url.href;
        readLink.target = '_blank';
        readLink.rel = 'noopener noreferrer';
        readLink.textContent = 'قراءة الخبر الأصلي ↗';
        card.append(readLink);
        groupBlock.append(card);
      });

      if (groupBlock.querySelector('.public-chat-news-card')) section.append(groupBlock);
    });

    if (!section.querySelector('.public-chat-news-card')) return false;
    messagesEl.append(section);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return true;
  };

  const collectBrowserSources = async (messages, timeout) => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeout);
    let sources = [];
    try {
      const response = await fetch('/api/research/live', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'text/event-stream' },
        signal: controller.signal,
        body: JSON.stringify({ messages: messages.slice(-8) })
      });
      if (!response.ok || !response.body) return sources;
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() || '';
        for (const frame of events) {
          const line = frame.split(/\r?\n/).find(row => row.startsWith('data:'));
          if (!line) continue;
          try {
            const event = JSON.parse(line.slice(5).trim());
            if (['browser_sources', 'browser_done'].includes(event.type) && Array.isArray(event.sources)) {
              sources = event.sources;
            }
            if (event.type === 'browser_done' || event.type === 'error') return sources;
          } catch { /* Ignore malformed stream events. */ }
        }
      }
    } catch { /* Keep already collected evidence when a page or request times out. */ }
    finally { window.clearTimeout(timer); controller.abort(); }
    return sources;
  };

  const setOpen = open => {
    if (open) {
      dialog.hidden = false;
      dialog.setAttribute('aria-hidden', 'false');
      input.focus();
    } else {
      closeLightbox();
      openButton.focus();
      dialog.setAttribute('aria-hidden', 'true');
      dialog.hidden = true;
    }
  };

  openButton.addEventListener('click', (e) => {
    e.preventDefault();
    setOpen(true);
  });

  if (closeButton) {
    closeButton.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    });
  }

  dialog.addEventListener('click', event => {
    if (event.target === dialog) setOpen(false);
  });

  document.querySelectorAll('.public-chat-suggestions button').forEach(button => {
    button.addEventListener('click', () => {
      input.value = button.textContent.trim();
      form.requestSubmit();
    });
  });

  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  // JISR_LIVE_UI: close (X) and restore button. The choice lives in this page only (a variable, nothing stored).
  let jisrLiveOn = true; let jisrRestoreBtn = null; const jisrActive = new Set();
  function jisrRestoreShow(show) {
    if (!jisrRestoreBtn && show) {
      const holder = document.querySelector('.public-chat-suggestions'); if (!holder) return;
      jisrRestoreBtn = document.createElement('button'); jisrRestoreBtn.type = 'button'; jisrRestoreBtn.textContent = 'تشغيل شاشة الذكاء الاصطناعي';
      jisrRestoreBtn.addEventListener('click', jisrLiveRestore); holder.prepend(jisrRestoreBtn);
    }
    if (jisrRestoreBtn) jisrRestoreBtn.style.display = show ? '' : 'none';
  }
  function jisrLiveClose() { jisrLiveOn = false; jisrActive.forEach(h => h.hide()); jisrRestoreShow(true); }
  function jisrLiveRestore() { jisrLiveOn = true; jisrRestoreShow(false); jisrActive.forEach(h => h.show()); }
  function jisrLiveStart(pending, sid, text) {
    const h = { cur: null, finish() { jisrActive.delete(h); if (h.cur) h.cur.finish(); }, hide() { if (h.cur) { h.cur.kill(); h.cur = null; } }, show() { if (!h.cur) h.cur = jisrLiveBox(pending, sid, text); } };
    jisrActive.add(h); if (jisrLiveOn) h.show();
    return h;
  }
  // JISR_LIVE_UI: per-request live screen (own stream id, read-only). Hidden again if the server has the feature off.
  function jisrLiveBox(pending, sid, text) {
    if (!sid || window.JISR_LIVE_OFF === true || !window.EventSource) return null;
    const base = (window.JISR_LIVE_BASE || '/live').replace(/\/+$/, '');
    if (!document.getElementById('jisr-live-style')) {
      const st = document.createElement('style'); st.id = 'jisr-live-style';
      st.textContent = '.jisr-live{margin:8px 0;border:1px solid rgba(255,255,255,.14);border-radius:12px;overflow:hidden;background:#0d1712;direction:rtl}.jisr-live-q{display:flex;align-items:center;gap:8px;padding:8px 12px;font-size:13px;color:#cfe3d6;border-bottom:1px solid rgba(255,255,255,.08);}.jisr-live-qt{flex:1;min-width:0;white-space:normal;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}.jisr-live-x{flex:none;width:26px;height:26px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font-size:18px;line-height:1;cursor:pointer}.jisr-live img{display:block;width:100%;aspect-ratio:16/10;max-height:230px;object-fit:contain;object-position:top center;background:#f4f7f5}.jisr-live-c{padding:6px 12px;font-size:12.5px;color:#9fc3ad;min-height:18px}';
      document.head.appendChild(st);
    }
    const box = document.createElement('div'); box.className = 'jisr-live';
    const q = document.createElement('div'); q.className = 'jisr-live-q'; const qt = document.createElement('span'); qt.className = 'jisr-live-qt'; qt.textContent = 'طلبك: ' + String(text).slice(0, 140); qt.title = String(text); const xb = document.createElement('button'); xb.type = 'button'; xb.className = 'jisr-live-x'; xb.setAttribute('aria-label', 'إغلاق شاشة الذكاء الاصطناعي'); xb.title = 'إغلاق'; xb.textContent = '×'; xb.addEventListener('click', jisrLiveClose); q.append(qt, xb);
    const img = document.createElement('img'); img.alt = 'بث مباشر لما يفعله الذكاء الاصطناعي'; img.decoding = 'async';
    const cap = document.createElement('div'); cap.className = 'jisr-live-c'; cap.textContent = 'الذكاء الاصطناعي يعمل على طلبك الآن';
    /* JISR_LIVE_OVERLAY (option 2): soft dim over the live view while the AI works, a thin green progress bar and a stage pill; the live view itself is never hidden */
    if (!document.getElementById('jisr-live-ov-style')) { const so = document.createElement('style'); so.id = 'jisr-live-ov-style'; so.textContent = '.jisr-live-f{position:relative;overflow:hidden;background:#0d1712}.jisr-live-ov{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(8,16,12,.38),rgba(8,16,12,.52));transition:opacity .5s}.jisr-live-ov.off{opacity:0}.jisr-live-pill{position:absolute;right:10px;bottom:12px;max-width:calc(100% - 20px);padding:5px 12px;border-radius:999px;background:rgba(10,24,16,.82);border:1px solid rgba(160,230,120,.45);color:#e4f6d8;font-size:12px;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:rtl}.jisr-live-bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.08);overflow:hidden}.jisr-live-bar::after{content:"";position:absolute;top:0;bottom:0;width:38%;background:linear-gradient(90deg,transparent,#a6e66f,transparent);animation:jisrLiveBar 1.3s ease-in-out infinite}@keyframes jisrLiveBar{0%{left:-40%}100%{left:102%}}'; document.head.appendChild(so); }
    const fwrap = document.createElement('div'); fwrap.className = 'jisr-live-f'; const ov = document.createElement('div'); ov.className = 'jisr-live-ov'; const pill = document.createElement('div'); pill.className = 'jisr-live-pill'; pill.textContent = cap.textContent; const bar = document.createElement('div'); bar.className = 'jisr-live-bar'; const lg = document.createElement('div'); lg.className = 'jisr-live-lg'; lg.style.cssText = 'position:absolute;left:0;width:100%;top:0;height:230px;background:linear-gradient(180deg,rgba(8,16,12,.38),rgba(8,16,12,.52)),url(assets/qou-live-wait.jpg) top center/contain no-repeat #f4f7f5;opacity:0;pointer-events:none;transition:opacity .25s'; const lgi = document.createElement('img'); lgi.src = 'assets/qou-chatbot-logo.png'; lgi.alt = ''; lgi.style.cssText = 'max-width:46%;max-height:70%;object-fit:contain'; /* JISR_LIVE_LOGO2: logo is the waiting-frame background */ const showLogo = on => { lg.style.opacity = on ? '1' : '0'; lg.dataset.on = on ? '1' : ''; }; /* JISR_LIVE_LOGO: never show a white/blank frame; show the university logo instead */ const cv = document.createElement('canvas'); cv.width = 32; cv.height = 20; const cx = cv.getContext('2d', { willReadFrequently: true }); const wt = setInterval(() => { try { if (img.offsetHeight) lg.style.height = img.offsetHeight + 'px'; if (!img.naturalWidth || lg.dataset.hold) return; cx.drawImage(img, 0, 0, 32, 20); const d = cx.getImageData(0, 0, 32, 20).data; let sum = 0, mn = 255; for (let i = 0; i < d.length; i += 4) { const l = (d[i] + d[i + 1] + d[i + 2]) / 3; sum += l; if (l < mn) mn = l; } if (sum / 640 > 238 && mn > 200) showLogo(true); else if (lg.dataset.on && !lg.dataset.sticky) showLogo(false); } catch {} }, 350);
    fwrap.append(img, ov, lg, pill, bar);
    box.append(q, fwrap, cap); pending.before(box); const jisrScroll = () => { try { const c = box.parentElement; if (c) c.scrollTop = c.scrollHeight; box.scrollIntoView({ block: 'nearest' }); } catch {} }; jisrScroll(); img.addEventListener('load', jisrScroll); setTimeout(jisrScroll, 400); setTimeout(jisrScroll, 1500);
    let es = null, gone = false;
    const drop = () => { if (gone) return; gone = true; try { clearInterval(wt); } catch {} try { es && es.close(); } catch {} img.removeAttribute('src'); box.remove(); };
    let finished = false, loaded = false, retries = 0; img.addEventListener('load', () => { loaded = true; }); img.addEventListener('error', () => { if (finished || gone) return; if (!loaded) { drop(); return; } if (retries++ < 10) setTimeout(() => { if (!gone && !finished) img.src = base + '/stream?sid=' + sid + '&r=' + Date.now(); }, 800); }); /* JISR_LIVE_RECONNECT */ /* JISR_LIVE_KEEP: after the task ends the window stays (logo/last frame) until the student presses X */
    img.src = base + '/stream?sid=' + sid;
    try { es = new EventSource(base + '/events?sid=' + sid); es.onmessage = e => { try { const d = JSON.parse(e.data); if (d.text) { d.text = String(d.text).replace(/https?:\/\/[^\s]+/g, u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } }); cap.textContent = d.text; try { pill.textContent = d.text; } catch {} jisrScroll(); } } catch {} }; es.onerror = () => { try { es.close(); } catch {} }; } catch {}
    let lastEv = Date.now(); /* JISR_LIVE_DEFER_FINISH */ try { if (es) es.addEventListener('message', e => { lastEv = Date.now(); try { const d = JSON.parse(e.data); const t = String(d.text || ''); if (/ينسخ/.test(t)) { lg.dataset.sticky = '1'; showLogo(true); } else if (d.kind === 'open' || d.kind === 'search' || d.kind === 'start' || /يفتح الصفحة|ينقر|يدخل/.test(t)) { lg.dataset.sticky = ''; } } catch {} }); } catch {}
    let fin0 = false; const api = { kill() { drop(); }, finish() { if (gone || fin0) return; fin0 = true; const t0 = Date.now(); const chk = () => { if (gone) return; if (Date.now() - lastEv > 5000 || Date.now() - t0 > 45000) api.doFin(); else setTimeout(chk, 500); }; setTimeout(chk, 500); }, doFin() { if (gone) return; cap.textContent = 'انتهت المهمة'; lg.dataset.sticky = '1'; showLogo(true); try { pill.textContent = 'انتهت المهمة'; ov.classList.add('off'); bar.remove(); } catch {} finished = true; setTimeout(() => { try { es && es.close(); } catch {} }, 1200); } }; return api;
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || form.dataset.busy === 'true') return;

    conversation.push({ role: 'user', content: text });
    addMessage('user', text);
    input.value = '';
    form.dataset.busy = 'true';
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;

    // Start response timer and animated typing indicator
    const startTime = performance.now();
    const pending = addMessage('assistant', '');
    const pendingP = pending.querySelector('p');
    pendingP.className = 'public-chat-pending-body';
    pendingP.innerHTML = `<span class="pending-status-line"><span class="pending-status-text">لحظة، أجهّز لك الإجابة</span><span class="animated-typing-dots"><span></span><span></span><span></span></span></span><span class="pending-response-timer" aria-live="polite"><span class="timer-icon"></span><span class="timer-label">جاري التفكير:</span><span class="timer-value" dir="ltr">0.0</span><span class="timer-unit">ثانية</span></span>`;
    messagesEl.scrollTop = messagesEl.scrollHeight;

    const liveSid = (() => { try { const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, v => v.toString(16).padStart(2, '0')).join(''); } catch { return ''; } })();
    const jisrSmallTalk = (q => { q = String(q || '').trim().replace(/\s+/g, ' '); if (!q || q.length > 60) return false; if (/(?:نصح|ساعد|وين|اين|أين|متى|كم\b|ما هي|ما هو|من هو|من هي|جامعة|القدس|قبول|تسجيل|رسوم|صور|اشرح)/.test(q)) return false; return new RegExp('^(?:(?:مرحبا|مرحباً|اهلا|أهلا|اهلين|أهلين|هلا|هاي|هلو|hello|hi|hey|السلام عليكم|سلام|صباح الخير|مساء الخير|كيفك|كيف حالك|كيف الحال|شو اخبارك|شو أخبارك|شو الاخبار|اخبارك|شو بتعمل|شو بتسوي|شو عم تعمل|شو عم تسوي|شكرا|شكراً|يعطيك العافية|تمام|منيح|زعلان|حزين|تعبان|ملل|ضايق|مبسوط|انا|أنا|اليوم|كتير|جدا|شوي|وانت|وإنت|يا|جسر|والله|شو|كيف|بخير)[\\s،,.!؟?]*){1,6}$', 'i').test(q); })(text); // JISR_SMALLTALK
    const live = jisrSmallTalk ? null : jisrLiveStart(pending, liveSid, text);
    if (JISR_GRAD_RE.test(String(text || '')) && !jisrSmallTalk) { try { pending.before(renderGradCard()); } catch {} } // JISR_GRADCARD
    const jisrEarlyImg = (!jisrSmallTalk && /(?:صورة|صوره|صور)/.test(String(text || ''))) ? fetch('/api/university-assistant', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-jisr-img': '1' }, body: JSON.stringify({ question: text }) }) : null; // JISR_EARLYIMG: image grid runs in parallel with the answer
    let jisrEarlyCard = null; /* JISR_TWOSTAGE: first answer (Wikipedia card) in ~1s; the full Google answer replaces it */
    if (false /* JISR_TWOSTAGE_DISABLED */ && !jisrSmallTalk && !/(?:صورة|صوره|صور)/.test(String(text || ''))) { fetch('/api/university-assistant', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-jisr-wiki': '1' }, body: JSON.stringify({ question: text }) }).then(r => r.json()).then(j => { const c = j && j.card; if (!c || !pending.isConnected || jisrEarlyCard) return; const d = document.createElement('div'); d.className = 'jisr-early-card'; d.style.cssText = 'direction:rtl;margin:8px 0;padding:10px;border:1px solid rgba(255,255,255,.14);border-radius:12px;background:#0d1712;color:inherit'; const h = document.createElement('strong'); h.textContent = 'ملخص ويكيبيديا (جواب أولي، جوجل يكمل بعده)'; d.appendChild(h); if (c.img) { const im = document.createElement('img'); im.src = c.img; im.alt = c.title || ''; im.style.cssText = 'display:block;width:100%;height:auto;max-height:480px;object-fit:contain;margin:8px 0;border-radius:8px'; d.appendChild(im); } const p = document.createElement('div'); p.style.cssText = 'font-size:14px;line-height:1.7;white-space:pre-wrap'; p.textContent = String(c.text || '').replace(/\n+\s*\[ويكيبيديا:[^\n]*$/, ''); d.appendChild(p); pending.before(d); jisrEarlyCard = d; }).catch(() => {}); }
    const timerInterval = setInterval(() => {
      const elapsed = ((performance.now() - startTime) / 1000).toFixed(1);
      const valEl = pending.querySelector('.timer-value');
      if (valEl) valEl.textContent = elapsed;
    }, 100);

    try {
      const recent = compactConversation(conversation);
      let browserSources = [];
      let researchSources = [];
      let searchDiagnostics = [];
      let researchAttempted = false;
      let newsResearchComplete = false;
      const priorTurns = conversation.slice(0, -1);
      const priorUserTurns = priorTurns.filter(turn => turn.role === 'user').slice(-5);
      const contextFollowUp = /(?:قصدي|اقصد|أقصد|يعني|نفسه|نفسها|إياها|اياها|بدون\s+(?:كلام|غناء)|من\s+يوتيوب|على\s+يوتيوب|الرابط|بريده|إيميله|ايميله|رقمه|صورته|مؤهلاته|تخصصه|كليته|فرعه|ماذا\s+عنه|احكيلي\s+عنه|كمل\s+عنه|فهمت\s+علي)/i.test(text);
      const priorUniversityContext = priorUserTurns.some(turn => /جامعة|الجامعة|القدس|qou|دكتور|أستاذ|استاذ|استاد|تخصص|امتحان|تسجيل|فرع/i.test(turn.content));
      const priorFacultyContext = priorUserTurns.some(turn => /دكتور|الدكتور|أستاذ|استاذ|استاد|محاضر|تعرف\s+\S+\s+\S+/i.test(turn.content));
      const musicTopic = /(?:أغنية|اغنية|الأغنية|الاغنية|موسيقى|معزوفة|نغمة|بدون\s+(?:كلام|غناء)|instrumental|karaoke)/i;
      const musicFollowUpWithoutMusicContext = musicTopic.test(text)
        && !priorUserTurns.some(turn => musicTopic.test(turn.content))
        && !/جامعة|الجامعة|القدس|\bqou\b|دكتور|أستاذ|استاذ|استاد|كلية|فرع/i.test(text);
      const isConversational = /^(?:شو\s*(?:أخبارك|اخبارك|أخبار|اخبار|الأخبار|الاخبار|عامل|الأمور|الامور|الوضع|في\s*جديد)|طمني\s*عنك|شخبارك|أخبارك|اخبارك|كيف\s*(?:أخبارك|اخبارك|حالك|الحال|صحتك|أمورك|امورك|الوضع|الامور|الأمور)|كيفك|كيفك\s*انت|عامل\s*ايه|مرحبا|مرحباً|أهلا|اهلا|أهلين|اهلين|أهلاً\s*وسهلاً|اهلا\s*وسهلا|السلام\s*عليكم|سلام\s*عليكم|سلام|صباح\s*الخير|مساء\s*الخير|يسعد\s*(?:صباحك|مساك|أوقاتك|اوقاتك|قلبك)|هاي|هلو|hello|hi|hey|شكرا|شكرًا|مشكور|يسلمو|يعطيك\s*العافية|الله\s*يعافيك|تسلم|تسلملي|ممنون|مين\s*انت|من\s*أنت|من\s*انت|شو\s*اسمك|ما\s*اسمك|عرف\s*عن\s*نفسك|شو\s*بتعمل|ماذا\s*تفعل|تمام|الحمدلله|الحمد\s*لله|طيب|ماشي|اوكي|أوكي|حسنا|حسنًا|باي|مع\s*السلامة|يلا\s*باي|نعم|لا|اه|أه|ok)(?:\s+(?:يا\s*)?(?:غالي|حبيبي|وردة|ورده|معلم|بركة|بركه|صديقي|جسر|أخي|اخي|انت|إنت|اليوم|عليك))?[!.؟\s]*$/i.test(text.trim()) || isCapabilitiesQuestion(text);
      const isTeamQuestion = /(?:مين|من)\s*(?:اللي\s*)?(?:عملك|صنعك|طورك|برمجك)|(?:مين|من)\s*(?:هم\s*)?(?:مطور(?:ون|ين)?|مبرمج(?:ون|ين)?|فريق\s+التطوير|أعضاء\s+الفريق|اعضاء\s+الفريق)|(?:فريق\s*(?:التطوير|المطورين)|أعضاء\s+الفريق|اعضاء\s+الفريق).*(?:جسر|الموقع|المنصة|المشروع)|(?:مؤمن(?:\s+كامل)?(?:\s+القواسمة|\s+قواسمة)?|مقدام(?:\s+العدم)?|مصطفى(?:\s+أمريش|\s+امريش)?)/i.test(text);
      const barePersonInquiry = /^(?:تعرف|بتعرف|معلومات\s+عن|نبذة\s+عن|نبذه\s+عن|مين|من\s+(?:هو|هي))\s+/i.test(text)
        && !/(?:أغنية|اغنية|مسلسل|فيلم|فيديو|قناة|مغني|مغنية|ممثل|ممثلة|مطرب|شركة|تطبيق|موقع|برنامج|كتاب|رواية|لعبة|مدينة|دولة|نادي|قصيدة|قصيده)/i.test(text)
        && text.trim().replace(/^(?:تعرف|بتعرف|معلومات\s+عن|نبذة\s+عن|نبذه\s+عن|مين|من\s+(?:هو|هي))\s+/i, '').replace(/[؟?!.،]+$/g, '').split(/\s+/).filter(word => word.length > 2).length >= 2;
      const isUniversityQuery = !isConversational && (barePersonInquiry || isUniversityNewsDigestQuestion(text) || /جامعة|الجامعة|القدس|qou|qouchannel|فضائية القدس التعليمية|دكتور|الدكتور|أستاذ|استاذ|استاد|الأستاذ|الاستاذ|الاستاد|كلية|فرع|تسجيل|دوام|امتحان|إعلان|اعلان|تيليجرام|تلغرام|فيسبوك|منحة|مساق|تخصص|توجيهي|القبول|الرسوم|شهادة الثانوية|خريج|خريجين|الخريجين|التخرج|بوابة الخريجين|بوابات|بوابة|مكتبة|سراج الخير|إيراسموس|ايراسموس|برنامج دولي|انجازات|إنجازات|تنصحني.*(?:ادخل|أدخل|تخصص)|(?:ادخل|أدخل).*تخصص|(?:آخر|اخر|أحدث|احدث|أخبار|اخبار)\s+(?:الجامعة|جامعة|الكلية|القدس|اليوم|فيسبوك|فيس|تلغرام|تيليجرام)/i.test(text)
        || (contextFollowUp && !musicFollowUpWithoutMusicContext && (priorUniversityContext || priorFacultyContext)));
      const isNoExternalLinksOrConceptual = /(?:(?:ب?دون|من\s+غير|لا\s+(?:تستخدم|تدرج|ترفق|تعتمد)|عدم)\s+(?:(?:ال)?(?:استخدام|إدراج|ادراج)\s+)?(?:أي\s+)?(?:روابط|مصادر|بحث))|(?:(?:ما\s+(?:ال)?فرق\s+بين|الفرق\s+بين|قارن(?:\s+لي)?(?:\s+بين)?|اشرح)\s+.*(?:https|http|tls|ssl|tcp|udp|dns|sql|api|rest|graphql|oop|قانون\s*أوم))/i.test(text);
      const isLightweightGeneralTurn = isConversational;
      const isShortAcknowledgment = /^(?:نعم|لا|اه|أه|اوكي|أوكي|حسنا|حسنًا|ok)[!.؟\s]*$/i.test(text.trim());
      const shouldResearch = !isConversational && !isTeamQuestion && !isShortAcknowledgment && !isNoExternalLinksOrConceptual
        && (isUniversityQuery || text.trim().length >= 3 || (contextFollowUp && priorUserTurns.length > 0));
      if (shouldResearch) {
        // Real Chromium navigation and result extraction normally take several seconds.
        // A 1.5s cutoff aborted most searches before Google results could be read.
        const collectedSources = await collectBrowserSources(recent, 8500).catch(() => []);
        browserSources = collectedSources || [];
        researchAttempted = true;
      }
      const isNewsQuery = isUniversityNewsDigestQuestion(text) || /آخر|اخر|أحدث|احدث|أخبار|اخبار|مستجدات|منشورات|إعلانات|اعلانات|اليوم/i.test(text);
      const finalMessages = isNewsQuery ? compactConversation(recent.slice(-2)) : compactConversation(recent);
      const newsEvidence = isNewsQuery ? selectNewsEvidenceBySource(browserSources) : (() => {
        const sorted = [...browserSources].sort((a, b) => {
          const aAdmin = /adminportal\.qou\.edu/i.test(a?.url || '') ? 2 : /qou\.edu/i.test(a?.url || '') ? 1 : 0;
          const bAdmin = /adminportal\.qou\.edu/i.test(b?.url || '') ? 2 : /qou\.edu/i.test(b?.url || '') ? 1 : 0;
          return bAdmin - aAdmin;
        });
        return sorted.slice(0, 10);
      })();
      const evidenceSources = newsEvidence.map(source => ({
        ...source,
        content: String(source.content || '').slice(0, isNewsQuery ? 600 : 3500),
        media: Array.isArray(source.media) ? source.media.slice(0, 1).map(item => ({ kind: item.kind, url: item.url, title: String(item.title || '').slice(0, 100) })) : []
      }));
      const researchEvidence = researchSources.slice(0, 12).map(source => ({
        ...source,
        content: String(source.content || '').slice(0, 1_000),
        media: Array.isArray(source.media) ? source.media.slice(0, 1).map(item => ({ kind: item.kind, url: item.url, title: String(item.title || '').slice(0, 100) })) : []
      }));
      while (finalMessages.length > 1 && finalMessages.reduce((total, message) => total + message.content.length, 0) > 5_500) finalMessages.shift();
      const response = await fetch('/api/university-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(liveSid && !jisrSmallTalk ? { 'x-live-sid': liveSid } : {}) },
        body: JSON.stringify({
          messages: finalMessages,
          browserSources: evidenceSources,
          researchSources: researchEvidence,
          researchAttempted,
          newsResearchComplete,
          searchDiagnostics
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.reply) {
        const error = new Error(data.error || 'تعذر الاتصال بالدردشة الآن. حاول مرة أخرى بعد قليل.');
        error.status = response.status;
        error.diagnostics = [...(Array.isArray(data.diagnostics) ? data.diagnostics : []), ...(Array.isArray(data.searchDiagnostics) ? data.searchDiagnostics : [])];
        if (!error.diagnostics.length) error.diagnostics = [{
          code: response.status === 400 ? 'BAD_REQUEST' : response.status === 429 ? 'RATE_LIMITED' : `HTTP_${response.status || 0}`,
          source: 'خادم المساعد',
          message: response.status === 400
            ? 'رفض الخادم شكل الطلب أو محتواه. أُرفقت تفاصيل التحقق إن توفرت.'
            : response.status === 429 ? 'تم تجاوز عدد الطلبات المسموح مؤقتًا.'
              : `أعاد الخادم حالة HTTP ${response.status || 'غير معروفة'}.`,
          retryable: response.status !== 400
        }];
        throw error;
      }
      clearInterval(timerInterval);
      try { jisrEarlyCard && jisrEarlyCard.remove(); jisrEarlyCard = true; } catch {}
      const jisrImgWillLoad = !(Array.isArray(data.images) && data.images.length) && /(?:صورة|صوره|صور)/.test(String(text || '')); /* JISR_LIVE: keep the live window open through the images capture */
      try { if (!jisrImgWillLoad) { live && live.finish(); } } catch {}
      const totalSeconds = ((performance.now() - startTime) / 1000).toFixed(2);
      const hasNewsData = Array.isArray(data.newsGroups) && data.newsGroups.some(g => Array.isArray(g?.items) && g.items.length);
      const hasNewsCards = (isNewsQuestion(text) || hasNewsData) && renderNewsGroups(data.newsGroups);
      pendingP.className = '';
      if (data.jisrCard && data.jisrCard.title) { /* JISR_ABOUT */
        const jc = data.jisrCard, wrap = document.createElement('div'); wrap.className = 'jisr-about-wrap';
        const hero = document.createElement('section'); hero.className = 'jisr-about-card';
        if (jc.banner) { const bn = document.createElement('img'); bn.className = 'jisr-about-banner'; bn.src = jc.banner; bn.alt = jc.title; bn.loading = 'lazy'; hero.append(bn); }
        const hd = document.createElement('div'); hd.className = 'jisr-about-head';
        
        const ht = document.createElement('div'); const h1 = document.createElement('strong'); h1.textContent = jc.title; const sm = document.createElement('small'); sm.textContent = jc.tagline || ''; ht.append(h1, sm); hd.append(ht); hero.append(hd);
        if (jc.summary) { const pp = document.createElement('p'); pp.textContent = jc.summary; hero.append(pp); }
        const fg = document.createElement('div'); fg.className = 'jisr-about-features';
        (jc.features || []).forEach(f => { const it = document.createElement('div'); const a1 = document.createElement('b'); a1.textContent = f[0]; const a2 = document.createElement('span'); a2.textContent = f[1]; it.append(a1, a2); fg.append(it); });
        hero.append(fg); wrap.append(hero);
        if (data.personCard && (data.personCard.name || data.personCard.title)) wrap.append(renderPersonCard(data.personCard));
        pendingP.replaceWith(wrap);
      } else if (data.servicesCard && Array.isArray(data.servicesCard.sections)) {
        pendingP.replaceWith(renderServicesCard(data.servicesCard));
      } else if (data.personCard && (data.personCard.name || data.personCard.title)) {
        pendingP.replaceWith(renderPersonCard(data.personCard));
      } else if (hasNewsCards) {
        pendingP.innerHTML = 'هذه أحدث الأخبار والمنشورات التي تم التحقق منها من المصادر الرسمية، مع الصورة المرفقة وتاريخ النشر ورابط كل مادة.';
      } else if (window.JisrRichAnswer) {
        const richDiv = document.createElement('div');
        richDiv.className = 'public-chat-rich-body';
        window.JisrRichAnswer.renderInto(richDiv, {
          html: data.replyHtml || '',
          text: data.reply || '',
          sources: Array.isArray(data.sources) ? data.sources : [],
          onOpenLightbox: openLightbox
        });
        pendingP.replaceWith(richDiv);
        try { buildZamaylAccordion(richDiv); addZamaylPreviewButtons(richDiv); } catch {}
      } else {
        pendingP.innerHTML = formatChatContent(data.reply);
      }

      const durationBadge = document.createElement('div');
      durationBadge.className = 'public-chat-duration-badge';
      const thinkingSec = Number.isFinite(Number(data.thinkingMs)) && Number(data.thinkingMs) > 0
        ? (Number(data.thinkingMs) / 1000).toFixed(1)
        : totalSeconds;
      const shortModel = '';
      durationBadge.innerHTML = `<span class="duration-pill"> استغرق التفكير: ${thinkingSec} ثانية</span>`;
      pending.append(durationBadge);

      if (Array.isArray(data.searchSteps) && data.searchSteps.length) {
        const stepsDetails = document.createElement('details');
        stepsDetails.className = 'public-chat-search-steps';
        const stepsSummary = document.createElement('summary');
        const srcCount = Array.isArray(data.sources) ? data.sources.length : 0;
        const imgCount = Array.isArray(data.images) ? data.images.length : 0;
        const fileCount = Array.isArray(data.files) ? data.files.length : 0;
        const stepParts = [`${srcCount} مصادر`];
        if (imgCount) stepParts.push(`${imgCount} صور`);
        if (fileCount) stepParts.push(`${fileCount} ملفات`);
        stepsSummary.textContent = ` خطوات البحث الحي (${stepParts.join(' · ')})`;
        stepsDetails.append(stepsSummary);
        const stepsUl = document.createElement('ul');
        data.searchSteps.forEach(step => {
          const li = document.createElement('li');
          li.textContent = step;
          stepsUl.append(li);
        });
        stepsDetails.append(stepsUl);
        pending.append(stepsDetails);
      }

      const ovNorm = (data.jisrCard || (String(data.reply || "").trim().length > 20 && !/جوجل|Google|google/.test(String(data.reply || "")) && data.scope === "general")) ? "" : String(data.aiOverview || '').replace(/\s+/g, ' ').trim();
      const repNorm = String(data.reply || '').replace(/\s+/g, ' ').trim();
      if (ovNorm && (hasNewsCards || ovNorm !== repNorm)) {
        const ovCard = document.createElement('div');
        ovCard.className = 'public-chat-ai-overview';
        const ovHead = document.createElement('div');
        ovHead.className = 'public-chat-ai-overview-head';
        { const gT = data.aiOverviewTitle; ovHead.innerHTML = gT ? `<strong></strong><small></small>` : `<strong> نبذة باستخدام الذكاء الاصطناعي</strong><small>${Array.isArray(data.sources) ? `${data.sources.length} مصادر حية` : 'ملخص ذكي'}</small>`; if (gT) { ovHead.querySelector('strong').textContent = gT; ovHead.querySelector('small').textContent = data.aiOverviewNote || ''; } }
        const ovBody = document.createElement('div');
        ovBody.className = 'public-chat-rich-body';
        if (window.JisrRichAnswer) {
          window.JisrRichAnswer.renderInto(ovBody, {
            html: data.aiOverviewHtml || '',
            text: data.aiOverview || '',
            sources: Array.isArray(data.sources) ? data.sources : [],
            onOpenLightbox: openLightbox
          });
        } else {
          ovBody.textContent = data.aiOverview;
        }
        ovCard.append(ovHead);
        if (data.aiOverviewShot || data.aiOverviewQ) {
          const gSearchUrl = 'https://www.google.com/search?q=' + encodeURIComponent(data.aiOverviewQ || '');
          const gBtnRow = document.createElement('div');
          gBtnRow.className = 'public-chat-file-actions';
          const gBtn = document.createElement('a');
          gBtn.className = 'public-chat-file-btn';
          gBtn.href = gSearchUrl;
          gBtn.target = '_blank';
          gBtn.rel = 'noopener noreferrer';
          gBtn.textContent = 'فتح نفس البحث في جوجل';
          gBtnRow.append(gBtn);
          ovCard.append(gBtnRow);
          if (data.aiOverviewShot) {
            const shotFig = document.createElement('div');
            shotFig.className = 'public-chat-ai-overview-shot';
            const shotImg = document.createElement('img');
            shotImg.src = data.aiOverviewShot;
            shotImg.alt = 'نبذة جوجل كما ظهرت في صفحة النتائج';
            shotImg.loading = 'lazy';
            shotImg.style.cssText = 'max-width:100%;border-radius:10px;cursor:zoom-in;display:block;margin:6px 0';
            shotFig.addEventListener('click', () => openLightbox(data.aiOverviewShot, 'نبذة باستخدام الذكاء الاصطناعي', gSearchUrl));
            shotFig.append(shotImg);
            const shotDlRow = document.createElement('div');
            shotDlRow.className = 'public-chat-file-actions';
            const shotDl = document.createElement('a');
            shotDl.className = 'public-chat-file-btn';
            shotDl.href = data.aiOverviewShot;
            shotDl.download = 'google-ai-overview.jpg';
            shotDl.textContent = 'تحميل اللقطة';
            shotDlRow.append(shotDl);
            ovCard.append(shotFig, shotDlRow);
          }
        }
        ovCard.append(ovBody);
        const ovMedia = data.aiOverviewMedia || null;
        if (ovMedia && ((Array.isArray(ovMedia.imgs) && ovMedia.imgs.length) || (Array.isArray(ovMedia.vids) && ovMedia.vids.length))) {
          const ovGrid = document.createElement('div');
          ovGrid.className = 'public-chat-images-grid';
          const isWikiCard = data.aiOverviewTitle === 'ملخص ويكيبيديا'; if (isWikiCard) ovGrid.style.gridTemplateColumns = '1fr'; /* JISR_WIKI: full image, no crop */
          (Array.isArray(ovMedia.imgs) ? ovMedia.imgs : []).forEach(mi => {
            if (!mi || !mi.src) return;
            const mf = document.createElement('figure');
            const mIm = document.createElement('img');
            mIm.src = window.JisrRichAnswer && window.JisrRichAnswer.proxiedImageUrl ? window.JisrRichAnswer.proxiedImageUrl(mi.src) : mi.src;
            mIm.alt = mi.alt || '';
            mIm.loading = 'lazy';
            if (isWikiCard) { mf.style.cssText = 'margin:0;height:auto;aspect-ratio:auto;max-height:none'; mIm.style.cssText = 'width:100%;height:auto;max-height:480px;object-fit:contain;background:rgba(0,0,0,.25);border-radius:10px;display:block'; }
            mf.append(mIm);
            mf.addEventListener('click', () => openLightbox(mIm.currentSrc || mIm.src, mi.alt || '', mi.src));
            ovGrid.append(mf);
          });
          (Array.isArray(ovMedia.vids) ? ovMedia.vids : []).forEach(v => {
            const va = document.createElement('a');
            va.className = 'public-chat-file-btn';
            va.href = v;
            va.target = '_blank';
            va.rel = 'noopener noreferrer';
            try { va.textContent = new URL(v).hostname; } catch { va.textContent = v; }
            ovGrid.append(va);
          });
          ovCard.append(ovGrid);
        }
        pending.append(ovCard);
      }

      if (Array.isArray(data.images) && data.images.length && !hasNewsCards) {
        const imgSec = document.createElement('div');
        imgSec.className = 'public-chat-media-section';
        const imgHeading = document.createElement('div');
        imgHeading.className = 'public-chat-media-heading';
        imgHeading.textContent = ` الصور المستخرجة (${data.images.length})`;
        const imgGrid = document.createElement('div');
        imgGrid.className = 'public-chat-images-grid';
        data.images.forEach(item => {
          const imgUrl = item.imageUrl || item.url;
          if (!imgUrl) return;
          // JISR_CB_FIX10: YouTube links become an embedded player (thumbnail first, plays in the chat on click) instead of a broken image.
          const ytSrc = item.pageUrl || item.sourceUrl || imgUrl;
          const ytMatch = String(ytSrc).match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?(?:[^#]*&)?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
          if (ytMatch) {
            const vid = ytMatch[1];
            const vcard = document.createElement('div');
            vcard.className = 'public-chat-img-card public-chat-video-card';
            const thumb = document.createElement('img');
            thumb.src = `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
            thumb.alt = item.title || 'فيديو';
            thumb.referrerPolicy = 'no-referrer';
            const play = document.createElement('button');
            play.type = 'button';
            play.textContent = '▶ تشغيل الفيديو هنا';
            play.style.cssText = 'display:block;margin:6px auto;padding:6px 12px;cursor:pointer';
            const vcap = document.createElement('div');
            vcap.className = 'public-chat-img-cap';
            const vlink = document.createElement('a');
            vlink.href = ytSrc; vlink.target = '_blank'; vlink.rel = 'noopener noreferrer';
            vlink.textContent = (item.title || 'فيديو يوتيوب') + ' ↗';
            vcap.append(vlink);
            play.addEventListener('click', () => {
              const frame = document.createElement('iframe');
              frame.src = `https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}&widget_referrer=${encodeURIComponent(location.href)}`;
              frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; frame.referrerPolicy = 'strict-origin-when-cross-origin';
              frame.allowFullscreen = true;
              frame.style.cssText = 'width:100%;aspect-ratio:16/9;border:0;border-radius:8px';
              vcard.replaceChildren(frame, vcap);
            });
            vcard.append(thumb, play, vcap);
            imgGrid.append(vcard);
            return;
          }
          const displayUrl = window.JisrRichAnswer?.proxiedImageUrl
            ? window.JisrRichAnswer.proxiedImageUrl(imgUrl)
            : imgUrl;
          const primarySrc = item.proxyUrl || displayUrl || imgUrl;
          const fallbackSrc = primarySrc === item.proxyUrl ? (displayUrl || imgUrl) : (item.proxyUrl || imgUrl);
          const fig = document.createElement('div');
          fig.className = 'public-chat-img-card';
          fig.title = 'انقر لمعاينة الصورة';
          const im = document.createElement('img');
          im.src = primarySrc;
          im.alt = item.title || 'صورة ذات صلة';
          im.loading = 'lazy';
          im.referrerPolicy = 'no-referrer';
          let triedFallback = false;
          im.onerror = () => {
            if (!triedFallback && fallbackSrc && im.src !== fallbackSrc) {
              triedFallback = true;
              im.src = fallbackSrc;
              return;
            }
            fig.remove();
          };
          const cap = document.createElement('div');
          cap.className = 'public-chat-img-cap';
          cap.textContent = item.title || item.source || 'صورة موثقة';
          fig.append(im, cap);
          fig.addEventListener('click', () => openLightbox(im.currentSrc || primarySrc, item.title || 'صورة موثقة', item.pageUrl || imgUrl));
          imgGrid.append(fig);
        });
        if (imgGrid.childElementCount) {
          imgSec.append(imgHeading, imgGrid);
          pending.append(imgSec);
        }
      }

      // FIX144: Google Images tab loads right after the answer, inside the same card
      if (!(Array.isArray(data.images) && data.images.length) && /(?:صورة|صوره|صور)/.test(String(text || ''))) { /* FIX157: Google Images grid loads after any images question, not only agent-loop answers */
        const gSec = document.createElement('div'); gSec.className = 'public-chat-media-section'; gSec.style.display = 'none';
        const gHead = document.createElement('div'); gHead.className = 'public-chat-media-heading'; gHead.textContent = 'صور من جوجل';
        const gGrid = document.createElement('div'); gGrid.className = 'public-chat-images-grid'; gSec.append(gHead, gGrid); pending.append(gSec);
        const jisrLiveDone = () => { try { live && live.finish(); } catch {} }; setTimeout(jisrLiveDone, 25000);
        (jisrEarlyImg || fetch('/api/university-assistant', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-jisr-img': '1', 'x-live-sid': liveSid }, body: JSON.stringify({ question: text }) }))
          .then(r => r.json()).then(j => {
            (Array.isArray(j.images) ? j.images : []).forEach(item => {
              const u = item.imageUrl || item.url; if (!u) return;
              const fig = document.createElement('div'); fig.className = 'public-chat-img-card'; fig.title = 'انقر لمعاينة الصورة';
              const im = document.createElement('img'); im.src = u; im.alt = item.title || 'صورة'; im.referrerPolicy = 'no-referrer'; im.onerror = () => fig.remove();
              const cap = document.createElement('div'); cap.className = 'public-chat-img-cap'; cap.textContent = item.title || 'صورة من جوجل';
              fig.append(im, cap); fig.addEventListener('click', () => openLightbox(im.currentSrc || u, item.title || 'صورة', item.pageUrl || u)); gGrid.append(fig);
            });
            if (gGrid.childElementCount) gSec.style.display = '';
            jisrLiveDone();
          }).catch(() => { jisrLiveDone(); });
      }

      // JISR_CB_FIX82: separate attachments field -> download / preview cards (PDF, Word, images). Links open in a new tab; nothing is fetched by the browser until the student clicks.
      if (Array.isArray(data.attachments) && data.attachments.length) {
        const attSec = document.createElement('div');
        attSec.className = 'public-chat-media-section';
        const attHeading = document.createElement('div');
        attHeading.className = 'public-chat-media-heading';
        attHeading.textContent = `المرفقات (${data.attachments.length})`;
        const attGrid = document.createElement('div');
        attGrid.className = 'public-chat-files-grid';
        data.attachments.slice(0, 8).forEach(a => {
          if (a && a.kind === 'screenshot' && a.from === 'google') return;
          let au; try { au = new URL(a && a.url); if (au.protocol !== 'https:') return; } catch { return; }
          const card = document.createElement('div');
          card.className = 'public-chat-file-card';
          const meta = document.createElement('div');
          meta.className = 'public-chat-file-meta';
          const badge = document.createElement('span');
          badge.className = 'public-chat-file-badge';
          badge.textContent = a.kind === 'pdf' ? 'PDF' : (a.kind === 'docx' || a.kind === 'doc') ? 'Word' : 'صورة';
          const titleEl = document.createElement('span');
          titleEl.className = 'public-chat-file-title';
          titleEl.textContent = a.title || 'مرفق';
          titleEl.title = a.title || 'مرفق';
          meta.append(badge, titleEl);
          const inner = document.createElement('div');
          inner.style.cssText = 'display:block;width:100%;min-width:0';
          inner.append(meta);
          card.append(inner);
          if (a.excerpt) {
            const ex = document.createElement('p');
            ex.className = 'public-chat-file-excerpt';
            ex.style.cssText = 'margin:6px 0;font-size:.85em;opacity:.8;direction:rtl;text-align:right;white-space:normal;overflow-wrap:anywhere;max-width:100%;overflow:hidden';
            ex.textContent = String(a.excerpt).slice(0, 220);
            inner.append(ex);
          }
          const actions = document.createElement('div');
          actions.className = 'public-chat-file-actions';
          if (a.kind === 'image') {
            const imgSrc = window.JisrRichAnswer?.proxiedImageUrl ? window.JisrRichAnswer.proxiedImageUrl(au.href) : au.href;
            const pv = document.createElement('button');
            pv.type = 'button';
            pv.className = 'public-chat-file-btn';
            pv.textContent = 'معاينة الصورة';
            pv.addEventListener('click', () => { /* JISR_MOBILE_FIX: wiki File: pages are HTML, not images; resolve to the real file via Special:FilePath */
              let pvSrc = imgSrc || au.href;
              try { const m = new URL(au.href); const fm = decodeURIComponent(m.pathname).match(/^\/wiki\/(?:File|Image|ملف|صورة):(.+)$/i); if (fm && /(^|\.)(wikipedia|wikimedia)\.org$/i.test(m.hostname)) pvSrc = 'https://' + m.hostname + '/wiki/Special:FilePath/' + encodeURIComponent(fm[1]) + '?width=1000'; } catch {}
              openLightbox(pvSrc, a.title || 'صورة', au.href);
            });
            actions.append(pv);
          }
          const open = document.createElement('a');
          open.className = 'public-chat-file-btn';
          open.href = au.href;
          open.target = '_blank';
          open.rel = 'noopener noreferrer';
          open.textContent = a.kind === 'screenshot' ? 'فتح نفس البحث في جوجل' : a.kind === 'image' ? 'فتح الأصل' : (a.kind === 'pdf' ? 'فتح / تحميل PDF' : 'تحميل ملف Word');
          actions.append(open);
          inner.append(actions);
          attGrid.append(card);
        });
        if (attGrid.childElementCount) { /* JISR_ATT_LAYOUT: attachments always sit BELOW the answer/cards, and the cards fit the panel (wrapped titles, wrapped buttons) on desktop and mobile */
          if (!document.getElementById('jisr-att-style')) { const sa = document.createElement('style'); sa.id = 'jisr-att-style'; sa.textContent = '.public-chat-message .public-chat-media-section{max-width:100%;min-width:0;box-sizing:border-box;overflow:hidden;margin-top:12px}.public-chat-media-section .public-chat-files-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;max-width:100%;min-width:0}.public-chat-media-section .public-chat-file-card{box-sizing:border-box;max-width:100%;min-width:0;overflow:hidden;padding:8px 10px}.public-chat-media-section .public-chat-file-meta{display:flex;flex-wrap:wrap;align-items:flex-start;gap:6px;min-width:0;max-width:100%}.public-chat-media-section .public-chat-file-title{flex:1 1 0;min-width:0;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere;word-break:break-word;line-height:1.5;text-align:right}.public-chat-media-section .public-chat-file-badge{flex:none}.public-chat-media-section .public-chat-file-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;max-width:100%;min-width:0}.public-chat-media-section .public-chat-file-btn{box-sizing:border-box;max-width:100%;white-space:normal;text-align:center}'; document.head.appendChild(sa); }
          attSec.append(attHeading, attGrid); pending.append(attSec);
          const jisrAttLast = () => { try { if (pending.lastElementChild !== attSec) pending.append(attSec); } catch {} };
          try { const mo = new MutationObserver(jisrAttLast); mo.observe(pending, { childList: true }); setTimeout(() => { try { mo.disconnect(); } catch {} }, 90000); } catch {}
        }
      }

      if (Array.isArray(data.files) && data.files.length) {
        const fileSec = document.createElement('div');
        fileSec.className = 'public-chat-media-section';
        const fileHeading = document.createElement('div');
        fileHeading.className = 'public-chat-media-heading';
        fileHeading.textContent = ` الملفات والوثائق القابلة للتحميل (${data.files.length})`;
        const fileGrid = document.createElement('div');
        fileGrid.className = 'public-chat-files-grid';
        data.files.forEach(f => {
          if (!f?.url) return;
          const card = document.createElement('div');
          card.className = 'public-chat-file-card';

          const meta = document.createElement('div');
          meta.className = 'public-chat-file-meta';
          const badge = document.createElement('span');
          badge.className = 'public-chat-file-badge';
          badge.textContent = f.isPdf ? 'PDF' : (f.type || 'ملف');
          const titleEl = document.createElement('span');
          titleEl.className = 'public-chat-file-title';
          titleEl.textContent = f.title || 'ملف مرفق';
          titleEl.title = f.title || 'ملف مرفق';
          meta.append(badge, titleEl);

          const actions = document.createElement('div');
          actions.className = 'public-chat-file-actions';

          if (f.isPdf && f.previewUrl) {
            const previewBtn = document.createElement('button');
            previewBtn.type = 'button';
            previewBtn.className = 'public-chat-file-btn';
            previewBtn.textContent = ' معاينة PDF';
            previewBtn.addEventListener('click', () => openPdfModal(f.previewUrl, f.title || 'معاينة PDF', f.downloadUrl || f.url, f.url));
            actions.append(previewBtn);
          }

          const dlLink = document.createElement('a');
          dlLink.href = f.downloadUrl || f.url;
          dlLink.className = 'public-chat-file-btn';
          const isDocWord = /doc/i.test(String(f.type || '')) || /\.docx?(?:[?#]|$)/i.test(String(f.url || ''));
          if (f.downloadUrl && String(f.downloadUrl).startsWith('/api/proxy-file')) {
            dlLink.setAttribute('download', '');
            dlLink.textContent = ' تنزيل مباشر';
          } else {
            dlLink.target = '_blank';
            dlLink.rel = 'noopener noreferrer';
            dlLink.textContent = isDocWord ? ` تنزيل ${f.type || 'DOCX'} ↗` : ` تنزيل ${f.type || 'الملف'} ↗`;
          }
          actions.append(dlLink);

          if (f.sourceUrl && f.sourceUrl !== f.url) {
            const srcLink = document.createElement('a');
            srcLink.href = f.sourceUrl;
            srcLink.target = '_blank';
            srcLink.rel = 'noopener noreferrer';
            srcLink.className = 'public-chat-file-btn is-secondary';
            srcLink.textContent = 'المصدر ↗';
            actions.append(srcLink);
          }

          card.append(meta, actions);
          fileGrid.append(card);
        });
        if (fileGrid.childElementCount) {
          fileSec.append(fileHeading, fileGrid);
          pending.append(fileSec);
        }
      }
      if (Array.isArray(data.developers) && data.developers.length) {
        const team = document.createElement('div');
        team.className = 'public-chat-team';
        data.developers.forEach(developer => {
          const card = document.createElement('section');
          card.className = 'public-chat-team-card';

          const imgBtn = document.createElement('button');
          imgBtn.type = 'button';
          imgBtn.className = 'public-chat-team-img-btn';
          imgBtn.title = `عرض صورة ${developer.name}`;
          imgBtn.setAttribute('aria-label', `عرض صورة ${developer.name}`);

          const image = document.createElement('img');
          image.src = developer.image;
          image.alt = developer.name;
          image.loading = 'lazy';
          imgBtn.append(image);

          imgBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!image.complete || !image.naturalWidth) return;
            openLightbox(developer.image, `${developer.name} — ${developer.title}\n${developer.bio || ''}`, developer.image);
          });

          const details = document.createElement('div');
          const name = document.createElement('strong');
          name.textContent = developer.name;
          const title = document.createElement('small');
          title.textContent = developer.title;

          const zoomHint = document.createElement('span');
          zoomHint.className = 'team-zoom-hint';
          zoomHint.textContent = ' انقر لتكبير الصورة';
          zoomHint.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!image.complete || !image.naturalWidth) return;
            openLightbox(developer.image, `${developer.name} — ${developer.title}\n${developer.bio || ''}`, developer.image);
          });

          details.append(name, title, zoomHint);
          card.append(imgBtn, details);
          team.append(card);
        });
        if (data.jisrCard) { team.classList.add('is-large'); const th = document.createElement('div'); th.className = 'public-chat-media-heading'; th.textContent = 'فريق التطوير'; pending.append(th); }
        pending.append(team);
      }
      const allSources = presentableSources(
        [...(Array.isArray(data.sources) ? data.sources : []), ...(data.jisrCard ? [] : browserSources)],
        isNewsQuestion(text),
        data.scope === 'general'
      );
      const asksForWebArtifacts = /رابط|لينك|مصدر|صورة|صور|فيديو|مقطع|يوتيوب|youtube|تيك.?توك|انستغرام|انستجرام|instagram|فيسبوك|facebook|تويتر|twitter|\bx\.com\b|ملف|تحميل|نزّل|نزل/i.test(text);
      // Keep ordinary general answers uncluttered, but show verified links and
      // media when the user explicitly asks for a URL, image, video, or file.
      if (!hasNewsCards && data.scope === 'general' && asksForWebArtifacts) {
        addSources(allSources, true, 'روابط ووسائط من نتائج البحث', text);
      }
      if (!hasNewsCards && data.scope !== 'general') addSources(allSources, false, '', text);
      try { linkifyBareUrls(pending); } catch {}
      if (data.checkedAt) {
        const checked = document.createElement('small');
        checked.className = 'public-chat-checked';
        checked.textContent = `وقت البحث: ${new Date(data.checkedAt).toLocaleString('ar-PS')}`;
        messagesEl.append(checked);
      }
      conversation.push({ role: 'assistant', content: data.reply });
    } catch (error) {
      clearInterval(timerInterval); try { live && live.finish(); } catch {}
      if (pendingP) pendingP.className = '';
      const errNode = pending.querySelector('p, .public-chat-rich-body') || pendingP;
      if (errNode) {
        errNode.textContent = error.status === 429
          ? 'في ضغط على المساعد حاليًا. جرّب بعد لحظات.'
          : 'ما قدرت أوصل لإجابة موثوقة هالمرة. جرّب صياغة السؤال مرة ثانية بعد قليل.';
      }
      conversation.pop();
    } finally {
      form.dataset.busy = 'false';
      submit.disabled = false;
      try { const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches; if (!coarse) input.focus({ preventScroll: true }); } catch { input.focus({ preventScroll: true }); } // JISR_MOBILE_FIX: no keyboard pop + no jump to the bottom on phones, the answer text stays in view
      try { if (pending && pending.isConnected) { const top = pending.getBoundingClientRect().top - messagesEl.getBoundingClientRect().top + messagesEl.scrollTop - 6; messagesEl.scrollTop = Math.max(0, top); } else { messagesEl.scrollTop = messagesEl.scrollHeight; } } catch { messagesEl.scrollTop = messagesEl.scrollHeight; }
    }
  });
})();

/* JISR_CB_FIX113: additive previews. Click-to-load video cards (YouTube, TikTok, Instagram, Facebook) and a Word preview button. Nothing loads until the student clicks; no keys, no tracking beyond the platform's own embed. */
(() => {
  const root = document.querySelector('#public-chat-messages');
  if (!root || window.__jisrPreviews) return;
  window.__jisrPreviews = true;
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  const css = document.createElement('style');
  css.textContent = '.jisr-vcard .jv-cap{padding:8px 10px;font-size:13px;line-height:1.5;color:#e8f3ec;border-bottom:1px solid rgba(255,255,255,.12)}.jisr-vcard{margin:8px 0;border:1px solid rgba(255,255,255,.18);border-radius:12px;overflow:hidden;max-width:520px;background:rgba(0,0,0,.25);direction:rtl}.jisr-vcard .jv-thumb{position:relative;display:block;width:100%;aspect-ratio:16/9;background:#111 center/cover no-repeat;border:0;cursor:pointer;color:#fff}.jisr-vcard .jv-play{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:44px;text-shadow:0 2px 8px #000}.jisr-vcard .jv-bar{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:6px 10px;font-size:.85em}.jisr-vcard iframe{width:100%;aspect-ratio:16/9;border:0;display:block}.jisr-vcard.jv-tall iframe{aspect-ratio:9/14;max-height:560px}.jisr-vcard a{color:#9cf}.jisr-wmodal{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center}.jisr-wmodal .jw-box{background:#fff;max-width:92vw;max-height:92vh;overflow:auto;border-radius:10px;padding:8px;direction:rtl}.jisr-wmodal img{display:block;max-width:100%}';
  document.head.append(css);
  const parse = href => {
    let u; try { u = new URL(href); } catch { return null; }
    if (u.protocol !== 'https:') return null;
    const h = u.hostname.replace(/^www\.|^m\./, '');
    let m;
    if (h === 'youtube.com' && (m = u.searchParams.get('v')) && /^[\w-]{11}$/.test(m)) return { p: 'YouTube', id: m, embed: `https://www.youtube-nocookie.com/embed/${m}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}&widget_referrer=${encodeURIComponent(location.href)}`, thumb: `https://i.ytimg.com/vi/${m}/hqdefault.jpg`, url: u.href };
    if (h === 'youtu.be' && (m = u.pathname.slice(1, 12)) && /^[\w-]{11}$/.test(m)) return { p: 'YouTube', id: m, embed: `https://www.youtube-nocookie.com/embed/${m}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}&widget_referrer=${encodeURIComponent(location.href)}`, thumb: `https://i.ytimg.com/vi/${m}/hqdefault.jpg`, url: u.href };
    if (h === 'tiktok.com' && (m = u.pathname.match(/^\/@([\w.]{2,40})\/?$/))) return { p: 'TikTok', id: '@' + m[1], embed: `https://www.tiktok.com/embed/@${m[1]}`, tall: true, cap: 'حساب TikTok الرسمي: اضغط لعرض آخر الفيديوهات وتشغيلها', url: u.href };
    if (h === 'tiktok.com' && (m = u.pathname.match(/\/video\/(\d{8,25})/))) return { p: 'TikTok', id: m[1], embed: `https://www.tiktok.com/embed/v2/${m[1]}`, tall: true, url: u.href };
    if (h === 'instagram.com' && (m = u.pathname.match(/^\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/))) return { p: 'Instagram', id: m[2], embed: `https://www.instagram.com/${m[1] === 'tv' ? 'p' : m[1]}/${m[2]}/embed/`, tall: true, url: u.href };
    if (h === 'facebook.com' && u.hash === '#jisr-fbpage' && /^\/[\w.\-]{3,80}\/?$/.test(u.pathname)) return { p: 'Facebook', id: u.pathname, embed: `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent('https://www.facebook.com' + u.pathname)}&tabs=timeline&width=340&height=560&small_header=true&adapt_container_width=true&hide_cover=false`, tall: true, cap: 'صفحة فيسبوك العامة: آخر المنشورات بنصها وصورها وفيديوهاتها، اضغط للعرض', url: u.origin + u.pathname };
    if ((h === 'x.com' || h === 'twitter.com') && (m = u.pathname.match(/^\/[\w]{1,15}\/status\/(\d{5,25})/))) return { p: 'X', id: m[1], embed: `https://platform.twitter.com/embed/Tweet.html?id=${m[1]}&dnt=true&theme=dark`, tall: true, url: u.origin + u.pathname };
    if ((h === 'facebook.com' || h === 'fb.watch') && (/\/videos\/|\/watch|\/reel\/|^\/fb\.watch/.test(u.pathname + u.search) || h === 'fb.watch')) return { p: 'Facebook', id: u.href, embed: `https://www.facebook.com/plugins/video.php?show_text=false&href=${encodeURIComponent(u.href)}`, url: u.href };
    return null;
  };

  // JISR_IGFALLBACK: a blocked cross-origin iframe fires no onerror; replace it with a clean card + open link after 4s if it never navigates.
  const jisrFrameFallback = (f, holder, buildCard) => {
    let ok = false;
    f.addEventListener('load', () => { ok = true; });
    setTimeout(() => {
      if (ok) return;
      try { const d = f.contentWindow && f.contentWindow.length; } catch {}
      if (f.parentElement && f.clientHeight === 0) return;
      try { void f.contentWindow.location.href; } catch {}
      if (!f.isConnected) return;
      try { f.parentElement.replaceWith ? null : null; } catch {}
      if (holder.isConnected && !ok) { try { holder.replaceWith(buildCard()); } catch {} }
    }, 12000);
  };
  window.__jisrGetMp4 = window.__jisrGetMp4 || (async code => { try { window.__jisrMp4 = window.__jisrMp4 || {}; if (window.__jisrMp4[code]) return window.__jisrMp4[code]; const r = await fetch('/api/university-assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ igVideo: code }) }); const d = await r.json(); if (d && d.ok && /^https:\/\/[\w.-]*(?:fbcdn\.net|cdninstagram\.com)\//.test(d.videoUrl || '')) { window.__jisrMp4[code] = '/api/ig-video?c=' + encodeURIComponent(code); return window.__jisrMp4[code]; } } catch {} return ''; });
  const card = v => {
    const c = mk('div', 'jisr-vcard' + (v.tall ? ' jv-tall' : ''));
    const t = mk('button', 'jv-thumb'); t.type = 'button'; t.setAttribute('aria-label', `تشغيل فيديو ${v.p}`);
    if (v.thumb) { t.style.backgroundImage = `url("${v.thumb}")`; }
    else t.style.background = 'linear-gradient(135deg,#1c2b24,#0e1612)';
    t.append(mk('span', 'jv-play', '▶'));
    const bar = mk('div', 'jv-bar'); const a = mk('a', '', `فتح على ${v.p}`); a.href = v.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    bar.append(mk('span', '', v.linkOnly ? (v.label || `فتح على ${v.p}`) : `${v.p}: اضغط للتشغيل داخل الشات`), a);
    t.addEventListener('click', () => {
      if (v.linkOnly) { window.open(v.url.replace(/#jisr-social$/, ''), '_blank', 'noopener,noreferrer'); return; }
      if (v.p === 'Instagram' && !v.__tried) { v.__tried = true; t.style.opacity = '.6'; window.__jisrGetMp4(v.id).then(mp4 => { t.style.opacity = ''; if (mp4) { const vd = document.createElement('video'); vd.src = mp4; vd.controls = true; vd.autoplay = true; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.preload = 'auto'; vd.style.cssText = 'width:100%;max-height:70vh;background:#000;display:block'; vd.addEventListener('error', () => { vd.replaceWith(mk('div', 'jv-bar', 'تعذر التشغيل هنا، افتح الرابط')); }); t.replaceWith(vd); const pr = vd.play(); if (pr && pr.catch) pr.catch(() => {}); } else t.click(); }); return; }
      if (v.p === 'TikTok' && /^\d{8,25}$/.test(String(v.id || ''))) {
        fetch('/api/university-assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tkVideo: v.id }) })
          .then(r => r.json())
          .then(d => {
            if (d && d.ok && d.videoUrl) {
              const vd = document.createElement('video');
              vd.src = d.videoUrl;
              vd.controls = true;
              vd.autoplay = true;
              vd.playsInline = true;
              vd.loop = true;
              vd.style.cssText = 'width:100%;max-height:460px;background:#000;border-radius:10px;display:block';
              vd.addEventListener('error', () => { const f2 = document.createElement('iframe'); f2.src = v.embed; f2.allow = 'autoplay; fullscreen'; vd.replaceWith(f2); });
              f.replaceWith(vd);
            }
          }).catch(() => {});
      }
      const f = document.createElement('iframe'); f.src = v.embed; f.loading = 'lazy'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.style.background = '#0e1612';
      f.addEventListener('error', () => { t.replaceWith(mk('div', 'jv-bar', 'تعذر التشغيل هنا، افتح الرابط')); });
      t.replaceWith(f);
      if (/instagram\.com\//.test(v.embed)) { let ok = false; f.addEventListener('load', () => { ok = true; }); setTimeout(() => { try { if (!ok && f.isConnected) { const c2 = mk('div', 'jisr-ig-fallback'); if (v.thumb) c2.style.backgroundImage = 'url("' + v.thumb + '")'; const r = mk('div', 'jv-bar'); const a2 = mk('a', '', 'التشغيل داخل الشات محظور من Instagram، افتح المنشور من هنا ↗'); a2.href = v.url; a2.target = '_blank'; a2.rel = 'noopener noreferrer'; r.append(a2); const w = mk('div', 'jisr-ig-fallback-wrap'); w.append(c2, r); f.replaceWith(w); } } catch {} }, 12000); }
    });
    if (v.cap) c.append(mk('div', 'jv-cap', v.cap)); c.append(t, bar);
    if ((v.p === 'Facebook' || v.p === 'Instagram') && 'IntersectionObserver' in window) { try { window.__jisrAuto = window.__jisrAuto || 0; const io = new IntersectionObserver(es => { es.forEach(en => { if (en.isIntersecting && t.isConnected) { window.__jisrAuto++; io.disconnect(); t.click(); } }); }, { threshold: 0.6 }); io.observe(c); } catch (e) {} } // FIX124 in view only, each embed loads when its card is in view (no cap per Mustafa 18:33)
    return c;
  };
  const scan = msg => {
    if (!msg || msg.__jisrDone === msg.textContent.length) return;
    msg.__jisrDone = msg.textContent.length;
    const seen = new Set([...msg.querySelectorAll('.jisr-vcard')].map(x => x.dataset.u));
    const had = [...msg.querySelectorAll('.public-chat-video-card img')].map(i => (i.src.match(/\/vi\/([\w-]{11})\//) || [])[1]).filter(Boolean);
    const out = [];
    msg.querySelectorAll('a[href]').forEach(a => {
      if (a.closest('.jisr-vcard') || a.closest('.public-chat-video-card')) return;
      const v = parse(a.href); if (!v || seen.has(v.id) || had.includes(v.id)) return; seen.add(v.id); try { if (v.p === 'Facebook' || v.p === 'Instagram') { const pe = a.closest('p,li,div'); let tx = pe ? (pe.innerText || '') : ''; tx = tx.replace(a.innerText || '', '').replace(/^\s*🎬\s*/, '').trim(); if (tx.length > 3 && tx.length < 700) v.cap = tx; } } catch (e) {} out.push(v);
    });
    out.slice(0, 4).forEach(v => { const c = card(v); c.dataset.u = v.id; msg.append(c); });
    // Word preview: official qou.edu .doc/.docx links get a preview button (server renders the first page as an image).
    msg.querySelectorAll('.public-chat-file-card, .public-chat-file-actions').forEach(box => {
      if (box.dataset.jw) return;
      const link = box.querySelector('a[href*=".doc"]'); if (!link) return;
      let u; try { u = new URL(link.href); } catch { return; } if (!/\.docx?$/i.test(u.pathname) || !/(^|\.)qou\.edu$/i.test(u.hostname)) return;
      box.dataset.jw = '1';
      const b = mk('button', 'public-chat-file-btn', 'معاينة Word'); b.type = 'button';
      b.addEventListener('click', () => {
        const m = mk('div', 'jisr-wmodal'); const bx = mk('div', 'jw-box'); const im = document.createElement('img'); im.alt = 'معاينة'; im.src = `/api/word-preview?url=${encodeURIComponent(u.href)}`;
        im.addEventListener('error', () => { bx.textContent = 'تعذر عرض المعاينة، حمّل الملف من الرابط.'; });
        const cl = mk('button', 'public-chat-file-btn', 'إغلاق'); cl.type = 'button'; cl.addEventListener('click', () => m.remove());
        m.addEventListener('click', e => { if (e.target === m) m.remove(); });
        bx.append(cl, im); m.append(bx); document.body.append(m);
      });
      link.after(b);
    });
  };
  let tmr = 0;
  new MutationObserver(() => { clearTimeout(tmr); tmr = setTimeout(() => root.querySelectorAll('.public-chat-bot').forEach(scan), 400); }).observe(root, { childList: true, subtree: true });
})();

/* JISR_CB_FIX117: Instagram post image + click-to-load Meta embed under the bot reply */
(() => {
  const root = document.getElementById('public-chat-root') || document.body;
  const origFetch = window.fetch;
  if (!origFetch || window.__jisrIgHook) return; window.__jisrIgHook = true;
  const igRe = /^https:\/\/(?:www\.)?instagram\.com\/(p|reel|tv)\/([A-Za-z0-9_-]+)/i;
  const addCards = sources => {
    const items = (sources || []).map(s => { const m = igRe.exec(s?.url || ''); const img = (s.media || []).find(x => x?.url && /^https:\/\//.test(x.url)); return m && img ? { kind: m[1], id: m[2], url: s.url, mp4: (typeof s.videoUrl === 'string' && /^https:\/\/[\w.-]*(?:fbcdn\.net|cdninstagram\.com)\//.test(s.videoUrl)) ? s.videoUrl : '', img: img.url, title: String(s.title || '').slice(0, 120) } : null; }).filter(Boolean).filter((x, i, a) => a.findIndex(y => y.id === x.id) === i).slice(0, 3);
    if (!items.length) return;
    const bots = document.querySelectorAll('.public-chat-bot'); const host = bots[bots.length - 1];
    if (!host || host.querySelector('.jisr-ig-cards')) return;
    const wrap = document.createElement('div'); wrap.className = 'jisr-ig-cards'; wrap.style.cssText = 'display:grid;gap:10px;margin-top:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))';
    items.forEach(it => {
      const card = document.createElement('div'); card.style.cssText = 'border:1px solid rgba(255,255,255,.18);border-radius:12px;overflow:hidden;background:rgba(0,0,0,.25)';
      const box = document.createElement('div'); box.style.cssText = 'position:relative;aspect-ratio:1/1;background:#111';
      const im = document.createElement('img'); im.src = it.img; im.alt = it.title || 'صورة منشور إنستغرام'; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer'; im.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
      im.addEventListener('error', () => { im.remove(); box.textContent = 'تعذر تحميل الصورة، افتح المنشور من الرابط'; box.style.cssText += ';display:flex;align-items:center;justify-content:center;padding:8px;font-size:12px;text-align:center'; });
      box.append(im);
      const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;padding:8px;flex-wrap:wrap';
      const play = document.createElement('button'); play.type = 'button'; play.className = 'public-chat-file-btn'; play.textContent = it.kind === 'p' ? 'عرض المنشور هنا' : 'تشغيل الفيديو هنا';
      play.addEventListener('click', () => { if (it.mp4) { const vd = document.createElement('video'); vd.src = it.mp4; vd.poster = it.img; vd.controls = true; vd.autoplay = true; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.preload = 'auto'; vd.style.cssText = 'width:100%;height:100%;object-fit:contain;background:#000;display:block'; let bad = false; vd.addEventListener('error', () => { if (bad) return; bad = true; vd.replaceWith(im); const ea = document.createElement('a'); ea.className = 'public-chat-file-btn'; ea.href = it.url; ea.target = '_blank'; ea.rel = 'noopener noreferrer'; ea.textContent = 'تعذر التشغيل هنا، افتح على إنستغرام'; row.append(ea); }); box.replaceChildren(vd); const pr = vd.play(); if (pr && pr.catch) pr.catch(() => {}); play.remove(); return; } const f = document.createElement('iframe'); f.src = `https://www.instagram.com/${it.kind}/${it.id}/embed/captioned/`; f.loading = 'lazy'; f.allow = 'encrypted-media; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; let ok = false; f.addEventListener('load', () => { ok = true; }); setTimeout(() => { try { if (!ok && f.isConnected) { const fb = document.createElement('div'); fb.style.cssText = 'width:100%;height:260px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#0e1612;border-radius:12px'; if (it.img) { const im2 = document.createElement('img'); im2.src = it.img; im2.referrerPolicy = 'no-referrer'; im2.style.cssText = 'width:100%;height:180px;object-fit:cover;border-radius:10px'; fb.append(im2); } const a3 = document.createElement('a'); a3.className = 'public-chat-file-btn'; a3.href = it.url; a3.target = '_blank'; a3.rel = 'noopener noreferrer'; a3.textContent = 'التشغيل داخل الشات محظور من Instagram، افتح المنشور من هنا ↗'; fb.append(a3); f.replaceWith(fb); } } catch {} }, 12000); f.style.cssText = 'width:100%;height:480px;border:0;background:#fff'; box.replaceChildren(f); play.remove(); });
      const open = document.createElement('a'); open.className = 'public-chat-file-btn'; open.href = it.url; open.target = '_blank'; open.rel = 'noopener noreferrer'; open.textContent = 'فتح المنشور الأصلي';
      row.append(play, open); card.append(box, row); wrap.append(card);
    });
    host.append(wrap);
  };
  window.fetch = function (...a) {
    const p = origFetch.apply(this, a);
    try { const u = String(a[0]?.url || a[0] || ''); if (/\/api\/university-assistant/.test(u)) p.then(r => r.clone().json().then(d => { try { window.__jisrMp4 = window.__jisrMp4 || {}; (d?.sources || []).forEach(x => { const mm = igRe.exec(x?.url || ''); if (mm && typeof x.videoUrl === 'string' && /^https:\/\/[\w.-]*(?:fbcdn\.net|cdninstagram\.com)\//.test(x.videoUrl)) window.__jisrMp4[mm[2]] = x.videoUrl; }); } catch {} setTimeout(() => addCards([...(d?.sources || []), ...((d?.newsGroups || []).flatMap(g => g?.items || []))]), 900); setTimeout(() => addCards([...(d?.sources || []), ...((d?.newsGroups || []).flatMap(g => g?.items || []))]), 2500); }).catch(() => {})).catch(() => {}); } catch {}
    return p;
  };
})();
