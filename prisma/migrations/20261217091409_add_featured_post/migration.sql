-- AlterTable
ALTER TABLE "SiteSetting" ADD COLUMN     "featuredPostId" INTEGER;

-- AddForeignKey
ALTER TABLE "SiteSetting" ADD CONSTRAINT "SiteSetting_featuredPostId_fkey" FOREIGN KEY ("featuredPostId") REFERENCES "Post"("id") ON DELETE SET NULL ON UPDATE CASCADE;
