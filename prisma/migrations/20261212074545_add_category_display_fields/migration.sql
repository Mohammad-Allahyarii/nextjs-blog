-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "coverImage" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "showInFilter" BOOLEAN NOT NULL DEFAULT false;
UPDATE "Category" SET "showInFilter" = true;