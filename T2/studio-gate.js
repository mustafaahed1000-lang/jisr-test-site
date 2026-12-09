/* Jisr studio gate: overlay only. Does not edit resume-studio.js / document-editor.js.
   Guests: edit and use templates freely; save / Word / PDF / print / save-to-account need sign-in.
   Members: unchanged, plus "حفظ واعتماد" also saves a copy to the private space (أعمالي). */
(function () {
  'use strict';
  function readSession() {
    try {
      return JSON.parse(localStorage.getItem('jisr_auth_session') || localStorage.getItem('jisr_session') ||
        sessionStorage.getItem('jisr_auth_session') || sessionStorage.getItem('jisr_session') || 'null');
    } catch (e) { return null; }
  }
  function isMember() { var s = readSession(); return !!(s && s.type && s.type !== 'guest' && s.email); }
  var GATED = ['btnSaveTop', 'btnDownloadWordTop', 'btnPrintPdfTop', 'btnSaveCloudTop', 'btnDownloadOriginalResume', 'btnUploadResumeTop', 'btnUploadResumeEditor', 'btnTriggerUploadBanner'];
  var GATED_SEL = '.btn-dl-word-hist,.btn-dl-pdf-hist';

  function showGate() {
    var d = document.getElementById('jisr-studio-gate');
    if (d) { d.style.display = 'flex'; return; }
    d = document.createElement('div');
    d.id = 'jisr-studio-gate';
    d.style.cssText = 'position:fixed;inset:0;background:rgba(4,12,9,.66);display:flex;align-items:center;justify-content:center;z-index:2147483000;padding:16px;';
    d.innerHTML = '<div role="dialog" aria-modal="true" style="background:#fff;color:#101913;max-width:380px;width:100%;padding:26px 22px;border-radius:18px;text-align:center;box-shadow:0 24px 70px rgba(0,0,0,.35);font-family:inherit">' +
      '<div style="font-size:30px;margin-bottom:8px;">&#128274;</div>' +
      '<h2 style="margin:0 0 10px;font-size:20px;">الحفظ والتصدير والاستيراد للمسجّلين</h2>' +
      '<p style="margin:0 0 18px;font-size:14px;line-height:1.8;color:#3d4a42;">يمكنك تعديل سيرتك وتجربة كل القوالب بحرية. لحفظها أو تنزيلها (PDF / Word) أو طباعتها أو حفظها في «أعمالي» أو استيراد سيرة Word / PDF أنشئ حسابًا مجانيًا أو سجّل الدخول، وسيبقى ما كتبته محفوظًا في هذا المتصفح.</p>' +
      '<a id="jisr-gate-login" href="login.html?redirect=resume-studio.html#signup" style="display:inline-block;background:#101913;color:#fff;padding:11px 24px;border-radius:999px;text-decoration:none;font-weight:700;">أنشئ حسابًا مجانيًا / سجّل الدخول</a>' +
      '<button type="button" id="jisr-gate-continue" style="display:block;margin:12px auto 0;background:none;border:none;color:#5a6a60;cursor:pointer;font-size:13px;text-decoration:underline;">متابعة التعديل كضيف</button></div>';
    document.body.appendChild(d);
    var box=d.firstChild; box.style.position='relative';
    var x=document.createElement('button'); x.type='button'; x.id='jisr-gate-close'; x.setAttribute('aria-label','إغلاق'); x.textContent='\u00d7';
    x.style.cssText='position:absolute;top:8px;left:10px;background:none;border:none;font-size:26px;line-height:1;cursor:pointer;color:#5a6a60;';
    box.appendChild(x);
    var hide=function () { d.style.display = 'none'; };
    x.onclick = hide; d.querySelector('#jisr-gate-continue').onclick = hide;
    d.addEventListener('mousedown',function(ev){ if(ev.target===d) hide(); });
    document.addEventListener('keydown',function(ev){ if(ev.key==='Escape' && d.style.display!=='none') hide(); });
  }

  // Guest: block gated buttons before the studio's own handlers run (capture phase on document).
  document.addEventListener('click', function (e) {
    if (isMember()) return;
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var hit = null;
    for (var i = 0; i < GATED.length; i++) { hit = t.closest('#' + GATED[i]); if (hit) break; }
    if (!hit) hit = t.closest(GATED_SEL);
    if (!hit) return;
    e.preventDefault(); e.stopImmediatePropagation();
    showGate();
  }, true);

  // Guest: import is for members. Also block drag-and-drop onto the import box and any file chosen programmatically.
  document.addEventListener('drop', function (e) {
    if (isMember()) return;
    var t = e.target && e.target.closest ? e.target.closest('#resumeImportBanner') : null;
    if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation(); showGate();
  }, true);
  document.addEventListener('change', function (e) {
    if (isMember()) return;
    if (e.target && e.target.id === 'inpResumeFileInput') { e.stopImmediatePropagation(); try { e.target.value = ''; } catch (x) {} showGate(); }
  }, true);

  // Guest: Ctrl/Cmd+P and window.print
  document.addEventListener('keydown', function (e) {
    if (isMember()) return;
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'p' || e.key === 'P')) { e.preventDefault(); e.stopImmediatePropagation(); showGate(); }
  }, true);
  var nativePrint = window.print ? window.print.bind(window) : null;
  window.print = function () { if (isMember()) { if (nativePrint) return nativePrint(); return; } showGate(); };
  // Browser-menu print cannot be intercepted; hide the CV for guests in print output.
  var st = document.createElement('style');
  st.media = 'print';
  st.textContent = 'body.jisr-gate-guest > *{display:none!important}body.jisr-gate-guest::before{content:"الطباعة والتصدير متاحان للمسجّلين فقط. سجّل الدخول على xn--rgbkf.store";display:block;padding:40px;font:700 20px sans-serif;direction:rtl;text-align:center}';
  document.head.appendChild(st);
  function mark() { document.body.classList.toggle('jisr-gate-guest', !isMember()); }
  if (document.body) mark(); else document.addEventListener('DOMContentLoaded', mark);
  window.addEventListener('storage', mark);

  // Guest: also guard the imported-document editor's programmatic download.
  function guardDocEditor() {
    var de = window.JisrDocumentEditor;
    if (de && typeof de.download === 'function' && !de.__gated) {
      var orig = de.download.bind(de);
      de.download = function () { if (!isMember()) { showGate(); return Promise.resolve(); } return orig.apply(null, arguments); };
      de.__gated = true;
    }
  }
  guardDocEditor(); window.addEventListener('load', guardDocEditor);

  // Member: "حفظ واعتماد" also saves a copy to the private space once the studio finished its own save.
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#btnSaveTop') : null;
    if (!b || !isMember()) return;
    var s = readSession() || {};
    var key = 'jisr_resume_studio_history_' + String(s.email || 'graduate@qou.edu').replace(/[^a-zA-Z0-9]/g, '_');
    function firstId() { try { var h = JSON.parse(localStorage.getItem(key) || '[]'); return h[0] && h[0].id || ''; } catch (x) { return ''; } }
    var before = firstId(), tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (firstId() !== before) {
        clearInterval(iv);
        setTimeout(function () { var c = document.getElementById('btnSaveCloudTop'); if (c) c.click(); }, 600);
      } else if (tries > 150) clearInterval(iv);
    }, 1000);
  }, false);
})();

// JISR_ATS_AUTOSAVE (approved 2026-12-07): members only. Observes the studio's own ATS scan and cloud-save calls
// (never alters them) and stores each successful ATS scan in My Works, linked to the CV it was run on.
(function () {
  'use strict';
  if (!window.fetch || window.__jisrAtsHook) return;
  window.__jisrAtsHook = true;
  var origFetch = window.fetch.bind(window);
  var pending = null, lastSig = '';
  function isUuid(v) { return /^[0-9a-f-]{36}$/i.test(String(v || '')); }
  function session() {
    try { return JSON.parse(localStorage.getItem('jisr_auth_session') || localStorage.getItem('jisr_session') || sessionStorage.getItem('jisr_auth_session') || sessionStorage.getItem('jisr_session') || '{}') || {}; } catch (e) { return {}; }
  }
  function member() { var x = session(); return !!(x && x.type && x.type !== 'guest' && x.email); }
  function knownResumeId(lang) {
    try {
      var ek = String(session().email || 'graduate@qou.edu').replace(/[^a-zA-Z0-9]/g, '_');
      var v = localStorage.getItem('jisr_cloud_resume_' + ek + '_' + lang);
      return isUuid(v) ? v : '';
    } catch (e) { return ''; }
  }
  function token() {
    if (!window.JisrAuth || !JisrAuth.getClient) return Promise.resolve(null);
    return JisrAuth.getClient().then(function (c) { return c ? c.auth.getSession() : null; })
      .then(function (r) { return r && r.data && r.data.session && r.data.session.access_token || null; })
      .catch(function () { return null; });
  }
  function post(rid, rec) {
    var sig = rid + '|' + rec.lang + '|' + rec.score + '|' + rec.sig;
    if (sig === lastSig) return Promise.resolve();
    return token().then(function (tok) {
      if (!tok) return null;
      function send(withId) {
        var body = { source: 'studio', language: rec.lang, score: rec.score, details: rec.details };
        if (withId) body.resumeId = rid;
        return origFetch('/api/portal-ats-results', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify(body) });
      }
      return send(!!rid).then(function (r) {
        if (r && !r.ok && rid) return send(false); // CV id stale (deleted): keep the result, drop the link
        return r;
      }).then(function (r) { if (r && r.ok) lastSig = sig; });
    }).catch(function () {});
  }
  function buildRec(j, reqBody) {
    var score = Number(j && (j.overallTechnicalScore != null ? j.overallTechnicalScore : j.externalScore));
    if (!isFinite(score)) return null;
    var lang = 'ar';
    try { var rb = JSON.parse(reqBody || '{}'); lang = (rb.language || j.language) === 'en' ? 'en' : 'ar'; } catch (e) { lang = j.language === 'en' ? 'en' : 'ar'; }
    var details = {
      savedFrom: 'external-live-scan',
      overallTechnicalScore: j.overallTechnicalScore, internalScore: j.internalScore, externalScore: j.externalScore,
      checks: Array.isArray(j.checks) ? j.checks : [],
      actionableWeaknesses: Array.isArray(j.actionableWeaknesses) ? j.actionableWeaknesses : [],
      enginesUsed: Array.isArray(j.enginesUsed) ? j.enginesUsed : []
    };
    if (j.externalAiAudit && typeof j.externalAiAudit === 'object') details.externalAtsScore = j.externalAiAudit.externalAtsScore;
    try { if (JSON.stringify(details).length > 100000) details.checks = details.checks.slice(0, 30); } catch (e) {}
    var sig = (details.checks || []).map(function (c) { return c && c.pass ? 1 : 0; }).join('');
    return { lang: lang, score: Math.max(0, Math.min(100, Math.round(score))), details: details, sig: sig };
  }
  function onScan(j, reqBody) {
    if (!member() || !j || !j.success) return;
    var rec = buildRec(j, reqBody);
    if (!rec) return;
    var rid = knownResumeId(rec.lang);
    if (rid) { pending = null; post(rid, rec); } else { pending = rec; }
  }
  function onSave(out, reqBody) {
    if (!member() || !pending) return;
    var rid = out && out.resume && out.resume.id;
    if (!isUuid(rid)) return;
    var lang = 'ar';
    try { lang = JSON.parse(reqBody || '{}').resume.language === 'en' ? 'en' : 'ar'; } catch (e) {}
    if (lang !== pending.lang) return;
    var rec = pending; pending = null;
    post(rid, rec);
  }
  window.fetch = function (input, init) {
    var p = origFetch(input, init);
    try {
      var url = typeof input === 'string' ? input : ((input && input.url) || '');
      var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      var body = init && typeof init.body === 'string' ? init.body : '';
      if (method === 'POST') {
        var isScan = url.indexOf('/api/ats/external-live-scan') !== -1;
        var isSave = /\/api\/portal-resumes(\?|$)/.test(url);
        if (isScan || isSave) {
          p.then(function (res) {
            if (!res || !res.ok) return;
            return res.clone().json().then(function (j) { if (isScan) onScan(j, body); else onSave(j, body); });
          }).catch(function () {});
        }
      }
    } catch (e) {}
    return p;
  };
})();
