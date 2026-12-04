/* edu2 (Word edits to degrees now bind; only the PDF view keeps this note):  while an original-design (Word/PDF) view is shown, further education cards edit the interactive CV only. The original file keeps its own printed degrees and does not take their edits; this is said in the form, in flow, in Arabic and English. */
(function () {
  'use strict';
  var ID = 'origEduNote';
  function shown(id) { var e = document.getElementById(id); if (!e) return false; var cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && e.getClientRects().length > 0; }
  function apply() {
    var rep = document.getElementById('eduRepeater'); if (!rep) return;
    var on = shown('origPdfView') && rep.querySelector('.repeater-edu-item');
    var n = document.getElementById(ID);
    if (on) {
      if (!n) {
        n = document.createElement('div'); n.id = ID; n.setAttribute('role', 'note');
        n.style.cssText = 'padding:8px 10px;margin:8px 0;border:1px solid rgba(251,191,36,.6);background:#3a3114;border-radius:8px;color:#fde68a;font-size:12px;line-height:1.7';
        var a = document.createElement('div'); a.textContent = 'بطاقات التعليم الإضافية تعدّل السيرة التفاعلية فقط. ملفك الأصلي المعروض والمُصدَّر يبقى بمؤهلاته كما طُبعت فيه، ولا تنتقل إليه تعديلات هذه البطاقات.';
        var e = document.createElement('div'); e.setAttribute('dir', 'ltr'); e.style.marginTop = '6px'; e.textContent = 'Further education cards change the interactive CV only. Your original file, shown and exported, keeps its degrees as printed and does not take edits made in these cards.';
        n.appendChild(a); n.appendChild(e); rep.parentNode.insertBefore(n, rep);
      }
    } else if (n) n.remove();
  }
  var raf = 0; function sched() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; try { apply(); } catch (e) {} }); }
  function start() { new MutationObserver(sched).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); sched(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
