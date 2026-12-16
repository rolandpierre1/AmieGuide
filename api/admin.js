const { env, bodyOf, sb, getUser, isAdmin, freeLimit, subActive, stripeApi } = require("./_lib");

const CURRENCIES = ["usd", "cad", "eur", "gbp"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const str = (v, n) => String(v == null ? "" : v).slice(0, n);

async function resetFree(id) {
  if (!UUID.test(id)) throw Object.assign(new Error("bad_id"), { status: 400 });
  await sb("/rest/v1/usage?user_id=eq." + id, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: { free_used: 0 } });
}

/* Supprime un client : on annule d'abord son abonnement Stripe (jamais de facturation après suppression), puis son compte et ses données. */
async function deleteUser(id, admin) {
  if (!UUID.test(id)) throw Object.assign(new Error("bad_id"), { status: 400 });
  const us = await sb("/rest/v1/usage?user_id=eq." + id + "&select=email");
  const email = us && us[0] && us[0].email;
  if (id === admin.id || (email && isAdmin({ email: String(email).toLowerCase() }))) throw Object.assign(new Error("admin_protected"), { status: 403 });
  const subs = await sb("/rest/v1/subscriptions?user_id=eq." + id + "&select=*");
  const sub = subs && subs[0];
  if (sub && sub.stripe_subscription_id && env("STRIPE_SECRET_KEY")) {
    try {
      await stripeApi("/subscriptions/" + encodeURIComponent(sub.stripe_subscription_id), {}, "DELETE");
    } catch (e) {
      if (!(e.status === 404 || /No such subscription|already been canceled/i.test(e.message || ""))) {
        throw Object.assign(new Error("stripe_cancel_failed"), { status: 502 }); // on ne supprime pas si l'abonnement n'a pas pu être annulé
      }
    }
  }
  for (const t of ["reminders", "push_subscriptions", "subscriptions", "usage"]) {
    await sb("/rest/v1/" + t + "?user_id=eq." + id, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => {});
  }
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(env("SUPABASE_URL").replace(/\/$/, "") + "/auth/v1/admin/users/" + id, {
    method: "DELETE",
    headers: { apikey: key, ...(key.startsWith("sb_") ? {} : { Authorization: "Bearer " + key }) },
  });
  if (!r.ok && r.status !== 404) throw Object.assign(new Error("auth_delete_failed"), { status: 502 });
}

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
      id: u.user_id,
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
    if (b.action === "reset_free") {
      await resetFree(String(b.id || ""));
      return res.status(200).json({ ok: true });
    }
    if (b.action === "delete_user") {
      await deleteUser(String(b.id || ""), user);
      return res.status(200).json({ ok: true });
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
