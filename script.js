(() => {
  // file:// pages have opaque origins, so native hash navigation from an embedded
  // preview can trigger a cross-origin frame warning. Scroll in the current frame
  // without changing its URL hash when the page is opened as a local file.
  document.addEventListener('click', event => {
    if (location.protocol !== 'file:') return;
    const link = event.target.closest?.('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href').slice(1);
    let target = null;
    try { target = document.getElementById(decodeURIComponent(hash)); } catch { /* Ignore invalid hashes. */ }
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });

  const section = document.querySelector('.scroll-story');
  const canvas = document.querySelector('.story-frame');
  const context = canvas.getContext('2d', { alpha: false, desynchronized: true });
  const totalFrames = 300;
  const firstVisibleFrame = 1;
  const frameRunThrough = 0.9;
  let targetFrame = firstVisibleFrame;
  let paintedFrame = 0;
  let queued = false;
  const imagePath = n => `scroll_3d_4k/scroll_3d_4k/frames_webp/frame_${String(n).padStart(4, '0')}.webp`;
  const decoded = new Map();
  const loading = new Map();

  function resizeCanvas() {
    const scale = Math.min(devicePixelRatio || 1, 1.5, 1920 / innerWidth, 1080 / innerHeight);
    canvas.width = Math.max(1, Math.round(innerWidth * scale));
    canvas.height = Math.max(1, Math.round(innerHeight * scale));
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    paintedFrame = 0;
    drawClosestFrame();
  }

  function drawImage(image, frameNumber) {
    const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    paintedFrame = frameNumber;
  }

  function drawClosestFrame() {
    if (!decoded.size) return;
    let nearest = null;
    for (const [number, image] of decoded) {
      if (!nearest || Math.abs(number - targetFrame) < Math.abs(nearest.number - targetFrame)) nearest = { number, image };
    }
    if (nearest && nearest.number !== paintedFrame) drawImage(nearest.image, nearest.number);
  }

  function trimDecodedFrames() {
    const keep = [...decoded.keys()]
      .sort((a, b) => Math.abs(a - targetFrame) - Math.abs(b - targetFrame))
      .slice(0, 9);
    const keepSet = new Set(keep);
    for (const number of decoded.keys()) if (!keepSet.has(number)) decoded.delete(number);
  }

  function loadFrame(n) {
    if (n < firstVisibleFrame || n > totalFrames || decoded.has(n) || loading.has(n)) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      loading.delete(n);
      decoded.set(n, img);
      trimDecodedFrames();
      drawClosestFrame();
    };
    img.onerror = () => loading.delete(n);
    loading.set(n, img);
    img.src = imagePath(n);
  }

  function updateStory() {
    const box = section.getBoundingClientRect();
    const length = Math.max(1, section.offsetHeight - innerHeight);
    const passed = Math.min(length, Math.max(0, -box.top));
    const p = passed / length;
    const frameProgress = Math.min(1, p / frameRunThrough);
    const target = Math.round(firstVisibleFrame + frameProgress * (totalFrames - firstVisibleFrame));
    if (target !== targetFrame) {
      targetFrame = target;
      drawClosestFrame();
      loadFrame(targetFrame);
      for (let step = 1; step <= 8; step++) loadFrame(targetFrame + step);
      for (let step = 1; step <= 2; step++) loadFrame(targetFrame - step);
    }
    queued = false;
  }
  function requestStoryUpdate() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(updateStory);
    }
  }
  resizeCanvas();
  for (let step = 0; step <= 8; step++) loadFrame(firstVisibleFrame + step);
  addEventListener('scroll', requestStoryUpdate, { passive: true });
  addEventListener('resize', () => { resizeCanvas(); requestStoryUpdate(); }, { passive: true });
  updateStory();


  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    const id = decodeURIComponent(link.getAttribute('href').slice(1));
    const destination = document.getElementById(id);
    if (!destination) return;
    event.preventDefault();
    destination.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start'
    });
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  const revealItems = document.querySelectorAll('.intro-content, .stats-row, .section-heading, .op-card, .community-card, .partners-inner, .join-box');
  revealItems.forEach(node => node.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12 });
    revealItems.forEach(node => observer.observe(node));
  } else revealItems.forEach(node => node.classList.add('visible'));

  const assistantLauncher = document.querySelector('.career-launcher');
  const assistantPanel = document.querySelector('.career-assistant');
  const assistantClose = document.querySelector('.career-close');
  const assistantForm = document.querySelector('.career-composer');
  const assistantInput = document.querySelector('#career-input');
  const assistantSend = document.querySelector('.career-send');
  const assistantMic = document.querySelector('.career-mic');
  const assistantFile = document.querySelector('#career-file');
  const assistantFileStatus = document.querySelector('.career-file-status');
  const assistantMessages = document.querySelector('.career-messages');
  const conversation = [];
  let pendingAttachment = null;
  let recognition = null;

  function setAssistantOpen(open) {
    assistantPanel.hidden = !open;
    assistantLauncher.setAttribute('aria-expanded', String(open));
    if (open) assistantInput.focus();
  }
  function formatChatContent(content) {
    if (!content) return '';
    const escaped = String(content)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const withoutAsterisks = escaped.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*\*/g, '');
    const withMdLinks = withoutAsterisks.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="chat-link">$1 ↗</a>');
    return withMdLinks.replace(/(^|[\s\n(])(https?:\/\/[^\s<)]+)/g, (match, prefix, url) => {
      const trailing = url.match(/[.,،:;!?)]+$/);
      const cleanUrl = trailing ? url.slice(0, -trailing[0].length) : url;
      const punct = trailing ? trailing[0] : '';
      return `${prefix}<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" class="chat-link">${cleanUrl} ↗</a>${punct}`;
    });
  }
  function appendMessage(role, content, label = '') {
    const article = document.createElement('article');
    article.className = `career-message ${role === 'user' ? 'user-message' : 'assistant-message'}`;
    if (label) {
      const name = document.createElement('span');
      name.className = 'message-name';
      name.textContent = label;
      article.append(name);
    }
    const paragraph = document.createElement('p');
    if (role === 'assistant') {
      paragraph.innerHTML = formatChatContent(content);
    } else {
      paragraph.textContent = content;
    }
    article.append(paragraph);
    assistantMessages.append(article);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
    return article;
  }
  function appendSources(sources) {
    if (!Array.isArray(sources) || !sources.length) return;
    const list = document.createElement('div');
    list.className = 'career-sources';
    const heading = document.createElement('strong');
    heading.textContent = 'مصادر الوظائف';
    list.append(heading);
    sources.forEach(source => {
      try {
        const url = new URL(source.url);
        if (!['http:', 'https:'].includes(url.protocol)) return;
        const link = document.createElement('a');
        link.href = url.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = `${source.title || 'إعلان وظيفة'} ↗`;
        list.append(link);
      } catch { /* Ignore malformed source URLs. */ }
    });
    if (list.querySelector('a')) {
      assistantMessages.append(list);
      assistantMessages.scrollTop = assistantMessages.scrollHeight;
    }
  }
  assistantLauncher.addEventListener('click', () => setAssistantOpen(assistantPanel.hidden));
  assistantClose.addEventListener('click', () => setAssistantOpen(false));
  assistantInput.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      assistantForm.requestSubmit(assistantSend);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !assistantPanel.hidden) {
      setAssistantOpen(false);
      assistantLauncher.focus();
    }
  });
  document.querySelectorAll('.career-suggestions [data-prompt]').forEach(button => {
    button.addEventListener('click', () => {
      assistantInput.value = button.dataset.prompt;
      assistantInput.focus();
    });
  });
  async function extractDocumentText(file) {
    if (file.size > 8 * 1024 * 1024) throw new Error('حجم الملف أكبر من 8 ميغابايت. اختر نسخة أصغر.');
    const extension = file.name.split('.').pop().toLowerCase();
    let text = '';
    if (extension === 'pdf' || file.type === 'application/pdf') {
      if (!window.pdfjsLib) throw new Error('تعذر تحميل قارئ PDF. تحقق من اتصال الإنترنت ثم حاول مجددًا.');
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
      const pages = [];
      for (let pageNumber = 1; pageNumber <= pdf.numPages && pages.join('\n').length < 9_000; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        pages.push(content.items.map(item => item.str || '').join(' '));
      }
      text = pages.join('\n');
    } else if (extension === 'docx') {
      if (!window.mammoth) throw new Error('تعذر تحميل قارئ Word. تحقق من اتصال الإنترنت ثم حاول مجددًا.');
      const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      text = result.value || '';
    } else {
      throw new Error('الملفات المدعومة هي PDF وWord بصيغة DOCX.');
    }
    text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ').trim();
    if (text.length < 30) throw new Error('لم أجد نصًا قابلًا للقراءة. قد يكون PDF صورة ممسوحة ضوئيًا؛ جرّب نسخة نصية أو DOCX.');
    return text.slice(0, 9_000);
  }
  assistantFile.addEventListener('change', async () => {
    const file = assistantFile.files?.[0];
    pendingAttachment = null;
    if (!file) { assistantFileStatus.textContent = ''; return; }
    assistantFileStatus.textContent = `جارٍ قراءة ${file.name}…`;
    assistantFile.disabled = true;
    try {
      pendingAttachment = { name: file.name, text: await extractDocumentText(file) };
      assistantFileStatus.textContent = `تم إرفاق ${file.name}`;
      assistantInput.focus();
    } catch (error) {
      assistantFileStatus.textContent = error.message;
      assistantFile.value = '';
    } finally {
      assistantFile.disabled = false;
    }
  });
  assistantMic.addEventListener('click', () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      appendMessage('assistant', 'الإملاء الصوتي غير مدعوم في هذا المتصفح. جرّب Chrome أو Edge وحدّث الصفحة عبر اتصال آمن.', 'مساعد جسر');
      return;
    }
    if (recognition) { recognition.stop(); return; }
    recognition = new SpeechRecognition();
    recognition.lang = 'ar';
    recognition.interimResults = true;
    recognition.continuous = false;
    const startText = assistantInput.value.trim();
    let finalTranscript = '';
    assistantMic.classList.add('recording');
    assistantMic.setAttribute('aria-label', 'إيقاف الإملاء الصوتي');
    try { recognition.start(); } catch {
      recognition = null;
      assistantMic.classList.remove('recording');
      assistantMic.setAttribute('aria-label', 'ابدأ الإملاء الصوتي');
    }
    recognition && (recognition.onresult = event => {
      let interimText = '';
      for (let index = event.resultIndex; index < event.results.length; index++) {
        const result = event.results[index];
        if (result.isFinal) finalTranscript += `${result[0].transcript} `;
        else interimText += result[0].transcript;
      }
      assistantInput.value = [startText, finalTranscript.trim(), interimText].filter(Boolean).join(' ').slice(0, 4_000);
    });
    if (recognition) recognition.onerror = event => {
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        if (location.protocol === 'file:' && event.error === 'not-allowed') {
          appendMessage('assistant', 'يتطلب الميكروفون تشغيل الموقع عبر localhost للسماح بإذن الصوت. يمكنك تشغيل «تشغيل-الموقع-محليًا.cmd» أو كتابة السؤال مباشرة.', 'مساعد جسر');
        } else {
          appendMessage('assistant', 'لم أتمكن من سماع الصوت. تحقق من إذن الميكروفون وحاول مرة أخرى.', 'مساعد جسر');
        }
      }
    };
    if (recognition) recognition.onend = () => {
      assistantMic.classList.remove('recording');
      assistantMic.setAttribute('aria-label', 'ابدأ الإملاء الصوتي');
      recognition = null;
      assistantInput.focus();
    };
  });

  assistantForm.addEventListener('submit', async event => {
    event.preventDefault();
    const message = assistantInput.value.trim();
    if ((!message && !pendingAttachment) || assistantSend.disabled) return;

    const attachment = pendingAttachment;
    const requestMessage = attachment
      ? `${message || 'حلل الملف المرفق وساعدني في الخطوة المهنية المناسبة.'}\n\n[محتوى الملف: ${attachment.name}]\n${attachment.text}`
      : message;
    const visibleMessage = [message, attachment ? `📎 ${attachment.name}` : ''].filter(Boolean).join('\n');
    conversation.push({ role: 'user', content: requestMessage });
    appendMessage('user', visibleMessage);
    assistantInput.value = '';
    pendingAttachment = null;
    assistantFile.value = '';
    assistantFileStatus.textContent = '';
    assistantSend.disabled = true;
    assistantSend.textContent = '…';
    const pending = appendMessage('assistant', 'أراجع طلبك الآن…', 'مساعد جسر');

    try {
      if (location.protocol === 'file:') throw new Error('شغّل الموقع عبر الخادم المحلي لتفعيل المساعد.');
      const response = await fetch('/api/career-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation.slice(-6) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.reply) throw new Error(data.error || 'تعذر الحصول على رد من المساعد الذكي.');      pending.querySelector('p').innerHTML = formatChatContent(data.reply);
      appendSources(data.sources);
      conversation.push({ role: 'assistant', content: data.reply });
    } catch (error) {
      pending.querySelector('p').textContent = error.message || 'تعذر الاتصال الآن. حاول مرة أخرى.';
    } finally {
      assistantSend.disabled = false;
      assistantSend.textContent = '↑';
      assistantMessages.scrollTop = assistantMessages.scrollHeight;
      assistantInput.focus();
    }
  });
})();
