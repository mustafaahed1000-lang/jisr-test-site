(() => {
  const ALLOWED_TAGS = new Set([
    'DIV', 'SECTION', 'ARTICLE', 'HEADER', 'H3', 'H4', 'P', 'SPAN',
    'STRONG', 'EM', 'B', 'I', 'CODE', 'BR', 'HR',
    'UL', 'OL', 'LI', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'A', 'IMG'
  ]);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHttpUrl(rawUrl) {
    try {
      const parsed = new URL(String(rawUrl || '').trim(), window.location.origin);
      if (!['http:', 'https:', 'mailto:'].includes(parsed.protocol)) return '';
      return parsed.href;
    } catch {
      return '';
    }
  }

  function formatDisplayDate(rawValue) {
    const raw = String(rawValue || '').trim();
    if (!raw) return '';
    if (/في تمام الساعة/.test(raw)) return raw;
    const dateOnly = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnly) return `${dateOnly[3]}/${dateOnly[2]}/${dateOnly[1]}`;
    const dmyOnly = raw.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (dmyOnly) return `${dmyOnly[1].padStart(2, '0')}/${dmyOnly[2].padStart(2, '0')}/${dmyOnly[3]}`;
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return raw;
    try {
      const datePart = parsed.toLocaleDateString('en-GB', {
        timeZone: 'Asia/Jerusalem',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      const hasTime = /T\d{2}:\d{2}|:\d{2}/.test(raw);
      if (!hasTime) return datePart;
      const timePart = parsed.toLocaleTimeString('ar-PS', {
        timeZone: 'Asia/Jerusalem',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      return `${datePart} · ${timePart}`;
    } catch {
      return raw;
    }
  }

  function stripMarkdownMarkers(value) {
    return String(value || '')
      .replace(/\r\n?/g, '\n')
      .replace(/^[ \t]*#{1,6}[ \t]*([^\n]+)$/gm, (_, heading) => {
        const clean = heading.replace(/[*_`#]+/g, '').trim();
        if (!clean) return '';
        return /[:：.؟!]$/.test(clean) ? clean : `${clean}:`;
      })
      .replace(/(^|\s)#{2,6}[ \t]+/gm, '$1')
      .replace(/\*\*([\s\S]*?)\*\*/g, '$1')
      .replace(/\*\*/g, '')
      .replace(/__([^_\n]{1,160})__/g, '$1')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  const PROXY_IMAGE_HOST_RE = /^(?:(?:[a-z0-9-]+\.)*qou\.edu|(?:[a-z0-9-]+\.)*fbcdn\.net|lookaside\.fbsbx\.com|(?:[a-z0-9-]+\.)*telesco\.pe|t\.me|cdn\d*\.cdn-telegram\.org)$/i;

  function proxiedImageUrl(rawUrl) {
    const safe = safeHttpUrl(rawUrl);
    if (!safe) return '';
    try {
      const parsed = new URL(safe);
      if (parsed.protocol === 'https:' && PROXY_IMAGE_HOST_RE.test(parsed.hostname)) {
        return `/api/proxy-image?url=${encodeURIComponent(safe)}`;
      }
    } catch {}
    return safe;
  }

  function cleanLinkLabel(label, url) {
    const cleaned = String(label || '')
      .replace(/^[•\-*\s]+/, '')
      .replace(/[#*`]/g, '')
      .replace(/(?:\s*↗+)+\s*$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleaned) return cleaned;
    try {
      const u = new URL(url);
      const shortPath = u.pathname && u.pathname !== '/' ? u.pathname.slice(0, 32) : '';
      return `${u.hostname.replace(/^www\./, '')}${shortPath}${u.pathname.length > 32 ? '…' : ''}`;
    } catch {
      return 'فتح الرابط';
    }
  }

  function formatBareUrlLabel(url) {
    try {
      const u = new URL(url);
      const host = u.hostname.replace(/^www\./, '');
      if (url.length <= 54) return `${host}${u.pathname === '/' ? '' : u.pathname}`;
      const tail = u.pathname.split('/').filter(Boolean).pop() || '';
      return tail && tail.length <= 28 ? `${host}/…/${tail}` : `${host} — ${/(?:\.(?:edu|gov)(?:\.[a-z]{2})?|\.ps)$/i.test(host) ? 'رابط رسمي' : 'مصدر غير رسمي'}`;
    } catch {
      return 'فتح الرابط';
    }
  }

  function formatInlineRichHtml(rawLine, sources = []) {
    let line = String(rawLine || '')
      .replace(/\*\*([\s\S]*?)\*\*/g, (_, inner) => `\uE001B${inner}\uE001/B`)
      .replace(/\*\*/g, '')
      .replace(/^[ \t]*#{1,6}[ \t]*/g, '')
      .replace(/`([^`\n]+)`/g, (_, inner) => `\uE001C${inner}\uE001/C`);

    const linkTokens = [];
    line = line.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/gi, (match, label, rawUrl) => {
      const safeUrl = safeHttpUrl(rawUrl);
      if (!safeUrl) return cleanLinkLabel(label, '');
      const token = `\uE002L${linkTokens.length}\uE002`;
      linkTokens.push({ url: safeUrl, label: cleanLinkLabel(label, safeUrl) });
      return token;
    });

    const sourceMap = new Map((Array.isArray(sources) ? sources : []).map((s, idx) => [Number(s?.index || idx + 1), s]));
    line = line.replace(/\[(\d{1,2})\]/g, (match, numStr) => {
      const idx = Number(numStr);
      const src = sourceMap.get(idx);
      const safeUrl = src?.url ? safeHttpUrl(src.url) : '';
      if (!safeUrl) return match;
      const token = `\uE003P${linkTokens.length}\uE003`;
      linkTokens.push({ url: safeUrl, label: `[${idx}]`, title: src.title || 'مصدر موثق' });
      return token;
    });

    line = line.replace(/(^|[\s(>])((?:https?:\/\/|mailto:)[^\s<)]+)/gi, (match, prefix, rawUrl) => {
      const trailing = rawUrl.match(/[.,،:;!?)]+$/);
      const stripped = trailing ? rawUrl.slice(0, -trailing[0].length) : rawUrl;
      const punct = trailing ? trailing[0] : '';
      const safeUrl = safeHttpUrl(stripped);
      if (!safeUrl) return match;
      const token = `\uE002L${linkTokens.length}\uE002`;
      linkTokens.push({ url: safeUrl, label: formatBareUrlLabel(safeUrl) });
      return `${prefix}${token}${punct}`;
    });

    let escaped = escapeHtml(line)
      .replace(/\uE001B([\s\S]*?)\uE001\/B/g, '<strong class="ans-strong">$1</strong>')
      .replace(/\uE001C([\s\S]*?)\uE001\/C/g, '<code class="ans-code">$1</code>');

    escaped = escaped.replace(/\uE002L(\d+)\uE002/g, (_, idxStr) => {
      const tok = linkTokens[Number(idxStr)];
      if (!tok) return '';
      return `<a class="ans-link" href="${escapeHtml(tok.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(tok.label)} ↗</a>`;
    });

    escaped = escaped.replace(/\uE003P(\d+)\uE003/g, (_, idxStr) => {
      const tok = linkTokens[Number(idxStr)];
      if (!tok) return '';
      return `<a class="cite-badge" href="${escapeHtml(tok.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(tok.title || '')}">${escapeHtml(tok.label)}</a>`;
    });

    return escaped;
  }

  function isTableSeparatorLine(line) {
    return /^\s*\|(?:\s*:?-{2,}:?\s*\|)+\s*$/.test(line);
  }

  function isTableRowLine(line) {
    const t = String(line || '').trim();
    return t.startsWith('|') && t.endsWith('|') && t.split('|').length >= 3;
  }

  function parseTableCells(line) {
    return String(line || '').trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
  }

  function formatListItemHtml(rawItem, sources) {
    const clean = String(rawItem || '').trim();
    const yearMatch = clean.match(/^(\d{4})\s*[:：\-–]\s*(.+)$/);
    if (yearMatch) {
      return `<span class="ans-year-badge">${escapeHtml(yearMatch[1])}</span><span class="ans-item-text">${formatInlineRichHtml(yearMatch[2], sources)}</span>`;
    }
    const kvMatch = clean.match(/^([^:：\n]{2,48}):\s+(.+)$/);
    if (kvMatch && !/^https?$/i.test(kvMatch[1].trim()) && !/^\[/.test(kvMatch[1].trim())) {
      const keyClean = stripMarkdownMarkers(kvMatch[1]);
      return `<span class="ans-kv-key">${escapeHtml(keyClean)}:</span> <span class="ans-kv-val">${formatInlineRichHtml(kvMatch[2], sources)}</span>`;
    }
    return formatInlineRichHtml(clean, sources);
  }

  function looksLikeSectionHeadingLine(line, nextLine = '') {
    const trimmed = String(line || '').trim();
    if (!trimmed || trimmed.length > 96) return null;
    if (/^#{1,6}\s+/.test(trimmed)) {
      return trimmed.replace(/^#{1,6}\s+/, '').replace(/[:：]\s*$/, '').trim();
    }
    const equalsHeader = trimmed.match(/^={2,}\s*(.+?)\s*={2,}$/);
    if (equalsHeader) return equalsHeader[1].trim();
    if (/^[-•*]\s+/.test(trimmed) || /^\d+[.)]\s+/.test(trimmed) || /https?:\/\//i.test(trimmed)) return null;
    const plain = stripMarkdownMarkers(trimmed);
    if (/^[^:：\n]{3,75}:$/.test(plain) && !/^(?:تنبيه|ملاحظة|مثال|الرابط|المصدر|تاريخ النشر)\s*:?$/i.test(plain)) {
      return plain.replace(/:$/, '').trim();
    }
    if (/^\*\*[^*]{3,70}\*\*:?$/.test(trimmed) && String(nextLine || '').trim()) {
      return plain.replace(/:$/, '').trim();
    }
    return null;
  }

  function formatTextToRichHtml(rawText, sources = []) {
    const input = String(rawText || '').trim();
    if (!input) return '';
    const lines = input.replace(/\r\n?/g, '\n').split('\n');
    const htmlBlocks = [];
    let i = 0;

    while (i < lines.length) {
      const trimmed = lines[i].trim();
      if (!trimmed) { i += 1; continue; }

      if (/^(?:[-*_]){3,}\s*$/.test(trimmed)) {
        htmlBlocks.push('<hr class="ans-divider">');
        i += 1;
        continue;
      }

      if (isTableRowLine(trimmed) && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
        const headers = parseTableCells(trimmed);
        i += 2;
        const bodyRows = [];
        while (i < lines.length && isTableRowLine(lines[i])) {
          bodyRows.push(parseTableCells(lines[i]));
          i += 1;
        }
        const thead = `<thead><tr>${headers.map(h => `<th>${formatInlineRichHtml(stripMarkdownMarkers(h), sources)}</th>`).join('')}</tr></thead>`;
        const tbody = `<tbody>${bodyRows.map(row => `<tr>${headers.map((_, idx) => `<td>${formatInlineRichHtml(stripMarkdownMarkers(row[idx] || ''), sources)}</td>`).join('')}</tr>`).join('')}</tbody>`;
        htmlBlocks.push(`<div class="ans-table-wrap"><table class="ans-table">${thead}${tbody}</table></div>`);
        continue;
      }

      const headingText = looksLikeSectionHeadingLine(trimmed, lines[i + 1] || '');
      if (headingText) {
        htmlBlocks.push(`<h3 class="ans-h"><span class="ans-h-bar"></span>${formatInlineRichHtml(headingText, sources)}</h3>`);
        i += 1;
        continue;
      }

      if (/^(?:\*\*)?(?:تنبيه|ملاحظة|الخلاصة|الجواب الدقيق|ملخص سريع)\s*[:：]/i.test(trimmed)) {
        htmlBlocks.push(`<div class="ans-callout">${formatInlineRichHtml(stripMarkdownMarkers(trimmed), sources)}</div>`);
        i += 1;
        continue;
      }

      if (/^(?:[-•*]|\u2022)\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^(?:[-•*]|\u2022)\s+/.test(lines[i].trim())) {
          items.push(`<li>${formatListItemHtml(lines[i].trim().replace(/^(?:[-•*]|\u2022)\s+/, ''), sources)}</li>`);
          i += 1;
        }
        htmlBlocks.push(`<ul class="ans-list">${items.join('')}</ul>`);
        continue;
      }

      if (/^\d{1,2}[.)]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length) {
          const cur = lines[i].trim();
          const m = cur.match(/^(\d{1,2})[.)]\s+(.+)$/);
          if (!m) break;
          const subLines = [m[2]];
          i += 1;
          while (i < lines.length && /^[ \t]{2,}\S/.test(lines[i]) && !/^(?:[-•*]|\d{1,2}[.)])\s+/.test(lines[i].trim())) {
            subLines.push(lines[i].trim());
            i += 1;
          }
          items.push(`<li>${subLines.map(sl => formatListItemHtml(sl, sources)).join('<br>')}</li>`);
        }
        htmlBlocks.push(`<ol class="ans-olist">${items.join('')}</ol>`);
        continue;
      }

      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !looksLikeSectionHeadingLine(lines[i].trim(), lines[i + 1] || '') &&
        !/^(?:[-•*]|\u2022|\d{1,2}[.)])\s+/.test(lines[i].trim()) &&
        !(isTableRowLine(lines[i].trim()) && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) &&
        !/^(?:[-*_]){3,}\s*$/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      htmlBlocks.push(`<p class="ans-p">${paraLines.map(pl => formatInlineRichHtml(pl, sources)).join('<br>')}</p>`);
    }

    return `<div class="qou-rich-answer" dir="rtl">${htmlBlocks.join('\n')}</div>`;
  }

  function sanitizeNode(node, doc) {
    if (node.nodeType === Node.TEXT_NODE) {
      return doc.createTextNode(
        node.textContent
          .replace(/^[ \t]*#{1,6}[ \t]*/gm, '')
          .replace(/\*\*/g, '')
      );
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return null;

    const tag = node.tagName.toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'SVG') return null;

    if (!ALLOWED_TAGS.has(tag)) {
      const frag = doc.createDocumentFragment();
      for (const child of node.childNodes) {
        const cleanChild = sanitizeNode(child, doc);
        if (cleanChild) frag.appendChild(cleanChild);
      }
      return frag;
    }

    const cleanEl = doc.createElement(tag.toLowerCase());
    const cls = node.getAttribute('class') || '';
    if (cls) {
      const safeClasses = cls.split(/\s+/).filter(c => /^(?:qou-rich-answer|ans-[a-z0-9-]+|cite-badge)$/.test(c));
      if (safeClasses.length) cleanEl.setAttribute('class', safeClasses.join(' '));
    }
    if (node.getAttribute('dir') === 'rtl' || node.getAttribute('dir') === 'ltr') {
      cleanEl.setAttribute('dir', node.getAttribute('dir'));
    }

    if (tag === 'A') {
      const safeHref = safeHttpUrl(node.getAttribute('href'));
      if (safeHref) {
        cleanEl.setAttribute('href', safeHref);
        cleanEl.setAttribute('target', '_blank');
        cleanEl.setAttribute('rel', 'noopener noreferrer');
      }
      const title = node.getAttribute('title');
      if (title) cleanEl.setAttribute('title', title);
      const lbSrc = safeHttpUrl(node.getAttribute('data-lightbox-src'));
      if (lbSrc) cleanEl.setAttribute('data-lightbox-src', lbSrc);
      const lbTitle = node.getAttribute('data-lightbox-title');
      if (lbTitle) cleanEl.setAttribute('data-lightbox-title', lbTitle);
      if (!cleanEl.className) cleanEl.className = 'ans-link';
    } else if (tag === 'IMG') {
      const safeSrc = safeHttpUrl(node.getAttribute('src'));
      if (!safeSrc) return null;
      cleanEl.setAttribute('src', proxiedImageUrl(safeSrc) || safeSrc);
      cleanEl.setAttribute('alt', node.getAttribute('alt') || 'صورة');
      cleanEl.setAttribute('loading', 'lazy');
      cleanEl.setAttribute('referrerpolicy', 'no-referrer');
    }

    for (const child of node.childNodes) {
      const cleanChild = sanitizeNode(child, doc);
      if (cleanChild) cleanEl.appendChild(cleanChild);
    }
    return cleanEl;
  }

  function sanitizeRichHtmlToFragment(html) {
    const parser = new DOMParser();
    const parsed = parser.parseFromString(String(html || ''), 'text/html');
    const frag = document.createDocumentFragment();
    for (const child of parsed.body.childNodes) {
      const clean = sanitizeNode(child, document);
      if (clean) frag.appendChild(clean);
    }
    return frag;
  }

  function renderInto(container, { html = '', text = '', sources = [], onOpenLightbox = null } = {}) {
    container.replaceChildren();
    const rawHtml = (html && html.trim()) ? html : formatTextToRichHtml(text, sources);
    if (!rawHtml) return;
    container.appendChild(sanitizeRichHtmlToFragment(rawHtml));

    container.querySelectorAll('img.ans-news-img, img').forEach(img => {
      img.addEventListener('error', () => {
        const fb = img.getAttribute('data-news-fallback');
        if (fb && !img.dataset.retried) {
          img.dataset.retried = 'true';
          img.src = fb;
          return;
        }
        const wrap = img.closest('.ans-news-img-link, .ans-news-media');
        if (wrap) wrap.remove();
        else img.remove();
      });
    });

    if (typeof onOpenLightbox === 'function') {
      container.querySelectorAll('.ans-news-img-link[data-lightbox-src]').forEach(link => {
        link.addEventListener('click', event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          const imgSrc = link.querySelector('img')?.src || link.getAttribute('data-lightbox-src');
          const origUrl = link.getAttribute('href') || imgSrc;
          const title = link.getAttribute('data-lightbox-title') || 'صورة الخبر';
          onOpenLightbox(imgSrc, title, origUrl);
        });
      });
    }
  }

  window.JisrRichAnswer = {
    escapeHtml,
    safeHttpUrl,
    proxiedImageUrl,
    formatDisplayDate,
    stripMarkdownMarkers,
    formatTextToRichHtml,
    renderInto
  };
})();
