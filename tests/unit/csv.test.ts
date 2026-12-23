import { describe, expect, it } from "vitest";
import { escapeCell, neutralizeCell, toCsv } from "@/lib/csv";

describe("neutralizeCell (anti-injection de formule)", () => {
  it.each(["=HYPERLINK(\"http://x\")", "+33 6 00 00 00 00", "-2+3", "@SUM(1+1)", "\tcmd", "\rcmd"])(
    "préfixe d'une apostrophe la cellule %j",
    (value) => {
      expect(neutralizeCell(value)).toBe(`'${value}`);
    },
  );

  it("laisse intactes les valeurs ordinaires", () => {
    expect(neutralizeCell("Julie Martin")).toBe("Julie Martin");
    expect(neutralizeCell("a=b")).toBe("a=b");
    expect(neutralizeCell("")).toBe("");
  });
});

describe("escapeCell", () => {
  it("double les guillemets et entoure la cellule", () => {
    expect(escapeCell('Devis "urgent"')).toBe('"Devis ""urgent"""');
  });

  it("entoure les cellules contenant virgule, point-virgule ou retour à la ligne", () => {
    expect(escapeCell("a,b")).toBe('"a,b"');
    expect(escapeCell("a;b")).toBe('"a;b"');
    expect(escapeCell("ligne 1\nligne 2")).toBe('"ligne 1\nligne 2"');
  });

  it("neutralise puis échappe une formule contenant des guillemets", () => {
    expect(escapeCell('=HYPERLINK("http://x")')).toBe('"\'=HYPERLINK(""http://x"")"');
  });

  it("convertit null, undefined et les dates", () => {
    expect(escapeCell(null)).toBe("");
    expect(escapeCell(undefined)).toBe("");
    expect(escapeCell(new Date("2026-12-23T08:00:00.000Z"))).toBe("2026-12-23T08:00:00.000Z");
  });
});

describe("toCsv", () => {
  it("produit un BOM UTF-8, des fins de ligne CRLF et une ligne finale", () => {
    const csv = toCsv(["Nom", "Entreprise"], [["=1+1", "+Acme"], ["Julie", "Négoce, Duval"]]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.slice(1)).toBe("Nom,Entreprise\r\n'=1+1,'+Acme\r\nJulie,\"Négoce, Duval\"\r\n");
  });
});
