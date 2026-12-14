import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createTagAction,
  deleteTagAction,
  mergeTagsAction,
  setTagSuggestedAction,
  updateTagAction,
} from "@/src/app/dashboard/admin/tags/actions";
import { RATE_LIMITS } from "@/src/lib/constants/rate-limit.constants";
import type {
  TaxonomyActionState,
  TaxonomyItem,
} from "@/src/lib/types/taxonomy.types";

type RateLimitResult = { ok: boolean; retryAfterMs: number };

const {
  requirePermissionMock,
  checkRateLimitMock,
  logAuditMock,
  invalidatePublicPostsMock,
  revalidatePathMock,
  findTagKeyOwnerMock,
  getTagByIdMock,
  tagCreateMock,
  tagUpdateMock,
  tagDeleteMock,
  tagFindUniqueMock,
  aliasUpsertMock,
  aliasDeleteManyMock,
  aliasUpdateManyMock,
  postFindManyMock,
  transactionMock,
} = vi.hoisted(() => ({
  requirePermissionMock: vi.fn<() => Promise<{ user: { id: string } }>>(),
  checkRateLimitMock: vi.fn<(input: unknown) => Promise<RateLimitResult>>(),
  logAuditMock: vi.fn<(input: unknown) => Promise<void>>(),
  invalidatePublicPostsMock: vi.fn<() => void>(),
  revalidatePathMock: vi.fn<(path: string) => void>(),
  findTagKeyOwnerMock: vi.fn<(key: string) => Promise<number | null>>(),
  getTagByIdMock: vi.fn<(id: number) => Promise<TaxonomyItem | null>>(),
  tagCreateMock: vi.fn<(args: unknown) => Promise<{ id: number }>>(),
  tagUpdateMock: vi.fn<(args: unknown) => Promise<unknown>>(),
  tagDeleteMock: vi.fn<(args: unknown) => Promise<unknown>>(),
  tagFindUniqueMock: vi.fn<(args: unknown) => Promise<unknown>>(),
  aliasUpsertMock: vi.fn<(args: unknown) => Promise<unknown>>(),
  aliasDeleteManyMock: vi.fn<(args: unknown) => Promise<unknown>>(),
  aliasUpdateManyMock: vi.fn<(args: unknown) => Promise<unknown>>(),
  postFindManyMock: vi.fn<(args: unknown) => Promise<unknown[]>>(),
  transactionMock:
    vi.fn<(callback: (tx: unknown) => Promise<unknown>) => Promise<unknown>>(),
}));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/src/lib/audit", () => ({ logAudit: logAuditMock }));
vi.mock("@/src/lib/cache/invalidate", () => ({
  invalidatePublicPosts: invalidatePublicPostsMock,
}));
vi.mock("@/src/lib/dal", () => ({ requirePermission: requirePermissionMock }));
vi.mock("@/src/lib/rate-limit", () => ({
  checkRateLimit: checkRateLimitMock,
  userRateLimitKey: (action: string, userId: string) => `${action}:${userId}`,
}));
vi.mock("@/src/lib/db", () => ({
  db: {
    tag: {
      create: tagCreateMock,
      update: tagUpdateMock,
      delete: tagDeleteMock,
      findUnique: tagFindUniqueMock,
    },
    tagAlias: {
      upsert: aliasUpsertMock,
      deleteMany: aliasDeleteManyMock,
      updateMany: aliasUpdateManyMock,
    },
    post: { findMany: postFindManyMock },
    $transaction: transactionMock,
  },
}));
vi.mock("@/src/lib/db/tags", () => ({ findTagKeyOwner: findTagKeyOwnerMock }));
vi.mock("@/src/lib/db/taxonomy", () => ({ getTagById: getTagByIdMock }));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const USER_ID = "user_1";
const TAG_ID = 1;
const TARGET_ID = 2;

const tx = {
  tag: {
    create: tagCreateMock,
    update: tagUpdateMock,
    delete: tagDeleteMock,
    findUnique: tagFindUniqueMock,
  },
  tagAlias: {
    upsert: aliasUpsertMock,
    deleteMany: aliasDeleteManyMock,
    updateMany: aliasUpdateManyMock,
  },
  post: { findMany: postFindManyMock },
};

function buildFormData(fields: Record<string, string>): FormData {
  const formData = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    formData.append(key, value);
  }

  return formData;
}

function tagItem(overrides: Partial<TaxonomyItem> = {}): TaxonomyItem {
  return {
    id: TAG_ID,
    name: "ری‌اکت",
    slug: "ری-اکت",
    postCount: 3,
    showInFilter: false,
    coverImage: null,
    description: null,
    isSuggested: false,
    ...overrides,
  };
}

function fieldErrorOf(result: TaxonomyActionState, field: "name"): string {
  if (result.status !== "error") throw new Error("expected an error state");

  return result.fieldErrors?.[field]?.[0] ?? "";
}

function messageOf(result: TaxonomyActionState): string {
  if (result.status !== "error") throw new Error("expected an error state");

  return result.message ?? "";
}

beforeEach(() => {
  vi.clearAllMocks();

  requirePermissionMock.mockResolvedValue({ user: { id: USER_ID } });
  checkRateLimitMock.mockResolvedValue({ ok: true, retryAfterMs: 0 });
  logAuditMock.mockResolvedValue(undefined);
  findTagKeyOwnerMock.mockResolvedValue(null);
  getTagByIdMock.mockResolvedValue(tagItem());
  tagCreateMock.mockResolvedValue({ id: 42 });
  tagUpdateMock.mockResolvedValue(undefined);
  tagDeleteMock.mockResolvedValue(undefined);
  tagFindUniqueMock.mockResolvedValue({ id: TAG_ID });
  postFindManyMock.mockResolvedValue([]);
  transactionMock.mockImplementation(async (callback) => callback(tx));
});

describe("createTagAction", () => {
  it("stores the key of the name and marks the tag as suggested", async () => {
    const result = await createTagAction(
      { status: "idle" },
      buildFormData({ name: "ری‌اکت" }),
    );

    expect(result).toEqual({ status: "success", message: "برچسب ساخته شد." });
    expect(tagCreateMock).toHaveBeenCalledWith({
      data: { name: "ری‌اکت", slug: "ری-اکت", isSuggested: true },
      select: { id: true },
    });
    expect(logAuditMock).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: USER_ID,
        action: "tag:create",
        targetType: "tag",
        targetId: "42",
      }),
    );
    expect(revalidatePathMock).toHaveBeenCalledWith("/dashboard/admin/tags");
  });

  it("rejects a name without a letter or a digit", async () => {
    const result = await createTagAction(
      { status: "idle" },
      buildFormData({ name: "!!!" }),
    );

    expect(fieldErrorOf(result, "name")).toBe(
      "نام برچسب باید دست‌کم یک حرف یا عدد داشته باشد.",
    );
    expect(tagCreateMock).not.toHaveBeenCalled();
  });

  it("refuses a key that a tag or an alias already owns", async () => {
    findTagKeyOwnerMock.mockResolvedValue(TARGET_ID);

    const result = await createTagAction(
      { status: "idle" },
      buildFormData({ name: "React" }),
    );

    expect(fieldErrorOf(result, "name")).toBe("این نام قبلاً استفاده شده است.");
    expect(tagCreateMock).not.toHaveBeenCalled();
  });

  it("returns the rate-limit message without writing", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 60_000 });

    const result = await createTagAction(
      { status: "idle" },
      buildFormData({ name: "React" }),
    );

    expect(result.status).toBe("error");
    expect(checkRateLimitMock).toHaveBeenCalledWith(
      `admin:${USER_ID}`,
      RATE_LIMITS.privileged,
    );
    expect(tagCreateMock).not.toHaveBeenCalled();
  });

  it("stops at a denied permission before any other call", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(
      createTagAction({ status: "idle" }, buildFormData({ name: "React" })),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(requirePermissionMock).toHaveBeenCalledWith({ tag: ["manage"] });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(tagCreateMock).not.toHaveBeenCalled();
  });
});

describe("updateTagAction", () => {
  it("saves the name, the new key and keeps the old key as an alias", async () => {
    const result = await updateTagAction(
      { status: "idle" },
      buildFormData({ id: String(TAG_ID), name: "React" }),
    );

    expect(result).toEqual({ status: "success", message: "برچسب ویرایش شد." });
    expect(tagUpdateMock).toHaveBeenCalledWith({
      where: { id: TAG_ID },
      data: { name: "React", slug: "react" },
    });
    expect(aliasUpsertMock).toHaveBeenCalledWith({
      where: { key: "ری-اکت" },
      create: { key: "ری-اکت", tagId: TAG_ID },
      update: { tagId: TAG_ID },
    });
    // The new key was an alias of this tag; the slug replaces it.
    expect(aliasDeleteManyMock).toHaveBeenCalledWith({
      where: { key: "react", tagId: TAG_ID },
    });
    expect(invalidatePublicPostsMock).toHaveBeenCalledTimes(1);
  });

  it("asks for a merge when the key belongs to another tag", async () => {
    findTagKeyOwnerMock.mockResolvedValue(TARGET_ID);

    const result = await updateTagAction(
      { status: "idle" },
      buildFormData({ id: String(TAG_ID), name: "React" }),
    );

    expect(fieldErrorOf(result, "name")).toContain("ادغام");
    expect(tagUpdateMock).not.toHaveBeenCalled();
    expect(invalidatePublicPostsMock).not.toHaveBeenCalled();
  });

  it("accepts its own key without a conflict", async () => {
    findTagKeyOwnerMock.mockResolvedValue(TAG_ID);

    const result = await updateTagAction(
      { status: "idle" },
      buildFormData({ id: String(TAG_ID), name: "ری‌اکت" }),
    );

    expect(result).toEqual({
      status: "success",
      message: "تغییری برای ذخیره وجود نداشت.",
    });
    expect(tagUpdateMock).not.toHaveBeenCalled();
  });

  it("returns not-found for a missing tag", async () => {
    getTagByIdMock.mockResolvedValue(null);

    const result = await updateTagAction(
      { status: "idle" },
      buildFormData({ id: String(TAG_ID), name: "React" }),
    );

    expect(messageOf(result)).toBe("برچسب پیدا نشد.");
    expect(tagUpdateMock).not.toHaveBeenCalled();
  });
});

describe("deleteTagAction", () => {
  it("deletes a tag that posts still use", async () => {
    const result = await deleteTagAction(
      { status: "idle" },
      buildFormData({ id: String(TAG_ID) }),
    );

    expect(result).toEqual({ status: "success", message: "برچسب حذف شد." });
    expect(tagDeleteMock).toHaveBeenCalledWith({ where: { id: TAG_ID } });
    expect(logAuditMock).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "tag:delete",
        targetId: String(TAG_ID),
      }),
    );
    expect(invalidatePublicPostsMock).toHaveBeenCalledTimes(1);
  });

  it("returns not-found for a missing tag", async () => {
    getTagByIdMock.mockResolvedValue(null);

    const result = await deleteTagAction(
      { status: "idle" },
      buildFormData({ id: String(TAG_ID) }),
    );

    expect(messageOf(result)).toBe("برچسب پیدا نشد.");
    expect(tagDeleteMock).not.toHaveBeenCalled();
  });
});

describe("mergeTagsAction", () => {
  it("moves the posts and the aliases, then deletes the source", async () => {
    getTagByIdMock.mockImplementation(async (id) =>
      id === TAG_ID
        ? tagItem({ id: TAG_ID, name: "ری‌اکت", slug: "ری-اکت", postCount: 3 })
        : tagItem({ id: TARGET_ID, name: "React", slug: "react", postCount: 0 }),
    );
    postFindManyMock.mockResolvedValue([{ id: 10 }, { id: 11 }]);

    const result = await mergeTagsAction(
      { status: "idle" },
      buildFormData({ sourceId: String(TAG_ID), targetId: String(TARGET_ID) }),
    );

    expect(result).toEqual({
      status: "success",
      message: "برچسب‌ها ادغام شدند.",
    });
    expect(tagUpdateMock).toHaveBeenCalledWith({
      where: { id: TARGET_ID },
      data: { posts: { connect: [{ id: 10 }, { id: 11 }] } },
    });
    expect(aliasUpdateManyMock).toHaveBeenCalledWith({
      where: { tagId: TAG_ID },
      data: { tagId: TARGET_ID },
    });
    expect(aliasUpsertMock).toHaveBeenCalledWith({
      where: { key: "ری-اکت" },
      create: { key: "ری-اکت", tagId: TARGET_ID },
      update: { tagId: TARGET_ID },
    });
    expect(tagDeleteMock).toHaveBeenCalledWith({ where: { id: TAG_ID } });
    expect(logAuditMock).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "tag:merge",
        meta: expect.objectContaining({ movedPosts: 2 }),
      }),
    );
    expect(invalidatePublicPostsMock).toHaveBeenCalledTimes(1);
  });

  it("refuses to merge a tag into itself", async () => {
    const result = await mergeTagsAction(
      { status: "idle" },
      buildFormData({ sourceId: String(TAG_ID), targetId: String(TAG_ID) }),
    );

    expect(messageOf(result)).toBe(
      "نمی‌توان یک برچسب را در خودش ادغام کرد.",
    );
    expect(transactionMock).not.toHaveBeenCalled();
  });
});

describe("setTagSuggestedAction", () => {
  it("writes the flag and audits it as an update", async () => {
    tagFindUniqueMock.mockResolvedValueOnce({
      id: TAG_ID,
      name: "ری‌اکت",
      isSuggested: false,
    });

    const result = await setTagSuggestedAction(
      { status: "idle" },
      buildFormData({ id: String(TAG_ID), isSuggested: "true" }),
    );

    expect(result).toEqual({
      status: "success",
      message: "وضعیت پیشنهاد برچسب ذخیره شد.",
    });
    expect(tagUpdateMock).toHaveBeenCalledWith({
      where: { id: TAG_ID },
      data: { isSuggested: true },
    });
    expect(logAuditMock).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "tag:update",
        targetType: "tag",
        targetId: String(TAG_ID),
      }),
    );
  });

  it("writes nothing when the flag does not change", async () => {
    tagFindUniqueMock.mockResolvedValueOnce({
      id: TAG_ID,
      name: "ری‌اکت",
      isSuggested: true,
    });

    const result = await setTagSuggestedAction(
      { status: "idle" },
      buildFormData({ id: String(TAG_ID), isSuggested: "true" }),
    );

    expect(result).toEqual({
      status: "success",
      message: "تغییری برای ذخیره وجود نداشت.",
    });
    expect(tagUpdateMock).not.toHaveBeenCalled();
    expect(logAuditMock).not.toHaveBeenCalled();
  });

  it("rejects a missing flag", async () => {
    const result = await setTagSuggestedAction(
      { status: "idle" },
      buildFormData({ id: String(TAG_ID) }),
    );

    expect(result).toEqual({
      status: "error",
      message: "اطلاعات واردشده نامعتبر است.",
    });
  });
});
