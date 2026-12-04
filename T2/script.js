(() => {
  const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const section = $('.scroll-story'), canvas = $('.story-frame'), ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
  const TOTAL = 300;
  const START = 30; // أول إطار يظهر منه المشهد (الإطارات الأولى سوداء). غيّر الرقم حتى يختفي الغباش.
  const decoded = new Map(), loading = new Map(), queuedFrames = new Set();
  const MAX_PARALLEL_FRAMES = 6;
  const PREFETCH_AHEAD = 18;
  const PREFETCH_BEHIND = 3;
  // قياس سرعة التمرير ومعدل وصول الإطارات؛ عندما تتجاوز السرعة التسليم نطلب الإطارات
  // حيث سيكون الموضع عند وصولها (rendezvous) بخطى متباعدة، فلا يتجمد المشهد خلف الموضع.
  let velEma = 0, rateEma = 0, latEma = 1500, lastUpdT = 0, lastUpdTarget = START;
  const stride = () => Math.max(1, Math.round(velEma / Math.max(1, rateEma)));
  let pressureOn = false, reversedAt = 0;
  const settling = () => performance.now() - reversedAt < 800; // مهلة استقرار بعد عكس الاتجاه
  const underPressure = () => {
    if (settling()) { pressureOn = false; return false; }
    if (!pressureOn && velEma > 5 && velEma > rateEma * 1.5) pressureOn = true;
    else if (pressureOn && (velEma < 4 || velEma < rateEma * 1.1)) pressureOn = false;
    return pressureOn;
  };
  // نافذة الاحتفاظ بالإطارات المفكوكة: متحيزة لاتجاه التمرير، وأصغر على الأجهزة ضعيفة الذاكرة.
  const lowMemory = navigator.deviceMemory ? navigator.deviceMemory <= 4 : /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const KEEP_AHEAD = lowMemory ? 10 : 20;
  const KEEP_BEHIND = lowMemory ? 4 : 8;
  const KEEP_MAX = lowMemory ? 14 : 28;
  let target = START, painted = 0, queued = false, scrollDirection = 1;

  const draw = () => {
    if (!decoded.size) return;
    const n = [...decoded.keys()].reduce((a, b) => Math.abs(b - target) < Math.abs(a - target) ? b : a);
    if (n === painted) return;
    const img = decoded.get(n), s = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    painted = n;
    window.__painted = n;
    canvas.classList.add('ready');
  };
  const resize = () => {
    const s = Math.min(devicePixelRatio || 1, 1.5, 1920 / innerWidth, 1080 / innerHeight);
    canvas.width = Math.max(1, Math.round(innerWidth * s));
    canvas.height = Math.max(1, Math.round(innerHeight * s));
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    painted = 0;
    draw();
  };
  const pumpFrameQueue = () => {
    while (loading.size < MAX_PARALLEL_FRAMES && queuedFrames.size) {
      // أولوية لما أمام موضع التمرير؛ تحت الضغط: الأقرب لنقطة اللقاء المتوقعة أولًا.
      const rendezvous = target + scrollDirection * Math.min(70, Math.round(velEma * (latEma / 1000)));
      const prio = n => settling() ? Math.abs(n - target)
        : underPressure() ? Math.abs(n - rendezvous)
        : ((n - target) * scrollDirection < -2 ? 1000 - (n - target) * scrollDirection : Math.abs(n - target));
      const n = [...queuedFrames].reduce((a, b) => prio(a) <= prio(b) ? a : b);
      queuedFrames.delete(n);
      if (decoded.has(n) || loading.has(n)) continue;

      const img = new Image();
      img.decoding = 'async';
      img.__t0 = performance.now();
      loading.set(n, img);
      img.onload = () => {
        if (loading.get(n) !== img) return;
        loading.delete(n);
        const now = performance.now();
        latEma = latEma * 0.7 + (now - img.__t0) * 0.3;
        if (window.__lastLoadT) rateEma = rateEma * 0.8 + (1000 / Math.max(1, now - window.__lastLoadT)) * 0.2;
        window.__lastLoadT = now;
        decoded.set(n, img);
        evictDecoded();
        draw();
        pumpFrameQueue();
        preloadKick();
      };
      img.onerror = () => {
        if (loading.get(n) !== img) return;
        loading.delete(n);
        pumpFrameQueue();
      };
      img.src = `scroll_3d_4k/scroll_3d_4k/frames_webp/frame_${String(n).padStart(4, '0')}.webp`;
    }
  };
  // الاحتفاظ بأقرب KEEP_MAX إطارًا مفكوكًا للموضع؛ القرب يتتبع مكان وصول التحميلات فعلًا
  // (الشبكة البطيئة تجعل الإطارات تصل متأخرة عن الموضع، فلا تصلح نافذة ثابتة حوله).
  const evictDecoded = () => {
    if (decoded.size <= KEEP_MAX) return;
    [...decoded.keys()].sort((a, b) => Math.abs(a - target) - Math.abs(b - target))
      .slice(KEEP_MAX).forEach(k => { if (k !== painted) decoded.delete(k); });
  };

  // تحميل خامل لكل الإطارات بعد اكتمال الصفحة؛ يتوقف فورًا عند أي طلب تمرير.
  let preloadCursor = START, preloadActive = false;
  const preloadKick = () => {
    if (preloadActive || document.hidden || preloadCursor > TOTAL) return;
    if (queuedFrames.size || loading.size) return; // الأولوية دومًا لموضع التمرير
    preloadActive = true;
    const step = () => {
      if (document.hidden || queuedFrames.size || loading.size) { preloadActive = false; return; }
      if (preloadCursor > TOTAL) { preloadActive = false; return; }
      const n = preloadCursor++;
      if (decoded.has(n) || loading.has(n)) { step(); return; }
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { decoded.set(n, img); evictDecoded(); if (target === START && painted === 0) draw(); setTimeout(step, 40); };
      img.onerror = () => setTimeout(step, 300);
      img.src = `scroll_3d_4k/scroll_3d_4k/frames_webp/frame_${String(n).padStart(4, '0')}.webp`;
    };
    step();
  };
  addEventListener('load', () => setTimeout(preloadKick, 1200), { once: true });
  window.__st = () => ({ dec: decoded.size, load: loading.size, q: queuedFrames.size, painted, target, vel: velEma|0, rate: rateEma.toFixed(1), K: stride() });

  const requestFrames = (center, ahead = PREFETCH_AHEAD, behind = PREFETCH_BEHIND, direction = 1) => {
    const desired = new Set();
    if (settling()) {
      for (let offset = -behind - 4; offset <= ahead - 8; offset++) {
        const n = center + offset * direction;
        if (n >= START && n <= TOTAL) desired.add(n);
      }
    } else if (underPressure()) {
      const K = stride(), rdv = center + direction * Math.min(70, Math.round(velEma * (latEma / 1000)));
      for (let n = Math.max(START, rdv - 10); n <= Math.min(TOTAL, rdv + 16); n++) {
        if (((n - START) % K) === 0 || Math.abs(n - center) <= 2) desired.add(n);
      }
      for (let offset = -behind; offset <= 2; offset++) {
        const n = center + offset * direction;
        if (n >= START && n <= TOTAL) desired.add(n);
      }
    } else {
      for (let offset = -behind; offset <= ahead; offset++) {
        const n = center + offset * direction;
        if (n >= START && n <= TOTAL) desired.add(n);
      }
    }

    queuedFrames.forEach(n => { if (!desired.has(n)) queuedFrames.delete(n); });
    // Let in-flight image requests finish and enter the browser cache. Aborting
    // them on every scroll event caused repeated network requests and visible
    // stalls, especially on the public server and mobile connections.
    desired.forEach(n => { if (!decoded.has(n) && !loading.has(n)) queuedFrames.add(n); });
    pumpFrameQueue();
  };
  const update = () => {
    const len = Math.max(1, section.offsetHeight - innerHeight);
    const p = Math.min(len, Math.max(0, -section.getBoundingClientRect().top)) / len;
    const t = Math.round(START + Math.min(1, p / 0.9) * (TOTAL - START));
    if (t !== target) {
      const now = performance.now();
      if (lastUpdT) velEma = velEma * 0.7 + (Math.abs(t - lastUpdTarget) / (Math.max(16, now - lastUpdT) / 1000)) * 0.3;
      lastUpdT = now; lastUpdTarget = t;
      const dir = t > target ? 1 : -1;
      if (dir !== scrollDirection) { velEma *= 0.3; reversedAt = now; } // عند عكس الاتجاه: خفّض التقدير وابدأ مهلة الاستقرار
      scrollDirection = dir;
      target = t;
      draw();
      if (dbg) dbg.textContent = 'frame ' + t;
      requestFrames(t, PREFETCH_AHEAD, PREFETCH_BEHIND, scrollDirection);
    }
    queued = false;
  };
  const dbg = /debug/.test(location.search) && document.body.appendChild(Object.assign(document.createElement('div'), { textContent: 'frame ' + START, style: 'position:fixed;z-index:99;top:70px;left:10px;padding:6px 10px;background:#000c;color:#fff;font:14px monospace' }));
  const requestUpdate = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  resize();
  requestFrames(START, 8, 0);
  // clicking the scroll cue jumps straight past the long intro scene (manual scrolling is unchanged)
  const cue = $('.scroll-cue');
  if (cue) {
    cue.setAttribute('role', 'button'); cue.setAttribute('tabindex', '0'); cue.style.cursor = 'pointer'; cue.style.pointerEvents = 'auto';
    const jump = () => { const t = document.getElementById('home'); if (t) { history.replaceState(null, '', location.pathname + location.search); t.scrollIntoView({ behavior: 'auto', block: 'start' }); } };
    cue.addEventListener('click', jump);
    cue.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(); } });
  }
  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', () => { resize(); requestUpdate(); }, { passive: true });
  update();

  // لا تبدأ خلفية النهر خلف مشهد الافتتاح؛ شغّلها عند الاقتراب من محتواها فقط.
  const videoWorld = $('.video-world'), worldVideo = $('.world-video');
  if (videoWorld && worldVideo && 'IntersectionObserver' in window) {
    let worldVisible = false;
    const videoObserver = new IntersectionObserver(entries => {
      worldVisible = entries[0].isIntersecting;
      if (motionPreference.matches || !worldVisible) worldVideo.pause();
      else worldVideo.play().catch(() => {});
    }, { rootMargin: '120px 0px' });
    videoObserver.observe(videoWorld);
    motionPreference.addEventListener?.('change', event => {
      if (event.matches || !worldVisible) worldVideo.pause();
      else worldVideo.play().catch(() => {});
    });
  }

  const toggle = $('.menu-toggle'), nav = $('.main-nav');
  const setNav = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  };
  toggle.onclick = () => setNav(!nav.classList.contains('open'));
  nav.onclick = e => e.target.closest('a') && setNav(false);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const el = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    if (!el) return;
    e.preventDefault();
    if (el.id === 'top' || el.id === 'home') {
      history.replaceState(null, '', location.pathname + location.search);
      window.scrollTo({ top: 0, behavior: 'auto' });
      setNav(false);
      return;
    }
    // Preserve the destination across refreshes and skip the 560vh sticky intro.
    history.replaceState(null, '', `#${encodeURIComponent(el.id)}`);
    el.scrollIntoView({ behavior: 'auto', block: 'start' });
    setNav(false);
  }));

  const items = $$('.intro-content, .stats-row, .section-heading, .op-card, .community-card, .partners-inner, .join-box');
  const show = n => n.classList.add('visible');
  items.forEach(n => n.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (show(e.target), io.unobserve(e.target))), { threshold: 0.12 });
    items.forEach(n => io.observe(n));
  } else items.forEach(show);

  // تحديث أزرار التنقل عند تسجيل الدخول
  try {
    const session = JSON.parse(localStorage.getItem('jisr_session') || sessionStorage.getItem('jisr_session') || 'null');
    if (session && session.name) {
      const links = Array.from(document.querySelectorAll('a[href="login.html"], a[href="login.html#signup"]'));
      links.forEach(a => {
        if (a.classList.contains('header-cta')) {
          a.innerHTML = 'مرحباً، ' + session.name.split(' ')[0] + ' <span>↖</span>';
          a.href = session.type === 'grad' ? 'assistant.html' : 'index.html';
        } else if (a.getAttribute('href') === 'login.html') {
          a.textContent = 'حسابي';
          a.href = session.type === 'grad' ? 'assistant.html' : 'index.html';
        }
      });
    }
  } catch {}

})();
