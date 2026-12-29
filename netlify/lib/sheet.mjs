// Sends an order or a payment to the shop's Google Sheet script (its link, with ?key=…, is in
// Netlify "Keys and secrets" as SHEET_WEBHOOK_URL). Never throws: the sheet must not block a sale.
export async function toSheet(form_name, data) {
  const url = process.env.SHEET_WEBHOOK_URL;
  if (!url) return false;
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ form_name, created_at: new Date().toISOString(), data }), redirect: "follow" });
    const t = await r.text().catch(() => "");
    console.log("sheet", form_name, r.status, t.slice(0, 40));
    return r.ok;
  } catch (e) { console.error("sheet failed", e.message); return false; }
}
