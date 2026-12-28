// Offer carousel. Pages by itself every 7 s (not under prefers-reduced-motion), with a visible stop/start button;
// it waits while the pointer or the focus is on the slides, and any manual move stops it for good (until restarted).
// Buttons, dots, arrow keys and touch swipe (native scroll-snap) move the slides.
// Respects prefers-reduced-motion (instant jump instead of smooth scroll). Slides that are not shown are made inert
// so keyboard and screen reader users never land on an off-screen link.
(function () {
  var root = document.querySelector('[data-karusszel]');
  if (!root) return;
  var track = root.querySelector('.car-track');
  track.setAttribute('tabindex', '0');
  var slides = Array.prototype.slice.call(track.children);
  var prev = root.querySelector('.car-prev');
  var next = root.querySelector('.car-next');
  var dots = Array.prototype.slice.call(root.querySelectorAll('.car-dot'));
  var status = root.querySelector('.car-status');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var current = 0;
  var settle = null;

  function clamp(i) { return Math.max(0, Math.min(slides.length - 1, i)); }
  function fromScroll() { return clamp(Math.round(track.scrollLeft / Math.max(1, track.clientWidth))); }

  function render(i) {
    current = i;
    slides.forEach(function (s, n) {
      if (n === i) s.removeAttribute('inert'); else s.setAttribute('inert', '');
    });
    dots.forEach(function (d, n) {
      if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
    prev.setAttribute('aria-disabled', i === 0 ? 'true' : 'false');
    next.setAttribute('aria-disabled', i === slides.length - 1 ? 'true' : 'false');
    status.textContent = (i + 1) + ' / ' + slides.length;
  }

  function goTo(i) {
    i = clamp(i);
    track.scrollTo({ left: i * track.clientWidth, behavior: reduce.matches ? 'auto' : 'smooth' });
    render(i);
  }

  // --- automatic paging ---
  var DELAY = 7000;
  var en = document.documentElement.lang === 'en';
  var toggle = document.createElement('button');
  var timer = null, playing = false, hover = false, focus = false, seen = true;
  var ICON = {
    stop: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
    start: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>'
  };
  toggle.type = 'button';
  toggle.className = 'car-gomb car-lejatszas';
  root.querySelector('.car-ctl').appendChild(toggle);

  function tick() {
    if (hover || focus || !seen || document.hidden || document.querySelector('dialog[open]')) return;
    goTo(current === slides.length - 1 ? 0 : current + 1);
  }

  function setPlaying(on) {
    playing = on;
    clearInterval(timer);
    if (on) timer = setInterval(tick, DELAY);
    status.setAttribute('aria-live', on ? 'off' : 'polite'); // announce only the moves the visitor makes
    toggle.innerHTML = on ? ICON.stop : ICON.start;
    toggle.setAttribute('aria-label', on
      ? (en ? 'Stop automatic paging' : 'Automatikus lapozás leállítása')
      : (en ? 'Start automatic paging' : 'Automatikus lapozás indítása'));
  }

  function manual(i) { setPlaying(false); goTo(i); }

  toggle.addEventListener('click', function () { setPlaying(!playing); });
  track.addEventListener('mouseenter', function () { hover = true; });
  track.addEventListener('mouseleave', function () { hover = false; });
  track.addEventListener('focusin', function () { focus = true; });
  track.addEventListener('focusout', function () { focus = false; });
  ['pointerdown', 'touchstart', 'wheel'].forEach(function (type) {
    track.addEventListener(type, function (e) {
      if (type !== 'wheel' || Math.abs(e.deltaX) > Math.abs(e.deltaY)) setPlaying(false);
    }, { passive: true });
  });
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) { seen = entries[0].isIntersecting; }, { threshold: 0.5 }).observe(track);
  }

  prev.addEventListener('click', function () { manual(current - 1); });
  next.addEventListener('click', function () { manual(current + 1); });
  dots.forEach(function (d, n) { d.addEventListener('click', function () { manual(n); }); });

  // Swipe or any other scroll: settle on the nearest slide and update the controls.
  track.addEventListener('scroll', function () {
    clearTimeout(settle);
    settle = setTimeout(function () { render(fromScroll()); }, 90);
  }, { passive: true });

  root.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    var to = null;
    if (e.key === 'ArrowLeft') to = current - 1;
    else if (e.key === 'ArrowRight') to = current + 1;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = slides.length - 1;
    if (to === null) return;
    e.preventDefault();
    manual(to);
  });

  window.addEventListener('resize', function () {
    track.scrollTo({ left: current * track.clientWidth, behavior: 'auto' });
  });

  render(0);
  setPlaying(slides.length > 1 && !reduce.matches);
  if (reduce.addEventListener) reduce.addEventListener('change', function () { if (reduce.matches) setPlaying(false); });
})();
