/* Perry's photo viewer: click any photo to see it large, right where you are.
   Works on .gal (room galleries), .pmedia, .pics, .trio, .details and news photos. */
(function () {
  var GROUPS = '.gal, .pmedia, .pics, .trio, .details, .news';

  var box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo viewer');
  box.hidden = true;
  box.innerHTML =
    '<button type="button" class="lb-x" aria-label="Close">&times;</button>' +
    '<button type="button" class="lb-nav lb-prev" aria-label="Previous photo">&#8249;</button>' +
    '<figure class="lb-fig"><img class="lb-img" alt=""><figcaption class="lb-cap"></figcaption></figure>' +
    '<button type="button" class="lb-nav lb-next" aria-label="Next photo">&#8250;</button>';
  document.body.appendChild(box);

  var img = box.querySelector('.lb-img');
  var cap = box.querySelector('.lb-cap');
  var prevBtn = box.querySelector('.lb-prev');
  var nextBtn = box.querySelector('.lb-next');
  var list = [], idx = 0, lastFocus = null;

  function photosIn(group) {
    var thumbs = group.querySelectorAll('.thumbs img');
    var imgs = thumbs.length ? thumbs : group.querySelectorAll('img');
    return Array.prototype.filter.call(imgs, function (i) {
      return !i.classList.contains('flogo') && !i.classList.contains('plogo');
    });
  }

  function show(i) {
    idx = (i + list.length) % list.length;
    var p = list[idx];
    img.src = p.currentSrc || p.src;
    img.alt = p.alt || '';
    cap.textContent = (p.alt || '') + (list.length > 1 ? '  (' + (idx + 1) + ' of ' + list.length + ')' : '');
    prevBtn.hidden = nextBtn.hidden = list.length < 2;
  }

  function open(group, clicked) {
    list = photosIn(group);
    if (!list.length) return;
    var start = list.indexOf(clicked);
    if (start < 0) {
      var src = clicked.getAttribute('src');
      for (var k = 0; k < list.length; k++) if (list[k].getAttribute('src') === src) { start = k; break; }
    }
    lastFocus = document.activeElement;
    show(start < 0 ? 0 : start);
    box.hidden = false;
    document.documentElement.classList.add('lb-open');
    box.querySelector('.lb-x').focus();
  }

  function close() {
    box.hidden = true;
    document.documentElement.classList.remove('lb-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG' || box.contains(t)) return;
    if (t.classList.contains('flogo') || t.classList.contains('plogo')) return;
    if (t.closest('.thumbs')) return; /* one click on a small photo only swaps the big one */
    var group = t.closest(GROUPS);
    if (!group) return;
    open(group, t);
  });

  /* double-click a small photo to open it large */
  document.addEventListener('dblclick', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG' || !t.closest('.thumbs')) return;
    var group = t.closest(GROUPS);
    if (group) open(group, t);
  });

  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.classList.contains('lb-x')) close();
  });
  prevBtn.addEventListener('click', function () { show(idx - 1); });
  nextBtn.addEventListener('click', function () { show(idx + 1); });

  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
  });

  var sx = null;
  box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40 && list.length > 1) show(dx < 0 ? idx + 1 : idx - 1);
    sx = null;
  });
})();
