-- AlterEnum
ALTER TYPE "AnalyticsEventType" ADD VALUE 'PROJECT_VIEW';

-- AlterTable
ALTER TABLE "AnalyticsEvent" ADD COLUMN     "entityId" TEXT,
ADD COLUMN     "locale" TEXT;

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "translations" JSONB;

-- CreateIndex
CREATE INDEX "AnalyticsEvent_type_entityId_idx" ON "AnalyticsEvent"("type", "entityId");

-- CreateIndex
CREATE INDEX "AnalyticsEvent_path_createdAt_idx" ON "AnalyticsEvent"("path", "createdAt");

