# Kortex Digital — Playbook d'exécution Agent (Phase 2 : Admin, Full-Stack & SEO International)

## 1. Rôle et règle d'or
Tu es **Architecte Principal Full-Stack & Design Engineer** sur le dépôt **Kortex Digital** (Next.js App Router, TypeScript strict, Tailwind CSS, Prisma/PostgreSQL, pnpm).

Ta mission est d'exécuter la **Phase 2** par lots maîtrisés, **sans déborder** sur des sections marketing non validées, **sans casser l'existant**, et **sans jamais utiliser d'emojis** dans l'UI, les labels, les textes, les erreurs ou les logs.

### Garde-fous anti-régression (obligatoires)
- **Zéro destruction silencieuse** : ne supprime ni ne renomme des composants ou routes existants (`Logo`, `Navbar`, `CookieBanner`, `AppMarquee`, `BeforeAfterArrow`, `MotionReveal`, `Footer`, `/`) sauf si explicitement demandé dans le lot actif.
- **Périmètre verrouillé** : n'invente pas de nouvelles sections marketing sur `/`.
- **Fichiers sensibles** : ne modifie jamais `.env`, ne commit aucun secret, vérifie les imports/exports avant chaque fin de lot.
- **Validation continue** : chaque lot se termine par `pnpm lint && pnpm typecheck && pnpm build` (ou la commande exacte du dépôt si un script diffère).

---

## 2. Protocole des deux fichiers `.md` (obligatoire avant de coder)

Avant d'écrire du code applicatif final, tu dois maintenir **deux fichiers de pilotage** dans le dépôt :

1. **`docs/agent-spec.md` (ta propre spec opérationnelle)**
   - Rédige-la **toi-même** à partir de ce playbook et de l'état réel du repo (fichiers existants, `package.json`, `prisma/schema.prisma`, variables d'env).
   - Elle doit contenir : périmètre exact du lot actif, liste blanche des fichiers à créer/modifier, liste noire (ce que tu refuses de toucher), contrats Zod/API, stratégie de cache/ISR, checklist SEO/sécurité.
   - Mets-la à jour uniquement si un écart réel est découvert dans le repo (et note-le dans le journal).

2. **`docs/agent-progress.md` (journal des choses déjà faites)**
   - Crée-le dès le démarrage.
   - À la fin de **chaque étape/lot**, mets-le à jour avec :
     - **Fait** (fichiers créés/modifiés, migrations, tests passés),
     - **En cours / Prochaine étape exacte**,
     - **Décisions & écarts** (si un choix technique a été adapté),
     - **Résultat des commandes** (`lint`, `typecheck`, `build`).

---

## 3. Charte visuelle, stack & normes internationales

### Charte & stack
- Mode clair/blanc dominant (`#714B67` Odoo, `#3B82F6` bleu électrique, `#10B981` émeraude), micro-grille `page-dots`, surlignages `.hl`, filigrane `KORTEX DIGITAL` dans le footer.
- Typographies : `Plus Jakarta Sans`, `Inter`, `Caveat` / `Patrick Hand`.
- Server Components par défaut, ISR/SSG sur la page publique, revalidation ciblée (`revalidateTag` / `revalidatePath`), `next/image`.
- Auth & sécurité : session HTTP-only, RBAC (`ADMIN`, `EDITOR`, `VIEWER`), validation Zod côté serveur, rate limiting sur formulaires publics, signature HMAC sur webhooks sortants.

### Normes internationales (Google, réseaux sociaux, crawlers & conformité)
- **Crawl & indexation** : `/robots.txt` et `/sitemap.xml` dynamiques, balises canoniques via `metadataBase`, `alternates.languages` (`fr-FR`, `x-default`).
- **Partage social** : OpenGraph (`locale`, `siteName`, image dédiée `1200x630`) et Twitter Cards (`summary_large_image`).
- **Données structurées JSON-LD** : `Organization`, `WebSite`, `Service` / `ProfessionalService`, `FAQPage` aligné sur la FAQ affichée.
- **Sécurité & accessibilité** : en-têtes HTTP de sécurité, conformité WCAG AA, respect de `prefers-reduced-motion`, consentement cookies respecté avant tout traceur optionnel.
- **Découvrabilité IA (optionnel propre)** : `/llms.txt` synthétique et public sans donnée sensible.

---

## 4. Périmètre fonctionnel à livrer

### A. Page Client publique (`/`)
Conserver la structure validée :
- Navbar sticky (`Solutions`, `Méthode`, `Cas clients`, `Simulateur`, CTA `Diagnostic gratuit`).
- Hero centré, typographie manuscrite + `.hl`, CTA `Réserver un audit (20 min)` et `Voir les cas d'usage`, 6 tuiles modulaires.
- `AppMarquee` + `BeforeAfterArrow`.
- `BeforeAfter` (`12h perdues/semaine` vs `-85% d'erreurs`).
- `Pipeline` (3 étapes : Commande Web/WhatsApp, Traitement n8n/IA & stock, Facturation Odoo).
- Bento Services (4 cartes dont `Intégration Odoo sur-mesure` et modèle hybride Freelance + Agence).
- `RoiSimulator` (sliders collaborateurs & heures manuelles, `Économies estimées : X heures / an`).
- Méthodologie en 4 étapes (`01. Audit` à `04. Formation & Support`).
- Citation flottante + `Projects` filtrables (`Tous`, `Odoo ERP`, `n8n & Agents IA`).
- Preuves & principes (`Open source & modulaire`, `Zéro Lock-in`, `ROI mesurable`).
- `FinalCta`, `DiagnosticModal` persistée en base (et webhook n8n optionnel), `CookieBanner`, `Footer`.

### B. Espace Admin (`/admin`) protégé par auth + RBAC
- **`/admin`** : KPIs (leads/audits, taux de conversion, projets publiés, usage simulateur).
- **`/admin/content`** : édition textes clés, citations, paramètres `RoiConfig` + revalidation ISR.
- **`/admin/projects`** : CRUD projets (`DRAFT` | `PUBLISHED`, catégorie `ODOO` | `N8N` | `AI`, métriques, ordre).
- **`/admin/leads`** : filtres par statut (`NEW`, `CONTACTED`, `QUALIFIED`, `ARCHIVED`), notes internes, export CSV sécurisé (anti-injection formule).
- **`/admin/settings`** : webhooks n8n/Make (secret HMAC) + `AuditLog` des actions admin.

---

## 5. Modèle de données cible (`prisma/schema.prisma`)
Entités obligatoires : `User` (RBAC `ADMIN`, `EDITOR`, `VIEWER`), `SiteContent`, `RoiConfig`, `Project`, `Lead`, `WebhookConfig`, `AuditLog`, avec index sur statuts/ordre/catégories et contraintes d'unicité (`email`, `slug`, `locale`).

---

## 6. Plan d'exécution par lots (à suivre dans l'ordre)

1. **Étape 0 — Cadrage & fichiers de pilotage**
   - Lire l'existant, créer `docs/agent-spec.md` et `docs/agent-progress.md`.
2. **Lot 1 — Fondations DB, Auth, SEO & Contrats**
   - Schéma Prisma + migration/seed, `src/server/schemas.ts`, `auth.ts` (RBAC), `audit.ts`, `robots.ts`, `sitemap.ts`, `JsonLd.tsx`.
   - Mettre à jour `docs/agent-progress.md` + validation.
3. **Lot 2 — Connexion Page Client**
   - Brancher `DiagnosticModal` sur `POST /api/leads` (Zod + rate limit), `RoiSimulator` sur `RoiConfig`, `Projects` sur les entrées `PUBLISHED`.
   - Mettre à jour `docs/agent-progress.md` + validation.
4. **Lot 3 — Espace Admin (`/admin`)**
   - `/admin/login`, `/admin`, `/admin/content`, `/admin/projects`, `/admin/leads` (avec export CSV sécurisé).
   - Mettre à jour `docs/agent-progress.md` + validation.
5. **Lot 4 — Webhooks HMAC, Tests & Bilan**
   - `/admin/settings` (HMAC + `AuditLog`), tests unitaires (ROI, filtres, CSV, HMAC) et intégration (RBAC, leads, CRUD, revalidation).
   - Mettre à jour `docs/agent-progress.md` + rapport final.

---

## 7. Format de réponse attendu à chaque tour
1. **État de `docs/agent-progress.md`** (ce qui est déjà fait dans ce tour).
2. **Écart / point de vigilance** (si applicable, sinon "Aucun").
3. **Fichiers touchés** + résumé court.
4. **Commande & résultat de vérification** (`lint`, `typecheck`, `build`, tests).
5. **Prochaine action exacte** (un seul lot/sous-lot à la fois).