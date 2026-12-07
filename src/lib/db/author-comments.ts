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
 * Comments written by other users on the current user's published posts.
 * Ownership is enforced inside the query, so a crafted cursor cannot widen it.
 * Nothing here is cached: the list is per-user and read at request time.
 */
export async function listAuthorComments(
  userId: string,
  cursor?: number,
): Promise<{ items: AuthorCommentItem[]; nextCursor: number | null }> {
  const rows = await db.comment.findMany({
    where: {
      status: CommentStatus.APPROVED,
      deletedAt: null,
      authorId: { not: userId },
      post: {
        authorId: userId,
        status: PostStatus.PUBLISHED,
      },
    },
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
