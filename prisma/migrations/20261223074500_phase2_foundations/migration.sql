-- AlterEnum
ALTER TYPE "ProjectCategory" ADD VALUE 'AI';

-- DropIndex
DROP INDEX "SiteContent_key_key";

-- AlterTable
ALTER TABLE "SiteContent" ADD COLUMN     "locale" TEXT NOT NULL DEFAULT 'fr-FR';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "lastLoginAt" TIMESTAMP(3),
ADD COLUMN     "sessionVersion" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "Lead_status_createdAt_idx" ON "Lead"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "SiteContent_key_locale_key" ON "SiteContent"("key", "locale");
