const { bodyOf, sb, getUser, getSub, subActive } = require("./_lib");
const T = require("./_time");

const MAX_FREE = 5;
const MAX_SUB = 30;
const REPEATS = ["once", "daily", "weekdays", "weekly"];
const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);

function publicRow(r) {
  return { id: r.id, text: r.text, repeat: r.repeat, time: r.local_time, date: r.local_date, tz: r.tz, next_run: r.next_run };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: "auth" });
  try {
    if (req.method === "GET") {
      const rows = await sb("/rest/v1/reminders?user_id=eq." + encodeURIComponent(user.id) + "&active=eq.true&select=*&order=next_run.asc");
      return res.status(200).json({ reminders: (rows || []).map(publicRow) });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
    const b = bodyOf(req);

    if (b.action === "delete") {
      await sb("/rest/v1/reminders?id=eq." + encodeURIComponent(String(b.id || "")) + "&user_id=eq." + encodeURIComponent(user.id), {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: { active: false },
      });
      return res.status(200).json({ ok: true });
    }

    // création
    const text = clean(b.text, 140);
    const tz = T.validTz(String(b.tz || "")) ? String(b.tz) : "UTC";
    const repeat = REPEATS.includes(b.repeat) ? b.repeat : "once";
    const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(b.time || "")) ? String(b.time) : null;
    let date = /^\d{4}-\d{2}-\d{2}$/.test(String(b.date || "")) ? String(b.date) : null;
    if (!text || !time) return res.status(400).json({ error: "bad_reminder" });
    if (repeat === "once" && !date) date = T.localDateOf(Date.now(), tz); // « aujourd'hui »
    const run = T.nextRunMs({ tz, repeat, local_time: time, local_date: date }, Date.now() + 5000);
    if (run == null) return res.status(400).json({ error: "in_the_past" });

    const active = await sb("/rest/v1/reminders?user_id=eq." + encodeURIComponent(user.id) + "&active=eq.true&select=id");
    const sub = await getSub(user.id);
    const max = subActive(sub) ? MAX_SUB : MAX_FREE;
    if ((active || []).length >= max) return res.status(409).json({ error: "limit", max });

    const r = await sb("/rest/v1/reminders", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: { user_id: user.id, text, tz, repeat, local_time: time, local_date: date, next_run: new Date(run).toISOString(), active: true },
    });
    return res.status(200).json({ reminder: publicRow(r[0]) });
  } catch {
    res.status(500).json({ error: "server" });
  }
};
