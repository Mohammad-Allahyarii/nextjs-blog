"use server";

import { CommentStatus } from "@/src/generated/prisma/enums";
import { invalidatePendingComments } from "@/src/lib/cache/invalidate";
import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITS,
} from "@/src/lib/constants/rate-limit.constants";
import {
  getSession,
  hasPermission,
  requireActiveUser,
  requirePermission,
} from "@/src/lib/dal";
import {
  createCommentRow,
  getApprovedReplyParent,
  getPostComments,
  getPublishedPostForComment,
} from "@/src/lib/db/comments";
import { getSiteSettings } from "@/src/lib/db/settings";
import { checkRateLimit, ipRateLimitKey, userRateLimitKey } from "@/src/lib/rate-limit";
import { getClientIp } from "@/src/lib/utils/request-ip";
import type {
  CommentErrorCode,
  CreateCommentResult,
  LoadCommentsResult,
} from "@/src/lib/types/comment.types";
import {
  createCommentInputSchema,
  loadCommentsInputSchema,
} from "@/src/lib/validations/comment.schema";

const notOk = (error: CommentErrorCode): CreateCommentResult => ({
  ok: false,
  error,
});

export async function createComment(
  input: unknown,
): Promise<CreateCommentResult> {
  // Guests and users without comment:create are stopped here, before any input
  // from the browser is read.
  const session = await requirePermission({ comment: ["create"] });
  const userId = session.user.id;

  try {
    if (!(await requireActiveUser(userId)).ok) return notOk("banned");

    const parsed = createCommentInputSchema.safeParse(input);
    if (!parsed.success) return notOk("validation");

    const { postId, parentId, body } = parsed.data;

    // The client ids are hints only: the post and the parent are re-read here.
    if ((await getPublishedPostForComment(postId)) === null) {
      return notOk("not_found");
    }

    const parent =
      parentId === undefined
        ? null
        : await getApprovedReplyParent(postId, parentId);
    if (parentId !== undefined && parent === null) {
      return notOk("invalid_parent");
    }

    // The same limit as before: 5 comments per 10 minutes per user.
    const rateLimit = await checkRateLimit(
      userRateLimitKey(RATE_LIMIT_ACTIONS.commentCreate, userId),
      RATE_LIMITS.commentCreate,
    );
    if (!rateLimit.ok) {
      return notOk("rate_limited");
    }

    const [settings, canModerate] = await Promise.all([
      getSiteSettings(),
      hasPermission({ comment: ["moderate"] }),
    ]);

    // Staff comments appear immediately; everyone else waits when the site
    // requires comment approval.
    const status =
      settings.requireCommentApproval && !canModerate
        ? CommentStatus.PENDING
        : CommentStatus.APPROVED;

    await createCommentRow({
      postId,
      authorId: userId,
      body,
      parent,
      status,
    });

    // Only a comment that waits for approval grows the moderation queue.
    if (status === CommentStatus.PENDING) invalidatePendingComments();

    return { ok: true, status };
  } catch (error) {
    console.error("[comments] create failed", error);
    return notOk("generic");
  }
}

// Public read: no session is required, so only the ids are validated.
export async function loadMoreComments(
  input: unknown,
): Promise<LoadCommentsResult> {
  const parsed = loadCommentsInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };

  const { postId, cursor } = parsed.data;

  // Keyed by address: this read has no session. Without a forwarded address
  // there is nothing to count against, so the read is not limited.
  const ip = await getClientIp();
  if (ip) {
    const rateLimit = await checkRateLimit(
      ipRateLimitKey(RATE_LIMIT_ACTIONS.commentsPage, ip),
      RATE_LIMITS.commentsPage,
    );
    if (!rateLimit.ok) return { ok: false, error: "rate_limited" };
  }

  try {
    if ((await getPublishedPostForComment(postId)) === null) {
      return { ok: false, error: "not_found" };
    }

    const session = await getSession();
    const page = await getPostComments({
      postId,
      cursor: cursor ?? null,
      viewerId: session?.user.id ?? null,
    });

    return { ok: true, comments: page.comments, nextCursor: page.nextCursor };
  } catch (error) {
    console.error("[comments] load failed", error);
    return { ok: false, error: "generic" };
  }
}
