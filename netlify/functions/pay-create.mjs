// Starts a card payment: prices are taken from the shop's own product list, never from the browser.
import { token, site, json } from "../lib/bog.mjs";
export default async (req) => {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  try {
    const { ref, items } = await req.json();
    if (!/^BB-[A-Z0-9-]{4,30}$/.test(String(ref || ""))) return json({ error: "bad order number" }, 400);
    const shop = await (await fetch(site() + "/content/products.json", { cache: "no-store" })).json();
    const list = Array.isArray(shop.products) ? shop.products : [];
    const basket = [];
    for (const it of Array.isArray(items) ? items.slice(0, 20) : []) {
      const p = list.find((x) => x.id === it.id && !x.hidden && !x.soldOut);
      const qty = Math.floor(Number(it.qty));
      if (!p || !(qty >= 1 && qty <= 20) || !(Number(p.price) > 0)) return json({ error: "box not available" }, 400);
      const name = (p.name && (p.name.ka || p.name)) || p.id;
      basket.push({ product_id: p.id, description: String(name).slice(0, 100), quantity: qty, unit_price: Number(p.price) });
    }
    if (!basket.length) return json({ error: "empty cart" }, 400);
    // "any two boxes" deal, same rule as priceCart() in js/app.js: every two single boxes cost the pair box price
    const pair = list.find((x) => x.for === "pair" && !x.hidden && Number(x.price) > 0);
    if (pair) {
      const units = [];
      basket.forEach((b, bi) => { const p = list.find((x) => x.id === b.product_id); if (p.for !== "pair") for (let i = 0; i < b.quantity; i++) units.push({ bi, pr: b.unit_price }); });
      units.sort((a, b) => b.pr - a.pr);
      const lineTotal = basket.map((b) => (list.find((x) => x.id === b.product_id).for === "pair" ? b.unit_price * b.quantity : 0));
      units.forEach((u, i) => { lineTotal[u.bi] += i % 2 === 1 ? Math.max(0, Number(pair.price) - units[i - 1].pr) : u.pr; });
      basket.forEach((b, bi) => { b.unit_price = Math.round((lineTotal[bi] / b.quantity) * 100) / 100; });
    }
    const total = Math.round(basket.reduce((s, b) => s + b.unit_price * b.quantity, 0) * 100) / 100;
    const r = await fetch("https://api.bog.ge/payments/v1/ecommerce/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await token()), "Accept-Language": "ka", "Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify({
        callback_url: site() + "/.netlify/functions/pay-callback",
        external_order_id: ref,
        purchase_units: { currency: "GEL", total_amount: total, basket },
        redirect_urls: { success: site() + "/#paid", fail: site() + "/#paid" },
        ttl: 30,
      }),
    });
    const j = await r.json().catch(() => ({}));
    const href = j && j._links && j._links.redirect && j._links.redirect.href;
    if (!r.ok || !j.id || !href) { console.error("create order failed", r.status, JSON.stringify(j).slice(0, 500)); return json({ error: "bank refused the order" }, 502); }
    return json({ id: j.id, redirect: href, total });
  } catch (e) {
    console.error(e);
    return json({ error: "payment could not start" }, 500);
  }
};
