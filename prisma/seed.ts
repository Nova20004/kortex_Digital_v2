import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../src/generated/prisma/client";
import { defaultContent, defaultProjects, defaultRoi } from "../src/lib/content";
import { defaultContentEn } from "../src/lib/content-en";
import { LANDING_QUOTE_ID, QUOTE_FALLBACK_SATISFACTION } from "../src/lib/testimonials";
import { siteLocale } from "../src/lib/site";
import { hashPassword } from "../src/server/password";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Administrateur Kortex";

  if (!email || !password) {
    console.warn("[seed] ADMIN_EMAIL or ADMIN_PASSWORD not set, admin user skipped");
    return;
  }
  if (password.length < 12 || password.startsWith("replace-with")) {
    console.warn("[seed] ADMIN_PASSWORD is a placeholder or shorter than 12 characters, admin user skipped");
    return;
  }

  // Le mot de passe n'est jamais réécrit sur un compte existant : il peut avoir été changé depuis l'admin.
  await prisma.user.upsert({
    where: { email },
    update: { name, role: "ADMIN" },
    create: { email, name, role: "ADMIN", passwordHash: await hashPassword(password) },
  });
}

async function main() {
  await seedAdmin();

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
      where: { key_locale: { key, locale: siteLocale } },
      update: { value: json },
      create: { key, locale: siteLocale, value: json },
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

/** Premier retour client publié, repris de la citation de référence ; jamais recréé si la table contient déjà des retours. */
async function seedTestimonials() {
  if ((await prisma.testimonial.count()) > 0) return;
  await prisma.testimonial.create({
    data: {
      id: LANDING_QUOTE_ID,
      author: defaultContent.quote.author,
      company: defaultContent.quote.role,
      quote: defaultContent.quote.text,
      satisfaction: QUOTE_FALLBACK_SATISFACTION,
      category: "ODOO",
      status: "PUBLISHED",
      sortOrder: 1,
      publishedAt: new Date(),
      translations: { en: { quote: defaultContentEn.quote.text, company: defaultContentEn.quote.role } },
    },
  });
}

main()
  .then(() => seedTestimonials())
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
