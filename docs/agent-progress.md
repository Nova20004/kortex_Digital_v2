# Kortex Digital — Journal d'avancement de l'agent (Phase 2)

Spec opérationnelle : `docs/agent-spec.md`.

---

## Étape 0 — Cadrage & fichiers de pilotage (2026-12-23)

### Fait
- Lecture de `docs/KORTEX_PHASE2_AGENT_PLAYBOOK.md`.
- Inspection de `package.json`, `prisma/schema.prisma`, `prisma/seed.ts`, `prisma.config.ts`, `prisma/migrations/`, `src/app/*`, `src/server/*`, `next.config.ts`, `.env.example`, `docs/specs.md`, `docs/architecture.md`, et des composants concernés par les lots suivants (`DiagnosticModal`, `Faq`, `ProjectFilters`).
- Vérification de la convention Next 16 dans `node_modules/next/dist/docs` : `middleware.ts` est déprécié au profit de `proxy.ts`.
- Création de `docs/agent-spec.md` et `docs/agent-progress.md`.
- Aucun fichier applicatif modifié. Arbre git propre au départ (commit `ac6f4f4`).

### En cours / Prochaine étape exacte
- Décisions validées par l'utilisateur : D1 session maison (`jose` + argon2id), D2 ajout de `AI`, D3 compléments SEO dans le Lot 1.
- Lot 1 démarré sur feu vert (voir ci-dessous).

### Décisions & écarts
- Le schéma Prisma, une migration initiale, `robots.ts` et `sitemap.ts` existent déjà : le Lot 1 les fait évoluer au lieu de les créer.
- Écarts relevés E1 à E8 (détail dans `docs/agent-spec.md`, section 2).
- `AnalyticsEvent` (hors playbook) est conservé pour les KPIs d'usage du simulateur.

### Résultat des commandes (baseline Étape 0)
| Commande | Résultat |
| --- | --- |
| `pnpm lint` | OK |
| `pnpm typecheck` | OK |
| `pnpm build` | OK — `/` (ISR 1h), `/robots.txt`, `/sitemap.xml`, `/_not-found` |

---

## Lot 1 — Fondations DB, Auth, SEO & Contrats (2026-12-23)

### Fait
**Dépendances** : `zod` 4.6.7, `jose` 6.3.1, `argon2` 0.45.3 (externalisé par défaut par Next côté serveur).

**Base de données**
- `prisma/schema.prisma` : `AI` ajouté à `ProjectCategory` ; `SiteContent.locale` (défaut `fr-FR`) avec unicité `[key, locale]` à la place de `key` unique ; `User.sessionVersion` et `User.lastLoginAt` ; index `Lead [status, createdAt]`.
- Migration `prisma/migrations/20261223074500_phase2_foundations/migration.sql`, purement additive, appliquée en local. Aucune dérive entre la base et le schéma.
- `prisma/seed.ts` : upsert de `SiteContent` sur la clé composite ; création du compte admin depuis `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` (argon2id). Le compte est ignoré si le mot de passe est une valeur d'exemple ou fait moins de 12 caractères, et le mot de passe n'est jamais réécrit sur un compte existant. Seed exécuté : OK.

**Serveur**
- `src/server/schemas.ts` : contrats Zod (leads création / mise à jour / filtres, projets, `RoiConfig`, `SiteContent` en union discriminée par clé et vérifiée à la compilation contre `LandingContent`, webhooks, login, analytics) et helper `validationError()`.
- `src/server/password.ts` : hachage et vérification argon2id (paramètres OWASP), vérification factice à coût constant pour les emails inconnus.
- `src/server/auth.ts` : JWT HS256 signé avec `AUTH_SECRET`, cookie HTTP-only `SameSite=Lax` (`__Host-` et `Secure` en production, durée 8 h), `authenticate`, `createSession`, `destroySession`, `revokeSessions`, `getSession` (rôle et `sessionVersion` relus en base), `requireRole`, `hasRole`, `AuthError` (401 / 403), `verifySessionToken` pour le futur `src/proxy.ts`.
- `src/server/audit.ts` : `logAudit()` avec actions typées, masquage récursif des clés sensibles, mode `strict` optionnel.
- `src/server/landing.ts` : lecture de `SiteContent` filtrée sur la locale.

**SEO**
- `src/lib/site.ts` (URL, nom, locales centralisés) et `src/lib/faq.ts` (source unique de la FAQ, consommée par `Faq.tsx` et le JSON-LD).
- `src/components/seo/JsonLd.tsx` : `@graph` avec `Organization`, `WebSite`, `ProfessionalService` (catalogue de 4 offres) et `FAQPage`, échappement de `<`.
- `src/app/page.tsx` : le script JSON-LD inline est remplacé par `<JsonLd />`. Sections et ordre inchangés.
- `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/layout.tsx` mis à jour ; `src/app/opengraph-image.tsx` (1200x630) et `src/app/llms.txt/route.ts` (statique) créés.
- `next.config.ts` : `Permissions-Policy` ajouté, `Strict-Transport-Security` en production (sans `preload`), en-têtes existants conservés.

**Catégorie `AI` côté front** : type dans `src/lib/content.ts`, entrée `stacks.AI` dans `ProjectFilters.tsx`, et inclusion dans le filtre "n8n & Agents IA". Libellés inchangés.

### Vérifications effectuées
- Serveur de production (`next start`) : `robots.txt` (disallow `/admin` et `/api`, `Host`, `Sitemap`), `sitemap.xml` (hreflang `fr-FR` et `x-default`), en-têtes de sécurité présents, balises `og:*` et `twitter:*` avec image 1200x630, JSON-LD contenant les 4 types et 5 questions, `/llms.txt` en `text/plain`.
- Exécution des modules : aller-retour JWT OK, jeton altéré rejeté, hiérarchie des rôles OK, les 10 contenus par défaut, la config ROI et les 4 projets par défaut passent les schémas Zod, normalisation de l'email, honeypot rejeté.

### En cours / Prochaine étape exacte
- Lot 1 validé par l'utilisateur ; Lot 2 démarré (voir ci-dessous).

### Décisions & écarts
- Détail dans `docs/agent-spec.md`, section 4.6 : migration générée via `migrate diff` + `migrate deploy` (terminal non interactif), champs `User` ajoutés, `landing.ts` ajouté à la liste blanche, filtre `N8N` qui inclut `AI`, `metrics` limité à 4.
- Compte admin non créé en local : `ADMIN_PASSWORD` dans `.env` est encore une valeur d'exemple. `.env` n'a pas été modifié.
- L'image OG utilise la police par défaut de `next/og` ; charger Plus Jakarta Sans demanderait d'embarquer le fichier de police.
- `tsconfig.tsbuildinfo` est suivi par git et modifié par chaque `typecheck` / `build`. `next-env.d.ts` a été restauré après le build.

### Résultat des commandes
| Commande | Résultat |
| --- | --- |
| `pnpm db:seed` | OK (compte admin ignoré : mot de passe d'exemple) |
| `prisma migrate diff --exit-code` | Aucune différence |
| `pnpm lint` | OK |
| `pnpm typecheck` | OK |
| `pnpm build` | OK — `/` (ISR 1h), `/llms.txt`, `/opengraph-image`, `/robots.txt`, `/sitemap.xml`, `/_not-found`, tous statiques |

---

## Lot 2 — Connexion de la page client (2026-12-23)

### Fait
**`POST /api/leads`** (`src/app/api/leads/route.ts`), dans cet ordre :
1. Contrôle d'origine : un en-tête `Origin` d'un autre hôte renvoie 403.
2. `Content-Type: application/json` exigé (415), corps limité à 10 000 octets (413).
3. Rate limiting par IP : 5 envois / 15 min, sinon 429 avec `Retry-After`.
4. Champ piège `website` rempli : réponse 201 factice, rien n'est enregistré.
5. Validation `leadCreateSchema` (strict, clés inconnues refusées) : 400 `{ error, fields }`.
6. Création du `Lead` (`NEW`, `consentAt`), réponse 201 `{ id }`, `Cache-Control: no-store`.
7. Webhook planifié avec `after()`, donc jamais bloquant pour la réponse.

**`src/server/rate-limit.ts`** : fenêtre fixe, identifiant haché en SHA-256 (aucune IP en clair), Upstash REST si `UPSTASH_REDIS_REST_URL` / `TOKEN` sont définis (sans dépendance), repli mémoire borné à 10 000 entrées. `getClientIp()` lit `x-forwarded-for` puis `x-real-ip`.

**`src/server/webhook.ts`** : cible lue dans `WebhookConfig` (si `enabled` avec URL et secret), sinon dans `N8N_WEBHOOK_URL` / `N8N_WEBHOOK_SECRET`, sinon aucun appel. HTTPS obligatoire (HTTP localhost toléré hors production), en-têtes `X-Kortex-Event`, `X-Kortex-Timestamp`, `X-Kortex-Signature: sha256=HMAC(secret, "timestamp.body")`, timeout 5 s, redirections non suivies, erreurs journalisées sans email. Payload conforme à `docs/specs.md` section 9.

**`DiagnosticModal.tsx`** : la soumission simulée est remplacée par un appel à `/api/leads`. UX optimiste conservée (confirmation immédiate, puis "Demande enregistrée"). En cas d'échec, le formulaire revient avec les valeurs saisies, un résumé d'erreur `role="alert"`, des messages en français par champ (`aria-invalid`, `aria-describedby`) et le focus sur le premier champ invalide. Messages dédiés pour 429 et erreur serveur. Ajouts : `autocomplete`, `maxLength` alignés sur Zod, `name="consent"` sur la case, champ piège hors écran (`aria-hidden`, `tabIndex -1`). Mention "(version de démonstration)" retirée.

**`src/server/landing.ts`** : `RoiConfig` validé par `roiConfigSchema` (repli sur `defaultRoi` si absent ou incohérent) ; projets = uniquement les entrées `PUBLISHED`, les projets de démonstration ne servent plus que si la base est injoignable ; image de repli choisie selon la catégorie.

**`ProjectFilters.tsx`** : message `role="status"` si aucun projet ne correspond au filtre actif. Filtres affichés inchangés (Tous, Odoo ERP, n8n & Agents IA).

### Vérifications effectuées
- Serveur de production : cas valide 201 (email normalisé, statut `NEW`, `consentAt`), invalide 400 avec champs, champ piège 201 sans enregistrement, clé inconnue (`role`) 400, JSON invalide 400, origine étrangère 403, mauvais type de contenu 415, `GET` 405, 6e requête même IP 429 avec `Retry-After: 900`.
- Webhook : reçu par un récepteur local avec signature HMAC valide et payload conforme ; port fermé journalisé sans exception.
- Navigateur (serveur de dev) : envoi réel jusqu'à "Demande enregistrée" ; erreur serveur sur le téléphone, avec valeurs conservées, `aria-invalid` + `aria-describedby`, focus sur le champ et résumé annoncé. Le champ piège est bien sous `aria-hidden` et hors tabulation.
- Les leads de test ont été supprimés de la base.

### En cours / Prochaine étape exacte
- Lot 2 validé par l'utilisateur ; Lot 3 démarré (voir ci-dessous).

### Décisions & écarts
- Signature HMAC calculée sur `timestamp.body` (et non sur le corps seul comme dans `docs/specs.md`) pour empêcher le rejeu, comme prévu dans `docs/agent-spec.md`. Côté n8n, il faut vérifier la signature avec le même format.
- `x-forwarded-for` n'est fiable que derrière un proxy de confiance qui réécrit l'en-tête (Vercel, Nginx, Cloudflare). Sur un serveur exposé directement, l'IP peut être falsifiée.
- Le rate limiting mémoire est par processus : en production multi-instance, il faut configurer Upstash.
- Base joignable sans projet publié : la section affiche les filtres et le message d'absence, et non plus les projets de démonstration.
- En dev, l'overlay Next signale une erreur d'hydratation causée par les attributs `data-cursor-ref` injectés par l'outil d'automatisation du navigateur. Elle n'existe pas dans le code du site.
- `coverImage` accepte les URL https, mais `next/image` exige `images.remotePatterns` pour les afficher : à configurer au Lot 3 avec l'édition des projets.

---

## Lot 3 — Espace admin (2026-12-23)

### Fait
**Protection et authentification**
- `src/server/session-token.ts` : JWT `jose` HS256 et attributs du cookie, sans accès base (importable par le proxy). `src/server/auth.ts` le réutilise ; Auth.js n'est pas utilisé (session maison `jose` + argon2id, documentée dans `docs/architecture.md` section 5).
- `src/proxy.ts` (convention Next 16, ex-middleware), matcher `/admin/:path*` et `/api/admin/:path*` : redirection optimiste vers `/admin/login?next=...` si le jeton est absent ou invalide, cookie expiré au passage.
- `src/server/admin-guard.ts` : `requireAdminPage()` dans le layout `(panel)`, `guardAction(minRole)` dans chaque Server Action, `requireRole()` dans le Route Handler d'export. Le rôle est toujours relu en base.
- `/admin/login` (`(auth)/login`) : split-screen (colonne éditoriale avec `<Logo />`, titre manuscrit "Espace de pilotage Kortex", trois garanties ; carte de connexion à droite, empilée sur mobile). `loginAction` : rate limit 10 tentatives / 15 min par IP, message générique, email conservé, alerte focalisée (ambre pour le blocage), redirection `next` limitée à `/admin...`, audit `auth.login`, `auth.login_failed`, `auth.logout`.
- RBAC aligné sur `docs/specs.md` 6.1 : VIEWER en lecture seule partout (mention "Consultation seule", formulaires désactivés, export refusé en 403), EDITOR et ADMIN modifient et exportent.

**Interface** (`src/components/admin/*`, identité de la page client : `page-dots`, `paper-grid`, `.hl`, Plus Jakarta Sans / Inter / `--font-hand`, accents `#714B67`, `#3B82F6`, `#10B981`, `MotionReveal` et Framer Motion, icônes SVG au trait, aucun emoji)
- Shell : sidebar avec `<Logo />` et annotation manuscrite, navigation avec indicateur animé, carte utilisateur (rôle, déconnexion), lien vers le site ; barre supérieure et menu animé sur mobile ; lien d'évitement.
- `/admin` : KPIs sur 30 jours (leads par type, taux de conversion qualifiés / total, projets publiés et brouillons, interactions simulateur), pipeline par statut, dernières demandes, activité issue de `AuditLog`.
- `/admin/content` : édition de toutes les sections `SiteContent` (champs générés depuis les valeurs, un formulaire par section, erreurs Zod en français champ par champ), `RoiConfig` avec aperçu du calcul en direct, bouton "Régénérer la page et le sitemap".
- `/admin/projects` : tableau, création, édition, publication / dépublication, montée / descente (renumérotation transactionnelle), suppression confirmée ; slug généré depuis le titre, 4 métriques, catégories `ODOO` / `N8N` / `AI`, image de couverture (chemin existant dans `public/` ou hôte listé dans `IMAGE_REMOTE_HOSTS`, aussi injecté dans `images.remotePatterns`).
- `/admin/leads` : onglets de statut avec compteurs, recherche et filtre de type, détail repliable, statut et notes internes, pagination, export CSV filtré.
- `GET /api/admin/leads/export` : CSV BOM UTF-8, CRLF, RFC 4180, neutralisation par apostrophe des cellules commençant par `=`, `+`, `-`, `@`, tabulation, retour chariot ; audit `lead.export`, `no-store`.
- `next.config.ts` : `X-Robots-Tag: noindex, nofollow` et `Cache-Control: private, no-store` sur `/admin/:path*`.

### Vérifications effectuées (serveur de production local, comptes et leads de test en `.invalid`, supprimés ensuite)
- Sans session : `/admin`, `/admin/leads` et l'export redirigent (307) vers `/admin/login?next=...` ; la page de connexion porte les en-têtes `noindex` / `no-store`.
- Connexion : mauvais mot de passe, message générique et focus ; VIEWER redirigé vers la cible `next`, lecture seule, export 403, action ROI forcée refusée ; après 10 échecs, "Trop de tentatives de connexion. Réessayez dans 15 minutes." (confirmé par le journal d'audit).
- Déconnexion : un bug a été trouvé et corrigé. En production, `cookies().delete()` n'envoyait pas `Secure`, et le navigateur ignorait la suppression du cookie `__Host-` : la session restait active. Les attributs sont désormais centralisés et réutilisés à la suppression (action et proxy) ; après correctif, `/admin` redirige bien vers la connexion.
- Contenu : erreur de validation en français avec focus et saisies conservées ; enregistrement reflété immédiatement sur `/` ; régénération mettant à jour le `lastmod` du sitemap ; ROI incohérent refusé. Textes d'origine restaurés.
- Projets : slug automatique, slug déjà pris refusé, hôte d'image non autorisé refusé, création, publication visible sur `/`, réordonnancement, suppression. Ordre d'origine (1 à 4) rétabli.
- Leads : changement de statut et notes enregistrés ; CSV avec BOM, `'=HYPERLINK(...)`, `'+Acme`, `'@SUM(...)`, `'-2+3...`, `'+33...`, guillemets doublés.
- Rendu desktop et mobile contrôlé par captures.

### En cours / Prochaine étape exacte
- Lot 3 validé par l'utilisateur ; Lot 4 démarré (voir ci-dessous).

### Décisions & écarts
- Détail dans `docs/agent-spec.md` section 4.7 (RBAC aligné sur `specs.md`, `updateTag`, groupes de routes, `IMAGE_REMOTE_HOSTS`).
- `public/images/logo.png` comporte une bordure semi-transparente qui dessine un cadre gris autour du logo, comme sur la page publique ; l'asset n'a pas été modifié.
- La déconnexion expire le cookie sans incrémenter `sessionVersion` : un jeton copié reste valide jusqu'à son expiration (8 h). `revokeSessions()` est disponible si l'on veut une révocation stricte.
- `AUTH_SECRET` et `ADMIN_PASSWORD` de `.env` sont des valeurs d'exemple : aucun compte admin réel n'existe encore en local.
- Rate limit de connexion en mémoire, par processus ; `x-forwarded-for` fiable uniquement derrière un proxy de confiance.
- KPIs visites et simulateur à 0 tant que la collecte analytics (Lot 4) n'existe pas. Dates affichées en fuseau Europe/Paris.
- `CookieBanner` apparaît aussi sur `/admin` (layout racine non modifié).

### Résultat des commandes
| Commande | Résultat |
| --- | --- |
| `pnpm lint` | OK, 0 avertissement |
| `pnpm typecheck` | OK |
| `pnpm build` | OK — `/` statique (ISR 1h), routes `/admin/**` et `/api/admin/leads/export` dynamiques, Proxy actif |

---

## Lot 4 — Paramètres, analytics et tests (2026-12-23)

### Fait
**`/admin/settings`** (`src/app/admin/(panel)/settings/page.tsx`, entrée "Paramètres" dans la navigation)
- Webhook n8n / Make (ADMIN uniquement, sinon "Réservé aux administrateurs.") : URL https, secret HMAC masqué (`********` si un secret existe, jamais renvoyé au client), bouton "Générer un secret" (32 octets aléatoires côté navigateur), case "Envoyer chaque nouveau lead", bouton "Envoyer un événement de test" (`webhook.test` signé). Mention du repli sur `N8N_WEBHOOK_URL` / `N8N_WEBHOOK_SECRET` si configuré.
- Carte "Vérifier la signature", visible par tous : en-têtes, chaîne signée `timestamp.corps` (corps brut avant `JSON.parse`), HMAC-SHA256 hexadécimal préfixé `sha256=`, comparaison à temps constant, refus au-delà de 5 minutes d'écart (anti-rejeu), extrait Node `verifyKortex`.
- Utilisateurs et rôles (ADMIN) : descriptions des trois rôles, création (argon2id, 12 caractères minimum), modification du nom et du rôle, nouveau mot de passe, suppression confirmée. Garde-fous : pas de changement de son propre rôle, pas de suppression de soi-même, jamais zéro ADMIN ; un changement de rôle ou de mot de passe révoque les sessions (`sessionVersion`).
- Journal d'audit (tous les rôles) : filtre par domaine, pagination de 25, métadonnées masquées (clés sensibles, emails en `x***@domaine`).
- `src/server/actions/settings.ts` : six Server Actions, toutes derrière `guardAction("ADMIN")`, audit strict pour le webhook (`host`, `enabled`, `rotated`, jamais le secret).
- `src/server/webhook.ts` : `signPayload`, `verifySignature` (référence récepteur, tolérance 300 s, `timingSafeEqual`), `deliverWebhook` réutilisé par le test d'envoi.
- `src/lib/rbac.ts` : matrice des permissions de `docs/specs.md` 6.1 (`can(role, permission)`), utilisée par la page et testée unitairement.

**Analytics respectueuse du consentement**
- `src/components/analytics/AnalyticsTracker.tsx`, monté uniquement sur `/` (composant sans rendu, aucune section ajoutée) : ne démarre que si la mesure d'audience est acceptée dans `CookieBanner`, et suit les changements de choix sans recharger la page. `PAGE_VIEW` et `SIMULATOR_VIEW` une fois par session d'onglet, `SIMULATOR_INTERACT` avec debounce 800 ms (20 envois maximum). `sendBeacon`, repli `fetch` keepalive, erreurs ignorées. Retrait du consentement : arrêt et effacement du `sessionStorage`.
- `POST /api/analytics` : origine étrangère 403 ; sans cookie de consentement `a: 1`, 204 sans écriture ; rate limit 120 / 10 min / IP ; corps de 1 000 octets maximum ; seul le chemin `/` est accepté ; aucune IP stockée.
- `/admin` n'est jamais suivi (tracker absent, chemin refusé par l'API).

**Tests (Vitest 5)** — scripts `test`, `test:unit`, `test:integration`
- Unitaires (39) : calcul ROI et `roiConfigSchema`, filtres projets (`src/lib/project-filters.ts`, extrait de `ProjectFilters.tsx` sans changement de rendu), export CSV, signature HMAC (vecteur fixe, anti-rejeu), matrice RBAC.
- Intégration (37), sur PostgreSQL schéma `kortex_test` : RBAC (export 401 / 403 / 200, actions refusées, sessions révoquées, gestion des comptes), création de lead + rate limit 429 + webhook signé et non bloquant, CRUD projets + revalidation (tags et chemins), audit (secret jamais journalisé, masquage), analytics et consentement.
- Garde-fou : la suite refuse le schéma `public` et vérifie `current_schema()` avant de vider les tables. Données de dev contrôlées intactes après exécution.

**Documentation** : `docs/architecture.md` (arborescence, actions des paramètres, analytics, commandes de test), `docs/testing.md` (état livré et couverture), `docs/agent-spec.md` (statut, section 4.8, checklist sécurité complétée), `.env.example` (`TEST_DATABASE_URL`, `IMAGE_REMOTE_HOSTS`).

### Vérifications effectuées (serveur de production local, comptes de test en `.invalid`, supprimés ensuite)
- ADMIN : génération d'un secret de 64 caractères hexadécimaux, enregistrement ("Webhook enregistré, nouveau secret actif."), champ vidé et placeholder `********` ; test vers un hôte `.invalid` : "Échec du test : Récepteur injoignable." ; journal : `rotated: true`, aucun secret.
- EDITOR : aucune saisie possible sur la page, webhook "Réservé aux administrateurs.", carte de vérification et journal visibles.
- Landing, consentement refusé : aucun événement en base, rien dans `sessionStorage`. Après acceptation de la seule mesure d'audience : 1 `PAGE_VIEW`, 1 `SIMULATOR_VIEW`, et 1 seul `SIMULATOR_INTERACT` pour 3 mouvements de curseur. Après "Tout rejeter" : `sessionStorage` vidé, plus aucun envoi. API : 204 sans consentement, 403 pour une origine étrangère, landing en 200.
- Base remise dans son état initial (comptes, audits et événements de test supprimés, webhook désactivé sans URL ni secret).

### En cours / Prochaine étape exacte
- Phase 2 terminée, en attente de validation finale. Rien n'a été commité.

### Décisions & écarts
- Détail dans `docs/agent-spec.md` section 4.8.
- Deux défauts trouvés et corrigés pendant le lot : la clé d'audit `secretRotated` était masquée par le filtre `/secret/i` (renommée `rotated`) ; `SIMULATOR_VIEW` ne partait jamais sur petit écran (seuil de 40 % inatteignable pour une section 4 fois plus haute que l'écran, remplacé par une bande centrale).
- Le secret webhook est stocké en clair en base, ce qui est indispensable pour signer. Il n'est jamais réaffiché ni journalisé.
- Le schéma `kortex_test` est créé dans la base de développement ; `TEST_DATABASE_URL` permet de pointer vers une base dédiée.
- Global Privacy Control n'est pas lu : seul le choix explicite dans `CookieBanner` fait foi.

### Résultat des commandes
| Commande | Résultat |
| --- | --- |
| `pnpm lint` | OK, 0 avertissement |
| `pnpm typecheck` | OK |
| `pnpm build` | OK — `/` statique (ISR 1h), `/admin/settings` et `/api/analytics` dynamiques, Proxy actif |
| `pnpm test` | OK — 10 fichiers, 76 tests (39 unitaires, 37 intégration) |
