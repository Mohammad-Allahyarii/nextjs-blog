import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import type {
  AuditAction,
  AuditTargetType,
} from "@/src/lib/constants/audit.constants";
import { db } from "@/src/lib/db";

export type LogAuditInput = {
  actorId: string | null;
  action: AuditAction;
  targetType: AuditTargetType;
  // The real record id as a string. The settings singleton always uses "1".
  targetId: string;
  meta?: Prisma.InputJsonValue;
};

/**
 * Records a single action in the audit log.
 *
 * The log is append-only: there is intentionally no update or delete helper.
 *
 * Auditing must never break the action it records, so every failure is
 * reported on the server and swallowed instead of thrown at the caller.
 */
export async function logAudit({
  actorId,
  action,
  targetType,
  targetId,
  meta,
}: LogAuditInput): Promise<void> {
  try {
    await db.auditLog.create({
      data: { actorId, action, targetType, targetId, meta },
    });
  } catch (error) {
    // Keep this short and free of row contents: meta may hold user data.
    const reason = error instanceof Error ? error.message : "unknown error";
    console.error(
      `[audit] could not record "${action}" on ${targetType} ${targetId}: ${reason}`,
    );
  }
}
