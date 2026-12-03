import { connection } from "next/server";

import { getNotificationMenuData } from "@/src/lib/db/notifications";
import {
  getNotificationHref,
  getNotificationMessage,
} from "@/src/lib/notification";
import NotificationMenu, {
  type NotificationMenuItem,
} from "./notification-menu";

// Built once: formatting a date is not a request-time value, reading Date.now() is.
const TIME_FORMAT = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Tehran",
});

type NotificationBellProps = {
  userId: string;
};

export default async function NotificationBell({
  userId,
}: NotificationBellProps) {
  // The list is read against the current time, so rendering waits for the
  // request instead of producing a value that could be shared by every user.
  await connection();

  const { rows, unreadCount } = await getNotificationMenuData(userId);

  // Only serializable values cross into the client component.
  const items: NotificationMenuItem[] = rows.map((row) => ({
    id: row.id,
    message: getNotificationMessage(row.type, row.postTitle),
    reason: row.reason,
    href: getNotificationHref({
      type: row.type,
      postId: row.postId,
      postSlug: row.post?.slug ?? null,
      commentId: row.commentId,
    }),
    isRead: row.readAt !== null,
    timeLabel: TIME_FORMAT.format(row.createdAt),
  }));

  return <NotificationMenu items={items} unreadCount={unreadCount} />;
}
