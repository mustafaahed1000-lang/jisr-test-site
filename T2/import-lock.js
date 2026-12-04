/* import-lock: while a resume import request is in flight (and 2s after, for the data to land), Word/PDF/Save are blocked so the default sample CV can never be exported or saved as if it were the imported one. Staging side script. */
(function () {
  var pending = 0, tail = null;
  window.__jisrImportPending = function () { return pending > 0 || !!tail; };
  var of = window.fetch;
  window.fetch = function (u, o) {
    var isImp = /\/api\/cv\/extract-file/.test(String(u && u.url || u)) && o && /post/i.test(o.method || 'GET');
    if (!isImp) return of.apply(this, arguments);
    pending++; if (tail) { clearTimeout(tail); tail = null; }
    var done = function () { pending--; if (pending <= 0) { tail = setTimeout(function () { tail = null; }, 2000); } };
    var p = of.apply(this, arguments);
    p.then(done, done);
    return p;
  };
  var ids = { btnDownloadWordTop: 1, btnPrintPdfTop: 1, btnSaveTop: 1 };
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('button'); if (!b || !ids[b.id]) return;
    if (!window.__jisrImportPending()) return;
    e.preventDefault(); e.stopImmediatePropagation(); window.__jisrImportBlocked = (window.__jisrImportBlocked || 0) + 1;
    var t = document.getElementById('jisrToast') || null; try { var n = document.createElement('div'); n.textContent = '⏳ ما زال الملف قيد الاستيراد. انتظر حتى تظهر بياناتك ثم أعد المحاولة.'; n.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:10px 16px;border-radius:8px;z-index:99999;font-size:13px'; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 3500); } catch (x) {}
  }, true);
})();
