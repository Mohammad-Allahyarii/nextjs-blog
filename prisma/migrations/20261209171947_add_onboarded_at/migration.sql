-- AlterTable
ALTER TABLE "user" ADD COLUMN     "onboardedAt" TIMESTAMP(3);
-- Existing users who already have a name are considered onboarded
UPDATE "user" SET "onboardedAt" = NOW() WHERE "firstName" IS NOT NULL;