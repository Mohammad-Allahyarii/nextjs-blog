import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  autosaveDraftAction,
  createPostAction,
  deletePostAction,
  updatePostAction,
} from "@/src/app/dashboard/posts/actions";
import { Prisma } from "@/src/generated/prisma/client";
import { PostStatus } from "@/src/generated/prisma/enums";
import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import { POST_MESSAGES } from "@/src/lib/constants/post-messages.constants";
import { SLUG_GENERATION_ATTEMPTS } from "@/src/lib/constants/post.constants";
import { RATE_LIMITS } from "@/src/lib/constants/rate-limit.constants";
import {
  deletePostImages,
  deleteReplacedPostImages,
} from "@/src/lib/utils/cloudinary-cleanup.utils";
import type {
  PostActionState,
  PostDeleteState,
  PostEditorData,
  PostFieldErrors,
} from "@/src/lib/types/post.types";

type RateLimitResult = { ok: boolean; retryAfterMs: number };

type CreateArgs = { data: Record<string, unknown>; select?: unknown };
type UpdateArgs = {
  where: Record<string, unknown>;
  data: Record<string, unknown>;
};
type DeleteManyArgs = { where: Record<string, unknown> };

const {
  requirePermissionMock,
  requireActiveUserMock,
  hasPermissionMock,
  checkRateLimitMock,
  logAuditMock,
  postCreateMock,
  postUpdateMock,
  postDeleteManyMock,
  getOwnPostForEditMock,
  categoryExistsMock,
  resolveTagIdsMock,
  transactionMock,
  getSiteSettingsMock,
  generatePostSlugMock,
  revalidatePathMock,
  invalidatePostCachesMock,
  checkPostImagesMock,
} = vi.hoisted(() => ({
  requirePermissionMock: vi.fn<() => Promise<{ user: { id: string } }>>(),
  requireActiveUserMock:
    vi.fn<
      (userId: string) => Promise<{ ok: true } | { ok: false; error: "banned" }>
    >(),
  hasPermissionMock: vi.fn<(permissions: unknown) => Promise<boolean>>(),
  checkRateLimitMock: vi.fn<(input: unknown) => Promise<RateLimitResult>>(),
  logAuditMock: vi.fn<(input: unknown) => Promise<void>>(),
  postCreateMock:
    vi.fn<(args: CreateArgs) => Promise<{ id: number; updatedAt: Date }>>(),
  postUpdateMock:
    vi.fn<(args: UpdateArgs) => Promise<{ updatedAt: Date }>>(),
  postDeleteManyMock:
    vi.fn<(args: DeleteManyArgs) => Promise<{ count: number }>>(),
  getOwnPostForEditMock:
    vi.fn<(userId: string, id: number) => Promise<PostEditorData | null>>(),
  categoryExistsMock: vi.fn<(id: number) => Promise<boolean>>(),
  resolveTagIdsMock: vi.fn<(tags: unknown, client: unknown) => Promise<number[]>>(),
  transactionMock:
    vi.fn<(callback: (tx: unknown) => Promise<unknown>) => Promise<unknown>>(),
  getSiteSettingsMock:
    vi.fn<() => Promise<{ requirePostApproval: boolean }>>(),
  generatePostSlugMock: vi.fn<() => string>(),
  revalidatePathMock: vi.fn<(path: string) => void>(),
  invalidatePostCachesMock: vi.fn<() => void>(),
  checkPostImagesMock: vi.fn<(input: unknown) => Promise<unknown>>(),
}));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));

// Asset cleanup is Cloudinary housekeeping, covered by its own unit test.
vi.mock("@/src/lib/utils/cloudinary-cleanup.utils", () => ({
  deletePostImages: vi.fn(),
  deleteReplacedPostImages: vi.fn(),
}));

vi.mock("@/src/lib/cache/invalidate", () => ({
  invalidatePostCaches: invalidatePostCachesMock,
}));

vi.mock("@/src/lib/dal", () => ({
  requirePermission: requirePermissionMock,
  requireActiveUser: requireActiveUserMock,
  hasPermission: hasPermissionMock,
}));

vi.mock("@/src/lib/rate-limit", () => ({
  checkRateLimit: checkRateLimitMock,
  userRateLimitKey: (action: string, userId: string) => `${action}:${userId}`,
}));

vi.mock("@/src/lib/utils/post-images.utils", () => ({
  checkPostImages: checkPostImagesMock,
}));

vi.mock("@/src/lib/audit", () => ({ logAudit: logAuditMock }));

vi.mock("@/src/lib/db", () => ({
  db: {
    post: {
      create: postCreateMock,
      update: postUpdateMock,
      deleteMany: postDeleteManyMock,
    },
    $transaction: transactionMock,
  },
}));

vi.mock("@/src/lib/db/posts", () => ({
  getOwnPostForEdit: getOwnPostForEditMock,
  categoryExists: categoryExistsMock,
}));

vi.mock("@/src/lib/db/tags", () => ({
  resolveTagIds: resolveTagIdsMock,
}));

vi.mock("@/src/lib/db/settings", () => ({
  getSiteSettings: getSiteSettingsMock,
}));

vi.mock("@/src/lib/utils/post-slug", () => ({
  generatePostSlug: generatePostSlugMock,
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const USER_ID = "user_1";
const POST_ID = 12;
const PUBLISHED_AT = new Date("2026-01-02T03:04:05.000Z");
const CREATED_UPDATED_AT = new Date("2026-01-01T00:00:00.000Z");
const CURRENT_UPDATED_AT = new Date("2026-01-02T03:04:05.000Z");
const NEXT_UPDATED_AT = new Date("2026-01-02T04:05:06.000Z");
const GENERATED_SLUG = "post-generated1";
const COVER_URL =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg";

function buildFormData(fields: Record<string, string | string[]>): FormData {
  const formData = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      formData.append(key, item);
    }
  }

  return formData;
}

const POST_FIELDS = {
  title: "عنوان مقاله",
  content: "متن کافی برای مقاله",
  categoryId: "3",
  tagNames: ["ری‌اکت", "نکست"],
  intent: "draft",
};

function postForm(overrides: Record<string, string | string[]> = {}): FormData {
  return buildFormData({ ...POST_FIELDS, ...overrides });
}

function updateForm(
  overrides: Record<string, string | string[]> = {},
): FormData {
  return postForm({ id: String(POST_ID), ...overrides });
}

function currentPost(overrides: Partial<PostEditorData> = {}): PostEditorData {
  return {
    id: String(POST_ID),
    title: "عنوان قبلی",
    slug: "old-slug",
    excerpt: "خلاصه‌ی قبلی",
    content: "متن قبلی",
    coverImage: null,
    status: PostStatus.DRAFT,
    categoryId: null,
    tags: [],
    publishedAt: null,
    updatedAt: CURRENT_UPDATED_AT,
    rejectionReason: null,
    ...overrides,
  };
}

function prismaError(code: "P2002" | "P2025"): Error {
  return new Prisma.PrismaClientKnownRequestError("test request failed", {
    code,
    clientVersion: "test",
  });
}

function createData(): Record<string, unknown> | undefined {
  return postCreateMock.mock.calls[0]?.[0]?.data;
}

function updateArgs(): UpdateArgs | undefined {
  return postUpdateMock.mock.calls[0]?.[0];
}

function deleteWhere(): Record<string, unknown> | undefined {
  return postDeleteManyMock.mock.calls[0]?.[0]?.where;
}

function fieldErrorsOf(result: PostActionState): PostFieldErrors {
  if (result.status !== "error" || !result.fieldErrors) {
    throw new Error("expected an error state with field errors");
  }

  return result.fieldErrors;
}

function errorMessageOf(result: PostActionState | PostDeleteState): string {
  if (result.status !== "error") throw new Error("expected an error state");

  return result.message;
}

beforeEach(() => {
  vi.clearAllMocks();

  requirePermissionMock.mockResolvedValue({ user: { id: USER_ID } });
  requireActiveUserMock.mockResolvedValue({ ok: true });
  hasPermissionMock.mockResolvedValue(false);
  checkRateLimitMock.mockResolvedValue({ ok: true, retryAfterMs: 0 });
  checkPostImagesMock.mockResolvedValue({ ok: true });
  logAuditMock.mockResolvedValue(undefined);
  postCreateMock.mockResolvedValue({
    id: 42,
    updatedAt: CREATED_UPDATED_AT,
  });
  postUpdateMock.mockResolvedValue({ updatedAt: NEXT_UPDATED_AT });
  postDeleteManyMock.mockResolvedValue({ count: 1 });
  getOwnPostForEditMock.mockResolvedValue(currentPost());
  categoryExistsMock.mockResolvedValue(true);
  resolveTagIdsMock.mockResolvedValue([1, 2]);
  transactionMock.mockImplementation(async (callback) =>
    callback({ post: { create: postCreateMock, update: postUpdateMock } }),
  );
  getSiteSettingsMock.mockResolvedValue({ requirePostApproval: true });
  generatePostSlugMock.mockReturnValue(GENERATED_SLUG);
  vi.stubEnv("CLOUDINARY_CLOUD_NAME", "demo");
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("createPostAction", () => {
  it("rejects a banned author before the rate limit or any write", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    const result = await createPostAction({ status: "idle" }, postForm());

    expect(result).toEqual({
      status: "error",
      message: BANNED_USER_MESSAGE,
    });
    expect(requireActiveUserMock).toHaveBeenCalledWith(USER_ID);
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("stops at a denied permission before any other call", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(
      createPostAction({ status: "idle" }, postForm()),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(requirePermissionMock).toHaveBeenCalledWith({ post: ["create"] });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(postCreateMock).not.toHaveBeenCalled();
    expect(getSiteSettingsMock).not.toHaveBeenCalled();
  });

  it("returns the rate-limit message without writing", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 60_000 });

    const result = await createPostAction({ status: "idle" }, postForm());

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.rateLimited,
    });
    expect(checkRateLimitMock).toHaveBeenCalledWith(
      `post:create:${USER_ID}`,
      RATE_LIMITS.postCreate,
    );
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("returns the title message for invalid input and checks no relation", async () => {
    const result = await createPostAction(
      { status: "idle" },
      postForm({ title: "ab" }),
    );

    expect(result).toMatchObject({
      status: "error",
      message: POST_MESSAGES.invalidInput,
    });
    expect(fieldErrorsOf(result).title).toBe(
      "عنوان مقاله باید دست‌کم ۳ نویسه باشد.",
    );
    expect(categoryExistsMock).not.toHaveBeenCalled();
    expect(resolveTagIdsMock).not.toHaveBeenCalled();
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("reports an invalid category without writing", async () => {
    categoryExistsMock.mockResolvedValue(false);

    const result = await createPostAction({ status: "idle" }, postForm());
    const fieldErrors = fieldErrorsOf(result);

    expect(fieldErrors.categoryId).toBe(POST_MESSAGES.categoryInvalid);
    expect(fieldErrors.tagNames).toBeUndefined();
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("rejects a tag name that has no letter or digit", async () => {
    const result = await createPostAction(
      { status: "idle" },
      postForm({ tagNames: ["!!!"] }),
    );

    expect(fieldErrorsOf(result).tagNames).toBe(POST_MESSAGES.tagsInvalid);
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("resolves the typed tag names inside the post transaction", async () => {
    await createPostAction({ status: "idle" }, postForm());

    expect(transactionMock).toHaveBeenCalledTimes(1);
    expect(resolveTagIdsMock).toHaveBeenCalledWith(
      [
        { key: "ری-اکت", name: "ری‌اکت" },
        { key: "نکست", name: "نکست" },
      ],
      expect.anything(),
    );
    expect(createData()?.tags).toEqual({ connect: [{ id: 1 }, { id: 2 }] });
  });

  it("stores a valid cover image", async () => {
    await createPostAction(
      { status: "idle" },
      postForm({ coverImage: COVER_URL }),
    );

    expect(createData()?.coverImage).toBe(COVER_URL);
  });

  it("stores null when no cover image is provided", async () => {
    await createPostAction({ status: "idle" }, postForm());

    expect(createData()?.coverImage).toBeNull();
  });

  it("rejects an invalid cover image without writing", async () => {
    const invalidCovers = [
      `https://res.cloudinary.com/other/image/upload/v1700000000/blog/user1/abc123.jpg`,
      `http://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg`,
      `https://res.cloudinary.com/demo/image/fetch/https://evil.example/a.png`,
      `https://res.cloudinary.com/demo/image/upload/w_640,h_360/v1700000000/blog/user1/abc123.jpg`,
    ];

    for (const coverImage of invalidCovers) {
      const result = await createPostAction(
        { status: "idle" },
        postForm({ coverImage }),
      );

      expect(result).toMatchObject({
        status: "error",
        message: POST_MESSAGES.invalidInput,
      });
      expect(fieldErrorsOf(result).coverImage).toBe(
        POST_MESSAGES.coverImageInvalid,
      );
      expect(categoryExistsMock).toHaveBeenCalled();
      expect(postCreateMock).not.toHaveBeenCalled();
    }
  });

  it("reports a cover image error together with a relation error", async () => {
    categoryExistsMock.mockResolvedValue(false);

    const result = await createPostAction(
      { status: "idle" },
      postForm({
        coverImage: "http://res.cloudinary.com/demo/image/upload/v1/a.jpg",
      }),
    );
    const fieldErrors = fieldErrorsOf(result);

    expect(fieldErrors.coverImage).toBe(POST_MESSAGES.coverImageInvalid);
    expect(fieldErrors.categoryId).toBe(POST_MESSAGES.categoryInvalid);
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("rejects a cover image when the cloud name is not configured", async () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "");

    const result = await createPostAction(
      { status: "idle" },
      postForm({ coverImage: COVER_URL }),
    );

    expect(fieldErrorsOf(result).coverImage).toBe(
      POST_MESSAGES.coverImageInvalid,
    );
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("saves a draft without reading the settings or the publish permission", async () => {
    const result = await createPostAction(
      { status: "idle" },
      postForm({ intent: "draft" }),
    );

    expect(result).toEqual({
      status: "success",
      message: POST_MESSAGES.savedDraft,
      postId: "42",
      postStatus: PostStatus.DRAFT,
      updatedAt: CREATED_UPDATED_AT.toISOString(),
    });
    expect(getSiteSettingsMock).not.toHaveBeenCalled();
    expect(hasPermissionMock).not.toHaveBeenCalled();
    expect(createData()).toMatchObject({
      title: "عنوان مقاله",
      content: "متن کافی برای مقاله",
      coverImage: null,
      categoryId: 3,
      authorId: USER_ID,
      status: PostStatus.DRAFT,
      tags: { connect: [{ id: 1 }, { id: 2 }] },
    });
  });

  it("queues a submitted post for review when approval is required", async () => {
    const result = await createPostAction(
      { status: "idle" },
      postForm({ intent: "submit" }),
    );

    expect(result).toMatchObject({
      status: "success",
      postStatus: PostStatus.PENDING,
      message: POST_MESSAGES.submittedForReview,
    });
    expect(createData()).toMatchObject({
      status: PostStatus.PENDING,
      rejectionReason: null,
      reviewedAt: null,
      reviewedById: null,
    });
    expect(createData()).not.toHaveProperty("publishedAt");
  });

  it("publishes a submitted post when approval is off", async () => {
    getSiteSettingsMock.mockResolvedValue({ requirePostApproval: false });

    const result = await createPostAction(
      { status: "idle" },
      postForm({ intent: "submit" }),
    );

    expect(result).toMatchObject({
      status: "success",
      postStatus: PostStatus.PUBLISHED,
      message: POST_MESSAGES.published,
    });
    expect(createData()?.status).toBe(PostStatus.PUBLISHED);
    expect(createData()?.publishedAt).toBeInstanceOf(Date);
  });

  it("publishes directly for an author who may publish", async () => {
    hasPermissionMock.mockResolvedValue(true);

    const result = await createPostAction(
      { status: "idle" },
      postForm({ intent: "submit" }),
    );

    expect(result).toMatchObject({
      status: "success",
      postStatus: PostStatus.PUBLISHED,
    });
    expect(hasPermissionMock).toHaveBeenCalledWith({ post: ["publish"] });
    expect(createData()?.status).toBe(PostStatus.PUBLISHED);
  });

  it("generates a slug when the field is empty and normalizes a typed one", async () => {
    await createPostAction({ status: "idle" }, postForm({ slug: "" }));

    expect(generatePostSlugMock).toHaveBeenCalledTimes(1);
    expect(createData()?.slug).toBe(GENERATED_SLUG);

    postCreateMock.mockClear();
    generatePostSlugMock.mockClear();

    await createPostAction(
      { status: "idle" },
      postForm({ slug: "My Slug" }),
    );

    expect(generatePostSlugMock).not.toHaveBeenCalled();
    expect(createData()?.slug).toBe("my-slug");
  });

  it("builds an excerpt from the content when none is typed", async () => {
    await createPostAction(
      { status: "idle" },
      postForm({ content: "**سلام** دنیا" }),
    );

    expect(createData()?.excerpt).toBe("سلام دنیا");

    postCreateMock.mockClear();

    await createPostAction(
      { status: "idle" },
      postForm({ excerpt: "خلاصه دلخواه" }),
    );

    expect(createData()?.excerpt).toBe("خلاصه دلخواه");
  });

  it("reports a typed slug collision on the slug field", async () => {
    postCreateMock.mockRejectedValue(prismaError("P2002"));

    const result = await createPostAction(
      { status: "idle" },
      postForm({ slug: "taken-slug" }),
    );

    expect(fieldErrorsOf(result).slug).toBe(POST_MESSAGES.slugTaken);
    expect(postCreateMock).toHaveBeenCalledTimes(1);
    expect(generatePostSlugMock).not.toHaveBeenCalled();
  });

  it("retries a generated slug after a collision", async () => {
    generatePostSlugMock
      .mockReturnValueOnce("post-first")
      .mockReturnValueOnce("post-second");
    postCreateMock
      .mockRejectedValueOnce(prismaError("P2002"))
      .mockResolvedValueOnce({ id: 42, updatedAt: CREATED_UPDATED_AT });

    const result = await createPostAction({ status: "idle" }, postForm());

    expect(result).toMatchObject({ status: "success", postId: "42" });
    expect(postCreateMock).toHaveBeenCalledTimes(2);
    expect(postCreateMock.mock.calls[1]?.[0]?.data.slug).toBe("post-second");
  });

  it("gives up after the allowed number of slug attempts", async () => {
    postCreateMock.mockRejectedValue(prismaError("P2002"));

    const result = await createPostAction({ status: "idle" }, postForm());

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.genericError,
    });
    expect(postCreateMock).toHaveBeenCalledTimes(SLUG_GENERATION_ATTEMPTS);
    expect(generatePostSlugMock).toHaveBeenCalledTimes(SLUG_GENERATION_ATTEMPTS);
  });

  it("logs an unexpected database error once and hides it", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    postCreateMock.mockRejectedValue(new Error("database is down"));

    const result = await createPostAction({ status: "idle" }, postForm());

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.genericError,
    });
    expect(consoleError).toHaveBeenCalledTimes(1);
  });

  it("returns the created id, the target status and revalidates the list", async () => {
    const result = await createPostAction({ status: "idle" }, postForm());

    expect(result).toEqual({
      status: "success",
      message: POST_MESSAGES.savedDraft,
      postId: "42",
      postStatus: PostStatus.DRAFT,
      updatedAt: CREATED_UPDATED_AT.toISOString(),
    });
    if (result.status !== "success") {
      throw new Error("expected a success state");
    }
    expect(typeof result.postId).toBe("string");
    expect(revalidatePathMock).toHaveBeenCalledWith("/dashboard/posts");
  });
});

describe("updatePostAction", () => {
  it("rejects a banned author before the rate limit or any write", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    const result = await updatePostAction({ status: "idle" }, updateForm());

    expect(result).toEqual({
      status: "error",
      message: BANNED_USER_MESSAGE,
    });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(getOwnPostForEditMock).not.toHaveBeenCalled();
    expect(postUpdateMock).not.toHaveBeenCalled();
  });

  it("stops at a denied permission before reading the post", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(
      updatePostAction({ status: "idle" }, updateForm()),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(requirePermissionMock).toHaveBeenCalledWith({
      post: ["update-own"],
    });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(getOwnPostForEditMock).not.toHaveBeenCalled();
    expect(postUpdateMock).not.toHaveBeenCalled();
  });

  it("returns the rate-limit message without reading the post", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 60_000 });

    const result = await updatePostAction({ status: "idle" }, updateForm());

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.rateLimited,
    });
    expect(checkRateLimitMock).toHaveBeenCalledWith(
      `post:update:${USER_ID}`,
      RATE_LIMITS.postUpdate,
    );
    expect(getOwnPostForEditMock).not.toHaveBeenCalled();
    expect(postUpdateMock).not.toHaveBeenCalled();
  });

  it("returns not-found when the post is gone", async () => {
    getOwnPostForEditMock.mockResolvedValue(null);

    const result = await updatePostAction({ status: "idle" }, updateForm());

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(getOwnPostForEditMock).toHaveBeenCalledWith(USER_ID, POST_ID);
    expect(postUpdateMock).not.toHaveBeenCalled();
  });

  it("refuses to edit an archived post", async () => {
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({ status: PostStatus.ARCHIVED }),
    );

    const result = await updatePostAction({ status: "idle" }, updateForm());

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.archived,
    });
    expect(postUpdateMock).not.toHaveBeenCalled();
  });

  it("locks the slug of a published post", async () => {
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({
        slug: "old-slug",
        status: PostStatus.PUBLISHED,
        publishedAt: PUBLISHED_AT,
      }),
    );

    const result = await updatePostAction(
      { status: "idle" },
      updateForm({ slug: "new-slug", intent: "submit" }),
    );

    expect(fieldErrorsOf(result).slug).toBe(POST_MESSAGES.slugLocked);
    expect(postUpdateMock).not.toHaveBeenCalled();
  });

  it("accepts the stored slug and keeps it when the field is empty", async () => {
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({
        slug: "old-slug",
        status: PostStatus.PUBLISHED,
        publishedAt: PUBLISHED_AT,
      }),
    );

    await updatePostAction(
      { status: "idle" },
      updateForm({ slug: "old-slug", intent: "submit" }),
    );

    expect(updateArgs()?.data).not.toHaveProperty("slug");

    postUpdateMock.mockClear();

    await updatePostAction(
      { status: "idle" },
      updateForm({ slug: "", intent: "submit" }),
    );

    expect(updateArgs()?.data).not.toHaveProperty("slug");
  });

  it("writes with the author and the current status in the where", async () => {
    await updatePostAction({ status: "idle" }, updateForm());

    expect(updateArgs()?.where).toEqual({
      id: POST_ID,
      authorId: USER_ID,
      status: PostStatus.DRAFT,
    });
  });

  it("rejects turning a published post into a draft without writing", async () => {
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({
        status: PostStatus.PUBLISHED,
        publishedAt: PUBLISHED_AT,
        rejectionReason: "دلیل",
      }),
    );

    const result = await updatePostAction(
      { status: "idle" },
      updateForm({ intent: "draft" }),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.publishedCannotBecomeDraft,
    });
    expect(getSiteSettingsMock).not.toHaveBeenCalled();
    expect(hasPermissionMock).not.toHaveBeenCalled();
    expect(transactionMock).not.toHaveBeenCalled();
    expect(postUpdateMock).not.toHaveBeenCalled();
    expect(logAuditMock).not.toHaveBeenCalled();
    expect(revalidatePathMock).not.toHaveBeenCalled();
    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("sends a rejected post back to review even when approval is off", async () => {
    getSiteSettingsMock.mockResolvedValue({ requirePostApproval: false });
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({ status: PostStatus.REJECTED, rejectionReason: "دلیل" }),
    );

    const result = await updatePostAction(
      { status: "idle" },
      updateForm({ intent: "submit" }),
    );

    expect(result).toMatchObject({
      status: "success",
      postStatus: PostStatus.PENDING,
      message: POST_MESSAGES.submittedForReview,
    });
    expect(updateArgs()?.data).toMatchObject({
      status: PostStatus.PENDING,
      rejectionReason: null,
      reviewedAt: null,
      reviewedById: null,
    });
  });

  it("publishes a rejected post when the author may publish", async () => {
    hasPermissionMock.mockResolvedValue(true);
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({ status: PostStatus.REJECTED, rejectionReason: "دلیل" }),
    );

    const result = await updatePostAction(
      { status: "idle" },
      updateForm({ intent: "submit" }),
    );

    expect(result).toMatchObject({ postStatus: PostStatus.PUBLISHED });
    expect(updateArgs()?.data?.status).toBe(PostStatus.PUBLISHED);
  });

  it("queues an edited published post for review when approval is required", async () => {
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({ status: PostStatus.PUBLISHED, publishedAt: PUBLISHED_AT }),
    );

    const result = await updatePostAction(
      { status: "idle" },
      updateForm({ intent: "submit" }),
    );

    expect(result).toMatchObject({
      status: "success",
      postStatus: PostStatus.PENDING,
      message: POST_MESSAGES.submittedForReview,
    });
    expect(updateArgs()?.where).toEqual({
      id: POST_ID,
      authorId: USER_ID,
      status: PostStatus.PUBLISHED,
    });
    expect(updateArgs()?.data).toMatchObject({
      status: PostStatus.PENDING,
      rejectionReason: null,
      reviewedAt: null,
      reviewedById: null,
    });
    expect(updateArgs()?.data).not.toHaveProperty("publishedAt");
    expect(logAuditMock).toHaveBeenCalledWith({
      actorId: USER_ID,
      action: "post:update",
      targetType: "post",
      targetId: String(POST_ID),
      meta: {
        slug: "old-slug",
        fromStatus: PostStatus.PUBLISHED,
        toStatus: PostStatus.PENDING,
      },
    });
    expect(revalidatePathMock).toHaveBeenCalledWith("/dashboard/posts");
    expect(invalidatePostCachesMock).toHaveBeenCalledTimes(1);
  });

  it("keeps a published post published when approval is off", async () => {
    getSiteSettingsMock.mockResolvedValue({ requirePostApproval: false });
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({ status: PostStatus.PUBLISHED, publishedAt: PUBLISHED_AT }),
    );

    const result = await updatePostAction(
      { status: "idle" },
      updateForm({ intent: "submit" }),
    );

    expect(result).toMatchObject({
      status: "success",
      postStatus: PostStatus.PUBLISHED,
      message: POST_MESSAGES.published,
    });
    expect(updateArgs()?.where.status).toBe(PostStatus.PUBLISHED);
    expect(updateArgs()?.data?.status).toBe(PostStatus.PUBLISHED);
    expect(updateArgs()?.data?.publishedAt).toBe(PUBLISHED_AT);
  });

  it("keeps a published post published for an author who may publish", async () => {
    hasPermissionMock.mockResolvedValue(true);
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({ status: PostStatus.PUBLISHED, publishedAt: PUBLISHED_AT }),
    );

    const result = await updatePostAction(
      { status: "idle" },
      updateForm({ intent: "submit" }),
    );

    expect(result).toMatchObject({ postStatus: PostStatus.PUBLISHED });
    expect(updateArgs()?.where.status).toBe(PostStatus.PUBLISHED);
    expect(updateArgs()?.data?.status).toBe(PostStatus.PUBLISHED);
    expect(updateArgs()?.data?.publishedAt).toBe(PUBLISHED_AT);
  });

  it("replaces the tags and clears the category", async () => {
    resolveTagIdsMock.mockResolvedValue([4, 5]);

    await updatePostAction(
      { status: "idle" },
      updateForm({ categoryId: "", tagNames: ["ویو", "نکست"] }),
    );

    const data = updateArgs()?.data;

    expect(data?.categoryId).toBeNull();
    expect(data?.coverImage).toBeNull();
    expect(data?.tags).toEqual({ set: [{ id: 4 }, { id: 5 }] });
  });

  it("writes a valid cover image", async () => {
    await updatePostAction(
      { status: "idle" },
      updateForm({ coverImage: COVER_URL }),
    );

    expect(updateArgs()?.data?.coverImage).toBe(COVER_URL);
  });

  it("clears the cover image when the field is empty", async () => {
    await updatePostAction(
      { status: "idle" },
      updateForm({ coverImage: "" }),
    );

    expect(updateArgs()?.data?.coverImage).toBeNull();
  });

  it("rejects an invalid cover image without updating", async () => {
    const result = await updatePostAction(
      { status: "idle" },
      updateForm({
        coverImage:
          "https://res.cloudinary.com/demo/image/fetch/https://evil.example/a.png",
      }),
    );

    expect(fieldErrorsOf(result).coverImage).toBe(
      POST_MESSAGES.coverImageInvalid,
    );
    expect(postUpdateMock).not.toHaveBeenCalled();
  });

  it("maps a missing record and a slug collision", async () => {
    postUpdateMock.mockRejectedValueOnce(prismaError("P2025"));

    expect(
      errorMessageOf(await updatePostAction({ status: "idle" }, updateForm())),
    ).toBe(POST_MESSAGES.notFoundOrChanged);

    postUpdateMock.mockRejectedValueOnce(prismaError("P2002"));

    const slugResult = await updatePostAction(
      { status: "idle" },
      updateForm({ slug: "taken-slug" }),
    );

    expect(fieldErrorsOf(slugResult).slug).toBe(POST_MESSAGES.slugTaken);
  });

  it("logs an unexpected update error once and hides it", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    postUpdateMock.mockRejectedValue(new Error("database is down"));

    const result = await updatePostAction({ status: "idle" }, updateForm());

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.genericError,
    });
    expect(consoleError).toHaveBeenCalledTimes(1);
  });
});

describe("deletePostAction", () => {
  it("rejects a banned author before the rate limit or any write", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    const result = await deletePostAction(
      { status: "idle" },
      buildFormData({ id: "12" }),
    );

    expect(result).toEqual({
      status: "error",
      message: BANNED_USER_MESSAGE,
    });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(getOwnPostForEditMock).not.toHaveBeenCalled();
    expect(postDeleteManyMock).not.toHaveBeenCalled();
  });

  it("stops at a denied permission before any other call", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(
      deletePostAction({ status: "idle" }, buildFormData({ id: "12" })),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(requirePermissionMock).toHaveBeenCalledWith({
      post: ["delete-own"],
    });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(getOwnPostForEditMock).not.toHaveBeenCalled();
    expect(postDeleteManyMock).not.toHaveBeenCalled();
  });

  it("returns the rate-limit message without reading the post", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 60_000 });

    const result = await deletePostAction(
      { status: "idle" },
      buildFormData({ id: "12" }),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.rateLimited,
    });
    expect(checkRateLimitMock).toHaveBeenCalledWith(
      `post:update:${USER_ID}`,
      RATE_LIMITS.postUpdate,
    );
    expect(getOwnPostForEditMock).not.toHaveBeenCalled();
  });

  it("rejects an invalid id without reading the post", async () => {
    const result = await deletePostAction(
      { status: "idle" },
      buildFormData({ id: "abc" }),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.invalidInput,
    });
    expect(getOwnPostForEditMock).not.toHaveBeenCalled();
    expect(postDeleteManyMock).not.toHaveBeenCalled();
  });

  it("returns not-found when the post is not the author's", async () => {
    getOwnPostForEditMock.mockResolvedValue(null);

    const result = await deletePostAction(
      { status: "idle" },
      buildFormData({ id: "12" }),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(postDeleteManyMock).not.toHaveBeenCalled();
    expect(logAuditMock).not.toHaveBeenCalled();
  });

  it("returns not-found when the delete removes nothing", async () => {
    postDeleteManyMock.mockResolvedValue({ count: 0 });

    const result = await deletePostAction(
      { status: "idle" },
      buildFormData({ id: "12" }),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(logAuditMock).not.toHaveBeenCalled();
  });

  it("deletes the author's post, audits it and revalidates the list", async () => {
    const result = await deletePostAction(
      { status: "idle" },
      buildFormData({ id: "12" }),
    );

    expect(result).toEqual({
      status: "success",
      message: POST_MESSAGES.deleted,
    });
    expect(deleteWhere()).toEqual({ id: POST_ID, authorId: USER_ID });
    expect(logAuditMock).toHaveBeenCalledTimes(1);
    expect(logAuditMock).toHaveBeenCalledWith({
      actorId: USER_ID,
      action: "post:delete",
      targetType: "post",
      targetId: String(POST_ID),
      meta: { slug: "old-slug", status: PostStatus.DRAFT },
    });
    expect(revalidatePathMock).toHaveBeenCalledWith("/dashboard/posts");
  });

  it("logs an unexpected delete error once and hides it", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    postDeleteManyMock.mockRejectedValue(new Error("database is down"));

    const result = await deletePostAction(
      { status: "idle" },
      buildFormData({ id: "12" }),
    );

    expect(result).toEqual({
      status: "error",
      message: POST_MESSAGES.deleteGenericError,
    });
    expect(consoleError).toHaveBeenCalledTimes(1);
  });
});

describe("public cache invalidation", () => {
  it("invalidates after a post is stored", async () => {
    await createPostAction({ status: "idle" }, postForm());

    expect(invalidatePostCachesMock).toHaveBeenCalledTimes(1);
    expect(
      postCreateMock.mock.invocationCallOrder[0] ?? 0,
    ).toBeLessThan(invalidatePostCachesMock.mock.invocationCallOrder[0] ?? 0);
  });

  it("does not invalidate a create that fails validation", async () => {
    await createPostAction({ status: "idle" }, postForm({ title: "ab" }));

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate a refused create", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(
      createPostAction({ status: "idle" }, postForm()),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate a create that collides on the slug", async () => {
    postCreateMock.mockRejectedValue(prismaError("P2002"));

    await createPostAction({ status: "idle" }, postForm({ slug: "taken" }));

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate a create that fails in the database", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    postCreateMock.mockRejectedValue(new Error("database is down"));

    await createPostAction({ status: "idle" }, postForm());

    expect(consoleError).toHaveBeenCalledTimes(1);
    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("invalidates after a post is updated", async () => {
    await updatePostAction({ status: "idle" }, updateForm());

    expect(invalidatePostCachesMock).toHaveBeenCalledTimes(1);
    expect(
      postUpdateMock.mock.invocationCallOrder[0] ?? 0,
    ).toBeLessThan(invalidatePostCachesMock.mock.invocationCallOrder[0] ?? 0);
  });

  it("invalidates public caches after a published post moves to review", async () => {
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({ status: PostStatus.PUBLISHED, publishedAt: PUBLISHED_AT }),
    );

    await updatePostAction(
      { status: "idle" },
      updateForm({ intent: "submit" }),
    );

    expect(revalidatePathMock).toHaveBeenCalledWith("/dashboard/posts");
    expect(invalidatePostCachesMock).toHaveBeenCalledTimes(1);
    expect(
      postUpdateMock.mock.invocationCallOrder[0] ?? 0,
    ).toBeLessThan(invalidatePostCachesMock.mock.invocationCallOrder[0] ?? 0);
  });

  it("does not invalidate an update that finds no post", async () => {
    getOwnPostForEditMock.mockResolvedValue(null);

    await updatePostAction({ status: "idle" }, updateForm());

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate a refused update", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(
      updatePostAction({ status: "idle" }, updateForm()),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate an update that fails in the database", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    postUpdateMock.mockRejectedValue(new Error("database is down"));

    await updatePostAction({ status: "idle" }, updateForm());

    expect(consoleError).toHaveBeenCalledTimes(1);
    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("invalidates after a post is deleted", async () => {
    await deletePostAction({ status: "idle" }, buildFormData({ id: "12" }));

    expect(invalidatePostCachesMock).toHaveBeenCalledTimes(1);
    expect(
      postDeleteManyMock.mock.invocationCallOrder[0] ?? 0,
    ).toBeLessThan(invalidatePostCachesMock.mock.invocationCallOrder[0] ?? 0);
  });

  it("does not invalidate a delete that removes nothing", async () => {
    postDeleteManyMock.mockResolvedValue({ count: 0 });

    await deletePostAction({ status: "idle" }, buildFormData({ id: "12" }));

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate a refused delete", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(
      deletePostAction({ status: "idle" }, buildFormData({ id: "12" })),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("does not invalidate a delete that fails in the database", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    postDeleteManyMock.mockRejectedValue(new Error("database is down"));

    await deletePostAction({ status: "idle" }, buildFormData({ id: "12" }));

    expect(consoleError).toHaveBeenCalledTimes(1);
    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });
});

describe("image check on save", () => {
  it("checks the images a create adds and writes a valid one", async () => {
    const content = `متن مقاله ![نمودار](${COVER_URL})`;

    await createPostAction({ status: "idle" }, postForm({ content }));

    expect(checkPostImagesMock).toHaveBeenCalledWith({
      coverImage: undefined,
      content,
      previousCoverImage: null,
      previousContent: "",
    });
    expect(postCreateMock).toHaveBeenCalledTimes(1);
  });

  it("rejects a create whose new body image fails the check", async () => {
    checkPostImagesMock.mockResolvedValue({
      ok: false,
      field: "images",
      message: POST_MESSAGES.imageInvalid,
    });

    const result = await createPostAction(
      { status: "idle" },
      postForm({ content: `متن ![x](${COVER_URL})` }),
    );

    expect(result).toMatchObject({
      status: "error",
      message: POST_MESSAGES.imageInvalid,
    });
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("rejects a create when Cloudinary cannot be reached", async () => {
    checkPostImagesMock.mockResolvedValue({
      ok: false,
      field: "coverImage",
      message: POST_MESSAGES.imageCheckUnavailable,
    });

    const result = await createPostAction(
      { status: "idle" },
      postForm({ coverImage: COVER_URL }),
    );

    expect(fieldErrorsOf(result).coverImage).toBe(
      POST_MESSAGES.imageCheckUnavailable,
    );
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("checks a new cover against the saved version on update", async () => {
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({ coverImage: null, content: "متن قبلی" }),
    );

    await updatePostAction(
      { status: "idle" },
      updateForm({ coverImage: COVER_URL }),
    );

    expect(checkPostImagesMock).toHaveBeenCalledWith({
      coverImage: COVER_URL,
      content: POST_FIELDS.content,
      previousCoverImage: null,
      previousContent: "متن قبلی",
    });
    expect(postUpdateMock).toHaveBeenCalledTimes(1);
  });

  it("rejects an update whose added image fails the check", async () => {
    checkPostImagesMock.mockResolvedValue({
      ok: false,
      field: "images",
      message: POST_MESSAGES.tooManyImages,
    });

    const result = await updatePostAction({ status: "idle" }, updateForm());

    expect(result).toMatchObject({
      status: "error",
      message: POST_MESSAGES.tooManyImages,
    });
    expect(postUpdateMock).not.toHaveBeenCalled();
  });

  it("does not check images for a delete", async () => {
    await deletePostAction({ status: "idle" }, buildFormData({ id: "12" }));

    expect(checkPostImagesMock).not.toHaveBeenCalled();
  });
});

function autosaveCreateForm(
  overrides: Record<string, string | string[]> = {},
): FormData {
  return buildFormData({ ...POST_FIELDS, ...overrides });
}

function autosaveUpdateForm(
  overrides: Record<string, string | string[]> = {},
): FormData {
  return buildFormData({
    ...POST_FIELDS,
    id: String(POST_ID),
    expectedUpdatedAt: CURRENT_UPDATED_AT.toISOString(),
    ...overrides,
  });
}

describe("autosaveDraftAction", () => {
  it("rejects a banned author before the rate limit or any write", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    await expect(autosaveDraftAction(autosaveCreateForm())).resolves.toEqual({
      status: "error",
      message: BANNED_USER_MESSAGE,
    });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("checks create permission for a new draft and update permission for an existing one", async () => {
    await autosaveDraftAction(autosaveCreateForm());
    expect(requirePermissionMock).toHaveBeenLastCalledWith({
      post: ["create"],
    });

    await autosaveDraftAction(autosaveUpdateForm());
    expect(requirePermissionMock).toHaveBeenLastCalledWith({
      post: ["update-own"],
    });
  });

  it("returns rate-limited without writing and uses the postAutosave policy", async () => {
    checkRateLimitMock.mockResolvedValueOnce({ ok: false, retryAfterMs: 1000 });

    await expect(autosaveDraftAction(autosaveCreateForm())).resolves.toEqual({
      status: "rate-limited",
    });
    expect(checkRateLimitMock).toHaveBeenCalledWith(
      `post:autosave:${USER_ID}`,
      RATE_LIMITS.postAutosave,
    );
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("counts a new draft against the postCreate limit too", async () => {
    checkRateLimitMock
      .mockResolvedValueOnce({ ok: true, retryAfterMs: 0 })
      .mockResolvedValueOnce({ ok: false, retryAfterMs: 1000 });

    await expect(autosaveDraftAction(autosaveCreateForm())).resolves.toEqual({
      status: "rate-limited",
    });
    expect(checkRateLimitMock).toHaveBeenNthCalledWith(
      2,
      `post:create:${USER_ID}`,
      RATE_LIMITS.postCreate,
    );
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("skips an invalid draft silently without writing", async () => {
    await expect(
      autosaveDraftAction(autosaveCreateForm({ title: "ab" })),
    ).resolves.toEqual({ status: "invalid" });
    expect(postCreateMock).not.toHaveBeenCalled();
    expect(categoryExistsMock).not.toHaveBeenCalled();
  });

  it("creates a DRAFT with a generated slug, audits it once and never cleans images or revalidates", async () => {
    const result = await autosaveDraftAction(
      autosaveCreateForm({ slug: "typed-slug", tagNames: ["نکست"] }),
    );

    expect(result).toEqual({
      status: "success",
      postId: "42",
      updatedAt: CREATED_UPDATED_AT.toISOString(),
    });
    expect(createData()).toMatchObject({
      title: "عنوان مقاله",
      content: "متن کافی برای مقاله",
      status: PostStatus.DRAFT,
      authorId: USER_ID,
    });
    expect(createData()?.slug).toBe(GENERATED_SLUG);
    expect(createData()?.tags).toEqual({ connect: [{ id: 1 }, { id: 2 }] });
    expect(logAuditMock).toHaveBeenCalledTimes(1);
    expect(logAuditMock).toHaveBeenCalledWith({
      actorId: USER_ID,
      action: "post:create",
      targetType: "post",
      targetId: "42",
      meta: { slug: GENERATED_SLUG, status: PostStatus.DRAFT },
    });
    expect(revalidatePathMock).not.toHaveBeenCalled();
    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
    expect(deletePostImages).not.toHaveBeenCalled();
    expect(deleteReplacedPostImages).not.toHaveBeenCalled();
  });

  it("checks the images of a new draft", async () => {
    const content = `متن مقاله ![نمودار](${COVER_URL})`;

    await autosaveDraftAction(autosaveCreateForm({ content }));

    expect(checkPostImagesMock).toHaveBeenCalledWith({
      coverImage: undefined,
      content,
      previousCoverImage: null,
      previousContent: "",
    });
  });

  it("returns an error without creating when an image check fails", async () => {
    checkPostImagesMock.mockResolvedValue({
      ok: false,
      field: "coverImage",
      message: POST_MESSAGES.imageCheckUnavailable,
    });

    await expect(
      autosaveDraftAction(autosaveCreateForm({ coverImage: COVER_URL })),
    ).resolves.toEqual({
      status: "error",
      message: POST_MESSAGES.imageCheckUnavailable,
    });
    expect(postCreateMock).not.toHaveBeenCalled();
  });

  it("retries a generated slug collision on create", async () => {
    generatePostSlugMock
      .mockReturnValueOnce("post-first")
      .mockReturnValueOnce("post-second");
    postCreateMock
      .mockRejectedValueOnce(prismaError("P2002"))
      .mockResolvedValueOnce({ id: 42, updatedAt: CREATED_UPDATED_AT });

    await expect(autosaveDraftAction(autosaveCreateForm())).resolves.toEqual({
      status: "success",
      postId: "42",
      updatedAt: CREATED_UPDATED_AT.toISOString(),
    });
    expect(postCreateMock).toHaveBeenCalledTimes(2);
    expect(postCreateMock.mock.calls[1]?.[0]?.data.slug).toBe("post-second");
  });

  it("updates an existing draft with status and updatedAt in the where and returns the new updatedAt", async () => {
    const result = await autosaveDraftAction(
      autosaveUpdateForm({ slug: "typed-new-slug" }),
    );

    expect(result).toEqual({
      status: "success",
      postId: String(POST_ID),
      updatedAt: NEXT_UPDATED_AT.toISOString(),
    });
    expect(updateArgs()?.where).toEqual({
      id: POST_ID,
      authorId: USER_ID,
      status: PostStatus.DRAFT,
      updatedAt: CURRENT_UPDATED_AT,
    });
    expect(updateArgs()?.data).not.toHaveProperty("slug");
    expect(updateArgs()?.data).not.toHaveProperty("status");
    expect(updateArgs()?.data?.tags).toEqual({ set: [{ id: 1 }, { id: 2 }] });
    expect(postCreateMock).not.toHaveBeenCalled();
    expect(logAuditMock).not.toHaveBeenCalled();
    expect(revalidatePathMock).not.toHaveBeenCalled();
    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
    expect(deletePostImages).not.toHaveBeenCalled();
    expect(deleteReplacedPostImages).not.toHaveBeenCalled();
  });

  it("checks only the images a draft update adds", async () => {
    await autosaveDraftAction(autosaveUpdateForm());

    expect(checkPostImagesMock).toHaveBeenCalledWith({
      coverImage: undefined,
      content: POST_FIELDS.content,
      previousCoverImage: null,
      previousContent: "متن قبلی",
    });
  });

  it("returns conflict without updating when the post is no longer a DRAFT", async () => {
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({ status: PostStatus.PENDING }),
    );

    await expect(autosaveDraftAction(autosaveUpdateForm())).resolves.toEqual({
      status: "conflict",
    });
    expect(postUpdateMock).not.toHaveBeenCalled();
    expect(logAuditMock).not.toHaveBeenCalled();
  });

  it("never autosaves or writes a PUBLISHED post", async () => {
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({ status: PostStatus.PUBLISHED, publishedAt: PUBLISHED_AT }),
    );

    await expect(autosaveDraftAction(autosaveUpdateForm())).resolves.toEqual({
      status: "conflict",
    });
    expect(postUpdateMock).not.toHaveBeenCalled();
    expect(postCreateMock).not.toHaveBeenCalled();
    expect(transactionMock).not.toHaveBeenCalled();
    expect(logAuditMock).not.toHaveBeenCalled();
    expect(checkPostImagesMock).not.toHaveBeenCalled();
    expect(revalidatePathMock).not.toHaveBeenCalled();
    expect(invalidatePostCachesMock).not.toHaveBeenCalled();
  });

  it("returns conflict without updating when updatedAt changed", async () => {
    getOwnPostForEditMock.mockResolvedValue(
      currentPost({ updatedAt: new Date("2026-01-01T00:00:00.000Z") }),
    );

    await expect(autosaveDraftAction(autosaveUpdateForm())).resolves.toEqual({
      status: "conflict",
    });
    expect(postUpdateMock).not.toHaveBeenCalled();
  });

  it("returns conflict when the conditional update finds no row", async () => {
    postUpdateMock.mockRejectedValue(prismaError("P2025"));

    await expect(autosaveDraftAction(autosaveUpdateForm())).resolves.toEqual({
      status: "conflict",
    });
  });

  it("returns not-found for a post the author does not own", async () => {
    getOwnPostForEditMock.mockResolvedValue(null);

    await expect(autosaveDraftAction(autosaveUpdateForm())).resolves.toEqual({
      status: "error",
      message: POST_MESSAGES.notFoundOrChanged,
    });
    expect(postUpdateMock).not.toHaveBeenCalled();
  });

  it("rejects an update without expectedUpdatedAt as invalid", async () => {
    await expect(
      autosaveDraftAction(autosaveUpdateForm({ expectedUpdatedAt: "" })),
    ).resolves.toEqual({ status: "invalid" });
    expect(postUpdateMock).not.toHaveBeenCalled();
  });

  it("skips an invalid category silently on update", async () => {
    categoryExistsMock.mockResolvedValue(false);

    await expect(autosaveDraftAction(autosaveUpdateForm())).resolves.toEqual({
      status: "invalid",
    });
    expect(postUpdateMock).not.toHaveBeenCalled();
  });
});
