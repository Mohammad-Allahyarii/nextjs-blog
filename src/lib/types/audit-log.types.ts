import type { Prisma } from "@/src/generated/prisma/client";

/** Null when the actor row was deleted: the log entry survives it. */
export type AuditLogActor = {
  id: string;
  name: string;
  email: string;
  role: string | null;
  image: string | null;
};

export type AuditLogListItem = {
  id: number;
  action: string;
  targetType: string;
  targetId: string;
  /** Resolved target name, a name stored in meta, or an em dash. */
  targetName: string;
  /** Existing management route for a resolved target, otherwise null. */
  targetHref: string | null;
  meta: Prisma.JsonValue;
  createdAt: string;
  actor: AuditLogActor | null;
};

export type AuditLogListResult = {
  items: AuditLogListItem[];
  total: number;
  page: number;
  pageCount: number;
};
