import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { CommentStatus } from "@/src/generated/prisma/enums";
import {
  COMMENT_MAX_DEPTH,
  COMMENTS_PAGE_SIZE,
} from "@/src/lib/constants/comments.constants";
import { db } from "@/src/lib/db";
import { notifyCommentApproved } from "@/src/lib/db/notifications";
import { publishedPostWhere } from "@/src/lib/db/public-posts";
import type {
  CommentAuthorDto,
  CommentNodeDto,
  CommentsPage,
} from "@/src/lib/types/comment.types";

// Never select more columns than a rendered comment needs.
const threadCommentSelect = {
  id: true,
  body: true,
  status: true,
  postId: true,
  authorId: true,
  parentId: true,
  rootId: true,
  depth: true,
  deletedAt: true,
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
} satisfies Prisma.CommentSelect;

type ThreadCommentRow = Prisma.CommentGetPayload<{
  select: typeof threadCommentSelect;
}>;

// Same rule as the public post author: first and last name, with the account
// name as the fallback for a profile that was never completed.
const buildAuthorName = (author: ThreadCommentRow["author"]): string => {
  const fullName = [author.firstName, author.lastName]
    .map((part) => part?.trim() ?? "")
    .filter((part) => part !== "")
    .join(" ");

  return fullName === "" ? author.name : fullName;
};

const toAuthor = (author: ThreadCommentRow["author"]): CommentAuthorDto => ({
  id: author.id,
  name: buildAuthorName(author),
  image: author.image,
});

// Hidden rows never leave the server. The viewer only sees their own pending
// comments; a deleted comment is hidden even from its author.
const isVisible = (
  comment: ThreadCommentRow,
  viewerId: string | null,
): boolean => {
  if (comment.deletedAt !== null) return false;
  if (comment.status === CommentStatus.APPROVED) return true;
  return (
    comment.status === CommentStatus.PENDING &&
    viewerId !== null &&
    comment.authorId === viewerId
  );
};

const groupByParent = (
  rows: readonly ThreadCommentRow[],
): Map<number, ThreadCommentRow[]> => {
  const childrenByParent = new Map<number, ThreadCommentRow[]>();

  for (const row of rows) {
    if (row.parentId === null) continue;

    const siblings = childrenByParent.get(row.parentId);
    if (siblings) {
      siblings.push(row);
    } else {
      childrenByParent.set(row.parentId, [row]);
    }
  }

  return childrenByParent;
};

type ParentContext = { name: string; visible: boolean } | null;

const renderNode = (
  comment: ThreadCommentRow,
  childrenByParent: Map<number, ThreadCommentRow[]>,
  viewerId: string | null,
  parent: ParentContext,
): CommentNodeDto | null => {
  const context: ParentContext = {
    name: buildAuthorName(comment.author),
    visible: isVisible(comment, viewerId),
  };

  // Rows arrive oldest first, so the replies keep their chronological order.
  const replies = (childrenByParent.get(comment.id) ?? [])
    .map((child) => renderNode(child, childrenByParent, viewerId, context))
    .filter((node): node is CommentNodeDto => node !== null);

  // A hidden comment survives only as a placeholder for its visible replies.
  if (!context.visible) {
    return replies.length > 0
      ? {
          id: comment.id,
          placeholder: true,
          depth: comment.depth,
          replies,
        }
      : null;
  }

  return {
    id: comment.id,
    placeholder: false,
    body: comment.body,
    createdAt: comment.createdAt.toISOString(),
    depth: comment.depth,
    isPending: comment.status === CommentStatus.PENDING,
    author: toAuthor(comment.author),
    // Only a reply at the deepest level needs the "in reply to" line; its
    // parent must be visible, otherwise the name would leak a hidden author.
    replyTo:
      parent !== null && parent.visible && comment.depth >= COMMENT_MAX_DEPTH
        ? { name: parent.name }
        : null,
    replies,
  };
};

export type GetPostCommentsInput = {
  postId: number;
  cursor?: number | null;
  viewerId?: string | null;
};

/**
 * One page of top-level comments, newest first, with the whole thread of every
 * root loaded in a second query. Nothing here is cached: a new comment must
 * appear on the next read.
 */
export async function getPostComments(
  input: GetPostCommentsInput,
): Promise<CommentsPage> {
  const viewerId = input.viewerId ?? null;

  // One extra row tells us whether another page exists.
  const rootRows = await db.comment.findMany({
    where: { postId: input.postId, parentId: null },
    orderBy: { id: "desc" },
    take: COMMENTS_PAGE_SIZE + 1,
    ...(input.cursor === null || input.cursor === undefined
      ? {}
      : { cursor: { id: input.cursor }, skip: 1 }),
    select: threadCommentSelect,
  });

  const roots = rootRows.slice(0, COMMENTS_PAGE_SIZE);
  const nextCursor =
    rootRows.length > COMMENTS_PAGE_SIZE && roots.length > 0
      ? roots[roots.length - 1].id
      : null;

  if (roots.length === 0) {
    return { comments: [], nextCursor };
  }

  const rootIds = roots.map((root) => root.id);
  const threadRows = await db.comment.findMany({
    where: {
      OR: [{ rootId: { in: rootIds } }, { id: { in: rootIds } }],
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: threadCommentSelect,
  });

  const childrenByParent = groupByParent(threadRows);

  const comments = roots
    .map((root) => renderNode(root, childrenByParent, viewerId, null))
    .filter((node): node is CommentNodeDto => node !== null);

  return { comments, nextCursor };
}

// A comment can only be written on a post the public can already read.
export async function getPublishedPostForComment(
  postId: number,
): Promise<{ id: number } | null> {
  return db.post.findFirst({
    where: { ...publishedPostWhere, id: postId },
    select: { id: true },
  });
}

// The target of a reply: same post, approved and not deleted.
export async function getApprovedReplyParent(
  postId: number,
  parentId: number,
): Promise<{ id: number; rootId: number | null; depth: number } | null> {
  return db.comment.findFirst({
    where: {
      id: parentId,
      postId,
      status: CommentStatus.APPROVED,
      deletedAt: null,
    },
    select: { id: true, rootId: true, depth: true },
  });
}

export type CreateCommentRowInput = {
  postId: number;
  authorId: string;
  body: string;
  parent: { id: number; rootId: number | null; depth: number } | null;
  status: CommentStatus;
};

export async function createCommentRow(
  input: CreateCommentRowInput,
): Promise<number> {
  // A reply always points at its real parent; `rootId` is the thread it belongs
  // to and the depth is clamped, so a forged parent can never create a deeper
  // level than the UI supports.
  const rootId =
    input.parent === null ? null : (input.parent.rootId ?? input.parent.id);
  const depth =
    input.parent === null
      ? 0
      : Math.min(input.parent.depth + 1, COMMENT_MAX_DEPTH);

  const created = await db.comment.create({
    data: {
      postId: input.postId,
      authorId: input.authorId,
      body: input.body,
      status: input.status,
      parentId: input.parent?.id ?? null,
      rootId,
      depth,
    },
    select: { id: true },
  });

  // A comment that is visible right away notifies its parent author and the
  // post author. This runs after the insert and must never fail it.
  if (input.status === CommentStatus.APPROVED) {
    try {
      await notifyCommentApproved([{ id: created.id, previousStatus: null }]);
    } catch (error) {
      console.error("[comments] notification failed", error);
    }
  }

  return created.id;
}
