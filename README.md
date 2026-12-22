# Kortex Digital

Landing page éditoriale et application web **Kortex Digital** dédiée à l'intégration **Odoo ERP**, l'automatisation de workflows (**n8n**, **Make**) et les **agents IA** reliés aux opérations métier.

## Identité & direction artistique

- **Esthétique éditoriale :** fond en grille de points (`page-dots`), accents marqueurs jaunes/bleus/violets (`.hl`), zéro emoji dans l'UI.
- **Typographie :** *Plus Jakarta Sans* / *Inter* pour l'interface et police manuscrite (`--font-hand`) pour les titres de section et annotations.
- **Échelle des titres :** `SectionHeading` harmonisé (`text-[clamp(2.5rem,5.2vw,4.625rem)]`, `leading-[0.98]`) pour conserver une hiérarchie homogène sur l'ensemble de la page.
- **Mouvement :** révélations et transitions minimalistes façon *motion design* (avec respect de `prefers-reduced-motion`).

## Parcours de la page d'accueil (`src/app/page.tsx`)

1. `Navbar` & lien d'évitement accessibilité (`#main-content`)
2. `Hero` & `AppMarquee`
3. `BeforeAfter` & `Pipeline`
4. `Services` & `RoiSimulator`
5. `Methodology` & `Projects` (avec filtres et aperçus)
6. `ProductivityBento` (grille Bento visuelle : cockpit Odoo, temps réel, workflows, agents IA & ROI)
7. `Faq` (accordéons natifs `<details>`/`<summary>` + accès au diagnostic)
8. `Quote` (retour client et résultats mesurés)
9. `Principles` (principes clés en rotation avec onglets)
10. `FinalCta`, `Footer` (filigrane défilant et signature) & `DiagnosticModal`

## Stack technique

- **Framework :** Next.js (App Router, Turbopack, ISR avec `revalidate = 3600`)
- **Langage :** TypeScript (`tsconfig.json`)
- **Styles :** Tailwind CSS v4 (`postcss.config.mjs`, `src/app/globals.css`)
- **Base de données & ORM :** Prisma (`prisma/schema.prisma`, `prisma/migrations/`, `prisma/seed.ts`)
- **Qualité :** ESLint (`eslint.config.mjs`) & vérification de types (`tsc --noEmit`)
- **Gestionnaire de paquets :** `pnpm` (`pnpm-lock.yaml`)

## Structure du dépôt

- `src/app/` — Routes (`page.tsx`, `layout.tsx`, `not-found.tsx`, `robots.ts`, `sitemap.ts`, `globals.css`)
- `src/components/landing/` — Sections de la landing page, modale de diagnostic et providers
- `src/components/ui/` — Composants partagés (`Logo`, `MotionReveal`)
- `src/lib/` — Contenu, calculs ROI et utilitaires
- `src/server/` — Accès données (`db.ts`, `landing.ts`)
- `prisma/` — Schéma, migrations SQL et seed
- `public/images/projects/` — Visuels SVG des cas clients
- `docs/` — Architecture, spécifications et notes de test
- `AGENTS.md` & `kortex-spec.md` — Consignes projet et spécifications fonctionnelles

## Installation & développement local

1. **Installer les dépendances :**

   ```bash
   pnpm install

Configurer les variables d'environnement :

Copie .env.example vers .env (jamais commité) et renseigne la connexion base de données ainsi que les éventuelles variables requises par src/server/db.ts.

Préparer Prisma (si base active) :

Bash
pnpm prisma generate
pnpm prisma migrate deploy
pnpm prisma db seed
Lancer le serveur de développement :

Bash
pnpm dev
Scripts & contrôles qualité
Bash
pnpm lint
pnpm typecheck
pnpm build
SEO, métadonnées & accessibilité
Métadonnées dynamiques via generateMetadata (OpenGraph fr_FR, Twitter card, alternates, robots).

Données structurées JSON-LD Organization, routes /robots.txt et /sitemap.xml.

Navigation clavier (#main-content), contrastes et prise en charge de prefers-reduced-motion.

Documentation interne
Consulte docs/architecture.md, docs/specs.md, docs/testing.md et AGENTS.md pour les détails d'implémentation et conventions de contribution.
