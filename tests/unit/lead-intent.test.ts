import { describe, expect, it } from "vitest";
import { acceptsRoi, buildLeadRequestBody, intentCopy, leadApiType, leadIntents } from "@/lib/lead-intent";
import type { ProposalInput } from "@/lib/pricing";

const draft = { name: "Jeanne Test", email: "jeanne@example.invalid", company: "Test SARL", consent: true };
const proposal: ProposalInput = {
  planId: "pme",
  billing: "annual",
  currency: "MGA",
  users: 12,
  hourlyCost: 15_000,
  tools: ["crm", "ipaas"],
  services: ["odoo"],
};
const context = {
  sourcePath: "/tarification",
  sourceCta: "pricing:pme",
  locale: "fr" as const,
  roi: { collaborators: 20, hoursPerWeek: 6 },
  proposal,
};

describe("textes de la modale selon l'intention", () => {
  it("proposition et partenariat ne reprennent ni le titre ni l'accroche du diagnostic", () => {
    for (const locale of ["fr", "en"] as const) {
      const diagnostic = intentCopy[locale].DIAGNOSTIC;
      for (const intent of ["PROPOSAL", "PARTNER"] as const) {
        const copy = intentCopy[locale][intent];
        expect(copy.title).not.toBe(diagnostic.title);
        expect(copy.headline).not.toEqual(diagnostic.headline);
        expect(copy.introText).not.toBe(diagnostic.introText);
        expect(copy.sentTitle).not.toBe(diagnostic.sentTitle);
      }
    }
  });

  it("titres dédiés FR / EN", () => {
    expect(intentCopy.fr.PROPOSAL.title).toBe("Demander une proposition");
    expect(intentCopy.en.PROPOSAL.title).toBe("Request a proposal");
    expect(intentCopy.fr.PARTNER.title).toBe("Devenir partenaire");
    expect(intentCopy.fr.DIAGNOSTIC.title).toBe("Diagnostic gratuit");
    expect(intentCopy.fr.PROPOSAL.sentTitle).not.toContain("Diagnostic");
  });

  it("la proposition rappelle l'absence de vente en ligne, sans emoji ni promesse d'achat", () => {
    expect(intentCopy.fr.PROPOSAL.bullets).toContain("Tarifs indicatifs, hors taxes, aucune vente en ligne");
    for (const locale of ["fr", "en"] as const) {
      for (const intent of leadIntents) {
        const text = JSON.stringify({ ...intentCopy[locale][intent], sentFollowUp: undefined });
        expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
        expect(text.toLowerCase()).not.toMatch(/acheter|panier|checkout|\bbuy\b/);
      }
    }
  });
});

describe("contrat POST /api/leads selon l'intention", () => {
  it("l'API ne reçoit que DIAGNOSTIC ou AUDIT", () => {
    expect(leadApiType("PROPOSAL")).toBe("DIAGNOSTIC");
    expect(leadApiType("PARTNER")).toBe("DIAGNOSTIC");
    expect(leadApiType("AUDIT")).toBe("AUDIT");
    expect(acceptsRoi("PROPOSAL")).toBe(false);
  });

  it("proposition : devise et cadrage joints, simulateur ROI non joint", () => {
    const body = buildLeadRequestBody("PROPOSAL", draft, "", context);
    expect(body).toMatchObject({ type: "DIAGNOSTIC", sourceCta: "pricing:pme", locale: "fr", currency: "MGA" });
    expect(body.proposal).toEqual({
      planId: "pme",
      billing: "annual",
      users: 12,
      hourlyCost: 15_000,
      tools: ["crm", "ipaas"],
      services: ["odoo"],
    });
    expect(body.roi).toBeUndefined();
  });

  it("diagnostic : simulateur ROI joint, aucun cadrage tarifaire", () => {
    const body = buildLeadRequestBody("DIAGNOSTIC", draft, "", { ...context, sourceCta: "hero" });
    expect(body.roi).toEqual({ collaborators: 20, hoursPerWeek: 6 });
    expect(body.proposal).toBeUndefined();
    expect(body.currency).toBeUndefined();
  });

  it("partenariat : bouton source conservé, identifiant invalide écarté", () => {
    expect(buildLeadRequestBody("PARTNER", draft, "", { ...context, sourceCta: "nav:partenaire" }).sourceCta).toBe(
      "nav:partenaire",
    );
    expect(buildLeadRequestBody("PARTNER", draft, "", { ...context, sourceCta: "Bad CTA!" }).sourceCta).toBeUndefined();
  });
});
