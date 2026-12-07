/*
 * Runtime half of the pre-push checks (static half: scripts/check-site.py).
 *
 * Paste into the devtools console on a page served locally (e.g.
 * http://localhost:8977/#home), or eval it from a test harness. It resolves
 * to a report object and also logs a table:
 *
 *   broken      <img> elements that finished loading with no pixels
 *   cls         cumulative layout shift so far (good < 0.1)
 *   longTasks   main-thread tasks over 50 ms since load, and the worst one
 *   scroll      scrolls the whole page in steps and times every frame:
 *               p50 / p95 / worst frame (ms) and the share of frames over
 *               ~2 vsyncs (33 ms). Needs the tab visible; a background tab
 *               throttles frames and the numbers mean nothing (reported).
 *   transfer    KB fetched by type (images, scripts, css, fonts, iframes)
 *   decodedImageMB  memory for the loaded images once decoded
 *
 * Read console errors with the browser's own console; this can't see
 * errors that happened before it ran.
 */
(async function runtimeCheck() {
  const report = {};
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const frame = () => new Promise((r) => requestAnimationFrame(r));

  // ---- broken images (only ones the browser has tried to load)
  report.broken = [...document.images]
    .filter((i) => i.complete && i.currentSrc && i.naturalWidth === 0)
    .map((i) => i.currentSrc.replace(location.origin, ''));

  // ---- layout shift + long tasks (buffered since navigation)
  const buffered = (type) => new Promise((resolve) => {
    const list = [];
    try {
      const po = new PerformanceObserver((l) => list.push(...l.getEntries()));
      po.observe({ type, buffered: true });
      setTimeout(() => { po.disconnect(); resolve(list); }, 50);
    } catch (_) { resolve(null); }
  });
  const shifts = await buffered('layout-shift');
  report.cls = shifts ? +shifts.filter((e) => !e.hadRecentInput).reduce((a, e) => a + e.value, 0).toFixed(3) : 'n/a';
  const longs = await buffered('longtask');
  report.longTasks = longs
    ? { count: longs.length, worstMs: Math.round(Math.max(0, ...longs.map((e) => e.duration))) }
    : 'n/a';

  // ---- scroll smoothness
  const html = document.documentElement;
  if (html.classList.contains('intro-locked')) {
    report.scroll = 'skipped: intro is showing (load with a #hash, e.g. /#home)';
  } else if (document.visibilityState !== 'visible') {
    report.scroll = 'skipped: tab not visible';
  } else {
    const max = html.scrollHeight - innerHeight;
    const startY = scrollY;
    const times = [];
    const longObs = [];
    let po;
    try {
      po = new PerformanceObserver((l) => longObs.push(...l.getEntries()));
      po.observe({ type: 'longtask' });
    } catch (_) { /* not supported */ }
    let last = await frame();
    // ~2.5 screens per second, like a brisk trackpad scroll
    const step = Math.max(40, Math.round(innerHeight / 24));
    const t0 = performance.now();
    let timedOut = false;
    for (let y = 0; y <= max; y += step) {
      scrollTo({ top: y, behavior: 'instant' });
      const now = await Promise.race([frame(), wait(1000).then(() => performance.now())]);
      times.push(now - last);
      last = now;
      if (performance.now() - t0 > 20000) { timedOut = true; break; }   // stay under harness timeouts
    }
    po && po.disconnect();
    scrollTo({ top: startY, behavior: 'instant' });
    times.sort((a, b) => a - b);
    const q = (p) => +times[Math.min(times.length - 1, Math.floor(p * times.length))].toFixed(1);
    report.scroll = {
      frames: times.length,
      p50: q(0.5),
      p95: q(0.95),
      worst: +times[times.length - 1].toFixed(1),
      over33ms: +(times.filter((t) => t > 33.4).length / times.length * 100).toFixed(1) + '%',
      longTasksDuringScroll: longObs.length,
      reachedBottom: !timedOut,
    };
  }

  // ---- transfer by type
  const by = {};
  for (const e of performance.getEntriesByType('resource')) {
    const n = e.name;
    const t = /\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/.test(n) ? 'images'
      : /\.(woff2?|ttf|otf)(\?|$)/.test(n) || n.includes('fonts.gstatic') ? 'fonts'
      : e.initiatorType === 'iframe' || /figures\/.*\.html/.test(n) ? 'iframes'
      : /\.css(\?|$)/.test(n) || n.includes('fonts.googleapis') ? 'css'
      : /\.m?js(\?|$)/.test(n) ? 'scripts' : 'other';
    by[t] = (by[t] || 0) + (e.encodedBodySize || e.transferSize || 0);
  }
  report.transferKB = Object.fromEntries(Object.entries(by).map(([k, v]) => [k, Math.round(v / 1024)]));
  report.transferKB.total = Object.values(report.transferKB).reduce((a, b) => a + b, 0);
  report.domNodes = document.getElementsByTagName('*').length;
  // memory the browser needs to hold the loaded images decoded (RGBA): the
  // cost of painting and moving them, e.g. in the scrolling filmstrip
  report.decodedImageMB = +([...document.images]
    .filter((i) => i.complete && i.naturalWidth)
    .reduce((a, i) => a + i.naturalWidth * i.naturalHeight * 4, 0) / 1048576).toFixed(1);

  console.table({
    broken: report.broken.length, cls: report.cls,
    longTasks: JSON.stringify(report.longTasks), scroll: JSON.stringify(report.scroll),
    transferKB: JSON.stringify(report.transferKB), decodedImageMB: report.decodedImageMB,
  });
  return report;
})();
