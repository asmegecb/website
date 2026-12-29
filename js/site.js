/* ASME GECBH: motion and the scholarship carousel.
   Everything here is optional: with JavaScript off, or with "reduce motion"
   turned on in the device settings, the pages show all content without animation. */
(function () {
  var d = document;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- 1. Reveal blocks as they scroll into view ---------- */
  var SEL = [
    'main .row>h2', 'main .row>div>p', 'main .row>div>h3', 'main .row>div>ul.dash',
    'main .row>div>.scroll', 'main .row>div>.callout', 'main .row>div>.flag', 'main .row>div>.flag-p',
    'main .row>div>.sch', 'main .row>div>.chairs', 'main .row>div>dl', 'main .row>div>.flagship',
    'main .row>div>.posters', '.cards>*', '.stats>*', '.people>li', '.pbig>li', '.pstrip>li',
    '.efx>h2', '.efx>p', '.efx h3', '.efx-sheet', '.efx-stats>li', '.efx-time>li', '.efx-win',
    '.efx-photos>figure'
  ].join(',');

  function cleanup(el) {
    el.classList.remove('rv', 'in');
    el.style.removeProperty('--rd');
  }

  if (!reduce && hasIO) {
    var io = new IntersectionObserver(function (entries) {
      var batch = [];
      entries.forEach(function (e) { if (e.isIntersecting) batch.push(e.target); });
      batch.sort(function (a, b) {
        var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        return (ra.top - rb.top) || (ra.left - rb.left);
      });
      batch.forEach(function (el, i) {
        var delay = Math.min(i * 70, 490);
        el.style.setProperty('--rd', delay + 'ms');
        el.classList.add('in');
        io.unobserve(el);
        setTimeout(function () { cleanup(el); }, 1700 + delay);
      });
    }, { rootMargin: '0px 0px -50px 0px', threshold: 0 });

    var vh = window.innerHeight;
    d.querySelectorAll(SEL).forEach(function (el) {
      // Only hide things that are still below the screen, so nothing visible flickers.
      if (el.getBoundingClientRect().top > vh - 20) {
        el.classList.add('rv');
        io.observe(el);
      }
    });
  }

  /* ---------- 2. Numbers that count up ---------- */
  function fmt(el, n) {
    return (el.getAttribute('data-pre') || '') + Math.round(n).toLocaleString('en-US') + (el.getAttribute('data-post') || '');
  }
  if (!reduce && hasIO) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, end = +el.getAttribute('data-count'), t0 = null, dur = 1600;
        cio.unobserve(el);
        function step(t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(el, end * eased);
          if (p < 1) requestAnimationFrame(step);
        }
        setTimeout(function () { requestAnimationFrame(step); }, 250);
      });
    }, { rootMargin: '0px 0px -60px 0px' });
    d.querySelectorAll('[data-count]').forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight - 20) {
        el.textContent = fmt(el, 0);
        cio.observe(el);
      }
    });
  }

  /* ---------- 3. Scholarship carousel ---------- */
  d.querySelectorAll('.sch').forEach(function (root) {
    var view = root.querySelector('.sch-view');
    var track = root.querySelector('.sch-track');
    var items = Array.prototype.slice.call(track.children);
    if (items.length < 2) return;

    function copy(li) {
      var c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.classList.add('clone');
      c.querySelectorAll('a,button').forEach(function (x) { x.setAttribute('tabindex', '-1'); });
      return c;
    }
    var before = d.createDocumentFragment(), after = d.createDocumentFragment();
    items.forEach(function (li) { before.appendChild(copy(li)); after.appendChild(copy(li)); });
    track.insertBefore(before, track.firstChild);
    track.appendChild(after);
    root.classList.add('ready');

    var setW = 0, stepW = 0, c0 = 0, pos = 0;
    var playing = !reduce, hover = false, holdUntil = 0, visible = true, anim = null, last = 0;
    var btnPP = root.querySelector('.sch-pp');

    function measure() {
      c0 = track.firstElementChild.offsetLeft;
      setW = items[0].offsetLeft - c0;
      stepW = items[1].offsetLeft - items[0].offsetLeft;
    }
    function speed() { return Math.max(28, Math.min(46, view.clientWidth / 28)); } // px per second
    function wrap() {
      if (!setW) return;
      if (pos < c0 + setW * 0.5) pos += setW;
      else if (pos > c0 + setW * 1.5) pos -= setW;
    }
    function apply() { view.scrollLeft = pos; }

    measure();
    pos = items[0].offsetLeft;
    apply();
    window.addEventListener('resize', function () {
      var idx = stepW ? (pos - c0) / stepW : 0;
      measure();
      pos = c0 + idx * stepW;
      apply();
    });

    function setPlaying(p) {
      playing = p;
      root.classList.toggle('paused', !p);
      if (btnPP) btnPP.setAttribute('aria-label', p ? 'Pause' : 'Play');
    }
    setPlaying(playing);

    // Pause while a mouse is over the photos, or while a keyboard user is on the buttons.
    var focusHold = false;
    view.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    view.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hover = false; });
    root.addEventListener('focusin', function (e) {
      try { focusHold = e.target.matches(':focus-visible'); } catch (_) { focusHold = false; }
    });
    root.addEventListener('focusout', function () { focusHold = false; });
    ['pointerdown', 'touchstart', 'wheel'].forEach(function (ev) {
      view.addEventListener(ev, function () { holdUntil = Date.now() + 2500; anim = null; }, { passive: true });
    });
    view.addEventListener('scroll', function () {
      // Someone swiped or scrolled by hand: follow them and wait before moving again.
      if (Math.abs(view.scrollLeft - pos) > 3 && !anim) {
        pos = view.scrollLeft;
        holdUntil = Date.now() + 2500;
      }
    }, { passive: true });

    function go(dir) {
      measure();
      var idx = (pos - c0) / stepW;
      var target = c0 + (dir > 0 ? Math.floor(idx + 0.02) + 1 : Math.ceil(idx - 0.02) - 1) * stepW;
      anim = { from: pos, to: target, t0: performance.now() };
      holdUntil = Date.now() + 3500;
    }
    var prev = root.querySelector('.sch-prev'), next = root.querySelector('.sch-next');
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    if (btnPP) btnPP.addEventListener('click', function () { setPlaying(!playing); });

    if (hasIO) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(root);
    }

    function tick(t) {
      var dt = last ? Math.min(t - last, 60) : 16;
      last = t;
      if (anim) {
        var p = Math.min(1, (t - anim.t0) / 520), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        pos = anim.from + (anim.to - anim.from) * e;
        apply();
        if (p >= 1) { anim = null; wrap(); apply(); }
      } else if (Date.now() > holdUntil) {
        if (playing && !hover && !focusHold && visible) {
          pos += speed() * dt / 1000;
          wrap();
          apply();
        } else {
          var before = pos; wrap(); if (pos !== before) apply();
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  /* ---------- 4. Drawing-sheet crosshair on the home page header ---------- */
  var sheet = d.querySelector('.sheet');
  if (sheet && !reduce && window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    function mk(cls) { var s = d.createElement('span'); s.className = 'xh ' + cls; s.setAttribute('aria-hidden', 'true'); sheet.appendChild(s); return s; }
    var xv = mk('xh-v'), xh = mk('xh-h'), xl = mk('xh-l');
    sheet.addEventListener('pointermove', function (e) {
      var r = sheet.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      var col = Math.min(4, Math.max(1, Math.ceil(x / r.width * 4)));
      var row = 'ABC'.charAt(Math.min(2, Math.max(0, Math.floor(y / r.height * 3))));
      xv.style.transform = 'translateX(' + x + 'px)';
      xh.style.transform = 'translateY(' + y + 'px)';
      var lx = x > r.width - 90 ? x - 76 : x + 12, ly = y > r.height - 40 ? y - 30 : y + 12;
      xl.style.transform = 'translate(' + lx + 'px,' + ly + 'px)';
      xl.textContent = 'Zone ' + row + col;
      sheet.classList.add('xh-on');
    });
    sheet.addEventListener('pointerleave', function () { sheet.classList.remove('xh-on'); });
  }
})();
