import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../src/generated/prisma/client";
import { defaultContent, defaultProjects, defaultRoi } from "../src/lib/content";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  await prisma.roiConfig.upsert({
    where: { id: "default" },
    update: defaultRoi,
    create: { id: "default", ...defaultRoi },
  });

  await prisma.webhookConfig.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default", enabled: false },
  });

  const entries: Array<[string, unknown]> = [
    ["hero", defaultContent.hero],
    ["tiles", defaultContent.tiles],
    ["beforeAfter", defaultContent.beforeAfter],
    ["pipeline", defaultContent.pipeline],
    ["services", defaultContent.services],
    ["methodology", defaultContent.methodology],
    ["quote", defaultContent.quote],
    ["principles", defaultContent.principles],
    ["footer", defaultContent.footer],
    ["seo", defaultContent.seo],
  ];

  for (const [key, value] of entries) {
    const json = value as Prisma.InputJsonValue;
    await prisma.siteContent.upsert({
      where: { key },
      update: { value: json },
      create: { key, value: json },
    });
  }

  for (const project of defaultProjects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: {
        title: project.title,
        excerpt: project.excerpt,
        content: project.excerpt,
        category: project.category,
        metrics: project.metrics as Prisma.InputJsonValue,
        coverImage: project.coverImage,
        status: "PUBLISHED",
        sortOrder: project.sortOrder,
        publishedAt: new Date(project.publishedAt),
      },
      create: {
        title: project.title,
        slug: project.slug,
        excerpt: project.excerpt,
        content: project.excerpt,
        category: project.category,
        metrics: project.metrics as Prisma.InputJsonValue,
        coverImage: project.coverImage,
        status: "PUBLISHED",
        sortOrder: project.sortOrder,
        publishedAt: new Date(project.publishedAt),
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
