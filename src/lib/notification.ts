import type { Prisma } from "@/src/generated/prisma/client";
import {
  CommentStatus,
  NotificationType,
} from "@/src/generated/prisma/enums";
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

/** Comment types that link to the comment instead of the editor page. */
const COMMENT_NOTIFICATION_TYPES = new Set<NotificationType>([
  NotificationType.COMMENT_REJECTED,
  NotificationType.COMMENT_REPLY,
  NotificationType.POST_NEW_COMMENT,
]);

export type NotificationHrefTarget = {
  type: NotificationType;
  postId: number | null;
  /** Slug of the post, read through the post relation. */
  postSlug: string | null;
  commentId: number | null;
};

/**
 * A comment notification jumps to the comment; a post notification opens the
 * editor page. A post that no longer exists has no target, so the row is not a
 * link at all.
 */
export function getNotificationHref(
  target: NotificationHrefTarget,
): string | null {
  if (target.postId === null) return null;

  if (!COMMENT_NOTIFICATION_TYPES.has(target.type)) {
    return `/dashboard/posts/${target.postId}/edit`;
  }

  // Without the slug and the comment there is no anchor to jump to.
  if (target.postSlug === null || target.commentId === null) return null;

  return `/blog/${target.postSlug}#comment-${target.commentId}`;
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

/** A comment read after the change, with the status it had before it. */
export type CommentNotificationInput = {
  id: number;
  postId: number;
  postTitle: string;
  postAuthorId: string;
  authorId: string;
  parentId: number | null;
  parentAuthorId: string | null;
  /** null when the comment was just created, so it was never notified. */
  previousStatus: CommentStatus | null;
};

/** One row per recipient and comment; the reason is only set on a rejection. */
export function buildApprovedCommentNotifications(
  comments: readonly CommentNotificationInput[],
): Prisma.NotificationUncheckedCreateInput[] {
  const rows: Prisma.NotificationUncheckedCreateInput[] = [];
  const seen = new Set<string>();

  const add = (
    userId: string,
    type: NotificationType,
    comment: CommentNotificationInput,
  ) => {
    // One notification per person per comment, even inside this same batch.
    const key = `${userId}|${type}|${comment.id}`;
    if (seen.has(key)) return;
    seen.add(key);

    rows.push({
      userId,
      type,
      postId: comment.postId,
      postTitle: comment.postTitle,
      commentId: comment.id,
    });
  };

  for (const comment of comments) {
    // Only a comment that just became APPROVED tells anyone about it.
    if (comment.previousStatus === CommentStatus.APPROVED) continue;

    const replyTo = comment.parentId === null ? null : comment.parentAuthorId;

    // The reply recipient is notified, unless they wrote the reply themselves.
    if (replyTo !== null && replyTo !== comment.authorId) {
      add(replyTo, NotificationType.COMMENT_REPLY, comment);
    }

    // One notification per person per comment: the reply recipient never also
    // gets a "new comment" row for the same comment.
    if (
      comment.postAuthorId !== comment.authorId &&
      comment.postAuthorId !== replyTo
    ) {
      add(comment.postAuthorId, NotificationType.POST_NEW_COMMENT, comment);
    }
  }

  return rows;
}

/** A rejection notifies the author, never the moderator who made the decision. */
export function buildRejectedCommentNotifications(
  comments: readonly CommentNotificationInput[],
  reason: string | undefined,
  moderatorId: string,
): Prisma.NotificationUncheckedCreateInput[] {
  return comments
    .filter(
      (comment) =>
        // An already rejected comment does not notify a second time.
        comment.previousStatus !== CommentStatus.REJECTED &&
        comment.authorId !== moderatorId,
    )
    .map((comment) => ({
      userId: comment.authorId,
      type: NotificationType.COMMENT_REJECTED,
      postId: comment.postId,
      postTitle: comment.postTitle,
      commentId: comment.id,
      reason: reason ?? null,
    }));
}

// "99+" when the count is above the cap, else the number as a string.
export function formatNotificationCount(count: number): string {
  return count > NOTIFICATION_COUNT_CAP
    ? `${NOTIFICATION_COUNT_CAP}+`
    : String(count);
}
