const pp = require("./_paypal");
const { env, sb, stripeApi, verifyStripeSignature } = require("./_lib");

function readRaw(req) {
  return new Promise((resolve, reject) => {
    if (typeof req.body === "string") return resolve(req.body);
    if (Buffer.isBuffer(req.body)) return resolve(req.body.toString("utf8"));
    if (req.body && typeof req.body === "object") return resolve(JSON.stringify(req.body));
    let raw = "";
    req.setEncoding("utf8");
    req.on("data", (c) => (raw += c));
    req.on("end", () => resolve(raw));
    req.on("error", reject);
  });
}

async function save(userId, fields) {
  await sb("/rest/v1/subscriptions?on_conflict=user_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: { user_id: userId, ...fields, updated_at: new Date().toISOString() },
  });
}

async function applySubscription(s) {
  // On ne traite que les abonnements AmieGuide (le même compte Stripe sert à d'autres produits).
  if (!s || !s.metadata || s.metadata.app !== "amieguide" || !s.metadata.user_id) return;
  const item = s.items && s.items.data && s.items.data[0];
  const priceId = item && item.price && item.price.id;
  let plan = null;
  if (priceId) {
    const r = await sb("/rest/v1/plans?stripe_price_id=eq." + encodeURIComponent(priceId) + "&select=id,name");
    plan = r && r[0];
  }
  const periodEnd = s.current_period_end || (item && item.current_period_end) || null;
  await save(s.metadata.user_id, {
    plan_id: plan ? plan.id : s.metadata.plan_id || null,
    plan_name: plan ? plan.name : "",
    status: s.status,
    stripe_customer_id: typeof s.customer === "string" ? s.customer : s.customer && s.customer.id,
    stripe_subscription_id: s.id,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
  });
}

async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const raw = await readRaw(req);
  // Notifications PayPal (même fonction pour ne pas dépasser la limite de 12 fonctions Vercel) : .../api/stripe-webhook?p=paypal
  if (/[?&]p=paypal\b/.test(req.url || "")) {
    let ev;
    try {
      ev = JSON.parse(raw);
    } catch {
      return res.status(400).json({ error: "json" });
    }
    if (!(await pp.verifyWebhook(req.headers, ev))) return res.status(400).json({ error: "signature" });
    try {
      const r = ev.resource || {};
      const subId = String(ev.event_type || "").startsWith("BILLING.SUBSCRIPTION") ? r.id : r.billing_agreement_id;
      if (subId) {
        const s = await pp.getSubscription(subId); // on relit l'état réel chez PayPal
        if (s && s.custom_id) await pp.saveRow(await pp.rowFor(s));
      }
      return res.status(200).json({ received: true });
    } catch {
      return res.status(500).json({ error: "server" });
    }
  }
  if (!verifyStripeSignature(raw, req.headers["stripe-signature"], env("STRIPE_WEBHOOK_SECRET"))) {
    return res.status(400).json({ error: "signature" });
  }
  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return res.status(400).json({ error: "json" });
  }
  try {
    const obj = event.data && event.data.object;
    if (event.type === "checkout.session.completed") {
      if (obj && obj.mode === "subscription" && obj.metadata && obj.metadata.app === "amieguide" && obj.subscription) {
        await applySubscription(await stripeApi("/subscriptions/" + encodeURIComponent(obj.subscription), {}, "GET"));
      }
    } else if (
      event.type === "customer.subscription.created" ||
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      await applySubscription(obj);
    }
    res.status(200).json({ received: true });
  } catch {
    res.status(500).json({ error: "server" }); // Stripe réessaiera
  }
}

module.exports = handler;
/* Corps brut nécessaire pour vérifier la signature Stripe (après l'export, sinon il est écrasé). */
module.exports.config = { api: { bodyParser: false } };
