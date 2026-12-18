const { sb, authConfigured, env } = require("./_lib");
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!authConfigured()) return res.status(200).json({ plans: [] });
  try {
    const rows = await sb(
      "/rest/v1/plans?active=eq.true&stripe_price_id=not.is.null&select=id,name,description,price_cents,currency&order=sort.asc,price_cents.asc",
    );
    // Page d'accueil publique : le prix n'y est montré que si l'admin l'a choisi (le paiement dans l'app reste disponible).
    if (req.query && req.query.landing) {
      const s = await sb("/rest/v1/app_settings?key=eq.show_price&select=value").catch(() => []);
      if (!(s && s[0] && String(s[0].value) === "1")) return res.status(200).json({ plans: [] });
    }
    res.status(200).json({ plans: rows || [] });
  } catch {
    res.status(500).json({ error: "server" });
  }
};
