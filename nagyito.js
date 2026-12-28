// Click-to-enlarge for content photos. Progressive enhancement: without JavaScript the pictures stay as they are.
// A transparent button is laid over each photo (the layout is untouched); it opens one native modal <dialog>,
// which gives Esc / back-gesture close, focus containment and focus return for free. Photos inside links keep the link.
(function () {
  if (!window.HTMLDialogElement) return;
  var photos = Array.prototype.filter.call(
    document.querySelectorAll('.tile > img'), // product and display-stand photos only (Csabi's choice)
    function (img) { return !img.closest('a, button, label'); });
  if (!photos.length) return;

  var en = document.documentElement.lang === 'en';
  var dialog = document.createElement('dialog');
  dialog.className = 'nagyito';
  dialog.setAttribute('aria-label', en ? 'Enlarged picture' : 'Nagyított kép');
  var close = document.createElement('button');
  close.type = 'button';
  close.className = 'nagyito-zar';
  close.setAttribute('aria-label', en ? 'Close' : 'Bezárás');
  close.textContent = '×';
  var big = document.createElement('img'); // added to the dialog on first open: an <img> without src counts as broken
  dialog.appendChild(close);
  document.body.appendChild(dialog);

  // Any click closes: the button, the picture and the backdrop (a click on ::backdrop targets the dialog).
  dialog.addEventListener('click', function () { dialog.close(); });

  // The widest file the page already offers for this photo.
  function largest(img) {
    var best = img.getAttribute('src'), width = 0;
    (img.getAttribute('srcset') || '').split(',').forEach(function (part) {
      var m = part.trim().match(/^(\S+)\s+(\d+)w$/);
      if (m && Number(m[2]) > width) { width = Number(m[2]); best = m[1]; }
    });
    return best;
  }

  photos.forEach(function (img) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'nagyit';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', (en ? 'Enlarge picture: ' : 'Kép nagyítása: ') + img.alt);
    button.addEventListener('click', function () {
      big.src = largest(img);
      big.alt = img.alt;
      dialog.appendChild(big);
      dialog.showModal();
    });
    img.parentNode.classList.add('nagyithato');
    img.parentNode.appendChild(button);
  });
})();
