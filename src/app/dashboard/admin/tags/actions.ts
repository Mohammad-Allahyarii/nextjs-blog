"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logAudit } from "@/src/lib/audit";
import { invalidatePublicPosts } from "@/src/lib/cache/invalidate";
import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITED_MESSAGE,
  RATE_LIMITS,
} from "@/src/lib/constants/rate-limit.constants";
import { requireActiveUser, requirePermission } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import { getPrismaErrorCode } from "@/src/lib/db/errors";
import { findTagKeyOwner } from "@/src/lib/db/tags";
import { getTagById } from "@/src/lib/db/taxonomy";
import { checkRateLimit, userRateLimitKey } from "@/src/lib/rate-limit";
import type { TaxonomyActionState } from "@/src/lib/types/taxonomy.types";
import { tagKey } from "@/src/lib/utils/tag-key";
import {
  deleteTaxonomySchema,
  mergeTagsSchema,
  tagInputSchema,
  tagSuggestedSchema,
  updateTagSchema,
} from "@/src/lib/validations/taxonomy.schema";

const GENERIC_ERROR = "انجام عملیات ممکن نشد. لطفاً دوباره تلاش کنید.";
const INVALID_INPUT = "اطلاعات واردشده نامعتبر است.";
const NOT_FOUND = "برچسب پیدا نشد.";
const TARGET_NOT_FOUND = "برچسب مقصد پیدا نشد.";
const SAME_TAG = "نمی‌توان یک برچسب را در خودش ادغام کرد.";
const NAME_TAKEN = "این نام قبلاً استفاده شده است.";
const MERGE_SUGGESTION =
  "این نام به برچسب دیگری تعلق دارد. برای یکی‌کردن آن‌ها از ادغام برچسب‌ها استفاده کنید.";
const NAME_INVALID = "نام برچسب معتبر نیست.";
const DUPLICATE = "این نام قبلاً استفاده شده است.";
const TAG_NOT_FOUND = "TAG_NOT_FOUND";
const TAXONOMY_PATH = "/dashboard/admin/tags";

type TaxonomyFieldErrors = Partial<Record<"name", string[]>>;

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

/** A new tag is a suggestion until someone decides otherwise. */
export async function createTagAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ tag: ["manage"] });

  const activeUser = await requireActiveUser(session.user.id);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, session.user.id),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const parsed = tagInputSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return invalidInput({ name: fieldErrors.name });
  }

  const { name } = parsed.data;
  const key = tagKey(name);
  if (key === "") return invalidInput({ name: [NAME_INVALID] });

  // The key is shared with the aliases, so one lookup covers both.
  const owner = await findTagKeyOwner(key);
  if (owner !== null) {
    return { status: "error", fieldErrors: { name: [NAME_TAKEN] } };
  }

  let createdId: number;
  try {
    const created = await db.tag.create({
      data: { name, slug: key, isSuggested: true },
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
    meta: { name, slug: key, isSuggested: true },
  });

  revalidatePath(TAXONOMY_PATH);
  // The public tag list and the post filter read the new tag from the cache.
  invalidatePublicPosts();
  return { status: "success", message: "برچسب ساخته شد." };
}

export async function updateTagAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ tag: ["manage"] });

  const activeUser = await requireActiveUser(session.user.id);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, session.user.id),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const parsed = updateTagSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
  });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return invalidInput({ name: fieldErrors.name });
  }

  const { id, name } = parsed.data;
  const key = tagKey(name);
  if (key === "") return invalidInput({ name: [NAME_INVALID] });

  const current = await getTagById(id);
  if (!current) return { status: "error", message: NOT_FOUND };

  if (current.name === name && current.slug === key) {
    return { status: "success", message: "تغییری برای ذخیره وجود نداشت." };
  }

  // A key of another tag can only be settled by a merge.
  const owner = await findTagKeyOwner(key);
  if (owner !== null && owner !== id) {
    return { status: "error", fieldErrors: { name: [MERGE_SUGGESTION] } };
  }

  try {
    await db.$transaction(async (tx) => {
      await tx.tag.update({ where: { id }, data: { name, slug: key } });

      // The old key keeps resolving to this tag, unless it was never used.
      if (current.slug !== key) {
        await tx.tagAlias.upsert({
          where: { key: current.slug },
          create: { key: current.slug, tagId: id },
          update: { tagId: id },
        });
      }

      // The new key was an alias of this tag; the slug replaces it.
      await tx.tagAlias.deleteMany({ where: { key, tagId: id } });
    });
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
      after: { name, slug: key },
    },
  });

  revalidatePath(TAXONOMY_PATH);
  invalidatePublicPosts();
  return { status: "success", message: "برچسب ویرایش شد." };
}

/** A tag can be removed even when posts use it: only the tag itself goes. */
export async function deleteTagAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ tag: ["manage"] });

  const activeUser = await requireActiveUser(session.user.id);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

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

  try {
    // The join rows and the aliases are removed by their cascade rules.
    await db.tag.delete({ where: { id } });
  } catch (error) {
    if (getPrismaErrorCode(error) === "P2025") {
      return { status: "error", message: NOT_FOUND };
    }
    return internalFailure("delete", error);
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

  const activeUser = await requireActiveUser(session.user.id);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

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

      // Every old key of the source now points at the target.
      await tx.tagAlias.updateMany({
        where: { tagId: sourceId },
        data: { tagId: targetId },
      });
      await tx.tagAlias.upsert({
        where: { key: source.slug },
        create: { key: source.slug, tagId: targetId },
        update: { tagId: targetId },
      });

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

/**
 * Turns the suggestion flag on or off. The action has no screen yet, so a
 * caller passes the flag as a form field.
 */
export async function setTagSuggestedAction(
  _previousState: TaxonomyActionState,
  formData: FormData,
): Promise<TaxonomyActionState> {
  const session = await requirePermission({ tag: ["manage"] });

  const activeUser = await requireActiveUser(session.user.id);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, session.user.id),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const parsed = tagSuggestedSchema.safeParse({
    id: formData.get("id"),
    isSuggested: formData.get("isSuggested"),
  });
  if (!parsed.success) return invalidInput({});

  const { id, isSuggested } = parsed.data;

  const current = await db.tag.findUnique({
    where: { id },
    select: { id: true, name: true, isSuggested: true },
  });
  if (!current) return { status: "error", message: NOT_FOUND };

  if (current.isSuggested === isSuggested) {
    return { status: "success", message: "تغییری برای ذخیره وجود نداشت." };
  }

  try {
    await db.tag.update({ where: { id }, data: { isSuggested } });
  } catch (error) {
    if (getPrismaErrorCode(error) === "P2025") {
      return { status: "error", message: NOT_FOUND };
    }
    return internalFailure("suggested", error);
  }

  await logAudit({
    actorId: session.user.id,
    action: "tag:update",
    targetType: "tag",
    targetId: String(id),
    meta: {
      name: current.name,
      before: { isSuggested: current.isSuggested },
      after: { isSuggested },
    },
  });

  revalidatePath(TAXONOMY_PATH);
  // The post editor reads the suggestions from the cached tag list.
  invalidatePublicPosts();
  return { status: "success", message: "وضعیت پیشنهاد برچسب ذخیره شد." };
}
