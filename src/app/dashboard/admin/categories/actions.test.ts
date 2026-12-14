import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/src/app/dashboard/admin/categories/actions";
import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import {
  FILTER_CATEGORIES_LIMIT_MESSAGE,
  MAX_FILTER_CATEGORIES,
} from "@/src/lib/constants/taxonomy.constants";
import type { TaxonomyActionState, TaxonomyItem } from "@/src/lib/types/taxonomy.types";

const {
  requirePermissionMock,
  requireActiveUserMock,
  checkRateLimitMock,
  logAuditMock,
  revalidatePathMock,
  invalidatePublicPostsMock,
  categoryCreateMock,
  categoryUpdateMock,
  categoryDeleteManyMock,
  postCountMock,
  getCategoryByIdMock,
  findCategoryConflictsMock,
  countFilterCategoriesMock,
  checkCloudinaryImagesMock,
  deleteUnusedPostImageAssetsMock,
  toAssetPublicIdMock,
} = vi.hoisted(() => ({
  requirePermissionMock: vi.fn<() => Promise<{ user: { id: string } }>>(),
  requireActiveUserMock:
    vi.fn<
      (userId: string) => Promise<{ ok: true } | { ok: false; error: "banned" }>
    >(),
  checkRateLimitMock:
    vi.fn<
      (
        key: string,
        policy: unknown,
      ) => Promise<{ ok: boolean; retryAfterMs: number }>
    >(),
  logAuditMock: vi.fn<(input: unknown) => Promise<void>>(),
  revalidatePathMock: vi.fn<(path: string) => void>(),
  invalidatePublicPostsMock: vi.fn<() => void>(),
  categoryCreateMock:
    vi.fn<(args: unknown) => Promise<{ id: number }>>(),
  categoryUpdateMock: vi.fn<(args: unknown) => Promise<unknown>>(),
  categoryDeleteManyMock:
    vi.fn<(args: unknown) => Promise<{ count: number }>>(),
  postCountMock: vi.fn<(args: unknown) => Promise<number>>(),
  getCategoryByIdMock: vi.fn<(id: number) => Promise<TaxonomyItem | null>>(),
  findCategoryConflictsMock:
    vi.fn<
      (input: unknown) => Promise<{ nameTaken: boolean; slugTaken: boolean }>
    >(),
  countFilterCategoriesMock: vi.fn<(excludeId?: number) => Promise<number>>(),
  checkCloudinaryImagesMock:
    vi.fn<(paths: readonly string[]) => Promise<Map<string, string>>>(),
  deleteUnusedPostImageAssetsMock:
    vi.fn<(publicIds: readonly string[]) => Promise<void>>(),
  toAssetPublicIdMock: vi.fn<(src: string, cloudName: string) => string | null>(),
}));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));

vi.mock("@/src/lib/cache/invalidate", () => ({
  invalidatePublicPosts: invalidatePublicPostsMock,
}));

vi.mock("@/src/lib/dal", () => ({
  requirePermission: requirePermissionMock,
  requireActiveUser: requireActiveUserMock,
}));

vi.mock("@/src/lib/rate-limit", () => ({
  checkRateLimit: checkRateLimitMock,
  userRateLimitKey: (action: string, userId: string) => `${action}:${userId}`,
}));

vi.mock("@/src/lib/audit", () => ({ logAudit: logAuditMock }));

vi.mock("@/src/lib/db", () => ({
  db: {
    category: {
      create: categoryCreateMock,
      update: categoryUpdateMock,
      deleteMany: categoryDeleteManyMock,
    },
    post: { count: postCountMock },
  },
}));

vi.mock("@/src/lib/db/taxonomy", () => ({
  getCategoryById: getCategoryByIdMock,
  findCategoryConflicts: findCategoryConflictsMock,
  countFilterCategories: countFilterCategoriesMock,
}));

vi.mock("@/src/lib/utils/cloudinary-admin", () => ({
  checkCloudinaryImages: checkCloudinaryImagesMock,
}));

// Only the cloud name is stubbed: the URL parsing stays real.
vi.mock("@/src/lib/utils/cloudinary.utils", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/src/lib/utils/cloudinary.utils")>();

  return { ...actual, getCloudinaryCloudName: () => "demo" };
});

vi.mock("@/src/lib/utils/cloudinary-cleanup.utils", () => ({
  toAssetPublicId: toAssetPublicIdMock,
  deleteUnusedPostImageAssets: deleteUnusedPostImageAssetsMock,
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const USER_ID = "user_editor";
const CATEGORY_ID = 5;
const OLD_COVER =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/categories/old.jpg";
const NEW_COVER =
  "https://res.cloudinary.com/demo/image/upload/v1700000001/blog/categories/new.jpg";

const CATEGORY: TaxonomyItem = {
  id: CATEGORY_ID,
  name: "فناوری",
  slug: "tech",
  postCount: 0,
  isSuggested: false,
  showInFilter: true,
  coverImage: null,
  description: null,
};

const INITIAL: TaxonomyActionState = { status: "idle" };

function buildFormData(fields: Record<string, string>): FormData {
  const formData = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    formData.set(key, value);
  }

  return formData;
}

function createForm(overrides: Record<string, string> = {}): FormData {
  return buildFormData({
    name: "فناوری",
    slug: "tech",
    description: "",
    coverImage: "",
    ...overrides,
  });
}

function updateForm(overrides: Record<string, string> = {}): FormData {
  return buildFormData({
    id: String(CATEGORY_ID),
    name: "فناوری",
    slug: "tech",
    description: "",
    coverImage: "",
    ...overrides,
  });
}

function deleteForm(): FormData {
  return buildFormData({ id: String(CATEGORY_ID) });
}

beforeEach(() => {
  vi.clearAllMocks();

  requirePermissionMock.mockResolvedValue({ user: { id: USER_ID } });
  requireActiveUserMock.mockResolvedValue({ ok: true });
  checkRateLimitMock.mockResolvedValue({ ok: true, retryAfterMs: 0 });
  logAuditMock.mockResolvedValue(undefined);
  categoryCreateMock.mockResolvedValue({ id: 9 });
  categoryUpdateMock.mockResolvedValue({});
  categoryDeleteManyMock.mockResolvedValue({ count: 1 });
  postCountMock.mockResolvedValue(0);
  getCategoryByIdMock.mockResolvedValue(CATEGORY);
  findCategoryConflictsMock.mockResolvedValue({
    nameTaken: false,
    slugTaken: false,
  });
  countFilterCategoriesMock.mockResolvedValue(0);
  checkCloudinaryImagesMock.mockResolvedValue(
    new Map([[`blog/categories/new`, "ok"]]),
  );
  deleteUnusedPostImageAssetsMock.mockResolvedValue(undefined);
  toAssetPublicIdMock.mockReturnValue("blog/categories/old");
});

describe("category action guards", () => {
  it("checks the category permission and rejects a banned user", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    const result = await createCategoryAction(INITIAL, createForm());

    expect(result).toEqual({
      status: "error",
      message: BANNED_USER_MESSAGE,
    });
    expect(requirePermissionMock).toHaveBeenCalledWith({
      category: ["manage"],
    });
    expect(requireActiveUserMock).toHaveBeenCalledWith(USER_ID);
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(categoryCreateMock).not.toHaveBeenCalled();
  });

  it("rejects a banned user on update and delete too", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    await expect(updateCategoryAction(INITIAL, updateForm())).resolves.toEqual({
      status: "error",
      message: BANNED_USER_MESSAGE,
    });
    await expect(deleteCategoryAction(INITIAL, deleteForm())).resolves.toEqual({
      status: "error",
      message: BANNED_USER_MESSAGE,
    });
    expect(categoryUpdateMock).not.toHaveBeenCalled();
    expect(categoryDeleteManyMock).not.toHaveBeenCalled();
  });
});

describe("the filter cap", () => {
  it("stops a create when eight categories are already on", async () => {
    countFilterCategoriesMock.mockResolvedValue(MAX_FILTER_CATEGORIES);

    const result = await createCategoryAction(
      INITIAL,
      createForm({ showInFilter: "on" }),
    );

    expect(result).toEqual({
      status: "error",
      message: FILTER_CATEGORIES_LIMIT_MESSAGE,
    });
    expect(categoryCreateMock).not.toHaveBeenCalled();
  });

  it("does not count when the switch is off", async () => {
    const result = await createCategoryAction(INITIAL, createForm());

    expect(result.status).toBe("success");
    expect(countFilterCategoriesMock).not.toHaveBeenCalled();
    expect(categoryCreateMock).toHaveBeenCalledWith({
      data: {
        name: "فناوری",
        slug: "tech",
        description: null,
        coverImage: null,
        showInFilter: false,
      },
      select: { id: true },
    });
  });

  it("leaves the edited row out of the count", async () => {
    countFilterCategoriesMock.mockResolvedValue(MAX_FILTER_CATEGORIES - 1);

    const result = await updateCategoryAction(
      INITIAL,
      updateForm({ description: "دسته‌ی فناوری", showInFilter: "on" }),
    );

    expect(result.status).toBe("success");
    expect(countFilterCategoriesMock).toHaveBeenCalledWith(CATEGORY_ID);
    expect(categoryUpdateMock).toHaveBeenCalledWith({
      where: { id: CATEGORY_ID },
      data: {
        name: "فناوری",
        slug: "tech",
        description: "دسته‌ی فناوری",
        coverImage: null,
        showInFilter: true,
      },
    });
  });

  it("stops an update when eight other categories are on", async () => {
    countFilterCategoriesMock.mockResolvedValue(MAX_FILTER_CATEGORIES);

    const result = await updateCategoryAction(
      INITIAL,
      updateForm({ description: "دسته‌ی فناوری", showInFilter: "on" }),
    );

    expect(result).toEqual({
      status: "error",
      message: FILTER_CATEGORIES_LIMIT_MESSAGE,
    });
    expect(categoryUpdateMock).not.toHaveBeenCalled();
  });

  it("skips the count when the saved category was off and stays off", async () => {
    getCategoryByIdMock.mockResolvedValue({ ...CATEGORY, showInFilter: false });

    const result = await updateCategoryAction(
      INITIAL,
      updateForm({ description: "دسته‌ی فناوری" }),
    );

    expect(result.status).toBe("success");
    expect(countFilterCategoriesMock).not.toHaveBeenCalled();
  });
});

describe("cache invalidation", () => {
  it("invalidates the public posts on create", async () => {
    await createCategoryAction(INITIAL, createForm());

    expect(invalidatePublicPostsMock).toHaveBeenCalledTimes(1);
    expect(revalidatePathMock).toHaveBeenCalledWith(
      "/dashboard/admin/categories",
    );
  });

  it("invalidates the public posts on update and delete", async () => {
    await updateCategoryAction(
      INITIAL,
      updateForm({ description: "دسته‌ی فناوری" }),
    );
    await deleteCategoryAction(INITIAL, deleteForm());

    expect(invalidatePublicPostsMock).toHaveBeenCalledTimes(2);
  });
});

describe("the category cover", () => {
  it("checks a new cover and saves it", async () => {
    getCategoryByIdMock.mockResolvedValue({
      ...CATEGORY,
      showInFilter: false,
    });

    const result = await createCategoryAction(
      INITIAL,
      createForm({ coverImage: NEW_COVER }),
    );

    expect(result.status).toBe("success");
    expect(checkCloudinaryImagesMock).toHaveBeenCalledWith([
      "blog/categories/new",
    ]);
    expect(categoryCreateMock).toHaveBeenCalledWith({
      data: {
        name: "فناوری",
        slug: "tech",
        description: null,
        coverImage: NEW_COVER,
        showInFilter: false,
      },
      select: { id: true },
    });
  });

  it("rejects a cover that Cloudinary cannot confirm", async () => {
    checkCloudinaryImagesMock.mockResolvedValue(new Map());

    const result = await createCategoryAction(
      INITIAL,
      createForm({ coverImage: NEW_COVER }),
    );

    expect(result.status).toBe("error");
    expect(result.fieldErrors?.coverImage).toHaveLength(1);
    expect(categoryCreateMock).not.toHaveBeenCalled();
  });

  it("deletes the old cover after a successful update that replaces it", async () => {
    getCategoryByIdMock.mockResolvedValue({
      ...CATEGORY,
      showInFilter: false,
      coverImage: OLD_COVER,
    });

    const result = await updateCategoryAction(
      INITIAL,
      updateForm({ coverImage: NEW_COVER }),
    );

    expect(result.status).toBe("success");
    expect(deleteUnusedPostImageAssetsMock).toHaveBeenCalledWith([
      "blog/categories/old",
    ]);
  });

  it("does not delete the old cover when the database write fails", async () => {
    getCategoryByIdMock.mockResolvedValue({
      ...CATEGORY,
      showInFilter: false,
      coverImage: OLD_COVER,
    });
    categoryUpdateMock.mockRejectedValue(new Error("database down"));

    const result = await updateCategoryAction(
      INITIAL,
      updateForm({ coverImage: NEW_COVER }),
    );

    expect(result.status).toBe("error");
    expect(deleteUnusedPostImageAssetsMock).not.toHaveBeenCalled();
  });

  it("deletes the cover of a deleted category", async () => {
    getCategoryByIdMock.mockResolvedValue({
      ...CATEGORY,
      showInFilter: false,
      coverImage: OLD_COVER,
    });

    const result = await deleteCategoryAction(INITIAL, deleteForm());

    expect(result.status).toBe("success");
    expect(toAssetPublicIdMock).toHaveBeenCalledWith(OLD_COVER, "demo");
    expect(deleteUnusedPostImageAssetsMock).toHaveBeenCalledWith([
      "blog/categories/old",
    ]);
  });
});

describe("audit meta", () => {
  it("records the filter flag and whether a cover is set, without the values", async () => {
    getCategoryByIdMock.mockResolvedValue({
      ...CATEGORY,
      showInFilter: false,
      coverImage: OLD_COVER,
      description: "قدیمی",
    });

    await updateCategoryAction(
      INITIAL,
      updateForm({
        description: "دسته‌ی فناوری",
        coverImage: NEW_COVER,
      }),
    );

    expect(logAuditMock).toHaveBeenCalledWith({
      actorId: USER_ID,
      action: "category:update",
      targetType: "category",
      targetId: String(CATEGORY_ID),
      meta: {
        before: {
          name: "فناوری",
          slug: "tech",
          showInFilter: false,
          hasCover: true,
        },
        after: {
          name: "فناوری",
          slug: "tech",
          showInFilter: false,
          hasCover: true,
        },
      },
    });
    expect(JSON.stringify(logAuditMock.mock.calls)).not.toContain(NEW_COVER);
  });
});
