#!/usr/bin/env python3
"""Writes a plain-text copy of the shop into index.html, so Google and AI search can read it
without running the page's JavaScript. Runs on every Netlify build, so it always matches the
admin panel. Visitors never see it: the page replaces it as soon as it loads."""
import json, html, re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
J = lambda p: json.loads((R / p).read_text(encoding="utf-8"))
def t(v):
    if isinstance(v, dict): v = v.get("ka", "")
    return html.escape(str(v or "").replace("{price}", "").replace("\n", " ").strip())
S, P, F = J("content/settings.json"), J("content/products.json")["products"], J("content/faq.json")
cur, site = S["settings"].get("currency", "₾"), "https://bebobabu.ge/"
when = t(S["settings"].get("deliveryTime"))
out = [f'<h1>{t(S["brand"]["name"])} — {t(S["brand"]["tagline"])}</h1>', f'<p>{t(S["seo"]["description"])}</p>', "<h2>ყუთები და ფასები</h2>", "<ul>"]
ld = []
for p in P:
    if p.get("hidden"): continue
    price = f'{p["price"]} {cur}'
    out.append(f'<li><a href="#box-{p["id"]}"><strong>{t(p["name"])}</strong></a> — {price}. {t(p.get("short"))}. {t(p.get("desc"))}</li>')
    ld.append({"@type": "Product", "name": re.sub("<[^>]+>", "", html.unescape(t(p["name"]))), "description": html.unescape(t(p.get("desc"))),
               "image": site + "images/brand/share.jpg", "brand": {"@type": "Brand", "name": "ბებო ბაბუ"}, "url": f"{site}#box-{p['id']}",
               "offers": {"@type": "Offer", "price": str(p["price"]), "priceCurrency": "GEL", "url": f"{site}#box-{p['id']}",
                          "availability": "https://schema.org/" + ("SoldOut" if p.get("soldOut") else "InStock")}})
out.append("</ul>")
if when: out.append(f"<p>მიტანა: {when}. მიტანის ფასი ყუთის ფასშია.</p>")
out.append("<ul>" + "".join(f'<li><strong>{t(u["title"])}</strong> — {t(u["text"])}</li>' for u in S.get("usp", [])) + "</ul>")
out.append("<h2>ხშირი კითხვები</h2>")
for g in F["groups"]:
    for i in g["items"]: out.append(f'<h3>{t(i["q"])}</h3><p>{t(i["a"])}</p>')
for pg in J("content/pages/custom.json").get("pages", []):
    if pg.get("slug") == "about":
        out.append(f'<h2>{t(pg["title"])}</h2>')
        for b in pg.get("sections", []):
            if b.get("hidden"): continue
            for k in ("lead", "text"):
                if t(b.get(k)): out.append(f"<p>{t(b.get(k))}</p>")
c = S["contact"]
out.append(f'<h2>კონტაქტი</h2><p>WhatsApp / ტელეფონი: {t(c.get("phone"))} · ელფოსტა: {t(c.get("email"))} · Instagram და TikTok: {t(S["brand"].get("handle"))} · {t(c.get("seller"))}, {t(c.get("address"))}</p>')
out.append('<p><a href="#page-about">ჩვენ შესახებ</a> · <a href="#shop">ყუთები</a> · <a href="#faq">კითხვები</a> · <a href="#contact">კონტაქტი</a></p>')
block = "<!--prerender-->\n<div class=\"prerender\">\n" + "\n".join(out) + "\n</div>\n<script type=\"application/ld+json\">" + json.dumps({"@context": "https://schema.org", "@graph": ld}, ensure_ascii=False) + "</script>\n<!--/prerender-->"
f = R / "index.html"; s = f.read_text(encoding="utf-8")
s = re.sub(r"<main id=\"main\">.*?</main>", lambda m: '<main id="main">' + block + "</main>", s, count=1, flags=re.S)
f.write_text(s, encoding="utf-8"); print("prerendered", len(ld), "boxes,", sum(len(g["items"]) for g in F["groups"]), "questions")
