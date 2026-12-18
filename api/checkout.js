const pp = require("./_paypal");
const { getUser, bodyOf, sb, getSub, stripeApi, siteUrl, ensureUsage } = require("./_lib");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: "auth" });
  try {
    const body = bodyOf(req);
    // Retour de PayPal : on vérifie l'abonnement auprès de PayPal puis on l'active pour ce client.
    if (body.action === "paypal_confirm") {
      if (!pp.enabled()) return res.status(404).json({ error: "paypal" });
      const s = await pp.getSubscription(String(body.subscription_id || ""));
      if (!s || s.custom_id !== user.id) return res.status(403).json({ error: "forbidden" });
      const row = await pp.rowFor(s);
      await pp.saveRow(row);
      return res.status(200).json({ status: row.fields.status });
    }
    const planId = String(body.plan_id || "");
    if (body.provider === "paypal") {
      if (!pp.enabled()) return res.status(404).json({ error: "paypal" });
      const pr = await sb("/rest/v1/plans?id=eq." + encodeURIComponent(planId) + "&active=eq.true&select=id,name,price_cents,currency");
      if (!pr || !pr[0]) return res.status(404).json({ error: "plan" });
      await ensureUsage(user);
      return res.status(200).json({ url: await pp.createSubscription(pr[0], user, siteUrl(req)) });
    }
    const rows = await sb(
      "/rest/v1/plans?id=eq." + encodeURIComponent(planId) + "&active=eq.true&select=id,name,stripe_price_id",
    );
    const plan = rows && rows[0];
    if (!plan || !plan.stripe_price_id) return res.status(404).json({ error: "plan" });

    await ensureUsage(user);
    let sub = await getSub(user.id);
    let customer = sub && sub.stripe_customer_id;
    if (!customer) {
      const c = await stripeApi("/customers", { email: user.email, metadata: { app: "amieguide", user_id: user.id } });
      customer = c.id;
      await sb("/rest/v1/subscriptions?on_conflict=user_id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: { user_id: user.id, stripe_customer_id: customer, updated_at: new Date().toISOString() },
      });
    }
    const base = siteUrl(req);
    const session = await stripeApi("/checkout/sessions", {
      mode: "subscription",
      customer,
      client_reference_id: user.id,
      line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
      success_url: base + "/app?paid=1",
      cancel_url: base + "/app?paid=0",
      allow_promotion_codes: "true",
      metadata: { app: "amieguide", user_id: user.id, plan_id: plan.id },
      subscription_data: { metadata: { app: "amieguide", user_id: user.id, plan_id: plan.id } },
    });
    res.status(200).json({ url: session.url });
  } catch (e) {
    res.status(e.message === "stripe_not_configured" ? 500 : 502).json({ error: "checkout" });
  }
};
