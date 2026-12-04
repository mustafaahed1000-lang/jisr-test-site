const form = document.querySelector('#chatForm');
const input = document.querySelector('#prompt');
const messagesEl = document.querySelector('#messages');
const sendBtn = document.querySelector('#sendBtn');
const stopBtn = document.querySelector('#stopBtn');
const clearBtn = document.querySelector('#clearBtn');
const systemPromptEl = document.querySelector('#systemPrompt');
const modelTag = document.querySelector('#modelTag');
const enableSearchToggle = document.querySelector('#enableSearchToggle');

const defaultPrompt = 'أنت محرك بحث ومساعد معرفي ذكي ودقيق جداً. اعتمد على نتائج البحث الحية المرفقة لتقديم «نبذة باستخدام الذكاء الاصطناعي» متبوعة بشرح تفصيلي موثق بأرقام المصادر [1]، [2] والروابط والملفات. أجب بالعربية الفصحى الواضحة والسليمة.';

let history = [];
let activeController = null;

const savedPrompt = localStorage.getItem('jisr.experimental.v2.systemPrompt');
systemPromptEl.value = savedPrompt || defaultPrompt;
systemPromptEl.addEventListener('input', () => {
  localStorage.setItem('jisr.experimental.v2.systemPrompt', systemPromptEl.value);
});

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTextWithCitations(text, sources = []) {
  const sourceMap = new Map((sources || []).map(s => [Number(s.index), s]));
  const escaped = escapeHtml(text);
  return escaped.replace(/\[(\d{1,2})\]/g, (match, numStr) => {
    const idx = Number(numStr);
    const src = sourceMap.get(idx);
    if (!src?.url) return match;
    return `<a class="cite-badge" href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(src.title)}">[${idx}]</a>`;
  });
}

function addUserMessage(text) {
  messagesEl.querySelector('.empty')?.remove();
  const article = document.createElement('article');
  article.className = 'message user';
  article.textContent = text;
  messagesEl.append(article);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return article;
}

function addPendingAssistantMessage(text) {
  messagesEl.querySelector('.empty')?.remove();
  const article = document.createElement('article');
  article.className = 'message assistant';
  article.textContent = text;
  messagesEl.append(article);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return article;
}

const lbEl = document.querySelector('#expLightbox');
const lbImg = document.querySelector('#expLightboxImg');
const lbCaption = document.querySelector('#expLightboxCaption');
const lbLink = document.querySelector('#expLightboxLink');
const lbClose = document.querySelector('#expLightboxClose');

function openExpLightbox(src, title = '', linkUrl = '') {
  if (!lbEl || !lbImg || !src) return;
  lbImg.src = src;
  if (lbCaption) lbCaption.textContent = title || 'صورة';
  if (lbLink) lbLink.href = linkUrl || src;
  lbEl.hidden = false;
}
if (lbClose) lbClose.addEventListener('click', () => { lbEl.hidden = true; lbImg.src = ''; });
if (lbEl) lbEl.addEventListener('click', e => { if (e.target === lbEl) { lbEl.hidden = true; lbImg.src = ''; } });

function renderAnswerHtml(container, html, text, sources = []) {
  if (window.JisrRichAnswer) {
    window.JisrRichAnswer.renderInto(container, {
      html,
      text,
      sources,
      onOpenLightbox: openExpLightbox
    });
    return;
  }
  container.innerHTML = formatTextWithCitations(text, sources);
}

function renderAssistantBundle(container, data) {
  container.replaceChildren();
  const sources = Array.isArray(data.sources) ? data.sources : [];
  const images = Array.isArray(data.images) ? data.images : [];
  const files = Array.isArray(data.files) ? data.files : [];
  const searchSteps = Array.isArray(data.searchSteps) ? data.searchSteps : [];
  const hasRichNews = Array.isArray(data.newsGroups) && data.newsGroups.some(g => Array.isArray(g?.items) && g.items.length);

  // 0. Thinking Duration & Active Model Pill
  const thinkingSec = Number.isFinite(Number(data.thinkingMs)) && Number(data.thinkingMs) > 0
    ? (Number(data.thinkingMs) / 1000).toFixed(1)
    : (Number.isFinite(Number(data._clientElapsedSec)) ? Number(data._clientElapsedSec).toFixed(1) : '');
  if (thinkingSec || data.model) {
    const bar = document.createElement('div');
    bar.className = 'thinking-bar';
    const shortModel = String(data.model || '').split('/').pop();
    bar.innerHTML = `${thinkingSec ? `<span class="thinking-pill">⏱️ استغرق التفكير ${escapeHtml(thinkingSec)} ثانية</span>` : ''}${shortModel ? `<span class="model-pill">${escapeHtml(shortModel)}</span>` : ''}`;
    container.append(bar);
  }

  // 1. Search Steps Trace
  if (searchSteps.length) {
    const details = document.createElement('details');
    details.className = 'search-steps';
    const summary = document.createElement('summary');
    const parts = [`${sources.length} مصادر`];
    if (images.length) parts.push(`${images.length} صور`);
    if (files.length) parts.push(`${files.length} ملفات`);
    summary.textContent = `🔍 خطوات البحث الحي (${parts.join(' · ')})`;
    details.append(summary);
    const ul = document.createElement('ul');
    for (const step of searchSteps) {
      const li = document.createElement('li');
      li.textContent = step;
      ul.append(li);
    }
    details.append(ul);
    container.append(details);
  }

  // 2. AI Overview Card (نبذة باستخدام الذكاء الاصطناعي — always shown when summary exists)
  if (data.aiOverview && data.aiOverview.trim()) {
    const card = document.createElement('div');
    card.className = 'ai-overview-card';

    const header = document.createElement('div');
    header.className = 'ai-overview-header';
    header.innerHTML = `
      <div class="ai-overview-title">✨ نبذة باستخدام الذكاء الاصطناعي</div>
      <div class="ai-overview-sub">ملخص ذكي موثق من ${sources.length} مصادر حية</div>
    `;

    const body = document.createElement('div');
    body.className = 'ai-overview-body';
    renderAnswerHtml(body, data.aiOverviewHtml || '', data.aiOverview, sources);

    card.append(header, body);
    container.append(card);
  }

  // 3. Detailed Structured HTML Answer Body
  if ((data.replyHtml && data.replyHtml.trim()) || (data.reply && data.reply.trim() && (hasRichNews || !data.aiOverview || data.reply.trim() !== (data.aiOverview || '').trim()))) {
    const replyDiv = document.createElement('div');
    replyDiv.className = 'reply-body';
    renderAnswerHtml(replyDiv, data.replyHtml || '', data.reply || '', sources);
    container.append(replyDiv);
  }

  // 4. Scoped Images Gallery
  if (images.length) {
    const sec = document.createElement('div');
    sec.className = 'bundle-section';
    const heading = document.createElement('div');
    heading.className = 'bundle-heading';
    heading.textContent = `🖼️ الصور ذات الصلة (${images.length})`;

    const grid = document.createElement('div');
    grid.className = 'images-grid';
    for (const img of images) {
      const imgSrc = img.imageUrl || img.url;
      if (!imgSrc) continue;
      const displaySrc = img.proxyUrl || (window.JisrRichAnswer?.proxiedImageUrl
        ? window.JisrRichAnswer.proxiedImageUrl(imgSrc)
        : imgSrc);
      const fallbackSrc = displaySrc === img.proxyUrl ? imgSrc : (img.proxyUrl || imgSrc);
      const a = document.createElement('a');
      a.className = 'image-card';
      a.href = img.pageUrl || img.sourceUrl || imgSrc;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.addEventListener('click', ev => {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
        ev.preventDefault();
        openExpLightbox(displaySrc || imgSrc, img.title || 'صورة', img.pageUrl || img.sourceUrl || imgSrc);
      });

      const imageEl = document.createElement('img');
      imageEl.src = displaySrc || imgSrc;
      imageEl.alt = img.title || 'صورة';
      imageEl.loading = 'lazy';
      imageEl.referrerPolicy = 'no-referrer';
      let triedFallback = false;
      imageEl.onerror = () => {
        if (!triedFallback && fallbackSrc && imageEl.src !== fallbackSrc) {
          triedFallback = true;
          imageEl.src = fallbackSrc;
          return;
        }
        a.remove();
      };

      const cap = document.createElement('div');
      cap.className = 'image-card-caption';
      cap.textContent = img.title || 'صورة ذات صلة';

      const src = document.createElement('div');
      src.className = 'image-card-source';
      src.textContent = img.source || img.sourceTitle || '';

      a.append(imageEl, cap, src);
      grid.append(a);
    }
    if (grid.childElementCount) {
      sec.append(heading, grid);
      container.append(sec);
    }
  }

  // 5. Scoped PDF Files & Official Documents
  if (files.length) {
    const sec = document.createElement('div');
    sec.className = 'bundle-section';
    const heading = document.createElement('div');
    heading.className = 'bundle-heading';
    heading.textContent = `📄 الملفات والوثائق ذات الصلة (${files.length})`;

    const grid = document.createElement('div');
    grid.className = 'files-grid';
    for (const file of files) {
      const a = document.createElement('a');
      a.className = 'file-card';
      a.href = file.downloadUrl || file.url;
      if (file.downloadUrl && String(file.downloadUrl).startsWith('/api/proxy-file')) {
        a.setAttribute('download', '');
      } else {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }

      const top = document.createElement('div');
      top.innerHTML = `<span class="file-badge">${escapeHtml(file.type || 'PDF')} · ${escapeHtml(file.source || file.sourceTitle || 'وثيقة')}</span>`;

      const title = document.createElement('div');
      title.className = 'file-title';
      title.style.color = '#60a5fa';
      title.textContent = file.title || 'ملف PDF';

      const snippet = document.createElement('div');
      snippet.className = 'file-snippet';
      snippet.textContent = file.snippet || '';

      const action = document.createElement('div');
      action.className = 'file-action';
      action.style.color = '#60a5fa';
      action.textContent = '📥 فتح / تنزيل الملف ↗';

      a.append(top, title, snippet, action);
      grid.append(a);
    }
    sec.append(heading, grid);
    container.append(sec);
  }

  // 6. Verified Web Sources & Links
  if (sources.length) {
    const sec = document.createElement('div');
    sec.className = 'bundle-section';
    const heading = document.createElement('div');
    heading.className = 'bundle-heading';
    heading.textContent = `🌐 المصادر والروابط الموثقة (${sources.length})`;

    const grid = document.createElement('div');
    grid.className = 'sources-grid';
    for (const src of sources) {
      const a = document.createElement('a');
      a.className = 'source-card';
      a.href = src.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';

      const top = document.createElement('div');
      top.className = 'source-top';
      top.innerHTML = `
        <span class="source-num">[${escapeHtml(src.index)}]</span>
        <span>${escapeHtml(src.domain || src.sourceType || '')}</span>
      `;

      const title = document.createElement('div');
      title.className = 'source-title';
      title.textContent = src.title;

      const snippet = document.createElement('div');
      snippet.className = 'source-snippet';
      snippet.textContent = src.snippet || '';

      a.append(top, title, snippet);
      grid.append(a);
    }
    sec.append(heading, grid);
    container.append(sec);
  }

  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function bindQuickChips() {
  document.querySelectorAll('.chip[data-q]').forEach(btn => {
    btn.addEventListener('click', () => {
      input.value = btn.getAttribute('data-q') || '';
      form.requestSubmit();
    });
  });
}
bindQuickChips();

function resetChat() {
  activeController?.abort();
  activeController = null;
  history = [];
  messagesEl.replaceChildren();
  const empty = document.createElement('div');
  empty.className = 'empty';
  empty.innerHTML = `
    <strong>ابحث عن أي معلومة، جامعة، شخصية، صور، أو ملفات PDF</strong>
    سيقوم الذكاء الاصطناعي بالبحث في الويب والموسوعات والأخبار والوثائق المفتوحة وتوليد «نبذة باستخدام الذكاء الاصطناعي» مدعومة بالروابط والصور والملفات.
    <div class="quick-chips">
      <button type="button" class="chip" data-q="أعطني معلومات شاملة وصور وملفات PDF عن جامعة القدس المفتوحة">جامعة القدس المفتوحة + ملفات وصور</button>
      <button type="button" class="chip" data-q="مين مؤسس جامعة فلسطين التقنية خضوري وما تاريخ نشأتها؟">مؤسس وتاريخ جامعة خضوري</button>
      <button type="button" class="chip" data-q="مين مؤسس جامعة بوليتكنك فلسطين في الخليل ومتى تأسست؟">مؤسس جامعة بوليتكنك فلسطين</button>
      <button type="button" class="chip" data-q="ما هي أحدث أخبار جامعة القدس المفتوحة ومشاريعها؟">أحدث أخبار جامعة القدس المفتوحة</button>
    </div>
  `;
  messagesEl.append(empty);
  bindQuickChips();
  sendBtn.disabled = false;
  sendBtn.textContent = 'بحث وإرسال';
  stopBtn.style.display = 'none';
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text || activeController) return;

  history.push({ role: 'user', content: text });
  addUserMessage(text);
  input.value = '';
  sendBtn.disabled = true;
  sendBtn.textContent = 'يبحث ويحلل…';
  stopBtn.style.display = 'inline-block';

  activeController = new AbortController();
  const controller = activeController;
  const searchActive = enableSearchToggle ? enableSearchToggle.checked : true;
  const pending = addPendingAssistantMessage(
    searchActive
      ? '🔍 جاري البحث الحي والتفكير العميق: 0.0 ثانية…'
      : '⏱️ جاري التفكير: 0.0 ثانية…'
  );
  const reqStartedAt = performance.now();
  const pendingTimer = setInterval(() => {
    const elapsed = ((performance.now() - reqStartedAt) / 1000).toFixed(1);
    pending.textContent = searchActive
      ? `🔍 جاري البحث الحي والتفكير العميق: ${elapsed} ثانية…`
      : `⏱️ جاري التفكير: ${elapsed} ثانية…`;
  }, 150);

  try {
    const response = await fetch('/api/experimental-chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        messages: history,
        systemPrompt: systemPromptEl.value,
        enableSearch: searchActive
      }),
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    clearInterval(pendingTimer);
    if (!response.ok) {
      throw new Error(data.error || `تعذر إكمال الطلب (${response.status}).`);
    }
    data._clientElapsedSec = (performance.now() - reqStartedAt) / 1000;
    history.push({ role: 'assistant', content: data.reply || data.aiOverview || '' });
    renderAssistantBundle(pending, data);
    if (data.model) modelTag.textContent = data.model;
  } catch (error) {
    clearInterval(pendingTimer);
    if (error.name === 'AbortError') {
      pending.remove();
      if (history.at(-1)?.role === 'user') history.pop();
    } else {
      pending.classList.add('error');
      pending.textContent = error.message || 'تعذر الاتصال بالنموذج.';
      history.pop();
    }
  } finally {
    if (activeController === controller) activeController = null;
    sendBtn.disabled = false;
    sendBtn.textContent = 'بحث وإرسال';
    stopBtn.style.display = 'none';
    input.focus();
  }
});

stopBtn.addEventListener('click', () => activeController?.abort());
clearBtn.addEventListener('click', resetChat);
input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});
