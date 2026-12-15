# Amie (nom provisoire)

Une amie vocale : elle aide les voyageurs (mode Voyage : interprète + guide) et apprend les langues (mode Apprendre : vraie conversation, corrections douces, mémoire).

## Changer le nom
Un seul endroit : `config.js` (affichage), plus `manifest.webmanifest` et `<title>` dans `index.html` pour l'installation sur téléphone. Variable serveur optionnelle `APP_NAME` pour le prénom que l'IA utilise.

## Mettre en ligne (Vercel)
1. Importer ce dépôt dans Vercel (aucune commande de build, aucun framework).
2. Variables d'environnement (Settings → Environment Variables), à saisir par le propriétaire :
   - `ANTHROPIC_API_KEY` : clé Anthropic (obligatoire)
   - `ACCESS_CODE` : code d'accès pour une bêta privée (recommandé tant que les comptes ne sont pas faits)
   - `MODEL` : optionnel, par défaut `claude-haiku-5-5`
   - `APP_NAME` : optionnel, par défaut `Amie`
3. Redéployer, puis ouvrir le site sur le téléphone (Chrome) et « Ajouter à l'écran d'accueil ».

## Tester en local
`MOCK=1 node dev.js` puis http://localhost:3000 (réponses de démonstration, sans clé).

## Limites connues (version 1)
- La voix et la reconnaissance vocale sont celles du navigateur : la qualité dépend du téléphone et de la langue.
- Pas encore de comptes ni d'abonnement : la protection actuelle est `ACCESS_CODE` + une limite par IP.
- La mémoire est stockée sur l'appareil (localStorage), pas sur un serveur.

## Suite prévue
Comptes (Supabase), abonnement (Stripe), voix plus naturelle via un service de synthèse vocale, mémoire synchronisée, leçons et suivi des progrès.

## Comptes, 4 questions gratuites et abonnements (AmieGuide)

1. Supabase (projet AmieGuide) > SQL Editor : coller `db/schema.sql`, Run.
2. Vercel > Settings > Environment Variables (tu les tapes toi-même) :
   - `SUPABASE_URL` : adresse du projet (https://xxxx.supabase.co)
   - `SUPABASE_ANON_KEY` : clé publique « anon / publishable »
   - `SUPABASE_SERVICE_ROLE_KEY` : clé secrète « service_role » (serveur seulement, jamais dans l'app)
   - `ADMIN_EMAILS` : ton email, pour accéder à `/admin`
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` : paiements (webhook : `https://amieguide.com/api/stripe-webhook`,
     événements `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`)
   - `SITE_URL` : `https://amieguide.com`
3. Tant que les variables Supabase ne sont pas là, l'app marche comme avant (sans comptes, avec `ACCESS_CODE`).
