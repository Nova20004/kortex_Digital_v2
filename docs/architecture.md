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
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   ├── admin/
│   │   │   ├── layout.tsx                 # noindex, titre "%s | Kortex Admin"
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
│   │       ├── analytics/route.ts     # soumis au consentement, landing uniquement
│   │       └── admin/leads/export/route.ts
│   ├── components/
│   │   ├── landing/
│   │   ├── analytics/AnalyticsTracker.tsx   # monté sur / seulement
│   │   ├── admin/
│   │   └── ui/
│   ├── lib/
│   │   ├── roi.ts
│   │   ├── rbac.ts                # permissions par rôle (pur, testable)
│   │   ├── project-filters.ts     # filtres cas clients (pur, testable)
│   │   ├── csv.ts                 # export CSV anti-injection de formule
│   │   └── remote-images.ts       # liste blanche IMAGE_REMOTE_HOSTS
│   ├── proxy.ts                   # redirection optimiste /admin (ex-middleware)
│   ├── server/
│   │   ├── db.ts
│   │   ├── session-token.ts       # JWT jose + attributs du cookie (sans accès base)
│   │   ├── auth.ts                # argon2id, sessions, requireRole
│   │   ├── admin-guard.ts         # gardes pages / Server Actions, ActionState
│   │   ├── admin-data.ts          # lectures admin (KPIs, leads, projets, contenus)
│   │   ├── revalidate.ts          # updateTag + revalidatePath("/", "/sitemap.xml")
│   │   ├── password.ts
│   │   ├── rate-limit.ts
│   │   ├── webhook.ts
│   │   ├── audit.ts
│   │   ├── consent.ts             # lecture du cookie kortex_consent
│   │   ├── schemas.ts             # contrats Zod
│   │   └── actions/               # auth, content, projects, leads, settings
│   └── generated/
│       └── prisma/
├── tests/
│   ├── unit/                      # ROI, filtres, CSV, HMAC, RBAC
│   └── integration/               # RBAC, leads, projets, audit, analytics (schéma kortex_test)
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
| `/` | SSG / ISR, tags `landing`, `projects`, `roi-config`, `site-content` | Prisma |
| `/admin/login` | dynamique | — |
| `/admin/**` | dynamique, session obligatoire (`proxy.ts` + contrôle en base) | Prisma |
| `GET /api/admin/leads/export` | dynamique, EDITOR minimum | Prisma |
| `POST /api/leads` | dynamique | Prisma + webhook |
| `POST /api/analytics` | dynamique | Prisma |

`POST /api/revalidate` n'est pas implémenté : la revalidation passe par les Server Actions admin.

Lecture landing : `getLandingData()` agrège `SiteContent`, `RoiConfig`, projets `PUBLISHED`.

## 3. Server Actions et Route Handlers

Les mutations admin passent par Server Actions. Les endpoints publics et l'export CSV passent par Route Handlers.

### 3.1 Public

| Contrat | Entrée | Sortie | Auth |
| --- | --- | --- | --- |
| `POST /api/leads` | `leadCreateSchema` | `201 { id }` | non, rate limit |
| `POST /api/analytics` | `analyticsEventSchema`, `path` = `/` uniquement | `204` (aussi sans consentement, sans écriture) ; `403` origine étrangère | non, cookie `kortex_consent` avec `a: 1` exigé, 120 / 10 min / IP |

Collecte analytics (`AnalyticsTracker`, landing uniquement) : démarre seulement si `kortex_cookie_consent_v1.analytics` est vrai, réagit à l'événement `kortex:consent-updated`. `PAGE_VIEW` et `SIMULATOR_VIEW` une fois par session d'onglet (`sessionStorage`), `SIMULATOR_INTERACT` avec debounce 800 ms et 20 envois maximum. Envoi par `sendBeacon` (repli `fetch` keepalive), erreurs ignorées : la page n'est jamais bloquée. Retrait du consentement : arrêt immédiat et effacement du `sessionStorage`. Aucune IP, aucun cookie propre à l'analytics, identifiant de session aléatoire non persistant.

### 3.2 Auth

| Contrat | Notes |
| --- | --- |
| `loginAction` (`src/server/actions/auth.ts`) | rate limit IP 10 / 15 min, message générique, redirection `next` limitée à `/admin...`, audit `auth.login` / `auth.login_failed` |
| `logoutAction` | expire le cookie (mêmes attributs que la création), audit `auth.logout`, redirection `/admin/login` |

### 3.3 Admin — Server Actions

Fichiers `src/server/actions/{content,projects,leads}.ts`. Toutes appellent `guardAction("EDITOR")` (session relue en base) : non connecté, redirection vers `/admin/login` ; rôle insuffisant, `ActionState` en erreur "Votre rôle ne permet pas cette action.". Les erreurs Zod reviennent champ par champ (`fields`, chemins pointés).

| Action | Rôles | Effet |
| --- | --- | --- |
| `updateSiteContentAction` | ADMIN, EDITOR | upsert `SiteContent` (clé + locale), revalidation `site-content` + `landing` |
| `updateRoiConfigAction` | ADMIN, EDITOR | update `RoiConfig`, revalidation `roi-config` + `landing` |
| `revalidateSiteAction` | ADMIN, EDITOR | tous les tags + `/` + `/sitemap.xml` |
| `saveProjectAction` | ADMIN, EDITOR | création ou mise à jour, `publishedAt`, contrôle `coverImage`, revalidation `projects` |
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

La revalidation passe par `refreshLanding()` (`src/server/revalidate.ts`) : `updateTag` (réservé aux Server Actions en Next 16) puis `revalidatePath("/")` et `revalidatePath("/sitemap.xml")`.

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
  type: "PAGE_VIEW" | "SIMULATOR_VIEW" | "SIMULATOR_INTERACT";
  path: "/";
  sessionId: string;     // uuid, généré côté client, non personnel
}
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
}
```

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

Chaque clé a un schéma dédié (titres, textes, listes). Rejet si clé inconnue.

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
| `Project` | Cas clients, catégorie, statut, ordre, métriques JSON |
| `Lead` | Demandes diagnostic / audit, statut CRM, notes |
| `SiteContent` | Documents JSON par clé de section |
| `RoiConfig` | Singleton des paramètres du simulateur |
| `WebhookConfig` | Singleton URL / secret HMAC / activation |
| `AuditLog` | Journal des actions admin |
| `AnalyticsEvent` | Visites et interactions simulateur |

Index principaux :

- `User.email` unique
- `Project.slug` unique ; `(status, sortOrder)` ; `category`
- `Lead.status` ; `Lead.createdAt` ; `Lead.email`
- `SiteContent.key` unique
- `AuditLog.createdAt` ; `AuditLog.actorId`
- `AnalyticsEvent.(type, createdAt)`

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
- `not-found.tsx` public et admin.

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
