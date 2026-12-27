// Light or dark (Profile → Appearance). Loaded as a plain script in <head>, before the CSS paints, so there is no flash.
// Choice is kept on this phone only ('forma:theme': 'auto' | 'light' | 'dark'; missing = 'auto', which follows the phone).
(function () {
  var KEY = 'forma:theme';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function choice() { try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'auto'; } catch (e) { return 'auto'; } }
  function apply() {
    var c = choice();
    var dark = c === 'dark' || (c === 'auto' && !!(mq && mq.matches));
    var root = document.documentElement;
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    root.style.colorScheme = dark ? 'dark' : 'light';
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      if (c === 'auto') { metas[i].setAttribute('content', metas[i].getAttribute('media') && metas[i].getAttribute('media').indexOf('dark') >= 0 ? '#0F0F0F' : '#F2F2F2'); }
      else metas[i].setAttribute('content', dark ? '#0F0F0F' : '#F2F2F2');
    }
  }
  function set(v) {
    try { if (v === 'light' || v === 'dark') localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { /* storage full or blocked: still apply for this visit */ }
    apply();
    try { window.dispatchEvent(new CustomEvent('kindstart-theme', { detail: choice() })); } catch (e) { /* old browsers */ }
  }
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', apply); else if (mq.addListener) mq.addListener(apply); }
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(); });
  window.KindstartTheme = { get: choice, set: set, apply: apply };
  apply();
})();
