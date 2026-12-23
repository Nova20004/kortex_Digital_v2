import { config } from "dotenv";

export const TEST_SCHEMA = "kortex_test";

/**
 * Base d'intégration : `TEST_DATABASE_URL` si défini, sinon `DATABASE_URL` avec le schéma `kortex_test`.
 * Refuse le schéma `public` pour ne jamais toucher aux données de développement.
 */
export function resolveTestDatabaseUrl(): string {
  config({ quiet: true });
  const explicit = process.env.TEST_DATABASE_URL;
  const base = explicit ?? process.env.DATABASE_URL;
  if (!base) throw new Error("DATABASE_URL or TEST_DATABASE_URL is required for integration tests");

  const url = new URL(base);
  if (!explicit) url.searchParams.set("schema", TEST_SCHEMA);
  const schema = url.searchParams.get("schema");
  if (!schema || schema === "public") {
    throw new Error("Integration tests refuse to run against the public schema");
  }
  return url.toString();
}
