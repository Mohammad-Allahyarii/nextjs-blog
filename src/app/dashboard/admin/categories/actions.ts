"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logAudit } from "@/src/lib/audit";
import { invalidatePublicPosts } from "@/src/lib/cache/invalidate";
import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITED_MESSAGE,
  RATE_LIMITS,
} from "@/src/lib/constants/rate-limit.constants";
import { requirePermission } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import { getPrismaErrorCode } from "@/src/lib/db/errors";
import { findCategoryConflicts, getCategoryById } from "@/src/lib/db/taxonomy";
import { checkRateLimit, userRateLimitKey } from "@/src/lib/rate-limit";
import type { TaxonomyActionState } from "@/src/lib/types/taxonomy.types";
import {
  deleteTaxonomySchema,
  taxonomyInputSchema,
  updateTaxonomySchema,
} from "@/src/lib/validations/taxonomy.schema";

const GENERIC_ERROR = "انجام عملیات ممکن نشد. لطفاً دوباره تلاش کنید.";
const INVALID_INPUT = "اطلاعات واردشده نامعتبر است.";
const NOT_FOUND = "دسته‌بندی پیدا نشد.";
const NAME_TAKEN = "این نام قبلاً استفاده شده است.";
const SLUG_TAKEN = "این نشانه‌ی آدرس قبلاً استفاده شده است.";
const DUPLICATE = "این نام یا نشانه‌ی آدرس قبلاً استفاده شده است.";
const TAXONOMY_PATH = "/dashboard/admin/categories";

type TaxonomyFieldErrors = Partial<Record<"name" | "slug", string[]>>;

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

export async function createCategoryAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ category: ["manage"] });

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, session.user.id),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const parsed = taxonomyInputSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
  });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return invalidInput({
      name: fieldErrors.name,
      slug: fieldErrors.slug,
    });
  }

  const { name, slug } = parsed.data;

  const conflicts = await findCategoryConflicts({ name, slug });
  if (conflicts.nameTaken || conflicts.slugTaken) {
    return conflictErrors(conflicts);
  }

  let createdId: number;
  try {
    const created = await db.category.create({
      data: { name, slug },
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
    actorId: session.user.id,
    action: "category:create",
    targetType: "category",
    targetId: String(createdId),
    meta: { name, slug },
  });

  revalidatePath(TAXONOMY_PATH);
  return { status: "success", message: "دسته‌بندی ساخته شد." };
}

export async function updateCategoryAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ category: ["manage"] });

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, session.user.id),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const parsed = updateTaxonomySchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    slug: formData.get("slug"),
  });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return invalidInput({
      name: fieldErrors.name,
      slug: fieldErrors.slug,
    });
  }

  const { id, name, slug } = parsed.data;

  const current = await getCategoryById(id);
  if (!current) return { status: "error", message: NOT_FOUND };

  if (current.name === name && current.slug === slug) {
    return { status: "success", message: "تغییری برای ذخیره وجود نداشت." };
  }

  const conflicts = await findCategoryConflicts({ name, slug, excludeId: id });
  if (conflicts.nameTaken || conflicts.slugTaken) {
    return conflictErrors(conflicts);
  }

  try {
    await db.category.update({ where: { id }, data: { name, slug } });
  } catch (error) {
    const code = getPrismaErrorCode(error);
    if (code === "P2002") return { status: "error", message: DUPLICATE };
    if (code === "P2025") return { status: "error", message: NOT_FOUND };
    return internalFailure("update", error);
  }

  await logAudit({
    actorId: session.user.id,
    action: "category:update",
    targetType: "category",
    targetId: String(id),
    meta: {
      before: { name: current.name, slug: current.slug },
      after: { name, slug },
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

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, session.user.id),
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

  await logAudit({
    actorId: session.user.id,
    action: "category:delete",
    targetType: "category",
    targetId: String(id),
    meta: { name: current.name, slug: current.slug },
  });

  revalidatePath(TAXONOMY_PATH);
  invalidatePublicPosts();
  return { status: "success", message: "دسته‌بندی حذف شد." };
}
