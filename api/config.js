const pp = require("./_paypal");
const { env, authConfigured, sb, freeLimit } = require("./_lib");
/* Réglages publics pour le navigateur (la clé "anon" est publique par conception).
   Avec ?texts=1 : textes de la page d'accueil modifiés depuis l'administration (regroupé ici pour limiter le nombre de fonctions Vercel). */
module.exports = async (req, res) => {
  let wantTexts = false;
  try {
    wantTexts = new URL(req.url || "", "http://x").searchParams.get("texts") === "1";
  } catch {
    /* ignore */
  }
  if (wantTexts) {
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
      const sf = await sb("/rest/v1/app_settings?key=eq.show_free&select=value").catch(() => []);
      const show_free = !(sf && sf[0] && String(sf[0].value) === "0");
      return res.status(200).json({ texts, free_limit: await freeLimit(), show_free });
    } catch {
      return res.status(200).json({ texts: {} });
    }
  }
  res.setHeader("Cache-Control", "no-store");
  if (!authConfigured()) return res.status(200).json({ auth: false });
  res.status(200).json({ auth: true, supabaseUrl: env("SUPABASE_URL"), anonKey: env("SUPABASE_ANON_KEY"), vapidKey: env("VAPID_PUBLIC_KEY"), paypal: pp.enabled() });
};
