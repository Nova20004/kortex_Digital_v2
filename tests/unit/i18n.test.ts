import { describe, expect, it } from "vitest";
import { localePath, pageAlternates, parsePublicPath, publicUrls, resolvePublicPath } from "@/i18n/config";

describe("localePath", () => {
  it("français sans préfixe, slugs internes conservés", () => {
    expect(localePath("fr", "/")).toBe("/");
    expect(localePath("fr", "/cas-clients")).toBe("/cas-clients");
    expect(localePath("fr", "/#simulateur")).toBe("/#simulateur");
  });

  it("anglais sous /en avec slugs traduits", () => {
    expect(localePath("en", "/")).toBe("/en");
    expect(localePath("en", "/cas-clients")).toBe("/en/case-studies");
    expect(localePath("en", "/tarification")).toBe("/en/pricing");
    expect(localePath("en", "/#services")).toBe("/en#services");
  });
});

describe("resolvePublicPath (proxy)", () => {
  it("réécrit les URL françaises vers /fr", () => {
    expect(resolvePublicPath("/")).toEqual({ kind: "rewrite", locale: "fr", internal: "/" });
    expect(resolvePublicPath("/tarification")).toEqual({ kind: "rewrite", locale: "fr", internal: "/tarification" });
  });

  it("réécrit les slugs anglais vers les pages internes", () => {
    expect(resolvePublicPath("/en")).toEqual({ kind: "rewrite", locale: "en", internal: "/" });
    expect(resolvePublicPath("/en/case-studies")).toEqual({ kind: "rewrite", locale: "en", internal: "/cas-clients" });
    expect(resolvePublicPath("/en/pricing")).toEqual({ kind: "rewrite", locale: "en", internal: "/tarification" });
  });

  it("redirige les doublons vers l'URL canonique", () => {
    expect(resolvePublicPath("/fr")).toEqual({ kind: "redirect", to: "/" });
    expect(resolvePublicPath("/fr/cas-clients")).toEqual({ kind: "redirect", to: "/cas-clients" });
    expect(resolvePublicPath("/en/cas-clients")).toEqual({ kind: "redirect", to: "/en/case-studies" });
    expect(resolvePublicPath("/en/tarification")).toEqual({ kind: "redirect", to: "/en/pricing" });
  });

  it("parsePublicPath suit les redirections", () => {
    expect(parsePublicPath("/fr/tarification")).toEqual({ locale: "fr", internal: "/tarification" });
    expect(parsePublicPath("/en/cas-clients")).toEqual({ locale: "en", internal: "/cas-clients" });
  });
});

describe("SEO", () => {
  it("six URL publiques indexables", () => {
    expect([...publicUrls].sort()).toEqual(
      ["/", "/cas-clients", "/tarification", "/en", "/en/case-studies", "/en/pricing"].sort(),
    );
  });

  it("alternates : canonical de la langue + hreflang fr-FR, en, x-default", () => {
    expect(pageAlternates("en", "/tarification")).toEqual({
      canonical: "/en/pricing",
      languages: { "fr-FR": "/tarification", en: "/en/pricing", "x-default": "/tarification" },
    });
  });
});
