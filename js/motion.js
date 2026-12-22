/* ბებო ბაბუ (Bebo Babu) — motion (GSAP 3 + ScrollTrigger).
   MOTION.mount(root, page) starts the animations for the page just rendered and returns a cleanup.
   1. Hero: lid lifts, gifts burst out of the box, float, follow the mouse, pop on hover, spin on click
   2. Pinned statement: gifts tumble into the open box, then the lid drops on (scrubbed to scroll)
   3. Pack the box: mystery parcels drop in one by one, counter ticks, "Ready!" pops, cart wiggles
   4. Side-flying gifts on sections marked data-fly
   Without GSAP (offline) or with reduced motion everything simply rests in place. */
(function () {
  "use strict";
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function mount(root) {
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST) { $$(".hero", root).forEach(function (h) { h.classList.add("no-gsap"); }); buildFly(root, false); return function () {}; }
    gsap.registerPlugin(ST);
    if (reduced) { buildFly(root, false); return function () {}; }
    var timers = [];
    var ctx = gsap.context(function () { hero(root, timers); pour(root); pack(root); buildFly(root, true); }, root);

    // positions shift once fonts arrive; re-measure the triggers
    var refresh = function () { ST.refresh(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    timers.push(setTimeout(refresh, 600));
    return function () { timers.forEach(clearTimeout); ctx.revert(); };
  }

  /* 1. Hero ---------------------------------------------------------------------------- */
  function hero(root, timers) { $$("[data-hero]", root).forEach(function (h) { heroOne(h, timers); }); }
  function heroOne(h, timers) {
    var gsap = window.gsap, stage = h.querySelector(".hero-stage"), lid = h.querySelector(".hero-box .box-lid");
    var data = $$(".gift", h).map(function (g) { return { el: g, pop: g.querySelector(".gift-pop"), img: g.querySelector(".sprite"), depth: parseFloat(g.getAttribute("data-depth")) || 1 }; });

    if (lid) gsap.timeline({ delay: .2 })
      .to(lid, { y: -54, rotation: -9, svgOrigin: "150 100", duration: .9, ease: "back.out(2.2)" })
      .to(lid, { y: -38, rotation: -5, svgOrigin: "150 100", duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 });

    // burst out of the box (box opening ≈ 50% / 56% of the stage)
    if (!document.hidden) {
      var sr = stage.getBoundingClientRect();
      var intro = data.map(function (d, i) {
        var r = d.el.getBoundingClientRect();
        return gsap.from(d.pop, { x: sr.width * .5 - (r.left - sr.left + r.width / 2), y: sr.height * .56 - (r.top - sr.top + r.height / 2), scale: .15, rotation: gsap.utils.random(-160, 160), opacity: 0, duration: 1.25, delay: .45 + i * .06, ease: "back.out(1.5)" });
      });
      timers.push(setTimeout(function () { intro.forEach(function (t) { if (t.progress() < 1) t.progress(1); }); }, 3200));
    }
    data.forEach(function (d) {
      gsap.to(d.img, { y: gsap.utils.random(8, 18) * d.depth * (Math.random() < .5 ? -1 : 1), rotation: "+=" + gsap.utils.random(-12, 12), duration: gsap.utils.random(2.4, 4.2), ease: "sine.inOut", yoyo: true, repeat: -1, delay: gsap.utils.random(0, 1.4) });
    });
    var movers = data.map(function (d) { return { d: d, x: gsap.quickTo(d.el, "x", { duration: .9, ease: "power3.out" }), y: gsap.quickTo(d.el, "y", { duration: .9, ease: "power3.out" }) }; });
    h.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = h.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
      movers.forEach(function (m) { m.x(nx * -60 * m.d.depth); m.y(ny * -44 * m.d.depth); });
    });
    h.addEventListener("pointerleave", function () { movers.forEach(function (m) { m.x(0); m.y(0); }); });
    data.forEach(function (d) {
      d.pop.addEventListener("pointerenter", function () { gsap.to(d.pop, { scale: 1.28, rotation: gsap.utils.random(-22, 22), duration: .5, ease: "back.out(3)", overwrite: "auto" }); });
      d.pop.addEventListener("pointerleave", function () { gsap.to(d.pop, { scale: 1, rotation: 0, duration: .7, ease: "elastic.out(1, .45)", overwrite: "auto" }); });
      d.pop.addEventListener("click", function () {
        gsap.timeline().to(d.pop, { y: -60 * d.depth, rotation: "+=360", scale: 1.15, duration: .45, ease: "power2.out" }).to(d.pop, { y: 0, scale: 1, rotation: 0, duration: .8, ease: "bounce.out" });
      });
    });
  }

  /* 2. Gifts pour into the box, then the lid drops on ------------------------------------- */
  function pour(root) { $$(".reveal-band", root).forEach(pourOne); }
  function pourOne(band) {
    var gsap = window.gsap, svg = band.querySelector(".pour svg"), items = $$(".pour-item", band), lid = band.querySelector(".pour-lid");
    gsap.set(items.concat([lid]), { transformOrigin: "50% 50%", smoothOrigin: false });
    var rows = [[0, 1, 2, 3], [4, 5, 6], [7, 8]];
    var tl = gsap.timeline({ scrollTrigger: { trigger: band, start: "top 15%", end: "bottom bottom", scrub: .7, invalidateOnRefresh: true } });
    // lid waits off-stage, gifts wait above the box
    gsap.set(lid, { y: -110, rotation: -12, opacity: 0 });
    rows.forEach(function (row, r) {
      var at = r * .6;
      row.forEach(function (i, k) {
        var el = items[i]; if (!el) return;
        tl.fromTo(el, { y: function () { return -gsap.utils.random(170, 220); }, x: function () { return gsap.utils.random(-30, 30); }, rotation: function () { return gsap.utils.random(-240, 240); } },
          { y: 0, x: 0, rotation: 0, duration: 1, ease: "power2.in", immediateRender: true }, at + k * .08)
          .fromTo(el, { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .12, ease: "back.out(2)", immediateRender: true }, at + k * .08);
      });
      tl.to(svg, { scaleY: .95, scaleX: 1.03, transformOrigin: "50% 100%", duration: .12, ease: "power2.out" }, at + 1)
        .to(svg, { scaleY: 1, scaleX: 1, duration: .35, ease: "elastic.out(1, .4)" }, at + 1.12);
    });
    var end = (rows.length - 1) * .6 + 1.4;
    tl.to(lid, { opacity: 1, duration: .08 }, end)
      .to(lid, { y: 0, rotation: 0, duration: 1, ease: "bounce.out" }, end)
      .to(svg, { scaleY: .93, scaleX: 1.04, transformOrigin: "50% 100%", duration: .12 }, end + .5)
      .to(svg, { scaleY: 1, scaleX: 1, duration: .4, ease: "elastic.out(1, .4)" }, end + .62)
      .to({}, { duration: .6 });
  }

  /* 3. Pack the box --------------------------------------------------------------------- */
  function pack(root) { $$("[data-pack]", root).forEach(packOne); }
  function packOne(band) {
    var gsap = window.gsap, svg = band.querySelector(".boxfill svg"), items = $$(".pack-item", band), done = band.querySelector(".boxfill-done");
    var badge = band.querySelector(".boxfill-count"), counter = band.querySelector("[data-box-count]"), lid = band.querySelector(".pack-lid");
    gsap.set(done, { scale: 0, rotation: -40 });
    gsap.set(items.concat([lid]), { transformOrigin: "50% 50%", smoothOrigin: false });
    var tl = gsap.timeline({ scrollTrigger: { trigger: band, start: "top top", end: "bottom bottom", scrub: .8, invalidateOnRefresh: true } });
    tl.fromTo(svg, { y: 60, scale: .9 }, { y: 0, scale: 1, duration: .5, ease: "back.out(2)" });
    var lands = [];
    items.forEach(function (el, i) {
      var at = .5 + i * .45, side = i % 2 ? 1 : -1;
      tl.fromTo(el, { y: function () { return -gsap.utils.random(160, 200); } }, { y: 0, duration: .85, ease: "power2.in", immediateRender: true }, at)
        .fromTo(el, { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2)", immediateRender: true }, at)
        .fromTo(el, { x: function () { return side * gsap.utils.random(20, 50); } }, { x: 0, duration: .85, ease: "power2.out", immediateRender: true }, at)
        .fromTo(el, { rotation: side * gsap.utils.random(160, 340) }, { rotation: 0, duration: .85, ease: "power2.out", immediateRender: true }, at)
        .to(svg, { scaleY: .96, scaleX: 1.02, transformOrigin: "50% 100%", duration: .07 }, at + .85)
        .to(svg, { scaleY: 1, scaleX: 1, duration: .3, ease: "elastic.out(1, .4)" }, at + .92);
      lands.push(at + .85);
    });
    var shut = lands[lands.length - 1] + .3;
    gsap.set(lid, { y: -120, rotation: -12, opacity: 0 });
    tl
      .to(lid, { opacity: 1, duration: .08 }, shut)
      .to(lid, { y: 0, rotation: 0, duration: .9, ease: "bounce.out" }, shut)
      .to(svg, { scaleY: .94, scaleX: 1.03, transformOrigin: "50% 100%", duration: .08 }, shut + .45)
      .to(svg, { scaleY: 1, scaleX: 1, duration: .35, ease: "elastic.out(1, .4)" }, shut + .53)
      .to(done, { scale: 1, rotation: 12, duration: .4, ease: "back.out(3)" }, shut + .7).to({}, { duration: .8 });
    var shown = -1, header = document.querySelector('.header-actions [data-open="cart"]');
    tl.eventCallback("onUpdate", function () {
      var tm = tl.time(), n = lands.filter(function (l) { return l <= tm; }).length;
      if (n === shown) return;
      if (counter) { counter.textContent = n; badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump"); }
      if (n === items.length && shown < n && header) { header.classList.remove("cart-wiggle"); void header.offsetWidth; header.classList.add("cart-wiggle"); }
      shown = n;
    });
  }

  /* 4. Side-flying gifts ------------------------------------------------------------------ */
  var FLY = {
    a: [["r", 4, 5, .8, "heart", -18], ["l", 64, 4.2, .7, "star", 24], ["l", 92, 6, 1.2, "bow", 12], ["r", 34, 7, 1.3, "parcel", -20]],
    b: [["l", 4, 6, 1.1, "candle", 16], ["l", 54, 4, .6, "heart", -10], ["r", 2, 4.4, .6, "star", 30], ["r", 92, 6.6, 1.3, "mug", -12]],
    c: [["l", 2, 5, .8, "sock", 10], ["l", 88, 7, 1.3, "parcel", -16], ["r", 94, 6, 1.1, "heart", 18], ["r", 18, 4.4, .7, "star", -30]],
    d: [["l", 44, 6.4, 1.2, "bow", 14], ["r", 26, 4.4, .7, "heart", -20], ["l", 84, 4, .6, "star", 30], ["r", 80, 6.8, 1.3, "yarn", -10]]
  };
  // Each gift sits fully inside the page, near its edge, in a spot where it covers no text, card or button.
  // It tries its usual height first, then a little higher or lower, then a little smaller; with no free spot it stays hidden.
  var CONTENT = "h1,h2,h3,h4,p,a,button,img,svg,input,textarea,select,label,li,.card,.quote-card,.social-dot,.chip,.btn,.badge,.checker-cell,.stack-card";
  function placeFly(b, narrow) {
    var sec = b.sec, sr = sec.getBoundingClientRect(), W = sr.width, H = sr.height, vw = window.innerWidth / 100;
    var mx = narrow ? 10 : 18, my = narrow ? 14 : 26, edge = narrow ? 10 : 16;
    var rects = $$(CONTENT, sec).filter(function (e) { return !e.closest(".fly-layer") && e.getClientRects().length; }).map(function (e) {
      // text that has not slid in yet sits 36px lower than where it will end up
      var r = e.getBoundingClientRect(), sh = e.closest(".reveal:not(.in)") ? 36 : 0;
      return { l: r.left - sr.left - mx, r: r.right - sr.left + mx, t: r.top - sr.top - sh - my, b: r.bottom - sr.top + my };
    }).filter(function (r) { return r.r - r.l > 2 * mx + 1 && r.b - r.t > 2 * my + 1; });
    // knitted borders drawn at the top or bottom edge of the section are off limits too
    ["::before", "::after"].forEach(function (ps) {
      var c = getComputedStyle(sec, ps); if (!c.content || c.content === "none" || c.content === "normal" || c.position !== "absolute") return;
      var h = parseFloat(c.height) || 0, t = c.top !== "auto" ? parseFloat(c.top) : H - parseFloat(c.bottom) - h;
      rects.push({ l: -9999, r: 9999, t: t - my, b: t + h + my });
    });
    var placed = [], shown = 0, max = narrow ? 2 : 4;
    var free = function (bx) {
      for (var k = 0; k < rects.length; k++) { var r = rects[k]; if (!(bx.r <= r.l || bx.l >= r.r || bx.b <= r.t || bx.t >= r.b)) return false; }
      for (k = 0; k < placed.length; k++) { r = placed[k]; if (!(bx.r <= r.l || bx.l >= r.r || bx.b <= r.t || bx.t >= r.b)) return false; }
      return true;
    };
    b.items.forEach(function (it) {
      var p = it.p, el = it.el, st = el.style, want = Math.min(p[2] * vw * (narrow ? 2.2 : 1.5), narrow ? 78 : 150);
      st.left = st.right = st.top = st.bottom = ""; el.hidden = true;
      if (shown >= max) return;
      var sizes = [want, want * .82, want * .66], shifts = [0, -.05, .05, -.1, .1, -.16, .16, -.24, .24];
      for (var a = 0; a < sizes.length; a++) {
        var size = sizes[a]; if (size < (narrow ? 38 : 48)) break;
        var pad = size * .2; // room for the gentle wobble and tilt
        for (var c = 0; c < shifts.length; c++) {
          var top = Math.max(10 + pad, Math.min(H - size - 10 - pad, (p[1] / 100 + shifts[c]) * H));
          var left = p[0] === "l" ? edge + pad : W - edge - pad - size;
          var bx = { l: left - pad, r: left + size + pad, t: top - pad, b: top + size + pad };
          if (free(bx)) {
            st.width = size + "px"; st.top = top + "px"; st[p[0] === "l" ? "left" : "right"] = (edge + pad) + "px";
            el.hidden = false; placed.push(bx); shown++; return;
          }
        }
      }
    });
  }
  function buildFly(root, animate) {
    var narrow = window.matchMedia("(max-width: 767px)").matches;
    var built = $$("[data-fly]", root).map(function (sec) {
      var preset = FLY[sec.getAttribute("data-fly")] || FLY.a, layer = document.createElement("div");
      layer.className = "fly-layer"; layer.setAttribute("aria-hidden", "true");
      var items = preset.map(function (p, i) {
        var el = document.createElement("span");
        el.className = "fly-item";
        el.style.cssText = "--r:" + p[5] + "deg";
        el.innerHTML = '<span class="fly-bob">' + window.ART.sprite(p[4], "", p[4] === "parcel" ? "gold" : "") + "</span>";
        layer.appendChild(el);
        return { el: el, bob: el.firstChild, img: el.firstChild.firstChild, side: p[0], depth: narrow ? p[3] * .35 : p[3], p: p, i: i };
      });
      sec.classList.add("has-fly"); sec.insertBefore(layer, sec.firstChild);
      var b = { sec: sec, items: items };
      placeFly(b, narrow);
      return b;
    });
    // keep them in the free space beside the content when the window changes size
    var replace = function () { var n = window.matchMedia("(max-width: 767px)").matches; built.forEach(function (b) { if (b.sec.isConnected) placeFly(b, n); }); };
    var again; window.addEventListener("resize", function () { clearTimeout(again); again = setTimeout(replace, 150); });
    // pictures and fonts can still change the layout after the page appears
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(replace);
    setTimeout(replace, 900); setTimeout(replace, 2500);
    if (!animate) return;
    var gsap = window.gsap, ST = window.ScrollTrigger, all = [];
    built.forEach(function (b) {
      var enter = gsap.timeline({ paused: true });
      b.items.forEach(function (p, i) {
        var dir = p.side === "l" ? -1 : 1;
        gsap.set(p.el, { xPercent: dir * 240, rotation: "-=" + dir * 300, scale: .4, opacity: 0 });
        enter.to(p.el, { xPercent: 0, rotation: "+=" + dir * 300, scale: 1, opacity: 1, duration: 1.1, ease: "elastic.out(1, .55)" }, i * .12);
        all.push(p);
      });
      ST.create({ trigger: b.sec, start: "top 85%", end: "bottom top", onEnter: function () { enter.timeScale(1).play(); }, onEnterBack: function () { enter.timeScale(1).play(); }, onLeaveBack: function () { enter.timeScale(1.8).reverse(); } });
      if (b.sec.getBoundingClientRect().top < window.innerHeight * .85) enter.progress(1);
      b.items.forEach(function (p) {
        var dir = p.side === "l" ? -1 : 1;
        gsap.to(p.bob, { y: gsap.utils.random(-6, 6) * p.depth, duration: gsap.utils.random(1.6, 2.6), ease: "sine.inOut", yoyo: true, repeat: -1, delay: gsap.utils.random(0, 1) });
        gsap.to(p.bob, { rotation: gsap.utils.random(8, 16) * dir, duration: gsap.utils.random(1.2, 2), ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.fromTo(p.img, { y: 12 * p.depth }, { y: -12 * p.depth, ease: "none", scrollTrigger: { trigger: b.sec, start: "top bottom", end: "bottom top", scrub: true } });
        p.img.addEventListener("pointerenter", function () {
          gsap.timeline().to(p.img, { scale: 1.3, rotation: "+=" + dir * 200, duration: .45, ease: "back.out(3)", overwrite: "auto" }).to(p.img, { scale: 1, duration: .8, ease: "elastic.out(1, .35)" });
        });
      });
    });
    var tumble = all.map(function (p) { return { p: p, go: gsap.quickTo(p.bob, "rotationX", { duration: .6, ease: "power3.out" }) }; });
    var settle;
    if (tumble.length) ST.create({ start: 0, end: "max", onUpdate: function (self) {
      var v = gsap.utils.clamp(-45, 45, self.getVelocity() / 45);
      tumble.forEach(function (t) { t.go(v * t.p.depth); });
      clearTimeout(settle); settle = setTimeout(function () { tumble.forEach(function (t) { t.go(0); }); }, 150);
    } });
  }

  window.MOTION = { mount: mount };
})();
