import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { CommentStatus } from "@/src/generated/prisma/enums";
import {
  COMMENT_MAX_DEPTH,
  COMMENTS_PAGE_SIZE,
} from "@/src/lib/constants/comments.constants";
import { hasPermission } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import { notifyCommentApproved } from "@/src/lib/db/notifications";
import { publishedPostWhere } from "@/src/lib/db/public-posts";
import type {
  CommentAuthorDto,
  CommentNodeDto,
  CommentReplyDto,
  CommentReplyTarget,
  CommentsPage,
  VisibleCommentReplyDto,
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

// The author may delete their own comment; a moderator may delete any comment.
// The post author has no special right.
const canDeleteComment = (
  comment: ThreadCommentRow,
  viewerId: string | null,
  canModerate: boolean,
): boolean =>
  viewerId !== null && (canModerate || comment.authorId === viewerId);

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

type ParentContext = { id: number; name: string; visible: boolean } | null;

const toReplyTarget = (parent: ParentContext): CommentReplyTarget | null =>
  // A hidden parent keeps its name on the server: the reply only says that it
  // answers something this viewer cannot see.
  parent !== null && parent.visible
    ? { commentId: parent.id, name: parent.name }
    : null;

const toVisibleReply = (
  comment: ThreadCommentRow,
  parent: ParentContext,
  viewerId: string | null,
  canModerate: boolean,
): VisibleCommentReplyDto => ({
  id: comment.id,
  placeholder: false,
  body: comment.body,
  createdAt: comment.createdAt.toISOString(),
  isPending: comment.status === CommentStatus.PENDING,
  author: toAuthor(comment.author),
  canDelete: canDeleteComment(comment, viewerId, canModerate),
  replyTo: toReplyTarget(parent),
});

type ThreadEntry = { createdAt: number; id: number; node: CommentReplyDto };

/**
 * Every descendant of one root as a flat list, oldest first. The stored depth
 * is not used for layout: the list is ordered by time, and a parent is always
 * older than its replies, so the conversation still reads in order.
 */
const collectThread = (
  root: ThreadCommentRow,
  childrenByParent: Map<number, ThreadCommentRow[]>,
  viewerId: string | null,
  canModerate: boolean,
): CommentReplyDto[] => {
  const entries: ThreadEntry[] = [];

  const walk = (comment: ThreadCommentRow, parent: ParentContext): void => {
    const visible = isVisible(comment, viewerId);
    const context: ParentContext = {
      id: comment.id,
      name: buildAuthorName(comment.author),
      visible,
    };

    const beforeChildren = entries.length;
    for (const child of childrenByParent.get(comment.id) ?? []) {
      walk(child, context);
    }
    const hasVisibleDescendant = entries.length > beforeChildren;

    if (!visible) {
      // A hidden comment survives only as a placeholder for its visible
      // descendants; without one it is dropped from the thread.
      if (hasVisibleDescendant) {
        entries.push({
          createdAt: comment.createdAt.getTime(),
          id: comment.id,
          node: { id: comment.id, placeholder: true },
        });
      }
      return;
    }

    entries.push({
      createdAt: comment.createdAt.getTime(),
      id: comment.id,
      node: toVisibleReply(comment, parent, viewerId, canModerate),
    });
  };

  for (const child of childrenByParent.get(root.id) ?? []) {
    walk(child, {
      id: root.id,
      name: buildAuthorName(root.author),
      visible: isVisible(root, viewerId),
    });
  }

  // id breaks the tie: two comments can share the same millisecond.
  entries.sort((a, b) => a.createdAt - b.createdAt || a.id - b.id);

  return entries.map((entry) => entry.node);
};

const renderRoot = (
  root: ThreadCommentRow,
  childrenByParent: Map<number, ThreadCommentRow[]>,
  viewerId: string | null,
  canModerate: boolean,
): CommentNodeDto | null => {
  const replies = collectThread(root, childrenByParent, viewerId, canModerate);

  // A hidden root survives only as a placeholder for its visible replies.
  if (!isVisible(root, viewerId)) {
    return replies.length > 0
      ? { id: root.id, placeholder: true, replies }
      : null;
  }

  return {
    id: root.id,
    placeholder: false,
    body: root.body,
    createdAt: root.createdAt.toISOString(),
    isPending: root.status === CommentStatus.PENDING,
    author: toAuthor(root.author),
    canDelete: canDeleteComment(root, viewerId, canModerate),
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

  // The permission is read here instead of being passed in: a caller flag could
  // otherwise widen who is allowed to delete a comment.
  const canModerate = await hasPermission({ comment: ["moderate"] });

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
    .map((root) => renderRoot(root, childrenByParent, viewerId, canModerate))
    .filter((node): node is CommentNodeDto => node !== null);

  return { comments, nextCursor };
}

export type GetCommentThreadInput = {
  commentId: number;
  viewerId: string | null;
};

/**
 * One whole thread, resolved from any comment inside it, in the same shape and
 * with the same visibility rules as getPostComments. A write answers with this
 * so the list can patch one thread instead of re-reading the page.
 */
export async function getCommentThread(
  input: GetCommentThreadInput,
): Promise<CommentNodeDto | null> {
  // The row is read without a visibility filter: a comment the viewer just hid
  // must still resolve the thread it belongs to.
  const target = await db.comment.findFirst({
    where: { id: input.commentId },
    select: { id: true, rootId: true },
  });

  if (target === null) return null;

  const rootId = target.rootId ?? target.id;
  const canModerate = await hasPermission({ comment: ["moderate"] });

  const rows = await db.comment.findMany({
    where: { OR: [{ rootId }, { id: rootId }] },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: threadCommentSelect,
  });

  const root = rows.find((row) => row.id === rootId);
  if (root === undefined) return null;

  return renderRoot(root, groupByParent(rows), input.viewerId, canModerate);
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

export type SoftDeleteCommentInput = {
  commentId: number;
  actorId: string;
  /** True when the actor holds comment:moderate, so ownership is not required. */
  canModerate: boolean;
};

export type SoftDeleteCommentOutcome = {
  postId: number;
  previousStatus: CommentStatus;
  rootId: number;
};

/**
 * Soft deletes one comment: the row stays so its replies keep their place in
 * the thread. Ownership is part of the query, so a guessed id can never delete
 * another author's comment. Returns null when nothing was deleted.
 */
export async function softDeleteComment(
  input: SoftDeleteCommentInput,
): Promise<SoftDeleteCommentOutcome | null> {
  const row = await db.comment.findFirst({
    where: {
      id: input.commentId,
      deletedAt: null,
      ...(input.canModerate ? {} : { authorId: input.actorId }),
    },
    select: { id: true, postId: true, status: true, rootId: true },
  });

  if (row === null) return null;

  // The `deletedAt: null` guard keeps a second delete from overwriting the
  // first timestamp, and the count tells us whether this call was the one.
  const updated = await db.comment.updateMany({
    where: { id: row.id, deletedAt: null },
    data: { deletedAt: new Date() },
  });

  if (updated.count === 0) return null;

  return {
    postId: row.postId,
    previousStatus: row.status,
    rootId: row.rootId ?? row.id,
  };
}
