const { env, bodyOf, sb, getUser, isAdmin, freeLimit, subActive, stripeApi } = require("./_lib");

const CURRENCIES = ["usd", "cad", "eur", "gbp"];
const str = (v, n) => String(v == null ? "" : v).slice(0, n);

async function overview() {
  const [plans, usage, subs, limit] = await Promise.all([
    sb("/rest/v1/plans?select=*&order=sort.asc,price_cents.asc"),
    sb("/rest/v1/usage?select=user_id,email,free_used,created_at&order=created_at.desc&limit=300"),
    sb("/rest/v1/subscriptions?select=user_id,status,plan_name,current_period_end"),
    freeLimit(),
  ]);
  const subBy = {};
  (subs || []).forEach((s) => (subBy[s.user_id] = s));
  const users = (usage || []).map((u) => {
    const s = subBy[u.user_id];
    return {
      email: u.email,
      free_used: u.free_used,
      created_at: u.created_at,
      status: s ? s.status : "free",
      plan_name: s ? s.plan_name || "" : "",
      active: subActive(s),
    };
  });
  return {
    free_limit: limit,
    stripe: !!env("STRIPE_SECRET_KEY"),
    stats: { users: users.length, subscribed: users.filter((u) => u.active).length },
    plans: plans || [],
    users,
  };
}

async function savePlan(p) {
  const name = str(p.name, 60).trim();
  const cents = Math.round(Number(p.price) * 100);
  const currency = CURRENCIES.includes(p.currency) ? p.currency : "usd";
  if (!name || !Number.isFinite(cents) || cents < 50 || cents > 100000) {
    const e = new Error("bad_plan");
    e.status = 400;
    throw e;
  }
  let existing = null;
  if (p.id) {
    const r = await sb("/rest/v1/plans?id=eq." + encodeURIComponent(p.id) + "&select=*");
    existing = r && r[0];
    if (!existing) {
      const e = new Error("not_found");
      e.status = 404;
      throw e;
    }
  }
  const row = {
    name,
    description: str(p.description, 200),
    price_cents: cents,
    currency,
    active: p.active !== false,
    sort: Number.isFinite(Number(p.sort)) ? Math.trunc(Number(p.sort)) : 0,
    stripe_product_id: existing ? existing.stripe_product_id : null,
    stripe_price_id: existing ? existing.stripe_price_id : null,
  };

  if (env("STRIPE_SECRET_KEY")) {
    if (!row.stripe_product_id) {
      const prod = await stripeApi("/products", { name: "AmieGuide - " + name, metadata: { app: "amieguide" } });
      row.stripe_product_id = prod.id;
    } else {
      await stripeApi("/products/" + row.stripe_product_id, { name: "AmieGuide - " + name });
    }
    const priceChanged = !existing || existing.price_cents !== cents || existing.currency !== currency;
    if (!row.stripe_price_id || priceChanged) {
      const price = await stripeApi("/prices", {
        product: row.stripe_product_id,
        unit_amount: cents,
        currency,
        recurring: { interval: "month" },
        metadata: { app: "amieguide" },
      });
      if (existing && existing.stripe_price_id) {
        try {
          await stripeApi("/prices/" + existing.stripe_price_id, { active: "false" }); // les anciens abonnés gardent leur prix
        } catch {
          /* sans gravité */
        }
      }
      row.stripe_price_id = price.id;
    }
  }

  if (existing) {
    const r = await sb("/rest/v1/plans?id=eq." + encodeURIComponent(existing.id), {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: row,
    });
    return r && r[0];
  }
  const r = await sb("/rest/v1/plans", { method: "POST", headers: { Prefer: "return=representation" }, body: row });
  return r && r[0];
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: "auth" });
  if (!isAdmin(user)) return res.status(403).json({ error: "forbidden" });
  try {
    if (req.method === "GET") return res.status(200).json(await overview());
    if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
    const b = bodyOf(req);
    if (b.action === "save_plan") {
      const plan = await savePlan(b.plan || {});
      return res.status(200).json({ plan });
    }
    if (b.action === "set_free") {
      const n = Math.trunc(Number(b.value));
      if (!Number.isFinite(n) || n < 0 || n > 1000) return res.status(400).json({ error: "bad_value" });
      await sb("/rest/v1/app_settings?on_conflict=key", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: { key: "free_questions", value: String(n) },
      });
      return res.status(200).json({ free_limit: n });
    }
    res.status(400).json({ error: "bad_action" });
  } catch (e) {
    res.status(e.status && e.status < 500 ? e.status : 500).json({ error: e.message || "server" });
  }
};
