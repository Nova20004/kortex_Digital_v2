import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  // Le paramètre `?schema=` de l'URL (utilisé par Prisma Migrate) n'est pas lu par le driver `pg` : il est
  // transmis à l'adapter et au `search_path` de la connexion, pour que requêtes typées et brutes visent le même schéma.
  const schema = schemaFromUrl(connectionString);
  const adapter = schema
    ? new PrismaPg({ connectionString, options: `-c search_path=${schema}` }, { schema })
    : new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

function schemaFromUrl(connectionString: string): string | undefined {
  try {
    const schema = new URL(connectionString).searchParams.get("schema");
    return schema && schema !== "public" && /^[a-z_][a-z0-9_]*$/.test(schema) ? schema : undefined;
  } catch {
    return undefined;
  }
}

export function getPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }
  return globalForPrisma.prisma;
}
