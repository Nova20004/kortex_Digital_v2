# Architecture et contrats — Kortex Digital

Complète `docs/specs.md`. Stack : Next.js App Router, TypeScript strict, Prisma, PostgreSQL, Auth.js, Zod, pnpm.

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
│   │   │   ├── login/page.tsx
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── content/page.tsx
│   │   │   ├── projects/page.tsx
│   │   │   ├── projects/new/page.tsx
│   │   │   ├── projects/[id]/page.tsx
│   │   │   ├── leads/page.tsx
│   │   │   └── settings/page.tsx
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       ├── leads/route.ts
│   │       ├── analytics/route.ts
│   │       ├── revalidate/route.ts
│   │       └── admin/leads/export/route.ts
│   ├── components/
│   │   ├── landing/
│   │   ├── admin/
│   │   └── ui/
│   ├── lib/
│   │   ├── roi.ts
│   │   ├── rbac.ts
│   │   └── utils.ts
│   ├── server/
│   │   ├── db.ts
│   │   ├── auth.ts
│   │   ├── rate-limit.ts
│   │   ├── webhook.ts
│   │   ├── audit.ts
│   │   ├── actions/
│   │   └── validators/
│   └── generated/
│       └── prisma/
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
| `/admin/**` | dynamique, session obligatoire | Prisma |
| `POST /api/leads` | dynamique | Prisma + webhook |
| `POST /api/analytics` | dynamique | Prisma |
| `POST /api/revalidate` | dynamique | secret |

Lecture landing : `getLandingData()` agrège `SiteContent`, `RoiConfig`, projets `PUBLISHED`.

## 3. Server Actions et Route Handlers

Les mutations admin passent par Server Actions. Les endpoints publics et l'export CSV passent par Route Handlers.

### 3.1 Public

| Contrat | Entrée | Sortie | Auth |
| --- | --- | --- | --- |
| `POST /api/leads` | `leadCreateSchema` | `201 { id }` | non, rate limit |
| `POST /api/analytics` | `analyticsEventSchema` | `204` | non, rate limit léger |
| `POST /api/revalidate` | `{ tags?: string[] }` + header `x-revalidate-secret` | `200 { revalidated: true }` | secret |

### 3.2 Auth

| Contrat | Notes |
| --- | --- |
| `GET/POST /api/auth/[...nextauth]` | Auth.js |
| `loginAction` | credentials, rate limit, redirect `/admin` |
| `logoutAction` | clear cookie, redirect `/admin/login` |

### 3.3 Admin — Server Actions

Toutes vérifient `requireRole(...)`.

| Action | Rôles | Effet |
| --- | --- | --- |
| `updateSiteContentAction` | ADMIN, EDITOR | upsert `SiteContent`, revalidate `site-content` + `landing` |
| `updateRoiConfigAction` | ADMIN, EDITOR | update `RoiConfig`, revalidate `roi-config` + `landing` |
| `revalidateLandingAction` | ADMIN, EDITOR | `revalidateTag` / `revalidatePath('/')` |
| `createProjectAction` | ADMIN, EDITOR | create `DRAFT` par défaut |
| `updateProjectAction` | ADMIN, EDITOR | update, revalidate si `PUBLISHED` |
| `deleteProjectAction` | ADMIN, EDITOR | delete + revalidate |
| `reorderProjectsAction` | ADMIN, EDITOR | update `sortOrder` |
| `updateLeadAction` | ADMIN, EDITOR | statut + notes |
| `updateWebhookSettingsAction` | ADMIN | URL, secret, enabled |
| `createUserAction` | ADMIN | création compte interne |

| Handler | Rôles |
| --- | --- |
| `GET /api/admin/leads/export` | ADMIN, EDITOR |

Chaque mutation écrit un `AuditLog`.

## 4. Schémas Zod

Fichiers : `src/server/validators/*.ts`.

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
  category: "ODOO" | "N8N";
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

### 4.7 `webhookSettingsSchema`

```ts
{
  url?: string;          // URL https, vide = désactivé côté URL
  secret?: string;       // min 16 si fourni ; omis = inchangé
  enabled: boolean;
}
```

### 4.8 `loginSchema`

```ts
{
  email: string;
  password: string;      // 8..128
}
```

## 5. Auth.js

- Provider Credentials uniquement.
- Session strategy : JWT.
- Cookie session HTTP-only.
- Callbacks `jwt` et `session` recopient `role`.
- `src/server/auth.ts` exporte `auth`, `requireSession`, `requireRole`.
- Middleware matcher : `/admin/:path*`.
- `/admin/login` exclu.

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

- Middleware + contrôle serveur systématique.
- Rate limit avant parsing métier coûteux, après lecture IP (`x-forwarded-for` en prod derrière proxy de confiance).
- HMAC webhook : `crypto.createHmac('sha256', secret).update(rawBody).digest('hex')`.
- CSV : séparateur `,`, BOM UTF-8 pour Excel FR, échappement des guillemets.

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
```
