-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_action_createdAt_idx" ON "AuditLog"("action", "createdAt");

UPDATE "AuditLog" SET "targetType" = 'settings' WHERE "targetType" = 'SiteSetting';