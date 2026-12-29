// The order form calls this after sending an order; it passes the order on to the Google Sheet.
import { toSheet } from "../lib/sheet.mjs";
import { json } from "../lib/bog.mjs";
const KEYS = ["ref", "boxes", "payment", "recipient", "address", "recipientPhone", "callWho", "date", "card", "name", "phone", "email", "total"];
export default async (req) => {
  if (req.method !== "POST") return json({ ok: false }, 405);
  try {
    const d = await req.json();
    if (!/^BB-[A-Z0-9-]{4,30}$/.test(String(d.ref || ""))) return json({ ok: false }, 400);
    const data = {};
    for (const k of KEYS) data[k] = String(d[k] == null ? "" : d[k]).slice(0, 600);
    await toSheet("order", data);
    return json({ ok: true });
  } catch (e) { return json({ ok: false }, 400); }
};
