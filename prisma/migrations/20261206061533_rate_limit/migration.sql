-- CreateTable
CREATE TABLE "appRateLimit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "appRateLimit_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "appRateLimit_resetAt_idx" ON "appRateLimit"("resetAt");
