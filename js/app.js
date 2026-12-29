/* ბებო ბაბუ (Bebo Babu) — site script.
   1. Helpers  2. Content + language  3. Chrome (header, menus, footer, drawers)
   4. Cart  5. Shared pieces  6. Sections (every page is a list of these, edited in the admin panel)
   7. Pages  8. Router  9. Interactions  10. Orders (email + WhatsApp)
   Every text, price, colour, button and section comes from /content — the files the admin panel edits. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var ART = window.ART, I = ART.icons;

  /* 1. Helpers ---------------------------------------------------------------------------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TONES = ["rose", "sage", "lilac", "butter", "gold", "cream"];
  var tone = function (x) { return TONES.indexOf(x) > -1 ? x : "rose"; };
  var artName = function (n) { return ART.names.indexOf(n) > -1 ? n : "parcel"; };
  var sp = function (n, cls, tn) { return ART.sprite(artName(n), cls, tn ? tone(tn) : ""); };
  var arr = function (x) { return Array.isArray(x) ? x : []; };
  var uidN = 0, uid = function (p) { uidN += 1; return p + uidN; };
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked: keep in memory */ } }
  };
  // links typed in the admin panel: a page of the site (#...), a web address, mail or phone
  var link = function (x) { x = String(x || "").trim(); return /^(#|\/|https?:\/\/|mailto:|tel:)/i.test(x) ? esc(x) : "#"; };
  // Preview mode (?preview=1): content comes straight from the GitHub repo, so admin-panel changes can be seen before they are published
  var REPO = "lnsanteladze-hash/Secret-box", PREVIEW = /[?&]preview(=|&|$)/.test(location.search), BASE = "";
  var upl = function (x) { return BASE && /^\/?images\/uploads\//.test(x) ? BASE + x.replace(/^\//, "") : x; };
  var LOGO = { light: "images/brand/logo-long-plum.webp", dark: "images/brand/logo-long-cream.webp", padlock: "images/brand/padlock.webp" };
  // both versions are in the page; the stylesheet shows plum words on light colours and cream words on dark ones
  var logoArt = function () { return '<span class="logo-art"><img class="logo-on-light" src="' + LOGO.light + '" alt="' + esc(D.site.brand.name) + '" width="748" height="202"><img class="logo-on-dark" src="' + LOGO.dark + '" alt="' + esc(D.site.brand.name) + '" width="850" height="228"></span>'; };
  var imgSrc = function (x) { x = String(x || "").trim(); return x && /^(\/|https?:\/\/|images\/|data:image\/)/i.test(x) ? esc(upl(x)) : ""; };

  /* 2. Content + language ------------------------------------------------------------------- */
  var D = {}, lang = "ka";
  var t = function (x) { if (x == null) return ""; if (typeof x !== "object") return String(x); return x.ka != null ? String(x.ka) : ""; }; // Georgian only
  var price = function (n) { n = Number(n) || 0; var s = n % 1 ? n.toFixed(2) : String(n); return s + " " + D.site.settings.currency; };
  var fill = function (s) { return String(s).replace(/\s*\{price\}\s*/g, " ").replace(/\{time\}/g, t(D.site.settings.deliveryTime)); };
  var tx = function (x) { return esc(fill(t(x))); };
  var br = function (x) { return tx(x).replace(/\n/g, "<br>"); };
  var U = function (k) { return D.site.ui[k]; };
  var PN = function (k) { return D.site.pageNames[k]; };

  var FILES = ["settings", "design", "labels", "products", "faq", "reviews", "occasions",
    "pages/home", "pages/shop", "pages/box", "pages/faq", "pages/contact", "pages/order", "pages/legal", "pages/custom"];
  function previewBase() {
    if (!PREVIEW) return Promise.resolve("");
    var raw = "https://raw.githubusercontent.com/" + REPO + "/";
    return fetch("https://api.github.com/repos/" + REPO + "/commits/main", { cache: "no-store", headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { return raw + j.sha + "/"; }, function () { return raw + "main/"; });
  }
  function load() {
    return previewBase().then(function (base) { BASE = base; return Promise.all(FILES.map(function (f) {
      return fetch(BASE + "content/" + f + ".json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(f + ".json: " + r.status); return r.json(); });
    })); }).then(function (all) {
      var got = {}; FILES.forEach(function (f, i) { got[f] = all[i]; });
      D.site = {}; [got.settings, got.labels].forEach(function (part) { Object.keys(part).forEach(function (k) { D.site[k] = part[k]; }); });
      D.design = got.design || {};
      D.products = arr(got.products.products); D.faq = arr(got.faq.groups); D.reviews = arr(got.reviews.reviews); D.occasions = arr(got.occasions.occasions);
      D.pages = {}; FILES.filter(function (f) { return f.indexOf("pages/") === 0; }).forEach(function (f) { D.pages[f.slice(6)] = got[f]; });
    });
  }
  // Colours, fonts and replacement pictures from content/design.json (Settings → Design in the admin panel)
  var cssUrl = function (src) { return 'url("' + String(src).replace(/["\\\n]/g, encodeURIComponent) + '")'; };
  function applySettings() {
    var G = D.design || {}, c = G.palette || {}, root = document.documentElement.style, hex = /^#[0-9a-f]{3,8}$/i;
    var map = { plum: "--plum", plumDeep: "--plum-deep", ink: "--ink", cream: "--cream", white: "--white", gold: "--gold", rose: "--rose", sage: "--sage", lilac: "--lilac", butter: "--butter", badge: "--badge", forest: "--forest" };
    Object.keys(map).forEach(function (k) { if (hex.test(c[k] || "")) root.setProperty(map[k], c[k]); });
    var det = G.details || {};
    Object.keys(det).forEach(function (group) {
      var g = det[group] || {};
      Object.keys(g).forEach(function (k) { if (hex.test(g[k] || "")) root.setProperty(k === "muted" ? "--muted" : "--k-" + k, g[k]); });
    });
    var FONTS = { pixel: '"SB Pixel", "SB Round", "SB Sans", sans-serif', round: '"SB Round", "SB Sans", sans-serif', sans: "var(--font-body)", serif: '"SB Serif", serif' };
    var hd = (G.typography || {}).headings; hd = FONTS[hd] ? hd : (G.artStyle === "drawn" ? "round" : "pixel");
    root.setProperty("--font-display", FONTS[hd]);
    var im = G.images || {};
    var bgImg = imgSrc(im.pageBackground);
    if (bgImg) { root.setProperty("--k-pageImage", cssUrl(upl(im.pageBackground))); root.setProperty("--k-pageImageSize", im.pageBackgroundSize === "cover" ? "cover" : "auto"); }
    var fav = imgSrc(im.favicon); if (fav) { var l = $('link[rel="icon"]'); if (l) l.setAttribute("href", upl(im.favicon)); }
    // the logo is always a picture (the brand book: never type the name next to the padlock)
    LOGO.light = imgSrc(im.logo) || "images/brand/logo-long-plum.webp";
    LOGO.dark = imgSrc(im.logoDark) || "images/brand/logo-long-cream.webp";
    LOGO.padlock = imgSrc(im.padlock) || "images/brand/padlock.webp";
    var ld = $("#loading img"); if (ld) ld.setAttribute("src", LOGO.padlock);
    var pics = function (o) { var out = {}; Object.keys(o || {}).forEach(function (k) { var v = imgSrc(o[k]); if (v) out[k] = v; }); return out; };
    var icons = pics(im.icons); Object.keys(icons).forEach(function (k) { if (I[k] != null) I[k] = '<img class="ico-img" src="' + icons[k] + '" alt="">'; });
    ART.setCustom({ box: pics(im.box), drawings: pics(im.drawings) });
    ART.setKnit(G.artStyle === "drawn" ? "" : "images/knit/"); // knitted pictures, unless switched off in Settings → Design
    document.documentElement.classList.toggle("is-knit", G.artStyle !== "drawn");
  }
  function pickLang() {
    lang = "ka"; // the site is Georgian only
    document.documentElement.lang = lang;
    var m = $('meta[name="description"]'); if (m && D.site.seo) m.setAttribute("content", t(D.site.seo.description));
  }
  var byId = function (id) { return D.products.find(function (p) { return p.id === id; }); };
  var wa = function (text) { var n = String(D.site.contact.whatsapp || "").replace(/\D/g, ""); return "https://wa.me/" + n + (text ? "?text=" + encodeURIComponent(text) : ""); };

  /* 3. Chrome ------------------------------------------------------------------------------- */
  var btn = function (label, href, cls, attrs) {
    var l = esc(label);
    return href ? '<a class="btn ' + (cls || "") + '" href="' + href + '" data-label="' + l + '"' + (attrs || "") + "><span>" + l + "</span></a>"
      : '<button class="btn ' + (cls || "") + '" type="button" data-label="' + l + '"' + (attrs || "") + "><span>" + l + "</span></button>";
  };
  var btnGroup = function (label, href, chipCls, btnCls, icon) {
    var l = esc(label);
    return '<a class="btn-group" href="' + href + '"><span class="chip ' + (chipCls || "") + '">' + (icon || I.arrow) + '</span><span class="btn ' + (btnCls || "") + '" data-label="' + l + '"><span>' + l + "</span></span></a>";
  };
  // a { label, link } button from the admin panel; nothing when the label is empty
  var dataBtn = function (b, chipCls, btnCls) { return b && t(b.label) ? btnGroup(t(b.label), link(b.link), chipCls, btnCls) : ""; };
  function media(p, v) {
    var imgs = arr(p.images), src = imgSrc(imgs[v]);
    if (src) return '<img src="' + src + '" alt="' + tx(p.name) + '" loading="lazy">';
    var kind = p.look && p.look !== "auto" ? p.look : ({ grandma: "grandma", grandpa: "grandpa", pair: "both", both: "both" })[p.for] || "";
    return ART.boxArt(tone(p.tone), arr(p.art).map(artName), v, kind === "plain" ? "" : kind, p.boxColour && p.boxColour !== "auto" ? p.boxColour : "");
  }
  var toneStyle = function (x) { return ' style="--tone:var(--' + tone(x) + ')"'; };

  function chrome() {
    var S = D.site, C = S.contact, X = S.menuExtras || {};
    var socials = '<a href="' + link(C.instagram) + '" aria-label="Instagram">' + I.ig + '</a><a href="' + link(C.tiktok) + '" aria-label="TikTok">' + I.tt + '</a><a href="' + link(C.facebook) + '" aria-label="Facebook">' + I.fb + "</a>";
    var boxesMega = '<div class="mega"><div class="wrap mega-grid' + (X.showPromo === false ? " mega-grid--3" : "") + '">' +
      D.products.slice(0, 3).map(function (p) { return '<a class="mega-tile" href="#box-' + esc(p.id) + '"' + toneStyle(p.tone) + '><div class="img">' + media(p, 0) + "</div><small>" + price(p.price) + "</small><span>" + tx(p.name) + "</span></a>"; }).join("") +
      // the last card of the drop-down: help with choosing, straight to WhatsApp (or any link set in the admin panel)
      (X.showPromo === false ? "" : (function () {
        var pl = String((X.promoButton || {}).link || "whatsapp").trim(), toWa = /^(whatsapp|wa)$/i.test(pl);
        return '<a class="mega-promo" href="' + (toWa ? esc(wa()) : link(pl)) + '"' + (toWa ? ' target="_blank" rel="noopener"' : "") + '><div class="promo-art">' + sp("heart") + '</div><div class="h3">' + br(X.promo) + '</div><span class="btn btn--gold" data-label="' + tx((X.promoButton || {}).label) + '"><span>' + (toWa ? I.wa + " " : "") + tx((X.promoButton || {}).label) + "</span></span></a>";
      })()) +
      "</div></div>";
    var occMega = '<div class="mega"><div class="wrap mega-grid mega-occ">' +
      D.occasions.slice(0, 5).map(function (o) { return '<a class="mega-tile" href="#shop"' + toneStyle(o.tone) + '><div class="img">' + occArt(o) + "</div><small>" + tx(o.when) + "</small><span>" + tx(o.name) + "</span></a>"; }).join("") + "</div></div>";
    var menu = arr(S.menu).map(function (m) {
      var drop = m.dropdown === "boxes" ? boxesMega : m.dropdown === "occasions" ? occMega : "";
      return '<div class="nav-item"><a class="nav-pill" href="' + link(m.link) + '">' + tx(m.label) + (drop ? I.chev : "") + "</a>" + drop + "</div>";
    }).join("");

    $("#top").innerHTML =
      '<a class="sr-only" href="#" data-skip>' + tx(U("skip")) + "</a>" +
      '<header class="site-header"><div class="wrap">' +
        '<a class="logo" href="#home" aria-label="' + esc(S.brand.name) + '">' + logoArt() + "</a>" +
        '<nav class="main-nav" aria-label="Main">' + menu + "</nav>" +
        '<div class="header-actions">' +
          '<button class="icon-chip" type="button" data-open="cart" aria-label="' + tx(PN("cart")) + '">' + I.bag + '<span class="cart-count" data-n="0">0</span></button>' +
          '<button class="icon-chip burger" type="button" data-open="menu" aria-label="' + tx(U("menu")) + '">' + I.menu + "</button>" +
        "</div></div></header>";

    var F = S.footer;
    $("#bottom").innerHTML =
      '<footer class="site-footer"><div class="wrap"><div class="footer-top">' +
        '<div class="footer-col"><a class="logo" href="#home">' + logoArt() + '</a><p style="margin-top:18px">' + tx(F.text) + '</p><div class="socials">' + socials + "</div></div>" +
        '<div class="footer-col"><h3>' + tx(F.orderTitle) + "</h3><p>" + tx(F.orderText) + "</p>" + btn(t(F.sayHi), wa(), "btn--wa", ' rel="noopener"') +
          '<p style="margin-top:16px">' + esc(C.phone) + "<br>" + esc(C.email) + "<br>" + tx(C.hours) + "</p></div>" +
        '<ul class="giant-links">' + arr(F.links).map(function (l) { return '<li><a href="' + link(l.link) + '">' + tx(l.label) + "</a></li>"; }).join("") + "</ul>" +
      "</div>" +
      '<div class="footer-bottom"><span>' + tx(F.rights) + "</span><nav>" + arr(F.smallLinks).map(function (l) { return '<a href="' + link(l.link) + '">' + tx(l.label) + "</a>"; }).join("") + "</nav></div>" +
      (F.showBigName === false ? "" : '<div class="footer-giant" aria-hidden="true"><img src="' + LOGO.dark + '" alt="" width="850" height="228"></div>') +
      "</div></footer>" +
      '<div class="scrim" data-close></div>' +
      '<aside class="drawer" id="cart-drawer" aria-label="' + tx(U("yourBag")) + '" aria-hidden="true"><div class="drawer-head"><span class="h3">' + tx(U("yourBag")) + '</span><button class="chip chip--white" type="button" data-close aria-label="' + tx(U("close")) + '">' + I.close + "</button></div>" +
        '<div class="drawer-body"><div class="cart-lines"></div></div>' +
        '<div class="drawer-foot"><div class="cart-deal"></div><div class="sum-row sum-row--total"><span>' + tx(U("total")) + '</span><span class="cart-subtotal"></span></div>' +
          btn(t(U("checkout")), "#order", "btn--block") + btn(t(U("viewCart")), "#cart", "btn--light btn--block") + "</div></aside>" +
      '<aside class="drawer mobile-nav" id="menu-drawer" aria-label="' + tx(U("menu")) + '" aria-hidden="true"><div class="drawer-head"><a class="logo" href="#home">' + logoArt() + '</a><button class="chip chip--white" type="button" data-close aria-label="' + tx(U("close")) + '">' + I.close + "</button></div>" +
        '<div class="drawer-body"><a href="#home">' + tx(PN("home")) + "</a>" + arr(S.menu).map(function (m) { return '<a href="' + link(m.link) + '">' + tx(m.label) + "</a>"; }).join("") + '<a href="#cart">' + tx(PN("cart")) + "</a></div></aside>" +
      '<div class="toast" role="status" aria-live="polite"></div>';
  }
  function openPanel(name) {
    closePanels();
    var p = { cart: $("#cart-drawer"), menu: $("#menu-drawer") }[name]; if (!p) return;
    p.classList.add("on"); p.setAttribute("aria-hidden", "false"); $(".scrim").classList.add("on");
  }
  function closePanels() {
    $$(".drawer.on").forEach(function (p) { p.classList.remove("on"); p.setAttribute("aria-hidden", "true"); });
    var s = $(".scrim"); if (s) s.classList.remove("on");
  }
  var toastT;
  function toast(msg) { var el = $(".toast"); el.textContent = msg; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove("on"); }, 2600); }

  /* 4. Cart ---------------------------------------------------------------------------------- */
  var cart = [];
  function loadCart() {
    try { cart = JSON.parse(store.get("sgb-cart")) || []; } catch (e) { cart = []; }
    if (!Array.isArray(cart)) cart = [];
    cart = cart.filter(function (l) { return l && byId(l.id) && l.qty > 0; });
  }
  function saveCart() { store.set("sgb-cart", JSON.stringify(cart)); renderCart(); }
  var isPhone = function () { return window.matchMedia("(max-width: 767px)").matches; };
  function addToCart(id, qty, quiet) {
    var p = byId(id); if (!p || p.soldOut) return;
    var l = cart.find(function (x) { return x.id === id; });
    if (l) l.qty += qty || 1; else cart.push({ id: id, qty: qty || 1 });
    saveCart(); if (!quiet) toast(fill(t(U("added"))).replace("{name}", t(p.name)));
    var row = $('.cart-lines .line-item[data-id="' + id + '"]'); if (row) { row.classList.remove("just-added"); void row.offsetWidth; row.classList.add("just-added"); }
    var chip = $('.header-actions [data-open="cart"]'); if (chip) { chip.classList.remove("cart-wiggle"); void chip.offsetWidth; chip.classList.add("cart-wiggle"); }
  }
  function setQty(id, q) { cart = cart.map(function (l) { return l.id === id ? { id: id, qty: q } : l; }).filter(function (l) { return l.qty > 0; }); saveCart(); }
  // "any two boxes" deal: every two single boxes (any mix) cost the same as the ready-made pair box.
  // Same rule as netlify/functions/pay-create.mjs, so the bank charges exactly what the cart shows.
  function priceCart(lines) {
    var pair = D.products.filter(function (p) { return p.for === "pair" && !p.hidden && Number(p.price) > 0; })[0];
    var units = [], out = {}, full = 0;
    lines.forEach(function (l) { var p = byId(l.id); if (!p) return; var pr = Number(p.price) || 0; full += pr * l.qty; out[l.id] = 0;
      for (var i = 0; i < l.qty; i++) { if (pair && p.for !== "pair") units.push({ id: l.id, pr: pr }); else out[l.id] += pr; } });
    units.sort(function (a, b) { return b.pr - a.pr; });
    units.forEach(function (u, i) {
      var isSecond = i % 2 === 1;
      out[u.id] += isSecond ? Math.max(0, Number(pair.price) - units[i - 1].pr) : u.pr;
    });
    var total = Object.keys(out).reduce(function (s, k) { return s + out[k]; }, 0);
    return { lines: out, total: total, full: full, discount: Math.max(0, full - total), pairPrice: pair ? Number(pair.price) : 0, singles: units.length };
  }
  var subtotal = function () { return priceCart(cart).total; };
  // for the Google Sheet: one ბებო + one ბაბუ become one "ბებო + ბაბუ" line, so most orders are a single row
  function sheetBoxes(lines) {
    var pair = D.products.filter(function (p) { return p.for === "pair" && !p.hidden; })[0];
    var n = { grandma: 0, grandpa: 0 }, other = [];
    lines.forEach(function (l) { var p = byId(l.id); if (p && pair && (p.for === "grandma" || p.for === "grandpa")) n[p.for] += l.qty; else other.push({ id: l.id, qty: l.qty }); });
    if (!pair) return lines.map(function (l) { return l.id + ":" + l.qty + ":" + priceCart([l]).total; }).join(",");
    var m = Math.min(n.grandma, n.grandpa), out = [], pairQty = m;
    other.forEach(function (o) { if (o.id === pair.id) pairQty += o.qty; else out.push(o); });
    if (pairQty) out.unshift({ id: pair.id, qty: pairQty });
    ["grandma", "grandpa"].forEach(function (f) { var left = n[f] - m, p = D.products.filter(function (x) { return x.for === f; })[0]; if (left && p) out.push({ id: p.id, qty: left }); });
    return out.map(function (l) { return l.id + ":" + l.qty + ":" + priceCart([l]).total; }).join(",");
  }
  // the discount line + "add one more" hint, shown in the bag, the cart page and the order summary
  function dealHTML() {
    var pc = priceCart(cart), h = "";
    if (pc.discount > 0) h += '<div class="sum-row deal-row"><span>' + tx(U("pairDiscount")).replace("{pair}", price(pc.pairPrice)) + "</span><span>−" + price(pc.discount) + "</span></div>";
    if (pc.pairPrice && pc.singles % 2 === 1) h += '<p class="deal-hint">' + tx(U("pairHint")).replace("{pair}", price(pc.pairPrice)) + "</p>";
    return h;
  }
  // delivery is included in every box's price: there is no separate fee anywhere
  var deliveryFee = function () { return 0; };
  var onCart = null;
  function lineHTML(l, big) {
    var p = byId(l.id), q = '<div class="qty' + (big ? "" : " qty--sm") + '"' + (big ? "" : ' style="margin-top:8px"') + '><button type="button" data-q="-1" aria-label="−">−</button><input value="' + l.qty + '" inputmode="numeric" aria-label="' + tx(U("quantity")) + '"><button type="button" data-q="1" aria-label="+">+</button></div>';
    return '<div class="line-item" data-id="' + esc(p.id) + '"' + toneStyle(p.tone) + '><a class="thumb" href="#box-' + esc(p.id) + '">' + media(p, 0) + "</a>" +
      '<div><div class="name">' + tx(p.name) + '</div><div class="price">' + price(p.price) + "</div>" + (big ? "" : q) + '<button class="remove" type="button" data-remove>' + tx(U("remove")) + "</button></div>" +
      (big ? q + '<div class="price line-total">' + price(p.price * l.qty) + "</div>" : "") + "</div>";
  }
  function renderCart() {
    var n = cart.reduce(function (s, l) { return s + l.qty; }, 0), st = subtotal(), fee = deliveryFee(st);
    $$(".cart-count").forEach(function (c) { c.textContent = n; c.setAttribute("data-n", n); });
    $$(".cart-subtotal").forEach(function (c) { c.textContent = price(st); });
    $$(".cart-deal").forEach(function (c) { c.innerHTML = dealHTML(); });
    $$(".cart-delivery").forEach(function (c) { c.textContent = st ? (fee ? price(fee) : t(U("free"))) : "—"; });
    var lines = $(".cart-lines");
    if (lines) lines.innerHTML = cart.length ? cart.map(function (l) { return lineHTML(l); }).join("")
      : '<div class="empty-note">' + sp("parcel", "", "rose") + '<p class="h3">' + tx(U("emptyBag")) + "</p>" + btnGroup(t(U("startShopping")), "#shop", "chip--gold") + "</div>";
    if (onCart) onCart();
  }

  /* 5. Shared pieces ------------------------------------------------------------------------- */
  function badgeHTML(p) {
    if (p.soldOut) return '<span class="badge">' + tx(U("soldOut")) + "</span>";
    var b = t(p.badge); if (!b) return "";
    return '<span class="badge' + (p.compare > p.price ? "" : " badge--fav") + '">' + esc(b) + "</span>";
  }
  var priceHTML = function (p) { return '<div class="price">' + price(p.price) + (p.compare > p.price ? "<s>" + price(p.compare) + "</s>" : "") + "</div>"; };
  function cardHTML(p) {
    var add = p.soldOut ? btn(t(U("soldOut")), null, "", " disabled") : btn(t(U("addToCart")), null, "", ' data-add="' + esc(p.id) + '"');
    return '<article class="card"' + toneStyle(p.tone) + '><div class="media-wrap"><a class="media" href="#box-' + esc(p.id) + '">' + badgeHTML(p) + media(p, 0) + "</a>" +
      '<div class="card-actions">' + add + '<a class="chip chip--white" href="#box-' + esc(p.id) + '" aria-label="' + tx(U("details")) + '">' + I.arrow + "</a></div></div>" +
      '<div class="card-body"><h3 class="card-title"><a href="#box-' + esc(p.id) + '">' + tx(p.name) + '</a></h3><div class="card-sub">' + tx(p.short) + "</div>" + priceHTML(p) + "</div></article>";
  }
  var crumbs = function (items) {
    var back = null; items.forEach(function (i) { if (i[1]) back = i; });
    return '<nav class="crumbs" aria-label="Breadcrumb"><a href="#home">' + tx(PN("home")) + "</a>" + items.map(function (i) { return " / " + (i[1] ? '<a href="' + i[1] + '">' + tx(i[0]) + "</a>" : "<span>" + tx(i[0]) + "</span>"); }).join("") + "</nav>" +
      '<a class="crumb-back" href="' + (back ? back[1] : "#home") + '">' + I.left + "<span>" + tx(back ? back[0] : PN("home")) + "</span></a>";
  };
  function occArt(o) { var src = imgSrc(o.image); return src ? '<img class="cover" src="' + src + '" alt="' + tx(o.name) + '" loading="lazy">' : '<div class="art-trio">' + arr(o.art).slice(0, 3).map(function (a) { return sp(a); }).join("") + "</div>"; }
  function galleryHTML(p) {
    var slides = "", dots = "";
    for (var i = 0; i < 3; i++) { slides += '<div class="slide' + (i ? "" : " on") + '">' + media(p, i) + "</div>"; dots += "<i" + (i ? "" : ' class="on"') + "></i>"; }
    return '<div class="gallery" data-gallery' + toneStyle(p.tone) + ">" + slides +
      '<button class="chip chip--white prev" type="button" aria-label="' + tx(U("previous")) + '">' + I.left + '</button><button class="chip chip--white next" type="button" aria-label="' + tx(U("next")) + '">' + I.right + '</button><div class="dots">' + dots + "</div></div>";
  }
  function buyBlock(p) {
    var add = p.soldOut ? btn(t(U("soldOut")), null, "", " disabled") : btn(t(U("addToCart")), null, "", ' data-add="' + esc(p.id) + '"');
    return '<ul class="hints">' + arr(p.hints).map(function (h) { return "<li><b>?</b>" + tx(h) + "</li>"; }).join("") + "</ul>" +
      '<span class="field-label">' + tx(U("quantity")) + "</span>" +
      '<div class="buy-row"><div class="qty"><button type="button" data-q="-1" aria-label="−">−</button><input value="1" inputmode="numeric" aria-label="' + tx(U("quantity")) + '"><button type="button" data-q="1" aria-label="+">+</button></div>' +
      add + "</div>" +
      (p.soldOut ? "" : btn(t(U("orderNow")), null, "btn--gold btn--block", ' data-buy-now="' + esc(p.id) + '"'));
  }
  function askCard(b) {
    return '<div class="ask-card reveal">' + sp("parcel", "", "rose") + '<h3 class="h2">' + br(b.askTitle) + "</h3><p>" + tx(b.askText) + "</p>" + btn(t(b.askButton), wa(), "btn--wa", ' rel="noopener"') + "</div>";
  }
  var BG = { cream: "paper", white: "bg-white", plum: "bg-plum", deep: "bg-deep", rose: "tone-rose", sage: "tone-sage", lilac: "tone-lilac", butter: "tone-butter", gold: "tone-gold" };
  var bg = function (x, d) { return BG[x] || BG[d] || "paper"; };
  var dark = function (x) { return x === "plum" || x === "deep"; };

  /* 6. Sections ------------------------------------------------------------------------------- */
  // Each section type turns its admin-panel fields into HTML. ctx carries the page context
  // (which box is shown, which filter is on) and collects set-up functions to run once on the page.
  var B = {};

  B.hero = function (b, ctx) {
    var gifts = [["heart", 18, 30, 15, -10, 1, ""], ["star", 84, 26, 11, 15, .6, ""], ["candle", 12, 64, 15, -8, 1.2, ""], ["mug", 88, 60, 16, 10, 1.1, ""],
      ["sock", 30, 12, 13, 20, .8, ""], ["yarn", 68, 9, 13, -12, .7, ""], ["heart", 90, 86, 11, 8, 1.3, ""], ["bow", 8, 90, 13, -15, 1, ""], ["parcel", 50, 4, 13, 6, .5, "gold"]];
    var giftHTML = gifts.map(function (g) {
      return '<span class="gift" data-depth="' + g[5] + '" style="--x:' + g[1] + "%;--y:" + g[2] + "%;--s:" + g[3] + ";--r:" + g[4] + 'deg;--t:' + (3 + (g[1] % 3) * .6) + 's"><span class="gift-pop">' + sp(g[0], "", g[6]) + "</span></span>";
    }).join("");
    var ring = t(b.ring);
    var rid = uid("ring"), bid = uid("rib"), photo = imgSrc(b.image);
    return '<section class="hero" data-hero><div class="wrap hero-inner">' +
      '<div class="hero-copy"><h1 class="display reveal">' + br(b.title) + '</h1><p class="lead reveal reveal-d1">' + tx(b.lead) + '</p><div class="reveal reveal-d2">' + dataBtn(b.button, "chip--gold", "btn--cream") + "</div></div>" +
      '<div class="hero-stage">' + (ring ? '<div class="hero-sticker" aria-hidden="true"><svg class="ring" viewBox="0 0 120 120"><defs><path id="' + rid + '" d="M60,60 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0"/></defs>' +
        '<path class="seal" d="' + scallop(60, 60, 54, 4.5, 20) + '"/><circle class="seal-line" cx="60" cy="60" r="48.5"/><circle class="seal-in" cx="60" cy="60" r="31"/>' +
        '<text><textPath href="#' + rid + '" textLength="249" lengthAdjust="spacing">' + esc(ring) + "</textPath></text></svg>" +
        '<span class="mini mini--padlock"><img src="' + LOGO.padlock + '" alt="" draggable="false"></span></div>' : "") +
        (photo ? '<div class="hero-photo"><img src="' + photo + '" alt="" fetchpriority="high"></div>' : '<div class="hero-box"><svg viewBox="0 0 300 240" aria-hidden="true">' + ART.closedBox(tone(b.boxColour)) + "</svg></div>") +
        '<div class="gifts" aria-hidden="true">' + giftHTML + "</div></div></div>" +
      // under the curved ribbon, the next section's own background (dots and all) continues up to the curve
      (t(b.ribbon) ? '<div class="hero-foot ' + (ctx && ctx.nextBg || "paper") + '" aria-hidden="true"></div><svg class="ribbon" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
        '<defs><pattern id="' + bid + 'k" patternUnits="userSpaceOnUse" width="160" height="140"><image href="images/knit/tex-mid-18.webp" width="160" height="140"/></pattern></defs>' +
        '<path id="' + bid + '" d="M-80,340 C200,130 560,40 900,112 C1150,166 1330,262 1520,326" fill="none" style="stroke:var(--gold)" stroke-width="92"/>' +
        // knitted texture and two sewn seams along the ribbon's edges
        '<path class="rib-knit" d="M-80,340 C200,130 560,40 900,112 C1150,166 1330,262 1520,326" fill="none" stroke="url(#' + bid + 'k)" stroke-width="92"/>' +
        '<path class="rib-seam" d="M-80,340 C200,130 560,40 900,112 C1150,166 1330,262 1520,326" fill="none" stroke-width="80" stroke-dasharray="14 10"/>' +
        '<path class="rib-cover" d="M-80,340 C200,130 560,40 900,112 C1150,166 1330,262 1520,326" fill="none" stroke-width="73"/>' +
        '<path class="rib-knit" d="M-80,340 C200,130 560,40 900,112 C1150,166 1330,262 1520,326" fill="none" stroke="url(#' + bid + 'k)" stroke-width="73"/>' +
        '<text dy="16"><textPath href="#' + bid + '" startOffset="0%">' + esc(Array(12).join(t(b.ribbon))) + "</textPath></text></svg>" : "") + "</section>";
  };

  // a wavy-edged circle, like a wax seal or a stamped sticker
  function scallop(cx, cy, r, d, n) {
    var pt = function (a, rr) { return (cx + rr * Math.cos(a)).toFixed(2) + "," + (cy + rr * Math.sin(a)).toFixed(2); };
    var path = "M" + pt(0, r - d);
    for (var i = 0; i < n; i++) { var a0 = i / n * 2 * Math.PI, a1 = (i + 1) / n * 2 * Math.PI; path += " Q" + pt((a0 + a1) / 2, r + d) + " " + pt(a1, r - d); }
    return path + "Z";
  }
  B.who = function (b) {
    var items = arr(b.items);
    return '<section class="section paper who"><div class="wrap"><p class="kicker reveal">' + tx(b.kicker) + '</p><div class="who-stage"><ul>' +
      items.map(function (it, i) { return "<li" + (i ? "" : ' class="on"') + '><a href="' + link(it.link) + '">' + tx(it.label) + "</a></li>"; }).join("") + "</ul>" +
      items.map(function (it, i) { return '<div class="who-set' + (i ? "" : " on") + '" aria-hidden="true">' + arr(it.art).slice(0, 3).map(function (a, k) { return sp(a, "w" + (k + 1)); }).join("") + "</div>"; }).join("") +
      "</div></div></section>";
  };

  B.intro = function (b) {
    var cols = arr(b.cards).map(function (f, i) {
      var chip = f.link ? '<a class="chip" href="' + link(f.link) + '" aria-label="' + tx(f.title) + '">' + I.arrow + "</a>" : "";
      var text = '<div class="checker-cell tone-' + tone(f.tone) + ' reveal">' + chip + '<h3 class="h3">' + tx(f.title) + "</h3><p>" + tx(f.text) + "</p></div>";
      var src = imgSrc(f.image);
      var art = '<div class="checker-cell art tone-' + tone(f.tone) + ' reveal reveal-d1">' + (src ? '<img class="cover" src="' + src + '" alt="" loading="lazy">' : sp(f.art, "", f.tone === "butter" ? "lilac" : f.tone === "sage" ? "rose" : "butter")) + "</div>";
      return '<div class="checker-col">' + (i % 3 === 1 ? art + text : text + art) + "</div>";
    }).join("");
    return '<section class="section bg-white" data-fly="a"><div class="wrap"><div class="intro' + (t(b.lead) ? "" : " intro--solo") + '"><h2 class="h0 reveal">' + br(b.title) + "</h2>" + (t(b.lead) ? '<p class="lead reveal reveal-d1">' + tx(b.lead) + "</p>" : "") + '</div><div class="checker">' + cols + "</div></div></section>";
  };

  B.pour = function (b) {
    var mound = [[86, 150, "heart", -12], [124, 160, "candle", 8], [166, 150, "mug", -6], [208, 160, "sock", 14], [104, 120, "star", -20],
      [150, 128, "yarn", 10], [196, 120, "bow", -8], [130, 104, "glasses", 6], [172, 104, "parcel", 0]];
    return '<section class="reveal-band" aria-label="' + tx(b.text) + '"><div class="reveal-sticky">' +
      arr(b.stickers).slice(0, 3).map(function (s, i) { return '<span class="sticker sticker--' + "abc"[i] + '" aria-hidden="true">' + tx(s) + "</span>"; }).join("") +
      '<p class="reveal-text" data-words>' + tx(b.text) + "</p>" +
      '<div class="pour" aria-hidden="true"><svg viewBox="0 0 300 240"><g style="--tone:var(--' + tone(b.boxColour) + ')">' + ART.boxBack() +
        '<g class="pour-items">' + mound.map(function (m) { return ART.place(m[2], m[0], m[1], 50, m[3], "pour-item", m[2] === "parcel" ? "gold" : ""); }).join("") + "</g>" +
        ART.boxFront() + '<g class="pour-lid">' + ART.lid() + "</g></g></svg></div></div></section>";
  };

  B.boxes = function (b) {
    var list = D.products.filter(function (p) { return !b.show || b.show === "all" || p.for === b.show; });
    return '<section class="section paper" data-fly="c"><div class="wrap"><div class="intro" style="margin-bottom:44px"><div><p class="kicker reveal">' + tx(b.kicker) + '</p><h2 class="h0 reveal reveal-d1">' + br(b.title) + "</h2></div>" +
      '<div class="reveal" style="justify-self:end">' + dataBtn(b.button) + '</div></div><div class="grid3">' + list.map(cardHTML).join("") + "</div></div></section>";
  };

  B.featured = function (b) {
    var fp = byId(b.product) || D.products[0]; if (!fp) return "";
    var band = ""; for (var i = 0; i < 6; i++) band += "<span>" + tx(b.band) + '</span><i>✦</i><span class="ghosted">' + tx(b.band2) + "</span><i>✦</i>";
    return '<section class="bg-cream featured"><div class="featured-box"><h2 class="sr-only">' + tx(b.band) + '</h2><div class="pick-band marquee" aria-hidden="true" style="--dur:26s"><div class="marquee-track">' + band + "</div></div>" +
      '<div class="feature-product">' + galleryHTML(fp) + '<div class="p-info" data-buy' + toneStyle(fp.tone) + '><span class="tag">' + tx((D.pages.shop.filters || {})[fp.for] || "") + '</span><h3 class="h2">' + tx(fp.name) + "</h3>" + priceHTML(fp) +
        '<p class="ship-note">' + I.truck + "<span>" + tx(U("deliveryNote")) + '</span></p><p class="desc">' + tx(fp.desc) + "</p>" + buyBlock(fp) +
        '<p style="margin-top:18px"><a class="text-link" href="#box-' + esc(fp.id) + '">' + tx(U("details")) + "</a></p></div></div></div></section>";
  };

  B.pack = function (b) {
    var parcels = [[84, 150, 62, "butter"], [124, 156, 64, "lilac"], [176, 156, 64, "gold"], [216, 150, 62, "cream"], [104, 118, 66, "rose"], [150, 112, 68, "sage"], [196, 118, 66, "butter"]];
    return '<section class="box-band paper" style="--tone:var(--rose)" data-pack aria-label="' + tx(b.title) + '"><div class="box-sticky">' +
      arr(b.stickers).slice(0, 2).map(function (s, i) { return '<span class="sticker sticker--' + "de"[i] + '" aria-hidden="true">' + tx(s) + "</span>"; }).join("") +
      '<div class="wrap box-head"><p class="kicker">' + tx(b.kicker) + '</p><h2 class="h0">' + tx(b.title) + "</h2>" +
        '<div class="switch" role="group"><button type="button" aria-pressed="true" data-pack-for="grandma">' + tx(b.grandma) + '</button><button type="button" aria-pressed="false" data-pack-for="grandpa">' + tx(b.grandpa) + "</button></div></div>" +
      '<div class="boxfill" aria-hidden="true"><svg viewBox="0 0 300 240"><g>' + ART.boxBack() +
        '<g class="pack-items">' + parcels.map(function (q, k) { return ART.place("parcel", q[0], q[1], q[2], 0, "pack-item", q[3]); }).join("") + "</g>" +
        ART.boxFront() + '<g class="pack-lid">' + ART.lid() + "</g></g></svg>" +
        '<span class="boxfill-count"><b data-box-count>0</b>/' + parcels.length + '</span><span class="boxfill-done">' + tx(b.done) + "</span></div>" +
      '<div class="wrap box-foot"><div class="btn-group"><span class="chip">' + I.bag + "</span>" + btn(t(U("addToCart")), null, "", ' data-add="grandma" data-pack-add') + "</div>" +
        '<a class="text-link" href="#box-grandma" data-pack-link>' + tx(b.link) + "</a></div></div></section>";
  };

  B.marquee = function (b) {
    var own = arr(b.items).filter(function (x) { return t(x); });
    var items = own.length ? own.map(function (x, i) { return "<span>" + tx(x) + "</span>" + sp(["heart", "star", "bow", "candle"][i % 4]); }).join("")
      : arr(D.occasions).filter(function (o) { return t(o.name); }).map(function (o) { return "<span>" + tx(o.name) + "</span>" + sp(arr(o.art)[0]); }).join("");
    if (!items) return ""; // nothing to show: no empty strip
    return '<section class="bg-white occ-band" aria-hidden="true"><div class="marquee" style="--dur:36s"><div class="marquee-track">' + items + items + "</div></div></section>";
  };

  B.occasions = function (b) {
    var O = D.occasions; if (!O.length) return "";
    return '<section class="section bg-cream" data-fly="b"><div class="wrap"><p class="kicker center reveal">' + tx(b.kicker) + '</p><h2 class="h0 center reveal reveal-d1">' + br(b.title) + "</h2>" +
      '<div class="occ-grid"><a class="occ-visual reveal" href="#shop" data-occ-visual><span class="tag">' + tx(O[0].when) + "</span>" +
        O.map(function (o, k) { return '<div class="slide tone-' + tone(o.tone) + (k ? "" : " on") + '">' + occArt(o) + "</div>"; }).join("") + "</a>" +
        '<ul class="occ-list reveal reveal-d1" data-occ-list>' + O.map(function (o, k) { return "<li" + (k ? "" : ' class="on"') + '><a href="#shop"><span class="t">' + tx(o.name) + '</span><span class="m">' + tx(o.when) + '</span><p class="x">' + tx(o.text) + "</p></a></li>"; }).join("") + "</ul></div></div></section>";
  };

  B.reviews = function (b) {
    // sample reviews (ticked "placeholder" in the admin panel) carry a small "ნიმუში" tag on the card
    // sample reviews (ticked "placeholder" in the admin panel) are not shown; real ones are
    var cards = D.reviews.filter(function (r) { return !r.placeholder; }).map(function (r) {
      var p = byId(r.product), ph = imgSrc(r.photo);
      return '<figure class="quote-card tone-' + tone(r.tone) + (r.placeholder ? " is-placeholder" : "") + '">' + (ph ? '<img class="quote-photo" src="' + ph + '" alt="" loading="lazy">' : "") + (r.placeholder ? '<span class="sample-tag">' + tx(U("sampleTag")) + "</span>" : "") + '<div class="stars" aria-hidden="true">★★★★★</div><blockquote>'  + tx(r.quote) + '</blockquote><figcaption class="who-name">' + tx(r.name) + "</figcaption>" +
        (p ? '<a class="mini" href="#box-' + esc(p.id) + '"' + toneStyle(p.tone) + '><span class="th">' + media(p, 0) + "</span>" + tx(p.name) + "</a>" : "") + "</figure>";
    }).join("");
    if (!cards) return "";
    return '<section class="section bg-cream" data-fly="c"><div class="wrap"><h2 class="h0 center reveal">' + br(b.title) + "</h2>" +
      '<div class="slider" style="margin-top:48px"><div class="slider-track" tabindex="0">' + cards + "</div>" +
      '<div class="slider-nav"><button class="chip chip--cream" type="button" data-slide="-1" aria-label="' + tx(U("previous")) + '">' + I.left + '</button><button class="chip" type="button" data-slide="1" aria-label="' + tx(U("next")) + '">' + I.right + "</button></div></div></div></section>";
  };

  B.social = function (b) {
    var C = D.site.contact, photos = arr(b.photos).map(imgSrc).filter(Boolean);
    var base = [["heart", "rose", C.instagram, I.ig], ["mug", "butter", C.tiktok, I.tt], ["parcel", "lilac", C.instagram, I.ig], ["sock", "sage", C.tiktok, I.tt], ["candle", "gold", C.instagram, I.ig], ["star", "rose", C.facebook, I.fb]];
    var dots = (photos.length ? photos.map(function (src, i) { var d = base[i % base.length]; return '<a class="social-dot tone-' + d[1] + '" href="' + link(d[2]) + '" aria-label="' + esc(D.site.brand.handle) + '"><img class="cover" src="' + src + '" alt="" loading="lazy"><span class="ico">' + d[3] + "</span></a>"; })
      : base.map(function (d) { return '<a class="social-dot tone-' + d[1] + '" href="' + link(d[2]) + '" aria-label="' + esc(D.site.brand.handle) + '">' + sp(d[0], "", d[1]) + '<span class="ico">' + d[3] + "</span></a>"; })).join("");
    return '<section class="section bg-plum social" data-fly="d"><div class="wrap center"><p class="kicker reveal">' + tx(b.kicker) + '</p><h2 class="h0 reveal reveal-d1">' + br(b.title) + "</h2></div>" +
      '<div class="social-row marquee" style="--dur:44s"><div class="marquee-track">' + dots + dots + "</div></div></section>";
  };

  B.usp = function () {
    var items = arr(D.site.usp); if (!items.length) return "";
    return '<section class="bg-plum usp usp-border"><div class="wrap">' + items.map(function (u) {
      return '<div class="usp-item reveal"><span class="chip">' + (I[u.icon] || I.heart) + '</span><h3 class="h3">' + tx(u.title) + "</h3><p>" + tx(u.text) + "</p></div>";
    }).join("") + "</div></section>";
  };

  B.pageBanner = function (b, ctx) {
    var title = ctx.filter && ctx.filter !== "all" ? (D.pages.shop.filters || {})[ctx.filter] : b.title, photo = imgSrc(b.image);
    var pos = [["8%", "30%", "40%", -12], ["40%", "8%", "44%", 8], ["66%", "40%", "34%", 16]];
    var art = photo ? '<div class="banner-photo"><img src="' + photo + '" alt="" loading="lazy"></div>'
      : arr(b.art).slice(0, 3).map(function (a, i) { var p = pos[i]; return '<span style="position:absolute;left:' + p[0] + ";top:" + p[1] + ";width:" + p[2] + ";transform:rotate(" + p[3] + 'deg)">' + sp(a, "", a === "parcel" ? "gold" : "") + "</span>"; }).join("");
    return '<section class="page-banner"><div class="banner-art" aria-hidden="true" style="aspect-ratio:1.2">' + art + '</div><div class="wrap">' + crumbs([[ctx.crumb || title]]) +
      '<h1 class="h0">' + br(title) + "</h1>" + (t(b.lead) ? '<p class="lead">' + tx(b.lead) + "</p>" : "") + "</div></section>";
  };

  B.productGrid = function (b, ctx) {
    var S = D.pages.shop, F = S.filters || {}, filter = ctx.filter || "all";
    var tabs = ["all", "grandma", "grandpa", "pair"].map(function (k) { return '<a href="#' + (k === "all" ? "shop" : "shop-" + k) + '"' + (k === filter ? ' class="on" aria-current="page"' : "") + ">" + tx(F[k]) + "</a>"; }).join("");
    ctx.inits.push(function (root) {
      var grid = $("[data-shop-grid]", root);
      grid.innerHTML = D.products.filter(function (p) { return filter === "all" || p.for === filter; }).map(cardHTML).join("");
    });
    return '<section class="paper" style="padding-bottom:var(--section-y)"><div class="wrap"><div class="toolbar"><div class="filters-row">' + tabs + "</div></div>" +
      '<div class="grid3" data-shop-grid></div>' + "</div></section>";
  };

  B.how = function (b) {
    return '<section class="section bg-white"><div class="wrap how-grid"><h2 class="h0 reveal">' + tx(b.title) + '</h2><div class="steps">' +
      arr(b.steps).map(function (s, i) { return '<div class="step-card reveal reveal-d' + (i % 3) + '" style="--tone:var(--' + ["rose", "butter", "sage"][i % 3] + ')"><span class="chip">' + (I[s.icon] || I.heart) + '</span><h3 class="h3">' + tx(s.title) + "</h3><p>" + tx(s.text) + "</p></div>"; }).join("") +
      "</div></div></section>";
  };

  B.aboutHero = function (b, ctx) {
    var title = tx(b.title).replace("{pill}", '<span class="inline-pill">' + sp("heart") + "</span>"), photo = imgSrc(b.image);
    return '<section class="bg-deep about-hero"><span class="float" data-par="0.08" style="position:absolute;right:6%;top:30%;width:min(26vw,300px)">' + (photo ? '<img class="about-photo" src="' + photo + '" alt="">' : ART.boxArt("rose", ["heart", "candle", "star"], 1)) + "</span>" +
      '<div class="wrap" style="position:relative;z-index:2"><div style="margin-bottom:30px">' + crumbs([[ctx.crumb || PN("about")]]) + '</div><h1 class="h0 reveal">' + title + '</h1><p class="lead reveal reveal-d1" style="max-width:46ch;margin-top:26px;opacity:.88">' + tx(b.lead) + "</p></div></section>";
  };

  B.statement = function (b, ctx) {
    var photo = imgSrc(b.image), tn = ctx.product ? ctx.product.tone : "rose";
    return '<section class="statement-band' + (b.background === "plum" ? " on-plum" : "") + '">' + (photo ? '<img class="band-photo" src="' + photo + '" alt="" loading="lazy">' : "") +
      '<span class="float" data-par="0.1" style="left:6%;top:16%;--r:-12deg">' + sp("heart") + '</span><span class="float" data-par="-0.12" style="right:7%;bottom:14%;--r:12deg">' + sp("parcel", "", tn) + '</span><p class="reveal">' + br(b.text) + "</p></section>";
  };

  B.story = function (b) {
    return '<section class="section bg-cream"><div class="wrap stack">' + arr(b.cards).map(function (s) { return '<div class="stack-card tone-' + tone(s.tone) + '">' + sp(s.art) + '<div><h2 class="h2">' + tx(s.title) + "</h2><p>" + tx(s.text) + "</p></div></div>"; }).join("") + "</div></section>";
  };

  B.showcase = function (b) {
    var scatter = [["candle", "rose"], ["mug", "butter"], ["heart", "lilac"], ["sock", "sage"], ["star", "butter"], ["yarn", "rose"]], photos = arr(b.images).map(imgSrc);
    return '<section class="paper showcase"><h2 class="h0 reveal">' + tx(b.title) + "</h2>" + scatter.map(function (s, i) { return '<div class="scatter s' + (i + 1) + " tone-" + s[1] + '">' + (photos[i] ? '<img class="cover" src="' + photos[i] + '" alt="" loading="lazy">' : sp(s[0])) + "</div>"; }).join("") + "</section>";
  };

  B.occasionCards = function (b) {
    return '<section class="section paper"><div class="wrap"><div class="occ-cards">' + D.occasions.map(function (o, i) {
      return '<a class="occ-card tone-' + tone(o.tone) + " reveal reveal-d" + (i % 3) + '" href="#shop">' + occArt(o) + '<span class="when">' + tx(o.when) + '</span><h2 class="h3">' + tx(o.name) + "</h2><p>" + tx(o.text) + "</p></a>";
    }).join("") + (t(b.endTitle) ? '<a class="occ-card reveal" href="' + link(b.endLink || "#shop") + '" style="background:var(--k-plumBg, var(--plum));color:var(--k-plumText, var(--cream));justify-content:center;align-content:center;text-align:center"><div style="width:120px;margin:0 auto">' + sp("bow") + '</div><h2 class="h3" style="color:var(--k-plumText, var(--cream))">' + tx(b.endTitle) + "</h2></a>" : "") +
      "</div></div></section>";
  };

  var faqItems = function (g) { return '<div class="accordion">' + arr(g.items).map(function (q) { return '<details class="acc"><summary>' + tx(q.q) + '</summary><div class="acc-body"><p>' + tx(q.a) + "</p></div></details>"; }).join("") + "</div>"; };
  B.faqList = function (b) {
    return '<section class="section paper"><div class="wrap faq-split"><div>' + D.faq.map(function (g) { return '<div class="faq-group"><h2 class="h3">' + tx(g.group) + "</h2>" + faqItems(g) + "</div>"; }).join("") + "</div>" + askCard(b) + "</div></section>";
  };
  B.faqShort = function (b) {
    var g = D.faq[Math.max(0, (parseInt(b.group, 10) || 1) - 1)]; if (!g) return "";
    var ask = D.pages.faq.sections.find(function (s) { return s.type === "faqList"; }) || {};
    return '<section class="section paper"><div class="wrap faq-split"><div><h2 class="h0 reveal" style="margin-bottom:28px">' + br(b.title) + "</h2>" + faqItems(g) + "</div>" + askCard(ask) + "</div></section>";
  };

  B.contactCards = function (b) {
    var C = D.site.contact;
    return '<section class="section paper" style="padding-bottom:40px"><div class="wrap"><div class="contact-cards" style="margin-top:0">' +
      '<a class="contact-card reveal" style="background:var(--k-plumBg, var(--plum))" href="' + esc(wa()) + '" rel="noopener">' + I.wa + '<div><h2 class="h3">' + tx(b.whatsappTitle) + "</h2><p>" + esc(C.phone) + "<br>" + tx(b.whatsappText) + "</p></div></a>" +
      '<div class="contact-card reveal reveal-d1" style="background:var(--k-deepBg, var(--plum-deep))">' + I.mail + '<div><h2 class="h3">' + esc(C.email).replace("@", "@<wbr>") + "</h2><p>" + tx(b.emailText) + "<br>" + tx(C.hours) + "</p></div></div></div>" +
      (t(C.address) ? '<p class="contact-address reveal">' + (t(C.seller) ? tx(C.seller) + " · " : "") + tx(C.address) + "</p>" : "") + "</div></section>";
  };

  B.contactForm = function (b, ctx) {
    ctx.inits.push(function (root) {
      var f = $("[data-contact-form]", root); if (!f) return; liveCheck(f);
      on(f, "submit", function (e) {
        e.preventDefault(); var msg = $("[data-contact-msg]", f);
        if (!checkForm(f)) return;
        var data = { "form-name": "contact", name: f.name.value, reply: f.reply.value, message: f.message.value };
        netlifyPost(data).then(function (ok) {
          msg.innerHTML = ok ? tx(b.sent) : tx(b.failed) + ' <a class="text-link" href="' + esc(wa(f.message.value)) + '" rel="noopener">WhatsApp</a>';
          if (ok) f.reset();
        });
      });
    });
    return '<section class="section bg-deep"><div class="wrap contact-form-wrap"><div><h2 class="h0">' + br(b.title) + '</h2><p class="lead" style="margin-top:18px;opacity:.85">' + tx(b.lead) + "</p></div>" +
      '<form class="form-grid" data-contact-form novalidate><input class="input field-dark" name="name" placeholder="' + tx(b.name) + '" aria-label="' + tx(b.name) + '" required>' +
      '<input class="input field-dark" name="reply" placeholder="' + tx(b.reply) + '" aria-label="' + tx(b.reply) + '" required>' +
      '<textarea class="input field-dark full" name="message" placeholder="' + tx(b.message) + '" aria-label="' + tx(b.message) + '" required></textarea>' +
      '<div class="full"><button class="btn btn--gold" type="submit" data-label="' + tx(b.send) + '"><span>' + tx(b.send) + '</span></button><p class="form-msg" data-contact-msg role="status"></p></div></form></div></section>';
  };

  B.why = function (b, ctx) {
    var p = ctx.product, photo = imgSrc(b.image);
    var pic = photo ? '<img class="cover" src="' + photo + '" alt="" loading="lazy">' : p ? media(p, 1) : ART.boxArt("rose", ["heart", "candle", "star"], 1);
    return '<section class="section bg-white"><div class="wrap why"><div class="why-art tone-' + tone(p ? p.tone : "rose") + ' reveal">' + pic + '</div><div><h2 class="h0 reveal" style="font-size:clamp(2.4rem,5vw,4.6rem)">' + br(b.title) + '</h2><div class="why-list">' +
      arr(b.items).map(function (w) { return '<div class="why-item reveal"><span class="chip">' + (I[w.icon] || I.heart) + "</span><div><h3>" + tx(w.title) + "</h3><p>" + tx(w.text) + "</p></div></div>"; }).join("") + "</div></div></div></section>";
  };

  B.related = function (b, ctx) {
    var others = D.products.filter(function (x) { return !ctx.product || x.id !== ctx.product.id; }); if (!others.length) return "";
    return '<section class="section bg-white"><div class="wrap"><h2 class="h0 center reveal" style="margin-bottom:44px">' + br(b.title) + '</h2><div class="grid3">' + others.map(cardHTML).join("") + "</div></div></section>";
  };

  // General-purpose sections: can be added to any page
  B.text = function (b) {
    var d = dark(b.background);
    return '<section class="section ' + bg(b.background, "cream") + '"><div class="wrap tb' + (b.align === "left" ? "" : " center") + '">' + (t(b.kicker) ? '<p class="kicker reveal">' + tx(b.kicker) + "</p>" : "") +
      (t(b.title) ? '<h2 class="h0 reveal">' + br(b.title) + "</h2>" : "") + (t(b.text) ? '<p class="lead reveal reveal-d1">' + br(b.text) + "</p>" : "") +
      '<div class="reveal reveal-d2">' + dataBtn(b.button, d ? "chip--gold" : "", d ? "btn--cream" : "") + "</div></div></section>";
  };
  B.imageText = function (b) {
    var d = dark(b.background), photo = imgSrc(b.image);
    var pic = '<div class="it-img tone-' + tone(b.tone) + ' reveal">' + (photo ? '<img class="cover" src="' + photo + '" alt="' + tx(b.title) + '" loading="lazy">' : (b.product && byId(b.product) ? '<div class="it-box">' + media(byId(b.product), 0) + "</div>" : '<div class="art-trio">' + ["heart", "parcel", "star"].map(function (a) { return sp(a, "", a === "parcel" ? "gold" : ""); }).join("") + "</div>")) + "</div>";
    var copy = '<div class="it-copy">' + (t(b.kicker) ? '<p class="kicker reveal">' + tx(b.kicker) + "</p>" : "") + '<h2 class="h0 reveal" style="font-size:clamp(2.2rem,4.6vw,4.2rem)">' + br(b.title) + '</h2><p class="lead reveal reveal-d1">' + br(b.text) + '</p><div class="reveal reveal-d2" style="margin-top:26px">' + dataBtn(b.button, d ? "chip--gold" : "", d ? "btn--cream" : "") + "</div></div>";
    return '<section class="section ' + bg(b.background, "white") + '"><div class="wrap it-grid' + (b.imageSide === "right" ? " flip" : "") + '">' + pic + copy + "</div></section>";
  };
  B.cta = function (b) {
    var d = dark(b.background);
    return '<section class="section paper"><div class="wrap"><div class="cta-panel ' + bg(b.background, "plum") + ' reveal">' +
      '<span class="cta-art a1">' + sp("heart") + '</span><span class="cta-art a2">' + sp("parcel", "", "gold") + '</span><span class="cta-art a3">' + sp("star") + "</span>" +
      '<h2 class="h0">' + br(b.title) + "</h2>" + (t(b.text) ? '<p class="lead">' + br(b.text) + "</p>" : "") + '<div style="margin-top:26px">' + dataBtn(b.button, d ? "chip--gold" : "", d ? "btn--cream" : "") + "</div></div></div></section>";
  };
  B.gallery = function (b) {
    var photos = arr(b.images).map(imgSrc).filter(Boolean);
    return '<section class="section ' + bg(b.background, "cream") + '"><div class="wrap">' + (t(b.title) ? '<h2 class="h0 center reveal" style="margin-bottom:40px">' + br(b.title) + "</h2>" : "") +
      '<div class="photo-grid">' + (photos.length ? photos.map(function (src, i) { return '<div class="ph reveal reveal-d' + (i % 3) + '"><img class="cover" src="' + src + '" alt="" loading="lazy"></div>'; }).join("")
        : ["rose", "butter", "sage", "lilac"].map(function (tn, i) { return '<div class="ph tone-' + tn + '">' + sp(["heart", "candle", "sock", "parcel"][i]) + "</div>"; }).join("")) + "</div></div></section>";
  };

  // background class of each section type (used so the hero's curved bottom blends into the section after it)
  function bgOf(s) {
    if (!s) return "paper";
    var fixed = { who: "paper", intro: "bg-white", pour: "bg-white", boxes: "paper", featured: "bg-cream", pack: "paper", marquee: "bg-white", occasions: "bg-cream", reviews: "bg-cream",
      social: "bg-plum", usp: "bg-plum", cta: "paper", how: "bg-white", story: "bg-cream", showcase: "paper", productGrid: "paper", occasionCards: "paper", faqList: "paper",
      faqShort: "paper", contactCards: "paper", contactForm: "bg-deep", why: "bg-white", related: "bg-white", pageBanner: "bg-plum", aboutHero: "bg-deep", hero: "bg-plum" };
    if (s.type === "text" || s.type === "gallery") return bg(s.background, "cream");
    if (s.type === "imageText") return bg(s.background, "white");
    if (s.type === "statement") return s.background === "plum" ? "bg-plum" : "bg-deep";
    return fixed[s.type] || "paper";
  }
  function sections(list, ctx) {
    var vis = arr(list).filter(function (s) { return s && !s.hidden && B[s.type]; });
    return vis.map(function (s, i) {
      ctx.nextBg = bgOf(vis[i + 1]);
      try { return B[s.type](s, ctx); } catch (e) { console.warn("Section " + s.type + ": " + e.message); return ""; }
    }).join("");
  }
  var DARK_TOPS = ["hero", "aboutHero", "pageBanner"];
  function firstDark(list) { var f = arr(list).find(function (s) { return s && !s.hidden && B[s.type]; }); return !!f && DARK_TOPS.indexOf(f.type) > -1; }
  function sectionPage(page, title, ctx) {
    ctx = ctx || {}; ctx.inits = [];
    var list = (D.pages[page] || {}).sections;
    var html = sections(list, ctx);
    return { title: t(title) + " | " + D.site.brand.name, overlay: firstDark(list), html: html, init: function (root) { ctx.inits.forEach(function (f) { f(root); }); } };
  }

  /* 7. Pages ----------------------------------------------------------------------------------- */
  var V = {};
  V.home = function () { var v = sectionPage("home", D.site.brand.tagline); v.title = D.site.brand.name + " | " + t(D.site.brand.tagline); return v; };
  V.shop = function (filter) { return sectionPage("shop", PN("boxes"), { filter: ["grandma", "grandpa", "pair"].indexOf(filter) > -1 ? filter : "all", crumb: PN("boxes") }); };
  V.faq = function () { return sectionPage("faq", PN("faq"), { crumb: PN("faq") }); };
  V.contact = function () { return sectionPage("contact", PN("contact"), { crumb: PN("contact") }); };
  V.custom = function (slug) {
    var pg = arr((D.pages.custom || {}).pages).find(function (x) { return String(x.slug || "").toLowerCase() === slug; });
    if (!pg) return V.notfound();
    var ctx = { crumb: pg.title, inits: [] }, html = sections(pg.sections, ctx);
    return { title: t(pg.title) + " | " + D.site.brand.name, overlay: firstDark(pg.sections), html: html, init: function (root) { ctx.inits.forEach(function (f) { f(root); }); } };
  };

  V.box = function (id) {
    var p = byId(id); if (!p) return V.notfound();
    var Bx = D.pages.box;
    var thumbs = [0, 1, 2].map(function (i) { return '<button type="button" class="' + (i ? "" : "on") + '" data-to="' + i + '" aria-label="' + (i + 1) + '">' + media(p, i) + "</button>"; }).join("");
    var acc = arr(Bx.acc).map(function (a, i) { return '<details class="acc"' + (i ? "" : " open") + "><summary>" + tx(a.title) + '</summary><div class="acc-body"><p>' + (a.useBoxInside ? tx(p.inside) : tx(a.text)) + "</p></div></details>"; }).join("");
    var ctx = { product: p, inits: [] };
    var html = '<section class="bg-white" style="padding-top:24px"><div class="wrap">' + crumbs([[PN("boxes"), "#shop"], [p.name]]) +
      '<div class="pdp"><div class="pdp-gallery"' + toneStyle(p.tone) + '><div class="thumbs">' + thumbs + "</div>" + galleryHTML(p) + "</div>" +
      '<div class="p-info" data-buy' + toneStyle(p.tone) + '><span class="tag">' + tx((D.pages.shop.filters || {})[p.for] || "") + '</span><h1 class="h0" style="font-size:clamp(2.3rem,4.6vw,4.2rem);margin:14px 0 12px">' + tx(p.name) + "</h1>" + priceHTML(p) +
        '<p class="ship-note">' + I.truck + "<span>" + tx(U("deliveryNote")) + '</span></p><p class="desc">' + tx(p.desc) + '</p><span class="field-label">' + tx(Bx.hintsTitle) + "</span>" + buyBlock(p) +
        '<p class="note">' + tx(Bx.cardNote) + '</p><div class="accordion">' + acc + "</div></div></div></div></section>" + sections(Bx.sections, ctx) +
      (p.soldOut ? "" : '<div class="buy-bar" aria-hidden="true"><div><b>' + tx(p.name) + "</b>" + priceHTML(p) + "</div>" + btn(t(U("addToCart")), null, "", ' data-add="' + esc(p.id) + '" tabindex="-1"') + "</div>");
    html = html.split("{who}").join({ grandma: "ბებოს", grandpa: "ბაბუს", pair: "ბებოსა და ბაბუს" }[p.for] || "ბებოს"); // {who} in box-page texts = this box's grandma/grandpa
    return { title: t(p.name) + " | " + D.site.brand.name, html: html, init: function (root) {
      var g = $(".pdp-gallery [data-gallery]", root);
      $$(".thumbs button", root).forEach(function (b) { on(b, "click", function () { galleryGo(g, +b.getAttribute("data-to")); }); });
      if (g) on(g, "gallery", function (e) { $$(".thumbs button", root).forEach(function (b, i) { b.classList.toggle("on", i === e.detail); }); });
      var bar = $(".buy-bar", root), row = $(".buy-row", root);
      if (bar && row) {
        var tick = false, check = function () { tick = false; var show = row.getBoundingClientRect().bottom < 0; bar.classList.toggle("on", show); document.body.classList.toggle("has-buy-bar", show); };
        on(window, "scroll", function () { if (!tick) { tick = true; requestAnimationFrame(check); } }, { passive: true }); check();
        cleanups.push(function () { document.body.classList.remove("has-buy-bar"); });
      }
      ctx.inits.forEach(function (f) { f(root); });
    } };
  };

  V.cart = function () {
    var C = D.pages.order.cart;
    var html = '<section class="paper" style="padding:28px 0 var(--section-y);min-height:72vh"><div class="wrap">' + crumbs([[PN("cart")]]) +
      '<div id="cart-empty" class="center" style="padding:60px 0" hidden><div style="width:150px;margin:0 auto 18px">' + sp("parcel", "", "rose") + '</div><h1 class="h0">' + br(C.emptyTitle) + '</h1><p class="lead" style="margin:18px 0 30px">' + tx(C.emptyText) + "</p>" + btnGroup(t(U("startShopping")), "#shop", "chip--gold") + "</div>" +
      '<div id="cart-full" hidden><h1 class="h0" style="margin-top:32px">' + tx(C.title) + '</h1><div class="cart-layout"><div class="cart-table" id="cart-table"></div>' +
        '<aside class="summary">' +
        '<div id="s-deal"></div><div class="sum-total"><span>' + tx(U("total")) + '</span><span id="s-total"></span></div>' + btn(t(U("checkout")), "#order", "btn--block") +
        '<a class="text-link center" href="#shop">' + tx(C.keepShopping) + "</a></aside></div></div></div></section>";
    return { title: t(C.title) + " | " + D.site.brand.name, html: html, init: function (root) {
      onCart = function () {
        var st = subtotal();
        $("#cart-full", root).hidden = !cart.length; $("#cart-empty", root).hidden = !!cart.length;
        $("#cart-table", root).innerHTML = cart.map(function (l) { return lineHTML(l, true); }).join("");
        $("#s-deal", root).innerHTML = dealHTML();
        $("#s-total", root).textContent = price(st + deliveryFee(st));
      };
      onCart();
    } };
  };

  V.order = function () {
    var O = D.pages.order.order;
    var opt = '<em class="opt">' + tx(U("optional")) + "</em>";
    var field = function (name, label, type, req, full, extra) {
      return '<label class="field' + (full ? " full" : "") + '"><span>' + tx(label) + (req ? "" : opt) + '</span><input class="input" name="' + name + '" type="' + (type || "text") + '"' + (req ? " required" : "") + (extra || "") + "></label>";
    };
    var days = Math.max(0, parseInt(D.site.settings.deliveryDays, 10) || 0), first = new Date(Date.now() + days * 864e5);
    var iso = new Date(first.getTime() - first.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    var callWho = '<fieldset class="field full choice"><legend>' + tx(O.callTitle) + "</legend>" +
      '<label class="radio"><input type="radio" name="callWho" value="' + tx(O.callMe) + '" checked><span>' + tx(O.callMe) + "</span></label>" +
      '<label class="radio"><input type="radio" name="callWho" value="' + tx(O.callRecipient) + '"><span>' + tx(O.callRecipient) + "</span></label></fieldset>";
    var html = '<section class="paper" style="padding:28px 0 var(--section-y)"><div class="wrap">' + crumbs([[PN("cart"), "#cart"], [O.title]]) +
      '<h1 class="h0" style="margin:32px 0 12px">' + tx(O.title) + '</h1><p class="lead" style="max-width:52ch">' + tx(O.lead) + "</p>" +
      '<form class="cart-layout" id="order-form" novalidate>' +
        '<div style="display:grid;gap:20px">' +
          '<div class="form-card"><h2 class="h3">' + tx(O.recipient) + '</h2><div class="form-grid">' + field("recipient", O.recipientName, "text", true, true) + field("address", O.address, "text", true, true) +
            field("recipientPhone", O.recipientPhone, "tel", false) + field("date", O.date, "date", false, false, ' min="' + iso + '" value="' + iso + '"') +
            '<p class="field-hint full">' + I.truck + "<span>" + tx(U("deliveryNote")) + "</span></p>" + callWho + "</div></div>" +
          '<div class="form-card"><h2 class="h3">' + tx(O.you) + '</h2><div class="form-grid">' + field("name", O.name, "text", true) + field("phone", O.phone, "tel", true, false, ' autocomplete="tel"') + field("email", O.email, "email", false, true, ' autocomplete="email"') + "</div></div>" +
          '<div class="form-card"><h2 class="h3">' + tx(O.card) + opt + '</h2><textarea class="input" name="card" maxlength="300" placeholder="' + tx(O.cardPlaceholder) + '" aria-label="' + tx(O.card) + '"></textarea></div>' +
          '<div class="form-card"><h2 class="h3">' + tx(O.payment) + '</h2><div class="pay-option">' + I.bankcard + tx(O.online || O.cash) + "</div></div>" +
        "</div>" +
        '<aside class="summary"><h2 class="h3" style="font-size:1.6rem">' + tx(O.summary) + '</h2><div id="co-lines" style="display:grid;gap:8px"></div>' +
          '' +
          '<div id="co-deal"></div><div class="sum-total"><span>' + tx(U("total")) + '</span><span id="co-total"></span></div>' +
          '<button class="btn btn--block" type="submit" data-label="' + tx(O.submit) + '"><span>' + tx(O.submit) + "</span></button>" +
          '<p class="form-msg" id="order-msg" role="alert"></p><div id="order-result"></div></aside>' +
      "</form></div></section>";
    return { title: t(O.title) + " | " + D.site.brand.name, html: html, init: function (root) {
      onCart = function () {
        var st = subtotal();
        $("#co-lines", root).innerHTML = cart.length ? cart.map(function (l) { var p = byId(l.id); return '<div class="sum-row" style="font-weight:600"><span>' + tx(p.name) + " × " + l.qty + "</span><span>" + price(p.price * l.qty) + "</span></div>"; }).join("")
          : '<p class="muted" style="margin:0">' + tx(O.emptyNote) + ' <a class="text-link" href="#shop">' + tx(U("startShopping")) + "</a></p>";
        $("#co-deal", root).innerHTML = dealHTML();
        $("#co-total", root).textContent = price(st + deliveryFee(st));
      };
      onCart();
      liveCheck($("#order-form", root));
      on($("#order-form", root), "submit", function (e) { e.preventDefault(); submitOrder(e.target, root); });
    } };
  };

  function legal(which) {
    var L = D.pages.legal, P = L[which];
    var html = '<article class="paper legal">' + crumbs([[P.title]]) + '<h1 class="h0" style="font-size:clamp(2.4rem,5.4vw,4.8rem)">' + tx(P.title) + '</h1><p class="muted">' + tx(L.updated) + "</p>" +
      '<nav class="legal-tabs"><a href="#privacy"' + (which === "privacy" ? ' class="on"' : "") + ">" + tx(L.privacy.title) + '</a><a href="#terms"' + (which === "terms" ? ' class="on"' : "") + ">" + tx(L.terms.title) + "</a></nav>" +
      arr(P.sections).map(function (s) { return "<h2>" + tx(s.h) + "</h2><p>" + br(s.p) + "</p>"; }).join("") + "</article>";
    return { title: t(P.title) + " | " + D.site.brand.name, html: html };
  }
  V.privacy = function () { return legal("privacy"); };
  V.terms = function () { return legal("terms"); };
  // the customer comes back here from the bank's payment page; we ask the bank (through our function) whether it was paid
  V.paid = function () {
    var O = D.pages.order.order;
    return { title: t(O.payCheckingTitle).replace(/\n/g, " ") + " | " + D.site.brand.name,
      html: '<section class="section paper"><div class="wrap" style="max-width:640px"><div id="paid-box" class="result">' + sp("parcel", "", "gold") + '<h1 class="h2">' + br(O.payCheckingTitle) + "</h1></div></div></section>",
      init: function (root) {
        var box = $("#paid-box", root), saved = {};
        try { saved = JSON.parse(store.get("bb-pay") || "{}") || {}; } catch (e) {}
        var show = function (ok, pending) {
          box.className = "result " + (ok ? "ok" : "fail");
          box.innerHTML = sp(ok ? "heart" : "parcel", "", "rose") + '<h1 class="h2">' + br(ok ? O.paidTitle : pending ? O.payCheckingTitle : O.payFailTitle) + "</h1><p>" + tx(ok ? O.paidText : pending ? O.payPendingText : O.payFailText) + "</p>" +
            (saved.ref ? '<p class="small">' + esc(saved.ref) + "</p>" : "") +
            (ok ? btnGroup(t(U("startShopping")), "#shop", "chip--gold") : (pending ? "" : btn(t(O.payAgain), "#order", "")) + btn(t(O.whatsapp), wa(saved.ref ? "შეკვეთა " + saved.ref : ""), "btn--wa", ' rel="noopener"'));
        };
        if (!saved.id) { show(false, false); return; }
        var tries = 0;
        (function ask() {
          fetch("/.netlify/functions/pay-status?id=" + encodeURIComponent(saved.id)).then(function (r) { return r.json(); }).then(function (j) {
            if (j.status === "completed") { show(true); cart = []; saveCart(); store.set("bb-pay", ""); }
            else if (["created", "processing", "unknown", "auth_requested"].indexOf(j.status) > -1 && tries++ < 6) setTimeout(ask, 2500);
            else show(false, ["created", "processing", "unknown", "auth_requested"].indexOf(j.status) > -1);
          }).catch(function () { if (tries++ < 6) setTimeout(ask, 2500); else show(false, true); });
        })();
      } };
  };

  V.notfound = function () {
    var N = D.site.notFound;
    return { title: t(N.title).replace(/\n/g, " ") + " | " + D.site.brand.name, html: '<section class="paper notfound"><div><div class="art">' + ART.boxArt("rose", ["heart", "star", "bow"], 1) + '</div><h1 class="h0">' + br(N.title) + "</h1><p>" + tx(N.text) + "</p>" + btnGroup(t(U("startShopping")), "#shop", "chip--gold") + "</div></section>" };
  };

  /* 8. Router ---------------------------------------------------------------------------------- */
  var cleanups = [];
  function on(el, ev, fn, opts) { if (!el) return; el.addEventListener(ev, fn, opts); cleanups.push(function () { el.removeEventListener(ev, fn, opts); }); }
  function teardown() { onCart = null; cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) { /* already gone */ } }); }

  function resolve() {
    var h = decodeURIComponent((location.hash || "").replace(/^#/, "")).toLowerCase();
    if (!h || h === "home" || /_token=/.test(h)) return { name: "home", view: V.home() };
    if (h === "shop") return { name: "shop", view: V.shop("all") };
    if (h.indexOf("shop-") === 0) return { name: "shop", view: V.shop(h.slice(5)) };
    if (h.indexOf("box-") === 0) return { name: "shop", view: V.box(h.slice(4)) };
    if (h.indexOf("page-") === 0) return { name: h, view: V.custom(h.slice(5)) };
    if (h === "occasions") { history.replaceState(null, "", "#shop"); return { name: "shop", view: V.shop("all") }; } // the Occasions page was removed
    if (h === "about") { history.replaceState(null, "", "#home"); return { name: "home", view: V.home() }; } // the About page was removed
    if (h.indexOf("paid") === 0) return { name: "order", view: V.paid() };
    if (["cart", "order", "faq", "contact", "privacy", "terms"].indexOf(h) > -1) return { name: h, view: V[h]() };
    return { name: "notfound", view: V.notfound() };
  }
  function route() {
    teardown();
    closePanels();
    var r = resolve(), main = $("#main");
    document.body.classList.toggle("overlay", !!r.view.overlay);
    document.title = r.view.title;
    main.innerHTML = r.view.html;
    main.classList.remove("view-enter"); void main.offsetWidth; main.classList.add("view-enter");
    window.scrollTo(0, 0);
    $$(".nav-pill").forEach(function (a) { var href = (a.getAttribute("href") || "").slice(1); a.classList.toggle("on", href === r.name); });
    if (r.view.init) r.view.init(main);
    renderCart();
    interactions(main);
    tightenSections(main);
    externalLinks(document);
    if (window.MOTION) cleanups.push(window.MOTION.mount(main, r.name));
  }
  // Two sections in a row with the same background would each add their full spacing, which leaves a big empty
  // gap between them. The second one then starts with a shorter top spacing.
  // links to other websites (Instagram, TikTok, Facebook, WhatsApp...) open in a new tab, so the shop stays open
  function externalLinks(root) {
    $$('a[href^="http"]', root).forEach(function (a) {
      if (a.hostname && a.hostname !== location.hostname) { a.target = "_blank"; a.rel = "noopener"; }
    });
  }
  function tightenSections(main) {
    var secs = $$(":scope > section, :scope > div", main).filter(function (e) { return e.offsetHeight > 0; });
    var look = function (e) { var c = getComputedStyle(e); return c.backgroundColor + "|" + c.backgroundImage; };
    for (var i = 1; i < secs.length; i++) {
      secs[i].classList.remove("sec-tight", "sec-half");
      var pad = parseFloat(getComputedStyle(secs[i]).paddingTop) || 0;
      if (look(secs[i]) === look(secs[i - 1]) && !secs[i - 1].classList.contains("reveal-band") && !secs[i - 1].classList.contains("who") && pad > 60) {
        secs[i].classList.add("sec-tight");
        // never closer than a comfortable gap: if it got too tight, use half the spacing instead
        var min = window.innerWidth < 768 ? 90 : 120, g = gapBetween(secs[i - 1], secs[i]);
        if (g !== null && g < min) { secs[i].classList.remove("sec-tight"); secs[i].classList.add("sec-half"); }
      }
    }
  }
  function gapBetween(a, b) {
    var sel = "h1,h2,h3,p,a,button,img,li,.card,.quote-card,.btn,.kicker";
    var vis = function (e) { return e.offsetParent && !e.closest(".fly-layer"); };
    var last = $$(sel, a).filter(vis).map(function (e) { return e.getBoundingClientRect().bottom; });
    var first = $$(sel, b).filter(vis).map(function (e) { return e.getBoundingClientRect().top; });
    return last.length && first.length ? Math.min.apply(0, first) - Math.max.apply(0, last) : null;
  }

  /* 9. Interactions ----------------------------------------------------------------------------- */
  function galleryGo(g, to) {
    if (!g) return;
    var slides = $$(".slide", g), dots = $$(".dots i", g), n = slides.length, i = ((to % n) + n) % n;
    slides.forEach(function (s, k) { s.classList.toggle("on", k === i); }); dots.forEach(function (d, k) { d.classList.toggle("on", k === i); });
    g.dispatchEvent(new CustomEvent("gallery", { detail: i }));
  }
  function interactions(root) {
    var els = $$(".reveal", root);
    if ("IntersectionObserver" in window && !reduced) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
      els.forEach(function (el) { io.observe(el); }); cleanups.push(function () { io.disconnect(); });
    } else els.forEach(function (el) { el.classList.add("in"); });

    $$("[data-gallery]", root).forEach(function (g) {
      var cur = function () { return $$(".slide", g).findIndex(function (s) { return s.classList.contains("on"); }); };
      on($(".prev", g), "click", function () { galleryGo(g, cur() - 1); });
      on($(".next", g), "click", function () { galleryGo(g, cur() + 1); });
    });

    $$(".who-stage", root).forEach(function (stage) {
      var items = $$("li", stage), sets = $$(".who-set", stage);
      var place = function () { var top = stage.getBoundingClientRect().top; sets.forEach(function (s, i) { var r = items[i].getBoundingClientRect(); s.style.top = (r.top - top) + "px"; s.style.height = r.height + "px"; }); };
      place(); on(window, "resize", place);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
      items.forEach(function (li, i) {
        var act = function () { items.forEach(function (x) { x.classList.toggle("on", x === li); }); sets.forEach(function (s, j) { s.classList.toggle("on", j === i); }); };
        on(li, "mouseenter", act); on(li, "focusin", act);
      });
    });

    $$("[data-occ-list]", root).forEach(function (list) {
      var vis = $("[data-occ-visual]", list.parentNode), slides = $$(".slide", vis), tag = $(".tag", vis);
      $$("li", list).forEach(function (li, i) {
        var act = function () { $$("li", list).forEach(function (x) { x.classList.toggle("on", x === li); }); slides.forEach(function (s, j) { s.classList.toggle("on", j === i); }); if (D.occasions[i]) tag.textContent = t(D.occasions[i].when); };
        on(li, "mouseenter", act); on(li, "focusin", act);
      });
    });

    $$("[data-pack]", root).forEach(function (band) {
      $$("[data-pack-for]", band).forEach(function (b) {
        on(b, "click", function () {
          var who = b.getAttribute("data-pack-for");
          $$("[data-pack-for]", band).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          band.style.setProperty("--tone", "var(--" + (who === "grandpa" ? "sage" : "rose") + ")");
          $("[data-pack-add]", band).setAttribute("data-add", who);
          $("[data-pack-link]", band).setAttribute("href", "#box-" + who);
        });
      });
    });

    // pinned statements: words light up as each band scrolls; parallax floats
    $$("[data-words]", root).forEach(function (p) { p.innerHTML = p.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + esc(w) + "</span>"; }).join(" "); });
    var bands = $$(".reveal-band", root).map(function (band) { return { band: band, words: $$(".reveal-text .w", band) }; }), pars = $$("[data-par]", root);
    if (!reduced && (bands.length || pars.length)) {
      var ticking = false;
      var update = function () {
        ticking = false; var vh = window.innerHeight;
        bands.forEach(function (bd) { var r = bd.band.getBoundingClientRect(), prog = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh))), lit = Math.round(prog * 1.6 * bd.words.length); bd.words.forEach(function (w, i) { w.classList.toggle("lit", i < lit); }); });
        pars.forEach(function (el) { var rr = el.parentNode.getBoundingClientRect(), mid = rr.top + rr.height / 2 - vh / 2, ty = mid * parseFloat(el.getAttribute("data-par"));
          // inside a band with knitted borders, the picture never drifts onto a border
          var lim = el.closest(".is-knit .statement-band");
          if (lim) { var fh = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--fair-h")) || 84) + 14, top = el.offsetTop, H = lim.clientHeight;
            ty = Math.max(fh - top, Math.min(H - fh - top - el.offsetHeight, ty)); }
          el.style.transform = "translateY(" + ty.toFixed(1) + "px) rotate(var(--r, 0deg))"; });
      };
      var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      on(window, "scroll", req, { passive: true }); on(window, "resize", req); update();
    } else { bands.forEach(function (bd) { bd.words.forEach(function (w) { w.classList.add("lit"); }); }); pars.forEach(function (el) { el.style.transform = "rotate(var(--r, 0deg))"; }); }

    var ribs = $$(".ribbon textPath", root);
    if (ribs.length && !reduced) {
      var off = 0, raf, alive = true;
      (function tick() { if (!alive) return; off -= 0.03; if (off < -40) off += 40; ribs.forEach(function (r) { r.setAttribute("startOffset", off + "%"); }); raf = requestAnimationFrame(tick); })();
      cleanups.push(function () { alive = false; cancelAnimationFrame(raf); });
    }

    $$(".slider-track", root).forEach(function (tr) {
      on(tr, "keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); slide(tr, e.key === "ArrowRight" ? 1 : -1); } });
    });
  }
  function slide(track, dir) { var first = track.children[0], w = first ? first.getBoundingClientRect().width + 20 : track.clientWidth; track.scrollBy({ left: w * dir, behavior: reduced ? "auto" : "smooth" }); }

  function globalEvents() {
    // a click on the menu button or inside its drop-down closes the drop-down; it opens again when the pointer returns
    document.addEventListener("click", function (e) {
      var ni = e.target.closest(".nav-item");
      if (!ni || !ni.querySelector(".mega")) return;
      ni.classList.add("mega-off");
      if (document.activeElement && ni.contains(document.activeElement)) document.activeElement.blur();
      // it opens again only when the pointer comes back onto the menu button itself
      var pill = ni.querySelector(".nav-pill"), armed = false;
      var leave = function () { armed = true; };
      var reopen = function () { if (!armed) return; ni.classList.remove("mega-off"); pill.removeEventListener("pointerenter", reopen); pill.removeEventListener("pointerleave", leave); };
      if (pill) { pill.addEventListener("pointerleave", leave); pill.addEventListener("pointerenter", reopen); if (!pill.matches(":hover")) armed = true; }
    }, true);
    document.addEventListener("click", function (e) {
      var o = e.target.closest("[data-open]"); if (o) { e.preventDefault(); openPanel(o.getAttribute("data-open")); return; }
      if (e.target.closest("[data-close]")) { closePanels(); return; }
      var sk = e.target.closest("[data-skip]"); if (sk) { e.preventDefault(); var m = $("#main"); m.setAttribute("tabindex", "-1"); m.focus(); return; }
      var a = e.target.closest("[data-add]");
      if (a) { e.preventDefault(); var qi = a.closest("[data-buy]"); addToCart(a.getAttribute("data-add"), qi ? Math.max(1, parseInt($(".qty input", qi).value, 10) || 1) : 1, isPhone()); openPanel("cart"); return; }
      var bn = e.target.closest("[data-buy-now]");
      if (bn) { e.preventDefault(); var qb = bn.closest("[data-buy]"); addToCart(bn.getAttribute("data-buy-now"), qb ? Math.max(1, parseInt($(".qty input", qb).value, 10) || 1) : 1); location.hash = "order"; return; }
      var sl = e.target.closest("[data-slide]"); if (sl) { slide($(".slider-track", sl.closest(".slider")), parseInt(sl.getAttribute("data-slide"), 10)); return; }
      var li = e.target.closest(".line-item[data-id]");
      if (li) {
        var id = li.getAttribute("data-id"), l = cart.find(function (x) { return x.id === id; });
        if (e.target.closest("[data-remove]")) { setQty(id, 0); return; }
        var q = e.target.closest("[data-q]"); if (q && l) { setQty(id, Math.max(0, l.qty + parseInt(q.getAttribute("data-q"), 10))); return; }
      }
      var step = e.target.closest(".qty [data-q]");
      if (step) { var inp = $("input", step.parentNode); inp.value = Math.max(1, (parseInt(inp.value, 10) || 1) + parseInt(step.getAttribute("data-q"), 10)); }
      if (e.target.closest(".drawer a[href^='#']")) closePanels();
    });
    document.addEventListener("change", function (e) {
      var li = e.target.closest(".line-item[data-id]");
      if (li && e.target.matches("input")) setQty(li.getAttribute("data-id"), Math.max(0, parseInt(e.target.value, 10) || 0));
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePanels(); });
    window.addEventListener("hashchange", route);
    window.addEventListener("scroll", headerSolid, { passive: true });
  }
  function headerSolid() { var h = $(".site-header"); if (h) h.classList.toggle("is-solid", window.scrollY > 40); }

  /* 10. Orders: Netlify Forms emails each order; WhatsApp carries the same text ---------------------- */
  // card payment is on when Settings → Shop settings → "How customers pay" is "card", or for testing with ?paytest in the address
  // copy of the order for the Google Sheet (through our own function); never blocks the order
  function logOrder(data) {
    try { return fetch("/.netlify/functions/order-log", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), keepalive: true }).catch(function () {}); } catch (e) { return Promise.resolve(); }
  }
  function payByCard() { return ((D.site.settings || {}).paymentMode === "card") || /[?&]paytest/.test(location.search); }
  function netlifyPost(data) {
    return fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(data).toString() })
      .then(function (r) { return r.ok; }).catch(function () { return false; });
  }
  function short(label) { return t(label).split(" (")[0]; }
  // Form errors in Georgian, under each field: shown on send or when a touched field is left wrong, gone as soon as it is fixed
  function fieldError(el) {
    var v = el.value.trim();
    if (el.required && !v) return t(U("errRequired"));
    if (v && el.type === "tel" && v.replace(/\D/g, "").length < 9) return t(U("errPhone"));
    if (v && el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return t(U("errEmail"));
    return "";
  }
  function showError(el) {
    var m = fieldError(el), holder = el.closest(".field") || el.parentNode, box = holder.querySelector('.field-error[data-for="' + el.name + '"]');
    if (!box) { box = document.createElement("small"); box.className = "field-error"; box.setAttribute("data-for", el.name); box.id = uid("err"); el.insertAdjacentElement("afterend", box); }
    box.textContent = m; box.hidden = !m; el.toggleAttribute("aria-invalid", !!m);
    if (m) el.setAttribute("aria-describedby", box.id); else el.removeAttribute("aria-describedby");
    return !m;
  }
  function checkForm(f) {
    var bad = $$("input,textarea", f).filter(function (el) { return el.name && el.type !== "hidden" && el.type !== "radio" && !showError(el); });
    if (bad.length) { bad[0].focus(); bad[0].scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" }); }
    return !bad.length;
  }
  function liveCheck(f) {
    if (!f) return;
    on(f, "focusout", function (e) { var el = e.target; if (el.matches && el.matches("input,textarea") && el.type !== "radio" && el.value.trim()) showError(el); });
    on(f, "input", function (e) { var el = e.target; if (el.hasAttribute && el.hasAttribute("aria-invalid")) showError(el); });
  }
  function submitOrder(f, root) {
    var O = D.pages.order.order, msg = $("#order-msg", root), out = $("#order-result", root);
    msg.textContent = "";
    if (!cart.length) { msg.textContent = t(O.emptyNote); return; }
    if (!checkForm(f)) return;
    var st = subtotal(), fee = deliveryFee(st);
    var items = cart.map(function (l) { var p = byId(l.id); return "• " + t(p.name) + " × " + l.qty + " = " + price(p.price * l.qty); }).join("\n");
    var pc = priceCart(cart);
    if (pc.discount > 0) items += "\n• " + t(U("pairDiscount")).replace("{pair}", price(pc.pairPrice)) + ": −" + price(pc.discount);
    var v = function (n) { return (f[n] && f[n].value || "").trim(); };
    var callVal = function () { var c = $('input[name="callWho"]:checked', f); return c ? c.value : ""; };
    var ref = "BB-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    var boxes = sheetBoxes(cart);
    var orderData = function (pay) { return { "form-name": "order", ref: ref, boxes: boxes, payment: pay, recipient: v("recipient"), address: v("address"), recipientPhone: v("recipientPhone"), callWho: callVal(), date: v("date"), card: v("card"), name: v("name"), phone: v("phone"), email: v("email"), items: items, total: price(st + fee), language: lang, message: text }; };
    var text = t(O.waIntro) + "\n" + ref + "\n\n" + items + "\n" + t(U("total")) + ": " + price(st + fee) + "\n\n" +
      short(O.recipientName) + ": " + v("recipient") + "\n" + short(O.address) + ": " + v("address") + "\n" + (v("recipientPhone") ? short(O.recipientPhone) + ": " + v("recipientPhone") + "\n" : "") +
      (v("date") ? short(O.date) + ": " + v("date") + "\n" : "") + short(O.callTitle) + ": " + callVal() + "\n" +
      (v("card") ? short(O.card) + ": " + v("card") + "\n" : "") + "\n" + short(O.name) + ": " + v("name") + "\n" + short(O.phone) + ": " + v("phone") + (v("email") ? "\n" + short(O.email) + ": " + v("email") : "") +
      "\n" + t(O.payment) + ": " + t(O.online || O.cash);
    var sub = $('button[type="submit"]', f); sub.disabled = true; $("span", sub).textContent = t(O.sending);
    if (payByCard()) {
      // card: record the order, then send the customer to the Bank of Georgia payment page
      netlifyPost(orderData("ბარათით"))
        .then(function () { return logOrder(orderData("ბარათით")); })
        .then(function () {
          return fetch("/.netlify/functions/pay-create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: ref, items: cart.map(function (l) { return { id: l.id, qty: l.qty }; }) }) })
            .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.redirect) throw new Error(j.error || "payment"); return j; }); });
        })
        .then(function (j) {
          store.set("bb-pay", JSON.stringify({ id: j.id, ref: ref, at: Date.now() }));
          $("span", sub).textContent = t(O.payRedirecting);
          location.href = j.redirect;
        })
        .catch(function () {
          sub.hidden = true; sub.style.display = "none";
          out.innerHTML = '<div class="result fail">' + sp("parcel", "", "rose") + '<h3 class="h2">' + br(O.payFailTitle) + "</h3><p>" + tx(O.payFailText) + "</p>" + btn(t(O.whatsapp), wa(text), "btn--wa", ' rel="noopener"') + "</div>";
          out.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
        });
      return;
    }
    // open WhatsApp with the order ready to send to our number (opened right on the tap, so phones allow it)
    try { window.open(wa(text), "_blank", "noopener"); } catch (e) {}
    logOrder(orderData("WhatsApp"));
    netlifyPost(orderData("WhatsApp"))
      .then(function (ok) {
        sub.hidden = true; sub.style.display = "none";
        out.innerHTML = '<div class="result ' + (ok ? "ok" : "fail") + '">' + sp(ok ? "heart" : "parcel", "", "rose") + '<h3 class="h2">' + br(ok ? O.successTitle : O.failTitle) + "</h3><p>" + tx(ok ? O.successText : O.failText) + "</p>" +
          btn(t(O.whatsapp), wa(text), "btn--wa", ' rel="noopener"') + "</div>";
        if (ok) { cart = []; saveCart(); }
        out.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      });
  }

  /* Boot ------------------------------------------------------------------------------------------- */
  load().then(function () {
    applySettings(); pickLang(); loadCart();
    $("#loading").remove();
    chrome(); globalEvents(); route(); headerSolid();
    if (PREVIEW) document.body.insertAdjacentHTML("beforeend", '<div class="preview-bar" role="status"><span><b>წინასწარი ნახვა.</b><i> აქ ჩანს ადმინ პანელის ყველა ცვლილება, ჯერ არ გამოქვეყნებულიც.</i></span>' +
      '<a href="/admin/#/collections/publish/entries/publish">გამოქვეყნება</a><a href="' + location.pathname + location.hash + '">გასვლა</a></div>');
  }).catch(function (err) {
    if (window.console) console.error(err);
    var l = $("#loading"); if (l) l.outerHTML = '<p class="load-error">The site content could not be loaded (' + esc(err.message) + "). Open the site through Netlify or a local web server, not as a file.</p>";
  });
})();
