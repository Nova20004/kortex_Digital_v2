# Architecture et contrats — Kortex Digital

Complète `docs/specs.md`. Stack : Next.js 16 App Router, TypeScript strict, Prisma 7, PostgreSQL, authentification maison (`jose` + argon2id), Zod 4, pnpm.

## 1. Arborescence cible

```
.
├── docs/
│   ├── specs.md
│   ├── architecture.md
│   └── testing.md
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── prisma.config.ts
├── public/
│   └── uploads/
├── src/
│   ├── app/
│   │   ├── [lang]/                        # layout racine public (fr | en), generateStaticParams
│   │   │   ├── layout.tsx                 # <html lang>, LocaleProvider, CookieBanner, AnalyticsTracker
│   │   │   ├── page.tsx                   # landing (/ et /en)
│   │   │   ├── cas-clients/page.tsx       # /cas-clients et /en/case-studies
│   │   │   └── tarification/page.tsx      # /tarification et /en/pricing
│   │   ├── global-not-found.tsx           # 404 HTML complète (deux layouts racines)
│   │   ├── fonts.ts
│   │   ├── globals.css
│   │   ├── sitemap.ts                     # 6 URL + hreflang
│   │   ├── robots.ts
│   │   ├── opengraph-image.tsx
│   │   ├── llms.txt/route.ts
│   │   ├── admin/
│   │   │   ├── layout.tsx                 # layout racine admin : noindex, sans CookieBanner
│   │   │   ├── (auth)/login/page.tsx      # split-screen, sans shell
│   │   │   └── (panel)/                   # shell admin, session obligatoire
│   │   │       ├── layout.tsx
│   │   │       ├── page.tsx               # tableau de bord
│   │   │       ├── loading.tsx / error.tsx
│   │   │       ├── content/page.tsx
│   │   │       ├── projects/page.tsx
│   │   │       ├── projects/new/page.tsx
│   │   │       ├── projects/[id]/page.tsx (+ not-found.tsx)
│   │   │       ├── leads/page.tsx
│   │   │       └── settings/page.tsx      # webhook HMAC, utilisateurs, journal d'audit
│   │   └── api/
│   │       ├── leads/route.ts
│   │       ├── analytics/route.ts     # soumis au consentement, 6 URL publiques + projets publiés
│   │       └── admin/leads/export/route.ts
│   ├── i18n/
│   │   ├── config.ts              # locales, localePath, resolvePublicPath, pageAlternates (pur, testable)
│   │   └── LocaleProvider.tsx     # useLocale(), useCurrentPage()
│   ├── components/
│   │   ├── landing/               # dont LocaleSwitch (FR | EN)
│   │   ├── layout/                # PublicShell, PageHero
│   │   ├── cases/                 # CaseStudiesExplorer
│   │   ├── pricing/               # PricingExplorer (formules + calculateur)
│   │   ├── analytics/AnalyticsTracker.tsx   # toutes les pages publiques
│   │   ├── admin/
│   │   └── ui/
│   ├── lib/
│   │   ├── roi.ts
│   │   ├── rbac.ts                # permissions par rôle (pur, testable)
│   │   ├── project-filters.ts     # filtres cas clients (pur, testable)
│   │   ├── csv.ts                 # export CSV anti-injection de formule
│   │   ├── content-en.ts          # contenus et projets de démonstration en anglais
│   │   ├── pricing.ts             # grille indicative + calculateur (pur, testable)
│   │   ├── testimonials.ts        # retours clients (exemples badgés, avant le Lot 3B)
│   │   └── remote-images.ts       # liste blanche IMAGE_REMOTE_HOSTS
│   ├── proxy.ts                   # routage FR/EN (rewrite, 308) + redirection optimiste /admin
│   ├── server/
│   │   ├── db.ts
│   │   ├── session-token.ts       # JWT jose + attributs du cookie (sans accès base)
│   │   ├── auth.ts                # argon2id, sessions, requireRole
│   │   ├── admin-guard.ts         # gardes pages / Server Actions, ActionState
│   │   ├── admin-data.ts          # lectures admin (KPIs, leads, projets, contenus)
│   │   ├── revalidate.ts          # updateTag + revalidatePath("/[lang]", "layout") + /sitemap.xml
│   │   ├── admin-locale.ts        # cookie kortex_admin_locale (langue du contenu édité)
│   │   ├── password.ts
│   │   ├── rate-limit.ts
│   │   ├── webhook.ts
│   │   ├── audit.ts
│   │   ├── consent.ts             # lecture du cookie kortex_consent
│   │   ├── schemas.ts             # contrats Zod
│   │   └── actions/               # auth, content, projects, testimonials, leads, settings, admin-locale
│   └── generated/
│       └── prisma/
├── tests/
│   ├── unit/                      # ROI, filtres, CSV, HMAC, RBAC, i18n, tarification
│   └── integration/               # RBAC, leads, projets, audit, analytics, contenus FR/EN (schéma kortex_test)
├── vitest.config.mts
├── .env.example
└── package.json
```

Règles :

- `src/app/**/page.tsx` : Server Components par défaut.
- `src/components/landing/*` interactifs : navbar mobile / dropdowns, filtres, simulateur, modale.
- `src/server/**` : jamais importé depuis un Client Component.
- Accès données uniquement via `src/server`.

## 2. Rendu et données

| Route | Mode | Source |
| --- | --- | --- |
| `/`, `/cas-clients`, `/tarification` et `/en`, `/en/case-studies`, `/en/pricing` | SSG / ISR 1 h (`[lang]` = fr, en), tags `landing`, `projects`, `roi-config`, `site-content` | Prisma |
| `/admin/login` | dynamique | — |
| `/admin/**` | dynamique, session obligatoire (`proxy.ts` + contrôle en base) | Prisma |
| `GET /api/admin/leads/export` | dynamique, EDITOR minimum | Prisma |
| `POST /api/leads` | dynamique | Prisma + webhook |
| `POST /api/analytics` | dynamique | Prisma |

`POST /api/revalidate` n'est pas implémenté : la revalidation passe par les Server Actions admin.

Lecture landing : `getLandingData(locale)` agrège `SiteContent` de la locale de contenu (`fr-FR` / `en-US`), `RoiConfig` et les projets `PUBLISHED` (traduction anglaise appliquée si présente). La locale fait partie de la clé de cache.

## 3. Server Actions et Route Handlers

Les mutations admin passent par Server Actions. Les endpoints publics et l'export CSV passent par Route Handlers.

### 3.1 Public

| Contrat | Entrée | Sortie | Auth |
| --- | --- | --- | --- |
| `POST /api/leads` | `leadCreateSchema` | `201 { id }` | non, rate limit |
| `POST /api/analytics` | `analyticsEventSchema`, `path` parmi les 6 URL publiques canoniques ; `PROJECT_VIEW` : projet publié | `204` (aussi sans consentement, sans écriture) ; `403` origine étrangère | non, cookie `kortex_consent` avec `a: 1` exigé, 120 / 10 min / IP |

Collecte analytics (`AnalyticsTracker`, toutes les pages publiques) : démarre seulement si `kortex_cookie_consent_v1.analytics` est vrai, réagit à l'événement `kortex:consent-updated`. `PAGE_VIEW` une fois par session d'onglet et par URL, `PROJECT_VIEW` une fois par session et par projet (carte `[data-project-id]` visible à 50 % pendant 1 s), `SIMULATOR_VIEW` une fois par session (`sessionStorage`), `SIMULATOR_INTERACT` avec debounce 800 ms et 20 envois maximum. Envoi par `sendBeacon` (repli `fetch` keepalive), erreurs ignorées : la page n'est jamais bloquée. Retrait du consentement : arrêt immédiat et effacement du `sessionStorage`. Aucune IP, aucun cookie propre à l'analytics, identifiant de session aléatoire non persistant.

### 3.2 Auth

| Contrat | Notes |
| --- | --- |
| `loginAction` (`src/server/actions/auth.ts`) | rate limit IP 10 / 15 min, message générique, redirection `next` limitée à `/admin...`, audit `auth.login` / `auth.login_failed` |
| `logoutAction` | expire le cookie (mêmes attributs que la création), audit `auth.logout`, redirection `/admin/login` |

### 3.3 Admin — Server Actions

Fichiers `src/server/actions/{content,projects,leads}.ts`. Toutes appellent `guardAction("EDITOR")` (session relue en base) : non connecté, redirection vers `/admin/login` ; rôle insuffisant, `ActionState` en erreur "Votre rôle ne permet pas cette action.". Les erreurs Zod reviennent champ par champ (`fields`, chemins pointés).

| Action | Rôles | Effet |
| --- | --- | --- |
| `updateSiteContentAction` | ADMIN, EDITOR | upsert `SiteContent` (clé + locale `fr-FR` / `en-US`, défaut `fr-FR`), revalidation `site-content` + `landing` |
| `setAdminLocaleAction` | tous les rôles | cookie `kortex_admin_locale` (`path=/admin`, HTTP-only) : langue du contenu édité |
| `updateRoiConfigAction` | ADMIN, EDITOR | update `RoiConfig`, revalidation `roi-config` + `landing` |
| `revalidateSiteAction` | ADMIN, EDITOR | tous les tags + toutes les pages `[lang]` + `/sitemap.xml` |
| `saveProjectAction` | ADMIN, EDITOR | création ou mise à jour, `publishedAt`, contrôle `coverImage`, version anglaise facultative (`translations.en`), revalidation `projects` |
| `toggleProjectStatusAction` | ADMIN, EDITOR | `DRAFT` / `PUBLISHED` |
| `moveProjectAction` | ADMIN, EDITOR | échange avec le voisin et renumérotation 1..n (transaction) |
| `deleteProjectAction` | ADMIN, EDITOR | suppression + revalidation |
| `updateLeadAction` | ADMIN, EDITOR | statut + notes internes |
| `updateWebhookSettingsAction` | ADMIN | URL https, secret de 32 caractères minimum (vide = conservé), activation ; audit strict sans secret (`host`, `enabled`, `rotated`) |
| `testWebhookAction` | ADMIN | envoie `webhook.test` signé vers l'URL enregistrée ; audit `webhook.test` (`ok`, `status`, `reason`) |
| `createUserAction` | ADMIN | argon2id, email unique |
| `updateUserAction` | ADMIN | nom et rôle ; interdit de changer son propre rôle ou de retirer le dernier ADMIN ; un changement de rôle révoque les sessions |
| `resetUserPasswordAction` | ADMIN | nouveau hash, sessions révoquées |
| `deleteUserAction` | ADMIN | interdit sur soi-même et sur le dernier ADMIN |

Actions de `src/server/actions/settings.ts` : `guardAction("ADMIN")`, puis `revalidatePath("/admin/settings")`. Le secret webhook n'est jamais renvoyé au client : `getWebhookSettings()` expose `hasSecret`, et l'UI affiche `********`. Le journal d'audit est consultable par tous les rôles, avec métadonnées masquées (`redact` + emails en `x***@domaine`).

Signature webhook : `X-Kortex-Signature: sha256=HMAC_SHA256(secret, "<X-Kortex-Timestamp>.<corps brut>")`. Le récepteur refuse tout horodatage à plus de 300 s de son heure et compare à temps constant (`verifySignature()` dans `src/server/webhook.ts`, rappel et extrait Node sur `/admin/settings`).

La revalidation passe par `refreshLanding()` (`src/server/revalidate.ts`) : `updateTag` (réservé aux Server Actions en Next 16) puis `revalidatePath("/[lang]", "layout")` (les six pages publiques) et `revalidatePath("/sitemap.xml")`.

| Handler | Rôles | Notes |
| --- | --- | --- |
| `GET /api/admin/leads/export` | ADMIN, EDITOR | filtres `status`, `type`, `q` ; 10 000 lignes max ; 401 / 403 JSON ; audit `lead.export` ; `no-store` |

VIEWER consulte toutes les pages admin en lecture seule (formulaires désactivés). Chaque mutation écrit un `AuditLog`.

## 4. Schémas Zod

Fichier : `src/server/schemas.ts` (messages Zod en français via `z.config(z.locales.fr())`).

### 4.1 `leadCreateSchema`

```ts
{
  name: string;          // 2..80
  email: string;         // email
  company: string;       // 2..120
  phone?: string;        // 8..20
  message?: string;      // max 2000
  type: "DIAGNOSTIC" | "AUDIT";
  consent: true;
}
```

### 4.2 `analyticsEventSchema`

```ts
{
  type: "PAGE_VIEW" | "SIMULATOR_VIEW" | "SIMULATOR_INTERACT" | "PROJECT_VIEW";
  path: string;          // une des 6 URL publiques canoniques (contrôle dans la route)
  sessionId: string;     // uuid, généré côté client, non personnel
  projectId?: string;    // obligatoire pour PROJECT_VIEW uniquement ; projet publié
}
// Persisté : type, path, sessionId, locale (déduite de path), entityId (= projectId)
```

### 4.3 `projectUpsertSchema`

```ts
{
  title: string;         // 3..120
  slug: string;          // kebab-case
  excerpt: string;       // 10..280
  content: string;       // max 8000
  category: "ODOO" | "N8N" | "AI";
  metrics: { label: string; value: string }[]; // max 4
  coverImage?: string;
  status: "DRAFT" | "PUBLISHED";
  sortOrder: number;     // int >= 0
  translations?: { en?: { title?: string; excerpt?: string; metrics?: { label: string; value: string }[] } };
}
```

Champs anglais vides : repli sur le français à l'affichage (`/en`).

### 4.4 `roiConfigSchema`

```ts
{
  coefficient: number;           // 0.05..1
  weeksPerYear: number;          // 1..52 int
  minCollaborators: number;
  maxCollaborators: number;
  minHoursPerWeek: number;
  maxHoursPerWeek: number;
  defaultCollaborators: number;
  defaultHoursPerWeek: number;
}
```

Invariants : `min < max`, défauts dans les bornes.

### 4.5 `siteContentSchema`

Clés autorisées :

- `hero`
- `tiles`
- `beforeAfter`
- `pipeline`
- `services`
- `methodology`
- `quote`
- `principles`
- `footer`
- `seo`

Chaque clé a un schéma dédié (titres, textes, listes). Rejet si clé inconnue. `locale` : `fr-FR` (défaut) ou `en-US`.

### 4.6 `leadUpdateSchema`

```ts
{
  id: string;
  status: "NEW" | "CONTACTED" | "QUALIFIED" | "ARCHIVED";
  internalNotes?: string; // max 4000
}
```

### 4.7 `webhookConfigSchema`

```ts
{
  url: string;           // URL https (http://localhost toléré hors production), ou vide
  secret: string;        // vide = secret existant conservé ; sinon 32 caractères minimum
  enabled: boolean;      // activation refusée sans URL ni secret (contrôle dans l'action)
}
```

Comptes (`userCreateSchema`, `userUpdateSchema`, `userPasswordSchema`) : nom 2..120, email normalisé, rôle `Role`, mot de passe 12..200.

### 4.8 `loginSchema`

```ts
{
  email: string;
  password: string;      // 8..128
}
```

## 5. Authentification (maison : `jose` + argon2id)

Auth.js n'est pas utilisé.

- Mots de passe : argon2id (`src/server/password.ts`), vérification factice à coût constant si l'email est inconnu.
- Jeton : JWT HS256 signé avec `AUTH_SECRET` (32 caractères minimum), `iss` / `aud` vérifiés, claims `sub`, `role`, `sv` (`User.sessionVersion`), expiration 8 h (`src/server/session-token.ts`).
- Cookie : HTTP-only, `SameSite=Lax`, `path=/`. En production : `__Host-kortex_session` + `Secure` ; en local : `kortex_session`. La suppression réutilise exactement ces attributs, sinon le navigateur ignore le `Set-Cookie` d'un cookie `__Host-`.
- `getSession()` relit l'utilisateur en base à chaque requête : rôle à jour, et `revokeSessions()` (incrément de `sessionVersion`) invalide tous les jetons émis.
- `src/proxy.ts` (remplace `middleware.ts` en Next 16), matcher `/admin/:path*` et `/api/admin/:path*`, `/admin/login` exclu : vérifie seulement la signature du jeton et redirige vers `/admin/login?next=...`. Ce n'est pas la barrière de sécurité : chaque page (`requireAdminPage`), Server Action (`guardAction`) et Route Handler (`requireRole`) revérifie la session en base.
- CSRF : les Server Actions vérifient nativement l'origine ; le cookie est `SameSite=Lax`.

## 6. Prisma — résumé du modèle

Voir `prisma/schema.prisma`.

| Entité | Rôle |
| --- | --- |
| `User` | Comptes admin, rôle RBAC, hash mot de passe |
| `Project` | Cas clients, catégorie, statut, ordre, métriques JSON, traductions JSON (`en`) |
| `Lead` | Demandes diagnostic / audit, statut CRM, notes |
| `SiteContent` | Documents JSON par clé de section et par locale (`fr-FR`, `en-US`) |
| `RoiConfig` | Singleton des paramètres du simulateur |
| `WebhookConfig` | Singleton URL / secret HMAC / activation |
| `AuditLog` | Journal des actions admin |
| `AnalyticsEvent` | Vues de pages (par URL et langue), vues de projets (`entityId`), interactions simulateur |

Index principaux :

- `User.email` unique
- `Project.slug` unique ; `(status, sortOrder)` ; `category`
- `Lead.status` ; `Lead.createdAt` ; `Lead.email`
- `SiteContent.(key, locale)` unique
- `AuditLog.createdAt` ; `AuditLog.actorId`
- `AnalyticsEvent.(type, createdAt)` ; `(type, entityId)` ; `(path, createdAt)`

`RoiConfig` et `WebhookConfig` utilisent `id = "default"`.

Prisma 7 : `datasource.provider` dans le schéma ; `DATABASE_URL` dans `prisma.config.ts`. Client généré dans `src/generated/prisma`, accès via adapter `@prisma/adapter-pg`.

## 7. Calcul ROI

`src/lib/roi.ts` :

```ts
export function computeAnnualHoursSaved(input: {
  collaborators: number;
  hoursPerWeek: number;
  weeksPerYear: number;
  coefficient: number;
}): number {
  const raw = input.collaborators * input.hoursPerWeek * input.weeksPerYear * input.coefficient;
  return Math.round(raw);
}
```

## 8. Gestion d'erreurs et chargement

- Pages admin : `loading.tsx` et `error.tsx` par segment.
- Formulaires : état pending, message d'erreur Zod champ par champ, message global si 429 / 500.
- Landing : fallback seed si une clé `SiteContent` manque, sans casser le SSG.
- `global-not-found.tsx` (bilingue) pour les URL sans route ; `not-found.tsx` des segments admin.

## 9. Sécurité d'implémentation

- `proxy.ts` + contrôle serveur systématique.
- Rate limit avant parsing métier coûteux, après lecture IP (`x-forwarded-for` en prod derrière proxy de confiance). Connexion : 10 tentatives / 15 min par IP.
- HMAC webhook : `HMAC-SHA256(secret, "timestamp.body")`, en-tête `X-Kortex-Signature: sha256=...`, tolérance anti-rejeu 300 s côté récepteur. Le secret est stocké en base (indispensable pour signer), jamais réaffiché ni journalisé.
- Analytics : aucun traceur sans consentement explicite, vérifié côté client puis côté serveur (cookie `kortex_consent`).
- CSV (`src/lib/csv.ts`) : séparateur `,`, BOM UTF-8 pour Excel FR, fins de ligne CRLF, échappement RFC 4180. Toute cellule commençant par `=`, `+`, `-`, `@`, tabulation ou retour chariot est préfixée d'une apostrophe (anti-injection de formule).
- `/admin/**` : en-têtes `X-Robots-Tag: noindex, nofollow` et `Cache-Control: private, no-store`, meta robots noindex.
- Images de projet : chemin local vérifié dans `public/` (traversée de répertoire refusée) ou URL https dont l'hôte figure dans `IMAGE_REMOTE_HOSTS` (liste séparée par des virgules), qui alimente aussi `images.remotePatterns` dans `next.config.ts`.
- Formulaire de contenu : reconstruction des objets imbriqués avec refus des segments `__proto__`, `prototype`, `constructor`.

## 10. Seed

`prisma/seed.ts` crée :

- utilisateur ADMIN depuis l'env
- `RoiConfig` défaut
- `WebhookConfig` désactivé
- clés `SiteContent` avec le copy hero de référence
- 3 projets publiés d'exemple (`ODOO` / `N8N`) pour le filtre

## 11. Commandes

```bash
pnpm install
pnpm prisma validate
pnpm prisma migrate dev
pnpm prisma db seed
pnpm lint
pnpm typecheck
pnpm build
pnpm test              # unitaires + intégration
pnpm test:unit         # sans base de données
pnpm test:integration  # PostgreSQL requis, schéma kortex_test
```

Tests d'intégration : base dérivée de `DATABASE_URL` avec `?schema=kortex_test` (ou `TEST_DATABASE_URL`), schéma `public` refusé, `prisma migrate deploy` en global setup, tables vidées avant chaque test après vérification de `current_schema()`. `next/headers`, `next/cache`, `next/navigation` et `after()` sont simulés (`tests/integration/setup.ts`) pour appeler Server Actions et Route Handlers directement.

## 12. Internationalisation et pages publiques (Phase 3, Lot 3A)

- **URL** : français sans préfixe (`/`, `/cas-clients`, `/tarification`), anglais sous `/en` avec slugs traduits (`/en`, `/en/case-studies`, `/en/pricing`). Les pages vivent dans `src/app/[lang]/…` (slugs internes français) ; `src/proxy.ts` réécrit `/x` vers `/fr/x` et `/en/<slug anglais>` vers `/en/<slug interne>`, et redirige en 308 les doublons (`/fr/...`, `/en/cas-clients`, `/en/tarification`). Source unique : `src/i18n/config.ts` (`localePath`, `resolvePublicPath`, `parsePublicPath`, `publicUrls`, `pageAlternates`).
- **Deux layouts racines** : `src/app/[lang]/layout.tsx` (public, `<html lang>` par langue, `CookieBanner`, `AnalyticsTracker`) et `src/app/admin/layout.tsx` (admin, `lang="fr"`, sans bandeau cookies). Conséquence Next 16 : `experimental.globalNotFound` et `src/app/global-not-found.tsx`.
- **Textes** : dictionnaires par composant `COPY[locale]` (FR identique à l'existant) ; `useLocale()` côté client (contexte fourni par le layout), prop `locale` côté serveur. La page courante (`useCurrentPage()`) est fournie par `PublicShell` : `usePathname()` n'est pas utilisé pour le rendu, à cause des écarts d'hydratation avec les rewrites du proxy. Nombres et montants formatés de façon déterministe (`formatNumber`, `formatEuro`), sans dépendre d'ICU.
- **Contenus éditables** : `SiteContent` par locale de contenu (`fr-FR`, `en-US`), repli sur `getDefaultContent(locale)` (`src/lib/content.ts`, `src/lib/content-en.ts`). Projets : `Project.translations.en`, repli champ par champ sur le français ; les projets de démonstration ont une traduction par défaut (clé : slug).
- **Admin** : le switch FR | EN choisit la langue du contenu édité (cookie `kortex_admin_locale`) pour `/admin/content` et le lien « Voir le site public » ; la version anglaise d'un projet est un bloc du formulaire projet. L'interface admin reste en français.
- **SEO** : `alternates` par page (canonical de la langue + `fr-FR`, `en`, `x-default` vers le français), `og:locale` par langue, image Open Graph déclarée explicitement (`ogImage` dans `src/lib/site.ts`, car un `openGraph` défini dans `[lang]` remplace l'image héritée du fichier racine), JSON-LD et FAQ localisés, `sitemap.xml` de 6 entrées avec alternates, `llms.txt` listant les pages.
- **Cas clients** : retours publiés en base (voir section 13 ; au Lot 3A, exemples badgés « Exemple »), satisfaction moyenne, filtre unique (Tous / Odoo ERP / n8n & Agents IA) appliqué aux retours et aux projets (`ProjectFilters` en mode contrôlé).
- **Tarification** : `src/lib/pricing.ts` (formules indicatives « à partir de », remise annuelle 15 %, outils remplaçables et coût moyen par utilisateur, temps récupéré par service, `computeSavings`, `buildProposalSummary`). Aucun achat : chaque CTA ouvre `DiagnosticModal` avec le résumé dans le message (`openModal(intent, { message, source })`).
- **Tableau de bord** : vues par page et par langue sur 30 jours, projets les plus vus (`getDashboardStats().analytics`).

## 13. Retours clients et fiche lead (Phase 3, Lot 3B)

- **Modèle `Testimonial`** : auteur, rôle, entreprise, citation, satisfaction 0-100, catégorie, `translations.en` (repli champ par champ sur le français), statut `DRAFT` / `PUBLISHED`, ordre. CRUD `/admin/testimonials` (`src/server/actions/testimonials.ts`, EDITOR minimum, audit `testimonial.*`, tag `testimonials`). La migration reprend la citation `SiteContent.quote` en retour publié `landing-quote`.
- **Lecture publique** : `getLandingData(locale).testimonials` ; sans retour publié, la citation `SiteContent.quote` de la langue sert de secours ; base injoignable, contenus par défaut. La landing fait tourner les retours dans `QuoteRotator` (pause au survol, au focus, onglet masqué ; aucune rotation automatique avec `prefers-reduced-motion`).
- **Origine des leads** : `Lead.sourcePath`, `sourceCta`, `locale`, `roiSnapshot`, tous facultatifs. `POST /api/leads` accepte `roi` (`collaborators`, `hoursPerWeek`) ; le serveur borne les valeurs à la `RoiConfig` et recalcule le snapshot (`src/lib/roi.ts`), le client n'envoie jamais de résultat.
- **Fiche lead** `/admin/leads/[id]` (`getLeadDetail`) : coordonnées, demande, estimation figée, origine, statut et notes (`LeadStatusForm`), historique issu de l'`AuditLog`, export CSV d'une fiche (`/api/admin/leads/export?id=`).

## 14. Charte de l'espace admin (Phase 3, Lot 3C)

L'admin reprend les codes du site client, sans palette ni thème propres :

- **Shell** : fond `page-dots`, `<Logo />` inchangé, à `h-10` dans la barre latérale et `h-8` dans l'en-tête mobile (actif recadré 1046 x 404, sans marge ni cadre).
- **Hiérarchie typographique** du tableau de bord (`src/app/admin/(panel)/page.tsx`) : annotation manuscrite (`--font-hand`) et titre `--font-display` avec surlignage `.hl` (`PageHeader`) ; titres de section en manuscrit (`text-3xl`) ; sous-titres et étiquettes en petites capitales espacées (`text-xs uppercase tracking-[0.12em]`, comme les étiquettes de `/tarification` et `/cas-clients`) ; chiffres clés en manuscrit, colorés par accent.
- **Cartes KPI** : pastille et chiffre à la couleur de l'indicateur (leads `#3B82F6`, conversion `#10B981`, projets `#714B67`), détail sous un filet pointillé aligné en bas de carte.
- **Pipeline** : barre segmentée animée (`MotionReveal variant="grow"`), une carte par statut avec effectif et part du total, lien vers la liste filtrée ; dernières demandes reliées à leur fiche.
- Mouvements : `MotionReveal` / `MotionItem` existants ; le soulèvement des cartes de statut est neutralisé avec `prefers-reduced-motion`.

