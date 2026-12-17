/* Aides communes aux fonctions serveur (le préfixe _ évite que Vercel en fasse une route). */
const crypto = require("crypto");

const env = (k) => String(process.env[k] || "").trim();
const baseUrl = () => env("SUPABASE_URL").replace(/\/$/, "");

function authConfigured() {
  return !!(env("SUPABASE_URL") && env("SUPABASE_ANON_KEY") && env("SUPABASE_SERVICE_ROLE_KEY"));
}

function bodyOf(req) {
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body && typeof req.body === "object" ? req.body : {};
}

/* Appel à la base (clé service, serveur seulement). */
async function sb(path, opt = {}) {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(baseUrl() + path, {
    method: opt.method || "GET",
    // Les nouvelles clés « sb_secret_… » ne sont pas des jetons : elles vont seulement dans apikey.
    headers: {
      apikey: key,
      ...(key.startsWith("sb_") ? {} : { Authorization: "Bearer " + key }),
      "content-type": "application/json",
      ...(opt.headers || {}),
    },
    body: opt.body === undefined ? undefined : JSON.stringify(opt.body),
  });
  const text = await r.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!r.ok) {
    const e = new Error("supabase_" + r.status);
    e.status = r.status;
    e.detail = data;
    throw e;
  }
  return data;
}

/* Qui est connecté ? (jeton de la personne, vérifié auprès de Supabase) */
async function getUser(req) {
  const m = /^Bearer (.+)$/i.exec(req.headers.authorization || "");
  if (!m) return null;
  try {
    const r = await fetch(baseUrl() + "/auth/v1/user", {
      headers: { apikey: env("SUPABASE_ANON_KEY"), Authorization: "Bearer " + m[1] },
    });
    if (!r.ok) return null;
    const u = await r.json();
    return u && u.id ? { id: u.id, email: String(u.email || "").toLowerCase() } : null;
  } catch {
    return null;
  }
}

function isAdmin(user) {
  if (!user) return false;
  return env("ADMIN_EMAILS")
    .toLowerCase()
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .includes(user.email);
}

async function freeLimit() {
  try {
    const r = await sb("/rest/v1/app_settings?key=eq.free_questions&select=value");
    const n = parseInt(r && r[0] && r[0].value, 10);
    return Number.isFinite(n) && n >= 0 ? n : 4;
  } catch {
    return 4;
  }
}

function subActive(s) {
  if (!s || !["active", "trialing"].includes(s.status)) return false;
  if (!s.current_period_end) return true;
  return new Date(s.current_period_end).getTime() > Date.now() - 3 * 86400000; // 3 jours de marge
}

/* Clients « illimités » (accordés à la main depuis l'admin) : liste d'identifiants dans app_settings. */
async function unlimitedList() {
  try {
    const r = await sb("/rest/v1/app_settings?key=eq.unlimited_users&select=value");
    const a = JSON.parse((r && r[0] && r[0].value) || "[]");
    return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
async function isUnlimited(uid) {
  return (await unlimitedList()).includes(String(uid));
}

async function getSub(uid) {
  const r = await sb("/rest/v1/subscriptions?user_id=eq." + encodeURIComponent(uid) + "&select=*");
  return (r && r[0]) || null;
}

/* Empreinte d'une adresse : minuscules, sans « +alias », sans points pour Gmail. Sert à reconnaître un client qui revient. */
function emailKey(email) {
  let e = String(email || "").trim().toLowerCase();
  const at = e.lastIndexOf("@");
  if (at < 1) return "";
  let local = e.slice(0, at).split("+")[0];
  let dom = e.slice(at + 1);
  if (dom === "googlemail.com") dom = "gmail.com";
  if (dom === "gmail.com") local = local.replace(/\./g, "");
  return require("crypto").createHash("sha256").update(local + "@" + dom).digest("hex");
}

async function burnedList() {
  try {
    const r = await sb("/rest/v1/app_settings?key=eq.burned_emails&select=value");
    const a = JSON.parse((r && r[0] && r[0].value) || "[]");
    return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/* Une adresse dont les questions gratuites sont déjà épuisées (compte actuel ou supprimé) ne repart pas à zéro. */
async function wasExhausted(email, limit) {
  const key = emailKey(email);
  if (!key) return false;
  if ((await burnedList()).includes(key)) return true;
  const rows = await sb("/rest/v1/usage?free_used=gte." + limit + "&select=email&limit=1000");
  return (rows || []).some((r) => emailKey(r.email) === key);
}

async function ensureUsage(u) {
  const have = await sb("/rest/v1/usage?user_id=eq." + encodeURIComponent(u.id) + "&select=user_id");
  if (have && have[0]) return;
  const limit = await freeLimit();
  let start = 0;
  try {
    if (u.email && (await wasExhausted(u.email, limit))) start = limit;
  } catch {
    start = 0;
  }
  await sb("/rest/v1/usage?on_conflict=user_id", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: { user_id: u.id, email: u.email, free_used: start },
  });
}

async function getUsed(uid) {
  const r = await sb("/rest/v1/usage?user_id=eq." + encodeURIComponent(uid) + "&select=free_used");
  return r && r[0] ? r[0].free_used : 0;
}

/* Stripe (REST, sans dépendance) */
function enc(obj, prefix, out) {
  out = out || [];
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (Array.isArray(v)) {
      v.forEach((x, i) => {
        if (x && typeof x === "object") enc(x, `${key}[${i}]`, out);
        else out.push(encodeURIComponent(`${key}[${i}]`) + "=" + encodeURIComponent(x));
      });
    } else if (typeof v === "object") enc(v, key, out);
    else out.push(encodeURIComponent(key) + "=" + encodeURIComponent(v));
  }
  return out;
}

async function stripeApi(path, params, method) {
  method = method || "POST";
  const key = env("STRIPE_SECRET_KEY");
  if (!key) {
    const e = new Error("stripe_not_configured");
    e.status = 500;
    throw e;
  }
  const qs = enc(params || {}).join("&");
  const r = await fetch(
    (env("STRIPE_API_BASE") || "https://api.stripe.com") + "/v1" + path + (method === "GET" && qs ? "?" + qs : ""),
    {
      method,
      headers: { Authorization: "Bearer " + key, "content-type": "application/x-www-form-urlencoded" },
      body: method === "GET" ? undefined : qs,
    },
  );
  const d = await r.json();
  if (!r.ok) {
    const e = new Error((d && d.error && d.error.message) || "stripe_error");
    e.status = r.status;
    throw e;
  }
  return d;
}

function verifyStripeSignature(raw, header, secret) {
  if (!header || !secret) return false;
  const parts = {};
  String(header)
    .split(",")
    .forEach((p) => {
      const i = p.indexOf("=");
      if (i > 0) (parts[p.slice(0, i)] = parts[p.slice(0, i)] || []).push(p.slice(i + 1));
    });
  const t = parts.t && parts.t[0];
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex");
  return (parts.v1 || []).some((sig) => {
    try {
      const a = Buffer.from(sig, "hex");
      const b = Buffer.from(expected, "hex");
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    } catch {
      return false;
    }
  });
}

function siteUrl(req) {
  return (env("SITE_URL") || req.headers.origin || "https://" + (req.headers.host || "")).replace(/\/$/, "");
}

module.exports = {
  env, authConfigured, bodyOf, sb, getUser, isAdmin, freeLimit, subActive, unlimitedList, isUnlimited, emailKey, burnedList, getSub, ensureUsage, getUsed,
  stripeApi, verifyStripeSignature, siteUrl,
};
