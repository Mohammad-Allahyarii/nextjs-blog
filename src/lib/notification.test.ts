import { describe, expect, it } from "vitest";

import { NotificationType } from "@/src/generated/prisma/enums";
import {
  NOTIFICATION_COUNT_CAP,
  NOTIFICATION_LIST_LIMIT,
  NOTIFICATION_READ_TTL_MS,
  buildReviewNotificationData,
  formatNotificationCount,
  getNotificationHref,
  getNotificationMessage,
  readCutoff,
  visibleNotificationsWhere,
} from "@/src/lib/notification";

const NOW = Date.UTC(2026, 2, 4, 5, 6, 7);
const USER_ID = "user_author";
const POST_ID = 12;
const POST_TITLE = "عنوان مقاله";
const POST_SLUG = "onvan-maghale";
const COMMENT_ID = 24;
const REASON = "دلیل رد مقاله";

describe("notification constants", () => {
  it("keeps the read window at exactly one day", () => {
    expect(NOTIFICATION_READ_TTL_MS).toBe(24 * 60 * 60 * 1000);
  });

  it("shows at most twenty items and caps the badge at ninety nine", () => {
    expect(NOTIFICATION_LIST_LIMIT).toBe(20);
    expect(NOTIFICATION_COUNT_CAP).toBe(99);
  });
});

describe("readCutoff", () => {
  it("returns exactly one day before now", () => {
    expect(readCutoff(NOW)).toEqual(new Date(Date.UTC(2026, 2, 3, 5, 6, 7)));
    expect(readCutoff(NOW).getTime()).toBe(NOW - 86_400_000);
  });
});

describe("visibleNotificationsWhere", () => {
  it("scopes the query to the user and keeps unread rows visible", () => {
    expect(visibleNotificationsWhere(USER_ID, NOW)).toEqual({
      userId: USER_ID,
      OR: [{ readAt: null }, { readAt: { gt: readCutoff(NOW) } }],
    });
  });

  it("filters read rows by the cutoff, not by their own timestamp", () => {
    const where = visibleNotificationsWhere(USER_ID, NOW);
    const [unread, read] = where.OR ?? [];

    expect(unread).toEqual({ readAt: null });
    expect(read).toHaveProperty("readAt.gt", readCutoff(NOW));
  });

  it("never returns a filter without the user", () => {
    expect(visibleNotificationsWhere(USER_ID, NOW)).toHaveProperty(
      "userId",
      USER_ID,
    );
  });
});

describe("getNotificationMessage", () => {
  it("announces an approval", () => {
    expect(
      getNotificationMessage(NotificationType.POST_APPROVED, POST_TITLE),
    ).toBe("مقاله‌ی «عنوان مقاله» تأیید و منتشر شد.");
  });

  it("announces a rejection", () => {
    expect(
      getNotificationMessage(NotificationType.POST_REJECTED, POST_TITLE),
    ).toBe("مقاله‌ی «عنوان مقاله» رد شد.");
  });

  it("announces a takedown", () => {
    expect(
      getNotificationMessage(NotificationType.POST_TAKEN_DOWN, POST_TITLE),
    ).toBe("مقاله‌ی «عنوان مقاله» از انتشار خارج شد.");
  });
});

describe("getNotificationHref", () => {
  it("links a post notification to the editor page", () => {
    expect(
      getNotificationHref({
        type: NotificationType.POST_APPROVED,
        postId: POST_ID,
        postSlug: POST_SLUG,
        commentId: null,
      }),
    ).toBe("/dashboard/posts/12/edit");
  });

  it("links a comment notification to its anchor on the public post", () => {
    expect(
      getNotificationHref({
        type: NotificationType.COMMENT_REPLY,
        postId: POST_ID,
        postSlug: POST_SLUG,
        commentId: COMMENT_ID,
      }),
    ).toBe(`/blog/${POST_SLUG}#comment-${COMMENT_ID}`);
  });

  it("has no link when the post was deleted", () => {
    expect(
      getNotificationHref({
        type: NotificationType.POST_APPROVED,
        postId: null,
        postSlug: null,
        commentId: null,
      }),
    ).toBeNull();
  });

  it("has no link when a comment target is missing", () => {
    expect(
      getNotificationHref({
        type: NotificationType.COMMENT_REJECTED,
        postId: POST_ID,
        postSlug: null,
        commentId: COMMENT_ID,
      }),
    ).toBeNull();
  });
});

describe("buildReviewNotificationData", () => {
  const base = {
    userId: USER_ID,
    postId: POST_ID,
    postTitle: POST_TITLE,
  };

  it("writes an approval without a reason", () => {
    expect(
      buildReviewNotificationData({
        ...base,
        action: "approve",
        reason: REASON,
      }),
    ).toEqual({
      userId: USER_ID,
      type: NotificationType.POST_APPROVED,
      postId: POST_ID,
      postTitle: POST_TITLE,
      reason: null,
    });
  });

  it("writes a rejection with the reason", () => {
    expect(
      buildReviewNotificationData({
        ...base,
        action: "reject",
        reason: REASON,
      }),
    ).toEqual({
      userId: USER_ID,
      type: NotificationType.POST_REJECTED,
      postId: POST_ID,
      postTitle: POST_TITLE,
      reason: REASON,
    });
  });

  it("writes a takedown with the reason", () => {
    expect(
      buildReviewNotificationData({
        ...base,
        action: "takedown",
        reason: REASON,
      }),
    ).toEqual({
      userId: USER_ID,
      type: NotificationType.POST_TAKEN_DOWN,
      postId: POST_ID,
      postTitle: POST_TITLE,
      reason: REASON,
    });
  });
});

describe("formatNotificationCount", () => {
  it("returns the number itself up to the cap", () => {
    expect(formatNotificationCount(0)).toBe("0");
    expect(formatNotificationCount(5)).toBe("5");
    expect(formatNotificationCount(99)).toBe("99");
  });

  it("collapses everything above the cap into 99+", () => {
    expect(formatNotificationCount(100)).toBe("99+");
    expect(formatNotificationCount(250)).toBe("99+");
  });
});
