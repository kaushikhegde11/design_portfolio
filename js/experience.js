/* experience.js — single-scroll page enhancements only.
   Scrollspy (nav + right rail), hatch-divider draw-in, figure parallax.
   Runs alongside main.js, which still owns the menu, lightbox, filters,
   view toggles and base [data-reveal] fades. The page reads fine with all
   of this disabled — every section is plain content without it. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── live header height ──────────────────────────────────────────────
     The sticky header compresses on scroll, so its real height is unknown
     up front. Publish it as --head-now (px) for the sticky case-study bars
     and the photography strip to pin flush against; CSS/GSAP fall back to
     the static --headh when this hasn't run. */
  var headerEl = document.querySelector(".site-header");
  if (headerEl) {
    var root = document.documentElement;
    var headTick = false;
    var setHead = function () {
      headTick = false;
      /* the home page's nav row overlays the page once revealed (css/figures.css); count it */
      var navEl = headerEl.classList.contains("nav-revealed") ? headerEl.querySelector(".nav-reveal-inner") : null;
      root.style.setProperty(
        "--head-now",
        Math.round(headerEl.getBoundingClientRect().height + (navEl ? navEl.offsetHeight : 0)) + "px"
      );
    };
    var queueHead = function () {
      if (!headTick) {
        headTick = true;
        window.requestAnimationFrame(setHead);
      }
    };
    window.addEventListener("scroll", queueHead, { passive: true });
    window.addEventListener("resize", queueHead, { passive: true });
    setHead();
  }

  /* ── hide the centered back-to-top once the footer is on screen ────────
     The footer carries its own right-aligned link, so the floating centered
     one is redundant there; .at-footer fades it out (main.js still owns the
     mid-page scroll-based .is-visible toggle). */
  var backTopEl = document.querySelector(".back-top");
  var footerEl = document.querySelector(".site-footer");
  if (backTopEl && footerEl) {
    var footTick = false;
    var checkFooter = function () {
      footTick = false;
      /* hide only near the very bottom — when ~80px of footer is still pending */
      var r = footerEl.getBoundingClientRect();
      backTopEl.classList.toggle("at-footer", r.bottom - window.innerHeight <= 80);
    };
    var queueFooter = function () {
      if (!footTick) {
        footTick = true;
        window.requestAnimationFrame(checkFooter);
      }
    };
    window.addEventListener("scroll", queueFooter, { passive: true });
    window.addEventListener("resize", queueFooter, { passive: true });
    checkFooter();
  }

  /* invert the right-rail ticks to white while the blue footer panel sits under
     the rail — the rail is fixed at viewport centre, so watch a centre line */
  var railEl = document.querySelector(".scroll-rail");
  var bluePanel = document.querySelector(".fb-panel");
  if (railEl && bluePanel && "IntersectionObserver" in window) {
    var railIo = new IntersectionObserver(
      function (entries) {
        railEl.classList.toggle("over-footer", entries[0].isIntersecting);
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    railIo.observe(bluePanel);
  }

  /* rail hit area: 8px + the longest label at its hovered 1.5x size + the
     38px tick column. Measured on load, after fonts load and on resize
     only; nothing runs while the mouse moves. offsetWidth ignores the
     scale, so a resize during hover still measures the 1x width. */
  if (railEl) {
    var sizeRail = function () {
      var widest = 0;
      railEl.querySelectorAll(".rail-label").forEach(function (label) {
        widest = Math.max(widest, label.offsetWidth);
      });
      if (widest) document.documentElement.style.setProperty("--rail-hit", Math.ceil(8 + widest * 1.5 + 38) + "px");
    };
    sizeRail();
    window.addEventListener("resize", sizeRail, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeRail);

    /* WCAG 1.4.13: the hover veil covers the page, so Esc hides it (and the
       labels) without moving the pointer. It returns on the next hover. */
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && railEl.matches(":hover, :focus-within")) {
        railEl.classList.add("is-dismissed");
        railEl.style.removeProperty("--rail-shift");   /* rows close again */
      }
    });
    railEl.addEventListener("pointerleave", function () { railEl.classList.remove("is-dismissed"); });
    railEl.addEventListener("focusout", function () { railEl.classList.remove("is-dismissed"); });

    /* on hover the rows spread from 28px to 38px apart around the rail's
       centre. Shift the rail so the row you entered stays under the
       pointer: row i moves by 10i + 5 - 30, so shift by 25 - 10i. Runs
       once per entry, not on every mouse move. */
    var railLinks = Array.prototype.slice.call(railEl.querySelectorAll("a"));
    var GROW = 10;
    var anchorRow = function (link) {
      var i = railLinks.indexOf(link);
      if (i < 0) return;
      var half = (railLinks.length * GROW) / 2;
      railEl.style.setProperty("--rail-shift", (half - GROW * i - GROW / 2) + "px");
    };
    /* row from the resting layout (28px rows centred on the viewport), so a
       quick re-entry during the 160ms close still picks the right row */
    railEl.addEventListener("pointerenter", function (e) {
      var top = window.innerHeight / 2 - (railLinks.length * 28) / 2;
      var i = Math.floor((e.clientY - top) / 28);
      anchorRow(railLinks[Math.max(0, Math.min(railLinks.length - 1, i))]);
    });
    railEl.addEventListener("focusin", function (e) {
      if (!railEl.matches(":hover")) anchorRow(e.target.closest("a"));
    });
    var resetShift = function () {
      if (!railEl.matches(":hover, :focus-within")) railEl.style.removeProperty("--rail-shift");
    };
    railEl.addEventListener("pointerleave", resetShift);
    railEl.addEventListener("focusout", function () { window.setTimeout(resetShift, 0); });
  }

  var sections = Array.prototype.slice.call(
    document.querySelectorAll(".exp-section[id]")
  );
  if (!sections.length) return;

  /* ── scrollspy: highlight the nav + rail link for the section in view ── */
  var spyLinks = {};
  document
    .querySelectorAll('.scrollspy a[href^="#"], .scroll-rail a[href^="#"]')
    .forEach(function (a) {
      var id = a.getAttribute("href").slice(1);
      if (!id) return;
      (spyLinks[id] = spyLinks[id] || []).push(a);
    });

  var setActive = function (id) {
    Object.keys(spyLinks).forEach(function (key) {
      var on = key === id;
      spyLinks[key].forEach(function (a) {
        a.classList.toggle("is-active", on);
        if (a.matches(".site-nav a")) {
          if (on) a.setAttribute("aria-current", "page");
          else a.removeAttribute("aria-current");
        } else if (a.closest(".scroll-rail")) {
          /* tell screen readers which section the rail marks as current */
          if (on) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        }
      });
    });
  };

  if ("IntersectionObserver" in window) {
    /* pick the section with the most presence around the header line */
    var visible = {};
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          visible[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0;
        });
        var best = null;
        var bestRatio = 0;
        sections.forEach(function (s) {
          var r = visible[s.id] || 0;
          if (r > bestRatio) {
            bestRatio = r;
            best = s.id;
          }
        });
        if (best) setActive(best);
      },
      { rootMargin: "-40% 0px -40% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    sections.forEach(function (s) {
      spy.observe(s);
    });
  }

  /* ── hatch dividers: draw in left-to-right when they enter view ──────── */
  if ("IntersectionObserver" in window) {
    var dividers = document.querySelectorAll(".section-divider");
    var divIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            divIo.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    dividers.forEach(function (d) {
      divIo.observe(d);
    });
  }

  /* ── parallax: figures drift against the scroll ──────────────────────── */
  var layers = Array.prototype.slice.call(
    document.querySelectorAll(".parallax")
  );
  if (layers.length && !reduceMotion) {
    var ticking = false;
    var vh = window.innerHeight;

    var update = function () {
      ticking = false;
      layers.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        /* distance of element center from viewport center, normalized */
        var center = rect.top + rect.height / 2;
        var frac = (center - vh / 2) / vh; /* -~1 .. +~1 across the screen */
        var depth = parseFloat(el.dataset.depth) || 28; /* px of travel */
        el.style.setProperty("--p", (-frac * depth).toFixed(1) + "px");
      });
    };

    var onScroll = function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener(
      "resize",
      function () {
        vh = window.innerHeight;
        onScroll();
      },
      { passive: true }
    );
    update();
  }
})();
