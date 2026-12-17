"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { PostStatus } from "@/src/generated/prisma/enums";
import { logAudit } from "@/src/lib/audit";
import {
  invalidatePostCaches,
  invalidatePublicPosts,
} from "@/src/lib/cache/invalidate";
import { FEATURED_POST_MESSAGES } from "@/src/lib/constants/featured-post.constants";
import { POST_MESSAGES } from "@/src/lib/constants/post-messages.constants";
import { POST_REVIEW_MESSAGES } from "@/src/lib/constants/post-review-messages.constants";
import { SITE_SETTINGS_ID } from "@/src/lib/constants/settings.constants";
import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITED_MESSAGE,
  RATE_LIMITS,
} from "@/src/lib/constants/rate-limit.constants";
import { POSTS_PATH } from "@/src/lib/constants/post-routes.constants";
import {
  STAFF_POSTS_PATH,
  getStaffPostPath,
} from "@/src/lib/constants/staff-post-routes.constants";
import { requirePermission } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import { buildReviewNotificationData } from "@/src/lib/notification";
import { checkRateLimit, userRateLimitKey } from "@/src/lib/rate-limit";
import {
  REVIEW_AUDIT_ACTIONS,
  REVIEW_REQUIRED_STATUS,
  buildReviewFields,
  type ReviewDecision,
} from "@/src/lib/post-review";
import { getSiteSettings } from "@/src/lib/db/settings";
import type {
  FeaturedPostState,
  PostReviewState,
} from "@/src/lib/types/post-review.types";
import {
  approvePostInputSchema,
  featuredPostInputSchema,
  reviewPostInputSchema,
} from "@/src/lib/validations/post-review.schema";

const SUCCESS_MESSAGES: Record<ReviewDecision, string> = {
  approve: POST_REVIEW_MESSAGES.approved,
  reject: POST_REVIEW_MESSAGES.rejected,
  takedown: POST_REVIEW_MESSAGES.takenDown,
};

function failure(message: string): { status: "error"; message: string } {
  return { status: "error", message };
}

// Shared by the three exports, so every decision runs the same guards in the
// same order. The current status and the authorship are part of the write
// condition as well: a change between page load and click must not apply.
async function runReview(
  decision: ReviewDecision,
  formData: FormData,
): Promise<PostReviewState> {
  const session = await requirePermission({ post: ["review"] });
  const reviewerId = session.user.id;

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, reviewerId),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return failure(RATE_LIMITED_MESSAGE);

  let id: number;
  let reason: string | null = null;

  if (decision === "approve") {
    const parsed = approvePostInputSchema.safeParse({ id: formData.get("id") });
    if (!parsed.success) return failure(POST_MESSAGES.invalidInput);
    id = parsed.data.id;
  } else {
    const parsed = reviewPostInputSchema.safeParse({
      id: formData.get("id"),
      reason: formData.get("reason"),
    });
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      return {
        status: "error",
        message: POST_MESSAGES.invalidInput,
        fieldErrors: { reason: fieldErrors.reason },
      };
    }
    id = parsed.data.id;
    reason = parsed.data.reason;
  }

  try {
    const post = await db.post.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        authorId: true,
        publishedAt: true,
        title: true,
      },
    });
    if (!post) return failure(POST_MESSAGES.notFoundOrChanged);

    if (post.authorId === reviewerId) {
      return failure(POST_REVIEW_MESSAGES.selfReview);
    }

    const requiredStatus = REVIEW_REQUIRED_STATUS[decision];
    if (post.status !== requiredStatus) {
      return failure(POST_MESSAGES.notFoundOrChanged);
    }

    const fields = buildReviewFields({
      decision,
      currentPublishedAt: post.publishedAt,
      reviewerId,
      reason,
      now: new Date(),
    });

    // The status change and the notification are one unit: the author is told
    // exactly when the decision is applied and never without it.
    const outcome = await db.$transaction(async (tx) => {
      const result = await tx.post.updateMany({
        where: {
          id,
          status: requiredStatus,
          NOT: { authorId: reviewerId },
        },
        data: fields,
      });
      if (result.count === 0) return { updated: false as const };

      await tx.notification.create({
        data: buildReviewNotificationData({
          action: decision,
          userId: post.authorId,
          postId: id,
          postTitle: post.title,
          reason,
        }),
      });

      return { updated: true as const };
    });
    if (!outcome.updated) {
      return failure(POST_MESSAGES.notFoundOrChanged);
    }

    // Audited only after the write succeeded.
    await logAudit({
      actorId: reviewerId,
      action: REVIEW_AUDIT_ACTIONS[decision],
      targetType: "post",
      targetId: String(id),
      meta: {
        fromStatus: post.status,
        toStatus: fields.status,
        title: post.title,
        ...(reason === null ? {} : { reason }),
      },
    });

    revalidatePath(STAFF_POSTS_PATH);
    revalidatePath(getStaffPostPath(id));
    revalidatePath(POSTS_PATH);
    invalidatePostCaches();

    return { status: "success", message: SUCCESS_MESSAGES[decision] };
  } catch (error) {
    console.error(`[staff-posts] ${decision} failed`, error);
    return failure(POST_MESSAGES.genericError);
  }
}

type FeaturedPostGuard =
  | { ok: true; id: number; actorId: string }
  | { ok: false; state: FeaturedPostState };

// Shared by set and unset: permission first, then the privileged rate limit,
// then the id from the browser.
async function guardFeaturedPost(formData: FormData): Promise<FeaturedPostGuard> {
  const session = await requirePermission({ settings: ["manage"] });

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, session.user.id),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return { ok: false, state: failure(RATE_LIMITED_MESSAGE) };

  const parsed = featuredPostInputSchema.safeParse({ id: formData.get("id") });
  if (!parsed.success) {
    return { ok: false, state: failure(POST_MESSAGES.invalidInput) };
  }

  return { ok: true, id: parsed.data.id, actorId: session.user.id };
}

export async function setFeaturedPostAction(
  _previousState: FeaturedPostState,
  formData: FormData,
): Promise<FeaturedPostState> {
  const guard = await guardFeaturedPost(formData);
  if (!guard.ok) return guard.state;

  try {
    const post = await db.post.findUnique({
      where: { id: guard.id },
      select: { id: true, status: true },
    });
    if (!post) return failure(POST_MESSAGES.notFoundOrChanged);
    if (post.status !== PostStatus.PUBLISHED) {
      return failure(FEATURED_POST_MESSAGES.notPublished);
    }

    const current = await getSiteSettings();

    await db.siteSetting.upsert({
      where: { id: SITE_SETTINGS_ID },
      update: { featuredPostId: guard.id },
      create: { id: SITE_SETTINGS_ID, featuredPostId: guard.id },
    });

    // Audited only after the write succeeded, in the same shape as the
    // settings form uses for each changed field.
    await logAudit({
      actorId: guard.actorId,
      action: "settings:update",
      targetType: "settings",
      targetId: String(SITE_SETTINGS_ID),
      meta: {
        featuredPostId: { from: current.featuredPostId, to: guard.id },
      },
    });

    revalidatePath(STAFF_POSTS_PATH);
    invalidatePublicPosts();
    return { status: "success", message: FEATURED_POST_MESSAGES.set };
  } catch (error) {
    console.error("[staff-posts] set featured failed", error);
    return failure(POST_MESSAGES.genericError);
  }
}

export async function unsetFeaturedPostAction(
  _previousState: FeaturedPostState,
  formData: FormData,
): Promise<FeaturedPostState> {
  const guard = await guardFeaturedPost(formData);
  if (!guard.ok) return guard.state;

  try {
    // The stored id is part of the write condition: a newer selection is never
    // cleared by a stale unset request.
    const result = await db.siteSetting.updateMany({
      where: { id: SITE_SETTINGS_ID, featuredPostId: guard.id },
      data: { featuredPostId: null },
    });
    if (result.count === 0) {
      return failure(POST_MESSAGES.notFoundOrChanged);
    }

    await logAudit({
      actorId: guard.actorId,
      action: "settings:update",
      targetType: "settings",
      targetId: String(SITE_SETTINGS_ID),
      meta: { featuredPostId: { from: guard.id, to: null } },
    });

    revalidatePath(STAFF_POSTS_PATH);
    invalidatePublicPosts();
    return { status: "success", message: FEATURED_POST_MESSAGES.unset };
  } catch (error) {
    console.error("[staff-posts] unset featured failed", error);
    return failure(POST_MESSAGES.genericError);
  }
}

export async function approvePostAction(
  _previousState: PostReviewState,
  formData: FormData,
): Promise<PostReviewState> {
  return runReview("approve", formData);
}

export async function rejectPostAction(
  _previousState: PostReviewState,
  formData: FormData,
): Promise<PostReviewState> {
  return runReview("reject", formData);
}

export async function takedownPostAction(
  _previousState: PostReviewState,
  formData: FormData,
): Promise<PostReviewState> {
  return runReview("takedown", formData);
}
