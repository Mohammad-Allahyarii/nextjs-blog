import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { CommentStatus, PostStatus } from "@/src/generated/prisma/enums";
import { COMMENTS_PAGE_SIZE } from "@/src/lib/constants/comments.constants";
import { db } from "@/src/lib/db";

export type AuthorCommentItem = {
  id: number;
  body: string;
  createdAt: Date;
  author: {
    id: string;
    name: string;
    firstName: string | null;
    lastName: string | null;
    image: string | null;
  };
  post: {
    title: string;
    slug: string;
  };
};

const authorCommentSelect = {
  id: true,
  body: true,
  createdAt: true,
  author: {
    select: {
      id: true,
      name: true,
      firstName: true,
      lastName: true,
      image: true,
    },
  },
  post: {
    select: {
      title: true,
      slug: true,
    },
  },
} satisfies Prisma.CommentSelect;

/**
 * Turns the "page size + 1" rows returned by Prisma into a page and a cursor.
 * Kept pure so the pagination rule can be tested without a database.
 */
export function paginateAuthorComments<T extends { id: number }>(
  rows: readonly T[],
): { items: T[]; nextCursor: number | null } {
  const items = rows.slice(0, COMMENTS_PAGE_SIZE);
  const nextCursor =
    rows.length > COMMENTS_PAGE_SIZE && items.length > 0
      ? items[items.length - 1].id
      : null;

  return { items, nextCursor };
}

/**
 * The one visibility rule of the author's comments: an approved comment that is
 * still there, written by someone else, on one of this user's published posts.
 * Exported so the home page reads the same rows as /dashboard/comments.
 * Ownership is part of the filter, so a crafted cursor cannot widen it.
 */
export const authorCommentWhere = (
  userId: string,
): Prisma.CommentWhereInput => ({
  status: CommentStatus.APPROVED,
  deletedAt: null,
  authorId: { not: userId },
  post: {
    authorId: userId,
    status: PostStatus.PUBLISHED,
  },
});

/**
 * Comments written by other users on the current user's published posts.
 * Nothing here is cached: the list is per-user and read at request time.
 */
export async function listAuthorComments(
  userId: string,
  cursor?: number,
): Promise<{ items: AuthorCommentItem[]; nextCursor: number | null }> {
  const rows = await db.comment.findMany({
    where: authorCommentWhere(userId),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: COMMENTS_PAGE_SIZE + 1,
    ...(cursor === undefined
      ? {}
      : { cursor: { id: cursor }, skip: 1 }),
    select: authorCommentSelect,
  });

  const { items, nextCursor } = paginateAuthorComments(rows);
  return { items, nextCursor };
}

/**
 * The newest few of the same rows, for the home page. The rule above is the
 * only filter, so the two screens can never disagree about what is visible.
 */
export async function listRecentAuthorComments(
  userId: string,
  limit: number,
): Promise<AuthorCommentItem[]> {
  return db.comment.findMany({
    where: authorCommentWhere(userId),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
    select: authorCommentSelect,
  });
}
