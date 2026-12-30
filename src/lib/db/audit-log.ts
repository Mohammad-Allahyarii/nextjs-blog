import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import {
  AUDIT_SETTINGS_TARGET_NAME,
} from "@/src/lib/constants/audit-log.constants";
import { getStaffPostPath } from "@/src/lib/constants/staff-post-routes.constants";
import { requirePermission } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import type {
  AuditLogListItem,
  AuditLogListResult,
} from "@/src/lib/types/audit-log.types";
import { buildExcerpt } from "@/src/lib/utils/post-content.utils";
import { tehranDayEndUtc, tehranDayStartUtc } from "@/src/lib/utils/tehran-day";
import type { AuditLogSearchParams } from "@/src/lib/validations/audit-log.schema";

export const AUDIT_LOG_PAGE_SIZE = 50;

const FALLBACK_TARGET_NAME = "—";
const COMMENT_EXCERPT_MAX_LENGTH = 60;
// The largest value a Prisma Int column can hold.
const MAX_INT_ID = 2_147_483_647;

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

type AuditResolvedTarget = {
  name: string;
  href: string | null;
};

export const toAuditLogListItem = (
  row: AuditLogRow,
  target?: AuditResolvedTarget,
): AuditLogListItem => ({
  id: row.id,
  action: row.action,
  targetType: row.targetType,
  targetId: row.targetId,
  // A target found on this page gets its real name. Otherwise a name stored
  // in the meta is used, and a missing one shows an em dash.
  targetName: target?.name ?? getStoredTargetName(row.meta) ?? FALLBACK_TARGET_NAME,
  targetHref: target?.href ?? null,
  meta: row.meta,
  // ISO text keeps the result serializable and single-valued.
  createdAt: row.createdAt.toISOString(),
  actor: row.actor,
});

function isJsonObject(value: Prisma.JsonValue): value is Prisma.JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readMetaString(
  meta: Prisma.JsonValue,
  key: string,
): string | null {
  if (!isJsonObject(meta)) return null;

  const value = meta[key];
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

/** A name kept in the write-time meta, used when the row is gone. */
function getStoredTargetName(meta: Prisma.JsonValue): string | null {
  for (const key of ["title", "name", "sourceName"]) {
    const value = readMetaString(meta, key);
    if (value !== null) return value;
  }

  if (isJsonObject(meta)) {
    for (const key of ["after", "before"]) {
      const nested = meta[key];
      if (nested !== undefined && nested !== null) {
        const value = readMetaString(nested, "name");
        if (value !== null) return value;
      }
    }
  }

  return null;
}

function toIntId(id: string): number | null {
  if (!POSITIVE_INTEGER.test(id)) return null;
  const numeric = Number(id);
  return numeric <= MAX_INT_ID ? numeric : null;
}

/**
 * Resolves the names of every target on one page with at most one query per
 * target type. A missing row is left out, so its fallback applies.
 */
async function resolveAuditTargets(
  rows: readonly AuditLogRow[],
): Promise<Map<string, AuditResolvedTarget>> {
  const targets = new Map<string, AuditResolvedTarget>();
  const postIds = new Set<number>();
  const commentIds = new Set<number>();
  const categoryIds = new Set<number>();
  const tagIds = new Set<number>();
  const userIds = new Set<string>();

  for (const row of rows) {
    if (row.targetType === "settings") {
      targets.set(`${row.targetType}:${row.targetId}`, {
        name: AUDIT_SETTINGS_TARGET_NAME,
        href: getAuditTargetHref(row.targetType, row.targetId),
      });
      continue;
    }

    if (row.targetType === "user") {
      if (USER_ID.test(row.targetId)) userIds.add(row.targetId);
      continue;
    }

    const id = toIntId(row.targetId);
    if (id === null) continue;

    switch (row.targetType) {
      case "post":
        postIds.add(id);
        break;
      case "comment":
        commentIds.add(id);
        break;
      case "category":
        categoryIds.add(id);
        break;
      case "tag":
        tagIds.add(id);
        break;
    }
  }

  const [posts, comments, categories, tags, users] = await Promise.all([
    postIds.size > 0
      ? db.post.findMany({
          where: { id: { in: [...postIds] } },
          select: { id: true, title: true },
        })
      : [],
    commentIds.size > 0
      ? db.comment.findMany({
          where: { id: { in: [...commentIds] } },
          select: { id: true, body: true },
        })
      : [],
    categoryIds.size > 0
      ? db.category.findMany({
          where: { id: { in: [...categoryIds] } },
          select: { id: true, name: true },
        })
      : [],
    tagIds.size > 0
      ? db.tag.findMany({
          where: { id: { in: [...tagIds] } },
          select: { id: true, name: true },
        })
      : [],
    userIds.size > 0
      ? db.user.findMany({
          where: { id: { in: [...userIds] } },
          select: { id: true, name: true },
        })
      : [],
  ]);

  for (const post of posts) {
    targets.set(`post:${post.id}`, {
      name: post.title || FALLBACK_TARGET_NAME,
      href: getAuditTargetHref("post", String(post.id)),
    });
  }

  for (const comment of comments) {
    const excerpt = buildExcerpt(comment.body, COMMENT_EXCERPT_MAX_LENGTH);
    targets.set(`comment:${comment.id}`, {
      name: excerpt.length > 0 ? excerpt : FALLBACK_TARGET_NAME,
      href: getAuditTargetHref("comment", String(comment.id)),
    });
  }

  for (const category of categories) {
    targets.set(`category:${category.id}`, {
      name: category.name || FALLBACK_TARGET_NAME,
      href: getAuditTargetHref("category", String(category.id)),
    });
  }

  for (const tag of tags) {
    targets.set(`tag:${tag.id}`, {
      name: tag.name || FALLBACK_TARGET_NAME,
      href: getAuditTargetHref("tag", String(tag.id)),
    });
  }

  for (const user of users) {
    targets.set(`user:${user.id}`, {
      name: user.name || FALLBACK_TARGET_NAME,
      href: getAuditTargetHref("user", user.id),
    });
  }

  return targets;
}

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

  const targets = await resolveAuditTargets(rows);

  return {
    items: rows.map((row) =>
      toAuditLogListItem(
        row,
        targets.get(`${row.targetType}:${row.targetId}`),
      ),
    ),
    total,
    page,
    pageCount,
  };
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
