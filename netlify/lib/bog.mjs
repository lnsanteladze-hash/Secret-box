// Bank of Georgia online payments: shared helpers. Keys come from Netlify's "Keys and secrets"
// (BOG_CLIENT_ID, BOG_CLIENT_SECRET) and never reach the browser.
let cached = null;
export async function token() {
  if (cached && cached.until > Date.now()) return cached.value;
  const id = process.env.BOG_CLIENT_ID, secret = process.env.BOG_CLIENT_SECRET;
  if (!id || !secret) throw new Error("payment keys are not set");
  const r = await fetch("https://oauth2.bog.ge/auth/realms/bog/protocol/openid-connect/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: "Basic " + Buffer.from(id + ":" + secret).toString("base64") },
    body: "grant_type=client_credentials",
  });
  if (!r.ok) throw new Error("bank login failed (" + r.status + ")");
  const j = await r.json();
  const secs = Number(j.expires_in) > 0 && Number(j.expires_in) < 86400 ? Number(j.expires_in) : 300;
  cached = { value: j.access_token, until: Date.now() + (secs - 30) * 1000 };
  return cached.value;
}
export async function details(orderId) {
  const r = await fetch("https://api.bog.ge/payments/v1/receipt/" + encodeURIComponent(orderId), { headers: { Authorization: "Bearer " + (await token()) } });
  if (!r.ok) throw new Error("bank status failed (" + r.status + ")");
  return r.json();
}
export const site = () => (process.env.URL || "https://bebobabu.ge").replace(/\/$/, "");
export const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
