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
import { checkRateLimit, userRateLimitKey } from "@/src/lib/rate-limit";
import {
  findTagConflicts,
  getTagById,
  type TaxonomyConflicts,
} from "@/src/lib/db/taxonomy";
import type { TaxonomyActionState } from "@/src/lib/types/taxonomy.types";
import {
  deleteTaxonomySchema,
  mergeTagsSchema,
  taxonomyInputSchema,
  updateTaxonomySchema,
} from "@/src/lib/validations/taxonomy.schema";

const GENERIC_ERROR = "انجام عملیات ممکن نشد. لطفاً دوباره تلاش کنید.";
const INVALID_INPUT = "اطلاعات واردشده نامعتبر است.";
const NOT_FOUND = "برچسب پیدا نشد.";
const TARGET_NOT_FOUND = "برچسب مقصد پیدا نشد.";
const SAME_TAG = "نمی‌توان یک برچسب را در خودش ادغام کرد.";
const NAME_TAKEN = "این نام قبلاً استفاده شده است.";
const SLUG_TAKEN = "این نشانه‌ی آدرس قبلاً استفاده شده است.";
const DUPLICATE = "این نام یا نشانه‌ی آدرس قبلاً استفاده شده است.";
const TAG_NOT_FOUND = "TAG_NOT_FOUND";
const TAXONOMY_PATH = "/dashboard/admin/tags";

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
  console.error(`[tags] ${scope} failed`, error);
  return { status: "error", message: GENERIC_ERROR };
}

function conflictErrors(conflicts: TaxonomyConflicts): TaxonomyActionState {
  return {
    status: "error",
    fieldErrors: {
      ...(conflicts.nameTaken ? { name: [NAME_TAKEN] } : {}),
      ...(conflicts.slugTaken ? { slug: [SLUG_TAKEN] } : {}),
    },
  };
}

export async function createTagAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ tag: ["manage"] });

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

  const conflicts = await findTagConflicts({ name, slug });
  if (conflicts.nameTaken || conflicts.slugTaken) {
    return conflictErrors(conflicts);
  }

  let createdId: number;
  try {
    const created = await db.tag.create({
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
    action: "tag:create",
    targetType: "tag",
    targetId: String(createdId),
    meta: { name, slug },
  });

  revalidatePath(TAXONOMY_PATH);
  return { status: "success", message: "برچسب ساخته شد." };
}

export async function updateTagAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ tag: ["manage"] });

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

  const current = await getTagById(id);
  if (!current) return { status: "error", message: NOT_FOUND };

  if (current.name === name && current.slug === slug) {
    return { status: "success", message: "تغییری برای ذخیره وجود نداشت." };
  }

  const conflicts = await findTagConflicts({ name, slug, excludeId: id });
  if (conflicts.nameTaken || conflicts.slugTaken) {
    return conflictErrors(conflicts);
  }

  try {
    await db.tag.update({ where: { id }, data: { name, slug } });
  } catch (error) {
    const code = getPrismaErrorCode(error);
    if (code === "P2002") return { status: "error", message: DUPLICATE };
    if (code === "P2025") return { status: "error", message: NOT_FOUND };
    return internalFailure("update", error);
  }

  await logAudit({
    actorId: session.user.id,
    action: "tag:update",
    targetType: "tag",
    targetId: String(id),
    meta: {
      before: { name: current.name, slug: current.slug },
      after: { name, slug },
    },
  });

  revalidatePath(TAXONOMY_PATH);
  invalidatePublicPosts();
  return { status: "success", message: "برچسب ویرایش شد." };
}

export async function deleteTagAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ tag: ["manage"] });

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, session.user.id),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const parsed = deleteTaxonomySchema.safeParse({ id: formData.get("id") });
  if (!parsed.success) return invalidInput({});

  const { id } = parsed.data;

  const current = await getTagById(id);
  if (!current) return { status: "error", message: NOT_FOUND };

  let removed: number;
  try {
    // deleteMany keeps the "has no posts" test and the delete in one statement.
    const result = await db.tag.deleteMany({
      where: { id, posts: { none: {} } },
    });
    removed = result.count;
  } catch (error) {
    return internalFailure("delete", error);
  }

  if (removed === 0) {
    let postCount = 0;
    try {
      postCount = await db.post.count({ where: { tags: { some: { id } } } });
    } catch (error) {
      return internalFailure("delete-count", error);
    }

    if (postCount > 0) {
      return {
        status: "error",
        message: `این برچسب ${postCount.toLocaleString("fa-IR")} مقاله دارد. برای حذف، آن را در برچسب دیگری ادغام کنید.`,
      };
    }

    return { status: "error", message: NOT_FOUND };
  }

  await logAudit({
    actorId: session.user.id,
    action: "tag:delete",
    targetType: "tag",
    targetId: String(id),
    meta: { name: current.name, slug: current.slug },
  });

  revalidatePath(TAXONOMY_PATH);
  invalidatePublicPosts();
  return { status: "success", message: "برچسب حذف شد." };
}

export async function mergeTagsAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ tag: ["manage"] });

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, session.user.id),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const parsed = mergeTagsSchema.safeParse({
    sourceId: formData.get("sourceId"),
    targetId: formData.get("targetId"),
  });
  if (!parsed.success) return invalidInput({});

  const { sourceId, targetId } = parsed.data;

  // Loaded fresh so a forged payload cannot bypass the visible rules.
  const source = await getTagById(sourceId);
  const target = await getTagById(targetId);

  if (sourceId === targetId) return { status: "error", message: SAME_TAG };
  if (!source) return { status: "error", message: NOT_FOUND };
  if (!target) return { status: "error", message: TARGET_NOT_FOUND };

  let moved: number;
  try {
    moved = await db.$transaction(async (tx) => {
      const targetExists = await tx.tag.findUnique({
        where: { id: targetId },
        select: { id: true },
      });
      const sourceExists = await tx.tag.findUnique({
        where: { id: sourceId },
        select: { id: true },
      });
      if (!targetExists || !sourceExists) throw new Error(TAG_NOT_FOUND);

      // Only posts that do not already have the target tag are moved.
      const posts = await tx.post.findMany({
        where: {
          tags: { some: { id: sourceId } },
          NOT: { tags: { some: { id: targetId } } },
        },
        select: { id: true },
      });

      if (posts.length > 0) {
        await tx.tag.update({
          where: { id: targetId },
          data: {
            posts: { connect: posts.map((post) => ({ id: post.id })) },
          },
        });
      }

      // Deleting the source tag also removes its remaining join rows.
      await tx.tag.delete({ where: { id: sourceId } });

      return posts.length;
    });
  } catch (error) {
    if (error instanceof Error && error.message === TAG_NOT_FOUND) {
      return { status: "error", message: NOT_FOUND };
    }
    return internalFailure("merge", error);
  }

  await logAudit({
    actorId: session.user.id,
    action: "tag:merge",
    targetType: "tag",
    targetId: String(sourceId),
    meta: {
      sourceName: source.name,
      sourceSlug: source.slug,
      targetId,
      movedPosts: moved,
    },
  });

  revalidatePath(TAXONOMY_PATH);
  invalidatePublicPosts();
  return { status: "success", message: "برچسب‌ها ادغام شدند." };
}
