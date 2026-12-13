import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { PostStatus } from "@/src/generated/prisma/enums";
import { db } from "@/src/lib/db";
import type {
  DashboardPostItem,
  DashboardRejectedPostItem,
  DashboardRejectedPosts,
  DashboardStats,
} from "@/src/lib/types/dashboard-home.types";

/**
 * Every list on the home page shows five rows. The rejected list also reads the
 * sixth row: its existence is what makes the "see all" link worth showing.
 */
export const HOME_LIST_LIMIT = 5;

// Never select more columns than the home page renders.
const recentPostSelect = {
  id: true,
  title: true,
  status: true,
  updatedAt: true,
} satisfies Prisma.PostSelect;

const rejectedPostSelect = {
  id: true,
  title: true,
  rejectionReason: true,
} satisfies Prisma.PostSelect;

type RecentPostRow = Prisma.PostGetPayload<{ select: typeof recentPostSelect }>;

type RejectedPostRow = Prisma.PostGetPayload<{
  select: typeof rejectedPostSelect;
}>;

/**
 * The counts of the home page. Ownership is part of the filter, so the page
 * shows the viewer's own work whichever role the viewer holds. Nothing here is
 * cached: the numbers belong to one user and are read at request time.
 */
export async function getDashboardStats(
  userId: string,
): Promise<DashboardStats> {
  const [statusRows, likes] = await Promise.all([
    db.post.groupBy({
      by: ["status"],
      where: { authorId: userId },
      _count: { _all: true },
    }),
    // A like counts only while its post is published: an unpublished post is
    // not on the blog, so nobody is reading it.
    db.postLike.count({
      where: { post: { authorId: userId, status: PostStatus.PUBLISHED } },
    }),
  ]);

  const countOf = (status: PostStatus): number =>
    statusRows.find((row) => row.status === status)?._count._all ?? 0;

  return {
    totalPosts: statusRows.reduce((sum, row) => sum + row._count._all, 0),
    published: countOf(PostStatus.PUBLISHED),
    pending: countOf(PostStatus.PENDING),
    draft: countOf(PostStatus.DRAFT),
    likes,
  };
}

/** The five posts the user touched last, newest change first. */
export async function listRecentOwnPosts(
  userId: string,
): Promise<DashboardPostItem[]> {
  const rows: RecentPostRow[] = await db.post.findMany({
    where: { authorId: userId },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    take: HOME_LIST_LIMIT,
    select: recentPostSelect,
  });

  return rows.map((row) => ({
    id: String(row.id),
    title: row.title,
    status: row.status,
    updatedAt: row.updatedAt,
  }));
}

/** The rejected posts of this user, newest change first. */
export async function listRejectedOwnPosts(
  userId: string,
): Promise<DashboardRejectedPosts> {
  const rows: RejectedPostRow[] = await db.post.findMany({
    where: { authorId: userId, status: PostStatus.REJECTED },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    take: HOME_LIST_LIMIT + 1,
    select: rejectedPostSelect,
  });

  const items: DashboardRejectedPostItem[] = rows
    .slice(0, HOME_LIST_LIMIT)
    .map((row) => ({
      id: String(row.id),
      title: row.title,
      rejectionReason: row.rejectionReason,
    }));

  return { items, hasMore: rows.length > HOME_LIST_LIMIT };
}
