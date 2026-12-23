import type { Locale } from "@/i18n/config";
import type { ProposalInput } from "@/lib/pricing";

/**
 * Intentions d'ouverture de la modale de contact. L'API ne connaît que DIAGNOSTIC et AUDIT (champ `type`) :
 * une demande de proposition ou de partenariat est envoyée comme DIAGNOSTIC et se distingue par son bouton
 * source (`sourceCta`) et, pour une proposition, par le cadrage tarifaire joint.
 */
export const leadIntents = ["DIAGNOSTIC", "AUDIT", "PROPOSAL", "PARTNER"] as const;
export type LeadIntent = (typeof leadIntents)[number];
export type LeadApiType = "DIAGNOSTIC" | "AUDIT";

/** Saisie du simulateur ROI ; le serveur recalcule l'estimation à partir de ces deux valeurs. */
export type RoiInput = { collaborators: number; hoursPerWeek: number };

export function leadApiType(intent: LeadIntent): LeadApiType {
  return intent === "AUDIT" ? "AUDIT" : "DIAGNOSTIC";
}

/** Le simulateur ROI de la landing n'est joint qu'aux demandes de diagnostic ou d'audit. */
export function acceptsRoi(intent: LeadIntent): boolean {
  return intent === "DIAGNOSTIC" || intent === "AUDIT";
}

export type Headline = { before: string; highlight: string; after: string };

export type IntentCopy = {
  title: string;
  headline: Headline;
  introStrong: string;
  introText: string;
  bullets: string[];
  sentTitle: string;
  sentFollowUp: (email: string) => string;
  submit: string;
};

const frFollowUp = (email: string, suffix = "") =>
  `Nous revenons vers vous${email ? ` à ${email}` : ""} sous 24 h ouvrées${suffix}.`;
const enFollowUp = (email: string, suffix = "") =>
  `We will get back to you${email ? ` at ${email}` : ""} within 24 business hours${suffix}.`;

export const intentCopy: Record<Locale, Record<LeadIntent, IntentCopy>> = {
  fr: {
    DIAGNOSTIC: {
      title: "Diagnostic gratuit",
      headline: { before: "Encouragez la ", highlight: "collaboration", after: " pour gagner en efficacité" },
      introStrong: "Impliquez vos équipes.",
      introText:
        "Identifiez vos flux Odoo, vos automatisations n8n / Make et vos agents IA pour éliminer les doubles saisies à partir d'un plan clair.",
      bullets: [
        "Audit Odoo ERP, stocks, devis & facturation",
        "Workflows n8n / Make & WhatsApp connectés",
        "Réponse sous 24 h ouvrées, sans engagement",
      ],
      sentTitle: "Merci, votre demande est envoyée.",
      sentFollowUp: (email) => frFollowUp(email),
      submit: "Envoyer la demande",
    },
    AUDIT: {
      title: "Réserver un audit (20 min)",
      headline: { before: "Cadrage ", highlight: "express", after: " en 20 min" },
      introStrong: "Impliquez vos équipes.",
      introText:
        "Identifiez vos flux Odoo, vos automatisations n8n / Make et vos agents IA pour éliminer les doubles saisies à partir d'un plan clair.",
      bullets: [
        "Audit Odoo ERP, stocks, devis & facturation",
        "Workflows n8n / Make & WhatsApp connectés",
        "Réponse sous 24 h ouvrées, sans engagement",
      ],
      sentTitle: "Merci, votre demande est envoyée.",
      sentFollowUp: (email) => frFollowUp(email),
      submit: "Envoyer la demande",
    },
    PROPOSAL: {
      title: "Demander une proposition",
      headline: { before: "Une proposition ", highlight: "chiffrée", after: ", cadrée avec vous" },
      introStrong: "Aucun achat en ligne.",
      introText:
        "Nous validons ensemble le périmètre, les intégrations et le calendrier avant de vous adresser une proposition écrite, hors taxes.",
      bullets: [
        "Échange de cadrage avant tout chiffrage",
        "Proposition écrite, hors taxes",
        "Tarifs indicatifs, hors taxes, aucune vente en ligne",
      ],
      sentTitle: "Merci, votre demande de proposition est envoyée.",
      sentFollowUp: (email) => frFollowUp(email, " pour cadrer le périmètre avant tout chiffrage"),
      submit: "Demander ma proposition",
    },
    PARTNER: {
      title: "Devenir partenaire",
      headline: { before: "Associez-vous à ", highlight: "Kortex", after: " sur vos projets" },
      introStrong: "Intégrateurs, agences, freelances.",
      introText:
        "Présentez votre activité et vos projets Odoo, n8n ou IA : nous étudions ensemble un cadre de collaboration adapté.",
      bullets: [
        "Projets Odoo, n8n / Make et agents IA",
        "Cadre de collaboration défini ensemble",
        "Réponse sous 24 h ouvrées, sans engagement",
      ],
      sentTitle: "Merci, votre demande de partenariat est envoyée.",
      sentFollowUp: (email) => frFollowUp(email),
      submit: "Envoyer ma candidature",
    },
  },
  en: {
    DIAGNOSTIC: {
      title: "Free assessment",
      headline: { before: "Encourage ", highlight: "collaboration", after: " to boost efficiency" },
      introStrong: "Get your teams on board.",
      introText:
        "Map your Odoo flows, n8n / Make automations and AI agents to eliminate duplicate data entry, starting from a clear plan.",
      bullets: [
        "Odoo ERP audit: inventory, quotes & invoicing",
        "Connected n8n / Make & WhatsApp workflows",
        "Reply within 24 business hours, no commitment",
      ],
      sentTitle: "Thank you, your request has been sent.",
      sentFollowUp: (email) => enFollowUp(email),
      submit: "Send request",
    },
    AUDIT: {
      title: "Book an audit (20 min)",
      headline: { before: "", highlight: "Express", after: " scoping call in 20 min" },
      introStrong: "Get your teams on board.",
      introText:
        "Map your Odoo flows, n8n / Make automations and AI agents to eliminate duplicate data entry, starting from a clear plan.",
      bullets: [
        "Odoo ERP audit: inventory, quotes & invoicing",
        "Connected n8n / Make & WhatsApp workflows",
        "Reply within 24 business hours, no commitment",
      ],
      sentTitle: "Thank you, your request has been sent.",
      sentFollowUp: (email) => enFollowUp(email),
      submit: "Send request",
    },
    PROPOSAL: {
      title: "Request a proposal",
      headline: { before: "A ", highlight: "costed", after: " proposal, scoped with you" },
      introStrong: "No online purchase.",
      introText:
        "We agree on the scope, integrations and timeline together before sending you a written proposal, excluding VAT.",
      bullets: [
        "Scoping call before any quote",
        "Written proposal, excluding VAT",
        "Indicative pricing, excluding VAT, no online sales",
      ],
      sentTitle: "Thank you, your proposal request has been sent.",
      sentFollowUp: (email) => enFollowUp(email, " to scope the project before any quote"),
      submit: "Request my proposal",
    },
    PARTNER: {
      title: "Become a partner",
      headline: { before: "Team up with ", highlight: "Kortex", after: " on your projects" },
      introStrong: "Integrators, agencies, freelancers.",
      introText:
        "Tell us about your business and your Odoo, n8n or AI projects: we will work out a suitable collaboration framework together.",
      bullets: [
        "Odoo, n8n / Make and AI agent projects",
        "Collaboration framework defined together",
        "Reply within 24 business hours, no commitment",
      ],
      sentTitle: "Thank you, your partnership request has been sent.",
      sentFollowUp: (email) => enFollowUp(email),
      submit: "Send my application",
    },
  },
};

export type LeadDraft = {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  message?: string;
  consent?: boolean;
};

export type LeadRequestContext = {
  sourcePath: string;
  sourceCta?: string;
  locale: Locale;
  roi: RoiInput | null;
  proposal?: ProposalInput | null;
};

const CTA_PATTERN = /^[a-z0-9:-]{1,40}$/;

/** Corps envoyé à POST /api/leads : même contrat pour toutes les intentions. */
export function buildLeadRequestBody(intent: LeadIntent, draft: LeadDraft, website: string, context: LeadRequestContext) {
  const proposal = intent === "PROPOSAL" ? context.proposal : null;
  return {
    name: draft.name,
    email: draft.email,
    company: draft.company,
    phone: draft.phone || undefined,
    message: draft.message || undefined,
    type: leadApiType(intent),
    consent: draft.consent === true,
    website,
    sourcePath: context.sourcePath,
    sourceCta: context.sourceCta && CTA_PATTERN.test(context.sourceCta) ? context.sourceCta : undefined,
    locale: context.locale,
    roi: acceptsRoi(intent) && context.roi ? context.roi : undefined,
    currency: proposal ? proposal.currency : undefined,
    proposal: proposal
      ? {
          planId: proposal.planId,
          billing: proposal.billing,
          users: proposal.users,
          hourlyCost: proposal.hourlyCost,
          tools: proposal.tools,
          services: proposal.services,
        }
      : undefined,
  };
}
