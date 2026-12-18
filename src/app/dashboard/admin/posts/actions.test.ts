import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  approvePostAction,
  rejectPostAction,
  setFeaturedPostAction,
  takedownPostAction,
  unsetFeaturedPostAction,
} from "@/src/app/dashboard/admin/posts/actions";
import { PostStatus } from "@/src/generated/prisma/enums";
import { FEATURED_POST_MESSAGES } from "@/src/lib/constants/featured-post.constants";
import { POST_MESSAGES } from "@/src/lib/constants/post-messages.constants";
import { POST_REVIEW_MESSAGES } from "@/src/lib/constants/post-review-messages.constants";
import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITED_MESSAGE,
  RATE_LIMITS,
} from "@/src/lib/constants/rate-limit.constants";
import {
  STAFF_POSTS_PATH,
  getStaffPostPath,
} from "@/src/lib/constants/staff-post-routes.constants";
import { SITE_SETTINGS_ID } from "@/src/lib/constants/settings.constants";
import type {
  FeaturedPostState,
  PostReviewState,
} from "@/src/lib/types/post-review.types";

type CurrentPostRow = {
  id: number;
  status: PostStatus;
  authorId: string;
  publishedAt: Date | null;
  title: string;
};

type FindUniqueArgs = {
  where: { id: number };
  select: Record<string, unknown>;
};

type UpdateManyArgs = {
  where: Record<string, unknown>;
  data: Record<string, unknown>;
};

const {
  requirePermissionMock,
  logAuditMock,
  postFindUniqueMock,
  postUpdateManyMock,
  siteSettingUpsertMock,
  siteSettingUpdateManyMock,
  getSiteSettingsMock,
  revalidatePathMock,
  invalidatePostCachesMock,
  invalidatePublicPostsMock,
  transactionMock,
  notificationCreateMock,
  checkRateLimitMock,
} = vi.hoisted(() => ({
  requirePermissionMock: vi.fn<() => Promise<{ user: { id: string } }>>(),
  logAuditMock: vi.fn<(input: unknown) => Promise<void>>(),
  postFindUniqueMock:
    vi.fn<(args: FindUniqueArgs) => Promise<CurrentPostRow | null>>(),
  postUpdateManyMock:
    vi.fn<(args: UpdateManyArgs) => Promise<{ count: number }>>(),
  siteSettingUpsertMock: vi.fn<(args: unknown) => Promise<unknown>>(),
  siteSettingUpdateManyMock:
    vi.fn<(args: unknown) => Promise<{ count: number }>>(),
  getSiteSettingsMock:
    vi.fn<() => Promise<{ featuredPostId: number | null }>>(),
  revalidatePathMock: vi.fn<(path: string) => void>(),
  invalidatePostCachesMock: vi.fn<() => void>(),
  invalidatePublicPostsMock: vi.fn<() => void>(),
  transactionMock:
    vi.fn<(run: (tx: unknown) => Promise<unknown>) => Promise<unknown>>(),
  notificationCreateMock: vi.fn<(args: unknown) => Promise<unknown>>(),
  checkRateLimitMock:
    vi.fn<
      (key: string, policy: unknown) => Promise<{ ok: boolean; retryAfterMs: number }>
    >(),
}));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));

vi.mock("@/src/lib/cache/invalidate", () => ({
  invalidatePostCaches: invalidatePostCachesMock,
  invalidatePublicPosts: invalidatePublicPostsMock,
}));
vi.mock("@/src/lib/dal", () => ({ requirePermission: requirePermissionMock }));

vi.mock("@/src/lib/rate-limit", () => ({
  checkRateLimit: checkRateLimitMock,
  userRateLimitKey: (action: string, userId: string) => `${action}:${userId}`,
}));
vi.mock("@/src/lib/audit", () => ({ logAudit: logAuditMock }));
vi.mock("@/src/lib/db", () => ({
  db: {
    post: {
      findUnique: postFindUniqueMock,
      updateMany: postUpdateManyMock,
    },
    siteSetting: {
      upsert: siteSettingUpsertMock,
      updateMany: siteSettingUpdateManyMock,
    },
    $transaction: transactionMock,
  },
}));
vi.mock("@/src/lib/db/settings", () => ({
  getSiteSettings: getSiteSettingsMock,
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const REVIEWER_ID = "user_reviewer";
const AUTHOR_ID = "user_author";
const POST_ID = 12;
const TITLE = "عنوان مقاله";
const PUBLISHED_AT = new Date("2026-01-02T03:04:05.000Z");
const REASON = "دلیل رد مقاله";
const INITIAL: PostReviewState = { status: "idle" };

function buildFormData(fields: Record<string, string>): FormData {
  const formData = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    formData.set(key, value);
  }

  return formData;
}

function approveForm(id: string | number = POST_ID): FormData {
  return buildFormData({ id: String(id) });
}

function reasonForm(
  id: string | number = POST_ID,
  reason?: string,
): FormData {
  const fields: Record<string, string> = { id: String(id) };

  if (reason !== undefined) fields.reason = reason;

  return buildFormData(fields);
}

function currentPost(overrides: Partial<CurrentPostRow> = {}): CurrentPostRow {
  return {
    id: POST_ID,
    status: PostStatus.PENDING,
    authorId: AUTHOR_ID,
    publishedAt: null,
    title: TITLE,
    ...overrides,
  };
}

function updateWhere(): Record<string, unknown> | undefined {
  return postUpdateManyMock.mock.calls[0]?.[0]?.where;
}

function updateData(): Record<string, unknown> | undefined {
  return postUpdateManyMock.mock.calls[0]?.[0]?.data;
}

function reasonErrors(result: PostReviewState): string[] | undefined {
  if (result.status !== "error") throw new Error("expected an error state");

  return result.fieldErrors?.reason;
}

beforeEach(() => {
  vi.clearAllMocks();

  requirePermissionMock.mockResolvedValue({ user: { id: REVIEWER_ID } });
  logAuditMock.mockResolvedValue(undefined);
  postFindUniqueMock.mockResolvedValue(currentPost());
  postUpdateManyMock.mockResolvedValue({ count: 1 });
  // The review action writes the status change and the author's notification
  // in one transaction, so the mock hands both models to its callback.
  transactionMock.mockImplementation((run) =>
    run({
      post: { updateMany: postUpdateManyMock },
      notification: { create: notificationCreateMock },
    }),
  );
  notificationCreateMock.mockResolvedValue({});
  checkRateLimitMock.mockResolvedValue({ ok: true, retryAfterMs: 0 });
  siteSettingUpsertMock.mockResolvedValue({});
  siteSettingUpdateManyMock.mockResolvedValue({ count: 1 });
  getSiteSettingsMock.mockResolvedValue({ featuredPostId: null });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("approvePostAction", () => {
  it("asks for the staff permission before anything else", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(approvePostAction(INITIAL, approveForm())).rejects.toThrow(
      "NEXT_REDIRECT",
    );

    expect(requirePermissionMock).toHaveBeenCalledWith({ post: ["review"] });
    expect(postFindUniqueMock).not.toHaveBeenCalled();
    expect(postUpdateManyMock).not.toHaveBeenCalled();
  });

  it("rejects an invalid id without reading the post", async () => {
    const result = await approvePostAction(INITIAL, approveForm("abc"));

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.invalidInput,
    });
    expect(postFindUniqueMock).not.toHaveBeenCalled();
    expect(postUpdateManyMock).not.toHaveBeenCalled();
  });

  it("publishes a pending post without asking for a reason", async () => {
    const result = await approvePostAction(INITIAL, approveForm());

    expect(result).toEqual({
      status: "success",
      message: POST_REVIEW_MESSAGES.approved,
    });
    expect(updateWhere()).toEqual({
      id: POST_ID,
      status: PostStatus.PENDING,
      NOT: { authorId: REVIEWER_ID },
    });
    expect(updateData()).toMatchObject({
      status: PostStatus.PUBLISHED,
      rejectionReason: null,
      reviewedAt: expect.any(Date),
      reviewedById: REVIEWER_ID,
      publishedAt: expect.any(Date),
    });
  });

  it("keeps the publish date the post already had", async () => {
    postFindUniqueMock.mockResolvedValue(
      currentPost({ publishedAt: PUBLISHED_AT }),
    );

    await approvePostAction(INITIAL, approveForm());

    expect(updateData()?.publishedAt).toBe(PUBLISHED_AT);
  });

  it("returns not-found when the post is gone", async () => {
    postFindUniqueMock.mockResolvedValue(null);

    const result = await approvePostAction(INITIAL, approveForm());

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(postUpdateManyMock).not.toHaveBeenCalled();
    expect(logAuditMock).not.toHaveBeenCalled();
  });

  it("refuses to review the reviewer's own post", async () => {
    postFindUniqueMock.mockResolvedValue(
      currentPost({ authorId: REVIEWER_ID }),
    );

    const result = await approvePostAction(INITIAL, approveForm());

    expect(result).toEqual({
      status: "error",
      message: POST_REVIEW_MESSAGES.selfReview,
    });
    expect(postUpdateManyMock).not.toHaveBeenCalled();
    expect(logAuditMock).not.toHaveBeenCalled();
  });

  it("returns not-found when the post is not pending any more", async () => {
    postFindUniqueMock.mockResolvedValue(
      currentPost({ status: PostStatus.PUBLISHED, publishedAt: PUBLISHED_AT }),
    );

    const result = await approvePostAction(INITIAL, approveForm());

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(postUpdateManyMock).not.toHaveBeenCalled();
  });

  it("reports a change between the read and the write", async () => {
    postUpdateManyMock.mockResolvedValue({ count: 0 });

    const result = await approvePostAction(INITIAL, approveForm());

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(logAuditMock).not.toHaveBeenCalled();
    expect(notificationCreateMock).not.toHaveBeenCalled();
  });

  it("audits the approval after the write and revalidates the three pages", async () => {
    const result = await approvePostAction(INITIAL, approveForm());

    expect(result.status).toBe("success");
    expect(logAuditMock).toHaveBeenCalledTimes(1);
    expect(logAuditMock).toHaveBeenCalledWith({
      actorId: REVIEWER_ID,
      action: "post:approve",
      targetType: "post",
      targetId: String(POST_ID),
      meta: {
        fromStatus: PostStatus.PENDING,
        toStatus: PostStatus.PUBLISHED,
        title: TITLE,
      },
    });
    expect(
      postUpdateManyMock.mock.invocationCallOrder[0] ?? 0,
    ).toBeLessThan(logAuditMock.mock.invocationCallOrder[0] ?? 0);

    expect(revalidatePathMock).toHaveBeenCalledWith(STAFF_POSTS_PATH);
    expect(revalidatePathMock).toHaveBeenCalledWith(getStaffPostPath(POST_ID));
    expect(revalidatePathMock).toHaveBeenCalledWith("/dashboard/posts");
  });

  it("hides a database failure and audits nothing", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    postUpdateManyMock.mockRejectedValue(new Error("database is down"));

    const result = await approvePostAction(INITIAL, approveForm());

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.genericError,
    });
    expect(consoleError).toHaveBeenCalledTimes(1);
    expect(logAuditMock).not.toHaveBeenCalled();
  });
});

describe("rejectPostAction", () => {
  it("asks for the staff permission before anything else", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(
      rejectPostAction(INITIAL, reasonForm(POST_ID, REASON)),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(requirePermissionMock).toHaveBeenCalledWith({ post: ["review"] });
    expect(postFindUniqueMock).not.toHaveBeenCalled();
  });

  it("asks for a reason without reading the post", async () => {
    const result = await rejectPostAction(INITIAL, reasonForm());

    expect(result.status).toBe("error");
    expect(reasonErrors(result)?.length).toBeGreaterThan(0);
    expect(updateData()).toBeUndefined();
    expect(postFindUniqueMock).not.toHaveBeenCalled();
  });

  it("rejects a reason shorter than five characters", async () => {
    const result = await rejectPostAction(INITIAL, reasonForm(POST_ID, "کم"));

    expect(result).toMatchObject({
      status: "error",
      message: POST_MESSAGES.invalidInput,
    });
    expect(reasonErrors(result)).toContain("دلیل باید دست‌کم ۵ نویسه باشد.");
    expect(postUpdateManyMock).not.toHaveBeenCalled();
  });

  it("rejects a pending post and stores the trimmed reason", async () => {
    const result = await rejectPostAction(
      INITIAL,
      reasonForm(POST_ID, `  ${REASON}  `),
    );

    expect(result).toEqual({
      status: "success",
      message: POST_REVIEW_MESSAGES.rejected,
    });
    expect(updateData()).toMatchObject({
      status: PostStatus.REJECTED,
      rejectionReason: REASON,
      reviewedAt: expect.any(Date),
      reviewedById: REVIEWER_ID,
    });
    expect(updateData()).not.toHaveProperty("publishedAt");
  });

  it("audits the rejection with the reason", async () => {
    await rejectPostAction(INITIAL, reasonForm(POST_ID, REASON));

    expect(logAuditMock).toHaveBeenCalledWith({
      actorId: REVIEWER_ID,
      action: "post:reject",
      targetType: "post",
      targetId: String(POST_ID),
      meta: {
        fromStatus: PostStatus.PENDING,
        toStatus: PostStatus.REJECTED,
        title: TITLE,
        reason: REASON,
      },
    });
  });

  it("does not reject a post that is not pending", async () => {
    postFindUniqueMock.mockResolvedValue(
      currentPost({ status: PostStatus.DRAFT }),
    );

    const result = await rejectPostAction(
      INITIAL,
      reasonForm(POST_ID, REASON),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(postUpdateManyMock).not.toHaveBeenCalled();
  });

  it("does not reject the reviewer's own post", async () => {
    postFindUniqueMock.mockResolvedValue(
      currentPost({ authorId: REVIEWER_ID }),
    );

    const result = await rejectPostAction(
      INITIAL,
      reasonForm(POST_ID, REASON),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_REVIEW_MESSAGES.selfReview,
    });
    expect(postUpdateManyMock).not.toHaveBeenCalled();
  });
});

describe("takedownPostAction", () => {
  it("asks for a reason before reading the post", async () => {
    const result = await takedownPostAction(INITIAL, reasonForm());

    expect(result.status).toBe("error");
    expect(reasonErrors(result)?.length).toBeGreaterThan(0);
    expect(postFindUniqueMock).not.toHaveBeenCalled();
    expect(postUpdateManyMock).not.toHaveBeenCalled();
  });

  it("takes down a published post without touching the publish date", async () => {
    postFindUniqueMock.mockResolvedValue(
      currentPost({
        status: PostStatus.PUBLISHED,
        publishedAt: PUBLISHED_AT,
      }),
    );

    const result = await takedownPostAction(
      INITIAL,
      reasonForm(POST_ID, REASON),
    );

    expect(result).toEqual({
      status: "success",
      message: POST_REVIEW_MESSAGES.takenDown,
    });
    expect(updateWhere()).toEqual({
      id: POST_ID,
      status: PostStatus.PUBLISHED,
      NOT: { authorId: REVIEWER_ID },
    });
    expect(updateData()).toMatchObject({
      status: PostStatus.REJECTED,
      rejectionReason: REASON,
      reviewedAt: expect.any(Date),
      reviewedById: REVIEWER_ID,
    });
    expect(updateData()).not.toHaveProperty("publishedAt");
  });

  it("audits the take-down with the reason", async () => {
    postFindUniqueMock.mockResolvedValue(
      currentPost({
        status: PostStatus.PUBLISHED,
        publishedAt: PUBLISHED_AT,
      }),
    );

    await takedownPostAction(INITIAL, reasonForm(POST_ID, REASON));

    expect(logAuditMock).toHaveBeenCalledWith({
      actorId: REVIEWER_ID,
      action: "post:takedown",
      targetType: "post",
      targetId: String(POST_ID),
      meta: {
        fromStatus: PostStatus.PUBLISHED,
        toStatus: PostStatus.REJECTED,
        title: TITLE,
        reason: REASON,
      },
    });
  });

  it("does not take down a post that is only pending", async () => {
    const result = await takedownPostAction(
      INITIAL,
      reasonForm(POST_ID, REASON),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(postUpdateManyMock).not.toHaveBeenCalled();
  });

  it("reports a change between the read and the write without auditing", async () => {
    postFindUniqueMock.mockResolvedValue(
      currentPost({
        status: PostStatus.PUBLISHED,
        publishedAt: PUBLISHED_AT,
      }),
    );
    postUpdateManyMock.mockResolvedValue({ count: 0 });

    const result = await takedownPostAction(
      INITIAL,
      reasonForm(POST_ID, REASON),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(logAuditMock).not.toHaveBeenCalled();
    expect(notificationCreateMock).not.toHaveBeenCalled();
  });
});

describe("public cache invalidation", () => {
  it("invalidates after an approval", async () => {
    await approvePostAction(INITIAL, approveForm());

    expect(invalidatePostCachesMock).toHaveBeenCalledTimes(1);
    expect(
      postUpdateManyMock.mock.invocationCallOrder[0] ?? 0,
    ).toBeLessThan(invalidatePostCachesMock.mock.invocationCallOrder[0] ?? 0);
  });

  it("invalidates after a rejection", async () => {
    await rejectPostAction(INITIAL, reasonForm(POST_ID, REASON));

    expect(invalidatePostCachesMock).toHaveBeenCalledTimes(1);
  });

  it("invalidates after a take-down", async () => {
    postFindUniqueMock.mockResolvedValue(
      currentPost({ status: PostStatus.PUBLISHED, publishedAt: PUBLISHED_AT }),
    );

    await takedownPostAction(INITIAL, reasonForm(POST_ID, REASON));

    expect(invalidatePostCachesMock).toHaveBeenCalledTimes(1);
  });

  it("does not invalidate a refused review", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(approvePostAction(INITIAL, approveForm())).rejects.toThrow(
      "NEXT_REDIRECT",
    );

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate an invalid reason", async () => {
    await rejectPostAction(INITIAL, reasonForm(POST_ID, "بد"));

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate a missing post", async () => {
    postFindUniqueMock.mockResolvedValue(null);

    await approvePostAction(INITIAL, approveForm());

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate the reviewer's own post", async () => {
    postFindUniqueMock.mockResolvedValue(
      currentPost({ authorId: REVIEWER_ID }),
    );

    await approvePostAction(INITIAL, approveForm());

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate a post in the wrong status", async () => {
    postFindUniqueMock.mockResolvedValue(
      currentPost({ status: PostStatus.DRAFT }),
    );

    await approvePostAction(INITIAL, approveForm());

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate a write that changes nothing", async () => {
    postUpdateManyMock.mockResolvedValue({ count: 0 });

    await approvePostAction(INITIAL, approveForm());

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate a database failure", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    postUpdateManyMock.mockRejectedValue(new Error("database is down"));

    await approvePostAction(INITIAL, approveForm());

    expect(consoleError).toHaveBeenCalledTimes(1);
    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });
});

describe("privileged rate limit", () => {
  it("returns the shared message without reading the post", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 60_000 });

    const result = await approvePostAction(INITIAL, approveForm());

    expect(result).toEqual({
      status: "error",
      message: RATE_LIMITED_MESSAGE,
    });
    expect(checkRateLimitMock).toHaveBeenCalledWith(
      `${RATE_LIMIT_ACTIONS.privileged}:${REVIEWER_ID}`,
      RATE_LIMITS.privileged,
    );
    expect(postFindUniqueMock).not.toHaveBeenCalled();
    expect(postUpdateManyMock).not.toHaveBeenCalled();
  });

  it("also stops a take-down on the same limit", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 60_000 });

    const result = await takedownPostAction(
      INITIAL,
      reasonForm(POST_ID, REASON),
    );

    expect(result).toEqual({
      status: "error",
      message: RATE_LIMITED_MESSAGE,
    });
    expect(postFindUniqueMock).not.toHaveBeenCalled();
  });
});

describe("setFeaturedPostAction", () => {
  const INITIAL_FEATURED: FeaturedPostState = { status: "idle" };

  it("asks for settings:manage before anything else", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(
      setFeaturedPostAction(INITIAL_FEATURED, approveForm()),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(requirePermissionMock).toHaveBeenCalledWith({
      settings: ["manage"],
    });
    expect(siteSettingUpsertMock).not.toHaveBeenCalled();
  });

  it("rejects an invalid id without touching the database", async () => {
    const result = await setFeaturedPostAction(
      INITIAL_FEATURED,
      approveForm("abc"),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.invalidInput,
    });
    expect(siteSettingUpsertMock).not.toHaveBeenCalled();
  });

  it("refuses a post that is not published", async () => {
    postFindUniqueMock.mockResolvedValue(currentPost({ status: PostStatus.PENDING }));

    const result = await setFeaturedPostAction(
      INITIAL_FEATURED,
      approveForm(),
    );

    expect(result).toEqual({
      status: "error",
      message: FEATURED_POST_MESSAGES.notPublished,
    });
    expect(siteSettingUpsertMock).not.toHaveBeenCalled();
    expect(logAuditMock).not.toHaveBeenCalled();
  });

  it("returns not-found when the post is gone", async () => {
    postFindUniqueMock.mockResolvedValue(null);

    const result = await setFeaturedPostAction(
      INITIAL_FEATURED,
      approveForm(),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(siteSettingUpsertMock).not.toHaveBeenCalled();
  });

  it("stores the post on the settings row, audits it and clears the public cache", async () => {
    postFindUniqueMock.mockResolvedValue(currentPost({ status: PostStatus.PUBLISHED }));
    getSiteSettingsMock.mockResolvedValue({ featuredPostId: 5 });

    const result = await setFeaturedPostAction(
      INITIAL_FEATURED,
      approveForm(),
    );

    expect(result).toEqual({
      status: "success",
      message: FEATURED_POST_MESSAGES.set,
    });
    expect(siteSettingUpsertMock).toHaveBeenCalledWith({
      where: { id: SITE_SETTINGS_ID },
      update: { featuredPostId: POST_ID },
      create: { id: SITE_SETTINGS_ID, featuredPostId: POST_ID },
    });
    expect(logAuditMock).toHaveBeenCalledWith({
      actorId: REVIEWER_ID,
      action: "settings:update",
      targetType: "settings",
      targetId: String(SITE_SETTINGS_ID),
      meta: { featuredPostId: { from: 5, to: POST_ID } },
    });
    expect(revalidatePathMock).toHaveBeenCalledWith(STAFF_POSTS_PATH);
    expect(invalidatePublicPostsMock).toHaveBeenCalledTimes(1);
  });
});

describe("unsetFeaturedPostAction", () => {
  const INITIAL_FEATURED: FeaturedPostState = { status: "idle" };

  it("clears the setting only when the stored id matches", async () => {
    const result = await unsetFeaturedPostAction(
      INITIAL_FEATURED,
      approveForm(),
    );

    expect(result).toEqual({
      status: "success",
      message: FEATURED_POST_MESSAGES.unset,
    });
    expect(siteSettingUpdateManyMock).toHaveBeenCalledWith({
      where: { id: SITE_SETTINGS_ID, featuredPostId: POST_ID },
      data: { featuredPostId: null },
    });
    expect(logAuditMock).toHaveBeenCalledWith({
      actorId: REVIEWER_ID,
      action: "settings:update",
      targetType: "settings",
      targetId: String(SITE_SETTINGS_ID),
      meta: { featuredPostId: { from: POST_ID, to: null } },
    });
    expect(revalidatePathMock).toHaveBeenCalledWith(STAFF_POSTS_PATH);
    expect(invalidatePublicPostsMock).toHaveBeenCalledTimes(1);
  });

  it("reports a stale selection when nothing matched", async () => {
    siteSettingUpdateManyMock.mockResolvedValue({ count: 0 });

    const result = await unsetFeaturedPostAction(
      INITIAL_FEATURED,
      approveForm(),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(logAuditMock).not.toHaveBeenCalled();
  });
});
