import { signProxyAsset } from './proxy-sign.mjs';

const NEWS_GROUP_LABELS = {
  facebook: 'فيسبوك الرسمي — QouChannel',
  website: 'الموقع الرسمي — جامعة القدس المفتوحة',
  telegram: 'قنوات تيليجرام الرسمية (@quo_mm و @sa_sh202)',
  alumni: 'بوابة الخريجين الرسمية — جامعة القدس المفتوحة'
};

const PLACEHOLDER_URL_RE = /(?:(?<![\p{L}\p{N}])(?:رقم_|معرف_)|\[[^\]]*\]|\{[^}]*\}|(?:=|\?|\/)\.\.\.(?:$|&|#))/iu;

function safeDecodeForPlaceholderCheck(rawUrl) {
  let current = String(rawUrl || '');
  for (let i = 0; i < 2; i++) {
    try {
      const decoded = decodeURIComponent(current);
      if (decoded === current) break;
      current = decoded;
    } catch {
      break;
    }
  }
  return current;
}

export function isPlaceholderUrl(rawUrl) {
  const raw = String(rawUrl || '');
  return PLACEHOLDER_URL_RE.test(raw) || PLACEHOLDER_URL_RE.test(safeDecodeForPlaceholderCheck(raw));
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeHttpUrl(rawUrl) {
  try {
    const raw = String(rawUrl || '').trim();
    if (!raw || isPlaceholderUrl(raw)) return '';
    const parsed = new URL(raw);
    if (!['http:', 'https:', 'mailto:'].includes(parsed.protocol)) return '';
    if (isPlaceholderUrl(parsed.href)) return '';
    return parsed.href;
  } catch {
    return '';
  }
}

export function formatDisplayDate(rawValue) {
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

export function stripMarkdownMarkers(value) {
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
    .replace(/\[(?![^\]]*\])[^\]]*$/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const PROXY_IMAGE_HOST_RE = /^(?:(?:[a-z0-9-]+\.)*qou\.edu|(?:[a-z0-9-]+\.)*fbcdn\.net|lookaside\.fbsbx\.com|(?:[a-z0-9-]+\.)*telesco\.pe|t\.me|cdn\d*\.cdn-telegram\.org)$/i;
const PROXY_FETCH_EXTRA_HOST_RE = /^(?:upload\.wikimedia\.org|i\.ytimg\.com)$/i;

export function isProxyImageHost(hostname) {
  const host = String(hostname || '').trim().toLowerCase().replace(/\.$/, '');
  return Boolean(host && (PROXY_IMAGE_HOST_RE.test(host) || PROXY_FETCH_EXTRA_HOST_RE.test(host)));
}

export function signedProxyImageUrl(rawUrl) {
  const safe = safeHttpUrl(rawUrl);
  if (!safe) return '';
  try {
    const parsed = new URL(safe);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return `/api/proxy-image?url=${encodeURIComponent(safe)}&sig=${encodeURIComponent(signProxyAsset(safe))}`;
  } catch {
    return '';
  }
}

export function signedProxyPdfUrls(rawUrl, title = 'document') {
  const safe = safeHttpUrl(rawUrl);
  if (!safe) return { previewUrl: '', downloadUrl: '' };
  try {
    const parsed = new URL(safe);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return { previewUrl: '', downloadUrl: '' };
    const sig = signProxyAsset(safe);
    const cleanName = String(title || 'document').replace(/[^\p{L}\p{N}_.-]+/gu, '_').replace(/^_+|_+$/g, '').slice(0, 64) || 'document';
    const fileName = cleanName.toLowerCase().endsWith('.pdf') ? cleanName : `${cleanName}.pdf`;
    const base = `/api/proxy-file?url=${encodeURIComponent(safe)}&sig=${encodeURIComponent(sig)}`;
    return {
      previewUrl: base,
      downloadUrl: `${base}&download=1&name=${encodeURIComponent(fileName)}`
    };
  } catch {
    return { previewUrl: '', downloadUrl: '' };
  }
}

export function proxiedImageUrl(rawUrl) {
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

export function formatInlineRichHtml(rawLine, sources = []) {
  let line = String(rawLine || '')
    .replace(/\*\*([\s\S]*?)\*\*/g, (_, inner) => `\uE001B${inner}\uE001/B`)
    .replace(/\*\*/g, '')
    .replace(/^[ \t]*#{1,6}[ \t]*/g, '')
    .replace(/`([^`\n]+)`/g, (_, inner) => `\uE001C${inner}\uE001/C`);

  const linkTokens = [];
  line = line
    .replace(/!?\[\s*\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/gi, '')
    .replace(/!?\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/gi, (match, label, rawUrl) => {
      const safeUrl = safeHttpUrl(rawUrl);
      if (!safeUrl) return cleanLinkLabel(label, '');
      const token = `\uE002L${linkTokens.length}\uE002`;
      linkTokens.push({ url: safeUrl, label: cleanLinkLabel(label, safeUrl) });
      return token;
    })
    .replace(/\[\s*\)|\(\s*\)|\[\s*\]/g, '');

  const sourceMap = new Map((Array.isArray(sources) ? sources : []).map((s, idx) => [Number(s?.index || idx + 1), s]));
  line = line.replace(/\[(\d{1,2})\]/g, (match, numStr) => {
    const idx = Number(numStr);
    const src = sourceMap.get(idx);
    const safeUrl = src?.url ? safeHttpUrl(src.url) : '';
    if (!safeUrl) return match;
    const token = `\uE003P${linkTokens.length}\uE003`;
    linkTokens.push({ url: safeUrl, label: `[${idx}]`, title: src.title || 'مصدر موثق', isCite: true });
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

  let escaped = escapeHtml(line);
  escaped = escaped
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
  return String(line || '')
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map(cell => cell.trim());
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
  if (/^\*\*[^*]{3,70}\*\*:?$/.test(trimmed) && nextLine.trim()) {
    return plain.replace(/:$/, '').trim();
  }
  return null;
}

export function sanitizeRawHtmlFragment(html, sources = []) {
  let cleaned = String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<\/?(?:object|embed|form|input|button|textarea|select|meta|link|base)[^>]*>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\b(href|src)\s*=\s*(['"])\s*(?:javascript|vbscript|data):[^'"]*\2/gi, '$1="#"');

  cleaned = cleaned
    .replace(/^[ \t]*#{1,6}[ \t]*/gm, '')
    .replace(/\*\*([\s\S]*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*\*/g, '')
    .replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/gi, (_, label, rawUrl) => {
      const safe = safeHttpUrl(rawUrl);
      return safe
        ? `<a class="ans-link" href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${escapeHtml(cleanLinkLabel(label, safe))} ↗</a>`
        : escapeHtml(label);
    });

  // Add consistent classes to tags without wiping existing attributes
  cleaned = cleaned
    .replace(/<a\s+(?![^>]*\bclass=)/gi, '<a class="ans-link" target="_blank" rel="noopener noreferrer" ')
    .replace(/<table(?:\s+[^>]*)?>/gi, '<table class="ans-table">')
    .replace(/<h[1-4](?:\s+[^>]*)?>/gi, '<h3 class="ans-h"><span class="ans-h-bar"></span>')
    .replace(/<\/h[1-4]>/gi, '</h3>');

  const sourceMap = new Map((Array.isArray(sources) ? sources : []).map((s, idx) => [Number(s?.index || idx + 1), s]));
  cleaned = cleaned.replace(/\[(\d{1,2})\](?![^<]*<\/a>)/g, (match, numStr) => {
    const src = sourceMap.get(Number(numStr));
    const safe = src?.url ? safeHttpUrl(src.url) : '';
    return safe
      ? `<a class="cite-badge" href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(src.title || '')}">[${numStr}]</a>`
      : match;
  });

  return `<div class="qou-rich-answer" dir="rtl">${cleaned}</div>`;
}

export function buildNewsShowcaseHtml(newsGroups = []) {
  const validGroups = (Array.isArray(newsGroups) ? newsGroups : []).filter(g => g && NEWS_GROUP_LABELS[g.key]);
  const nonEmpty = validGroups.filter(g => Array.isArray(g.items) && g.items.length > 0);
  if (!nonEmpty.length) return '';

  // Put Facebook QouChannel and Official Website first for visual news digest
  const priorityOrder = ['facebook', 'website', 'telegram', 'alumni'];
  const ordered = [...validGroups].sort((a, b) => priorityOrder.indexOf(a.key) - priorityOrder.indexOf(b.key));

  const sectionsHtml = ordered.map(group => {
    const label = NEWS_GROUP_LABELS[group.key] || group.label || group.key;
    const items = Array.isArray(group.items) ? group.items : [];
    if (!items.length) {
      return `
        <section class="ans-news-group">
          <h3 class="ans-h"><span class="ans-h-bar"></span>${escapeHtml(label)}</h3>
          <div class="ans-callout">لم يظهر منشور مؤرخ أمكن التحقق منه من هذا المصدر في هذه المحاولة.</div>
        </section>`;
    }

    const cardsHtml = items.slice(0, 4).map(item => {
      const safePostUrl = safeHttpUrl(item.url);
      const formattedDate = formatDisplayDate(item.isoDate || item.date || '') || 'التاريخ غير ظاهر';
      const titleText = stripMarkdownMarkers(item.title || '').slice(0, 180) || 'خبر من جامعة القدس المفتوحة';
      let contentText = stripMarkdownMarkers(item.content || '').replace(/\s+/g, ' ').trim();
      if (contentText && titleText && contentText.startsWith(titleText)) {
        contentText = contentText.slice(titleText.length).replace(/^\s*[-–—:|»]+\s*/, '').trim();
      }
      if (contentText.length > 340) {
        const cut = contentText.lastIndexOf(' ', 310);
        contentText = `${contentText.slice(0, cut > 160 ? cut : 310).trim()}…`;
      }

      const mediaList = Array.isArray(item.media) ? item.media : [];
      const seenImgs = new Set();
      const images = [];
      const docAttachments = [];

      for (const m of mediaList) {
        const safeMedia = safeHttpUrl(m?.url);
        if (!safeMedia || seenImgs.has(safeMedia)) continue;
        seenImgs.add(safeMedia);
        const isImg = /صورة|image/i.test(String(m?.kind || '')) || /\.(?:jpe?g|png|webp|gif)(?:\?|$)/i.test(safeMedia);
        if (isImg) {
          images.push({ url: safeMedia, displayUrl: proxiedImageUrl(safeMedia), title: m.title || titleText });
        } else {
          docAttachments.push({ url: safeMedia, title: m.title || m.kind || 'مرفق', kind: m.kind || 'ملف' });
        }
      }

      const mediaHtml = images.length
        ? `<div class="ans-news-media">${images.slice(0, 2).map(img => `
            <a class="ans-news-img-link" href="${escapeHtml(img.url)}" target="_blank" rel="noopener noreferrer" data-lightbox-src="${escapeHtml(img.displayUrl)}" data-lightbox-title="${escapeHtml(titleText)}">
              <img class="ans-news-img" src="${escapeHtml(img.displayUrl)}" alt="${escapeHtml(img.title)}" loading="lazy" referrerpolicy="no-referrer">
            </a>`).join('')}</div>`
        : '';

      const attachmentLinksHtml = docAttachments.map(doc =>
        `<a class="ans-link ans-news-att-link" href="${escapeHtml(doc.url)}" target="_blank" rel="noopener noreferrer">📄 ${escapeHtml(doc.title)} ↗</a>`
      ).join('');

      return `
        <article class="ans-news-card">
          <div class="ans-news-meta">
            <span class="ans-date-pill">🗓️ ${escapeHtml(formattedDate)}</span>
            <span class="ans-source-pill">${escapeHtml(item.sourceType || label)}</span>
          </div>
          ${item.fromCache ? '<div class="ans-cache-note">تنبيه: نسخة محفوظة وليست تحققًا حيًا.</div>' : ''}
          <h4 class="ans-news-card-title">${escapeHtml(titleText)}</h4>
          ${mediaHtml}
          ${contentText ? `<p class="ans-news-excerpt">${escapeHtml(contentText)}</p>` : ''}
          <div class="ans-news-actions">
            ${safePostUrl ? `<a class="ans-link ans-news-open-link" href="${escapeHtml(safePostUrl)}" target="_blank" rel="noopener noreferrer">🔗 فتح المنشور / الخبر الأصلي ↗</a>` : ''}
            ${attachmentLinksHtml}
          </div>
        </article>`;
    }).join('');

    return `
      <section class="ans-news-group">
        <h3 class="ans-h"><span class="ans-h-bar"></span>${escapeHtml(label)}</h3>
        <div class="ans-news-grid">${cardsHtml}</div>
      </section>`;
  }).join('');

  return `
    <div class="qou-rich-answer ans-news-showcase" dir="rtl">
      <div class="ans-callout">ملخص أحدث الأخبار والمنشورات التي تم التحقق منها مع التاريخ المباشر والصورة المرفقة ورابط كل مادة.</div>
      ${sectionsHtml}
    </div>`;
}

export function buildRichHtmlFromReply({ rawText = '', reply = '', sources = [], newsGroups = [] } = {}) {
  if (Array.isArray(newsGroups) && newsGroups.some(g => Array.isArray(g?.items) && g.items.length)) {
    const newsHtml = buildNewsShowcaseHtml(newsGroups);
    if (newsHtml) return newsHtml;
  }

  const input = String(rawText || reply || '').trim();
  if (!input) return '';

  // If LLM emitted explicit HTML block tags, sanitize & normalize safely
  if (/<(?:div|section|article|table|ul|ol|h[1-6]|p)\b[^>]*>/i.test(input) && /<\/(?:div|section|article|table|ul|ol|h[1-6]|p)>/i.test(input)) {
    return sanitizeRawHtmlFragment(input, sources);
  }

  const lines = input.replace(/\r\n?/g, '\n').split('\n');
  const htmlBlocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(?:[-*_]){3,}\s*$/.test(trimmed)) {
      htmlBlocks.push('<hr class="ans-divider">');
      i += 1;
      continue;
    }

    // Markdown Table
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

    // Section Headings (explicit ### / ==== / Arabic title ending in colon)
    const headingText = looksLikeSectionHeadingLine(trimmed, lines[i + 1] || '');
    if (headingText) {
      htmlBlocks.push(`<h3 class="ans-h"><span class="ans-h-bar"></span>${formatInlineRichHtml(headingText, sources)}</h3>`);
      i += 1;
      continue;
    }

    // Callout lines (تنبيه / ملاحظة / الخلاصة / الجواب الدقيق)
    if (/^(?:\*\*)?(?:تنبيه|ملاحظة|الخلاصة|الجواب الدقيق|ملخص سريع)\s*[:：]/i.test(trimmed)) {
      const cleanCallout = stripMarkdownMarkers(trimmed);
      htmlBlocks.push(`<div class="ans-callout">${formatInlineRichHtml(cleanCallout, sources)}</div>`);
      i += 1;
      continue;
    }

    // Unordered list (-, *, •)
    if (/^(?:[-•*]|\u2022)\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^(?:[-•*]|\u2022)\s+/.test(lines[i].trim())) {
        const itemBody = lines[i].trim().replace(/^(?:[-•*]|\u2022)\s+/, '');
        items.push(`<li>${formatListItemHtml(itemBody, sources)}</li>`);
        i += 1;
      }
      htmlBlocks.push(`<ul class="ans-list">${items.join('')}</ul>`);
      continue;
    }

    // Ordered list (1. or 1))
    if (/^\d{1,2}[.)]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        const m = cur.match(/^(\d{1,2})[.)]\s+(.+)$/);
        if (!m) break;
        const subLines = [m[2]];
        i += 1;
        // Absorb indented continuation lines (e.g., تاريخ النشر / المصدر / الرابط under an item)
        while (i < lines.length && /^[ \t]{2,}\S/.test(lines[i]) && !/^(?:[-•*]|\d{1,2}[.)])\s+/.test(lines[i].trim())) {
          subLines.push(lines[i].trim());
          i += 1;
        }
        items.push(`<li>${subLines.map(sl => formatListItemHtml(sl, sources)).join('<br>')}</li>`);
      }
      htmlBlocks.push(`<ol class="ans-olist">${items.join('')}</ol>`);
      continue;
    }

    // Regular paragraph (group contiguous non-structural lines)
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

const IMAGE_NOISE_RE = /(?:^|\/|_|-)(?:logo|icon|favicon|avatar|sprite|badge|emoji|spinner|spacer|pixel|1x1|blank|placeholder|widget|social[-_]?share|default[-_]?thumb)(?:[./_-]|$)|\.svg(?:\?|$)|doubleclick|googleads/i;
const LOW_QUALITY_IMAGE_HOST_RE = /(?:^|\.)(?:pinterest|pinimg|pngegg|pngtree|cleanpng|pngwing|kisspng|freepnglogos|lovepik|vecteezy|shutterstock|istockphoto|gettyimages|alamy|123rf|depositphotos|dreamstime|freepik)\./i;

function normalizeMatchTokens(text) {
  const stopWords = new Set([
    'اعطيني', 'أعطيني', 'اعطني', 'بدي', 'اريد', 'أريد', 'شو', 'ما', 'هل', 'كيف', 'وين', 'متى', 'مين', 'من', 'عن',
    'في', 'على', 'الى', 'إلى', 'مع', 'او', 'أو', 'اللي', 'التي', 'الذي', 'هذا', 'هذه', 'تلك', 'اليوم', 'الان', 'الآن',
    'صور', 'صورة', 'ملف', 'ملفات', 'وثيقة', 'وثائق', 'pdf', 'رابط', 'روابط', 'مصدر', 'مصادر', 'اخبار', 'أخبار', 'آخر', 'احدث'
  ]);
  return String(text || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(t => t.length > 2 && !stopWords.has(t));
}

// JISR_CB_FIX2: readable file-card titles; flag files that belong to an older semester.
function fileCardTitle(rawTitle = '', rawUrl = '', source = '') {
  let title = String(rawTitle || '').replace(/\s+/g, ' ').trim();
  const letters = (title.match(/[\u0600-\u06FFA-Za-z0-9 ]/g) || []).length;
  const broken = !title || /[\uFB50-\uFDFF\uFE70-\uFEFF]/.test(title) || (title.length > 3 && letters / title.length < 0.7);
  if (broken) {
    let name = '';
    try { name = decodeURIComponent(new URL(rawUrl).pathname.split('/').filter(Boolean).pop() || '').replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[_-]+/g, ' ').trim(); } catch {}
    let host = '';
    try { host = new URL(rawUrl).hostname.replace(/^www\./, ''); } catch {}
    title = /[\u0600-\u06FF]{3,}/.test(name) ? name : `ملف من ${source && /[\u0600-\u06FF]/.test(source) ? source : host || 'مصدر رسمي'}`;
  }
  const now = new Date();
  const month = now.getMonth() + 1;
  const ay = month >= 9 ? now.getFullYear() : now.getFullYear() - 1;
  const current = (ay - 1900) * 10 + (month >= 9 || month === 1 ? 1 : (month <= 6 ? 2 : 3));
  const codes = [...new Set([...`${title} ${rawUrl}`.matchAll(/(?<![0-9])(1[1-9][0-9][123])(?![0-9])/g)].map(m => Number(m[1])))];
  const old = codes.filter(c => c < current);
  if (old.length && !codes.includes(current) && !title.includes('ملف قديم')) title = `${title} (⚠️ ملف قديم لفصل سابق ${old[0]}، وليس الفصل الحالي ${current})`;
  return title.slice(0, 200);
}

export function selectScopedMedia({ query = '', sources = [], newsGroups = [] } = {}) {
  const q = String(query || '');
  const wantsFiles = /(?:ملف|ملفات|وثيقة|وثائق|pdf|word|docx|excel|xlsx|كتاب|كتب|ملخص|ملخصات|امتحان|امتحانات|برنامج\s+الامتحان|أسئلة\s+سنوات|اسئلة\s+سنوات|نموذج|نماذج|دليل|لائحة|تقويم|خطة\s+دراسية|تعميم|استمارة|بحث\s+علمي|مجلة|تحميل|تنزيل|مقرر|مساق)/i.test(q);
  const wantsImages = /(?:صور|صورة|شعار|خريطة|شكل|صورته|صوره|غلاف|photo|image)/i.test(q);
  const wantsLogo = /شعار|لوغو|logo/i.test(q);
  const isFaculty = /(?:دكتور|الدكتور|أستاذ|استاذ|الاستاذ|محاضر|بروفيسور|هيئة\s*التدريس)/i.test(q)
    || (Array.isArray(sources) && sources.some(s => /employeeCvPage\.qou/i.test(String(s?.url || ''))));
  const hasNewsCards = Array.isArray(newsGroups) && newsGroups.some(g => Array.isArray(g?.items) && g.items.length > 0);

  const newsCardImageUrls = new Set();
  if (hasNewsCards) {
    for (const g of newsGroups) {
      for (const item of g?.items || []) {
        for (const m of item?.media || []) {
          if (m?.url) newsCardImageUrls.add(String(m.url));
        }
      }
    }
  }

  const allTokens = normalizeMatchTokens(q);
  const qouBoilerplate = new Set(['جامعه', 'الجامعه', 'القدس', 'المفتوحه', 'qou']);
  const topicTokens = allTokens.filter(t => !qouBoilerplate.has(t));
  const effectiveTokens = topicTokens.length ? topicTokens : allTokens;

  const scoreItem = (title = '', sourceTitle = '', url = '') => {
    const hay = normalizeMatchTokens(`${title} ${sourceTitle}`).join(' ');
    let hits = 0;
    for (const tok of effectiveTokens) {
      if (hay.includes(tok)) hits += 1;
    }
    if (/\.qou\.edu/i.test(url) || /zamayl\.com/i.test(url) || /wikimedia|wikipedia/i.test(url)) hits += 0.5;
    return hits;
  };

  // JISR_CB_FIX3: university image requests use only official university sources, with Arabic captions.
  // JISR_CB_FIX3b: 'القدس' alone is the city (Jerusalem), not the university; and another university's name is not QOU.
  const universityImageRequest = wantsImages && /(?:القدس\s+المفتوحة|qou|جامعتي|جامعتنا|الجامعة|خريج|تخرج|حفل|كلية|فرع)/i.test(q) && !/جامعة\s+(?!القدس\s+المفتوحة)[\u0600-\u06FF]+/i.test(q);
  const isOfficialUniversityMediaUrl = (u = '') => /(?:^https?:\/\/(?:[a-z0-9-]+\.)*qou\.edu(?:[\/:?#]|$))|(?:^https?:\/\/(?:www\.)?facebook\.com\/(?:QouChannel|100057512705344)\b)|(?:^https?:\/\/t\.me\/(?:quo_mm|sa_sh202)\b)|(?:^https?:\/\/(?:www\.)?instagram\.com\/qouchannel\b)|(?:^https?:\/\/(?:www\.)?youtube\.com\/@qouchannel)|(?:^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/qouchannel\b)|qouchannel\.tv/i.test(String(u));
  const arabicCaption = (...opts) => {
    for (const o of opts) { const t = String(o || '').trim(); if (/[\u0600-\u06FF]/.test(t) && t.length >= 4) return t; }
    return '';
  };
  const candidatesImages = [];
  const candidatesFiles = [];
  const seenUrls = new Set();

  for (const s of Array.isArray(sources) ? sources : []) {
    const rawSourceUrl = safeHttpUrl(s?.url);
    const baseMedia = Array.isArray(s?.media) ? s.media : [];
    const mediaList = rawSourceUrl && /\.pdf(?:[?#]|$)/i.test(rawSourceUrl) && !baseMedia.some(m => m?.url === rawSourceUrl)
      ? [{ kind: 'ملف PDF', url: rawSourceUrl, title: s?.title || 'ملف PDF', download: true }, ...baseMedia]
      : baseMedia;
    for (const m of mediaList) {
      const mUrl = safeHttpUrl(m?.url);
      if (!mUrl || seenUrls.has(mUrl)) continue;
      if (LOW_QUALITY_IMAGE_HOST_RE.test(mUrl) || LOW_QUALITY_IMAGE_HOST_RE.test(rawSourceUrl)) continue;
      seenUrls.add(mUrl);
      const kind = String(m?.kind || '');
      const isImg = /صورة|image/i.test(kind) || m?.type === 'image' || /\.(?:jpe?g|png|webp|gif)(?:\?|$)/i.test(mUrl);
      if (isImg) {
        if (!wantsLogo && IMAGE_NOISE_RE.test(mUrl)) continue;
        if (isFaculty && /news|attachedFiles\/img|banner|qou\.edu\/ar\/images/i.test(mUrl) && !/empImgDownloader|wikimedia|wikipedia/i.test(mUrl)) {
          continue;
        }
        const relevance = scoreItem(m?.title || '', s?.title || '', mUrl)
          + (/صورة موثقة|ويكيميديا|YouTube|تيك توك|منصة X/i.test(String(s?.sourceType || '')) ? 0.5 : 0);
        const pageUrl = safeHttpUrl(m?.pageUrl || s?.url) || mUrl;
        if (universityImageRequest && !(isOfficialUniversityMediaUrl(pageUrl) || isOfficialUniversityMediaUrl(rawSourceUrl) || isOfficialUniversityMediaUrl(mUrl))) continue;
        candidatesImages.push({
          url: mUrl,
          imageUrl: mUrl,
          proxyUrl: signedProxyImageUrl(mUrl),
          pageUrl,
          sourceUrl: pageUrl,
          title: stripMarkdownMarkers(arabicCaption(m?.title, s?.title) || (s?.sourceType ? `صورة من ${s.sourceType}` : 'صورة ذات صلة')),
          source: s?.sourceType || s?.title || 'المصدر',
          sourceTitle: s?.title || s?.sourceType || 'المصدر',
          relevance,
          isPortrait: /empImgDownloader|من سيرته الرسمية/i.test(`${mUrl} ${m?.title || ''}`)
        });
      } else {
        const isDoc = m?.download !== false || /\.(?:pdf|docx?|xlsx?|pptx?|zip)(?:\?|$)/i.test(mUrl) || /ملف|كتاب|ملخص|وثيقة/i.test(kind);
        if (!isDoc) continue;
        const relevance = scoreItem(m?.title || '', s?.title || '', mUrl)
          + (/Google PDF|SearXNG|ملف PDF/i.test(String(s?.sourceType || '')) ? 1 : 0);
        const title = stripMarkdownMarkers(m?.title || s?.title || 'ملف مرفق');
        const lowerUrlPath = (() => {
          try { return new URL(mUrl).pathname.toLowerCase(); } catch { return mUrl.toLowerCase().split(/[?#]/)[0]; }
        })();
        const nonPdfExtMatch = lowerUrlPath.match(/\.(docx|doc|xlsx|xls|pptx|ppt|zip|rar|csv|txt)$/i);
        const docExtType = nonPdfExtMatch
          ? ({ docx: 'DOCX', doc: 'DOC', xlsx: 'XLSX', xls: 'XLS', pptx: 'PPTX', ppt: 'PPT', zip: 'ZIP', rar: 'RAR', csv: 'CSV', txt: 'TXT' }[nonPdfExtMatch[1].toLowerCase()] || nonPdfExtMatch[1].toUpperCase())
          : '';
        const isExplicitWordTitle = !nonPdfExtMatch && /(?:^|\b)(?:Microsoft\s+Word|\.docx?)(?:\b|$)/i.test(`${title} ${kind}`) && !/\.pdf(?:[?#]|$)/i.test(mUrl);
        const inferredDocType = docExtType || (isExplicitWordTitle ? 'DOCX' : '');
        const isPdf = !inferredDocType
          && !/zamayl\.com\/(?:courses|files)\/?\?id=/i.test(mUrl)
          && (/\.pdf(?:[?#]|$)/i.test(mUrl) || /ملف\s*pdf/i.test(kind) || m?.isPdf === true || (/file\.zamayl\.com/i.test(mUrl) && !/\.docx?(?:[?#]|$)/i.test(mUrl)));
        // JISR_CB_FIX9: Zamayel files are protected by the host (server fetch gets 403); the student's own browser opens the signed link directly.
        const proxyLinks = (isPdf && !/(?:^|\.)zamayl\.com/i.test(new URL(mUrl).hostname)) ? signedProxyPdfUrls(mUrl, title) : { previewUrl: '', downloadUrl: mUrl };
        candidatesFiles.push({
          url: mUrl,
          title,
          type: isPdf ? 'PDF' : (inferredDocType || kind || 'وثيقة'),
          isPdf,
          previewUrl: proxyLinks.previewUrl,
          downloadUrl: proxyLinks.downloadUrl || mUrl,
          source: s?.sourceType || s?.title || 'وثيقة رسمية',
          sourceUrl: safeHttpUrl(s?.url) || mUrl,
          snippet: stripMarkdownMarkers(s?.content || '').slice(0, 140),
          download: m?.download !== false,
          relevance,
          isZamayl: /zamayl|blob\.core\.windows\.net/i.test(mUrl)
        });
      }
    }
  }

  let selectedImages = [];
  if (hasNewsCards) {
    // Post images are already rendered inside each news card; don't duplicate an 8-photo dump below
    selectedImages = wantsImages
      ? candidatesImages.filter(img => !newsCardImageUrls.has(img.url)).sort((a, b) => b.relevance - a.relevance).slice(0, 3)
      : [];
  } else if (isFaculty) {
    selectedImages = candidatesImages
      .sort((a, b) => (b.isPortrait ? 10 : 0) + b.relevance - ((a.isPortrait ? 10 : 0) + a.relevance))
      .slice(0, 1);
  } else if (wantsImages) {
    selectedImages = candidatesImages
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, 4);
  } else {
    selectedImages = candidatesImages
      .filter(img => img.relevance >= (topicTokens.length ? 1 : 0.5))
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, 2);
  }

  let selectedFiles = [];
  if (wantsFiles) {
    selectedFiles = candidatesFiles
      .filter(f => f.isPdf || f.isZamayl || f.relevance >= 1 || topicTokens.length === 0)
      .sort((a, b) => (b.isPdf ? 4 : 0) + (b.isZamayl ? 3 : 0) + b.relevance - ((a.isPdf ? 4 : 0) + (a.isZamayl ? 3 : 0) + a.relevance))
      .slice(0, 5);
  } else if (topicTokens.length >= 2) {
    // On non-file queries, only keep a file if it directly matches >= 2 topic tokens (max 1)
    selectedFiles = candidatesFiles
      .filter(f => f.relevance >= 2)
      .sort((a, b) => (b.isPdf ? 2 : 0) + b.relevance - ((a.isPdf ? 2 : 0) + a.relevance))
      .slice(0, 1);
  }

  return {
    images: selectedImages.map(({ url, imageUrl, proxyUrl, pageUrl, sourceUrl, title, source, sourceTitle }) => ({
      url, imageUrl, proxyUrl, pageUrl, sourceUrl, title, source, sourceTitle
    })),
    files: selectedFiles.map(({ url, title, type, isPdf, previewUrl, downloadUrl, source, sourceUrl, snippet, download }) => ({
      url, title: fileCardTitle(title, url, source), type, isPdf, previewUrl, downloadUrl, source, sourceUrl, snippet, download
    }))
  };
}

export function buildAssistantUiBundle({
  query = '',
  rawReply = '',
  sources = [],
  newsGroups = [],
  developers = [],
  searchSteps = [],
  model = '',
  thinkingMs = null,
  checkedAt = new Date().toISOString(),
  extra = {}
} = {}) {
  const rawSources = Array.isArray(sources) ? sources : [];
  const mappedSources = rawSources.map((s, idx) => ({
    index: idx + 1,
    title: stripMarkdownMarkers(s.title || s.url),
    url: s.url,
    sourceType: s.sourceType || 'مصدر ويب موثق',
    date: s.date || s.isoDate || '',
    snippet: stripMarkdownMarkers(String(s.content || '')).slice(0, 340),
    content: String(s.content || '').slice(0, 2000),
    media: Array.isArray(s.media) ? s.media : []
  }));

  const normalizedNewsGroups = Array.isArray(newsGroups) ? newsGroups : [];
  const { images, files } = selectScopedMedia({
    query,
    sources: rawSources,
    newsGroups: normalizedNewsGroups
  });

  const replyText = stripMarkdownMarkers(String(rawReply || '').trim());
  const replyHtml = buildRichHtmlFromReply({
    rawText: String(rawReply || '').trim(),
    reply: replyText,
    sources: mappedSources,
    newsGroups: normalizedNewsGroups
  });

  let overviewLines = String(extra?.aiOverview || '').trim();
  if (!overviewLines) {
    if (normalizedNewsGroups.length) {
      const topNews = normalizedNewsGroups
        .flatMap(g => (g?.items || []).slice(0, 3).map(it => {
          const displayDate = formatDisplayDate(it.isoDate || it.date || '');
          return `• ${stripMarkdownMarkers(it.title || '')}${displayDate ? ` (${displayDate})` : ''}`;
        }))
        .slice(0, 8);
      overviewLines = topNews.join('\n') || replyText;
    } else {
      overviewLines = replyText;
    }
  }

  const shouldShowOverview = Boolean(overviewLines && (mappedSources.length || normalizedNewsGroups.length || replyText.length >= 60));
  const aiOverview = shouldShowOverview ? overviewLines : '';
  const aiOverviewHtml = aiOverview
    ? (aiOverview === replyText
      ? replyHtml
      : buildRichHtmlFromReply({ rawText: aiOverview, reply: aiOverview, sources: mappedSources }))
    : '';

  return {
    ...extra,
    aiOverview,
    aiOverviewHtml,
    reply: replyText,
    replyHtml,
    newsGroups: normalizedNewsGroups,
    developers: Array.isArray(developers) ? developers : [],
    model: String(model || '').trim(),
    thinkingMs: Number.isFinite(Number(thinkingMs)) && Number(thinkingMs) > 0 ? Math.round(Number(thinkingMs)) : null,
    sources: mappedSources,
    images,
    files,
    searchSteps: Array.isArray(searchSteps) ? searchSteps : [],
    checkedAt
  };
}
