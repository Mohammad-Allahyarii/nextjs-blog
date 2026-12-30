import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { CommentStatus, PostStatus } from "@/src/generated/prisma/enums";
import { ADMIN_STATS_CACHE_TAG } from "@/src/lib/constants/cache-tags.constants";
import { hasPermission } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import { auditLogSelect, toAuditLogListItem } from "@/src/lib/db/audit-log";
import type {
  AdminOverview,
  CommentsStats,
  DailySignupPoint,
  PostsStats,
  UsersStats,
} from "@/src/lib/types/admin-overview.types";
import {
  addDays,
  tehranDayOf,
  tehranDayStartUtc,
} from "@/src/lib/utils/tehran-day";

const DAY_MS = 24 * 60 * 60 * 1000;

const PUBLISHED_WINDOW_DAYS = 30;
const NEW_COMMENT_WINDOW_DAYS = 7;
const NEW_USER_WINDOW_DAYS = 7;
const RETURNING_USER_WINDOW_DAYS = 30;
const DAILY_SIGNUP_DAYS = 30;
const RECENT_AUDIT_LIMIT = 10;

/**
 * Every status is a key, so a status without rows is a zero instead of a
 * missing cell on the screen.
 */
function toStatusCounts<TStatus extends string>(
  statuses: readonly TStatus[],
  rows: readonly { status: TStatus; _count: { _all: number } }[],
): Record<TStatus, number> {
  const counts = new Map<TStatus, number>();

  for (const row of rows) {
    counts.set(row.status, row._count._all);
  }

  const entries: [TStatus, number][] = statuses.map((status) => [
    status,
    counts.get(status) ?? 0,
  ]);

  return Object.fromEntries(entries) as Record<TStatus, number>;
}

/** Posts by status, plus the ones published in the last 30 days. */
async function getPostsStats(): Promise<PostsStats> {
  const now = new Date();
  const publishedSince = new Date(
    now.getTime() - PUBLISHED_WINDOW_DAYS * DAY_MS,
  );

  const [rows, publishedLast30Days] = await Promise.all([
    db.post.groupBy({ by: ["status"], _count: { _all: true } }),
    db.post.count({ where: { publishedAt: { gte: publishedSince } } }),
  ]);

  return {
    byStatus: toStatusCounts(Object.values(PostStatus), rows),
    publishedLast30Days,
  };
}

/** Comments by status (soft-deleted rows excluded), plus the last 7 days. */
async function getCommentsStats(): Promise<CommentsStats> {
  const now = new Date();
  const createdSince = new Date(
    now.getTime() - NEW_COMMENT_WINDOW_DAYS * DAY_MS,
  );

  const [rows, last7Days] = await Promise.all([
    db.comment.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    db.comment.count({
      where: { deletedAt: null, createdAt: { gte: createdSince } },
    }),
  ]);

  return {
    byStatus: toStatusCounts(Object.values(CommentStatus), rows),
    last7Days,
  };
}

type DailySignupRow = {
  day: string;
  count: bigint;
};

/**
 * Signups per Tehran day since an instant. `$queryRaw` is used as a tagged
 * template (never `$queryRawUnsafe`), so the cutoff stays a bound parameter.
 * The table name is quoted because Better Auth maps User to "user".
 */
function listDailySignupRows(since: Date): Promise<DailySignupRow[]> {
  return db.$queryRaw<DailySignupRow[]>`
    SELECT to_char(
             date_trunc('day', ("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tehran'),
             'YYYY-MM-DD'
           ) AS "day",
           count(*) AS "count"
    FROM "user"
    WHERE "createdAt" >= ${since}
    GROUP BY date_trunc('day', ("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tehran')
    ORDER BY 1 ASC
  `;
}

/**
 * Expands the rows into one point per day, oldest first, so a day without
 * signups is a visible zero instead of a gap in the chart.
 */
export function fillDailySignups(
  rows: readonly DailySignupPoint[],
  days: number,
  today: string,
): DailySignupPoint[] {
  const counts = new Map(rows.map((row) => [row.day, row.count]));

  return Array.from({ length: days }, (_, index) => {
    const day = addDays(today, index - (days - 1));
    return { day, count: counts.get(day) ?? 0 };
  });
}

async function getDailySignups(now: Date): Promise<DailySignupPoint[]> {
  const today = tehranDayOf(now);
  const firstDay = addDays(today, -(DAILY_SIGNUP_DAYS - 1));

  const rows = await listDailySignupRows(tehranDayStartUtc(firstDay));

  // count(*) comes back as a bigint, which is not serializable.
  return fillDailySignups(
    rows.map((row) => ({ day: row.day, count: Number(row.count) })),
    DAILY_SIGNUP_DAYS,
    today,
  );
}

/** Users total, banned, new in 7 and 30 days, and daily signups. */
async function getUsersStats(): Promise<UsersStats> {
  const now = new Date();
  const last7DaysSince = new Date(now.getTime() - NEW_USER_WINDOW_DAYS * DAY_MS);
  const last30DaysSince = new Date(
    now.getTime() - RETURNING_USER_WINDOW_DAYS * DAY_MS,
  );

  const [total, banned, last7Days, last30Days, dailySignups] =
    await Promise.all([
      db.user.count(),
      // Same rule as the users list: an expired temporary ban is not a ban.
      db.user.count({
        where: {
          banned: true,
          OR: [{ banExpires: null }, { banExpires: { gt: now } }],
        },
      }),
      db.user.count({ where: { createdAt: { gte: last7DaysSince } } }),
      db.user.count({ where: { createdAt: { gte: last30DaysSince } } }),
      getDailySignups(now),
    ]);

  return { total, banned, last7Days, last30Days, dailySignups };
}

/** The newest audit rows, for the viewers allowed to read the log. */
async function getRecentAudit() {
  const rows = await db.auditLog.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: RECENT_AUDIT_LIMIT,
    select: auditLogSelect,
  });

  return rows.map((row) => toAuditLogListItem(row));
}

// The cached blocks. "use cache" must not read the session, cookies or
// headers, so the permission checks live in getAdminOverview below.

async function getCachedPostsStats(): Promise<PostsStats> {
  "use cache";
  cacheTag(ADMIN_STATS_CACHE_TAG);
  cacheLife("minutes");

  return getPostsStats();
}

async function getCachedCommentsStats(): Promise<CommentsStats> {
  "use cache";
  cacheTag(ADMIN_STATS_CACHE_TAG);
  cacheLife("minutes");

  return getCommentsStats();
}

async function getCachedUsersStats(): Promise<UsersStats> {
  "use cache";
  cacheTag(ADMIN_STATS_CACHE_TAG);
  cacheLife("minutes");

  return getUsersStats();
}

async function getCachedRecentAudit() {
  "use cache";
  cacheTag(ADMIN_STATS_CACHE_TAG);
  cacheLife("minutes");

  return getRecentAudit();
}

/**
 * The admin overview. A block is read only when the viewer holds its
 * permission; otherwise it is null and nothing is queried for it. The checks
 * run here, outside the cached readers, so no viewer ever sees a block they
 * may not read.
 */
export async function getAdminOverview(): Promise<AdminOverview> {
  const [canReviewPosts, canModerateComments, canListUsers, canReadAuditLog] =
    await Promise.all([
      hasPermission({ post: ["review"] }),
      hasPermission({ comment: ["moderate"] }),
      hasPermission({ user: ["list"] }),
      hasPermission({ auditLog: ["read"] }),
    ]);

  const [posts, comments, users, recentAudit] = await Promise.all([
    canReviewPosts ? getCachedPostsStats() : null,
    canModerateComments ? getCachedCommentsStats() : null,
    canListUsers ? getCachedUsersStats() : null,
    canReadAuditLog ? getCachedRecentAudit() : null,
  ]);

  return { posts, comments, users, recentAudit };
}

// The writes never call updateTag: the blocks expire on the cacheLife timer,
// so an action never waits on a cache invalidation.
