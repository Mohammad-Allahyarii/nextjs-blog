"use server";

import { revalidatePath } from "next/cache";

import { PostStatus } from "@/src/generated/prisma/enums";
import { logAudit } from "@/src/lib/audit";
import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import { invalidatePostCaches } from "@/src/lib/cache/invalidate";
import { POST_MESSAGES } from "@/src/lib/constants/post-messages.constants";
import { SLUG_GENERATION_ATTEMPTS } from "@/src/lib/constants/post.constants";
import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITS,
} from "@/src/lib/constants/rate-limit.constants";
import {
  hasPermission,
  requireActiveUser,
  requirePermission,
} from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import { getPrismaErrorCode } from "@/src/lib/db/errors";
import {
  categoryExists,
  getOwnPostForEdit,
} from "@/src/lib/db/posts";
import { getSiteSettings } from "@/src/lib/db/settings";
import { resolveTagIds } from "@/src/lib/db/tags";
import {
  buildStatusFields,
  canAuthorEdit,
  isSlugLocked,
  resolvePublishStatus,
  type AuthorTargetStatus,
  type PostSaveIntent,
} from "@/src/lib/post-status";
import { checkRateLimit, userRateLimitKey } from "@/src/lib/rate-limit";
import type {
  PostActionState,
  PostAutosaveState,
  PostDeleteState,
  PostFieldErrors,
} from "@/src/lib/types/post.types";
import {
  deletePostImages,
  deleteReplacedPostImages,
} from "@/src/lib/utils/cloudinary-cleanup.utils";
import {
  getCloudinaryCloudName,
  isAllowedImageUrl,
} from "@/src/lib/utils/cloudinary.utils";
import {
  buildExcerpt,
  calculateReadingTime,
} from "@/src/lib/utils/post-content.utils";
import { checkPostImages } from "@/src/lib/utils/post-images.utils";
import {
  formDataToPostInput,
  mapPostFieldErrors,
} from "@/src/lib/utils/post-form";
import { generatePostSlug } from "@/src/lib/utils/post-slug";
import {
  autosavePostInputSchema,
  deletePostInputSchema,
  postInputSchema,
  updatePostInputSchema,
  type AutosavePostInput,
} from "@/src/lib/validations/post.schema";

const POSTS_PATH = "/dashboard/posts";

type PublishContext = { canPublish: boolean; requireApproval: boolean };

function errorState(
  message: string,
  fieldErrors?: PostFieldErrors,
): PostActionState {
  return { status: "error", message, ...(fieldErrors ? { fieldErrors } : {}) };
}

async function getPublishContext(
  intent: PostSaveIntent,
): Promise<PublishContext> {
  // A draft never publishes, so it needs neither the permission nor the settings.
  if (intent === "draft") {
    return { canPublish: false, requireApproval: false };
  }

  const [canPublish, settings] = await Promise.all([
    hasPermission({ post: ["publish"] }),
    getSiteSettings(),
  ]);

  return { canPublish, requireApproval: settings.requirePostApproval };
}

/** Checks the chosen category; a tag is not checked, a missing one is created. */
async function validateCategory(categoryId: number | null): Promise<PostFieldErrors> {
  if (categoryId === null) return {};

  const isValid = await categoryExists(categoryId);
  return isValid ? {} : { categoryId: POST_MESSAGES.categoryInvalid };
}

/** Checks that a provided cover image is one of our own uploads; a missing value means no cover. */
function validateCoverImage(coverImage: string | undefined): PostFieldErrors {
  if (coverImage === undefined) {
    return {};
  }

  const cloudName = getCloudinaryCloudName();
  if (!cloudName || !isAllowedImageUrl(coverImage, cloudName)) {
    return { coverImage: POST_MESSAGES.coverImageInvalid };
  }

  return {};
}

function successMessage(status: AuthorTargetStatus): string {
  if (status === PostStatus.DRAFT) return POST_MESSAGES.savedDraft;
  if (status === PostStatus.PUBLISHED) return POST_MESSAGES.published;
  return POST_MESSAGES.submittedForReview;
}

// slug is the only unique column of Post besides id, so a P2002 here is a slug collision.
function isUniqueConstraintError(error: unknown): boolean {
  return getPrismaErrorCode(error) === "P2002";
}

function isRecordNotFoundError(error: unknown): boolean {
  return getPrismaErrorCode(error) === "P2025";
}

export async function createPostAction(
  _prevState: PostActionState,
  formData: FormData,
): Promise<PostActionState> {
  const session = await requirePermission({ post: ["create"] });
  const userId = session.user.id;

  const activeUser = await requireActiveUser(userId);
  if (!activeUser.ok) return errorState(BANNED_USER_MESSAGE);

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.postCreate, userId),
    RATE_LIMITS.postCreate,
  );
  if (!rateLimit.ok) {
    return errorState(POST_MESSAGES.rateLimited);
  }

  const parsed = postInputSchema.safeParse(formDataToPostInput(formData));
  if (!parsed.success) {
    return errorState(
      POST_MESSAGES.invalidInput,
      mapPostFieldErrors(parsed.error),
    );
  }

  const input = parsed.data;

  const fieldErrors = {
    ...validateCoverImage(input.coverImage),
    ...(await validateCategory(input.categoryId)),
  };
  if (Object.keys(fieldErrors).length > 0) {
    return errorState(POST_MESSAGES.invalidInput, fieldErrors);
  }

  const imageCheck = await checkPostImages({
    coverImage: input.coverImage,
    content: input.content,
    previousCoverImage: null,
    previousContent: "",
  });
  if (!imageCheck.ok) {
    return errorState(
      imageCheck.message,
      imageCheck.field === "coverImage"
        ? { coverImage: imageCheck.message }
        : undefined,
    );
  }

  try {
    const { canPublish, requireApproval } = await getPublishContext(
      input.intent,
    );
    const target = resolvePublishStatus({
      intent: input.intent,
      currentStatus: null,
      canPublish,
      requireApproval,
    });
    const statusFields = buildStatusFields(target, null, new Date());
    const excerpt = input.excerpt ?? buildExcerpt(input.content);

    const fields = {
      title: input.title,
      excerpt,
      content: input.content,
      readingTimeMinutes: calculateReadingTime(input.content),
      coverImage: input.coverImage ?? null,
      categoryId: input.categoryId,
      authorId: userId,
      ...statusFields,
    };

    // A generated slug may collide with an existing post, so it is retried;
    // a typed slug is reported back to the author instead.
    let slug = input.slug ?? generatePostSlug();

    for (let attempt = 1; ; attempt += 1) {
      try {
        // The tags and the post are written together: a missing tag is created
        // first, so two users who type the same new tag never make two rows.
        const created = await db.$transaction(async (tx) => {
          const tagIds = await resolveTagIds(input.tagNames, tx);

          return tx.post.create({
            data: {
              ...fields,
              tags: { connect: tagIds.map((id) => ({ id })) },
              slug,
            },
            select: { id: true, updatedAt: true },
          });
        });

        await logAudit({
          actorId: userId,
          action: "post:create",
          targetType: "post",
          targetId: String(created.id),
          meta: { slug, status: target },
        });

        revalidatePath(POSTS_PATH);
        invalidatePostCaches();
        return {
          status: "success",
          message: successMessage(target),
          postId: String(created.id),
          postStatus: target,
          updatedAt: created.updatedAt.toISOString(),
        };
      } catch (error) {
        if (!isUniqueConstraintError(error)) throw error;
        if (input.slug !== undefined) {
          return errorState(POST_MESSAGES.invalidInput, {
            slug: POST_MESSAGES.slugTaken,
          });
        }
        if (attempt >= SLUG_GENERATION_ATTEMPTS) {
          return errorState(POST_MESSAGES.genericError);
        }
        slug = generatePostSlug();
      }
    }
  } catch (error) {
    console.error("[posts] create failed", error);
    return errorState(POST_MESSAGES.genericError);
  }
}

export async function updatePostAction(
  _prevState: PostActionState,
  formData: FormData,
): Promise<PostActionState> {
  const session = await requirePermission({ post: ["update-own"] });
  const userId = session.user.id;

  const activeUser = await requireActiveUser(userId);
  if (!activeUser.ok) return errorState(BANNED_USER_MESSAGE);

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.postUpdate, userId),
    RATE_LIMITS.postUpdate,
  );
  if (!rateLimit.ok) {
    return errorState(POST_MESSAGES.rateLimited);
  }

  const parsed = updatePostInputSchema.safeParse({
    ...formDataToPostInput(formData),
    id: formData.get("id"),
  });
  if (!parsed.success) {
    return errorState(
      POST_MESSAGES.invalidInput,
      mapPostFieldErrors(parsed.error),
    );
  }

  const input = parsed.data;

  try {
    const current = await getOwnPostForEdit(userId, input.id);
    if (!current) {
      return errorState(POST_MESSAGES.notFoundOrChanged);
    }

    if (!canAuthorEdit(current.status)) {
      return errorState(POST_MESSAGES.archived);
    }

    // A published post is never unpublished by a stray draft save request.
    if (current.status === PostStatus.PUBLISHED && input.intent === "draft") {
      return errorState(POST_MESSAGES.publishedCannotBecomeDraft);
    }

    const slugChanged = input.slug !== undefined && input.slug !== current.slug;
    if (slugChanged && isSlugLocked(current.publishedAt)) {
      return errorState(POST_MESSAGES.invalidInput, {
        slug: POST_MESSAGES.slugLocked,
      });
    }

    const fieldErrors = {
      ...validateCoverImage(input.coverImage),
      ...(await validateCategory(input.categoryId)),
    };
    if (Object.keys(fieldErrors).length > 0) {
      return errorState(POST_MESSAGES.invalidInput, fieldErrors);
    }

    // Only images this save adds are checked; what was already saved is trusted.
    const imageCheck = await checkPostImages({
      coverImage: input.coverImage,
      content: input.content,
      previousCoverImage: current.coverImage,
      previousContent: current.content,
    });
    if (!imageCheck.ok) {
      return errorState(
        imageCheck.message,
        imageCheck.field === "coverImage"
          ? { coverImage: imageCheck.message }
          : undefined,
      );
    }

    const { canPublish, requireApproval } = await getPublishContext(
      input.intent,
    );
    const target = resolvePublishStatus({
      intent: input.intent,
      currentStatus: current.status,
      canPublish,
      requireApproval,
    });
    const statusFields = buildStatusFields(
      target,
      current.publishedAt,
      new Date(),
    );
    const excerpt = input.excerpt ?? buildExcerpt(input.content);

    // The current status is part of the where on purpose: if the status changed
    // in the meantime, nothing is updated and the author is asked to reload.
    const updated = await db.$transaction(async (tx) => {
      const tagIds = await resolveTagIds(input.tagNames, tx);

      return tx.post.update({
        where: { id: input.id, authorId: userId, status: current.status },
        data: {
          title: input.title,
          content: input.content,
          readingTimeMinutes: calculateReadingTime(input.content),
          excerpt,
          coverImage: input.coverImage ?? null,
          categoryId: input.categoryId,
          tags: { set: tagIds.map((id) => ({ id })) },
          ...(slugChanged ? { slug: input.slug } : {}),
          ...statusFields,
        },
        select: { updatedAt: true },
      });
    });

    // Only after the row is saved, so an asset the save kept is never deleted.
    await deleteReplacedPostImages(
      { coverImage: current.coverImage, content: current.content },
      { coverImage: input.coverImage ?? null, content: input.content },
    );

    await logAudit({
      actorId: userId,
      action: "post:update",
      targetType: "post",
      targetId: String(input.id),
      meta: {
        slug: slugChanged && input.slug !== undefined ? input.slug : current.slug,
        fromStatus: current.status,
        toStatus: target,
      },
    });

    revalidatePath(POSTS_PATH);
    invalidatePostCaches();
    return {
      status: "success",
      message: successMessage(target),
      postId: String(input.id),
      postStatus: target,
      updatedAt: updated.updatedAt.toISOString(),
    };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return errorState(POST_MESSAGES.invalidInput, {
        slug: POST_MESSAGES.slugTaken,
      });
    }
    if (isRecordNotFoundError(error)) {
      return errorState(POST_MESSAGES.notFoundOrChanged);
    }
    console.error("[posts] update failed", error);
    return errorState(POST_MESSAGES.genericError);
  }
}

async function createAutosaveDraft(
  userId: string,
  input: AutosavePostInput,
): Promise<PostAutosaveState> {
  const fieldErrors = {
    ...validateCoverImage(input.coverImage),
    ...(await validateCategory(input.categoryId)),
  };
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "invalid" };
  }

  const imageCheck = await checkPostImages({
    coverImage: input.coverImage,
    content: input.content,
    previousCoverImage: null,
    previousContent: "",
  });
  if (!imageCheck.ok) {
    return { status: "error", message: imageCheck.message };
  }

  const excerpt = input.excerpt ?? buildExcerpt(input.content);
  const fields = {
    title: input.title,
    excerpt,
    content: input.content,
    readingTimeMinutes: calculateReadingTime(input.content),
    coverImage: input.coverImage ?? null,
    categoryId: input.categoryId,
    authorId: userId,
    status: PostStatus.DRAFT,
  };

  // Autosave never takes a typed slug: a new draft always gets a generated one.
  let slug = generatePostSlug();

  for (let attempt = 1; ; attempt += 1) {
    try {
      const created = await db.$transaction(async (tx) => {
        const tagIds = await resolveTagIds(input.tagNames, tx);

        return tx.post.create({
          data: {
            ...fields,
            tags: { connect: tagIds.map((id) => ({ id })) },
            slug,
          },
          select: { id: true, updatedAt: true },
        });
      });

      await logAudit({
        actorId: userId,
        action: "post:create",
        targetType: "post",
        targetId: String(created.id),
        meta: { slug, status: PostStatus.DRAFT },
      });

      // Deliberately no revalidation or cache invalidation: the autosave must
      // not refresh the editor. The posts list renders fresh on navigation.
      return {
        status: "success",
        postId: String(created.id),
        updatedAt: created.updatedAt.toISOString(),
      };
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error;
      if (attempt >= SLUG_GENERATION_ATTEMPTS) {
        return { status: "error", message: POST_MESSAGES.genericError };
      }
      slug = generatePostSlug();
    }
  }
}

async function updateAutosaveDraft(
  userId: string,
  postId: number,
  input: AutosavePostInput,
): Promise<PostAutosaveState> {
  const expectedUpdatedAt = input.expectedUpdatedAt;
  if (expectedUpdatedAt === undefined) {
    return { status: "conflict" };
  }

  const current = await getOwnPostForEdit(userId, postId);
  if (!current) {
    return { status: "error", message: POST_MESSAGES.notFoundOrChanged };
  }

  // Autosave only writes DRAFT posts; a PUBLISHED post is never touched.
  if (
    current.status !== PostStatus.DRAFT ||
    current.updatedAt.getTime() !== expectedUpdatedAt.getTime()
  ) {
    return { status: "conflict" };
  }

  const fieldErrors = {
    ...validateCoverImage(input.coverImage),
    ...(await validateCategory(input.categoryId)),
  };
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "invalid" };
  }

  const imageCheck = await checkPostImages({
    coverImage: input.coverImage,
    content: input.content,
    previousCoverImage: current.coverImage,
    previousContent: current.content,
  });
  if (!imageCheck.ok) {
    return { status: "error", message: imageCheck.message };
  }

  const excerpt = input.excerpt ?? buildExcerpt(input.content);

  // Status and timestamp are part of the where on purpose: a changed draft
  // writes nothing and reports a conflict to the editor.
  const updated = await db.$transaction(async (tx) => {
    const tagIds = await resolveTagIds(input.tagNames, tx);

    return tx.post.update({
      where: {
        id: postId,
        authorId: userId,
        status: PostStatus.DRAFT,
        updatedAt: expectedUpdatedAt,
      },
      data: {
        title: input.title,
        content: input.content,
        readingTimeMinutes: calculateReadingTime(input.content),
        excerpt,
        coverImage: input.coverImage ?? null,
        categoryId: input.categoryId,
        tags: { set: tagIds.map((id) => ({ id })) },
      },
      select: { updatedAt: true },
    });
  });

  // No slug change, no status change, no audit, no image cleanup and no
  // revalidation: autosave updates stay invisible to the editor.
  return {
    status: "success",
    postId: String(postId),
    updatedAt: updated.updatedAt.toISOString(),
  };
}

/**
 * Background save of a draft from the editor. A new draft is created only when
 * the id is absent; an existing post is updated only while it is still a DRAFT
 * and still has the exact updatedAt the editor last saw.
 */
export async function autosaveDraftAction(
  formData: FormData,
): Promise<PostAutosaveState> {
  const rawId = formData.get("id");
  const hasId = typeof rawId === "string" && rawId !== "";

  const session = await requirePermission(
    hasId ? { post: ["update-own"] } : { post: ["create"] },
  );
  const userId = session.user.id;

  const activeUser = await requireActiveUser(userId);
  if (!activeUser.ok) {
    return { status: "error", message: BANNED_USER_MESSAGE };
  }

  const autosaveLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.postAutosave, userId),
    RATE_LIMITS.postAutosave,
  );
  if (!autosaveLimit.ok) {
    return { status: "rate-limited" };
  }

  const parsed = autosavePostInputSchema.safeParse({
    ...formDataToPostInput(formData),
    id: rawId,
    expectedUpdatedAt: formData.get("expectedUpdatedAt"),
  });
  if (!parsed.success) {
    return { status: "invalid" };
  }

  try {
    if (parsed.data.id === undefined) {
      // Creating through autosave also consumes the manual create allowance.
      const createLimit = await checkRateLimit(
        userRateLimitKey(RATE_LIMIT_ACTIONS.postCreate, userId),
        RATE_LIMITS.postCreate,
      );
      if (!createLimit.ok) {
        return { status: "rate-limited" };
      }

      return await createAutosaveDraft(userId, parsed.data);
    }

    return await updateAutosaveDraft(userId, parsed.data.id, parsed.data);
  } catch (error) {
    if (isRecordNotFoundError(error)) {
      return { status: "conflict" };
    }
    console.error("[posts] autosave failed", error);
    return { status: "error", message: POST_MESSAGES.genericError };
  }
}

export async function deletePostAction(
  _prevState: PostDeleteState,
  formData: FormData,
): Promise<PostDeleteState> {
  const session = await requirePermission({ post: ["delete-own"] });
  const userId = session.user.id;

  const activeUser = await requireActiveUser(userId);
  if (!activeUser.ok) {
    return { status: "error", message: BANNED_USER_MESSAGE };
  }

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.postUpdate, userId),
    RATE_LIMITS.postUpdate,
  );
  if (!rateLimit.ok) {
    return { status: "error", message: POST_MESSAGES.rateLimited };
  }

  const parsed = deletePostInputSchema.safeParse({ id: formData.get("id") });
  if (!parsed.success) {
    return { status: "error", message: POST_MESSAGES.invalidInput };
  }

  const { id } = parsed.data;

  try {
    const current = await getOwnPostForEdit(userId, id);
    if (!current) {
      return { status: "error", message: POST_MESSAGES.notFoundOrChanged };
    }

    const result = await db.post.deleteMany({
      where: { id, authorId: userId },
    });
    if (result.count === 0) {
      return { status: "error", message: POST_MESSAGES.notFoundOrChanged };
    }

    // Only after the row is gone, and never inside the delete itself.
    await deletePostImages({
      coverImage: current.coverImage,
      content: current.content,
    });

    await logAudit({
      actorId: userId,
      action: "post:delete",
      targetType: "post",
      targetId: String(id),
      meta: { slug: current.slug, status: current.status },
    });

    revalidatePath(POSTS_PATH);
    invalidatePostCaches();
    return { status: "success", message: POST_MESSAGES.deleted };
  } catch (error) {
    console.error("[posts] delete failed", error);
    return { status: "error", message: POST_MESSAGES.deleteGenericError };
  }
}
