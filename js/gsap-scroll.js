/* gsap-scroll.js — optional pinned scroll sequences, additive over main.js
   and experience.js. Two flagship moments, both desktop + motion-OK only:

     1. Hero exploded diagram assembles then separates as the hero scrolls by.
     2. Photography contact sheet pins and scrolls sideways as a filmstrip.

   Everything is gated: if GSAP/ScrollTrigger did not load, or the viewer
   prefers reduced motion, or the viewport is below 900px, none of this runs
   and the page stays exactly as main.js/experience.js leave it. The <html>
   .gsap-on class (added only when a sequence is actually wired) is what
   unlocks the matching CSS in experience.css, so the styles never apply
   without the behaviour behind them. */
(function () {
  "use strict";

  if (typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") {
    return; /* CDN blocked or failed — plain page, no harm */
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);
  var ScrollTrigger = window.ScrollTrigger;

  var root = document.documentElement;
  var wired = false;
  var markWired = function () {
    if (!wired) {
      root.classList.add("gsap-on");
      wired = true;
    }
  };

  /* read a CSS length custom property off :root as a number of px */
  var cssPx = function (name) {
    return parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0;
  };
  /* live sticky-header height (experience.js publishes --head-now), with the
     static --headh as a fallback when that hasn't run yet */
  var headPx = function () {
    return cssPx("--head-now") || cssPx("--headh") || 132;
  };

  /* run each sequence only at >=900px; gsap.matchMedia tears the sequence
     down automatically (reverting DOM + killing triggers) below that. */
  var teardowns = [];
  var mm = gsap.matchMedia();

  mm.add("(min-width: 900px)", function () {
    photographyFilmstrip();
    ScrollTrigger.refresh();
    /* returned cleanup runs when the query stops matching (resize down) */
    return teardownAll;
  });

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }

  function teardownAll() {
    teardowns.splice(0).forEach(function (fn) {
      try { fn(); } catch (e) {}
    });
  }

  /* ── PHOTOGRAPHY HORIZONTAL FILMSTRIP ──────────────────────────────────
     Pin the section and translate the contact sheet on x. Grid view only:
     the section's own view-bar toggles .view-list (main.js), and list view
     opts out. We add listeners on the same buttons to build/tear the strip,
     leaving main.js's grid/list behaviour intact. Lightbox still works — the
     frame buttons and DOM are untouched, only the sheet's flow changes. */
  function photographyFilmstrip() {
    var section = document.getElementById("photography");
    if (!section) return;
    var sheet = section.querySelector(".contact-sheet");
    if (!sheet || sheet.children.length < 4) return;

    /* wrap the sheet in a clipping viewport + add a progress hairline */
    var viewport = document.createElement("div");
    viewport.className = "hstrip-viewport";
    sheet.parentNode.insertBefore(viewport, sheet);
    viewport.appendChild(sheet);

    var progress = document.createElement("div");
    progress.className = "hstrip-progress";
    /* inside the viewport so it stays pinned with the strip (as a sibling it
       scrolls in normal flow and drifts over the captions) */
    viewport.appendChild(progress);

    markWired();

    /* live tween while in grid view, or null in list view. The strip holds
       still until it is pinned under the header with every frame row fully in
       view, so the first photo is always seen before the sideways motion. */
    var strip = null; /* { main } or null */

    var distance = function () {
      return Math.max(0, sheet.scrollWidth - viewport.clientWidth);
    };

    var setProgress = function () {
      var d = distance();
      var x = d ? -gsap.getProperty(sheet, "x") / d : 0;
      progress.style.setProperty("--hp", (Math.max(0, Math.min(1, x)) * 100).toFixed(1) + "%");
    };

    var build = function () {
      if (strip || sheet.classList.contains("view-list")) return;
      sheet.classList.add("is-hstrip");
      /* y: 0 too: the sheet also has the 12px scroll-reveal rise (.reveal in
         manual.css). GSAP reads that into its own y the first time it sets a
         transform, then keeps it, so the strip sat 12px low and the bottom of
         every photo was cut off. */
      gsap.set(sheet, { x: 0, y: 0 });

      /* pinned: starts once the strip's top meets the header, then completes
         the whole traverse. */
      var main = gsap.fromTo(
        sheet,
        { x: 0, y: 0 },
        {
          x: function () { return -distance(); },
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: viewport,
            start: function () { return "top top+=" + headPx(); },
            end: function () { return "+=" + distance(); },
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: setProgress
          }
        }
      );

      strip = { main: main };
    };

    var tear = function () {
      if (!strip) return;
      [strip.main].forEach(function (t) {
        if (!t) return;
        if (t.scrollTrigger) t.scrollTrigger.kill();
        t.kill();
      });
      strip = null;
      gsap.set(sheet, { x: 0 });
      sheet.classList.remove("is-hstrip");
      progress.style.setProperty("--hp", "0%");
    };

    /* react to the section's own grid/list buttons (bound also by main.js) */
    var viewBar = section.querySelector(".view-bar");
    var onView = function (e) {
      var btn = e.target.closest("button[data-view]");
      if (!btn) return;
      /* main.js flips .view-list in the same click; defer to read final state */
      requestAnimationFrame(function () {
        if (sheet.classList.contains("view-list")) tear();
        else build();
        ScrollTrigger.refresh();
      });
    };
    if (viewBar) viewBar.addEventListener("click", onView);

    /* anything above the strip that changes height (the Design section's
       grid/list switch, lazy images, web fonts) moves where the pin should
       start. Without a refresh the strip pins at its old offset, in the
       middle of whichever section grew. Watch every earlier section and
       re-measure once it settles. */
    var refreshTimer = 0;
    var queueRefresh = function () {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(function () { ScrollTrigger.refresh(); }, 100);
    };
    var above = [];
    for (var el = section.previousElementSibling; el; el = el.previousElementSibling) above.push(el);
    var sizeWatch = typeof ResizeObserver !== "undefined" ? new ResizeObserver(queueRefresh) : null;
    if (sizeWatch) above.forEach(function (el) { sizeWatch.observe(el); });

    /* The strip is one screen tall minus the live header height (--head-now).
       The header compresses after the first few px of scroll, so the strip
       grows, but the pinned viewport kept the height it had at load and
       clipped the bottom of every photo. Re-measure when the header height
       changes. That happens near the top of the page, never while the strip
       is pinned, so skip it if the pin is active. */
    var onHead = function () {
      if (strip && strip.main && strip.main.scrollTrigger && strip.main.scrollTrigger.isActive) return;
      queueRefresh();
    };
    window.addEventListener("headchange", onHead);
    queueRefresh();   /* the header may have changed before this listener existed */

    build();

    teardowns.push(function () {
      if (viewBar) viewBar.removeEventListener("click", onView);
      if (sizeWatch) sizeWatch.disconnect();
      window.removeEventListener("headchange", onHead);
      clearTimeout(refreshTimer);
      tear();
      /* unwrap: put the sheet back where it was, drop scaffolding */
      if (viewport.parentNode) {
        viewport.parentNode.insertBefore(sheet, viewport);
        viewport.remove();
      }
      progress.remove();
    });
  }

})();
