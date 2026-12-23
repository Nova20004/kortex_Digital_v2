-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "locale" TEXT,
ADD COLUMN     "roiSnapshot" JSONB,
ADD COLUMN     "sourceCta" TEXT,
ADD COLUMN     "sourcePath" TEXT;

-- CreateTable
CREATE TABLE "Testimonial" (
    "id" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "role" TEXT,
    "company" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "satisfaction" INTEGER NOT NULL,
    "category" "ProjectCategory" NOT NULL,
    "translations" JSONB,
    "status" "ProjectStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Testimonial_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Testimonial_status_sortOrder_idx" ON "Testimonial"("status", "sortOrder");

-- Reprise de la citation de la landing (SiteContent.quote) en premier retour client publié.
INSERT INTO "Testimonial" ("id", "author", "role", "company", "quote", "satisfaction", "category", "translations", "status", "sortOrder", "publishedAt", "updatedAt")
SELECT
    'landing-quote',
    fr."value"->>'author',
    NULL,
    COALESCE(NULLIF(fr."value"->>'role', ''), '-'),
    fr."value"->>'text',
    96,
    'ODOO',
    CASE
        WHEN en."value" IS NULL THEN NULL
        ELSE jsonb_strip_nulls(jsonb_build_object('en', jsonb_build_object('quote', en."value"->>'text', 'company', en."value"->>'role')))
    END,
    'PUBLISHED',
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "SiteContent" fr
LEFT JOIN "SiteContent" en ON en."key" = 'quote' AND en."locale" = 'en-US'
WHERE fr."key" = 'quote'
  AND fr."locale" = 'fr-FR'
  AND COALESCE(fr."value"->>'text', '') <> ''
  AND COALESCE(fr."value"->>'author', '') <> '';
