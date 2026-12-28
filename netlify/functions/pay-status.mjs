// Tells the thank-you page whether a payment went through (asks the bank, does not trust the browser).
import { details, json } from "../lib/bog.mjs";
export default async (req) => {
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) return json({ error: "bad id" }, 400);
  try {
    const d = await details(id);
    const pu = d.purchase_units || {};
    return json({ status: (d.order_status && d.order_status.key) || "unknown", ref: d.external_order_id || "", amount: pu.transfer_amount || pu.request_amount || "" });
  } catch (e) { console.error(e); return json({ status: "unknown" }); }
};
