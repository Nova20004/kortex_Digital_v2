import { z } from "zod";
import type { LandingContent, ProjectMetric, RoiSettings } from "@/lib/content";
import { contentLocales, locales, publicUrls } from "@/i18n/config";
import { currencies } from "@/lib/currency";
import { MAX_USERS } from "@/lib/pricing";
import { siteLocale } from "@/lib/site";

z.config(z.locales.fr());

export const recordIdSchema = z.string().trim().min(1).max(64);

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value ? value : undefined));

const email = z.string().trim().toLowerCase().max(254).pipe(z.email());

export const roleSchema = z.enum(["ADMIN", "EDITOR", "VIEWER"]);
export const projectCategorySchema = z.enum(["ODOO", "N8N", "AI"]);
export const projectStatusSchema = z.enum(["DRAFT", "PUBLISHED"]);
export const leadTypeSchema = z.enum(["DIAGNOSTIC", "AUDIT"]);
export const leadStatusSchema = z.enum(["NEW", "CONTACTED", "QUALIFIED", "ARCHIVED"]);
export const analyticsEventTypeSchema = z.enum(["PAGE_VIEW", "SIMULATOR_VIEW", "SIMULATOR_INTERACT", "PROJECT_VIEW"]);

// ---------------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------------

export const leadCreateSchema = z.strictObject({
  name: text(2, 120),
  email,
  company: text(1, 160),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[0-9+().\-\s]*$/, "Numéro de téléphone invalide")
    .optional()
    .transform((value) => (value ? value : undefined)),
  message: optionalText(2000),
  type: leadTypeSchema,
  consent: z.literal(true, { error: "Le consentement est obligatoire" }),
  website: z.string().max(0, "Champ invalide").optional(),
  sourcePath: z
    .string()
    .max(200)
    .refine((value) => publicUrls.includes(value), { error: "Page source inconnue" })
    .optional(),
  sourceCta: z
    .string()
    .regex(/^[a-z0-9:-]{1,40}$/, "Identifiant de bouton invalide")
    .optional(),
  locale: z.enum(locales).optional(),
  /** Saisie du simulateur uniquement : le résultat est recalculé côté serveur avec la RoiConfig courante. */
  roi: z
    .strictObject({
      collaborators: z.number().int().min(0).max(100_000),
      hoursPerWeek: z.number().min(0).max(168),
    })
    .optional(),
  /** Devise d'affichage choisie sur /tarification. */
  currency: z.enum(currencies).optional(),
  /** Cadrage tarifaire uniquement : prix et économies sont recalculés côté serveur. */
  proposal: z
    .strictObject({
      planId: z.enum(["freelance", "pme", "entreprise"]).optional(),
      billing: z.enum(["monthly", "annual"]),
      users: z.number().int().min(1).max(MAX_USERS),
      hourlyCost: z.number().min(0).max(1_000_000),
      tools: z.array(z.enum(["crm", "invoicing", "inventory", "projects", "helpdesk", "ipaas", "esign"])).max(7),
      services: z.array(z.enum(["odoo", "automation", "agents"])).max(3),
    })
    .optional(),
});

export const leadUpdateSchema = z
  .strictObject({
    status: leadStatusSchema.optional(),
    internalNotes: z.string().trim().max(5000).optional(),
  })
  .refine((value) => value.status !== undefined || value.internalNotes !== undefined, {
    error: "Aucune modification fournie",
  });

export const leadFilterSchema = z.object({
  status: leadStatusSchema.optional(),
  type: leadTypeSchema.optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(10).max(100).default(25),
});

// ---------------------------------------------------------------------------
// Projets
// ---------------------------------------------------------------------------

const projectMetricSchema = z.strictObject({
  label: text(1, 60),
  value: text(1, 40),
}) satisfies z.ZodType<ProjectMetric>;

export const projectUpsertSchema = z.strictObject({
  title: text(2, 160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug en minuscules, chiffres et tirets uniquement"),
  excerpt: text(1, 400),
  content: z.string().trim().max(20000),
  category: projectCategorySchema,
  metrics: z.array(projectMetricSchema).max(4),
  coverImage: z
    .string()
    .trim()
    .max(500)
    .refine((value) => /^\/(?!\/)\S*$/.test(value) || /^https:\/\/\S+$/.test(value), {
      error: "Chemin local (/...) ou URL https attendu",
    })
    .optional()
    .or(z.literal("").transform(() => undefined)),
  status: projectStatusSchema,
  sortOrder: z.coerce.number().int().min(0).max(10000),
  translations: z.lazy(() => projectTranslationsSchema).optional(),
});


// ---------------------------------------------------------------------------
// Retours clients
// ---------------------------------------------------------------------------

export const testimonialUpsertSchema = z.strictObject({
  author: text(2, 120),
  role: optionalText(120),
  company: text(1, 160),
  quote: text(10, 600),
  satisfaction: z.coerce.number().int().min(0).max(100),
  category: projectCategorySchema,
  status: projectStatusSchema,
  sortOrder: z.coerce.number().int().min(0).max(10000),
  translations: z
    .strictObject({
      en: z
        .strictObject({
          quote: optionalText(600),
          role: optionalText(120),
          company: optionalText(160),
        })
        .optional(),
    })
    .optional(),
});
export type TestimonialUpsertInput = z.infer<typeof testimonialUpsertSchema>;

/** Version anglaise optionnelle d'un projet : chaque champ vide retombe sur le français. */
export const projectTranslationsSchema = z.strictObject({
  en: z
    .strictObject({
      title: optionalText(160),
      excerpt: optionalText(400),
      metrics: z.array(projectMetricSchema).max(4).optional(),
    })
    .optional(),
});
export type ProjectTranslations = z.infer<typeof projectTranslationsSchema>;

// ---------------------------------------------------------------------------
// Simulateur ROI
// ---------------------------------------------------------------------------

export const roiConfigSchema = z
  .strictObject({
    coefficient: z.coerce.number().min(0.05).max(1),
    weeksPerYear: z.coerce.number().int().min(1).max(52),
    minCollaborators: z.coerce.number().int().min(1).max(1000),
    maxCollaborators: z.coerce.number().int().min(1).max(1000),
    minHoursPerWeek: z.coerce.number().int().min(1).max(60),
    maxHoursPerWeek: z.coerce.number().int().min(1).max(60),
    defaultCollaborators: z.coerce.number().int().min(1).max(1000),
    defaultHoursPerWeek: z.coerce.number().int().min(1).max(60),
  })
  .refine(
    (v) => v.minCollaborators <= v.defaultCollaborators && v.defaultCollaborators <= v.maxCollaborators,
    { error: "Collaborateurs : min <= défaut <= max", path: ["defaultCollaborators"] },
  )
  .refine((v) => v.minHoursPerWeek <= v.defaultHoursPerWeek && v.defaultHoursPerWeek <= v.maxHoursPerWeek, {
    error: "Heures : min <= défaut <= max",
    path: ["defaultHoursPerWeek"],
  }) satisfies z.ZodType<RoiSettings>;

// ---------------------------------------------------------------------------
// Contenu du site (une entrée SiteContent par clé et par locale)
// ---------------------------------------------------------------------------

const titleText = z.strictObject({ title: text(1, 120), text: text(1, 400) });

const contentValueSchemas = {
  hero: z.strictObject({
    badge: text(1, 120),
    titleLine1: text(1, 120),
    titleLine2: text(1, 120),
    subtitleBefore: text(1, 160),
    subtitleHighlight: text(1, 80),
    body: text(1, 600),
    primaryCta: text(1, 60),
    secondaryCta: text(1, 60),
    annotation: text(1, 80),
  }) satisfies z.ZodType<LandingContent["hero"]>,
  tiles: z.array(titleText).length(6) satisfies z.ZodType<LandingContent["tiles"]>,
  beforeAfter: z.strictObject({
    title: text(1, 120),
    beforeLabel: text(1, 40),
    beforeValue: text(1, 60),
    beforeText: text(1, 400),
    afterLabel: text(1, 40),
    afterValue: text(1, 60),
    afterText: text(1, 400),
  }) satisfies z.ZodType<LandingContent["beforeAfter"]>,
  pipeline: z.strictObject({
    title: text(1, 120),
    steps: z.array(titleText).length(3),
  }) satisfies z.ZodType<LandingContent["pipeline"]>,
  services: z.strictObject({
    title: text(1, 120),
    cards: z.array(titleText).length(4),
  }) satisfies z.ZodType<LandingContent["services"]>,
  methodology: z.strictObject({
    title: text(1, 120),
    steps: z.array(titleText.extend({ code: text(1, 4) })).length(4),
  }) satisfies z.ZodType<LandingContent["methodology"]>,
  quote: z.strictObject({
    text: text(1, 600),
    author: text(1, 120),
    role: text(1, 120),
  }) satisfies z.ZodType<LandingContent["quote"]>,
  principles: z.strictObject({
    subtitle: optionalText(200),
    title: text(1, 120),
    items: z.array(titleText).length(3),
  }) satisfies z.ZodType<LandingContent["principles"]>,
  footer: z.strictObject({
    tagline: text(1, 200),
    legal: text(1, 200),
  }) satisfies z.ZodType<LandingContent["footer"]>,
  seo: z.strictObject({
    title: text(10, 70),
    description: text(50, 170),
  }) satisfies z.ZodType<LandingContent["seo"]>,
};

export type SiteContentKey = keyof typeof contentValueSchemas;
export const siteContentKeys = Object.keys(contentValueSchemas) as SiteContentKey[];

const localeSchema = z.enum(contentLocales).default(siteLocale);

export const siteContentSchema = z.discriminatedUnion("key", [
  z.strictObject({ key: z.literal("hero"), locale: localeSchema, value: contentValueSchemas.hero }),
  z.strictObject({ key: z.literal("tiles"), locale: localeSchema, value: contentValueSchemas.tiles }),
  z.strictObject({ key: z.literal("beforeAfter"), locale: localeSchema, value: contentValueSchemas.beforeAfter }),
  z.strictObject({ key: z.literal("pipeline"), locale: localeSchema, value: contentValueSchemas.pipeline }),
  z.strictObject({ key: z.literal("services"), locale: localeSchema, value: contentValueSchemas.services }),
  z.strictObject({ key: z.literal("methodology"), locale: localeSchema, value: contentValueSchemas.methodology }),
  z.strictObject({ key: z.literal("quote"), locale: localeSchema, value: contentValueSchemas.quote }),
  z.strictObject({ key: z.literal("principles"), locale: localeSchema, value: contentValueSchemas.principles }),
  z.strictObject({ key: z.literal("footer"), locale: localeSchema, value: contentValueSchemas.footer }),
  z.strictObject({ key: z.literal("seo"), locale: localeSchema, value: contentValueSchemas.seo }),
]);

// ---------------------------------------------------------------------------
// Webhooks sortants
// ---------------------------------------------------------------------------

export const WEBHOOK_SECRET_MIN_LENGTH = 32;

/** `secret` vide : le secret déjà enregistré est conservé (il n'est jamais renvoyé au navigateur). */
export const webhookConfigSchema = z.strictObject({
  url: z
    .string()
    .trim()
    .max(500)
    .refine((value) => value === "" || /^https:\/\/\S+$/.test(value), { error: "URL https attendue" }),
  secret: z
    .string()
    .trim()
    .max(256)
    .refine((value) => value === "" || value.length >= WEBHOOK_SECRET_MIN_LENGTH, {
      error: `Le secret doit contenir au moins ${WEBHOOK_SECRET_MIN_LENGTH} caractères`,
    }),
  enabled: z.boolean(),
});

// ---------------------------------------------------------------------------
// Utilisateurs admin
// ---------------------------------------------------------------------------

export const PASSWORD_MIN_LENGTH = 12;
const newPassword = z
  .string()
  .min(PASSWORD_MIN_LENGTH, { error: `Au moins ${PASSWORD_MIN_LENGTH} caractères` })
  .max(200);

export const userCreateSchema = z.strictObject({
  name: text(2, 120),
  email,
  role: roleSchema,
  password: newPassword,
});

export const userUpdateSchema = z.strictObject({
  id: recordIdSchema,
  name: text(2, 120),
  role: roleSchema,
});

export const userPasswordSchema = z.strictObject({
  id: recordIdSchema,
  password: newPassword,
});

// ---------------------------------------------------------------------------
// Auth & analytics
// ---------------------------------------------------------------------------

export const loginSchema = z.strictObject({
  email,
  password: z.string().min(8).max(200),
});

export const analyticsEventSchema = z
  .strictObject({
    type: analyticsEventTypeSchema,
    path: z.string().max(200).regex(/^\/\S*$/, "Chemin invalide"),
    sessionId: z.string().min(8).max(64).regex(/^[A-Za-z0-9_-]+$/),
    projectId: recordIdSchema.optional(),
  })
  .refine((event) => (event.type === "PROJECT_VIEW") === Boolean(event.projectId), {
    error: "projectId requis pour PROJECT_VIEW uniquement",
    path: ["projectId"],
  });

// ---------------------------------------------------------------------------
// Réponses d'erreur API
// ---------------------------------------------------------------------------

export type ApiError =
  | { error: "VALIDATION_ERROR"; fields: Record<string, string[]> }
  | { error: "UNAUTHORIZED" | "FORBIDDEN" | "RATE_LIMITED" | "INTERNAL_ERROR" };

export function validationError(error: z.ZodError): ApiError {
  const { formErrors, fieldErrors } = z.flattenError(error);
  const fields: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries(fieldErrors)) {
    if (Array.isArray(messages) && messages.length > 0) fields[key] = messages;
  }
  if (formErrors.length > 0) fields._form = formErrors;
  return { error: "VALIDATION_ERROR", fields };
}

export type LeadCreateInput = z.infer<typeof leadCreateSchema>;
export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;
export type LeadFilterInput = z.infer<typeof leadFilterSchema>;
export type ProjectUpsertInput = z.infer<typeof projectUpsertSchema>;
export type RoiConfigInput = z.infer<typeof roiConfigSchema>;
export type SiteContentInput = z.infer<typeof siteContentSchema>;
export type WebhookConfigInput = z.infer<typeof webhookConfigSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type AnalyticsEventInput = z.infer<typeof analyticsEventSchema>;
