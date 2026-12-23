import type { Locale } from "@/i18n/config";
import { formatNumber } from "@/lib/motion";

/**
 * Grille INDICATIVE de propositions Kortex Digital (montants HT, "à partir de").
 * Source unique : à ajuster ici (ou via l'admin dans un lot ultérieur). Aucun achat en ligne n'est proposé.
 */

export type Billing = "monthly" | "annual";
export type PlanId = "freelance" | "pme" | "entreprise";
export type ToolId = "crm" | "invoicing" | "inventory" | "projects" | "helpdesk" | "ipaas" | "esign";
export type ServiceId = "odoo" | "automation" | "agents";

/** Remise appliquée à l'engagement annuel. */
export const ANNUAL_DISCOUNT = 0.15;

export type Plan = {
  id: PlanId;
  /** Prix mensuel indicatif "à partir de" (engagement mensuel). `null` : sur devis uniquement. */
  monthlyFrom: number | null;
  featured?: boolean;
};

export const plans: Plan[] = [
  { id: "freelance", monthlyFrom: 290 },
  { id: "pme", monthlyFrom: 890, featured: true },
  { id: "entreprise", monthlyFrom: 2400 },
];

export type PlanCopy = { name: string; audience: string; pitch: string; features: string[] };

export const planCopy: Record<Locale, Record<PlanId, PlanCopy>> = {
  fr: {
    freelance: {
      name: "Essentiel",
      audience: "Freelances et indépendants",
      pitch: "Un socle Odoo simple et vos premières automatisations, sans surdimensionner.",
      features: [
        "Audit express de vos flux (20 min)",
        "Odoo CRM, devis et facturation",
        "1 scénario n8n / Make inclus",
        "Support par e-mail",
      ],
    },
    pme: {
      name: "Croissance",
      audience: "PME de 5 à 50 personnes",
      pitch: "Ventes, stock et facturation reliés, avec un interlocuteur senior dédié.",
      features: [
        "Cadrage et architecture cible",
        "Odoo multi-modules (ventes, stock, compta)",
        "Jusqu'à 5 scénarios n8n / Make",
        "1 agent IA B2B connecté à Odoo",
        "Point mensuel et support prioritaire",
      ],
    },
    entreprise: {
      name: "Sur-mesure",
      audience: "Entreprises et multi-sites",
      pitch: "Intégration au SI existant, agents IA multiples et engagement de service.",
      features: [
        "Architecture et intégrations SI (API, EDI)",
        "Odoo multi-sociétés, droits avancés",
        "Automatisations et agents IA illimités",
        "Engagement de service (SLA)",
        "Formation des équipes et passation",
      ],
    },
  },
  en: {
    freelance: {
      name: "Essential",
      audience: "Freelancers and sole traders",
      pitch: "A simple Odoo foundation and your first automations, without over-engineering.",
      features: [
        "Express audit of your flows (20 min)",
        "Odoo CRM, quotes and invoicing",
        "1 n8n / Make scenario included",
        "Email support",
      ],
    },
    pme: {
      name: "Growth",
      audience: "SMEs of 5 to 50 people",
      pitch: "Sales, stock and invoicing connected, with a dedicated senior point of contact.",
      features: [
        "Scoping and target architecture",
        "Multi-module Odoo (sales, stock, accounting)",
        "Up to 5 n8n / Make scenarios",
        "1 B2B AI agent connected to Odoo",
        "Monthly review and priority support",
      ],
    },
    entreprise: {
      name: "Tailored",
      audience: "Enterprises and multi-site companies",
      pitch: "Integration with your existing IS, multiple AI agents and a service commitment.",
      features: [
        "Architecture and IS integrations (API, EDI)",
        "Multi-company Odoo, advanced permissions",
        "Unlimited automations and AI agents",
        "Service level agreement (SLA)",
        "Team training and handover",
      ],
    },
  },
};

/** Prix mensuel affiché pour une formule : remise annuelle appliquée et arrondie à la dizaine. */
export function planMonthlyPrice(plan: Plan, billing: Billing): number | null {
  if (plan.monthlyFrom === null) return null;
  if (billing === "monthly") return plan.monthlyFrom;
  return Math.round((plan.monthlyFrom * (1 - ANNUAL_DISCOUNT)) / 10) * 10;
}

/** Outils SaaS que la plateforme Odoo + n8n peut remplacer, avec un coût moyen de marché indicatif. */
export type Tool = { id: ToolId; perUser: number; flat: number };

export const tools: Tool[] = [
  { id: "crm", perUser: 45, flat: 0 },
  { id: "invoicing", perUser: 25, flat: 0 },
  { id: "inventory", perUser: 30, flat: 0 },
  { id: "projects", perUser: 12, flat: 0 },
  { id: "helpdesk", perUser: 20, flat: 0 },
  { id: "ipaas", perUser: 0, flat: 70 },
  { id: "esign", perUser: 15, flat: 0 },
];

export const toolLabels: Record<Locale, Record<ToolId, string>> = {
  fr: {
    crm: "CRM commercial",
    invoicing: "Facturation et devis",
    inventory: "Gestion de stock",
    projects: "Gestion de projets",
    helpdesk: "Support client (helpdesk)",
    ipaas: "Connecteurs no-code (type Zapier)",
    esign: "Signature électronique",
  },
  en: {
    crm: "Sales CRM",
    invoicing: "Invoicing and quotes",
    inventory: "Inventory management",
    projects: "Project management",
    helpdesk: "Customer support (helpdesk)",
    ipaas: "No-code connectors (Zapier-like)",
    esign: "Electronic signature",
  },
};

/** Services Kortex Digital et temps récupéré estimé par utilisateur et par mois. */
export type Service = { id: ServiceId; hoursPerUser: number };

export const services: Service[] = [
  { id: "odoo", hoursPerUser: 1.5 },
  { id: "automation", hoursPerUser: 2 },
  { id: "agents", hoursPerUser: 1 },
];

export const serviceLabels: Record<Locale, Record<ServiceId, string>> = {
  fr: { odoo: "Intégration Odoo ERP", automation: "Automatisation n8n / Make", agents: "Agents IA B2B" },
  en: { odoo: "Odoo ERP integration", automation: "n8n / Make automation", agents: "B2B AI agents" },
};

/** Coût cible indicatif : licence Odoo par utilisateur et hébergement n8n forfaitaire. */
export const TARGET_ODOO_PER_USER = 24.9;
export const TARGET_AUTOMATION_FLAT = 20;

export type SavingsInput = {
  tools: ToolId[];
  services: ServiceId[];
  users: number;
  hourlyCost: number;
};

export type SavingsResult = {
  currentMonthly: number;
  targetMonthly: number;
  licenceSavingsMonthly: number;
  /** Part des coûts logiciels actuels économisée, de 0 à 100. */
  licenceReductionPercent: number;
  hoursSavedMonthly: number;
  timeValueMonthly: number;
  totalSavingsMonthly: number;
  totalSavingsYearly: number;
};

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Estimation indicative de réduction des coûts (licences consolidées et temps récupéré). */
export function computeSavings(input: SavingsInput): SavingsResult {
  const users = Math.max(1, Math.min(500, Math.round(input.users)));
  const hourlyCost = Math.max(0, Math.min(500, input.hourlyCost));
  const selectedTools = tools.filter((tool) => input.tools.includes(tool.id));
  const selectedServices = services.filter((service) => input.services.includes(service.id));

  const currentMonthly = selectedTools.reduce((sum, tool) => sum + tool.perUser * users + tool.flat, 0);
  const replacesBusinessApps = selectedTools.some((tool) => tool.id !== "ipaas");
  const replacesConnectors = selectedTools.some((tool) => tool.id === "ipaas");
  const targetMonthly =
    (replacesBusinessApps ? TARGET_ODOO_PER_USER * users : 0) + (replacesConnectors ? TARGET_AUTOMATION_FLAT : 0);

  const licenceSavingsMonthly = Math.max(0, currentMonthly - targetMonthly);
  const licenceReductionPercent = currentMonthly > 0 ? Math.round((licenceSavingsMonthly / currentMonthly) * 100) : 0;
  const hoursSavedMonthly = selectedServices.reduce((sum, service) => sum + service.hoursPerUser * users, 0);
  const timeValueMonthly = hoursSavedMonthly * hourlyCost;
  const totalSavingsMonthly = licenceSavingsMonthly + timeValueMonthly;

  return {
    currentMonthly: round2(currentMonthly),
    targetMonthly: round2(targetMonthly),
    licenceSavingsMonthly: round2(licenceSavingsMonthly),
    licenceReductionPercent,
    hoursSavedMonthly: round2(hoursSavedMonthly),
    timeValueMonthly: round2(timeValueMonthly),
    totalSavingsMonthly: round2(totalSavingsMonthly),
    totalSavingsYearly: round2(totalSavingsMonthly * 12),
  };
}

/** Montant arrondi à l'euro, formaté de façon déterministe (identique serveur / client, sans dépendre d'ICU). */
export function formatEuro(value: number, locale: Locale): string {
  const amount = formatNumber(Math.round(value), 0, locale);
  return locale === "fr" ? `${amount}\u00a0€` : `€${amount}`;
}

/** Résumé texte transmis à la modale de diagnostic (message prérempli, modifiable par le visiteur). */
export function buildProposalSummary(
  locale: Locale,
  context: { planId?: PlanId; billing: Billing; input: SavingsInput; result?: SavingsResult },
): string {
  const { planId, billing, input, result } = context;
  const fr = locale === "fr";
  const lines: string[] = [fr ? "Demande de proposition (tarification indicative)" : "Proposal request (indicative pricing)"];
  if (planId) {
    const plan = plans.find((item) => item.id === planId);
    const price = plan ? planMonthlyPrice(plan, billing) : null;
    const billingLabel = billing === "annual" ? (fr ? "annuel" : "annual") : fr ? "mensuel" : "monthly";
    lines.push(
      `${fr ? "Formule" : "Plan"} : ${planCopy[locale][planId].name} (${billingLabel}${
        price !== null ? `, ${fr ? "à partir de" : "from"} ${formatEuro(price, locale)}${fr ? " HT / mois" : " excl. VAT / month"}` : ""
      })`,
    );
  }
  lines.push(`${fr ? "Utilisateurs" : "Users"} : ${input.users}`);
  if (input.tools.length > 0) {
    lines.push(`${fr ? "Outils actuels" : "Current tools"} : ${input.tools.map((id) => toolLabels[locale][id]).join(", ")}`);
  }
  if (input.services.length > 0) {
    lines.push(
      `${fr ? "Services souhaités" : "Services wanted"} : ${input.services.map((id) => serviceLabels[locale][id]).join(", ")}`,
    );
  }
  if (result) {
    lines.push(
      `${fr ? "Économie estimée" : "Estimated savings"} : ${formatEuro(result.totalSavingsMonthly, locale)} / ${
        fr ? "mois" : "month"
      } (${formatEuro(result.totalSavingsYearly, locale)} / ${fr ? "an" : "year"})`,
    );
  }
  return lines.join("\n");
}
