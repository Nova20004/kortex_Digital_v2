# Plan de tests et qualité — Kortex Digital

Complète `docs/specs.md` et `docs/architecture.md`. Les tests automatisés sont branchés en Phase 4 ; les critères ci-dessous s'appliquent dès qu'une phase livre le comportement concerné.

## 1. Outils

| Niveau | Outil |
| --- | --- |
| Unitaire | Vitest |
| Intégration | Vitest + base PostgreSQL de test |
| E2E (optionnel V1, recommandé) | Playwright |
| Qualité | `pnpm lint`, `pnpm typecheck`, `pnpm build` |
| A11y | axe-core via Playwright ou `@axe-core/react` en revue manuelle |

Base de test : `DATABASE_URL` distincte, migrations appliquées avant la suite d'intégration.

État livré (Phase 2, Lot 4) : Vitest 5 (`vitest.config.mts`, projets `unit` et `integration`). Les tests d'intégration utilisent le schéma `kortex_test` de la base de `DATABASE_URL` (ou `TEST_DATABASE_URL`) ; le schéma `public` est refusé. Playwright et axe-core ne sont pas installés : les parcours E2E et l'accessibilité ont été vérifiés manuellement dans le navigateur.

| Fichier | Couverture |
| --- | --- |
| `tests/unit/roi.test.ts` | calcul ROI, arrondi, bornes des sliders, `roiConfigSchema` |
| `tests/unit/project-filters.test.ts` | filtres Tous / Odoo / n8n (inclut `AI`), ordre conservé |
| `tests/unit/csv.test.ts` | BOM, CRLF, RFC 4180, anti-injection de formule |
| `tests/unit/webhook-signature.test.ts` | vecteur HMAC fixe, `timestamp.corps`, corps ou timestamp altéré, anti-rejeu 300 s |
| `tests/unit/rbac.test.ts` | matrice des permissions par rôle |
| `tests/integration/rbac.test.ts` | export CSV 401 / 403 / 200, actions refusées selon le rôle, sessions révoquées, gestion des comptes |
| `tests/integration/leads.test.ts` | création 201, 400, honeypot, origine, rate limit 429, webhook signé et non bloquant |
| `tests/integration/projects.test.ts` | création, mise à jour, publication, réordonnancement, suppression, revalidation des tags et chemins |
| `tests/integration/audit.test.ts` | entrées d'audit, secret webhook jamais journalisé, masquage à l'affichage |
| `tests/integration/analytics.test.ts` | consentement requis, chemin `/` uniquement, origine étrangère refusée |

## 2. Tests unitaires

### 2.1 Calcul ROI — `src/lib/roi.ts`

- Défauts : `5, 8, 47, 0.60` → `1128`.
- Arrondi : `1 * 1 * 47 * 0.33` → `16` (`15.51` arrondi).
- Coefficient `1` : restitue `collaborators * hoursPerWeek * weeksPerYear`.
- Coefficient `0.05` : plancher autorisé par le schéma.
- Valeurs limites sliders : min et max de `RoiConfig`.

### 2.2 Filtres cas clients

- `Tous` : tous les projets `PUBLISHED`.
- `Odoo ERP` : uniquement `category = ODOO`.
- `n8n & Agents IA` : uniquement `category = N8N`.
- Un `DRAFT` n'apparaît jamais, quel que soit le filtre.
- Tri : `sortOrder` asc, puis `publishedAt` desc.

### 2.3 RBAC — `src/lib/rbac.ts`

- `ADMIN` : toutes les permissions.
- `EDITOR` : contenu, projets, leads ; refus settings et users.
- `VIEWER` : lecture ; refus de toute mutation.
- Rôle absent : refus.

### 2.4 Validateurs Zod

- Lead valide minimal (`DIAGNOSTIC` + consentement).
- Email invalide rejeté.
- `consent: false` rejeté.
- Projet `slug` non kebab-case rejeté.
- `RoiConfig` avec `minCollaborators >= maxCollaborators` rejeté.
- CSV : cellule commençant par `=` préfixée.

### 2.5 Webhook HMAC

- Signature stable pour un body et un secret donnés.
- Signature différente si le body change.

## 3. Tests d'intégration

Préparer un user par rôle. Nettoyer leads / projets / events entre tests.

### 3.1 Auth admin

- Login valide `ADMIN` : cookie session posé, accès `/admin`.
- Mot de passe faux : 401 / erreur formulaire, pas de cookie.
- Visiteur `/admin` : redirection `/admin/login`.
- `VIEWER` : lecture `/admin/projects` OK ; `createProjectAction` refusée.
- `EDITOR` : update contenu OK ; `updateWebhookSettingsAction` refusée.
- Logout : `/admin` à nouveau redirigé.

### 3.2 CRUD projets

- Création `DRAFT` : invisible sur `/`.
- Passage `PUBLISHED` : visible après revalidation.
- Catégorie `N8N` : visible sous le filtre n8n uniquement.
- Suppression : disparaît de `/` et de l'admin.
- Slug dupliqué : erreur de validation / contrainte unique.

### 3.3 Soumission lead

- Payload valide : `201`, ligne `Lead` en `NEW`.
- Payload invalide : `400`, aucune ligne.
- 6e soumission en 15 min même IP : `429`.
- Webhook mock 500 : lead quand même créé.
- Webhook mock 200 : header `X-Kortex-Signature` présent et vérifiable.

### 3.4 Contenu et ISR

- Update hero en admin : après revalidation, `/` sert le nouveau titre.
- Update `RoiConfig.coefficient` : le simulateur utilise la nouvelle valeur après revalidation.

### 3.5 Export CSV

- `EDITOR` : 200, en-têtes attendus, leads filtrés si `status` fourni.
- `VIEWER` : 403.
- Anonyme : 401 / redirect.

## 4. Checklist accessibilité

- Un seul `h1` sur `/`.
- Navbar utilisable au clavier : dropdowns, Escape pour fermer, focus visible.
- Contraste texte / fond AA sur fond blanc et CTA violet.
- Sliders ROI : `label`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, valeur visible.
- Filtres : boutons, état sélectionné annoncé (`aria-pressed`).
- Modale : focus trap, fermeture Escape, retour du focus au déclencheur, `aria-modal`.
- Champs formulaire : `label` associé, erreurs liées par `aria-describedby`.
- Images projets : `alt` renseigné.
- Pas d'information portée uniquement par la couleur.
- Cible tactile minimale 44×44 px sur mobile.
- `prefers-reduced-motion` : pas d'animation indispensable.

## 5. Checklist performance et SEO

- `LCP < 1.8s` sur `/` en local production build, hero texte (pas d'image LCP lourde).
- `CLS < 0.05` : polices `display: swap` avec fallback métrique, images dimensionnées, arche / tuiles sans saut.
- JS client limité aux îlots interactifs.
- `next/image` pour les covers projets.
- Métadonnées title, description, OpenGraph présentes.
- `/admin` exclu de l'indexation.
- Pas de requête Prisma côté client.

## 6. Vérifications par phase

| Phase | Commandes | Contrôle manuel |
| --- | --- | --- |
| 1 | `pnpm prisma validate` | Relecture specs, schéma, architecture, tests |
| 2 | `pnpm lint` `pnpm typecheck` `pnpm build` | `/` desktop + mobile, footer filigrane, zéro emoji |
| 3 | idem + login | Anonyme bloqué, CRUD projet, revalidation |
| 4 | idem + `pnpm test` | Simulateur, lead, CSV, webhook, checklists a11y / perf |

## 7. Critère de fin V1

- Les 4 suites unitaires ROI, filtres, RBAC, Zod passent.
- Les scénarios d'intégration auth, CRUD projets, soumission lead passent.
- `lint`, `typecheck` et `build` passent.
- Checklists a11y et perf revues sur `/` et `/admin`.
