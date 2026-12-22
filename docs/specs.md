# Spécifications techniques — Kortex Digital

Document de référence pour l'implémentation. Source métier : `kortex-spec.md`. Décisions validées le 22 décembre 2026.

## 1. Objectif produit

Kortex Digital est le site B2B d'une offre hybride freelance + agence : intégration Odoo ERP, automatisation n8n / Make, agents IA.

Deux surfaces :

- Page publique `/` : acquisition, preuve, simulateur ROI, demande de diagnostic / audit.
- Espace `/admin` : contenu, cas clients, leads, paramètres webhook, journal d'audit.

Langue unique : français. Aucune section marketing hors du périmètre ci-dessous. Aucun emoji dans l'UI, les textes, les labels ou les logs.

## 2. Stack validée

| Couche | Choix |
| --- | --- |
| Framework | Next.js App Router, TypeScript strict, Server Components par défaut |
| Style | Tailwind CSS + tokens CSS |
| Base | PostgreSQL |
| ORM | Prisma, migrations reproductibles |
| Auth | Auth.js, provider credentials, session JWT dans un cookie HTTP-only |
| Validation | Zod côté serveur |
| Package manager | pnpm |
| Rate limiting | Mémoire en développement ; Redis / Upstash en production |

`'use client'` uniquement pour : filtres de cas clients, simulateur ROI, formulaires, éditeur admin, menus déroulants de navigation.

## 3. Design system

Mode clair / blanc dominant, inspiré d'Odoo.com et n8n.io. Reconstruction à partir de `kortex-spec.md` et de la capture hero fournie (navbar + hero). Pas de fichier Figma.

### 3.1 Tokens couleur

| Token | Valeur | Usage |
| --- | --- | --- |
| `--color-bg` | `#FFFFFF` | Fond principal |
| `--color-bg-subtle` | `#F8FAFC` | Sections alternées, footer haut |
| `--color-text` | `#0F172A` | Titres |
| `--color-text-muted` | `#475569` | Corps |
| `--color-odoo` | `#714B67` | Accent principal, CTA, logo |
| `--color-blue` | `#3B82F6` | Soulignement, liens, focus |
| `--color-emerald` | `#10B981` | Pastille de statut, succès |
| `--color-marker` | `#FDE68A` | Surlignage marqueur |
| `--color-border` | `#E2E8F0` | Bordures navbar, cartes, inputs |
| `--color-dot` | `#CBD5E1` | Micro-grille dot-grid |

### 3.2 Typographies

| Rôle | Famille |
| --- | --- |
| Titres UI | Plus Jakarta Sans |
| Corps, labels, admin | Inter |
| Accents manuscrits, annotations | Caveat (Patrick Hand en fallback) |

### 3.3 Motifs visuels obligatoires

- Surlignages marqueurs (fond jaune irrégulier sous un mot ou une expression).
- Arche douce sous le hero, portant le bandeau des 6 tuiles.
- Micro-grilles dot-grid en fond de hero / sections.
- Filigrane `KORTEX DIGITAL` légèrement flouté en arrière-plan du footer.
- Navbar blanche, coins arrondis, ombre légère, sticky.
- CTA principal violet Odoo, CTA secondaire blanc bordé.

### 3.4 Copy hero (capture de référence)

- Badge : `Odoo ERP • n8n / Make • Agents IA B2B`
- Titre ligne 1 : `Pilotez votre entreprise sur`
- Titre ligne 2 manuscrite + marqueur : `pilote automatique`
- Sous-titre manuscrit : `Intégration Odoo ERP & automatisation IA, sans friction !` (`sans friction` souligné bleu)
- Chapô : `Nous connectons vos opérations sur Odoo ERP et automatisons vos flux critiques avec n8n, Make et l'IA, avec un interlocuteur senior dédié.`
- CTA primaire : `Réserver un audit (20 min)`
- CTA secondaire : `Voir les cas d'usage`
- Annotation manuscrite : `Zéro double saisie`
- CTA navbar : `Diagnostic gratuit`

Les autres textes de sections seront éditables via `SiteContent` et seedés avec un copy FR aligné sur le brief, sans inventer de nouvelles sections.

Hors périmètre : widget de chat type « Demandez à … » visible sur la capture. Il n'est pas dans le brief validé.

## 4. Page publique `/`

Structure obligatoire, dans cet ordre :

1. Navbar sticky : logo `Kortex Digital`, menus `Solutions` et `Méthode`, liens `Cas clients` et `Simulateur`, CTA `Diagnostic gratuit`.
2. Hero centré, sans image ni diagramme latéral.
3. Bandeau des 6 tuiles modulaires sous arche.
4. Section Avant / Après : `12h perdues/semaine` vs `-85% d'erreurs`.
5. Pipeline d'automatisation en 3 étapes : Commande Web/WhatsApp ; Traitement n8n/IA & stock ; Facturation Odoo.
6. Bento Grid Services, 4 cartes, dont `Intégration Odoo sur-mesure` et le modèle hybride Freelance + Agence.
7. Simulateur ROI interactif.
8. Méthodologie en 4 étapes : `01. Audit` à `04. Formation & Support`.
9. Citation flottante.
10. Projets & Cas clients filtrables : `Tous`, `Odoo ERP`, `n8n & Agents IA`.
11. Preuve sociale & principes : `Open source & modulaire`, `Zéro Lock-in`, `ROI mesurable`.
12. Footer avec filigrane `KORTEX DIGITAL`.
13. Modale de demande de diagnostic / audit.

Ancres de navigation :

- `Solutions` : services, pipeline, tuiles.
- `Méthode` : méthodologie 01–04.
- `Cas clients` : grille filtrable.
- `Simulateur` : simulateur ROI.
- `Diagnostic gratuit` et `Réserver un audit (20 min)` : ouvrent la modale (`diagnostic` ou `audit`).
- `Voir les cas d'usage` : ancre cas clients.

Seuls les projets `PUBLISHED` apparaissent, triés par `sortOrder` croissant puis `publishedAt` décroissant.

### 4.1 Menus déroulants

`Solutions` :

- Intégration Odoo ERP
- Automatisation n8n / Make
- Agents IA B2B
- Modèle hybride Freelance + Agence

`Méthode` :

- 01. Audit
- 02. Cadrage
- 03. Déploiement
- 04. Formation & Support

### 4.2 Six tuiles (seed)

Libellés reconstruits à partir de l'offre, éditables ensuite :

1. CRM & ventes Odoo
2. Stocks & logistique
3. Facturation & compta
4. n8n / Make
5. Agents IA B2B
6. Pilotage & reporting

### 4.3 Formulaire lead

Champs :

- `name` : obligatoire, 2–80 caractères
- `email` : obligatoire, email valide
- `company` : obligatoire, 2–120 caractères
- `phone` : optionnel, 8–20 caractères si présent
- `message` : optionnel, max 2000 caractères
- `type` : `DIAGNOSTIC` ou `AUDIT`
- `consent` : obligatoire, booléen vrai (traitement de la demande)

Succès : message de confirmation, lead persisté en `NEW`. Échec webhook : le lead reste persisté, l'erreur est journalisée.

## 5. Simulateur ROI

Entrées visiteur :

- `collaborators` : entier, slider
- `hoursPerWeek` : nombre, slider (heures manuelles par collaborateur et par semaine)

Paramètres `RoiConfig` (éditables en admin) :

- `coefficient` : décimal, part du temps récupérable, défaut `0.60`
- `weeksPerYear` : entier, défaut `47`
- `minCollaborators` / `maxCollaborators` : défaut `1` / `50`
- `minHoursPerWeek` / `maxHoursPerWeek` : défaut `1` / `40`
- `defaultCollaborators` / `defaultHoursPerWeek` : défaut `5` / `8`

Formule validée :

```
heures_an = collaborateurs * heures_semaine * semaines_an * coefficient
```

Affichage : `Économies estimées : X heures / an`, `X` arrondi à l'entier le plus proche.

Règles :

- Les sliders sont bornés par `RoiConfig`.
- Toute valeur hors bornes est rejetée côté serveur si un recalcul serveur est demandé.
- Le calcul client sert uniquement à l'affichage immédiat ; la formule de référence vit dans `src/lib/roi.ts` et est testée unitairement.
- Un changement de slider émet un événement analytics `SIMULATOR_INTERACT` (debounce 800 ms).
- Un affichage initial du simulateur émet `SIMULATOR_VIEW` une fois par session.

Exemple avec les défauts : `5 * 8 * 47 * 0.60 = 1128` heures / an.

Le libellé admin « heures/an » du brief correspond à `weeksPerYear` combiné à la formule ci-dessus, pas à un forfait d'heures fixe.

## 6. Espace Admin

Toutes les routes `/admin/*` exigent une session valide. `/admin/login` est publique.

### 6.1 RBAC validé

| Action | ADMIN | EDITOR | VIEWER |
| --- | --- | --- | --- |
| Voir dashboard, contenu, projets, leads, logs | oui | oui | oui |
| Modifier contenu landing, citation, `RoiConfig`, revalider ISR | oui | oui | non |
| CRUD projets | oui | oui | non |
| Modifier statut / notes leads, export CSV | oui | oui | non |
| Paramètres webhook, secrets | oui | non | non |
| Gérer les utilisateurs | oui | non | non |

Un `VIEWER` qui tente une mutation reçoit 403. Un visiteur non authentifié est redirigé vers `/admin/login`.

### 6.2 Écrans

- `/admin` : KPIs — leads / audits, taux de conversion, projets publiés, visites, clics / interactions simulateur.
- `/admin/content` : textes clés, citations, paramètres ROI, bouton de revalidation ISR.
- `/admin/projects` : création, édition, catégorie `ODOO` | `N8N`, métriques, statut `DRAFT` | `PUBLISHED`, ordre.
- `/admin/leads` : liste, filtre par `NEW` | `CONTACTED` | `QUALIFIED` | `ARCHIVED`, notes internes, export CSV.
- `/admin/settings` : URL webhook n8n / Make, secret HMAC, activation, audit log.

### 6.3 Définitions KPI

- Leads / audits : nombre de `Lead` créés sur la période (défaut 30 jours), ventilé par `type`.
- Taux de conversion : `QUALIFIED / total leads` sur la période, `0` si aucun lead.
- Projets publiés : count `Project.status = PUBLISHED`.
- Visites : count `AnalyticsEvent.type = PAGE_VIEW` sur `/`.
- Interactions simulateur : count `SIMULATOR_VIEW` + `SIMULATOR_INTERACT`.

### 6.4 Auth

1. L'admin saisit email + mot de passe sur `/admin/login`.
2. Auth.js credentials vérifie le hash (argon2id).
3. Session JWT dans un cookie `HttpOnly`, `Secure` en production, `SameSite=Lax`, durée 8 heures.
4. Le JWT porte `userId`, `email`, `role`.
5. Middleware : `/admin/:path*` sauf `/admin/login`.
6. Chaque Server Action / Route Handler admin re-vérifie session + rôle. Le middleware seul ne suffit pas.
7. Déconnexion : invalidation du cookie, redirection login.
8. Compte initial créé par seed à partir de `ADMIN_EMAIL` et `ADMIN_PASSWORD`. Aucun mot de passe en dur.

Pas d'inscription publique. Pas de reset de mot de passe en V1.

## 7. Cache, ISR, SEO

- `/` est statique / ISR. `revalidate = 3600` en filet de sécurité.
- Tags : `landing`, `projects`, `roi-config`, `site-content`.
- Publication / édition de projet, contenu ou ROI : `revalidateTag` + `revalidatePath('/')`.
- Endpoint `POST /api/revalidate` protégé par `REVALIDATE_SECRET` pour un déclenchement hors UI.
- `generateMetadata` : title, description, OpenGraph, canonical.
- Images : `next/image`, dimensions explicites pour limiter le CLS.
- Cibles : `LCP < 1.8s`, `CLS < 0.05`.
- `sitemap.xml` et `robots.txt` : `/` indexable, `/admin` disallow.

## 8. Sécurité

- Validation Zod de toutes les entrées serveur (leads, projets, contenu, ROI, settings, login).
- Rate limiting formulaire public : 5 soumissions / 15 minutes / IP. Au-delà : 429.
- Rate limiting login : 10 tentatives / 15 minutes / IP.
- CSRF : cookies SameSite + Server Actions Next.js.
- Headers : `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- Secrets uniquement en variables d'environnement ou en base pour le secret webhook, jamais exposés au client. L'UI settings masque le secret (placeholder `********` si déjà défini).
- Webhook sortant : POST JSON signé `X-Kortex-Signature: sha256=<hmac>` du body brut avec le secret HMAC. Timeout 5 s. Échec non bloquant pour le lead.
- Upload médias projets : images jpeg / png / webp, 2 Mo max, stockage `public/uploads` en V1.
- Export CSV leads : réservé `ADMIN` et `EDITOR`, échappement CSV, pas de formule tableur (`=`, `+`, `-`, `@` préfixés).
- Logs : pas d'email en clair dans les logs d'erreur publics ; l'audit log admin conserve l'acteur et l'action.

## 9. Webhook

Payload lead :

```json
{
  "event": "lead.created",
  "id": "cuid",
  "type": "AUDIT",
  "name": "…",
  "email": "…",
  "company": "…",
  "phone": "…",
  "message": "…",
  "createdAt": "ISO-8601"
}
```

Si le webhook est désactivé ou sans URL, aucun appel n'est émis.

## 10. Variables d'environnement

Voir `.env.example`. Obligatoires au runtime applicatif : `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`. Le seed admin exige `ADMIN_EMAIL` et `ADMIN_PASSWORD`.

## 11. Hors périmètre V1

- Multi-langue
- Inscription publique / OAuth
- Paiement
- Blog
- Chat temps réel
- Application mobile
- Stockage objet S3 / R2 (prévu ensuite)

## 12. Phasage d'implémentation

1. Specs et schéma BDD (présent document, Prisma, architecture, tests).
2. Design system et page client.
3. Auth et admin CRUD.
4. Simulateur ROI, leads, webhook, tests.
