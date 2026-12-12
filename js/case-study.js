/* case-study.js — scroll-spy for the "study-spread" layout (css/case-study.css).
   Reads each .cs-toc-list anchor against its target h2[id] and marks the section
   currently in view with aria-current="true". Pure, dependency-free, defer-safe. */
(function () {
  "use strict";
  var links = Array.prototype.slice.call(document.querySelectorAll('.cs-toc-list a'));
  var map = links
    .map(function (a) { return { a: a, el: document.getElementById(a.getAttribute('href').slice(1)) }; })
    .filter(function (m) { return m.el; });
  if (!map.length) return;

  function update() {
    var mark = window.scrollY + 140; /* just below the sticky header */
    var current = map[0];
    for (var i = 0; i < map.length; i++) {
      if (map[i].el.getBoundingClientRect().top + window.scrollY <= mark) current = map[i];
    }
    var doc = document.documentElement;
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) current = map[map.length - 1];
    map.forEach(function (m) {
      if (m === current) m.a.setAttribute('aria-current', 'true');
      else m.a.removeAttribute('aria-current');
    });
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        update();
      });
    }
  }

  document.addEventListener('scroll', onScroll, { passive: true });
  update();
})();

/* Wide slides (wireframe, user flow): click-and-drag panning and Cmd/Ctrl +
   wheel zoom for every .wire-view (native scroll and keyboard already work). */
document.querySelectorAll('.wire-view').forEach(function (box) {
  "use strict";
  var down = false, sx = 0, sy = 0, sl = 0, st = 0;

  box.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true;
    sx = e.clientX; sy = e.clientY; sl = box.scrollLeft; st = box.scrollTop;
    box.classList.add('is-dragging');
    box.setPointerCapture(e.pointerId);
  });
  box.addEventListener('pointermove', function (e) {
    if (!down) return;
    box.scrollLeft = sl - (e.clientX - sx);
    box.scrollTop = st - (e.clientY - sy);
  });
  function end(e) {
    if (!down) return;
    down = false;
    box.classList.remove('is-dragging');
    try { box.releasePointerCapture(e.pointerId); } catch (_) {}
  }
  var zoom = 1, MIN = 1, MAX = 4;
  box.addEventListener('wheel', function (e) {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    var d = Math.max(-50, Math.min(50, e.deltaY));
    var next = Math.max(MIN, Math.min(MAX, zoom * Math.exp(-d * 0.01)));
    if (next === zoom) return;
    var r = box.getBoundingClientRect();
    var mx = e.clientX - r.left, my = e.clientY - r.top;
    var k = next / zoom;
    var cx = box.scrollLeft + mx, cy = box.scrollTop + my;
    zoom = next;
    box.style.setProperty('--wz', zoom);
    box.scrollLeft = cx * k - mx;
    box.scrollTop = cy * k - my;
  }, { passive: false });
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);
});

/* Walkthrough video: acts like a GIF. Plays muted on loop only while on
   screen; stays on its poster frame when the visitor prefers reduced motion. */
(function () {
  "use strict";
  var vids = document.querySelectorAll('.deck-video');
  if (!vids.length || !('IntersectionObserver' in window)) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting && !still.matches) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: 0.25 });
  vids.forEach(function (v) { io.observe(v); });
})();

/* User flow full-screen viewer (Find the Tempo, slide 06). The button over the
   slide opens a <dialog>: the flow starts at full width; +/- buttons, the
   wheel, pinch and double-click zoom; drag, touch or arrow keys pan; 0 or
   "Fit" goes back to full width; Esc or X closes. 100% = fit to width. */
(function () {
  "use strict";
  var dlg = document.getElementById('flow-viewer');
  var openBtn = document.querySelector('.deck-fs-btn');
  if (!dlg || !openBtn || typeof dlg.showModal !== 'function') return;
  var stage = dlg.querySelector('.fv-stage');
  var img = dlg.querySelector('.fv-img');
  var level = dlg.querySelector('.fv-level');
  var btnIn = dlg.querySelector('[data-fv="in"]');
  var btnOut = dlg.querySelector('[data-fv="out"]');
  var W = 3572, H = 914;        /* natural size of the flow image */
  var MAX = 2;                  /* 200% of the image's own pixels */
  var s = 1, tx = 0, ty = 0, fit = 1;

  function render() {
    img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
    level.textContent = Math.round(s / fit * 100) + '%';
    btnOut.disabled = s <= fit + 1e-6;
    btnIn.disabled = s >= MAX - 1e-6;
  }
  /* Keep the image on screen: centre an axis that fits, else no gaps. */
  function clamp() {
    var sw = stage.clientWidth, sh = stage.clientHeight, w = W * s, h = H * s;
    tx = w <= sw ? (sw - w) / 2 : Math.min(0, Math.max(sw - w, tx));
    ty = h <= sh ? (sh - h) / 2 : Math.min(0, Math.max(sh - h, ty));
  }
  function zoomAt(next, cx, cy, animate) {
    next = Math.max(fit, Math.min(MAX, next));
    tx = cx - (cx - tx) * (next / s);
    ty = cy - (cy - ty) * (next / s);
    s = next;
    clamp();
    stage.classList.toggle('is-animating', !!animate);
    render();
  }
  function toFit(animate) {
    fit = Math.min(stage.clientWidth / W, MAX);
    s = fit; tx = 0; ty = 0;
    clamp();
    stage.classList.toggle('is-animating', !!animate);
    render();
  }
  function centre() { return [stage.clientWidth / 2, stage.clientHeight / 2]; }
  function step(k) { var c = centre(); zoomAt(s * k, c[0], c[1], true); }

  /* An open modal dialog sits in the top layer, above the site's custom
     cursor (js/main.js appends it to <body>), so the cursor moves into the
     dialog while it is open and back out on close, as the photo lightbox
     does. */
  function cursorInto(parent) {
    document.querySelectorAll('.cursor-dot, .cursor-ring, .cursor-arrow')
      .forEach(function (el) { parent.appendChild(el); });
  }

  openBtn.addEventListener('click', function () {
    document.documentElement.classList.add('fv-lock');
    dlg.classList.remove('is-used');
    dlg.showModal();
    cursorInto(dlg);
    if (img.complete) toFit(false);
    else img.addEventListener('load', function () { toFit(false); }, { once: true });
  });
  /* The close event fires a task later; skip it if the viewer has already
     been reopened, or it would pull the cursor and scroll lock back out. */
  dlg.addEventListener('close', function () {
    if (dlg.open) return;
    document.documentElement.classList.remove('fv-lock');
    cursorInto(document.body);
  });
  dlg.querySelector('.fv-close').addEventListener('click', function () {
    document.documentElement.classList.remove('fv-lock');
    cursorInto(document.body);
    dlg.close();
  });
  btnIn.addEventListener('click', function () { step(1.4); });
  btnOut.addEventListener('click', function () { step(1 / 1.4); });
  dlg.querySelector('[data-fv="fit"]').addEventListener('click', function () { toFit(true); });

  window.addEventListener('resize', function () {
    if (!dlg.open) return;
    var atFit = Math.abs(s - fit) < 1e-6;
    fit = Math.min(stage.clientWidth / W, MAX);
    if (atFit || s < fit) toFit(false); else { clamp(); render(); }
  });

  stage.addEventListener('wheel', function (e) {
    e.preventDefault();
    dlg.classList.add('is-used');
    var r = stage.getBoundingClientRect();
    var d = Math.max(-60, Math.min(60, e.deltaMode === 1 ? e.deltaY * 20 : e.deltaY));
    zoomAt(s * Math.exp(-d * (e.ctrlKey ? 0.02 : 0.004)), e.clientX - r.left, e.clientY - r.top, false);
  }, { passive: false });

  stage.addEventListener('dblclick', function (e) {
    var r = stage.getBoundingClientRect();
    if (s > fit * 1.5) toFit(true);
    else zoomAt(fit * 2.5, e.clientX - r.left, e.clientY - r.top, true);
  });

  /* One pointer pans; two pointers pinch-zoom around their midpoint. */
  var pts = new Map(), last = null;
  function snapshot() {
    var a = Array.from(pts.values()), r = stage.getBoundingClientRect();
    if (a.length === 1) return { x: a[0].x - r.left, y: a[0].y - r.top, d: 0 };
    var x = (a[0].x + a[1].x) / 2 - r.left, y = (a[0].y + a[1].y) / 2 - r.top;
    return { x: x, y: y, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) };
  }
  stage.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try { stage.setPointerCapture(e.pointerId); } catch (_) {}
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    last = snapshot();
    stage.classList.add('is-dragging');
    stage.classList.remove('is-animating');
    dlg.classList.add('is-used');
  });
  stage.addEventListener('pointermove', function (e) {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    var now = snapshot();
    if (pts.size >= 2 && last.d && now.d) {
      tx += now.x - last.x; ty += now.y - last.y;
      zoomAt(s * now.d / last.d, now.x, now.y, false);
    } else {
      tx += now.x - last.x; ty += now.y - last.y;
      clamp(); render();
    }
    last = now;
  });
  function lift(e) {
    if (!pts.delete(e.pointerId)) return;
    last = pts.size ? snapshot() : null;
    if (!pts.size) stage.classList.remove('is-dragging');
  }
  stage.addEventListener('pointerup', lift);
  stage.addEventListener('pointercancel', lift);

  dlg.addEventListener('keydown', function (e) {
    var k = e.key, p = 80;
    if (k === '+' || k === '=') step(1.4);
    else if (k === '-' || k === '_') step(1 / 1.4);
    else if (k === '0') toFit(true);
    else if (k === 'ArrowLeft') { tx += p; }
    else if (k === 'ArrowRight') { tx -= p; }
    else if (k === 'ArrowUp') { ty += p; }
    else if (k === 'ArrowDown') { ty -= p; }
    else return;
    if (k.indexOf('Arrow') === 0) { stage.classList.add('is-animating'); clamp(); render(); }
    e.preventDefault();
  });
})();
