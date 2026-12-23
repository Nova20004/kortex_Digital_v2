# Kortex Digital — Spec opérationnelle de l'agent (Phase 2)

Source : `docs/KORTEX_PHASE2_AGENT_PLAYBOOK.md`, confrontée à l'état réel du dépôt au 2026-12-23 (commit `ac6f4f4`).
Documents de référence existants : `docs/specs.md`, `docs/architecture.md`, `docs/testing.md`.

Statut : **Lots 1 à 3 validés ; Lot 4 livré (2026-12-23) : Phase 2 terminée, en attente de validation finale.** Écarts du Lot 1 : section 4.6 ; Lot 3 : section 4.7 ; Lot 4 : section 4.8.

---

## 1. État réel du dépôt (inventaire Étape 0)

### Stack installée (`package.json`)
- `next` 16.5.3 (Turbopack), `react` / `react-dom` 19.2.3, TypeScript 5.9 strict, Tailwind CSS 4.3, `framer-motion` 15.
- Prisma 7.10.1 : générateur `prisma-client` (sortie `src/generated/prisma`), adaptateur `@prisma/adapter-pg` + `pg`, config dans `prisma.config.ts` (seed : `tsx prisma/seed.ts`).
- pnpm 9.15.9.
- **Absents en dépendance directe** : `zod` (présent uniquement en transitif, 4.6.7), bibliothèque d'auth (Auth.js ou équivalent), hachage de mot de passe (argon2), rate limiting, framework de test.

### Scripts
| Script | Commande |
| --- | --- |
| `lint` | `eslint .` |
| `typecheck` | `tsc --noEmit` |
| `build` | `prisma generate && next build` |
| `db:validate` / `db:generate` / `db:migrate` / `db:seed` | Prisma |

Validation de fin de lot : `pnpm lint && pnpm typecheck && pnpm build`. Scripts `test`, `test:unit`, `test:integration` (Vitest) ajoutés au Lot 4.

### Prisma (`prisma/schema.prisma`)
Déjà présent, avec migration initiale `prisma/migrations/20261222110231_init` :
- Enums : `Role` (ADMIN, EDITOR, VIEWER), `ProjectCategory` (ODOO, N8N), `ProjectStatus` (DRAFT, PUBLISHED), `LeadType` (DIAGNOSTIC, AUDIT), `LeadStatus` (NEW, CONTACTED, QUALIFIED, ARCHIVED), `AnalyticsEventType`.
- Modèles : `User` (email unique, `passwordHash`, `role`), `Project` (slug unique, index statut/ordre/catégorie/date), `Lead` (index statut/date/email/type, `consentAt`), `SiteContent` (`key` unique), `RoiConfig` (singleton `default`), `WebhookConfig` (singleton `default`), `AuditLog` (index date/acteur/entité), `AnalyticsEvent` (hors playbook, conservé pour les KPIs simulateur).
- Seed (`prisma/seed.ts`) : upsert `RoiConfig`, `WebhookConfig`, `SiteContent` (10 clés), projets par défaut. **Ne crée pas l'utilisateur admin** malgré les variables `ADMIN_*` de `.env.example`.

### `src/app`
- `layout.tsx` : polices (Inter, Plus Jakarta Sans, Caveat, Patrick Hand), `metadataBase` dérivé de `AUTH_URL`, `CookieBanner`, `MotionProvider`.
- `page.tsx` : Server Component, `revalidate = 3600`, `generateMetadata` (canonical, `fr-FR` / `x-default`, OpenGraph, Twitter), JSON-LD `Organization` inline minimal.
- `robots.ts` : `allow /`, `disallow /admin`. Pas de `sitemap` ni `host` déclarés, `/api` non exclu.
- `sitemap.ts` : URL unique `/`.
- `not-found.tsx`, `globals.css`.
- Aucune route `/admin`, aucune route `/api`.

### `src/server`
- `db.ts` : singleton `getPrisma()` avec `PrismaPg`.
- `landing.ts` : `getLandingData()` via `unstable_cache`, tags `landing`, `projects`, `roi-config`, `site-content`, repli sur `defaultContent` / `defaultProjects` / `defaultRoi` si la base est indisponible.

### Front existant (hors périmètre de modification)
- `src/components/landing/*` (sections validées), `src/components/ui/*` (`Logo`, `CookieBanner`, `MotionReveal`, `MotionProvider`).
- `DiagnosticModal` : soumission **simulée** (`deliverLead` = timeout 700 ms), aucun appel réseau. Branchement prévu au Lot 2.
- `Faq.tsx` : questions codées en dur dans le composant client (constante `questions`).
- `ProjectFilters.tsx` : `stacks: Record<ProjectCategory, ...>` ; le filtre `N8N` est libellé "n8n & Agents IA".

### Configuration
- `next.config.ts` : en-têtes `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`. Pas de CSP globale, pas de `Permissions-Policy`, pas de HSTS.
- Next.js 16 : la convention `middleware.ts` est **dépréciée et renommée `proxy.ts`** (cf. `node_modules/next/dist/docs/app/api-reference/file-conventions/proxy.md`). `docs/specs.md` et `docs/architecture.md` parlent encore de "middleware".
- Variables d'env attendues (`.env.example`) : `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `REVALIDATE_SECRET`, `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.

### Baseline de vérification (Étape 0)
- `pnpm lint` : OK
- `pnpm typecheck` : OK
- `pnpm build` : OK (routes `/` ISR 1h, `/robots.txt`, `/sitemap.xml`, `/_not-found`)

---

## 2. Écarts entre le playbook et le dépôt

| # | Écart | Impact | Proposition |
| --- | --- | --- | --- |
| E1 | `ProjectCategory` n'a pas `AI` (playbook : `ODOO` / `N8N` / `AI`) | Migration + type `ProjectCategory` dans `src/lib/content.ts` + `stacks` dans `ProjectFilters.tsx` (typecheck casse sinon) | Décision D2 |
| E2 | `SiteContent` sans `locale` (playbook : unicité incluant `locale`) | Migration + `where` du seed | Ajouter `locale String @default("fr-FR")`, remplacer `key @unique` par `@@unique([key, locale])` |
| E3 | Seed sans utilisateur admin | Impossible de se connecter au Lot 3 | Upsert admin depuis `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME`, hash argon2id, ignoré si variables absentes |
| E4 | Aucune lib d'auth, `zod` non déclaré, pas d'argon2 | Dépendances à ajouter | Décision D1 |
| E5 | `middleware.ts` déprécié en Next 16 | Nom de fichier de garde `/admin` | Utiliser `src/proxy.ts` (Lot 3), noter l'écart dans `docs/architecture.md` à ce moment-là |
| E6 | JSON-LD minimal inline dans `page.tsx`, FAQ codée en dur dans un composant client | `FAQPage` doit être aligné sur la FAQ affichée | Extraire les questions dans `src/lib/faq.ts`, consommées par `Faq.tsx` et `JsonLd.tsx` |
| E7 | URL du site dérivée de `AUTH_URL` à 3 endroits | Duplication | Centraliser dans `src/lib/site.ts` (`siteUrl`) sans toucher à `.env` |
| E8 | Pas d'image OpenGraph 1200x630, pas de `/llms.txt`, en-têtes de sécurité partiels | Checklist SEO internationale incomplète | Décision D3 |

---

## 3. Décisions validées (2026-12-23)

- **D1 — Auth : session maison.** Cookie HTTP-only signé avec `jose` (HS256, `AUTH_SECRET`), `SameSite=Lax`, `Secure` en production, hachage argon2id. Pas d'Auth.js : écart assumé par rapport à `docs/specs.md`, à reporter dans `docs/architecture.md` au Lot 3.
- **D2 — Catégorie `AI` : ajoutée au Lot 1.** Migration de l'enum `ProjectCategory`, type `ProjectCategory` dans `src/lib/content.ts`, entrée `stacks.AI` dans `ProjectFilters.tsx`. Libellés et filtres visibles inchangés.
- **D3 — Compléments SEO : dans le Lot 1.** `src/app/opengraph-image.tsx` (1200x630), `src/app/llms.txt/route.ts`, en-têtes `Strict-Transport-Security` (production) et `Permissions-Policy` dans `next.config.ts`.

---

## 4. Périmètre du Lot 1 — Fondations DB, Auth, SEO & Contrats

Objectif : poser les fondations serveur sans aucun changement visible sur `/` (hormis le JSON-LD enrichi et les métadonnées crawl).

### 4.1 Liste blanche (création / modification autorisées)
Création :
- `prisma/migrations/<timestamp>_phase2_foundations/migration.sql` (via `pnpm db:migrate`)
- `src/server/schemas.ts` — contrats Zod
- `src/server/auth.ts` — session, `getSession()`, `requireRole()`, hiérarchie RBAC
- `src/server/password.ts` — hash / vérification argon2id (si non intégré à `auth.ts`)
- `src/server/audit.ts` — `logAudit()`
- `src/components/seo/JsonLd.tsx` — `Organization`, `WebSite`, `ProfessionalService`, `FAQPage`
- `src/lib/site.ts` — `siteUrl`, `siteName`, locale
- `src/lib/faq.ts` — source unique des questions FAQ
- `src/app/opengraph-image.tsx` — image OpenGraph 1200x630 (D3)
- `src/app/llms.txt/route.ts` — `/llms.txt` statique (D3)

Modification :
- `prisma/schema.prisma` — E2, et E1 si D2 validée
- `prisma/seed.ts` — admin (E3), `where` composite `SiteContent`
- `src/app/robots.ts` — `sitemap`, `host`, `disallow: ["/admin", "/api"]`
- `src/app/sitemap.ts` — `siteUrl`, `alternates.languages`
- `src/app/page.tsx` — remplacer le `<script>` inline par `<JsonLd />` (aucune section ajoutée, retirée ou réordonnée)
- `src/app/layout.tsx` — `metadataBase` via `siteUrl` uniquement
- `src/components/landing/Faq.tsx` — import des questions depuis `src/lib/faq.ts` (rendu identique)
- `src/lib/content.ts` et `src/components/landing/ProjectFilters.tsx` — type `ProjectCategory` + entrée `stacks.AI` (D2)
- `next.config.ts` — en-têtes HSTS et `Permissions-Policy` uniquement (D3)
- `package.json` / `pnpm-lock.yaml` — ajout de `zod`, `jose`, `@node-rs/argon2` (ou `argon2`)
- `docs/agent-progress.md`, `docs/agent-spec.md`

### 4.2 Liste noire (refusé dans le Lot 1)
- `.env` (lecture seule, jamais commité, jamais modifié)
- Composants `Logo`, `Navbar`, `CookieBanner`, `AppMarquee`, `BeforeAfterArrow`, `MotionReveal`, `Footer`, `Hero`, et toutes les autres sections de `src/components/landing/*` hors exceptions listées ci-dessus
- Structure et ordre des sections de `/`, ajout de toute section marketing
- `DiagnosticModal`, `RoiSimulator`, `Projects` (branchement = Lot 2)
- Toute route `/admin` ou `/api` (Lot 2 et Lot 3), `src/proxy.ts` (Lot 3)
- `src/generated/prisma` (généré, jamais édité à la main)
- `src/app/globals.css`, et `next.config.ts` hors section `headers()`
- Emojis dans tout texte, label, erreur ou log

### 4.3 Contrats Zod (`src/server/schemas.ts`)
Tous les schémas sont `.strict()` côté entrée publique ; chaînes `trim()` ; longueurs bornées.

| Schéma | Champs | Usage |
| --- | --- | --- |
| `leadCreateSchema` | `name` (2-120), `email` (email, max 254, lowercase), `company` (1-160), `phone?` (max 40, chiffres / `+ ( ) - .` / espaces), `message?` (max 2000), `type` (`DIAGNOSTIC` \| `AUDIT`), `consent` (`literal(true)`), `website?` (honeypot, doit être vide) | `POST /api/leads` (Lot 2) |
| `leadUpdateSchema` | `status?` (`LeadStatus`), `internalNotes?` (max 5000) | `/admin/leads` |
| `leadFilterSchema` | `status?`, `type?`, `q?` (max 120), `page` (>= 1), `pageSize` (10-100) | listes + export CSV |
| `projectUpsertSchema` | `title` (2-160), `slug` (kebab-case, 2-120), `excerpt` (max 400), `content` (max 20000), `category` (`ProjectCategory`), `metrics` (tableau de `{ label, value }`, max 6), `coverImage?` (chemin `/` relatif ou URL https), `status`, `sortOrder` (int >= 0) | `/admin/projects` |
| `roiConfigSchema` | `coefficient` (0.05-1), `weeksPerYear` (1-52), bornes min/max entières avec `refine` min <= défaut <= max | `/admin/content` |
| `siteContentSchema` | `key` (enum des 10 clés connues), `locale` (`fr-FR`), `value` (schéma dédié par clé, union discriminée) | `/admin/content` |
| `webhookConfigSchema` | `url` (https uniquement, ou vide), `secret` (min 32 si `enabled`), `enabled` | `/admin/settings` |
| `loginSchema` | `email`, `password` (8-200) | `/admin/login` |
| `analyticsEventSchema` | `type` (`AnalyticsEventType`), `path` (max 200, commence par `/`), `sessionId` (max 64) | `POST /api/analytics` |

Réponses API : `201 { id }`, `400 { error: "VALIDATION_ERROR", fields }`, `401`, `403`, `429 { error: "RATE_LIMITED" }`, `500 { error: "INTERNAL_ERROR" }` sans détail interne.

### 4.4 Auth & RBAC (`src/server/auth.ts`)
- Session dans un cookie HTTP-only, `SameSite=Lax`, `Secure` en production, durée 8 h, secret `AUTH_SECRET`.
- Hiérarchie : `VIEWER` < `EDITOR` < `ADMIN`, alignée au Lot 3 sur `docs/specs.md` section 6.1 :
  - `VIEWER` : lecture seule de tout l'espace admin (formulaires désactivés, pas d'export).
  - `EDITOR` : + contenu, ROI, projets, notes et statuts de leads, export CSV.
  - `ADMIN` : + `/admin/settings`, gestion des utilisateurs (Lot 4).
- `requireRole(minRole)` appelé dans **chaque** Server Action / Route Handler admin ; `src/proxy.ts` (Lot 3) ne fait qu'une redirection optimiste.
- Mot de passe : argon2id ; message d'erreur de connexion générique.

### 4.5 Audit (`src/server/audit.ts`)
- `logAudit({ actorId, action, entityType, entityId?, metadata? })`, actions nommées `entity.verb` (`project.create`, `lead.export`, `webhook.update`, `auth.login`...).
- `metadata` ne contient jamais de secret ni de mot de passe ; un échec d'écriture d'audit est journalisé côté serveur sans bloquer l'action (sauf actions `settings.*`).

### 4.6 Écarts découverts pendant le Lot 1
- `prisma migrate dev` refuse les environnements non interactifs : la migration est générée par `prisma migrate diff --from-config-datasource --to-schema` puis appliquée par `prisma migrate deploy`. Contrôle de dérive (`--exit-code`) : aucune différence.
- `User` reçoit `sessionVersion` (révocation des sessions JWT) et `lastLoginAt`. `Lead` reçoit l'index composite `[status, createdAt]` pour les filtres admin.
- `src/server/landing.ts` ajouté à la liste blanche : la lecture de `SiteContent` est filtrée sur `locale = fr-FR`, sinon plusieurs locales se mélangeraient.
- `ProjectFilters.tsx` : le filtre `N8N`, libellé "n8n & Agents IA", inclut aussi la catégorie `AI`. Sans cela, un projet `AI` n'apparaîtrait que sous "Tous". Libellés inchangés.
- `metrics` est limité à 4 entrées (et non 6) pour suivre `parseMetrics`, qui tronque à 4 à l'affichage.
- `dynamic = "force-static"` reste valide pour `/llms.txt` car Cache Components n'est pas activé.
- `twitter:image` est généré automatiquement par Next à partir de `opengraph-image` : pas de fichier `twitter-image` séparé.

### 4.7 Lot 3 — Espace admin : périmètre et écarts
Liste blanche effectivement utilisée :
- Création : `src/proxy.ts`, `src/server/{session-token,admin-guard,admin-data,revalidate}.ts`, `src/server/actions/{auth,content,projects,leads}.ts`, `src/app/admin/**`, `src/app/api/admin/leads/export/route.ts`, `src/components/admin/*`, `src/lib/{csv,remote-images}.ts`.
- Modification : `src/server/auth.ts` (logique jose déplacée dans `session-token.ts`, attributs du cookie centralisés), `src/server/audit.ts` (entité `site`, actions `project.unpublish`, `project.reorder`, `site.revalidate`), `src/server/schemas.ts` (messages Zod en français, `recordIdSchema`), `next.config.ts` (`images.remotePatterns` depuis `IMAGE_REMOTE_HOSTS`, en-têtes `noindex` / `no-store` sur `/admin`), `docs/architecture.md`.
- Aucun composant existant modifié (`Logo` réutilisé tel quel), aucune section ajoutée sur `/`, `.env` intact.

Écarts :
- RBAC aligné sur `docs/specs.md` 6.1 plutôt que sur la version plus restrictive de la section 4.4 initiale : VIEWER voit tout en lecture seule, l'export CSV est ouvert dès EDITOR.
- `revalidateTag(tag)` sans profil est déprécié en Next 16 : les Server Actions utilisent `updateTag` + `revalidatePath("/")` et `revalidatePath("/sitemap.xml")`.
- Groupes de routes `(auth)` et `(panel)` pour que `/admin/login` n'hérite pas du shell authentifié.
- Nouvelle variable optionnelle `IMAGE_REMOTE_HOSTS` (à documenter dans `.env.example` au Lot 4 si souhaité ; `.env` non modifié).
- `CookieBanner` reste visible sur `/admin`, car il vit dans le layout racine, hors périmètre.

### 4.8 Lot 4 — Paramètres, analytics, tests : périmètre et écarts
Liste blanche effectivement utilisée :
- Création : `src/app/admin/(panel)/settings/page.tsx`, `src/server/actions/settings.ts`, `src/components/admin/{WebhookSettingsForm,UsersManager}.tsx`, `src/app/api/analytics/route.ts`, `src/components/analytics/AnalyticsTracker.tsx`, `src/server/consent.ts`, `src/lib/{rbac,project-filters}.ts`, `tests/**`, `vitest.config.mts`.
- Modification : `src/server/{webhook,schemas,audit,admin-data,auth,db}.ts`, `src/components/admin/{labels.ts,AdminIcons.tsx,AdminShell.tsx}`, `src/components/landing/ProjectFilters.tsx` (logique de filtre extraite dans `src/lib/project-filters.ts`, rendu identique), `src/app/page.tsx` (montage de `<AnalyticsTracker />`, composant sans rendu ; aucune section ajoutée), `package.json` / `pnpm-lock.yaml` (Vitest), `.env.example`, `docs/{architecture,testing,agent-spec,agent-progress}.md`.
- `CookieBanner` non modifié : le tracker consomme son stockage (`kortex_cookie_consent_v1`), son cookie (`kortex_consent`) et son événement (`kortex:consent-updated`).

Écarts :
- `src/server/db.ts` : le paramètre `?schema=` de l'URL est appliqué via `search_path` (adaptateur `pg`), sinon les tests d'intégration écriraient dans `public`.
- Clé d'audit `rotated` et non `secretRotated` : le masquage récursif (`/secret/i`) remplaçait le booléen par `[redacted]`. Détecté par le test d'intégration.
- `SIMULATOR_VIEW` utilise une bande centrale de l'écran (`rootMargin`) plutôt qu'un seuil de 40 % : sur mobile, la section du simulateur fait plus de 4 fois la hauteur d'écran et n'atteignait jamais ce ratio. Détecté en vérification navigateur.
- `POST /api/revalidate` non implémenté (aucun besoin hors admin) ; `REVALIDATE_SECRET` reste inutilisé.
- Playwright / axe-core non installés : vérifications E2E et accessibilité faites manuellement.

---

## 5. Stratégie de cache / ISR

- `/` reste statique avec `revalidate = 3600` ; données via `getLandingData()` (`unstable_cache`).
- Tags : `site-content`, `roi-config`, `projects`, `landing` (déjà en place).
- Toute mutation admin appelle `updateTag(<tag ciblé>)` et `updateTag("landing")`, puis `revalidatePath("/")` et `revalidatePath("/sitemap.xml")` (`src/server/revalidate.ts`).
- Routes `/admin/*` et `/api/*` : dynamiques, jamais mises en cache.
- `REVALIDATE_SECRET` réservé à un éventuel endpoint de revalidation externe (Lot 4).
- Vérifié au Lot 3 dans `node_modules/next/dist/docs` : `updateTag` est réservé aux Server Actions et `revalidateTag` sans profil est déprécié.

---

## 6. Checklist SEO / sécurité

### SEO (Lot 1 sauf mention)
- [x] `robots.txt` : `allow /`, `disallow /admin` et `/api`, `sitemap` absolu, `host`
- [x] `sitemap.xml` : URL absolue, `lastModified`, `alternates.languages` (`fr-FR`, `x-default`)
- [x] `metadataBase` centralisé, canonical `/`
- [x] JSON-LD `Organization`, `WebSite`, `ProfessionalService`, `FAQPage` strictement aligné sur `src/lib/faq.ts`
- [x] OpenGraph `locale fr_FR`, `siteName`, image 1200x630 (D3)
- [x] Twitter `summary_large_image`
- [x] `/llms.txt` public, sans donnée sensible (D3)

### Sécurité
- [x] Zod côté serveur sur toutes les entrées (leads publics au Lot 2, actions admin et export au Lot 3)
- [x] Cookie de session HTTP-only, RBAC vérifié côté serveur (`requireRole`, rôle relu en base)
- [x] Rate limiting : leads 5 / 15 min / IP (Lot 2), login 10 / 15 min / IP (Lot 3)
- [x] Honeypot sur le formulaire public (Lot 2)
- [x] Export CSV : neutralisation des cellules commençant par `=`, `+`, `-`, `@`, tabulation, retour chariot (Lot 3)
- [x] Webhooks sortants signés HMAC-SHA256 (`X-Kortex-Signature`, horodatage anti-rejeu 300 s) : signature depuis le Lot 2, configuration admin, test d'envoi et rappel du format au Lot 4
- [x] En-têtes HTTP : existants conservés ; HSTS (production) / `Permissions-Policy` (D3)
- [x] Aucun secret dans le code, les logs ou `AuditLog` (masquage récursif, test d'intégration dédié ; secret webhook jamais renvoyé au client)
- [x] Consentement cookies respecté avant tout traceur optionnel (vérifié côté client et côté serveur, Lot 4)

---

## 7. Lots suivants (rappel, non engagés)
- **Lot 2** : `POST /api/leads` (Zod + rate limit + honeypot), `DiagnosticModal` branché, `RoiSimulator` / `Projects` déjà alimentés par `getLandingData()` à vérifier.
- **Lot 3** : `src/proxy.ts`, `/admin/login`, `/admin`, `/admin/content`, `/admin/projects`, `/admin/leads` + export CSV.
- **Lot 4** : `/admin/settings` (HMAC + `AuditLog`), tests unitaires et d'intégration, rapport final.
