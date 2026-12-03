import type { Prisma } from "@/src/generated/prisma/client";
import { NotificationType } from "@/src/generated/prisma/enums";
import type { ReviewDecision } from "@/src/lib/post-review";

/** How long a read notification stays visible after it was read. */
export const NOTIFICATION_READ_TTL_MS = 24 * 60 * 60 * 1000;

/** The menu shows the newest items only; the unread count is not capped. */
export const NOTIFICATION_LIST_LIMIT = 20;

/** Every count above this collapses into "99+" in the badge. */
export const NOTIFICATION_COUNT_CAP = 99;

// Date before which a read notification is expired.
export function readCutoff(now: number): Date {
  return new Date(now - NOTIFICATION_READ_TTL_MS);
}

// Visible = unread OR read after the cutoff. An unread row never expires.
export function visibleNotificationsWhere(
  userId: string,
  now: number,
): Prisma.NotificationWhereInput {
  return {
    userId,
    OR: [{ readAt: null }, { readAt: { gt: readCutoff(now) } }],
  };
}

const MESSAGE_BY_TYPE: Record<NotificationType, (postTitle: string) => string> =
  {
    [NotificationType.POST_APPROVED]: (postTitle) =>
      `مقاله‌ی «${postTitle}» تأیید و منتشر شد.`,
    [NotificationType.POST_REJECTED]: (postTitle) =>
      `مقاله‌ی «${postTitle}» رد شد.`,
    [NotificationType.POST_TAKEN_DOWN]: (postTitle) =>
      `مقاله‌ی «${postTitle}» از انتشار خارج شد.`,
    [NotificationType.COMMENT_REJECTED]: (postTitle) =>
      `دیدگاه شما برای مقاله‌ی «${postTitle}» رد شد.`,
    [NotificationType.COMMENT_REPLY]: (postTitle) =>
      `به دیدگاه شما برای مقاله‌ی «${postTitle}» پاسخ داده شد.`,
    [NotificationType.POST_NEW_COMMENT]: (postTitle) =>
      `دیدگاه جدیدی برای مقاله‌ی «${postTitle}» ثبت شد.`,
  };

// Persian message per type. title is the post title snapshot.
export function getNotificationMessage(
  type: NotificationType,
  postTitle: string,
): string {
  return MESSAGE_BY_TYPE[type](postTitle);
}

// Link to the author's editor page, or null when the post no longer exists.
export function getNotificationHref(postId: number | null): string | null {
  return postId === null ? null : `/dashboard/posts/${postId}/edit`;
}

const TYPE_BY_DECISION: Record<ReviewDecision, NotificationType> = {
  approve: NotificationType.POST_APPROVED,
  reject: NotificationType.POST_REJECTED,
  takedown: NotificationType.POST_TAKEN_DOWN,
};

/** Builds the row written in the same transaction as the status change. */
export function buildReviewNotificationData(input: {
  action: ReviewDecision;
  userId: string;
  postId: number;
  postTitle: string;
  reason: string | null;
}): Prisma.NotificationUncheckedCreateInput {
  const type = TYPE_BY_DECISION[input.action];

  return {
    userId: input.userId,
    type,
    postId: input.postId,
    postTitle: input.postTitle,
    // An approval carries no reason; reject and takedown keep what was typed.
    reason: type === NotificationType.POST_APPROVED ? null : input.reason,
  };
}

// "99+" when the count is above the cap, else the number as a string.
export function formatNotificationCount(count: number): string {
  return count > NOTIFICATION_COUNT_CAP
    ? `${NOTIFICATION_COUNT_CAP}+`
    : String(count);
}
