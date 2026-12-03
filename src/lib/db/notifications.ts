import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { CommentStatus } from "@/src/generated/prisma/enums";
import { db } from "@/src/lib/db";
import {
  NOTIFICATION_LIST_LIMIT,
  readCutoff,
  visibleNotificationsWhere,
} from "@/src/lib/notification";
import {
  buildApprovedCommentNotifications,
  buildRejectedCommentNotifications,
  type CommentNotificationInput,
} from "@/src/lib/notification";

// Never select more columns than the menu renders.
const notificationListSelect = {
  id: true,
  type: true,
  postId: true,
  postTitle: true,
  commentId: true,
  reason: true,
  readAt: true,
  createdAt: true,
  post: { select: { slug: true } },
} satisfies Prisma.NotificationSelect;

export type NotificationListRow = Prisma.NotificationGetPayload<{
  select: typeof notificationListSelect;
}>;

export async function listVisibleNotifications(
  userId: string,
  now: number,
): Promise<NotificationListRow[]> {
  return db.notification.findMany({
    where: visibleNotificationsWhere(userId, now),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: NOTIFICATION_LIST_LIMIT,
    select: notificationListSelect,
  });
}

// Every unread row of the user, not only the ones the menu can show.
export async function countUnreadNotifications(
  userId: string,
): Promise<number> {
  return db.notification.count({ where: { userId, readAt: null } });
}

export type NotificationMenuData = {
  rows: NotificationListRow[];
  unreadCount: number;
};

/**
 * Both reads share one timestamp, so the list and the count always agree.
 * The clock is read here instead of in the component: a component must stay
 * pure, and this module already owns every notification query.
 */
export async function getNotificationMenuData(
  userId: string,
): Promise<NotificationMenuData> {
  const now = Date.now();

  const [rows, unreadCount] = await Promise.all([
    listVisibleNotifications(userId, now),
    countUnreadNotifications(userId),
  ]);

  return { rows, unreadCount };
}

// Ownership is part of the filter, so a guessed id can never touch another row.
export async function markNotificationRead(
  userId: string,
  id: number,
  now: number,
): Promise<void> {
  await db.notification.updateMany({
    where: { id, userId, readAt: null },
    data: { readAt: new Date(now) },
  });
}

export async function markAllNotificationsRead(
  userId: string,
  now: number,
): Promise<void> {
  await db.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date(now) },
  });
}

// Only expired read rows of the user: an unread row never matches.
export async function deleteExpiredNotifications(
  userId: string,
  now: number,
): Promise<void> {
  await db.notification.deleteMany({
    where: { userId, readAt: { lte: readCutoff(now) } },
  });
}

/** A comment whose change should notify someone; ids only, never client data. */
export type CommentNotificationChange = {
  id: number;
  /** Status before the change; null when the comment was just created. */
  previousStatus: CommentStatus | null;
};

type CommentNotificationRow = Prisma.CommentGetPayload<{
  select: {
    id: true;
    postId: true;
    authorId: true;
    parentId: true;
    parent: { select: { authorId: true } };
    post: { select: { title: true; authorId: true } };
  };
}>;

// One read for the whole batch: the post title and the parent author are never
// taken from the browser, only from the rows the caller just handled.
async function readCommentNotificationInputs(
  changes: readonly CommentNotificationChange[],
): Promise<CommentNotificationInput[]> {
  if (changes.length === 0) return [];

  const previousStatusById = new Map(
    changes.map((change) => [change.id, change.previousStatus]),
  );

  const rows: CommentNotificationRow[] = await db.comment.findMany({
    where: { id: { in: changes.map((change) => change.id) }, deletedAt: null },
    select: {
      id: true,
      postId: true,
      authorId: true,
      parentId: true,
      parent: { select: { authorId: true } },
      post: { select: { title: true, authorId: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    postId: row.postId,
    postTitle: row.post.title,
    postAuthorId: row.post.authorId,
    authorId: row.authorId,
    parentId: row.parentId,
    parentAuthorId: row.parent?.authorId ?? null,
    previousStatus: previousStatusById.get(row.id) ?? null,
  }));
}

// One query for the whole batch: a row that already exists is never repeated,
// so approve -> reject -> approve still sends a single notification.
async function createCommentNotifications(
  rows: readonly Prisma.NotificationUncheckedCreateInput[],
): Promise<void> {
  if (rows.length === 0) return;

  const existing = await db.notification.findMany({
    where: {
      OR: rows.map((row) => ({
        userId: row.userId,
        type: row.type,
        commentId: row.commentId,
      })),
    },
    select: { userId: true, type: true, commentId: true },
  });

  const seen = new Set(
    existing.map((row) => `${row.userId}|${row.type}|${row.commentId}`),
  );
  const fresh = rows.filter(
    (row) => !seen.has(`${row.userId}|${row.type}|${row.commentId}`),
  );

  if (fresh.length === 0) return;
  await db.notification.createMany({ data: [...fresh] });
}

/** Notifies the parent author and the post author of newly approved comments. */
export async function notifyCommentApproved(
  changes: readonly CommentNotificationChange[],
): Promise<void> {
  if (changes.length === 0) return;

  const comments = await readCommentNotificationInputs(changes);
  await createCommentNotifications(buildApprovedCommentNotifications(comments));
}

/** Tells the authors that their comment was rejected, with the reason. */
export async function notifyCommentRejected(
  changes: readonly CommentNotificationChange[],
  reason: string | undefined,
  moderatorId: string,
): Promise<void> {
  if (changes.length === 0) return;

  const comments = await readCommentNotificationInputs(changes);
  await createCommentNotifications(
    buildRejectedCommentNotifications(comments, reason, moderatorId),
  );
}
