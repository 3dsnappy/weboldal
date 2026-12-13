// Contact form: validates after interaction, sends with fetch, announces the result.
// Without JavaScript the form posts directly to the Apps Script endpoint, which answers with a plain page.
(function () {
  var form = document.getElementById('urlap');
  if (!form) return;
  var status = form.querySelector('.allapot');
  var button = form.querySelector('button[type="submit"]');
  var fields = form.querySelectorAll('input[required], textarea[required]');
  // Messages: Hungarian defaults, other languages set data-msg-* on the form.
  function msg(key, fallback) { return form.getAttribute('data-msg-' + key) || fallback; }

  function mark(el) {
    var bad = !el.checkValidity();
    el.classList.toggle('hibas', bad);
    if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !bad;
  }

  fields.forEach(function (el) {
    el.addEventListener('blur', function () { if (el.dataset.touched) mark(el); });
    el.addEventListener('input', function () {
      el.dataset.touched = '1';
      if (el.classList.contains('hibas') && el.checkValidity()) mark(el);
    });
    el.addEventListener('change', function () { el.dataset.touched = '1'; if (el.type === 'checkbox') mark(el); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    fields.forEach(function (el) { if (!mark(el) && !firstBad) firstBad = el; });
    if (firstBad) {
      status.textContent = msg('fix', 'Kérjük, javítsa a jelölt mezőket.');
      status.className = 'allapot hiba-uzenet';
      firstBad.focus();
      return;
    }
    var data = new URLSearchParams(new FormData(form));
    data.set('_ajax', '1');
    button.disabled = true;
    status.textContent = msg('sending', 'Küldés folyamatban...');
    status.className = 'allapot';
    fetch(form.action, { method: 'POST', body: data })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.message || 'hiba');
        form.reset();
        fields.forEach(function (el) { delete el.dataset.touched; el.classList.remove('hibas'); el.removeAttribute('aria-invalid'); });
        status.textContent = msg('ok', 'Köszönjük, üzenetét megkaptuk. Hamarosan válaszolunk.');
        status.className = 'allapot siker';
      })
      .catch(function () {
        status.textContent = msg('fail', 'Az üzenetet most nem sikerült elküldeni. Kérjük, próbálja újra, vagy írjon az info@3dsnappy.hu címre.');
        status.className = 'allapot hiba-uzenet';
      })
      .then(function () { button.disabled = false; });
  });
})();
