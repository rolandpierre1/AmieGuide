const { bodyOf, sb, getUser } = require("./_lib");

/* Enregistre l'appareil de la personne pour recevoir les notifications. */
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: "auth" });
  const b = bodyOf(req);
  try {
    if (b.action === "unsubscribe") {
      await sb("/rest/v1/push_subscriptions?endpoint=eq." + encodeURIComponent(String(b.endpoint || "")) + "&user_id=eq." + encodeURIComponent(user.id), {
        method: "DELETE",
        headers: { Prefer: "return=minimal" },
      });
      return res.status(200).json({ ok: true });
    }
    const endpoint = String(b.endpoint || "");
    const keys = b.keys || {};
    if (!/^https:\/\//.test(endpoint) || endpoint.length > 600 || !keys.p256dh || !keys.auth) return res.status(400).json({ error: "bad_subscription" });
    await sb("/rest/v1/push_subscriptions?on_conflict=endpoint", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: { user_id: user.id, endpoint, p256dh: String(keys.p256dh).slice(0, 200), auth: String(keys.auth).slice(0, 100) },
    });
    res.status(200).json({ ok: true });
  } catch {
    res.status(500).json({ error: "server" });
  }
};
