import type { Locale } from "@/i18n/config";
import { defaultContentEn, defaultProjectsEn } from "@/lib/content-en";
import type { Testimonial } from "@/lib/testimonials";

export type ProjectCategory = "ODOO" | "N8N" | "AI";

export type ProjectMetric = {
  label: string;
  value: string;
};

export type LandingProject = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: ProjectCategory;
  metrics: ProjectMetric[];
  coverImage: string;
  sortOrder: number;
  publishedAt: string;
};

export type RoiSettings = {
  coefficient: number;
  weeksPerYear: number;
  minCollaborators: number;
  maxCollaborators: number;
  minHoursPerWeek: number;
  maxHoursPerWeek: number;
  defaultCollaborators: number;
  defaultHoursPerWeek: number;
};

export type LandingContent = {
  hero: {
    badge: string;
    titleLine1: string;
    titleLine2: string;
    subtitleBefore: string;
    subtitleHighlight: string;
    body: string;
    primaryCta: string;
    secondaryCta: string;
    annotation: string;
  };
  tiles: { title: string; text: string }[];
  beforeAfter: {
    title: string;
    beforeLabel: string;
    beforeValue: string;
    beforeText: string;
    afterLabel: string;
    afterValue: string;
    afterText: string;
  };
  pipeline: {
    title: string;
    steps: { title: string; text: string }[];
  };
  services: {
    title: string;
    cards: { title: string; text: string }[];
  };
  methodology: {
    title: string;
    steps: { code: string; title: string; text: string }[];
  };
  quote: {
    text: string;
    author: string;
    role: string;
  };
  principles: {
    subtitle?: string;
    title: string;
    items: { title: string; text: string }[];
  };
  footer: {
    tagline: string;
    legal: string;
  };
  seo: {
    title: string;
    description: string;
  };
};

export type LandingData = {
  content: LandingContent;
  roi: RoiSettings;
  projects: LandingProject[];
  /** Retours clients publiés ; repli sur la citation `content.quote` si aucun n'est publié. */
  testimonials: Testimonial[];
};

export const defaultRoi: RoiSettings = {
  coefficient: 0.6,
  weeksPerYear: 47,
  minCollaborators: 1,
  maxCollaborators: 50,
  minHoursPerWeek: 1,
  maxHoursPerWeek: 40,
  defaultCollaborators: 5,
  defaultHoursPerWeek: 8,
};

export const defaultContent: LandingContent = {
  hero: {
    badge: "Odoo ERP • n8n / Make • Agents IA B2B",
    titleLine1: "Pilotez votre entreprise sur",
    titleLine2: "pilote automatique",
    subtitleBefore: "Intégration Odoo ERP & automatisation IA, ",
    subtitleHighlight: "sans friction",
    body: "Nous connectons vos opérations sur Odoo ERP et automatisons vos flux critiques avec n8n, Make et l'IA, avec un interlocuteur senior dédié.",
    primaryCta: "Réserver un audit (20 min)",
    secondaryCta: "Voir les cas d'usage",
    annotation: "Zéro double saisie",
  },
  tiles: [
    { title: "CRM & ventes Odoo", text: "Pipeline commercial unifié, du premier contact à la commande." },
    { title: "Stocks & logistique", text: "Niveaux, réassorts et mouvements synchronisés en temps réel." },
    { title: "Facturation & compta", text: "Factures générées depuis les flux opérationnels, sans ressaisie." },
    { title: "n8n / Make", text: "Scénarios d'automatisation entre vos outils métier." },
    { title: "Agents IA B2B", text: "Assistants branchés sur vos données Odoo et vos règles internes." },
    { title: "Pilotage & reporting", text: "Indicateurs lisibles pour décider sans extraire de tableurs." },
  ],
  beforeAfter: {
    title: "Avant / Après",
    beforeLabel: "Avant",
    beforeValue: "12h perdues/semaine",
    beforeText: "Saisies multiples, exports manuels et relances dispersées entre les outils.",
    afterLabel: "Après",
    afterValue: "-85% d'erreurs",
    afterText: "Un flux unique de la commande à la facture, contrôlé et mesurable.",
  },
  pipeline: {
    title: "Pipeline d'automatisation",
    steps: [
      {
        title: "Commande Web/WhatsApp",
        text: "La demande arrive depuis le site, la messagerie ou un canal commercial.",
      },
      {
        title: "Traitement n8n/IA & stock",
        text: "Le scénario contrôle le stock, enrichit la fiche et prépare l'exécution.",
      },
      {
        title: "Facturation Odoo",
        text: "La facture et les écritures sont créées dans Odoo, sans double saisie.",
      },
    ],
  },
  services: {
    title: "Services",
    cards: [
      {
        title: "Intégration Odoo sur-mesure",
        text: "Paramétrage, modules et flux adaptés à votre organisation, sans usine à gaz.",
      },
      {
        title: "Automatisation n8n / Make",
        text: "Connexion de vos outils pour supprimer les tâches répétitives à faible valeur.",
      },
      {
        title: "Agents IA B2B",
        text: "Agents branchés sur vos processus pour qualifier, contrôler et assister les équipes.",
      },
      {
        title: "Modèle hybride Freelance + Agence",
        text: "Un interlocuteur senior dédié, avec la capacité d'une équipe quand le projet l'exige.",
      },
    ],
  },
  methodology: {
    title: "Méthode",
    steps: [
      { code: "01", title: "Audit", text: "Cartographie des flux, irritants et gains rapides." },
      { code: "02", title: "Cadrage", text: "Périmètre, priorités et architecture cible Odoo / n8n / IA." },
      { code: "03", title: "Déploiement", text: "Mise en place itérative, recette métier et mise en production." },
      { code: "04", title: "Formation & Support", text: "Prise en main des équipes et suivi après démarrage." },
    ],
  },
  quote: {
    text: "Nous avons arrêté de recopier les commandes d'un outil à l'autre. Odoo, le stock et la facture avancent enfin ensemble.",
    author: "Direction des opérations",
    role: "PME de distribution B2B",
  },
  principles: {
    title: "Principes",
    items: [
      {
        title: "Open source & modulaire",
        text: "Odoo et n8n restent ouverts, extensibles et compréhensibles par vos équipes.",
      },
      {
        title: "Zéro Lock-in",
        text: "Vos données et vos scénarios vous appartiennent. Vous pouvez internaliser ou changer de partenaire.",
      },
      {
        title: "ROI mesurable",
        text: "Chaque automatisation est reliée à un temps gagné ou à une erreur évitée.",
      },
    ],
  },
  footer: {
    tagline: "Intégration Odoo ERP, automatisation n8n / Make et agents IA B2B.",
    legal: "Kortex Digital. Tous droits réservés.",
  },
  seo: {
    title: "Kortex Digital — Odoo ERP, n8n et agents IA",
    description:
      "Intégration Odoo ERP et automatisation des flux critiques avec n8n, Make et l'IA. Diagnostic et audit pour PME B2B.",
  },
};

export const defaultProjects: LandingProject[] = [
  {
    id: "seed-odoo-negoce",
    title: "Négoce B2B : commandes et stocks dans Odoo",
    slug: "negoce-b2b-odoo",
    excerpt: "Centralisation du CRM, des stocks et de la facturation pour une équipe commerciale de 12 personnes.",
    category: "ODOO",
    metrics: [
      { label: "Temps de saisie", value: "-9 h / semaine" },
      { label: "Erreurs de stock", value: "-70%" },
    ],
    coverImage: "/images/projects/odoo-negoce.svg",
    sortOrder: 1,
    publishedAt: "2026-03-12T00:00:00.000Z",
  },
  {
    id: "seed-n8n-whatsapp",
    title: "Prise de commande WhatsApp vers n8n",
    slug: "whatsapp-n8n-commandes",
    excerpt: "Qualification automatique des demandes et création de devis sans copier-coller.",
    category: "N8N",
    metrics: [
      { label: "Délai de devis", value: "-60%" },
      { label: "Demandes traitées", value: "180 / mois" },
    ],
    coverImage: "/images/projects/n8n-whatsapp.svg",
    sortOrder: 2,
    publishedAt: "2026-05-04T00:00:00.000Z",
  },
  {
    id: "seed-odoo-atelier",
    title: "Atelier de production piloté dans Odoo",
    slug: "atelier-production-odoo",
    excerpt: "Ordres de fabrication, nomenclatures et suivi d'atelier alignés sur les ventes.",
    category: "ODOO",
    metrics: [
      { label: "Retards atelier", value: "-40%" },
      { label: "Visibilité OF", value: "Temps réel" },
    ],
    coverImage: "/images/projects/odoo-atelier.svg",
    sortOrder: 3,
    publishedAt: "2026-07-18T00:00:00.000Z",
  },
  {
    id: "seed-agents-support",
    title: "Agent IA de support branché sur Odoo",
    slug: "agent-ia-support-odoo",
    excerpt: "Réponses de premier niveau à partir des tickets, stocks et historiques clients.",
    category: "N8N",
    metrics: [
      { label: "Tickets N1 automatisés", value: "45%" },
      { label: "Temps de première réponse", value: "-50%" },
    ],
    coverImage: "/images/projects/n8n-agent.svg",
    sortOrder: 4,
    publishedAt: "2026-09-02T00:00:00.000Z",
  },
];

/** Contenu par défaut de chaque langue (repli si une clé `SiteContent` manque ou si la base est injoignable). */
export function getDefaultContent(locale: Locale): LandingContent {
  return locale === "en" ? defaultContentEn : defaultContent;
}

/** Projets de démonstration dans la langue demandée. */
export function getDefaultProjects(locale: Locale): LandingProject[] {
  if (locale !== "en") return defaultProjects;
  return defaultProjects.map((project) => ({ ...project, ...defaultProjectsEn[project.id] }));
}

export function isProjectMetric(value: unknown): value is ProjectMetric {
  if (!value || typeof value !== "object") return false;
  const metric = value as Record<string, unknown>;
  return typeof metric.label === "string" && typeof metric.value === "string";
}

export function parseMetrics(value: unknown): ProjectMetric[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isProjectMetric).slice(0, 4);
}
