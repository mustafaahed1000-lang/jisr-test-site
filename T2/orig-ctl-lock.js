/* ctl3 (adds template-card honesty): ctl2: style controls are inert and explained while an original-design (Word/PDF) view is shown. No template is substituted. */
(function () {
  'use strict';
  var NOTE_ID = 'origCtlNote';
  function shown(id) { var e = document.getElementById(id); if (!e) return false; var cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && e.getClientRects().length > 0; }
  function apply() {
    var tab = document.getElementById('tabContent_styles'); if (!tab) return;
    var on = shown('origDocView') || shown('origPdfView');
    var note = document.getElementById(NOTE_ID);

    var tt = document.getElementById('tabContent_templates');
    if (tt) {
      var tn = document.getElementById('origTplNote');
      if (on) {
        if (!tn) {
          tn = document.createElement('div'); tn.id = 'origTplNote'; tn.setAttribute('role', 'note');
          tn.style.cssText = 'padding:8px 10px;margin-bottom:10px;border:1px solid rgba(251,191,36,.6);background:#3a3114;border-radius:8px;color:#fde68a;font-size:12px;line-height:1.7';
          var a1 = document.createElement('div'); a1.textContent = 'ملفك الأصلي معروض ويُصدَّر بتصميمه الأصلي. اختيار قالب من هنا لا يغيّره ولا يُطبَّق عليه، ولذلك لا يظهر أي قالب كمحدد الآن.';
          var e1 = document.createElement('div'); e1.setAttribute('dir', 'ltr'); e1.style.marginTop = '6px'; e1.textContent = 'Your original file is shown and exported in its own design. Choosing a template here does not change it and is not applied to it, so no template is shown as selected right now.';
          tn.appendChild(a1); tn.appendChild(e1); tt.insertBefore(tn, tt.firstChild);
        }
        var act = tt.querySelectorAll('.template-card.active');
        for (var k = 0; k < act.length; k++) { act[k].setAttribute('data-was-active', '1'); act[k].classList.remove('active'); }
      } else {
        if (tn) tn.remove();
        var was = tt.querySelectorAll('.template-card[data-was-active]');
        for (var m = 0; m < was.length; m++) { was[m].removeAttribute('data-was-active'); if (!tt.querySelector('.template-card.active') && m === 0) was[m].classList.add('active'); }
      }
    }
    if (on) {
      if (!note) {
        note = document.createElement('div'); note.id = NOTE_ID; note.setAttribute('role', 'note');
        note.style.cssText = 'padding:8px 10px;border:1px solid rgba(251,191,36,.6);background:#3a3114;border-radius:8px;color:#fde68a;font-size:12px;line-height:1.7';
        var ar = document.createElement('div'); ar.textContent = 'الألوان والخطوط والأحجام هنا لا تغيّر تصميم ملفك الأصلي المعروض، ولا تؤثر على ملف Word أو PDF الذي تنزّله منه. هي تنطبق فقط على قوالب الموقع. اختر قالبًا من تبويب القوالب إذا أردت تصميمًا آخر.';
        var en = document.createElement('div'); en.setAttribute('dir', 'ltr'); en.style.marginTop = '6px'; en.textContent = 'These colors, fonts and sizes do not change the original design shown, and do not affect the Word or PDF you download from it. They apply only to the site templates. Pick a template from the Templates tab for a different design.';
        note.appendChild(ar); note.appendChild(en);
        tab.insertBefore(note, tab.firstChild);
      }
      for (var i = 0; i < tab.children.length; i++) { var c = tab.children[i]; if (c === note) continue; if (!c.hasAttribute('inert')) { c.setAttribute('inert', ''); c.setAttribute('aria-disabled', 'true'); c.style.opacity = '.38'; c.style.filter = 'grayscale(.6)'; } }
    } else {
      if (note) note.remove();
      for (var j = 0; j < tab.children.length; j++) { var d = tab.children[j]; if (d.hasAttribute('inert')) { d.removeAttribute('inert'); d.removeAttribute('aria-disabled'); d.style.opacity = ''; d.style.filter = ''; } }
    }
  }
  var raf = 0; function sched() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; try { apply(); } catch (e) {} }); }
  function start() {
    new MutationObserver(sched).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
    document.addEventListener('click', function (e) {
      var card = e.target && e.target.closest && e.target.closest('.template-card');
      if (card && (shown('origDocView') || shown('origPdfView'))) {
        e.stopImmediatePropagation(); e.preventDefault();
        var tt = document.getElementById('toastOrigTpl') || document.createElement('div'); tt.id = 'toastOrigTpl';
        tt.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:99999;padding:10px 14px;border-radius:10px;background:#3a3114;border:1px solid rgba(251,191,36,.7);color:#fde68a;font-size:13px;max-width:90vw';
        tt.textContent = 'لم يُطبَّق القالب: ملفك الأصلي ما زال معروضًا ومُصدَّرًا بتصميمه. / Template not applied: your original file is still shown and exported in its own design.';
        document.body.appendChild(tt); clearTimeout(window.__origTplToastT); window.__origTplToastT = setTimeout(function () { tt.remove(); }, 4500);
        return;
      }
      var t = e.target && e.target.closest && e.target.closest('[data-ctrl-tab="styles"]'); if (!t) return;
      setTimeout(function () { var tab = document.getElementById('tabContent_styles'); var p = tab && tab.parentElement; while (p && p !== document.body) { if (p.scrollTop > 0) p.scrollTop = 0; p = p.parentElement; } apply(); }, 50);
    }, true);
    sched();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
