const { env, authConfigured } = require("./_lib");
/* Réglages publics pour le navigateur (la clé "anon" est publique par conception). */
module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!authConfigured()) return res.status(200).json({ auth: false });
  res.status(200).json({ auth: true, supabaseUrl: env("SUPABASE_URL"), anonKey: env("SUPABASE_ANON_KEY"), vapidKey: env("VAPID_PUBLIC_KEY") });
};
