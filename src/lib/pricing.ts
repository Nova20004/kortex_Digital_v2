import type { Locale } from "@/i18n/config";
import {
  convertFromEur,
  type Currency,
  currencies,
  currencyLabels,
  DEFAULT_CURRENCY,
  formatMoney,
  formatReferenceDate,
  RATES_REFERENCE_DATE,
  REFERENCE_RATES,
  roundPrice,
} from "@/lib/currency";

/**
 * Grille INDICATIVE de propositions Kortex Digital (montants HT en euros, "à partir de"), calibrée pour
 * le lancement de l'agence. Source unique : à ajuster ici. Aucun achat en ligne n'est proposé.
 */

export type Billing = "monthly" | "annual";
export type PlanId = "freelance" | "pme" | "entreprise";
export type ToolId = "crm" | "invoicing" | "inventory" | "projects" | "helpdesk" | "ipaas" | "esign";
export type ServiceId = "odoo" | "automation" | "agents";

/** Remise appliquée à l'engagement annuel. */
export const ANNUAL_DISCOUNT = 0.15;

export type Plan = {
  id: PlanId;
  /** Prix mensuel indicatif "à partir de", en euros (engagement mensuel). `null` : proposition après audit. */
  monthlyFrom: number | null;
  featured?: boolean;
};

export const plans: Plan[] = [
  { id: "freelance", monthlyFrom: 190 },
  { id: "pme", monthlyFrom: 490, featured: true },
  { id: "entreprise", monthlyFrom: null },
];

export function isPlanId(value: unknown): value is PlanId {
  return plans.some((plan) => plan.id === value);
}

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
      pitch: "Intégration au SI existant et agents IA multiples, chiffrés après un audit de cadrage.",
      features: [
        "Audit de cadrage avant tout chiffrage",
        "Architecture et intégrations SI (API, EDI)",
        "Odoo multi-sociétés, droits avancés",
        "Automatisations et agents IA selon le périmètre",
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
      pitch: "Integration with your existing IS and multiple AI agents, costed after a scoping audit.",
      features: [
        "Scoping audit before any quote",
        "Architecture and IS integrations (API, EDI)",
        "Multi-company Odoo, advanced permissions",
        "Automations and AI agents sized to your scope",
        "Team training and handover",
      ],
    },
  },
};

/** Prix mensuel affiché dans la devise choisie : conversion, remise annuelle, puis arrondi au pas de la devise. */
export function planMonthlyPrice(plan: Plan, billing: Billing, currency: Currency = DEFAULT_CURRENCY): number | null {
  if (plan.monthlyFrom === null) return null;
  const base = convertFromEur(plan.monthlyFrom, currency);
  return roundPrice(billing === "monthly" ? base : base * (1 - ANNUAL_DISCOUNT), currency);
}

/** Bornes du coût horaire chargé du calculateur, exprimées dans la devise choisie. */
export type HourlyCostBounds = { min: number; max: number; step: number; default: number };

export const hourlyCostBounds: Record<Currency, HourlyCostBounds> = {
  EUR: { min: 10, max: 80, step: 1, default: 30 },
  USD: { min: 10, max: 90, step: 1, default: 35 },
  MGA: { min: 5_000, max: 60_000, step: 1_000, default: 15_000 },
};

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

export const MAX_USERS = 500;

export function clampUsers(users: number): number {
  return Math.max(1, Math.min(MAX_USERS, Math.round(users)));
}

export function clampHourlyCost(hourlyCost: number, currency: Currency): number {
  return Math.max(0, Math.min(hourlyCostBounds[currency].max, hourlyCost));
}

/**
 * Estimation indicative de réduction des coûts (licences consolidées et temps récupéré).
 * `hourlyCost` et tous les montants retournés sont exprimés dans `currency` ; les coûts de marché en euros
 * sont convertis au taux de référence.
 */
export function computeSavings(input: SavingsInput, currency: Currency = DEFAULT_CURRENCY): SavingsResult {
  const users = clampUsers(input.users);
  const hourlyCost = clampHourlyCost(input.hourlyCost, currency);
  const selectedTools = tools.filter((tool) => input.tools.includes(tool.id));
  const selectedServices = services.filter((service) => input.services.includes(service.id));
  const rate = REFERENCE_RATES[currency];

  const currentMonthly = selectedTools.reduce((sum, tool) => sum + (tool.perUser * users + tool.flat) * rate, 0);
  const replacesBusinessApps = selectedTools.some((tool) => tool.id !== "ipaas");
  const replacesConnectors = selectedTools.some((tool) => tool.id === "ipaas");
  const targetMonthly =
    ((replacesBusinessApps ? TARGET_ODOO_PER_USER * users : 0) + (replacesConnectors ? TARGET_AUTOMATION_FLAT : 0)) *
    rate;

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

/** Montant arrondi à l'euro (raccourci de `formatMoney` en EUR). */
export function formatEuro(value: number, locale: Locale): string {
  return formatMoney(value, "EUR", locale);
}

/** Libellé de prix d'une formule : montant "à partir de" ou cadrage sur proposition après audit. */
export function formatPlanPrice(plan: Plan, billing: Billing, currency: Currency, locale: Locale): string {
  const price = planMonthlyPrice(plan, billing, currency);
  const fr = locale === "fr";
  if (price === null) return fr ? "sur proposition après audit" : "quoted after a scoping audit";
  return `${fr ? "à partir de" : "from"} ${formatMoney(price, currency, locale)}${fr ? " HT / mois" : " excl. VAT / month"}`;
}

/** Résumé texte transmis à la modale de proposition (message prérempli, modifiable par le visiteur). */
export function buildProposalSummary(
  locale: Locale,
  context: {
    planId?: PlanId;
    billing: Billing;
    currency?: Currency;
    input: SavingsInput;
    result?: SavingsResult;
  },
): string {
  const { planId, billing, input, result } = context;
  const currency = context.currency ?? DEFAULT_CURRENCY;
  const fr = locale === "fr";
  const lines: string[] = [fr ? "Demande de proposition (tarification indicative)" : "Proposal request (indicative pricing)"];
  if (planId) {
    const plan = plans.find((item) => item.id === planId);
    const billingLabel = billing === "annual" ? (fr ? "annuel" : "annual") : fr ? "mensuel" : "monthly";
    lines.push(
      `${fr ? "Formule" : "Plan"} : ${planCopy[locale][planId].name} (${billingLabel}${
        plan ? `, ${formatPlanPrice(plan, billing, currency, locale)}` : ""
      })`,
    );
  }
  lines.push(
    `${fr ? "Devise" : "Currency"} : ${currencyLabels[locale][currency]}${
      currency === "EUR"
        ? ""
        : fr
          ? ` (conversion indicative au taux de référence du ${formatReferenceDate(locale)}, à vérifier)`
          : ` (indicative conversion at the reference rate of ${formatReferenceDate(locale)}, to be checked)`
    }`,
  );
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
      `${fr ? "Économie estimée" : "Estimated savings"} : ${formatMoney(result.totalSavingsMonthly, currency, locale)} / ${
        fr ? "mois" : "month"
      } (${formatMoney(result.totalSavingsYearly, currency, locale)} / ${fr ? "an" : "year"})`,
    );
  }
  return lines.join("\n");
}

/** Cadrage tarifaire saisi sur /tarification, joint à une demande de proposition. */
export type ProposalInput = {
  planId?: PlanId;
  billing: Billing;
  currency: Currency;
  users: number;
  hourlyCost: number;
  tools: ToolId[];
  services: ServiceId[];
};

/** Proposition figée à l'envoi : prix et économies toujours recalculés, jamais repris du client. */
export type ProposalSnapshot = {
  planId: PlanId | null;
  billing: Billing;
  currency: Currency;
  rate: number;
  rateDate: string;
  monthlyPrice: number | null;
  users: number;
  hourlyCost: number;
  tools: ToolId[];
  services: ServiceId[];
  savingsMonthly: number | null;
  savingsYearly: number | null;
  hoursSavedMonthly: number | null;
};

export function buildProposalSnapshot(input: ProposalInput): ProposalSnapshot {
  const plan = input.planId ? plans.find((item) => item.id === input.planId) : undefined;
  const users = clampUsers(input.users);
  const hourlyCost = Math.round(clampHourlyCost(input.hourlyCost, input.currency));
  const toolIds = tools.filter((tool) => input.tools.includes(tool.id)).map((tool) => tool.id);
  const serviceIds = services.filter((service) => input.services.includes(service.id)).map((service) => service.id);
  const hasEstimate = toolIds.length > 0 || serviceIds.length > 0;
  const result = hasEstimate
    ? computeSavings({ tools: toolIds, services: serviceIds, users, hourlyCost }, input.currency)
    : null;
  return {
    planId: plan?.id ?? null,
    billing: input.billing,
    currency: input.currency,
    rate: REFERENCE_RATES[input.currency],
    rateDate: RATES_REFERENCE_DATE,
    monthlyPrice: plan ? planMonthlyPrice(plan, input.billing, input.currency) : null,
    users,
    hourlyCost,
    tools: toolIds,
    services: serviceIds,
    savingsMonthly: result ? Math.round(result.totalSavingsMonthly) : null,
    savingsYearly: result ? Math.round(result.totalSavingsYearly) : null,
    hoursSavedMonthly: result ? result.hoursSavedMonthly : null,
  };
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value));
}

export function parseProposalSnapshot(value: unknown): ProposalSnapshot | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const currency = record.currency;
  if (typeof currency !== "string" || !(currencies as readonly string[]).includes(currency)) return null;
  if (record.billing !== "annual" && record.billing !== "monthly") return null;
  if (record.planId !== null && !isPlanId(record.planId)) return null;
  if (!["rate", "users", "hourlyCost"].every((key) => typeof record[key] === "number")) return null;
  if (!["monthlyPrice", "savingsMonthly", "savingsYearly", "hoursSavedMonthly"].every((key) => isNullableNumber(record[key]))) {
    return null;
  }
  if (!Array.isArray(record.tools) || !Array.isArray(record.services)) return null;
  return {
    planId: record.planId as PlanId | null,
    billing: record.billing,
    currency: currency as Currency,
    rate: record.rate as number,
    rateDate: typeof record.rateDate === "string" ? record.rateDate : "",
    monthlyPrice: record.monthlyPrice as number | null,
    users: record.users as number,
    hourlyCost: record.hourlyCost as number,
    tools: record.tools.filter((id): id is ToolId => tools.some((tool) => tool.id === id)),
    services: record.services.filter((id): id is ServiceId => services.some((service) => service.id === id)),
    savingsMonthly: record.savingsMonthly as number | null,
    savingsYearly: record.savingsYearly as number | null,
    hoursSavedMonthly: record.hoursSavedMonthly as number | null,
  };
}
