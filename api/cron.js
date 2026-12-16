const { env, sb } = require("./_lib");
const T = require("./_time");

let sender = null; // injectable pour les tests
function getSender() {
  if (sender) return sender;
  const webpush = require("web-push"); // chargé seulement ici : le reste de l'app n'en dépend pas
  webpush.setVapidDetails(env("VAPID_SUBJECT") || "mailto:support@amieguide.com", env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));
  sender = (sub, payload) => webpush.sendNotification(sub, payload, { TTL: 3600, urgency: "high", timeout: 8000 });
  return sender;
}

const CRON_HASH = "0d3c97e6e273ebf87b44deae39296084ec5fa12888ea23bd590c135111e43e3a";
const RING_MAX = 10;
const LATE_MS = 6 * 3600 * 1000;

async function run() {
  const now = Date.now();
  const due = await sb("/rest/v1/reminders?active=eq.true&next_run=lte." + encodeURIComponent(new Date(now).toISOString()) + "&select=*&order=next_run.asc&limit=200");
  let sent = 0;
  const failed = [];
  for (const r of due || []) {
    // On « réclame » le rappel : un seul passage peut l'envoyer, même si deux cron se chevauchent.
    // Sonnerie : après le premier envoi, on renvoie chaque minute (RING_MAX fois) jusqu'à ce que la personne touche la notification.
    const ringOk = r.ring_left !== undefined; // la colonne existe (sinon : ancien comportement, un seul envoi)
    const ringing = ringOk && r.ring_left > 0;
    const left = ringing ? r.ring_left - 1 : RING_MAX - 1;
    const ringNow = ringOk && left > 0;
    const nxt = T.nextRunMs(r, Math.max(now, Date.parse(r.next_run)));
    let patch;
    if (ringNow) patch = { next_run: new Date(now + 60000).toISOString(), last_sent: new Date(now).toISOString(), ring_left: left };
    else if (nxt) patch = { next_run: new Date(nxt).toISOString(), last_sent: new Date(now).toISOString() };
    else patch = { active: false, last_sent: new Date(now).toISOString() };
    if (ringOk && !ringNow) patch.ring_left = 0;
    const claim = await sb("/rest/v1/reminders?id=eq." + encodeURIComponent(r.id) + "&next_run=eq." + encodeURIComponent(r.next_run), {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: patch,
    });
    if (!claim || !claim.length) continue;
    if (now - Date.parse(r.next_run) > LATE_MS) continue; // trop en retard : on saute sans déranger la personne
    const subs = await sb("/rest/v1/push_subscriptions?user_id=eq." + encodeURIComponent(r.user_id) + "&select=*");
    const nth = ringing ? RING_MAX - r.ring_left + 1 : 1;
    const payload = JSON.stringify({ title: nth > 1 ? "⏰ Amie (" + nth + "/" + RING_MAX + ")" : "⏰ Amie", body: r.text, tag: "r-" + r.id, rid: r.id, url: "/app?r=" + encodeURIComponent(r.text) });
    for (const s of subs || []) {
      try {
        await getSender()({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload);
        sent++;
      } catch (e) {
        failed.push(String((e && (e.statusCode || e.code || e.message)) || "error").slice(0, 120));
        if (e && (e.statusCode === 404 || e.statusCode === 410)) {
          await sb("/rest/v1/push_subscriptions?id=eq." + encodeURIComponent(s.id), { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => {});
        }
      }
    }
  }
  return { due: (due || []).length, sent, failed: failed.slice(0, 5) };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const secret = env("CRON_SECRET");
  // La clé peut arriver dans l'en-tête Authorization ou dans l'adresse (?k=...), au cas où une redirection ferait perdre l'en-tête.
  let qk = "";
  try {
    qk = new URL(req.url || "", "http://x").searchParams.get("k") || "";
  } catch {
    /* ignore */
  }
  const given = (String(req.headers.authorization || "").replace(/^Bearer /i, "") || qk).trim();
  // Deux façons valides : la clé CRON_SECRET de Vercel, ou une clé dont seule l'empreinte (SHA-256) est dans le code.
  const okEnv = !!secret && given === secret;
  const okHash = !!given && require("crypto").createHash("sha256").update(given).digest("hex") === CRON_HASH;
  if (!okEnv && !okHash) return res.status(401).json({ error: "auth" });
  try {
    res.status(200).json(await run());
  } catch (e) {
    res.status(500).json({ error: "server", detail: String((e && (e.message || e.code)) || e).slice(0, 160) });
  }
};
module.exports._setSender = (fn) => (sender = fn);
module.exports._send = (sub, payload) => getSender()(sub, payload);
