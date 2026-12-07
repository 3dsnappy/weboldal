// Colour scheme toggle (two states: follow the system, or the opposite of it).
// Based on Modern Web Guidance "dark-mode-toggle" (Google Chrome, Apache-2.0).
(function () {
  var meta = document.querySelector('meta[name="color-scheme"]');
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  document.documentElement.classList.add('js');

  function rendered() {
    var v = document.documentElement.getAttribute('data-tema');
    if (v === 'dark' || v === 'light') return v;
    return mq.matches ? 'dark' : 'light';
  }
  function apply(stored) {
    var root = document.documentElement;
    if (stored === 'dark' || stored === 'light') root.setAttribute('data-tema', stored);
    else root.removeAttribute('data-tema');
    meta.content = stored || 'light dark';
  }

  function toggle() {
    var target = rendered() === 'dark' ? 'light' : 'dark';
    var system = mq.matches ? 'dark' : 'light';
    try {
      if (target === system) localStorage.removeItem('color-scheme');
      else localStorage.setItem('color-scheme', target);
    } catch (e) { /* storage blocked: still apply for this page view */ }
    apply(target === system ? null : target);
  }

  document.querySelectorAll('.tema').forEach(function (b) { b.addEventListener('click', toggle); });
  window.addEventListener('storage', function (e) { if (e.key === 'color-scheme') apply(e.newValue); });
})();
