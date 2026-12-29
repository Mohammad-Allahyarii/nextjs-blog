import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { CommentStatus } from "@/src/generated/prisma/enums";
import { COMMENT_MODERATION_PAGE_SIZE } from "@/src/lib/constants/comments.constants";
import { db } from "@/src/lib/db";
import type {
  ModerationCommentListResult,
  ModerationCommentListItem,
} from "@/src/lib/types/comment-moderation.types";

const PARENT_SNIPPET_LENGTH = 120;

const moderationCommentSelect = {
  id: true,
  body: true,
  status: true,
  createdAt: true,
  deletedAt: true,
  depth: true,
  moderatedAt: true,
  author: {
    select: {
      id: true,
      name: true,
      firstName: true,
      lastName: true,
      image: true,
      email: true,
      banned: true,
    },
  },
  moderatedBy: { select: { name: true } },
  post: { select: { id: true, title: true, slug: true } },
  parent: { select: { body: true, deletedAt: true } },
} satisfies Prisma.CommentSelect;

type ModerationCommentRow = Prisma.CommentGetPayload<{
  select: typeof moderationCommentSelect;
}>;

// Same rule as the public pages: first and last name, account name as fallback.
const buildAuthorName = (author: ModerationCommentRow["author"]): string => {
  const fullName = [author.firstName, author.lastName]
    .map((part) => part?.trim() ?? "")
    .filter((part) => part !== "")
    .join(" ");

  return fullName === "" ? author.name : fullName;
};

const toParentSnippet = (
  parent: ModerationCommentRow["parent"],
): string | null => {
  if (parent === null || parent.deletedAt !== null) return null;

  return parent.body.length <= PARENT_SNIPPET_LENGTH
    ? parent.body
    : `${parent.body.slice(0, PARENT_SNIPPET_LENGTH).trimEnd()}…`;
};

const toListItem = (
  row: ModerationCommentRow,
): ModerationCommentListItem => ({
  id: row.id,
  body: row.body,
  status: row.status,
  createdAt: row.createdAt,
  deletedAt: row.deletedAt,
  depth: row.depth,
  moderatedAt: row.moderatedAt,
  moderatorName: row.moderatedBy?.name ?? null,
  author: {
    id: row.author.id,
    name: buildAuthorName(row.author),
    image: row.author.image,
    email: row.author.email,
    banned: row.author.banned ?? false,
  },
  post: { id: row.post.id, title: row.post.title, slug: row.post.slug },
  parentSnippet: toParentSnippet(row.parent),
});

export type ListCommentsForModerationInput = {
  status: CommentStatus;
  deleted: boolean;
  q?: string;
  page: number;
};

/**
 * One page of the moderation queue. Not cached: an action must be reflected on
 * the next read, and the queue changes on every comment.
 */
export async function listCommentsForModeration(
  input: ListCommentsForModerationInput,
): Promise<ModerationCommentListResult> {
  // The deleted view ignores the status tab and lists every soft-deleted row.
  const where: Prisma.CommentWhereInput = input.deleted
    ? { deletedAt: { not: null } }
    : { deletedAt: null, status: input.status };

  if (input.q) {
    where.OR = [
      { body: { contains: input.q, mode: "insensitive" } },
      { author: { name: { contains: input.q, mode: "insensitive" } } },
      { author: { email: { contains: input.q, mode: "insensitive" } } },
    ];
  }

  // The count runs first so an out-of-range page can be clamped before the
  // rows are read, instead of showing an empty page.
  const total = await db.comment.count({ where });
  const pageCount = Math.max(
    1,
    Math.ceil(total / COMMENT_MODERATION_PAGE_SIZE),
  );
  const page = Math.min(Math.max(1, input.page), pageCount);

  // The pending queue is a queue: the oldest submission is moderated first.
  const direction =
    !input.deleted && input.status === CommentStatus.PENDING ? "asc" : "desc";

  const rows = await db.comment.findMany({
    where,
    orderBy: [{ createdAt: direction }, { id: direction }],
    skip: (page - 1) * COMMENT_MODERATION_PAGE_SIZE,
    take: COMMENT_MODERATION_PAGE_SIZE,
    select: moderationCommentSelect,
  });

  return { items: rows.map(toListItem), total, page, pageCount };
}
