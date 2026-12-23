import type { LandingContent, ProjectMetric } from "@/lib/content";

export const defaultContentEn: LandingContent = {
  hero: {
    badge: "Odoo ERP • n8n / Make • B2B AI agents",
    titleLine1: "Run your company on",
    titleLine2: "autopilot",
    subtitleBefore: "Odoo ERP integration & AI automation, ",
    subtitleHighlight: "without friction",
    body: "We connect your operations on Odoo ERP and automate your critical flows with n8n, Make and AI, with a dedicated senior point of contact.",
    primaryCta: "Book an audit (20 min)",
    secondaryCta: "See use cases",
    annotation: "Zero double entry",
  },
  tiles: [
    { title: "Odoo CRM & sales", text: "One sales pipeline, from first contact to order." },
    { title: "Inventory & logistics", text: "Stock levels, replenishment and moves synced in real time." },
    { title: "Invoicing & accounting", text: "Invoices generated from operational flows, without re-keying." },
    { title: "n8n / Make", text: "Automation scenarios between your business tools." },
    { title: "B2B AI agents", text: "Assistants connected to your Odoo data and internal rules." },
    { title: "Steering & reporting", text: "Clear indicators to decide without exporting spreadsheets." },
  ],
  beforeAfter: {
    title: "Before / After",
    beforeLabel: "Before",
    beforeValue: "12h lost/week",
    beforeText: "Multiple entries, manual exports and follow-ups scattered across tools.",
    afterLabel: "After",
    afterValue: "-85% errors",
    afterText: "One flow from order to invoice, controlled and measurable.",
  },
  pipeline: {
    title: "Automation pipeline",
    steps: [
      { title: "Web/WhatsApp order", text: "The request comes from the website, messaging or a sales channel." },
      { title: "n8n/AI processing & stock", text: "The scenario checks stock, enriches the record and prepares execution." },
      { title: "Odoo invoicing", text: "The invoice and entries are created in Odoo, without double entry." },
    ],
  },
  services: {
    title: "Services",
    cards: [
      { title: "Custom Odoo integration", text: "Configuration, modules and flows fitted to your organisation, without bloat." },
      { title: "n8n / Make automation", text: "Connecting your tools to remove repetitive, low-value tasks." },
      { title: "B2B AI agents", text: "Agents plugged into your processes to qualify, check and assist teams." },
      {
        title: "Hybrid Freelance + Agency model",
        text: "A dedicated senior point of contact, with the capacity of a team when the project needs it.",
      },
    ],
  },
  methodology: {
    title: "Method",
    steps: [
      { code: "01", title: "Audit", text: "Flow mapping, pain points and quick wins." },
      { code: "02", title: "Scoping", text: "Scope, priorities and target Odoo / n8n / AI architecture." },
      { code: "03", title: "Deployment", text: "Iterative rollout, business acceptance and go-live." },
      { code: "04", title: "Training & Support", text: "Team onboarding and follow-up after launch." },
    ],
  },
  quote: {
    text: "We stopped copying orders from one tool to another. Odoo, stock and invoicing finally move together.",
    author: "Head of operations",
    role: "B2B distribution SME",
  },
  principles: {
    title: "Principles",
    items: [
      { title: "Open source & modular", text: "Odoo and n8n stay open, extensible and understandable by your teams." },
      { title: "Zero lock-in", text: "Your data and scenarios belong to you. You can bring them in-house or change partner." },
      { title: "Measurable ROI", text: "Every automation is tied to time saved or an error avoided." },
    ],
  },
  footer: {
    tagline: "Odoo ERP integration, n8n / Make automation and B2B AI agents.",
    legal: "Kortex Digital. All rights reserved.",
  },
  seo: {
    title: "Kortex Digital — Odoo ERP, n8n and AI agents",
    description:
      "Odoo ERP integration and automation of critical flows with n8n, Make and AI. Diagnostic and audit for B2B SMEs.",
  },
};

/** Versions anglaises des projets de démonstration (repli si la base est injoignable). */
export const defaultProjectsEn: Record<string, { title: string; excerpt: string; metrics: ProjectMetric[] }> = {
  "seed-odoo-negoce": {
    title: "B2B trading: orders and stock in Odoo",
    excerpt: "CRM, stock and invoicing centralised for a 12-person sales team.",
    metrics: [
      { label: "Data entry time", value: "-9 h / week" },
      { label: "Stock errors", value: "-70%" },
    ],
  },
  "seed-n8n-whatsapp": {
    title: "WhatsApp order intake with n8n",
    excerpt: "Automatic request qualification and quote creation without copy-paste.",
    metrics: [
      { label: "Quote lead time", value: "-60%" },
      { label: "Requests handled", value: "180 / month" },
    ],
  },
  "seed-odoo-atelier": {
    title: "Production workshop run in Odoo",
    excerpt: "Manufacturing orders, bills of materials and shop-floor tracking aligned with sales.",
    metrics: [
      { label: "Workshop delays", value: "-40%" },
      { label: "MO visibility", value: "Real time" },
    ],
  },
  "seed-agents-support": {
    title: "AI support agent connected to Odoo",
    excerpt: "First-level answers from tickets, stock and customer history.",
    metrics: [
      { label: "L1 tickets automated", value: "45%" },
      { label: "First response time", value: "-50%" },
    ],
  },
};

/** Clés de seed des projets par slug, pour retrouver la traduction d'un projet de démonstration en base. */
export const defaultProjectSlugsEn: Record<string, string> = {
  "negoce-b2b-odoo": "seed-odoo-negoce",
  "whatsapp-n8n-commandes": "seed-n8n-whatsapp",
  "atelier-production-odoo": "seed-odoo-atelier",
  "agent-ia-support-odoo": "seed-agents-support",
};
