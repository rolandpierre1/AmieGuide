const pp = require("./_paypal");
const { getUser, getSub, stripeApi, siteUrl } = require("./_lib");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: "auth" });
  try {
    const sub = await getSub(user.id);
    if (sub && String(sub.stripe_subscription_id || "").startsWith("paypal:")) return res.status(200).json({ url: pp.manageUrl() });
    if (!sub || !sub.stripe_customer_id) return res.status(404).json({ error: "no_customer" });
    const s = await stripeApi("/billing_portal/sessions", { customer: sub.stripe_customer_id, return_url: siteUrl(req) + "/app" });
    res.status(200).json({ url: s.url });
  } catch {
    res.status(502).json({ error: "portal" });
  }
};
