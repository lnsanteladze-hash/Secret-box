// The bank calls this when a payment finishes. We re-check the payment with the bank (so a fake call
// cannot mark an order paid) and record it as a "payment" entry in Netlify Forms, which emails you.
import { details, site, json } from "../lib/bog.mjs";
import { toSheet } from "../lib/sheet.mjs";
export default async (req) => {
  if (req.method !== "POST") return json({ ok: true });
  try {
    const raw = await req.text();
    let id = "";
    try { const j = JSON.parse(raw); id = (j.body && (j.body.order_id || j.body.id)) || j.order_id || ""; } catch (e) {}
    if (!id) return json({ ok: true });
    const d = await details(id);
    const status = (d.order_status && d.order_status.key) || "unknown";
    const pu = d.purchase_units || {};
    const form = new URLSearchParams({
      "form-name": "payment", order: d.external_order_id || "", status,
      amount: String(pu.transfer_amount || pu.request_amount || "") + " " + (pu.currency_code || "GEL"),
      bankOrderId: id, time: new Date().toISOString(),
    });
    await fetch(site() + "/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: form.toString() }).catch(() => {});
    console.log("payment", d.external_order_id, status);
    await toSheet("payment", { order: d.external_order_id || "", status, amount: String(pu.transfer_amount || pu.request_amount || "") + " " + (pu.currency_code || "GEL"), bankOrderId: id });
  } catch (e) { console.error(e); }
  return json({ ok: true });
};
