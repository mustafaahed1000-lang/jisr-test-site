(function () {
  var root = document.documentElement;
  root.classList.add('jisr-pt');
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { root.classList.add('jisr-pt-in'); });
  });
  window.addEventListener('hashchange', function () {
    root.classList.remove('jisr-pt-out');
    root.classList.add('jisr-pt-in');
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      root.classList.remove('jisr-pt-out');
      root.classList.add('jisr-pt-in');
    }
  });
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest('a[href]');
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
    var href = link.getAttribute('href') || '';
    if (!href || href.startsWith('#') || /^(?:https?:|mailto:|tel:|javascript:)/i.test(href) && !href.endsWith('.html') && !/\.html[?#]/.test(href)) return;
    var url;
    try { url = new URL(href, location.href); } catch (e) { return; }
    if (url.origin !== location.origin || !/\.html?(?:[?#].*)?$/i.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    event.preventDefault();
    root.classList.add('jisr-pt-out');
    setTimeout(function () { location.href = url.href; }, 190);
    setTimeout(function () {
      root.classList.remove('jisr-pt-out');
      root.classList.add('jisr-pt-in');
    }, 1500);
  }, true);
})();
