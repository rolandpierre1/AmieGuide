const { sb, authConfigured } = require("./_lib");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!authConfigured()) return res.status(200).json({ plans: [] });
  try {
    const rows = await sb(
      "/rest/v1/plans?active=eq.true&stripe_price_id=not.is.null&select=id,name,description,price_cents,currency&order=sort.asc,price_cents.asc",
    );
    res.status(200).json({ plans: rows || [] });
  } catch {
    res.status(500).json({ error: "server" });
  }
};
