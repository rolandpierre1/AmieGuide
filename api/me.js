const { getUser, isAdmin, ensureUsage, getUsed, freeLimit, getSub, subActive, isUnlimited, authConfigured } = require("./_lib");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!authConfigured()) return res.status(200).json({ auth: false });
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: "auth" });
  try {
    await ensureUsage(user);
    const [used, limit, sub, unlimited] = await Promise.all([getUsed(user.id), freeLimit(), getSub(user.id), isUnlimited(user.id)]);
    res.status(200).json({
      email: user.email,
      free_used: used,
      free_limit: limit,
      subscribed: subActive(sub) || unlimited,
      unlimited,
      subscription: sub
        ? { status: sub.status, plan_name: sub.plan_name || "", current_period_end: sub.current_period_end }
        : null,
      is_admin: isAdmin(user),
    });
  } catch (e) {
    const d = e && e.detail;
    res.status(500).json({ error: "server", status: e && e.status, hint: String((d && (d.message || d.hint || d.error)) || (e && e.message) || "").slice(0, 160) });
  }
};
