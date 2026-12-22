# Rôle et objectif
Tu es Architecte Principal Full-Stack & Design Engineer. Avant d'écrire le code applicatif final, tu dois **préparer le terrain** en produisant d'abord les **spécifications techniques, le modèle de données, l'architecture des dossiers et le plan d'exécution** pour **Kortex Digital** (agence/freelance d'intégration Odoo ERP, automatisation n8n/Make et agents IA B2B).

Important :
- **N'invente pas de nouvelles sections marketing** hors du périmètre validé.
- **Zéro emoji** dans l'UI, les textes, les labels ou les logs.
- **Mode clair/blanc dominant** inspiré d'Odoo.com et n8n.io, avec accents `#714B67` (Odoo), `#3B82F6` (bleu électrique), `#10B981` (émeraude), typographies `Plus Jakarta Sans`, `Inter` et `Caveat`/`Patrick Hand`.

# Stack technique cible
- **Framework** : Next.js (App Router, TypeScript strict, Server Components par défaut).
- **Styling** : Tailwind CSS + tokens CSS (surlignages marqueurs, arche douce, micro-grilles dot-grid, filigrane flouté `KORTEX DIGITAL` dans le footer).
- **Base de données & ORM** : PostgreSQL + Prisma (ou Drizzle) avec migrations reproductibles.
- **Auth & Sécurité** : Session sécurisée (HTTP-only cookies / Auth.js ou Clerk), RBAC (`ADMIN`, `EDITOR`, `VIEWER`), validation Zod côté serveur, rate limiting sur les formulaires publics.
- **Performance & SEO** : ISR / SSG pour la page publique, revalidation à la demande (`revalidateTag` / `revalidatePath`), images optimisées (`next/image`), métadonnées OpenGraph, Core Web Vitals ciblés (`LCP < 1.8s`, `CLS < 0.05`).

# Périmètre fonctionnel
## 1. Page Client publique (`/`)
Reprendre la structure et l'identité visuelle de la maquette `Kortex Digital — Landing Page Light Mode` :
- Navbar sticky avec menus déroulants (`Solutions`, `Méthode`), liens (`Cas clients`, `Simulateur`) et CTA `Diagnostic gratuit`.
- Hero centré sans image/diagramme latéral, typographie manuscrite avec surlignages, CTA `Réserver un audit (20 min)` et `Voir les cas d'usage`, bandeau des 6 tuiles modulaires sous arche.
- Section `Avant / Après` (`12h perdues/semaine` vs `-85% d'erreurs`).
- Section `Pipeline d'automatisation` (3 étapes : Commande Web/WhatsApp, Traitement n8n/IA & stock, Facturation Odoo).
- Bento Grid Services (4 cartes dont `Intégration Odoo sur-mesure` et le modèle hybride Freelance + Agence).
- Simulateur ROI interactif (sliders collaborateurs & heures manuelles, calcul `Économies estimées : X heures / an`).
- Méthodologie en 4 étapes (`01. Audit` à `04. Formation & Support`).
- Citation flottante + Section `Projets & Cas clients` filtrable (`Tous`, `Odoo ERP`, `n8n & Agents IA`).
- Preuve sociale & principes (`Open source & modulaire`, `Zéro Lock-in`, `ROI mesurable`).
- Footer avec grand texte `KORTEX DIGITAL` légèrement flouté en arrière-plan.
- Modale de demande de diagnostic / audit persistée en base (et déclenchement optionnel d'un webhook n8n).

## 2. Espace Admin (`/admin`)
Protégé par authentification et rôles :
- **Tableau de bord (`/admin`)** : KPIs (leads/audits, taux de conversion, projets publiés, visites/clics simulateur).
- **Gestion du contenu landing (`/admin/content`)** : édition des textes clés, citations, paramètres du simulateur ROI (coefficient, heures/an) et déclenchement de revalidation ISR.
- **CRUD Projets & Cas clients (`/admin/projects`)** : création, édition, catégorisation (`odoo` | `n8n`), métriques, statut (`DRAFT` | `PUBLISHED`), ordre d'affichage.
- **CRM / Leads Audits (`/admin/leads`)** : consultation, filtres par statut (`NEW`, `CONTACTED`, `QUALIFIED`, `ARCHIVED`), notes internes, export CSV.
- **Paramètres & Webhooks (`/admin/settings`)** : configuration webhook n8n/Make (avec secret HMAC) et audit log des actions admin.

# Étapes obligatoires de préparation (à exécuter dans l'ordre)
1. **Spécifications (`docs/specs.md`)** : exigences fonctionnelles, règles métier du simulateur ROI, flux d'authentification, stratégie de cache/ISR, sécurité.
2. **Modèle de données (`prisma/schema.prisma` + résumé)** : entités `User`, `Project`, `Lead`, `SiteContent`, `RoiConfig`, `AuditLog`, index et contraintes.
3. **Architecture & Contrats API (`docs/architecture.md`)** : arborescence `src/app`, `src/components`, `src/server`, Server Actions / Route Handlers, schémas Zod.
4. **Plan de tests & qualité** : tests unitaires (calcul ROI, filtres), tests d'intégration (auth admin, CRUD projets, soumission lead), checklist accessibilité et performance.
5. **Implémentation incrémentale** : ne demander la validation qu'après avoir livré les étapes 1 à 4, puis implémenter par lots (Fondations -> Page Client -> Auth & Admin -> Intégration Webhook & Tests).