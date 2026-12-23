import { describe, expect, it } from "vitest";
import { SIGNATURE_TOLERANCE_SECONDS, signPayload, verifySignature } from "@/server/webhook";

const secret = "kortex-test-secret-0123456789abcdef";
const timestamp = "1767000000";
const body = '{"event":"lead.created","id":"lead_1"}';
const expected = "sha256=509ca909bd84cc8c460fb34f5434f0d94af1bf63ab071e42893058492bc59282";
const now = Number(timestamp);

describe("signPayload", () => {
  it("signe la chaîne timestamp.corps en HMAC-SHA256 hexadécimal préfixé", () => {
    expect(signPayload(secret, timestamp, body)).toBe(expected);
  });

  it("est stable pour un même corps et un même secret", () => {
    expect(signPayload(secret, timestamp, body)).toBe(signPayload(secret, timestamp, body));
  });

  it("change si le corps, le timestamp ou le secret change", () => {
    expect(signPayload(secret, timestamp, `${body} `)).not.toBe(expected);
    expect(signPayload(secret, "1767000001", body)).not.toBe(expected);
    expect(signPayload(`${secret}x`, timestamp, body)).not.toBe(expected);
  });
});

describe("verifySignature (référence récepteur)", () => {
  it("accepte une signature valide dans la fenêtre", () => {
    expect(verifySignature(secret, timestamp, body, expected, now)).toBe(true);
    expect(verifySignature(secret, timestamp, body, expected, now + SIGNATURE_TOLERANCE_SECONDS)).toBe(true);
  });

  it("refuse un corps altéré", () => {
    expect(verifySignature(secret, timestamp, body.replace("lead_1", "lead_2"), expected, now)).toBe(false);
  });

  it("refuse un rejeu hors de la fenêtre de tolérance", () => {
    expect(verifySignature(secret, timestamp, body, expected, now + SIGNATURE_TOLERANCE_SECONDS + 1)).toBe(false);
    expect(verifySignature(secret, timestamp, body, expected, now - SIGNATURE_TOLERANCE_SECONDS - 1)).toBe(false);
  });

  it("refuse un timestamp modifié, même dans la fenêtre", () => {
    expect(verifySignature(secret, "1767000005", body, expected, now)).toBe(false);
  });

  it("refuse un timestamp non numérique et une signature de longueur différente", () => {
    expect(verifySignature(secret, "1767e9", body, expected, now)).toBe(false);
    expect(verifySignature(secret, timestamp, body, expected.slice(0, -2), now)).toBe(false);
    expect(verifySignature(secret, timestamp, body, "", now)).toBe(false);
  });
});
