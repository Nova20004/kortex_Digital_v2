import { describe, expect, it } from "vitest";
import {
  buildProposalSummary,
  computeSavings,
  formatEuro,
  planMonthlyPrice,
  plans,
  TARGET_AUTOMATION_FLAT,
  TARGET_ODOO_PER_USER,
} from "@/lib/pricing";

const plan = (id: string) => plans.find((item) => item.id === id)!;

describe("formules indicatives", () => {
  it("mensuel : prix de base ; annuel : remise de 15 % arrondie à la dizaine", () => {
    expect(planMonthlyPrice(plan("pme"), "monthly")).toBe(890);
    expect(planMonthlyPrice(plan("pme"), "annual")).toBe(760);
    expect(planMonthlyPrice(plan("freelance"), "annual")).toBe(250);
  });

  it("formatage déterministe des montants", () => {
    expect(formatEuro(12345, "fr")).toBe("12\u202f345\u00a0€");
    expect(formatEuro(12345, "en")).toBe("€12,345");
  });
});

describe("calculateur de réduction des coûts", () => {
  it("consolide les licences par utilisateur vers Odoo et le connecteur vers n8n", () => {
    const result = computeSavings({ tools: ["crm", "invoicing", "ipaas"], services: [], users: 10, hourlyCost: 35 });
    expect(result.currentMonthly).toBe(45 * 10 + 25 * 10 + 70);
    expect(result.targetMonthly).toBe(TARGET_ODOO_PER_USER * 10 + TARGET_AUTOMATION_FLAT);
    expect(result.licenceSavingsMonthly).toBeCloseTo(770 - 269, 2);
    expect(result.licenceReductionPercent).toBe(65);
    expect(result.hoursSavedMonthly).toBe(0);
  });

  it("valorise le temps récupéré selon les services, les utilisateurs et le coût horaire", () => {
    const result = computeSavings({ tools: [], services: ["automation", "agents"], users: 4, hourlyCost: 50 });
    expect(result.currentMonthly).toBe(0);
    expect(result.targetMonthly).toBe(0);
    expect(result.hoursSavedMonthly).toBe((2 + 1) * 4);
    expect(result.timeValueMonthly).toBe(12 * 50);
    expect(result.totalSavingsYearly).toBe(600 * 12);
  });

  it("n'affiche jamais d'économie négative et borne les entrées", () => {
    const result = computeSavings({ tools: ["projects"], services: [], users: 0, hourlyCost: -10 });
    expect(result.licenceSavingsMonthly).toBe(0);
    expect(result.licenceReductionPercent).toBe(0);
    expect(computeSavings({ tools: ["crm"], services: [], users: 10_000, hourlyCost: 35 }).currentMonthly).toBe(45 * 500);
  });

  it("résumé transmis au formulaire de diagnostic, sans parcours d'achat", () => {
    const input = { tools: ["crm" as const], services: ["odoo" as const], users: 8, hourlyCost: 35 };
    const summary = buildProposalSummary("fr", { planId: "pme", billing: "annual", input, result: computeSavings(input) });
    expect(summary).toContain("Formule : Croissance (annuel, à partir de 760\u00a0€ HT / mois)");
    expect(summary).toContain("Utilisateurs : 8");
    expect(summary).toContain("Outils actuels : CRM commercial");
    expect(summary).toContain("Économie estimée");
    expect(summary.toLowerCase()).not.toContain("acheter");
    expect(buildProposalSummary("en", { billing: "monthly", input })).toContain("Proposal request (indicative pricing)");
  });
});
