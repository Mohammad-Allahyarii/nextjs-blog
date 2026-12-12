"use server";

import { revalidatePath } from "next/cache";
import { logAudit } from "@/src/lib/audit";
import { invalidatePublicPosts } from "@/src/lib/cache/invalidate";
import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import { CATEGORY_IMAGE_UPLOAD_FOLDER } from "@/src/lib/constants/image-upload.constants";
import { POST_MESSAGES } from "@/src/lib/constants/post-messages.constants";
import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITED_MESSAGE,
  RATE_LIMITS,
} from "@/src/lib/constants/rate-limit.constants";
import {
  FILTER_CATEGORIES_LIMIT_MESSAGE,
  MAX_FILTER_CATEGORIES,
} from "@/src/lib/constants/taxonomy.constants";
import { requireActiveUser, requirePermission } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import { getPrismaErrorCode } from "@/src/lib/db/errors";
import {
  countFilterCategories,
  findCategoryConflicts,
  getCategoryById,
} from "@/src/lib/db/taxonomy";
import { checkRateLimit, userRateLimitKey } from "@/src/lib/rate-limit";
import type {
  TaxonomyActionState,
  TaxonomyFieldName,
} from "@/src/lib/types/taxonomy.types";
import {
  deleteTaxonomySchema,
  categoryInputSchema,
  mapTaxonomyFieldErrors,
  updateCategorySchema,
} from "@/src/lib/validations/taxonomy.schema";
import { checkCloudinaryImages } from "@/src/lib/utils/cloudinary-admin";
import {
  deleteUnusedPostImageAssets,
  toAssetPublicId,
} from "@/src/lib/utils/cloudinary-cleanup.utils";
import {
  getCloudinaryCloudName,
  isAllowedImageUrl,
} from "@/src/lib/utils/cloudinary.utils";
import { toProjectImagePath } from "@/src/lib/utils/post-images.utils";

const GENERIC_ERROR = "انجام عملیات ممکن نشد. لطفاً دوباره تلاش کنید.";
const INVALID_INPUT = "اطلاعات واردشده نامعتبر است.";
const NOT_FOUND = "دسته‌بندی پیدا نشد.";
const NAME_TAKEN = "این نام قبلاً استفاده شده است.";
const SLUG_TAKEN = "این نشانه‌ی آدرس قبلاً استفاده شده است.";
const DUPLICATE = "این نام یا نشانه‌ی آدرس قبلاً استفاده شده است.";
const TAXONOMY_PATH = "/dashboard/admin/categories";

type TaxonomyFieldErrors = Partial<Record<TaxonomyFieldName, string[]>>;

function invalidInput(fieldErrors: TaxonomyFieldErrors): TaxonomyActionState {
  const hasFieldError = Object.values(fieldErrors).some(
    (messages) => (messages?.length ?? 0) > 0,
  );

  return {
    status: "error",
    fieldErrors: hasFieldError ? fieldErrors : undefined,
    message: hasFieldError ? undefined : INVALID_INPUT,
  };
}

// Internal errors stay on the server: the browser only sees a generic message.
function internalFailure(scope: string, error: unknown): TaxonomyActionState {
  console.error(`[categories] ${scope} failed`, error);
  return { status: "error", message: GENERIC_ERROR };
}

function conflictErrors(
  conflicts: { nameTaken: boolean; slugTaken: boolean },
): TaxonomyActionState {
  return {
    status: "error",
    fieldErrors: {
      ...(conflicts.nameTaken ? { name: [NAME_TAKEN] } : {}),
      ...(conflicts.slugTaken ? { slug: [SLUG_TAKEN] } : {}),
    },
  };
}

function formDataToCategoryInput(formData: FormData) {
  return {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    coverImage: formData.get("coverImage") ?? "",
    showInFilter: formData.get("showInFilter"),
  };
}

/**
 * Checks a new cover with the same rules as a post cover: our own cloud, our
 * own folder, and a real image the Admin API can report. A stored cover that
 * does not change is trusted and costs no request.
 */
async function validateCategoryCover(
  coverImage: string | null,
): Promise<string | null> {
  if (coverImage === null) return null;

  const cloudName = getCloudinaryCloudName();
  if (!cloudName || !isAllowedImageUrl(coverImage, cloudName)) {
    return POST_MESSAGES.coverImageInvalid;
  }

  const publicPath = toProjectImagePath(coverImage, cloudName);
  if (
    publicPath === null ||
    !publicPath.startsWith(`${CATEGORY_IMAGE_UPLOAD_FOLDER}/`)
  ) {
    return POST_MESSAGES.coverImageInvalid;
  }

  const statuses = await checkCloudinaryImages([publicPath]);
  const status = statuses.get(publicPath) ?? "invalid";
  if (status === "unavailable") return POST_MESSAGES.imageCheckUnavailable;
  if (status !== "ok") return POST_MESSAGES.coverImageInvalid;

  return null;
}

/** Housekeeping of one category cover; it never fails the save, and it runs only after the row is written. */
async function deleteCategoryCover(coverImage: string | null): Promise<void> {
  if (coverImage === null) return;

  const cloudName = getCloudinaryCloudName();
  if (!cloudName) return;

  const publicId = toAssetPublicId(coverImage, cloudName);
  if (publicId === null) return;

  await deleteUnusedPostImageAssets([publicId]);
}

export async function createCategoryAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ category: ["manage"] });
  const userId = session.user.id;

  const activeUser = await requireActiveUser(userId);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, userId),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const parsed = categoryInputSchema.safeParse(
    formDataToCategoryInput(formData),
  );
  if (!parsed.success) {
    return invalidInput(mapTaxonomyFieldErrors(parsed.error));
  }

  const { name, slug, description, coverImage, showInFilter } = parsed.data;

  if (showInFilter) {
    // Not race-proof on purpose: two admins saving at the same moment can pass
    // the check together, which is harmless for eight chips.
    const filterCount = await countFilterCategories();
    if (filterCount >= MAX_FILTER_CATEGORIES) {
      return { status: "error", message: FILTER_CATEGORIES_LIMIT_MESSAGE };
    }
  }

  const coverError = await validateCategoryCover(coverImage);
  if (coverError !== null) {
    return invalidInput({ coverImage: [coverError] });
  }

  const conflicts = await findCategoryConflicts({ name, slug });
  if (conflicts.nameTaken || conflicts.slugTaken) {
    return conflictErrors(conflicts);
  }

  let createdId: number;
  try {
    const created = await db.category.create({
      data: { name, slug, description, coverImage, showInFilter },
      select: { id: true },
    });
    createdId = created.id;
  } catch (error) {
    if (getPrismaErrorCode(error) === "P2002") {
      return { status: "error", message: DUPLICATE };
    }
    return internalFailure("create", error);
  }

  // Audited only after the mutation succeeded.
  await logAudit({
    actorId: userId,
    action: "category:create",
    targetType: "category",
    targetId: String(createdId),
    meta: { name, slug, showInFilter, hasCover: coverImage !== null },
  });

  revalidatePath(TAXONOMY_PATH);
  invalidatePublicPosts();
  return { status: "success", message: "دسته‌بندی ساخته شد." };
}

export async function updateCategoryAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ category: ["manage"] });
  const userId = session.user.id;

  const activeUser = await requireActiveUser(userId);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, userId),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const parsed = updateCategorySchema.safeParse({
    ...formDataToCategoryInput(formData),
    id: formData.get("id"),
  });
  if (!parsed.success) {
    return invalidInput(mapTaxonomyFieldErrors(parsed.error));
  }

  const { id, name, slug, description, coverImage, showInFilter } = parsed.data;

  const current = await getCategoryById(id);
  if (!current) return { status: "error", message: NOT_FOUND };

  const coverChanged = current.coverImage !== coverImage;

  if (
    current.name === name &&
    current.slug === slug &&
    current.description === description &&
    current.showInFilter === showInFilter &&
    !coverChanged
  ) {
    return { status: "success", message: "تغییری برای ذخیره وجود نداشت." };
  }

  if (showInFilter) {
    // The row itself is left out of the count, so saving it again never fails.
    // Not race-proof on purpose, like the create check.
    const filterCount = await countFilterCategories(id);
    if (filterCount >= MAX_FILTER_CATEGORIES) {
      return { status: "error", message: FILTER_CATEGORIES_LIMIT_MESSAGE };
    }
  }

  if (coverChanged) {
    const coverError = await validateCategoryCover(coverImage);
    if (coverError !== null) {
      return invalidInput({ coverImage: [coverError] });
    }
  }

  const conflicts = await findCategoryConflicts({ name, slug, excludeId: id });
  if (conflicts.nameTaken || conflicts.slugTaken) {
    return conflictErrors(conflicts);
  }

  try {
    await db.category.update({
      where: { id },
      data: { name, slug, description, coverImage, showInFilter },
    });
  } catch (error) {
    const code = getPrismaErrorCode(error);
    if (code === "P2002") return { status: "error", message: DUPLICATE };
    if (code === "P2025") return { status: "error", message: NOT_FOUND };
    return internalFailure("update", error);
  }

  // Only after the row is saved, so an asset the save kept is never deleted.
  if (coverChanged) await deleteCategoryCover(current.coverImage);

  await logAudit({
    actorId: userId,
    action: "category:update",
    targetType: "category",
    targetId: String(id),
    meta: {
      before: {
        name: current.name,
        slug: current.slug,
        showInFilter: current.showInFilter,
        hasCover: current.coverImage !== null,
      },
      after: { name, slug, showInFilter, hasCover: coverImage !== null },
    },
  });

  revalidatePath(TAXONOMY_PATH);
  invalidatePublicPosts();
  return { status: "success", message: "دسته‌بندی ویرایش شد." };
}

export async function deleteCategoryAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ category: ["manage"] });
  const userId = session.user.id;

  const activeUser = await requireActiveUser(userId);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, userId),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const parsed = deleteTaxonomySchema.safeParse({ id: formData.get("id") });
  if (!parsed.success) return invalidInput({});

  const { id } = parsed.data;

  const current = await getCategoryById(id);
  if (!current) return { status: "error", message: NOT_FOUND };

  let removed: number;
  try {
    // deleteMany keeps the "has no posts" test and the delete in one statement,
    // so a post attached at the same moment cannot be orphaned.
    const result = await db.category.deleteMany({
      where: { id, posts: { none: {} } },
    });
    removed = result.count;
  } catch (error) {
    return internalFailure("delete", error);
  }

  if (removed === 0) {
    let postCount = 0;
    try {
      postCount = await db.post.count({ where: { categoryId: id } });
    } catch (error) {
      return internalFailure("delete-count", error);
    }

    if (postCount > 0) {
      return {
        status: "error",
        message: `این دسته‌بندی ${postCount.toLocaleString("fa-IR")} مقاله دارد و حذف نمی‌شود.`,
      };
    }

    return { status: "error", message: NOT_FOUND };
  }

  // The row is gone, so its cover is no longer referenced by this category.
  await deleteCategoryCover(current.coverImage);

  await logAudit({
    actorId: userId,
    action: "category:delete",
    targetType: "category",
    targetId: String(id),
    meta: {
      name: current.name,
      slug: current.slug,
      showInFilter: current.showInFilter,
      hasCover: current.coverImage !== null,
    },
  });

  revalidatePath(TAXONOMY_PATH);
  invalidatePublicPosts();
  return { status: "success", message: "دسته‌بندی حذف شد." };
}
