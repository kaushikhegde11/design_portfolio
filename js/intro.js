/*
 * Home-page scroll intro (index.html only; styles in css/intro.css).
 *
 *   0 → 1  wipe   scrubbed by scrolling (22 lines / ~3–4 scrolls): a soft
 *                 edge sweeps right to left and erases everything except
 *                 "Kaushik" (words, sticky note, welcome line). Scrolling up
 *                 scrubs it back. Notes stop peeling while wiping.
 *   1 → 2  morph  the next scroll gesture flies "Kaushik" up into the header
 *                 wordmark (same pixel font); "Hegde", the header and the
 *                 page fade in, and normal scrolling takes over.
 *
 * Scrolling up from the very top of the page in stage 2 morphs back to 1.
 *
 * Only runs when the <head> gate added html.intro-on (fresh visit or
 * reload, no #hash, not arriving from another page of the site).
 *
 * The wipe is one CSS mask gradient shared by every piece (.wipe): we set
 * --wipe (the edge's x in viewport px) on <html>, and each piece gets --l,
 * its own left edge, so the gradient lines up across all of them.
 *
 * The morph is a shared-element move: the hero word and the wordmark word
 * run the SAME translate+scale path (one forwards, one inverted). Only
 * transform/opacity animate, so it stays on the compositor.
 *
 * Gesture rule: the swipe that finishes the wipe can't also trigger the
 * morph. After the wipe completes, input is ignored until the wheel has
 * been quiet for GESTURE_GAP_MS.
 */

const root = document.documentElement;
if (root.classList.contains('intro-on')) init();

function init() {
  window.__intro = true;   // tells the <head> gate's fail-safe we're running

  const GESTURE_GAP_MS = 220;   // quiet time that ends a wheel gesture
  const WHEEL_THRESHOLD = 24;   // px of wheel delta that starts the morph
  const SWIPE_THRESHOLD = 40;   // px of touch travel that starts the morph
  const WIPE_WHEEL_PX = 880;    // wheel travel for a full wipe: 22 lines, ~3–4 scrolls
  const WIPE_TOUCH_PX = 840;    // finger travel for a full wipe (~3–4 swipes)
  const LINE_PX = 40;           // wheel deltaMode 1 (lines) → px

  const nameEl = document.getElementById('intro-name');
  const wmFirst = document.getElementById('wm-first');
  const intro = document.getElementById('intro');
  const welcome = document.getElementById('intro-welcome');
  const wipeEls = [...document.querySelectorAll('.intro .wipe, #intro-canvas')];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MORPH_MS = reduceMotion ? 300 : 1000;
  root.style.setProperty('--morph-ms', MORPH_MS + 'ms');

  if (!nameEl || !wmFirst || !intro || !welcome) { end(); return; }

  let stage = 0;          // 0 hero/wiping, 1 wiped, 2 site
  let busy = false;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  root.classList.add('intro-locked');
  root.dataset.intro = '0';

  import('./intro-peel.js?v=3');   // bump with intro-peel.js changes (cache)

  const hold = (on) => dispatchEvent(new CustomEvent('peel:hold', { detail: on }));
  const park = (on) => dispatchEvent(new CustomEvent('peel:park', { detail: on }));
  // After the page has faded in, html.intro-settled turns the reveal's slow,
  // delayed transitions off again, so the header, rails and nav react to
  // scrolling with their own timing for the rest of the visit.
  const SETTLE_MS = 800;   // morph ends → last piece's delay (900) + fade (700) has passed
  let settleTimer = 0;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  // Hand the page back for good (used if something is missing).
  function end() {
    root.classList.remove('intro-on', 'intro-locked', 'wiping', 'wiped');
    delete root.dataset.intro;
  }

  // ----------------------------------------------------------------- wipe
  // Geometry: the edge travels from just right of the rightmost piece to
  // the left edge of the leftmost one.
  let L = 0, R = 0, SOFT = 120;

  function measure() {
    let l = Infinity, r = -Infinity;
    for (const el of wipeEls) {
      if (el.id === 'intro-canvas') continue;      // full-viewport, --l stays 0
      const b = el.getBoundingClientRect();
      el.style.setProperty('--l', b.left.toFixed(1));
      l = Math.min(l, b.left);
      r = Math.max(r, b.right);
    }
    // The sticky note sits a little proud of its slot and tilts; give the
    // edge some room so it fully clears it.
    L = l; R = r + 24;
    SOFT = Math.max(80, Math.round((R - L) * 0.14));
    root.style.setProperty('--soft', SOFT);
    paint(shown);
  }

  let target = 0;   // where scrolling wants the wipe (0..1)
  let shown = 0;    // eased value on screen
  let raf = 0;
  let held = false;

  function paint(p) {
    const edge = R + SOFT - p * (R - L + SOFT);   // sweeps right → left
    root.style.setProperty('--wipe', edge.toFixed(1));
    root.classList.toggle('wiping', p > 0);
    root.classList.toggle('wiped', p >= 1);
  }

  function frame() {
    const d = target - shown;
    shown = Math.abs(d) < 0.002 ? target : shown + d * (reduceMotion ? 0.5 : 0.2);
    paint(shown);
    if (shown === 0 && target === 0 && held) { held = false; hold(false); }
    raf = shown === target ? 0 : requestAnimationFrame(frame);
  }

  function setTarget(v) {
    target = clamp01(v);
    if (target > 0 && !held) { held = true; hold(true); }
    stage = target >= 1 ? 1 : 0;
    root.dataset.intro = String(stage);
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function snapWipe(v) {
    cancelAnimationFrame(raf); raf = 0;
    target = shown = v;
    if (v > 0 && !held) { held = true; hold(true); }
    paint(v);
  }

  // ---------------------------------------------------------------- morph
  function morph(forward) {
    const a = nameEl.getBoundingClientRect();
    const b = wmFirst.getBoundingClientRect();
    const s = b.width / a.width;
    const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    const dy = (b.top + b.height / 2) - (a.top + a.height / 2);

    const atHero = 'translate(0px, 0px) scale(1)';
    const atNav = `translate(${dx}px, ${dy}px) scale(${s})`;
    const wmAtHero = `translate(${-dx}px, ${-dy}px) scale(${1 / s})`;
    const wmAtNav = 'translate(0px, 0px) scale(1)';
    const css = getComputedStyle(root);
    const ink = css.getPropertyValue('--ink').trim();
    const blue = css.getPropertyValue('--blueprint').trim();

    // keyframes written hero → nav; played backwards to go home
    const heroFrames = reduceMotion
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
          { transform: atHero, opacity: 1, color: ink, offset: 0 },
          { color: blue, offset: 0.6 },
          { opacity: 1, offset: 0.8 },
          { transform: atNav, opacity: 0, color: blue, offset: 1 },
        ];
    const wmFrames = reduceMotion
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [
          { transform: wmAtHero, opacity: 0, offset: 0 },
          { opacity: 0, offset: 0.8 },
          { transform: wmAtNav, opacity: 1, offset: 1 },
        ];
    const opts = {
      duration: MORPH_MS,
      easing: 'cubic-bezier(.65, 0, .35, 1)',
      direction: forward ? 'normal' : 'reverse',
      fill: 'both',
    };
    const anims = [nameEl.animate(heroFrames, opts), wmFirst.animate(wmFrames, opts)];
    return Promise.all(anims.map((x) => x.finished)).then(() => anims);
  }

  async function go(next) {
    if (busy) return;
    if (next === 2 && stage === 1) {
      busy = true;
      snapWipe(1);
      scrollTo(0, 0);
      stage = 2;
      const done = morph(true);
      root.dataset.intro = '2';          // header + page fade in on their delays
      park(true);                        // canvas is hidden from here: stop drawing it
      const anims = await done;
      intro.classList.add('is-done');
      anims.forEach((x) => x.cancel());  // CSS for stage 2 now holds the end state
      root.classList.remove('intro-locked');
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => root.classList.add('intro-settled'), SETTLE_MS);
      // The page was measured while locked; let scroll-driven code re-measure.
      window.ScrollTrigger?.refresh?.();
      busy = false;
    } else if (next === 1 && stage === 2) {
      busy = true;
      clearTimeout(settleTimer);
      root.classList.remove('intro-settled');   // the fade-out needs the transitions back
      root.classList.add('intro-locked');
      park(false);
      scrollTo(0, 0);
      intro.classList.remove('is-done');
      stage = 1;
      const done = morph(false);
      root.dataset.intro = '1';          // page and header chrome fade out
      const anims = await done;
      anims.forEach((x) => x.cancel());
      busy = false;
    }
  }

  const atTop = () => scrollY <= 1;

  // ---------------------------------------------------------------- wheel
  let armed = true;        // false from wipe-complete / stage change until the gesture ends
  let accum = 0;
  let gestureFromTop = false;
  let quiet = 0;

  const wheelPx = (e) => e.deltaY * (e.deltaMode === 1 ? LINE_PX : e.deltaMode === 2 ? innerHeight : 1);

  addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;                          // pinch-zoom
    const dy = wheelPx(e);
    if (armed && accum === 0) gestureFromTop = atTop();
    clearTimeout(quiet);
    quiet = setTimeout(() => { armed = true; accum = 0; }, GESTURE_GAP_MS);

    if (stage === 2) {
      const backFromTop = dy < 0 && gestureFromTop && atTop();
      if (!busy && armed && !backFromTop) return;   // ordinary page scroll
      e.preventDefault();
      if (busy || !armed) return;
      accum += dy;
      if (accum > -WHEEL_THRESHOLD) return;
      armed = false;
      go(1);
      return;
    }

    e.preventDefault();
    if (busy) return;

    // Fully wiped: a fresh downward gesture starts the morph.
    if (target >= 1 && dy > 0) {
      if (!armed) return;
      accum += dy;
      if (accum < WHEEL_THRESHOLD) return;
      armed = false;
      go(2);
      return;
    }

    // Otherwise scrub the wipe.
    const before = target;
    setTarget(target + dy / WIPE_WHEEL_PX);
    if (before < 1 && target >= 1) armed = false;  // momentum mustn't morph too
  }, { passive: false });

  // ---------------------------------------------------------------- touch
  let touchY = null;
  let touchLast = 0;
  let touchFromTop = false;
  let touchStartedWiped = false;

  addEventListener('touchstart', (e) => {
    touchY = touchLast = e.touches[0].clientY;
    touchFromTop = atTop();
    touchStartedWiped = target >= 1;
  }, { passive: true });

  addEventListener('touchmove', (e) => {
    if (touchY == null || e.touches.length > 1) return;
    const y = e.touches[0].clientY;
    const step = touchLast - y;                       // > 0: finger moves up = scroll down
    touchLast = y;
    if (stage === 2) {
      if (busy || (touchFromTop && y - touchY > 0)) e.preventDefault();
      return;
    }
    e.preventDefault();
    if (busy) return;
    if (touchStartedWiped && step > 0) return;        // this swipe is the morph swipe
    setTarget(target + step / WIPE_TOUCH_PX);
  }, { passive: false });

  addEventListener('touchend', (e) => {
    if (touchY == null) return;
    const travel = touchY - e.changedTouches[0].clientY; // > 0: swipe up = scroll down
    touchY = null;
    if (Math.abs(travel) < SWIPE_THRESHOLD) return;
    if (stage === 1 && touchStartedWiped && travel > 0) go(2);
    else if (stage === 2 && travel < 0 && touchFromTop && atTop()) go(1);
  });

  // ------------------------------------------------------------- keyboard
  const DOWN = new Set(['ArrowDown', 'PageDown', ' ', 'End']);
  const UP = new Set(['ArrowUp', 'PageUp', 'Home']);

  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    const down = DOWN.has(e.key), up = UP.has(e.key);
    if (stage < 2 && (down || up)) {
      e.preventDefault();
      if (busy || e.repeat) return;
      if (down) { if (target >= 1) go(2); else setTarget(target + 1 / 3); }
      else setTarget(target - 1 / 3);
    } else if (stage === 2 && up && atTop()) {
      e.preventDefault();
      if (!e.repeat) go(1);
    }
  });

  // Tabbing into the page (or a screen reader landing on a link) skips the
  // intro straight to the site, so nothing focusable is ever invisible.
  document.addEventListener('focusin', (e) => {
    if (stage === 2 || busy || e.target.closest('.intro')) return;
    snapWipe(1);
    stage = 1;
    go(2);
  });

  // -------------------------------------------------------- welcome line
  // Types in left to right over --type-ms once the fonts are in; the
  // strike lands on "website" the moment its last letter is revealed.
  function revealWelcome() {
    const strike = welcome.querySelector('.intro-strike');
    const w = welcome.getBoundingClientRect();
    const s = strike.getBoundingClientRect();
    const typeMs = parseFloat(getComputedStyle(root).getPropertyValue('--type-ms')) || 1000;
    const at = reduceMotion ? 0 : typeMs * clamp01((s.right - w.left) / w.width);
    welcome.classList.add('in');
    setTimeout(() => welcome.classList.add('struck'), at);
  }

  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(() => {
    measure();
    dispatchEvent(new Event('resize'));   // let the peel re-read the slot after font swaps
    requestAnimationFrame(revealWelcome);
  });
  addEventListener('resize', measure);
  measure();
}
