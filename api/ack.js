// Appelé quand la personne touche la notification : on arrête la sonnerie (les renvois chaque minute).
const { sb } = require("./_lib");
const T = require("./_time");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  let id = "";
  try {
    id = new URL(req.url || "", "http://x").searchParams.get("id") || "";
  } catch {
    /* ignore */
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "id" });
  try {
    const rows = await sb("/rest/v1/reminders?id=eq." + id + "&select=*");
    const r = rows && rows[0];
    if (!r || !(r.ring_left > 0)) return res.status(200).json({ ok: true });
    const nxt = T.nextRunMs(r, Date.now());
    await sb("/rest/v1/reminders?id=eq." + id, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: nxt ? { ring_left: 0, next_run: new Date(nxt).toISOString() } : { ring_left: 0, active: false },
    });
    res.status(200).json({ ok: true });
  } catch {
    res.status(500).json({ error: "server" });
  }
};
