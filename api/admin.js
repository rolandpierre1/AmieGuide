const pp = require("./_paypal");
const { env, bodyOf, sb, getUser, isAdmin, freeLimit, subActive, stripeApi, unlimitedList, emailKey, burnedList } = require("./_lib");

const CURRENCIES = ["usd", "cad", "eur", "gbp"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LANGS = ["fr", "en", "es", "zh", "ar", "it", "pt", "de", "ht", "ru", "ja", "ko", "hi"];
const TEXT_KEYS = "login,h1,lead,start,note,h2a,suba,gt,gp,rt,rp,at,ap,ct,cp,lt,lp,tt,tp,et,ep,st,sp,h2b,subb,s1,s2,s3,h2c,subc,p1,p2,p3,try,talk,f1,f2,f3,f4,title,desc,mo".split(",");
/* Un texte du site : on n'accepte que <b>, <strong>, <br> et des liens internes ; tout le reste est neutralisé. */
function cleanText(v) {
  const t = str(v, 900);
  return t.replace(/<(?!\/?(?:b|strong)>|br ?\/?>|a href="\/[^"<>]*">|\/a>)/gi, "&lt;");
}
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
  if (sub && String(sub.stripe_subscription_id || "").startsWith("paypal:")) {
    try {
      await pp.cancelSubscription(sub.stripe_subscription_id.slice(7));
    } catch (e) {
      if (!(e.status === 404 || e.status === 422)) throw Object.assign(new Error("stripe_cancel_failed"), { status: 502 });
    }
  } else if (sub && sub.stripe_subscription_id && env("STRIPE_SECRET_KEY")) {
    try {
      await stripeApi("/subscriptions/" + encodeURIComponent(sub.stripe_subscription_id), {}, "DELETE");
    } catch (e) {
      if (!(e.status === 404 || /No such subscription|already been canceled/i.test(e.message || ""))) {
        throw Object.assign(new Error("stripe_cancel_failed"), { status: 502 }); // on ne supprime pas si l'abonnement n'a pas pu être annulé
      }
    }
  }
  try {
    // Si ses questions gratuites étaient épuisées, on garde une empreinte (pas l'adresse) pour qu'un nouveau compte ne reparte pas à 4.
    const lim = await freeLimit();
    const used = await sb("/rest/v1/usage?user_id=eq." + id + "&select=email,free_used");
    const k = used && used[0] && used[0].free_used >= lim ? emailKey(used[0].email) : "";
    if (k) {
      const b = await burnedList();
      if (!b.includes(k)) await sb("/rest/v1/app_settings?on_conflict=key", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: { key: "burned_emails", value: JSON.stringify(b.concat(k)) } });
    }
  } catch {
    /* sans gravité */
  }
  try {
    const l = await unlimitedList();
    if (l.includes(id)) await sb("/rest/v1/app_settings?on_conflict=key", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: { key: "unlimited_users", value: JSON.stringify(l.filter((x) => x !== id)) } });
  } catch {
    /* sans gravité */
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

async function saveTexts(lang, texts) {
  if (!LANGS.includes(lang)) throw Object.assign(new Error("bad_lang"), { status: 400 });
  const r = await sb("/rest/v1/app_settings?key=eq.site_texts&select=value");
  let all = {};
  try {
    all = JSON.parse((r && r[0] && r[0].value) || "{}") || {};
  } catch {
    all = {};
  }
  const clean = {};
  Object.keys(texts && typeof texts === "object" ? texts : {}).forEach((k) => {
    if (TEXT_KEYS.includes(k) && typeof texts[k] === "string" && texts[k].trim()) clean[k] = cleanText(texts[k]);
  });
  if (Object.keys(clean).length) all[lang] = clean;
  else delete all[lang];
  await sb("/rest/v1/app_settings?on_conflict=key", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: { key: "site_texts", value: JSON.stringify(all) },
  });
  return all;
}

async function overview() {
  const [plans, usage, subs, limit, st, unl, sp, sf] = await Promise.all([
    sb("/rest/v1/plans?select=*&order=sort.asc,price_cents.asc"),
    sb("/rest/v1/usage?select=user_id,email,free_used,created_at&order=created_at.desc&limit=300"),
    sb("/rest/v1/subscriptions?select=user_id,status,plan_name,current_period_end"),
    freeLimit(),
    sb("/rest/v1/app_settings?key=eq.site_texts&select=value").catch(() => []),
    unlimitedList(),
    sb("/rest/v1/app_settings?key=eq.show_price&select=value").catch(() => []),
    sb("/rest/v1/app_settings?key=eq.show_free&select=value").catch(() => []),
  ]);
  let siteTexts = {};
  try {
    siteTexts = JSON.parse((st && st[0] && st[0].value) || "{}") || {};
  } catch {
    siteTexts = {};
  }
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
      unlimited: unl.includes(u.user_id),
      exhausted: u.free_used >= limit && !subActive(s) && !unl.includes(u.user_id),
    };
  });
  return {
    free_limit: limit,
    show_price: !!(sp && sp[0] && String(sp[0].value) === "1"),
    show_free: !(sf && sf[0] && String(sf[0].value) === "0"),
    stripe: !!env("STRIPE_SECRET_KEY"),
    stats: { users: users.length, subscribed: users.filter((u) => u.active || u.unlimited).length, exhausted: users.filter((u) => u.exhausted).length },
    plans: plans || [],
    site_texts: siteTexts,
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
    if (b.action === "save_texts") {
      const all = await saveTexts(String(b.lang || ""), b.texts);
      return res.status(200).json({ site_texts: all });
    }
    if (b.action === "reset_free") {
      await resetFree(String(b.id || ""));
      return res.status(200).json({ ok: true });
    }
    if (b.action === "delete_user") {
      await deleteUser(String(b.id || ""), user);
      return res.status(200).json({ ok: true });
    }
    if (b.action === "set_unlimited") {
      const id = String(b.id || "");
      if (!UUID.test(id)) return res.status(400).json({ error: "bad_id" });
      const list = await unlimitedList();
      const next = b.value ? Array.from(new Set(list.concat(id.toLowerCase()))) : list.filter((x) => x.toLowerCase() !== id.toLowerCase());
      await sb("/rest/v1/app_settings?on_conflict=key", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: { key: "unlimited_users", value: JSON.stringify(next) },
      });
      return res.status(200).json({ ok: true });
    }
    if (b.action === "activate_sub") {
      // Active à la main l'abonnement d'un client (30 jours). Si Stripe/PayPal envoient ensuite un autre état, il est mis à jour normalement.
      const id = String(b.id || "");
      if (!UUID.test(id)) return res.status(400).json({ error: "bad_id" });
      const plans = await sb("/rest/v1/plans?select=name&active=eq.true&order=sort.asc,price_cents.asc&limit=1").catch(() => []);
      const planName = (plans && plans[0] && plans[0].name) || "Abonnement";
      await sb("/rest/v1/subscriptions?on_conflict=user_id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: {
          user_id: id,
          plan_name: planName,
          status: "active",
          current_period_end: new Date(Date.now() + 30 * 86400000).toISOString(),
          updated_at: new Date().toISOString(),
        },
      });
      return res.status(200).json({ ok: true });
    }
    if (b.action === "deactivate_sub") {
      // Retire un abonnement activé à la main. Un vrai abonnement payé (Stripe/PayPal) n'est jamais touché d'ici.
      const id = String(b.id || "");
      if (!UUID.test(id)) return res.status(400).json({ error: "bad_id" });
      const subs = await sb("/rest/v1/subscriptions?user_id=eq." + id + "&select=stripe_subscription_id");
      if (subs && subs[0] && subs[0].stripe_subscription_id) return res.status(409).json({ error: "paid_sub" });
      await sb("/rest/v1/subscriptions?user_id=eq." + id, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: { status: "canceled", current_period_end: new Date().toISOString(), updated_at: new Date().toISOString() },
      });
      return res.status(200).json({ ok: true });
    }
    if (b.action === "set_show_price") {
      await sb("/rest/v1/app_settings?on_conflict=key", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: { key: "show_price", value: b.value ? "1" : "0" },
      });
      return res.status(200).json({ ok: true });
    }
    if (b.action === "set_show_free") {
      await sb("/rest/v1/app_settings?on_conflict=key", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: { key: "show_free", value: b.value ? "1" : "0" },
      });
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
