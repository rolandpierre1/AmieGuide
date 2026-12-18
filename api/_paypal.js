/* PayPal (REST, sans dépendance) : abonnements mensuels, en complément de Stripe. Les clés sont dans les variables Vercel. */
const { env, sb } = require("./_lib");

const enabled = () => !!(env("PAYPAL_CLIENT_ID") && env("PAYPAL_CLIENT_SECRET"));
const base = () => (env("PAYPAL_ENV") === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com");
const manageUrl = () => (env("PAYPAL_ENV") === "live" ? "https://www.paypal.com/myaccount/autopay/" : "https://www.sandbox.paypal.com/myaccount/autopay/");

let tok = null;
async function token() {
  if (tok && tok.exp > Date.now() + 60000) return tok.value;
  const r = await fetch(base() + "/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(env("PAYPAL_CLIENT_ID") + ":" + env("PAYPAL_CLIENT_SECRET")).toString("base64"),
      "content-type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) throw Object.assign(new Error("paypal_auth"), { status: 502 });
  tok = { value: d.access_token, exp: Date.now() + (d.expires_in || 300) * 1000 };
  return tok.value;
}

async function api(path, body, method) {
  const r = await fetch(base() + path, {
    method: method || (body ? "POST" : "GET"),
    headers: { Authorization: "Bearer " + (await token()), "content-type": "application/json", Prefer: "return=representation" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let d = null;
  try {
    d = text ? JSON.parse(text) : null;
  } catch {
    d = null;
  }
  if (!r.ok) throw Object.assign(new Error((d && (d.name || d.message)) || "paypal_error"), { status: r.status, detail: d });
  return d;
}

async function getSetting(key) {
  const r = await sb("/rest/v1/app_settings?key=eq." + key + "&select=value").catch(() => []);
  try {
    return JSON.parse((r && r[0] && r[0].value) || "{}") || {};
  } catch {
    return {};
  }
}
async function putSetting(key, obj) {
  await sb("/rest/v1/app_settings?on_conflict=key", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: { key, value: JSON.stringify(obj) },
  });
}

/* Crée (une seule fois) le produit et le plan PayPal qui correspondent à un abonnement du site. */
async function ensurePlan(plan) {
  const map = await getSetting("paypal_plans" + (env("PAYPAL_ENV") === "live" ? "_live" : ""));
  const key = String(plan.id);
  const cur = map[key];
  const cents = plan.price_cents, cur_ = String(plan.currency || "usd").toUpperCase();
  if (cur && cur.id && cur.cents === cents && cur.currency === cur_) return cur.id;
  const prodKey = "paypal_product" + (env("PAYPAL_ENV") === "live" ? "_live" : "");
  const pm = await getSetting(prodKey);
  let productId = pm.id;
  if (!productId) {
    const p = await api("/v1/catalogs/products", { name: "AmieGuide", type: "SERVICE", category: "SOFTWARE" });
    productId = p.id;
    await putSetting(prodKey, { id: productId });
  }
  const pl = await api("/v1/billing/plans", {
    product_id: productId,
    name: "AmieGuide - " + plan.name,
    status: "ACTIVE",
    billing_cycles: [
      {
        frequency: { interval_unit: "MONTH", interval_count: 1 },
        tenure_type: "REGULAR",
        sequence: 1,
        total_cycles: 0,
        pricing_scheme: { fixed_price: { value: (cents / 100).toFixed(2), currency_code: cur_ } },
      },
    ],
    payment_preferences: { auto_bill_outstanding: true, setup_fee_failure_action: "CANCEL", payment_failure_threshold: 3 },
  });
  map[key] = { id: pl.id, cents, currency: cur_ };
  await putSetting("paypal_plans" + (env("PAYPAL_ENV") === "live" ? "_live" : ""), map);
  return pl.id;
}

/* Démarre un abonnement : renvoie l'adresse PayPal où le client approuve. */
async function createSubscription(plan, user, siteBase) {
  const ppPlan = await ensurePlan(plan);
  const s = await api("/v1/billing/subscriptions", {
    plan_id: ppPlan,
    custom_id: user.id,
    subscriber: { email_address: user.email },
    application_context: {
      brand_name: "AmieGuide",
      user_action: "SUBSCRIBE_NOW",
      shipping_preference: "NO_SHIPPING",
      return_url: siteBase + "/app?pp=1",
      cancel_url: siteBase + "/app?paid=0",
    },
  });
  const link = (s.links || []).find((l) => l.rel === "approve");
  if (!link) throw new Error("paypal_no_link");
  return link.href;
}

const getSubscription = (id) => api("/v1/billing/subscriptions/" + encodeURIComponent(id));
const cancelSubscription = (id) => api("/v1/billing/subscriptions/" + encodeURIComponent(id) + "/cancel", { reason: "Compte supprimé" });

/* Transforme un abonnement PayPal en ligne « subscriptions » (même table que Stripe). */
async function rowFor(s) {
  const bi = s.billing_info || {};
  const ppPlan = s.plan_id;
  const map = await getSetting("paypal_plans" + (env("PAYPAL_ENV") === "live" ? "_live" : ""));
  const planId = Object.keys(map).find((k) => map[k] && map[k].id === ppPlan) || null;
  let planName = "";
  if (planId) {
    const r = await sb("/rest/v1/plans?id=eq." + encodeURIComponent(planId) + "&select=name");
    planName = (r && r[0] && r[0].name) || "";
  }
  let end = bi.next_billing_time ? new Date(bi.next_billing_time).getTime() : 0;
  if (!end && bi.last_payment && bi.last_payment.time) end = new Date(bi.last_payment.time).getTime() + 31 * 86400000; // annulé : accès jusqu'à la fin de la période payée
  let status = "inactive";
  if (s.status === "ACTIVE") status = "active";
  else if ((s.status === "CANCELLED" || s.status === "SUSPENDED") && end > Date.now()) status = "active";
  else if (s.status === "CANCELLED" || s.status === "EXPIRED") status = "canceled";
  return {
    userId: s.custom_id,
    fields: {
      plan_id: planId,
      plan_name: planName,
      status,
      stripe_subscription_id: "paypal:" + s.id,
      current_period_end: end ? new Date(end).toISOString() : null,
    },
  };
}

async function saveRow(r) {
  await sb("/rest/v1/subscriptions?on_conflict=user_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: { user_id: r.userId, ...r.fields, updated_at: new Date().toISOString() },
  });
}

async function verifyWebhook(headers, event) {
  const id = env("PAYPAL_WEBHOOK_ID");
  if (!id) return false;
  try {
    const d = await api("/v1/notifications/verify-webhook-signature", {
      auth_algo: headers["paypal-auth-algo"],
      cert_url: headers["paypal-cert-url"],
      transmission_id: headers["paypal-transmission-id"],
      transmission_sig: headers["paypal-transmission-sig"],
      transmission_time: headers["paypal-transmission-time"],
      webhook_id: id,
      webhook_event: event,
    });
    return d && d.verification_status === "SUCCESS";
  } catch {
    return false;
  }
}

module.exports = { enabled, manageUrl, createSubscription, getSubscription, cancelSubscription, rowFor, saveRow, verifyWebhook };
