/* ბებო ბაბუ (Bebo Babu) — illustration library.
   Every drawing is inline SVG coloured by CSS classes (c-*), so it follows the colours set in the admin panel.
   Box parts share one 300-unit-wide space: the lid sits on the base at translate(0,0). */
(function () {
  "use strict";

  /* ---- Small gift sprites, each drawn in a 100 × 100 box ---------------------------------- */
  var S = {
    heart: function () {
      return '<path class="c-shadow" d="M50 92C22 74 10 58 10 42h80c0 16-12 32-40 50z" transform="translate(4 4)"/>' +
        '<path class="c-rose" d="M50 86C20 66 8 50 8 34 8 20 19 10 31 10c9 0 15 5 19 12 4-7 10-12 19-12 12 0 23 10 23 24 0 16-12 32-42 52z"/>' +
        '<path class="c-rd" d="M50 86C30 73 18 61 12 49c10 10 22 17 38 21 16-4 28-11 38-21-6 12-18 24-38 37z"/>' +
        '<ellipse class="c-hi" cx="28" cy="28" rx="9" ry="6" transform="rotate(-30 28 28)"/>';
    },
    star: function () {
      return '<path class="c-shadow" d="M54 12l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" transform="translate(3 4)"/>' +
        '<path class="c-gold" d="M50 8l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z"/>' +
        '<path class="c-gd" d="M50 66l-23 13 5-26 18 13zM68 53l5 26-23-13z"/>' +
        '<path class="c-hi" d="M50 18l6 14-8 2z"/>';
    },
    bow: function () {
      return '<path class="c-gd" d="M50 50L30 88l10-3 6 9 6-38zM50 50l20 38-10-3-6 9-6-38z"/>' +
        '<path class="c-gold" d="M50 50C34 24 10 22 10 40c0 16 22 18 40 10zM50 50c16-26 40-28 40-10 0 16-22 18-40 10z"/>' +
        '<path class="c-gd" d="M50 50C38 40 22 34 16 40c8-2 20 2 34 10zM50 50c12-10 28-16 34-10-8-2-20 2-34 10z"/>' +
        '<circle class="c-gold" cx="50" cy="50" r="9"/><circle class="c-hi" cx="47" cy="47" r="3"/>';
    },
    candle: function () {
      return '<ellipse class="c-shadow" cx="52" cy="92" rx="30" ry="5"/>' +
        '<path class="c-butter" d="M50 6c7 9 9 15 9 20 0 6-4 10-9 10s-9-4-9-10c0-5 2-11 9-20z"/>' +
        '<path class="c-gold" d="M50 16c4 6 5 9 5 12 0 4-2 6-5 6s-5-2-5-6c0-3 1-6 5-12z"/>' +
        '<rect class="c-ink" x="49" y="34" width="2" height="8"/>' +
        '<rect class="c-cream" x="32" y="40" width="36" height="48" rx="6"/>' +
        '<rect class="c-rose" x="32" y="58" width="36" height="12"/>' +
        '<rect class="c-shade" x="58" y="40" width="10" height="48" rx="4"/>' +
        '<rect class="c-lilac" x="24" y="84" width="52" height="8" rx="4"/>';
    },
    sock: function () {
      return '<path class="c-shadow" d="M40 14h28v44c0 10-4 16-12 22L40 92c-8 5-20 4-24-4-4-9 0-16 8-21l16-11z" transform="translate(4 3)"/>' +
        '<path class="c-sage" d="M38 10h28v44c0 10-4 16-12 22L38 88c-8 5-20 4-24-4-4-9 0-16 8-21l16-11z"/>' +
        '<rect class="c-cream" x="38" y="10" width="28" height="14" rx="2"/>' +
        '<rect class="c-sd" x="38" y="27" width="28" height="4"/><rect class="c-sd" x="38" y="35" width="28" height="4"/>' +
        '<path class="c-sd" d="M14 84c-4-9 0-16 8-21l6 4c-6 4-9 10-6 17z"/>' +
        '<path class="c-sd" d="M54 76l10-8c0 4-2 8-6 12z"/>';
    },
    mug: function () {
      return '<ellipse class="c-shadow" cx="48" cy="90" rx="32" ry="5"/>' +
        '<path class="c-hi2" d="M36 6c-6 6 6 10 0 18M50 4c-6 6 6 10 0 18M64 6c-6 6 6 10 0 18" fill="none" stroke-width="4" stroke-linecap="round"/>' +
        '<path class="c-butter" d="M70 40h6c9 0 14 6 14 14s-5 14-14 14h-6v-8h6c4 0 6-3 6-6s-2-6-6-6h-6z"/>' +
        '<rect class="c-butter" x="16" y="30" width="58" height="58" rx="10"/>' +
        '<rect class="c-bd" x="60" y="30" width="14" height="58" rx="7"/>' +
        '<path class="c-rose" d="M44 70c-8-6-12-10-12-15 0-4 3-7 6-7 3 0 5 2 6 4 1-2 3-4 6-4 3 0 6 3 6 7 0 5-4 9-12 15z"/>' +
        '<rect class="c-hi" x="22" y="36" width="6" height="30" rx="3"/>';
    },
    glasses: function () {
      return '<g class="s-plum" fill="none" stroke-width="7" stroke-linecap="round">' +
        '<circle cx="28" cy="56" r="17"/><circle cx="72" cy="56" r="17"/><path d="M45 54c3-4 7-4 10 0M11 50L4 34M89 50l7-16"/></g>' +
        '<circle class="c-hi" cx="22" cy="50" r="5"/><circle class="c-hi" cx="66" cy="50" r="5"/>';
    },
    yarn: function () {
      return '<ellipse class="c-shadow" cx="50" cy="92" rx="30" ry="5"/>' +
        '<path class="c-gd" d="M70 14L88 4M78 20L94 12" stroke="currentColor" fill="none" style="stroke:var(--gold)" stroke-width="5" stroke-linecap="round"/>' +
        '<circle class="c-lilac" cx="48" cy="54" r="34"/>' +
        '<g class="s-ld" fill="none" stroke-width="4" stroke-linecap="round"><path d="M20 40c16 8 40 6 58-6M16 56c20 10 48 8 66-8M22 72c18 8 40 6 54-6M40 22c-8 14-10 40 0 64M58 22c8 16 8 42-4 62"/></g>' +
        '<circle class="c-hi" cx="34" cy="38" r="6"/>';
    },
    parcel: function () {
      return '<ellipse class="c-shadow" cx="52" cy="92" rx="34" ry="5"/>' +
        '<rect class="c-tone" x="16" y="36" width="70" height="54" rx="6"/>' +
        '<rect class="c-tone-d" x="70" y="36" width="16" height="54" rx="6"/>' +
        '<rect class="c-tone-l" x="12" y="28" width="78" height="16" rx="5"/>' +
        '<rect class="c-gold" x="44" y="28" width="14" height="62"/>' +
        '<path class="c-gold" d="M51 28C40 12 26 12 26 22c0 8 14 9 25 6zM51 28c11-16 25-16 25-6 0 8-14 9-25 6z"/>' +
        '<circle class="c-cream" cx="30" cy="66" r="10"/>' +
        '<text class="c-plum t-q" x="30" y="72" text-anchor="middle" font-size="17">?</text>';
    }
  };
  // Knitted-only icons from the brand book (no drawn version): they show as knitted pictures in both looks
  var EXTRA = ["thermos", "hat", "mitten", "tea", "key", "needles", "button", "bowred", "glasses-gold", "yarn-butter"];
  var NAMES = Object.keys(S).concat(EXTRA);
  // Pictures uploaded in the admin panel (Settings → Design) replace the drawings: { drawings: {heart: url}, box: {back, front, lid} }
  var custom = { drawings: {}, box: {} };
  function setCustom(c) { custom = { drawings: (c && c.drawings) || {}, box: (c && c.box) || {} }; }
  // Knitted pictures (images/knit/*.webp): every drawing and the Secret Box, stitch by stitch. Uploaded pictures still win.
  var knit = "";
  function setKnit(base) { knit = base || ""; }
  var knitSrc = function (name, tone) {
    if (EXTRA.indexOf(name) >= 0) return (knit || "images/knit/") + name + ".webp";
    if (!knit || NAMES.indexOf(name) < 0) return "";
    return knit + (name === "parcel" ? "parcel-" + (["rose", "sage", "lilac", "butter", "gold"].indexOf(tone) >= 0 ? tone : "gold") : name) + ".webp";
  };
  var picture = function (name, tone) { return custom.drawings[name] || knitSrc(name, tone); };

  function sprite(name, cls, tone) {
    var pic = picture(name, tone);
    if (pic) return '<img class="sprite ' + (knit && !custom.drawings[name] ? "is-knit " : "") + (cls || "") + '" src="' + pic + '" alt="" draggable="false">';
    var f = S[name] || S.parcel;
    return '<svg class="sprite ' + (cls || "") + '" viewBox="0 0 100 100" aria-hidden="true"' + (tone ? ' style="--tone:var(--' + tone + ')"' : "") + ">" + f() + "</svg>";
  }
  // A sprite placed inside a larger SVG scene: centre (x, y), size in scene units, rotation.
  function place(name, x, y, size, rot, cls, tone) {
    var k = (size / 100).toFixed(3);
    // the outer <g> carries no transform, so animations can move it freely
    var pic = picture(name, tone);
    var body = pic ? '<image href="' + pic + '" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>' : (S[name] || S.parcel)();
    return '<g class="' + (cls || "") + '"' + (tone ? ' style="--tone:var(--' + tone + ')"' : "") + '><g transform="translate(' + x + " " + y + ')"><g transform="rotate(' + (rot || 0) + ") scale(" + k + ') translate(-50 -50)">' + body + "</g></g></g>";
  }

  /* ---- The Secret Box, in parts ----------------------------------------------------------- */
  // base interior (the dark opening behind the gifts)
  // knitted box colour: plum everywhere, red or forest for the grandma / grandpa product pictures
  var boxColour = "plum", BOX_COLOURS = { plum: "plum", red: "badge", forest: "forest" };
  var boxImg = function (part) {
    if (custom.box[part]) return '<image href="' + custom.box[part] + '" x="0" y="0" width="300" height="240" preserveAspectRatio="xMidYMid meet"/>';
    return knit ? '<image href="' + knit + "box-" + part + "-" + boxColour + '.webp" x="0" y="0" width="300" height="240" preserveAspectRatio="none"/>' : "";
  };
  function boxBack() {
    if (custom.box.back || knit) return boxImg("back");
    return '<ellipse class="c-shadow" cx="150" cy="226" rx="126" ry="12"/>' +
      '<path class="c-tone-dd" d="M40 72L66 46h168l26 26z"/>' +
      '<path class="c-tone-d" d="M66 46h168l-8 8H74z" opacity=".6"/>';
  }
  // base front face (in front of the gifts)
  function boxFront(label) {
    if (custom.box.front || knit) return boxImg("front");
    return '<rect class="c-tone" x="40" y="70" width="220" height="152" rx="9"/>' +
      '<rect class="c-tone-d" x="226" y="70" width="34" height="152" rx="9"/>' +
      '<rect class="c-tone-l" x="40" y="70" width="220" height="7" rx="3"/>' +
      '<rect class="c-gold" x="136" y="70" width="28" height="152"/>' +
      '<rect class="c-gd" x="156" y="70" width="8" height="152"/>' +
      (label === false ? "" :
        '<g transform="translate(205 160) rotate(-8)"><circle class="c-cream" r="24"/><circle class="c-tone-l" r="24" fill="none" style="fill:none;stroke:var(--gold)" stroke-width="2.5" stroke-dasharray="4 4"/>' +
        '<text class="c-plum t-q" y="11" text-anchor="middle" font-size="32">?</text></g>') +
      '<path class="c-hi" d="M52 90v110" stroke-width="6" style="stroke:rgba(255,255,255,.35)" stroke-linecap="round"/>';
  }
  function bowAt(x, y, k) {
    return '<g class="box-bow" transform="translate(' + x + " " + y + ") scale(" + (k || 1) + ')">' +
      '<path class="c-gd" d="M0 0l-16 26 8-2 4 7 4-31zM0 0l16 26-8-2-4 7-4-31z"/>' +
      '<path class="c-gold" d="M0 0C-14-22-36-24-36-8c0 13 20 14 36 8zM0 0c14-22 36-24 36-8 0 13-20 14-36 8z"/>' +
      '<path class="c-gd" d="M0 0c-10-8-24-12-30-8 8-1 18 2 30 8zM0 0c10-8 24-12 30-8-8-1-18 2-30 8z"/>' +
      '<circle class="c-gold" r="8"/><circle class="c-hi" cx="-3" cy="-3" r="2.5"/></g>';
  }
  // the lid: top face, band, ribbon, bow — sits exactly on the base at translate(0,0)
  function lid() {
    if (custom.box.lid || knit) return boxImg("lid");
    return '<path class="c-tone-l" d="M30 70L60 38h180l30 32z"/>' +
      '<path class="c-gold" d="M138 70l6-32h12l6 32z"/>' +
      '<rect class="c-tone" x="26" y="66" width="248" height="36" rx="8"/>' +
      '<rect class="c-tone-d" x="236" y="66" width="38" height="36" rx="8"/>' +
      '<rect class="c-gold" x="136" y="66" width="28" height="36"/><rect class="c-gd" x="156" y="66" width="8" height="36"/>' +
      bowAt(150, 40, 1.15);
  }
  function closedBox(tone, extra) {
    return '<g style="--tone:var(--' + (tone || "rose") + ')">' + boxBack() + boxFront() + '<g class="box-lid">' + lid() + "</g>" + (extra || "") + "</g>";
  }

  /* ---- Product pictures (used until real photos are added in the admin panel) ------------- */
  // variant 0: closed box · 1: open box with gifts peeking out · 2: the gifts laid out
  // who the box is for changes the closed-box picture: same plum box, gold ribbon and "?" tag, with their own things on it
  function closedFor(tone, kind, colour) {
    // c: knitted colour of this box (the drawn look uses the matching brand colour)
    var box = function (x, y, k, c) {
      c = BOX_COLOURS[c] ? c : "plum"; boxColour = c;
      var out = '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">' + closedBox(knit ? tone : BOX_COLOURS[c] === "plum" ? tone : BOX_COLOURS[c]) + "</g>";
      boxColour = "plum"; return out;
    };
    if (kind === "grandma") // her mug on the lid, a ball of yarn with knitting needles at the side
      return box(0, 46, 1, colour || "red") + place("mug", 94, 88, 76, -6) + place("needles", 50, 222, 84, -4) + place("yarn-butter", 56, 246, 104, -6) + place("heart", 264, 72, 50, 14);
    if (kind === "grandpa") // his winter hat on the lid, a thermos at the side
      return box(0, 46, 1, colour || "forest") + place("hat", 92, 86, 82, -10) + place("thermos", 258, 236, 92, 8) + place("star", 42, 74, 42, -14);
    if (kind === "both") // two boxes, one for each: her mug on the big one, his hat on the small one
      return box(0, 58, .7, colour || "red") + box(118, 118, .6, colour || "forest") + place("mug", 66, 96, 54, -6) + place("hat", 182, 148, 58, 10) + place("heart", 128, 60, 46, -8) + place("star", 272, 104, 34, 14);
    return '<g transform="translate(0 46)">' + closedBox(tone) + "</g>" + place("heart", 46, 64, 56, -16) + place("star", 262, 92, 44, 14);
  }
  function boxArt(tone, art, variant, kind, colour) {
    art = art && art.length ? art : ["heart", "star", "candle", "mug"];
    var inner;
    if (variant === 1) {
      // the open box keeps the colour of the closed one (red for grandma, forest for grandpa)
      var oc = BOX_COLOURS[colour] ? colour : ({ grandma: "red", grandpa: "forest", both: "red" })[kind] || "plum";
      boxColour = oc; if (!knit && oc !== "plum") tone = BOX_COLOURS[oc];
      inner = '<g style="--tone:var(--' + tone + ')" transform="translate(0 52)">' + boxBack() +
        place(art[0], 96, 40, 82, -14) + place(art[1] || "heart", 152, 22, 92, 6) + place(art[2] || "star", 208, 40, 78, 16) +
        boxFront() + "</g>" +
        '<g style="--tone:var(--' + tone + ')" transform="translate(-46 -30) rotate(-14 150 70)">' + lid() + "</g>";
      boxColour = "plum";
    } else if (variant === 2) {
      inner = place(art[0], 82, 92, 96, -10) + place(art[1] || "heart", 214, 84, 90, 12) + place("parcel", 150, 166, 118, 0, "", tone) +
        place(art[2] || "star", 74, 226, 84, 8) + place(art[3] || "bow", 224, 222, 90, -8);
    } else {
      inner = kind ? closedFor(tone, kind, colour) : '<g transform="translate(0 46)">' + closedBox(tone) + "</g>" + place(art[0] === "heart" ? "star" : "heart", 46, 64, 56, -16) + place("star", 262, 92, 44, 14);
    }
    return '<svg class="box-art" viewBox="0 0 300 300" aria-hidden="true">' + inner + "</svg>";
  }

  /* ---- Logo mark ------------------------------------------------------------------------- */
  var logo = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="22" width="32" height="20" rx="3" fill="currentColor"/>' +
    '<rect x="5" y="15" width="38" height="9" rx="3" fill="currentColor"/><rect x="21" y="15" width="6" height="27" fill="var(--gold)"/>' +
    '<path d="M24 15C19 6 11 6 11 11c0 4 7 5 13 4zM24 15c5-9 13-9 13-4 0 4-7 5-13 4z" fill="var(--gold)"/>' +
    '<text x="33" y="37" text-anchor="middle" font-size="11" font-weight="900" fill="var(--gold)" class="t-q">?</text></svg>';

  /* ---- Line icons ------------------------------------------------------------------------- */
  var st = ' fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var I = {
    arrow: '<svg viewBox="0 0 24 24"' + st + ' stroke-width="2.6"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    left: '<svg viewBox="0 0 24 24"' + st + ' stroke-width="2.6"><path d="M19 12H5m6-6-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24"' + st + ' stroke-width="2.6"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    chev: '<svg viewBox="0 0 24 24"' + st + ' stroke-width="3"><path d="m6 9 6 6 6-6"/></svg>',
    bag: '<svg viewBox="0 0 24 24"' + st + '><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    menu: '<svg viewBox="0 0 24 24"' + st + ' stroke-width="2.6"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    close: '<svg viewBox="0 0 24 24"' + st + ' stroke-width="2.6"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    truck: '<svg viewBox="0 0 24 24"' + st + '><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    cash: '<svg viewBox="0 0 24 24"' + st + '><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>',
    // greeting card: a card with a folded corner and a heart on it
    card: '<svg viewBox="0 0 24 24"' + st + '><path d="M5 4.5h11l3 3V20H5z"/><path d="M16 4.5v3h3"/><path d="M12 16.5s-3.2-1.9-3.2-3.9c0-1.2 1-2 1.9-2 .6 0 1.1.4 1.3.9.2-.5.7-.9 1.3-.9.9 0 1.9.8 1.9 2 0 2-3.2 3.9-3.2 3.9z"/></svg>',
    bankcard: '<svg viewBox="0 0 24 24"' + st + '><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19"/><path d="M6 15h4"/></svg>',
    box: '<svg viewBox="0 0 24 24"' + st + '><path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13"/><path d="M12 7C10 3 7 3 7 5s3 2 5 2zM12 7c2-4 5-4 5-2s-3 2-5 2z"/></svg>',
    heart: '<svg viewBox="0 0 24 24"' + st + '><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"' + st + ' stroke-width="1.8"><path d="M3 6h18v12H3z"/><path d="m3 7 9 7 9-7"/></svg>',
    phone: '<svg viewBox="0 0 24 24"' + st + '><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    pin: '<svg viewBox="0 0 24 24"' + st + '><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.8 11.8 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3z"/></svg>',
    ig: '<svg viewBox="0 0 24 24"' + st + '><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    tt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 3c.3 2.3 1.7 3.8 4 4v3.2c-1.5 0-2.8-.4-4-1.2V15a6 6 0 1 1-6-6v3.3A2.7 2.7 0 1 0 12.7 15V3z"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8V6.5c0-.8.5-1 1-1h2V2h-3c-3 0-4 2-4 4.3V8H8v3.5h2V22h4V11.5h2.7L17 8z"/></svg>',
    globe: '<svg viewBox="0 0 24 24"' + st + '><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/></svg>',
    tick: '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="✓"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    cross: '<svg class="cross" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" role="img" aria-label="✕"><path d="M7 7l10 10M17 7 7 17"/></svg>'
  };

  window.ART = { setCustom: setCustom, setKnit: setKnit, knitted: function () { return !!knit; }, sprite: sprite, place: place, names: NAMES, boxBack: boxBack, boxFront: boxFront, lid: lid, bowAt: bowAt, closedBox: closedBox, boxArt: boxArt, logo: logo, icons: I };
})();
