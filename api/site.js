// Textes de la page d'accueil modifiés depuis l'administration (lecture publique).
const { sb, authConfigured } = require("./_lib");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=300");
  if (!authConfigured()) return res.status(200).json({ texts: {} });
  try {
    const r = await sb("/rest/v1/app_settings?key=eq.site_texts&select=value");
    let texts = {};
    try {
      texts = JSON.parse((r && r[0] && r[0].value) || "{}") || {};
    } catch {
      texts = {};
    }
    res.status(200).json({ texts });
  } catch {
    res.status(200).json({ texts: {} });
  }
};
