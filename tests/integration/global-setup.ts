import { execFileSync } from "node:child_process";
import { resolveTestDatabaseUrl } from "./test-db";

/** Applique les migrations sur le schéma de test avant la suite d'intégration. */
export default function setup() {
  const url = resolveTestDatabaseUrl();
  execFileSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
    env: { ...process.env, DATABASE_URL: url },
    stdio: "pipe",
  });
}
