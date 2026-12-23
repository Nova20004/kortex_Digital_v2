import { describe, expect, it } from "vitest";
import {
  conversionNotice,
  convertFromEur,
  formatMoney,
  formatReferenceDate,
  RATES_REFERENCE_DATE,
  REFERENCE_RATES,
} from "@/lib/currency";
import {
  buildProposalSnapshot,
  buildProposalSummary,
  computeSavings,
  formatEuro,
  formatPlanPrice,
  hourlyCostBounds,
  parseProposalSnapshot,
  planMonthlyPrice,
  plans,
  TARGET_AUTOMATION_FLAT,
  TARGET_ODOO_PER_USER,
} from "@/lib/pricing";

const plan = (id: string) => plans.find((item) => item.id === id)!;

describe("formules indicatives (tarifs de lancement)", () => {
  it("mensuel : prix de base ; annuel : remise de 15 % arrondie à la dizaine", () => {
    expect(planMonthlyPrice(plan("freelance"), "monthly")).toBe(190);
    expect(planMonthlyPrice(plan("freelance"), "annual")).toBe(160);
    expect(planMonthlyPrice(plan("pme"), "monthly")).toBe(490);
    expect(planMonthlyPrice(plan("pme"), "annual")).toBe(420);
  });

  it("Sur-mesure est cadré en proposition après audit, sans prix affiché", () => {
    expect(planMonthlyPrice(plan("entreprise"), "monthly")).toBeNull();
    expect(formatPlanPrice(plan("entreprise"), "annual", "EUR", "fr")).toBe("sur proposition après audit");
    expect(formatPlanPrice(plan("entreprise"), "annual", "USD", "en")).toBe("quoted after a scoping audit");
  });

  it("convertit au taux de référence puis arrondit au pas de la devise", () => {
    expect(planMonthlyPrice(plan("pme"), "monthly", "USD")).toBe(570);
    expect(planMonthlyPrice(plan("pme"), "annual", "USD")).toBe(490);
    expect(planMonthlyPrice(plan("pme"), "monthly", "MGA")).toBe(2_550_000);
    expect(planMonthlyPrice(plan("pme"), "annual", "MGA")).toBe(2_170_000);
    expect(planMonthlyPrice(plan("freelance"), "monthly", "MGA")).toBe(990_000);
    expect(convertFromEur(100, "EUR")).toBe(100);
  });
});

describe("devises d'affichage", () => {
  it("formatage déterministe EUR / USD avec symboles standards", () => {
    expect(formatEuro(12345, "fr")).toBe("12\u202f345\u00a0€");
    expect(formatEuro(12345, "en")).toBe("€12,345");
    expect(formatMoney(12345, "USD", "fr")).toBe("12\u202f345\u00a0$");
    expect(formatMoney(12345, "USD", "en")).toBe("$12,345");
  });

  it("ariary en entiers lisibles", () => {
    expect(formatMoney(2_548_000.4, "MGA", "fr")).toBe("2\u202f548\u202f000\u00a0Ar");
    expect(formatMoney(2_548_000, "MGA", "en")).toBe("2,548,000\u00a0Ar");
  });

  it("mention de conversion indicative datée, absente pour l'euro", () => {
    expect(conversionNotice("EUR", "fr")).toBeNull();
    const notice = conversionNotice("MGA", "fr")!;
    expect(notice).toContain("Conversion indicative (taux de référence à vérifier)");
    expect(notice).toContain(formatReferenceDate("fr"));
    expect(notice).toContain("1 € = 5\u202f200 Ar");
    expect(conversionNotice("USD", "en")).toContain(`Indicative conversion (reference rate to be checked)`);
    expect(conversionNotice("USD", "en")).toContain(RATES_REFERENCE_DATE);
  });

  it("bornes du coût horaire cohérentes avec chaque devise", () => {
    for (const bounds of Object.values(hourlyCostBounds)) {
      expect(bounds.min).toBeLessThan(bounds.default);
      expect(bounds.default).toBeLessThan(bounds.max);
      expect((bounds.default - bounds.min) % bounds.step).toBe(0);
    }
    expect(hourlyCostBounds.MGA.default).toBeGreaterThan(hourlyCostBounds.EUR.max);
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

  it("exprime coûts et gains dans la devise choisie", () => {
    const usd = computeSavings({ tools: ["crm"], services: ["automation"], users: 10, hourlyCost: 35 }, "USD");
    expect(usd.currentMonthly).toBeCloseTo(45 * 10 * REFERENCE_RATES.USD, 2);
    expect(usd.timeValueMonthly).toBe(2 * 10 * 35);
    const mga = computeSavings({ tools: [], services: ["agents"], users: 2, hourlyCost: 1_000_000 }, "MGA");
    expect(mga.timeValueMonthly).toBe(2 * hourlyCostBounds.MGA.max);
  });

  it("n'affiche jamais d'économie négative et borne les entrées", () => {
    const result = computeSavings({ tools: ["projects"], services: [], users: 0, hourlyCost: -10 });
    expect(result.licenceSavingsMonthly).toBe(0);
    expect(result.licenceReductionPercent).toBe(0);
    expect(computeSavings({ tools: ["crm"], services: [], users: 10_000, hourlyCost: 35 }).currentMonthly).toBe(45 * 500);
  });
});

describe("résumé et snapshot de proposition", () => {
  const input = { tools: ["crm" as const], services: ["odoo" as const], users: 8, hourlyCost: 35 };

  it("résumé transmis à la modale de proposition, avec la devise, sans parcours d'achat", () => {
    const summary = buildProposalSummary("fr", { planId: "pme", billing: "annual", input, result: computeSavings(input) });
    expect(summary).toContain("Formule : Croissance (annuel, à partir de 420\u00a0€ HT / mois)");
    expect(summary).toContain("Devise : Euro (EUR)");
    expect(summary).toContain("Utilisateurs : 8");
    expect(summary).toContain("Outils actuels : CRM commercial");
    expect(summary).toContain("Économie estimée");
    expect(summary.toLowerCase()).not.toContain("acheter");
    expect(buildProposalSummary("en", { billing: "monthly", input })).toContain("Proposal request (indicative pricing)");
  });

  it("résumé en ariary : prix converti et conversion signalée comme indicative", () => {
    const summary = buildProposalSummary("fr", { planId: "freelance", billing: "monthly", currency: "MGA", input });
    expect(summary).toContain("à partir de 990\u202f000\u00a0Ar HT / mois");
    expect(summary).toContain("Devise : Ariary (MGA) (conversion indicative au taux de référence du");
    const custom = buildProposalSummary("en", { planId: "entreprise", billing: "annual", currency: "USD", input });
    expect(custom).toContain("Plan : Tailored (annual, quoted after a scoping audit)");
  });

  it("snapshot recalculé et borné, relu à l'identique", () => {
    const snapshot = buildProposalSnapshot({
      planId: "pme",
      billing: "annual",
      currency: "USD",
      users: 9_999,
      hourlyCost: 5_000,
      tools: ["crm"],
      services: ["automation"],
    });
    expect(snapshot.monthlyPrice).toBe(490);
    expect(snapshot.users).toBe(500);
    expect(snapshot.hourlyCost).toBe(hourlyCostBounds.USD.max);
    expect(snapshot.rate).toBe(REFERENCE_RATES.USD);
    expect(snapshot.rateDate).toBe(RATES_REFERENCE_DATE);
    expect(Math.abs((snapshot.savingsYearly ?? 0) - (snapshot.savingsMonthly ?? 0) * 12)).toBeLessThanOrEqual(6);
    expect(parseProposalSnapshot(JSON.parse(JSON.stringify(snapshot)))).toEqual(snapshot);
  });

  it("snapshot sans formule ni sélection : pas d'estimation inventée", () => {
    const snapshot = buildProposalSnapshot({
      billing: "monthly",
      currency: "EUR",
      users: 3,
      hourlyCost: 30,
      tools: [],
      services: [],
    });
    expect(snapshot.planId).toBeNull();
    expect(snapshot.monthlyPrice).toBeNull();
    expect(snapshot.savingsMonthly).toBeNull();
    expect(parseProposalSnapshot({ ...snapshot, currency: "GBP" })).toBeNull();
  });
});
