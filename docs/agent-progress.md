# Kortex Digital — Journal d'avancement de l'agent (Phases 2 et 3)

Spec opérationnelle : `docs/agent-spec.md` (Phase 3 : section 8).

Phase 2 validée et commitée le 2026-12-23 (`d2a31a5`, sans `.env`). Phase 3 : Lots 3A et 3B validés et commités (`9bc57d9`, `a5c4a36`, sans `.env`) ; Lot 3C et ajustements UI/UX livrés, non commités, en attente de validation (voir la fin du journal).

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

---

## Phase 3 — Lot 3A — i18n FR/EN, pages Cas clients et Tarification, compteur de vues (2026-12-23)

### Fait
**Routage et layouts**
- `src/i18n/config.ts` : locales `fr` / `en`, `localePath`, `resolvePublicPath`, `parsePublicPath`, `publicUrls` (6 URL), `pageAlternates`. `src/i18n/LocaleProvider.tsx` : `useLocale()`, `useCurrentPage()`.
- `src/proxy.ts` : réécriture FR vers `/fr/...`, slugs anglais (`/en/case-studies`, `/en/pricing`), 308 pour `/fr/...`, `/en/cas-clients`, `/en/tarification` ; garde admin inchangée.
- `src/app/[lang]/layout.tsx` (layout racine public, `<html lang>` par langue, `CookieBanner`, `AnalyticsTracker`), `src/app/admin/layout.tsx` (layout racine admin, sans bandeau cookies), `src/app/global-not-found.tsx` (404 bilingue), `src/app/fonts.ts`, `experimental.globalNotFound`.

**Traduction**
- Tous les composants de la landing, `CookieBanner`, `DiagnosticModal`, `Navbar`, `Footer`, FAQ (`faqByLocale`) et JSON-LD : dictionnaires `COPY[locale]`, textes français inchangés. Sections de `/` identiques et dans le même ordre.
- Contenus par défaut anglais (`src/lib/content-en.ts`) et traductions des projets de démonstration ; `getLandingData(locale)` lit `SiteContent` par locale et applique `Project.translations.en` avec repli sur le français.
- Switch FR | EN (`LocaleSwitch`) dans la Navbar desktop et le menu mobile, vers la même page dans l'autre langue (liens `hreflang`).

**Pages dédiées**
- `/cas-clients` et `/en/case-studies` : en-tête manuscrit surligné, 3 indicateurs (satisfaction moyenne, projets publiés, retours), retours clients avec jauge de satisfaction et badge « Exemple », filtre unique Tous / Odoo ERP / n8n & Agents IA appliqué aux retours et aux projets, CTA de cadrage.
- `/tarification` et `/en/pricing` : formules Essentiel (freelances), Croissance (PME), Sur-mesure (entreprises), bascule mensuel / annuel (-15 %), mention « tarifs indicatifs, aucun achat en ligne » ; calculateur (outils remplaçables, services Kortex, utilisateurs, coût horaire) : coûts actuels, coût cible, économie de licences et pourcentage, temps récupéré, gain annuel. Chaque CTA « Demander une proposition » ouvre `DiagnosticModal` avec un résumé pré-rempli et modifiable (`openModal(intent, { message, source })`). Aucun bouton d'achat.

**Compteur de vues**
- `AnalyticsTracker` sur toutes les pages publiques : `PAGE_VIEW` par URL, `PROJECT_VIEW` par projet (carte visible à 50 % pendant 1 s, cartes ajoutées après filtrage incluses), une fois par session d'onglet, uniquement avec consentement.
- `POST /api/analytics` : liste blanche des 6 URL canoniques, `locale` déduite de l'URL, `entityId` pour les projets, projet publié exigé.
- Migration `20261223124516_phase3_i18n_views` (additive) : `PROJECT_VIEW`, `Project.translations`, `AnalyticsEvent.locale` / `entityId`, deux index.

**Admin**
- Switch « Contenu FR | EN » dans le shell (cookie `kortex_admin_locale`, HTTP-only, `path=/admin`) ; `/admin/content` édite la langue choisie (rappel de la version éditée) ; lien « Voir le site public » vers la bonne langue.
- Formulaire projet : bloc « Version anglaise (EN) » (titre, résumé, métriques), champs vides = repli sur le français.
- Tableau de bord : carte « Audience sur 30 jours » (vues par page et par langue, projets les plus vus, totaux).

**SEO** : `alternates` par page (canonical + `fr-FR`, `en`, `x-default`), `og:locale`, image Open Graph explicite, `sitemap.xml` de 6 entrées avec alternates, `llms.txt` avec les nouvelles pages et la version anglaise. Revalidation de toutes les pages `[lang]` par les Server Actions.

**Tests** : `tests/unit/i18n.test.ts`, `tests/unit/pricing.test.ts`, `tests/integration/i18n-content.test.ts`, `tests/integration/analytics.test.ts` (pages EN, URL non canonique, projets publiés / brouillons, KPIs d'audience), assertion de revalidation mise à jour.

**Documentation** : `docs/agent-spec.md` (section 8, écarts 8.7), `docs/architecture.md` (arborescence, contrats, section 12).

### Vérifications effectuées (serveur de production local, port 3100)
- Codes HTTP : 200 pour les 6 URL publiques ; 308 `/fr` vers `/`, `/fr/tarification` vers `/tarification`, `/en/cas-clients` vers `/en/case-studies`, `/en/tarification` vers `/en/pricing` ; 404 pour `/nope` et `/en/nope` (page bilingue) ; `/admin` redirigé vers la connexion.
- `<html lang="en">` sur les pages anglaises, canonical et hreflang corrects, `og:locale` `en_US` / `fr_FR`, `og:image` et `twitter:image` présents, sitemap à 6 entrées avec alternates.
- Navigateur : navigation FR / EN, switch de langue, filtres, modale pré-remplie avec le résumé de la formule et du calculateur, aucune page admin avec bandeau cookies.
- Analytics avec consentement accordé temporairement dans le navigateur : `PAGE_VIEW` (`/en/case-studies`, `locale: en`) et `PROJECT_VIEW` (`entityId` renseigné) enregistrés ; consentement initial (refusé) restauré ensuite, `sessionStorage` vidé par le tracker.
- Défauts trouvés et corrigés : `og:image` perdu sur les pages `[lang]` ; Navbar trop chargée à 1024 px (« Cas clients » sur deux lignes, CTA coupé).

### En cours / Prochaine étape exacte
- Lot 3A validé par l'utilisateur ; Lot 3B démarré (voir ci-dessous).

### Décisions & écarts
- Décisions D4 à D7 (`docs/agent-spec.md` 8.2) ; écarts du lot en 8.7.
- La traduction des composants de la landing a été répartie entre trois sous-agents avec des conventions strictes (FR à l'octet près, aucune modification de style), puis relue et intégrée.
- Avertissement de build `metadataBase` sans impact constaté (8.7).

### Résultat des commandes
| Commande | Résultat |
| --- | --- |
| `prisma migrate status` + `migrate diff --from-config-datasource --exit-code` | OK, 3 migrations appliquées, aucune différence |
| `pnpm lint` | OK, 0 avertissement |
| `pnpm typecheck` | OK |
| `pnpm build` | OK — `/[lang]` : `/fr`, `/en`, `/fr/cas-clients`, `/en/cas-clients`, `/fr/tarification`, `/en/tarification` en SSG (ISR 1 h) ; admin et API dynamiques ; Proxy actif ; 1 avertissement `metadataBase` (8.7) |
| `pnpm test` | OK — 13 fichiers, 97 tests (53 unitaires, 44 intégration) |

---

## Phase 3 — Lot 3B — Retours clients en base, fiche lead détaillée (2026-12-23)

### Fait
**Base de données**
- Modèle `Testimonial` : auteur, rôle, entreprise, citation, satisfaction (0-100), catégorie (`ProjectCategory`), `translations.en` (citation, rôle, entreprise ; champ vide = repli sur le français), statut `DRAFT` / `PUBLISHED`, ordre, `publishedAt`, index `[status, sortOrder]`.
- `Lead` : `sourcePath`, `sourceCta`, `locale`, `roiSnapshot` (JSON), tous facultatifs.
- Migration `20261223130000_phase3_testimonials_leads` (additive) : reprend la citation `SiteContent.quote` (fr-FR, en-US en traduction si présente) en un retour publié `landing-quote` à 96 %, pour que la landing ne change pas au déploiement. `prisma/seed.ts` crée le même retour (FR + EN) si la table est vide.

**Admin**
- `/admin/testimonials` (entrée « Retours clients ») : tableau ordonné (auteur, rôle et entreprise, extrait, catégorie, satisfaction, statut, marqueur EN), nombre de retours publiés et satisfaction moyenne ; création, édition (bloc « Version anglaise (EN) »), publication / dépublication, montée / descente, suppression confirmée. RBAC identique aux projets (EDITOR minimum, VIEWER en lecture seule), audit `testimonial.*`, revalidation des pages publiques (tag `testimonials`).
- `RecordRowActions` : actions de ligne génériques, partagées par projets et retours clients.
- Fiche lead `/admin/leads/[id]` : identité et coordonnées (liens mail / téléphone), demande et message, estimation du simulateur (3 tuiles manuscrites + formule figée), origine (page source, bouton, langue, consentement), suivi (statut et notes internes, formulaire `LeadStatusForm` partagé avec la liste), historique issu du journal d'audit, « Exporter la fiche (CSV) ». La liste affiche la page source, un repère « ROI joint » et un lien vers la fiche.
- Export CSV : paramètre `id` pour une seule fiche ; 6 colonnes ajoutées (page source, bouton, langue, ROI collaborateurs, heures manuelles / semaine, heures économisées / an) ; export global et filtres conservés.

**Public**
- `QuoteRotator` (landing, section citation existante, aucune section ajoutée) : retours publiés empilés dans une même cellule de grille (pas de saut de hauteur), rotation toutes les 8 s, pause au survol, au focus et quand l'onglet est masqué, bouton Pause / Lecture et points de navigation. Aucune rotation automatique si l'utilisateur demande moins d'animations (lu sans écart d'hydratation) ; `MotionConfig reducedMotion="user"` conservé. Carrousel annoncé (`aria-roledescription`), `aria-live` coupé pendant la rotation automatique, diapositives inactives `inert`. Aucun emoji.
- `/cas-clients` et `/en/case-studies` : uniquement les retours publiés ; les exemples badgés « Exemple » sont supprimés. Replis : aucun retour publié, la citation de secours `SiteContent.quote` ; base injoignable, la citation par défaut.
- `POST /api/leads` : champs facultatifs `sourcePath` (une des 6 URL publiques), `sourceCta`, `locale`, `roi` (`collaborators`, `hoursPerWeek`). Le serveur borne les valeurs à la `RoiConfig` et recalcule lui-même le snapshot. Webhook `lead.created` enrichi des mêmes champs.
- Modale : envoie la page courante, la langue et, si le visiteur a réglé le simulateur, son estimation ; mention « Votre estimation du simulateur sera jointe » avec bouton « Retirer ».

**Tests** : `tests/unit/testimonials.test.ts` (localisation, repli EN de la citation reprise, rotation, initiales, snapshot ROI), `tests/integration/testimonials.test.ts` (brouillon puis publication avec repli, EN, validation, VIEWER refusé, ordre et suppression), `tests/integration/leads.test.ts` (origine + snapshot recalculé et borné, champs facultatifs, 4 rejets 400, payload webhook, historique de la fiche, export d'une fiche), `tests/unit/rbac.test.ts` (`testimonials.write`).

**Documentation** : `docs/agent-spec.md` (statut, 8.8 périmètre, 8.9 listes, 8.10 écarts).

### Vérifications effectuées (serveur de production local, port 3100, compte EDITOR et lead de test en `.invalid`)
- Création d'un retour publié via le formulaire : redirection vers sa fiche, présence dans la liste, rotation à 2 retours sur `/` (avance automatique constatée, points et bouton Pause), citation anglaise sur `/en`.
- `/cas-clients` : 200, aucune occurrence de « Exemple ».
- Fiche lead : identité, demande, estimation 12 × 6 h × 47 semaines × 60 % = 2 030 h / an, origine `/tarification` + formule PME, historique.
- Modale : sans réglage du simulateur, aucune estimation jointe ; après réglage, mention « 12 collaborateurs, 8 h manuelles par semaine » ; « Retirer » la fait disparaître.
- Base remise dans son état initial : retour, lead, compte et audits de test supprimés ; seul `landing-quote` subsiste.

### En cours / Prochaine étape exacte
- Lot 3B validé et commité (`a5c4a36`, avec le logo recadré) ; Lot 3C démarré (voir ci-dessous).

### Décisions & écarts
- Détail dans `docs/agent-spec.md` 8.10 : `src/lib/roi.ts` hors liste blanche, migration renommée pour respecter l'ordre après le Lot 3A, repli EN de la citation reprise, « Citation de secours » dans `/admin/content`, bouton source renseigné seulement pour les CTA qui transmettent une `source`.
- Aucun retour fictif en base : tant que le client n'a pas saisi de vrais retours, la landing et `/cas-clients` affichent la seule citation reprise.

### Résultat des commandes
| Commande | Résultat |
| --- | --- |
| `prisma migrate status` + `migrate diff --from-config-datasource --exit-code` | OK, 4 migrations appliquées, aucune différence ; rejeu complet OK sur schéma vide |
| `pnpm lint` | OK, 0 avertissement |
| `pnpm typecheck` | OK |
| `pnpm build` | OK — 23 pages ; nouvelles routes dynamiques `/admin/testimonials`, `/admin/testimonials/new`, `/admin/testimonials/[id]`, `/admin/leads/[id]` ; pages `[lang]` en SSG (ISR 1 h) ; 1 avertissement `metadataBase` (8.7) |
| `pnpm test` | OK — 15 fichiers, 113 tests (59 unitaires, 54 intégration) |

---

## Phase 3 — Lot 3C — Finitions de l'espace admin (2026-12-23)

### Préalables (avant les commits 3A / 3B)
- `npx next typegen` : types de routes régénérés (`PageProps`, `LayoutProps`) ; alias `@/*` vers `./src/*` confirmé dans `tsconfig.json`. Aucune erreur d'import ou de type restante dans `src/app`.
- Logo : le cadre gris venait de l'image source (marges grises de l'actif 1080 x 608). `public/images/logo.png` recadré à 1046 x 404 sur fond transparent ; `Logo` mis à jour (`width` / `height`, hauteur par défaut `h-9 sm:h-11`). Rendu vérifié : navbar, pied de page, page de connexion admin.
- Commits distincts : `9bc57d9` (Lot 3A, état reconstitué et revalidé : 21 pages, 13 fichiers, 97 tests) puis `a5c4a36` (Lot 3B + logo : 23 pages, 15 fichiers, 113 tests). `.env` non suivi et non modifié.

### Fait
- Shell admin : logo `h-10` dans la barre latérale (au lieu de `h-8`) et `h-8` dans l'en-tête mobile (au lieu de `h-6`), composant `Logo` inchangé.
- Tableau de bord `/admin` :
  - cartes KPI : étiquette en petites capitales espacées avec pastille d'accent, chiffre manuscrit coloré (leads bleu, conversion émeraude, projets violet Odoo), détail sous un filet pointillé aligné en bas de carte ; « Interactions simulateur » renommé « Usage simulateur » (libellé du playbook, tient sur une ligne) ;
  - hiérarchie : titres de section manuscrits (`Audience`, `Pipeline des leads`, `Activité récente`), sous-titres en petites capitales, totaux d'audience en chiffres manuscrits (`dl`), séparateurs pointillés entre blocs ;
  - pipeline : total des leads, barre segmentée arrondie, cartes de statut avec effectif et part du total, soulèvement au survol neutralisé avec `prefers-reduced-motion` ; dernières demandes reliées à la fiche lead.
- Documentation : `docs/architecture.md` (sections 13 « Retours clients et fiche lead » et 14 « Charte de l'espace admin », ligne Cas clients corrigée), statuts de `docs/agent-spec.md` et du présent journal.

### Vérifications effectuées (serveur de développement, compte ADMIN de test en `.invalid`, supprimé ensuite avec ses audits)
- `/admin` en 1440 px : 4 cartes KPI alignées, pipeline et activité lisibles ; en 390 px : en-tête mobile, cartes empilées.
- Défaut trouvé et corrigé : le cache de l'optimiseur d'images du serveur de dev servait l'ancien logo (1080 x 608) pour une largeur donnée, mis en cache pendant la reconstitution de l'état 3A ; cache `.next/**/cache/images` vidé, logo servi en 1046 x 404. Sans effet sur un build propre.

### En cours / Prochaine étape exacte
- Lot 3C en attente de validation, non commité. Phase 3 terminée côté périmètre.

### Décisions & écarts
- Aucune nouvelle couleur : le statut « Contacté » et l'usage du simulateur gardent l'ambre déjà employé par le pipeline (cohérent avec `hl-yellow`).
- Les tableaux internes (vues par page) gardent la typographie sans empattement pour la lisibilité des chiffres alignés.

### Résultat des commandes
| Commande | Résultat |
| --- | --- |
| `npx next typegen` | OK |
| `pnpm lint` | OK, 0 avertissement |
| `pnpm typecheck` | OK |
| `pnpm build` | OK — 23 pages ; 1 avertissement `metadataBase` (8.7) |
| `pnpm test` | OK — 15 fichiers, 113 tests (59 unitaires, 54 intégration) |

---

## Phase 3 — Ajustements UI/UX après le Lot 3C (2026-12-23)

### Fait
- **Guillemets des retours clients** : `src/components/cases/QuoteMarkBadge.tsx` (pastille blanche inclinée, SVG à deux calques décalés : guillemets `#714B67` devant, calque d'accent bleu, émeraude ou jaune derrière ; `aria-hidden`, aucun emoji), en position absolue `-top-5 left-5`. Intégré à la citation en rotation de la landing (`QuoteRotator`, à la place de l'ancien pictogramme centré) et aux cartes de `/cas-clients` (`CaseStudiesExplorer`, accent alterné ; `pt-10` et espacement vertical de grille porté à `gap-y-10` pour laisser la place à la pastille).
- **Menu Solutions** : icônes décoratives retirées (colonnes, barre inférieure, menu mobile) ; intitulés orientés résultats en FR et EN (colonnes « ERP Odoo sur-mesure », « Flux automatisés », « Agents IA B2B », « Accompagnement » ; entrées du type « Vendre plus vite : CRM et devis », « Facturer sans ressaisie », « Leads qualifiés automatiquement »). Les ancres cibles sont inchangées.
- **Partenaires** : l'entrée « Simulateur » de la navigation devient un menu « Partenaires » (titre manuscrit, argumentaire, bouton « Devenir partenaire ») ; même accès dans la barre inférieure du menu Solutions (à la place de « Simulateur ROI ») et dans le menu mobile. « Devenir partenaire » ouvre `DiagnosticModal` avec un message pré-rempli et la source `nav:partenaire` : la demande arrive dans les leads de l'admin. `LeadCtaButton` accepte un `onClick` facultatif (fermeture du menu).
- **Favicon** : monogramme « K » extrait de `public/images/logo.png` (colonnes 25 à 242, détourage par la transparence), noir sur fond blanc pour rester lisible sur les onglets sombres : `src/app/icon.png` (512 px, coins arrondis), `src/app/apple-icon.png` (180 px), `public/icons/icon-192.png` et `icon-512.png`, `src/app/manifest.ts` (`/manifest.webmanifest`). Le globe affiché auparavant était l'icône par défaut du navigateur (aucun favicon déclaré).

### Vérifications effectuées (serveur de développement, 1440 px)
- `/cas-clients` et landing : pastilles entières, à cheval sur le bord des cartes, sans collision avec l'autocollant « Retour client ».
- Menus Solutions et Partenaires ouverts : aucune icône, intitulés sur une ligne ; « Devenir partenaire » ouvre la modale avec le message pré-rempli et ferme le menu (aucune demande envoyée).
- `<head>` : `manifest`, `icon` 512 x 512, `apple-touch-icon` 180 x 180.

### Décisions & écarts
- `overflow-hidden` : aucun conteneur de carte ne l'utilisait ; seul `overflow-x-clip` sur `<main>`, qui ne coupe pas vers le haut. L'`overflow-hidden` de la jauge de satisfaction, interne à la carte, est conservé.
- Pas de page `/partenaires` : aucun contenu partenaire n'existe ; le parcours passe par la modale de demande existante. Une page dédiée pourra suivre si un programme partenaire est défini.
- Le simulateur reste accessible par la section `#simulateur` de la landing, le pied de page (« Simulateur ROI ») et le CTA « Estimer mon ROI » ; `/tarification` reste dans la navigation principale.
- Entre 1024 et 1280 px, l'entrée « Partenaires » est masquée dans la barre (comme l'était « Simulateur ») et reste accessible depuis la barre inférieure du menu Solutions.

### En cours / Prochaine étape exacte
- Validé et commité avec le Lot 3C (`099e27e`).

### Résultat des commandes
| Commande | Résultat |
| --- | --- |
| `pnpm lint` | OK, 0 avertissement |
| `pnpm typecheck` | OK |
| `pnpm build` | OK — 26 routes pré-rendues (dont `/icon.png`, `/apple-icon.png`, `/manifest.webmanifest`) ; 1 avertissement `metadataBase` (8.7) |
| `pnpm test` | OK — 15 fichiers, 113 tests (59 unitaires, 54 intégration) |

## Phase 3 — Tarification multi-devises et modale « Demander une proposition » (2026-12-23)

### Fait
- **Devises** (`src/lib/currency.ts`) : EUR, USD et MGA. Grille établie en euros, conversion à taux de référence FIXES (`REFERENCE_RATES` : 1 € = 1,17 $ ; 1 € = 5 200 Ar) datés par `RATES_REFERENCE_DATE` (2026-12-23), aucun flux de change temps réel. `formatMoney` déterministe : « 1 234 € » / « €1,234 », « 1 234 $ » / « $1,234 », ariary en entiers « 2 170 000 Ar ». Arrondi des prix au pas de la devise (10 € / 10 $ / 10 000 Ar). `conversionNotice` : « Conversion indicative (taux de référence à vérifier) : 1 € = … au JJ/MM/AAAA ».
- **Grille de lancement** (`src/lib/pricing.ts`) : Essentiel 190 € HT / mois (160 € en annuel), Croissance 490 € (420 € en annuel), Sur-mesure sans prix affiché, « Sur proposition après audit de cadrage » (fonctionnalités reformulées : audit de cadrage préalable, automatisations et agents « selon le périmètre », SLA retiré faute d'engagement défini). Remise annuelle de 15 % conservée. `planMonthlyPrice(plan, billing, currency)`, `formatPlanPrice`.
- **Calculateur** : `computeSavings(input, currency)` exprime coûts de marché, coût horaire et gains dans la devise choisie ; bornes du coût horaire chargé par devise (`hourlyCostBounds` : 10–80 € défaut 30, 10–90 $ défaut 35, 5 000–60 000 Ar par pas de 1 000, défaut 15 000), remises au défaut à chaque changement de devise.
- **`PricingExplorer`** : sélecteur de devise (radiogroup, pastille bleue animée) à côté du rythme de facturation, synchronisé entre cartes, calculateur et résumé ; mention de conversion datée sous les sélecteurs et sous le calculateur ; annotation manuscrite « tarifs de lancement de l'agence » ; note « Tarifs indicatifs, hors taxes, aucune vente en ligne » conservée. Aucun bouton d'achat.
- **Modale par intention** (`src/lib/lead-intent.ts`) : intentions `DIAGNOSTIC`, `AUDIT`, `PROPOSAL`, `PARTNER`, avec titre, accroche, introduction, puces, confirmation et bouton dédiés en FR / EN (« Demander une proposition » / « Request a proposal », « Devenir partenaire » / « Become a partner »). `DiagnosticModal` choisit la colonne gauche : `ProposalAside` (nouveau) pour une proposition (formule et prix dans la devise, devise et mention de conversion, gains estimés, périmètre inclus, cadrage sans achat en ligne), panneau éditorial avec illustration dédiée pour un partenariat, panneau d'origine pour diagnostic et audit. Les boutons de `/tarification` ouvrent `PROPOSAL` avec le cadrage complet ; « Devenir partenaire » (Navbar) ouvre `PARTNER`.
- **Contrat `POST /api/leads` conservé** : `buildLeadRequestBody` envoie toujours `type` DIAGNOSTIC ou AUDIT (proposition et partenariat en DIAGNOSTIC, distingués par `sourceCta`), plus deux champs facultatifs : `currency` (EUR / USD / MGA) et `proposal` (formule, rythme, utilisateurs, coût horaire, outils, services ; schéma strict, aucun prix accepté du client). Le simulateur ROI de la landing n'est joint qu'au diagnostic et à l'audit.
- **Persistance** : migration additive `20261223160000_pricing_currency_proposal` (`Lead.currency TEXT`, `Lead.proposalSnapshot JSONB`, nullables). Le serveur recalcule le snapshot (`buildProposalSnapshot` : prix, taux, date, gains bornés) ; exposé dans le webhook (`currency`, `proposalSnapshot`), la fiche lead admin (carte « Cadrage tarifaire joint », libellé « Menu : devenir partenaire ») et l'export CSV (colonnes Devise, Formule, Prix indicatif / mois, Économie estimée / an).
- **Tests** : `tests/unit/pricing.test.ts` réécrit (grille, conversions, formats, mention, bornes, snapshot), `tests/unit/lead-intent.test.ts` (textes par intention, absence d'emoji et de vocabulaire d'achat, corps de requête par intention), 3 tests d'intégration (snapshot recalculé et borné, refus devise inconnue / prix client / formule inconnue, webhook + fiche + CSV).

### Vérifications effectuées (serveur de développement, 1280 px)
- `/tarification` en MGA : cartes à 840 000 Ar et 2 170 000 Ar (annuel), Sur-mesure « Sur proposition », mention de conversion datée.
- Modale ouverte depuis Croissance : titre « Demander une proposition », colonne gauche avec formule, devise, gains et périmètre ; message pré-rempli avec la devise. Aucune demande envoyée.

### Décisions & écarts
- Pas de nouvelle valeur dans l'enum `LeadType` : le contrat de l'API et les filtres de l'admin restent inchangés ; l'origine se lit dans `sourceCta` (`pricing:*`, `nav:partenaire`) et dans le snapshot de proposition.
- Taux de change à vérifier avant toute communication commerciale : ils sont modifiables en un seul endroit (`REFERENCE_RATES` et `RATES_REFERENCE_DATE`).
- Les coûts de marché des outils SaaS restent établis en euros puis convertis ; en MGA, le coût horaire local (défaut 15 000 Ar/h) rend la part « temps récupéré » plus faible que celle des licences, ce qui est attendu.

### En cours / Prochaine étape exacte
- En attente de validation, non commité.

### Résultat des commandes
| Commande | Résultat |
| --- | --- |
| `pnpm prisma migrate deploy` | OK — migration additive appliquée à la base de développement |
| `pnpm lint` | OK, 0 avertissement |
| `pnpm typecheck` | OK |
| `pnpm build` | OK — 26 routes pré-rendues |
| `pnpm test` | OK — 16 fichiers, 132 tests (75 unitaires, 57 intégration) |

