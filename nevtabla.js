// Custom name tag page: live preview, validation and sending of the quote request.
// The colour pickers and all fields are plain HTML (form="urlap-nt"), so without JavaScript the form still posts
// directly to the Apps Script endpoint, which answers with a plain page. Texts come from data-msg-* on the form.
(function () {
  var form = document.getElementById('urlap-nt');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var status = form.querySelector('.allapot');
  var button = form.querySelector('button[type="submit"]');
  var required = form.querySelectorAll('input[required]');
  function msg(key, fallback) { return form.getAttribute('data-msg-' + key) || fallback || ''; }
  // Optional logo file (logo variant only): PNG, JPG, SVG or PDF, at most 5 MB. The server checks the content again.
  var fileInput = $('logofajl'), removeButton = $('logotorol');
  var LOGO_MAX = 5 * 1024 * 1024;
  var placeholder = $('logojel').textContent;
  var shown = null, shownUrl = '';
  function picked() { return fileInput.files[0] || null; }
  function acceptable(file) { return /\.(png|jpe?g|svg|pdf)$/i.test(file.name) && file.size > 0 && file.size <= LOGO_MAX; }

  // Preview on the plate: images are drawn, a PDF is shown by name. The file stays in the browser until sending.
  function showLogo() {
    var file = picked();
    if (file === shown) return;
    shown = file;
    if (shownUrl) URL.revokeObjectURL(shownUrl);
    shownUrl = '';
    var label = $('logojel');
    var good = !!file && acceptable(file);
    var image = good && !/\.pdf$/i.test(file.name);
    removeButton.hidden = !file;
    fileInput.classList.toggle('hibas', !!file && !good);
    if (file && !good) fileInput.setAttribute('aria-invalid', 'true'); else fileInput.removeAttribute('aria-invalid');
    preview.remove();
    preview.removeAttribute('src');
    label.hidden = image;
    label.textContent = good && !image ? 'PDF: ' + file.name : placeholder;
    if (image) {
      shownUrl = URL.createObjectURL(file);
      preview.src = shownUrl;
      $('logohely').appendChild(preview);
    }
    $('logohely').classList.toggle('kesz', image);
  }
  // The preview image exists in the page only while there is a picture to show.
  var preview = document.createElement('img');
  preview.id = 'logokep';
  preview.alt = '';
  // A file the browser cannot draw (damaged, or not really an image) falls back to the placeholder.
  preview.addEventListener('error', function () {
    if (!preview.getAttribute('src')) return;
    preview.remove(); $('logojel').hidden = false; $('logohely').classList.remove('kesz');
  });
  fileInput.addEventListener('change', showLogo);
  removeButton.addEventListener('click', function () { fileInput.value = ''; showLogo(); fileInput.focus(); });

  function readLogo(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result).replace(/^[^,]*,/, '')); };
      reader.onerror = function () { reject(reader.error); };
      reader.readAsDataURL(file);
    });
  }

  function chosen(name) { return document.querySelector('input[name="' + name + '"]:checked'); }
  function variant() { var r = document.querySelector('input[name="valtozat"]:checked'); return r ? r.value : 'alap'; }

  // WCAG relative luminance and contrast ratio: only used for a warning, never to block (Csabi, Telegram 2529).
  function lum(h) {
    var v = [1, 3, 5].map(function (i) {
      var c = parseInt(h.substr(i, 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

  function summary() {
    var logo = variant() === 'logo';
    var t = chosen('tabla_szin'), f = chosen('felirat_szin');
    var lines = [msg('title'), logo ? msg('variant-logo') : msg('variant-basic')];
    if (!logo) {
      lines.push(msg('line1') + ': ' + $('s1').value);
      lines.push(msg('line2') + ': ' + $('s2').value);
    }
    if (t) lines.push(msg('tabla') + ': ' + t.getAttribute('data-nev') + ' (' + t.value + ')');
    if (f) lines.push(msg('felirat') + ': ' + f.getAttribute('data-nev') + ' (' + f.value + ')');
    if ($('db').value) lines.push(msg('qty') + ': ' + $('db').value);
    return lines.join('\n');
  }

  // A long line is scaled down until it fits on the plate; short lines keep the large CSS size.
  function fit() {
    ['p1', 'p2'].forEach(function (id) {
      var el = $(id);
      el.style.fontSize = '';
      if (el.hidden || el.scrollWidth <= el.clientWidth) return;
      el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * el.clientWidth / el.scrollWidth * 0.98) + 'px';
    });
  }
  window.addEventListener('resize', fit);

  function update() {
    var logo = variant() === 'logo';
    var t = chosen('tabla_szin'), f = chosen('felirat_szin');
    $('alap').hidden = logo; $('logo').hidden = !logo; $('logohely').hidden = !logo;
    $('s1').disabled = logo; $('s2').disabled = logo; // disabled fields are not sent
    var l1 = logo ? '' : $('s1').value, l2 = logo ? '' : $('s2').value;
    $('p1').textContent = l1; $('p2').textContent = l2;
    $('p1').hidden = !l1; $('p2').hidden = !l2;
    fit();
    $('c1').textContent = $('s1').value.length + ' / 14';
    $('c2').textContent = $('s2').value.length + ' / 14';
    $('pelda').hidden = logo || $('s1').value !== form.getAttribute('data-sample1') || $('s2').value !== form.getAttribute('data-sample2');
    var note = '';
    if (t && f) {
      var tb = $('tabla');
      tb.style.backgroundColor = t.value; tb.style.color = f.value;
      if (ratio(t.value, f.value) < 3) note = msg('lowcontrast');
    }
    document.querySelectorAll('input[name="par"]').forEach(function (p) {
      p.checked = !!t && !!f && p.getAttribute('data-t') === t.value && p.getAttribute('data-f') === f.value;
    });
    $('kontraszt').textContent = note;
    $('osszegzes').value = summary();
    showLogo();
  }

  // Ready-made colour pairs only set the two underlying colour radios; they are not form fields themselves.
  var pairs = document.querySelectorAll('input[name="par"]');
  if (pairs.length) $('parok').hidden = false;
  function pick(name, value) { document.querySelector('input[name="' + name + '"][value="' + value + '"]').checked = true; }
  pairs.forEach(function (p) {
    p.addEventListener('change', function () {
      pick('tabla_szin', p.getAttribute('data-t'));
      pick('felirat_szin', p.getAttribute('data-f'));
      update();
    });
  });

  // Enter in the composer must not submit the form half-filled.
  ['s1', 's2'].forEach(function (id) {
    $(id).addEventListener('input', update);
    $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
  });
  document.querySelectorAll('input[name="valtozat"], input[name="tabla_szin"], input[name="felirat_szin"]').forEach(function (r) {
    r.addEventListener('change', update);
  });
  $('db').addEventListener('input', update);

  function mark(el) {
    var bad = !el.checkValidity();
    el.classList.toggle('hibas', bad);
    if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !bad;
  }
  required.forEach(function (el) {
    el.addEventListener('blur', function () { if (el.dataset.touched) mark(el); });
    el.addEventListener('input', function () {
      el.dataset.touched = '1';
      if (el.classList.contains('hibas') && el.checkValidity()) mark(el);
    });
    el.addEventListener('change', function () { el.dataset.touched = '1'; if (el.type === 'checkbox') mark(el); });
  });

  form.addEventListener('reset', function () { setTimeout(update, 0); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    required.forEach(function (el) { if (!mark(el) && !firstBad) firstBad = el; });
    var noText = variant() === 'alap' && !$('s1').value.trim() && !$('s2').value.trim();
    if (noText) {
      $('kontraszt').textContent = msg('emptytext');
      firstBad = $('s1');
    }
    var logoFile = variant() === 'logo' ? picked() : null;
    if (logoFile && !acceptable(logoFile) && !firstBad) firstBad = fileInput;
    if (firstBad) {
      status.textContent = msg('fix');
      status.className = 'allapot hiba-uzenet';
      firstBad.focus();
      return;
    }
    $('uzenet').value = summary();
    var data = new URLSearchParams(new FormData(form));
    data.set('_ajax', '1');
    button.disabled = true;
    status.textContent = msg('sending');
    status.className = 'allapot';
    (logoFile ? readLogo(logoFile) : Promise.resolve(''))
      .then(function (b64) {
        if (logoFile) { data.set('logo_nev', logoFile.name); data.set('logo_adat', b64); }
        return fetch(form.action, { method: 'POST', body: data });
      })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.message || 'error');
        form.reset();
        required.forEach(function (el) { delete el.dataset.touched; el.classList.remove('hibas'); el.removeAttribute('aria-invalid'); });
        // The server confirms the attachment; without that the visitor is asked to send the logo by e-mail.
        var lost = logoFile && !res.logo;
        status.textContent = msg(lost ? 'nologo' : 'ok');
        status.className = lost ? 'allapot hiba-uzenet' : 'allapot siker';
      })
      .catch(function () {
        status.textContent = msg('fail');
        status.className = 'allapot hiba-uzenet';
      })
      .then(function () { button.disabled = false; });
  });

  update();
})();
