import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { db } from "@/src/lib/db";
import {
  NOTIFICATION_LIST_LIMIT,
  readCutoff,
  visibleNotificationsWhere,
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
