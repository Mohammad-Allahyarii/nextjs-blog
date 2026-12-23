import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { getStaffPostPath } from "@/src/lib/constants/staff-post-routes.constants";
import { requirePermission } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import type {
  AuditLogListItem,
  AuditLogListResult,
} from "@/src/lib/types/audit-log.types";
import { tehranDayEndUtc, tehranDayStartUtc } from "@/src/lib/utils/tehran-day";
import type { AuditLogSearchParams } from "@/src/lib/validations/audit-log.schema";

export const AUDIT_LOG_PAGE_SIZE = 50;

// Never select more columns than the log screens render.
export const auditLogSelect = {
  id: true,
  action: true,
  targetType: true,
  targetId: true,
  meta: true,
  createdAt: true,
  actor: {
    select: { id: true, name: true, email: true, role: true, image: true },
  },
} satisfies Prisma.AuditLogSelect;

type AuditLogRow = Prisma.AuditLogGetPayload<{ select: typeof auditLogSelect }>;

export const toAuditLogListItem = (row: AuditLogRow): AuditLogListItem => ({
  id: row.id,
  action: row.action,
  targetType: row.targetType,
  targetId: row.targetId,
  meta: row.meta,
  // ISO text keeps the result serializable and single-valued.
  createdAt: row.createdAt.toISOString(),
  actor: row.actor,
});

/**
 * One page of the audit log, newest first. Not cached: an action must be
 * visible on the next read.
 */
export async function getAuditLogs(
  filters: AuditLogSearchParams,
): Promise<AuditLogListResult> {
  // Guests and users without auditLog:read are stopped before any row is read.
  await requirePermission({ auditLog: ["read"] });

  // `to` covers its whole Tehran day, so the upper bound is the day's end.
  const createdAt =
    filters.from || filters.to
      ? {
          ...(filters.from ? { gte: tehranDayStartUtc(filters.from) } : {}),
          ...(filters.to ? { lte: tehranDayEndUtc(filters.to) } : {}),
        }
      : undefined;

  const where: Prisma.AuditLogWhereInput = {
    ...(filters.actor ? { actorId: filters.actor } : {}),
    ...(filters.action ? { action: filters.action } : {}),
    ...(filters.targetType ? { targetType: filters.targetType } : {}),
    ...(filters.targetId ? { targetId: filters.targetId } : {}),
    ...(createdAt ? { createdAt } : {}),
  };

  // The count runs first so an out-of-range page can be clamped before the
  // rows are read, instead of showing an empty page.
  const total = await db.auditLog.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / AUDIT_LOG_PAGE_SIZE));
  const page = Math.min(Math.max(1, filters.page), pageCount);

  const rows = await db.auditLog.findMany({
    where,
    // id breaks the tie: two actions can share the same millisecond.
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * AUDIT_LOG_PAGE_SIZE,
    take: AUDIT_LOG_PAGE_SIZE,
    select: auditLogSelect,
  });

  return { items: rows.map(toAuditLogListItem), total, page, pageCount };
}

// Only routes that exist in src/app are listed here. There is no per-record
// route for comments, categories, tags or settings, so those link to their
// existing management page.
const DASHBOARD_PATHS = {
  user: (id: string) => `/dashboard/admin/users/${id}`,
  comment: () => "/dashboard/admin/comments",
  category: () => "/dashboard/admin/categories",
  tag: () => "/dashboard/admin/tags",
  settings: () => "/dashboard/admin/settings",
} as const;

// Post ids, comment ids, category ids, tag ids and the settings row are all
// integers; user ids are opaque, so they only get a conservative shape check.
const POSITIVE_INTEGER = /^[1-9]\d{0,9}$/;
const USER_ID = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * The internal management route of an audit target, or null when there is
 * none. `meta` is never consulted: the route is built from the id alone.
 */
export function getAuditTargetHref(
  targetType: string,
  targetId: string,
): string | null {
  if (targetId.length > 100) return null;

  switch (targetType) {
    case "post":
      return POSITIVE_INTEGER.test(targetId)
        ? getStaffPostPath(targetId)
        : null;
    case "user":
      return USER_ID.test(targetId)
        ? DASHBOARD_PATHS.user(targetId)
        : null;
    case "comment":
    case "category":
    case "tag":
    case "settings":
      return POSITIVE_INTEGER.test(targetId)
        ? DASHBOARD_PATHS[targetType]()
        : null;
    default:
      // An unknown type is not a route: never build a path from it.
      return null;
  }
}
