// Offer carousel: no automatic paging. Buttons, dots, arrow keys and touch swipe (native scroll-snap) move the slides.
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

  prev.addEventListener('click', function () { goTo(current - 1); });
  next.addEventListener('click', function () { goTo(current + 1); });
  dots.forEach(function (d, n) { d.addEventListener('click', function () { goTo(n); }); });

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
    goTo(to);
  });

  window.addEventListener('resize', function () {
    track.scrollTo({ left: current * track.clientWidth, behavior: 'auto' });
  });

  render(0);
})();
