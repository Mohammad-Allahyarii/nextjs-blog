"use server";

import { revalidatePath } from "next/cache";

import { CommentStatus } from "@/src/generated/prisma/enums";
import { logAudit } from "@/src/lib/audit";
import { invalidatePendingComments } from "@/src/lib/cache/invalidate";
import { COMMENT_MODERATION_PATH } from "@/src/lib/constants/comment-moderation.constants";
import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITED_MESSAGE,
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
  getCommentThread,
  getPostComments,
  getPublishedPostForComment,
  softDeleteComment,
} from "@/src/lib/db/comments";
import { getSiteSettings } from "@/src/lib/db/settings";
import {
  addPostLike,
  getPostLikeState,
  removePostLike,
} from "@/src/lib/db/post-likes";
import { checkRateLimit, ipRateLimitKey, userRateLimitKey } from "@/src/lib/rate-limit";
import { getClientIp } from "@/src/lib/utils/request-ip";
import type {
  CommentErrorCode,
  CreateCommentResult,
  DeleteCommentErrorCode,
  DeleteCommentResult,
  LoadCommentsResult,
} from "@/src/lib/types/comment.types";
import {
  createCommentInputSchema,
  deleteCommentInputSchema,
  loadCommentsInputSchema,
} from "@/src/lib/validations/comment.schema";
import { setPostLikeInputSchema } from "@/src/lib/validations/post-like.schema";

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

    const commentId = await createCommentRow({
      postId,
      authorId: userId,
      body,
      parent,
      status,
    });

    // Only a comment that waits for approval grows the moderation queue.
    if (status === CommentStatus.PENDING) invalidatePendingComments();

    // The browser patches this one thread, so the reader keeps the pages that
    // "load more" already fetched.
    const thread = await getCommentThread({ commentId, viewerId: userId });

    return { ok: true, status, commentId, thread };
  } catch (error) {
    console.error("[comments] create failed", error);
    return notOk("generic");
  }
}

const notDeleted = (error: DeleteCommentErrorCode): DeleteCommentResult => ({
  ok: false,
  error,
});

/**
 * Soft deletes one comment for its author, or for a moderator. The row stays so
 * the replies keep their place in the thread; the read path hides the body.
 */
export async function deleteComment(
  input: unknown,
): Promise<DeleteCommentResult> {
  // Guests and users without comment:create are stopped here, before any input
  // from the browser is read. A moderator holds this permission as well.
  const session = await requirePermission({ comment: ["create"] });
  const userId = session.user.id;

  try {
    if (!(await requireActiveUser(userId)).ok) return notDeleted("banned");

    const parsed = deleteCommentInputSchema.safeParse(input);
    if (!parsed.success) return notDeleted("validation");

    // The same limiter as the other comment write path: one call is one
    // request, whatever the number of rows it touches.
    const rateLimit = await checkRateLimit(
      userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, userId),
      RATE_LIMITS.privileged,
    );
    if (!rateLimit.ok) return notDeleted("rate_limited");

    const canModerate = await hasPermission({ comment: ["moderate"] });

    const deleted = await softDeleteComment({
      commentId: parsed.data.commentId,
      actorId: userId,
      canModerate,
    });

    // Unknown ids, another author's comment and an already deleted row all look
    // the same from here, so a guessed id reveals nothing.
    if (deleted === null) return notDeleted("not_found");

    await logAudit({
      actorId: userId,
      action: "comment:delete",
      targetType: "comment",
      targetId: String(parsed.data.commentId),
      meta: { postId: deleted.postId, previousStatus: deleted.previousStatus },
    });

    // A deleted pending comment leaves the moderation queue, and the staff page
    // must show the new state on its next read.
    invalidatePendingComments();
    revalidatePath(COMMENT_MODERATION_PATH);

    const thread = await getCommentThread({
      commentId: parsed.data.commentId,
      viewerId: userId,
    });

    return { ok: true, rootId: deleted.rootId, thread };
  } catch (error) {
    console.error("[comments] delete failed", error);
    return notDeleted("generic");
  }
}

const LIKE_MESSAGES = {
  invalid: "درخواست پسندیدن معتبر نیست. صفحه را دوباره باز کنید.",
  banned: "حساب شما مسدود شده است.",
  notFound: "مقاله پیدا نشد.",
  generic: "ثبت پسند انجام نشد. لطفاً دوباره تلاش کنید.",
} as const;

export type SetPostLikeResult =
  | { status: "ok"; liked: boolean; count: number }
  | { status: "unauthenticated" }
  | { status: "rate_limited"; message: string }
  | { status: "banned"; message: string }
  | { status: "not_found"; message: string }
  | { status: "error"; message: string };

/**
 * Sets the like of the viewer to the state they asked for. A guest gets a plain
 * answer instead of a redirect, because this runs from a button, not a page.
 */
export async function setPostLikeAction(
  input: unknown,
): Promise<SetPostLikeResult> {
  const parsed = setPostLikeInputSchema.safeParse(input);
  if (!parsed.success) return { status: "error", message: LIKE_MESSAGES.invalid };

  const session = await getSession();
  if (!session) return { status: "unauthenticated" };

  const userId = session.user.id;

  if (!(await requireActiveUser(userId)).ok) {
    return { status: "banned", message: LIKE_MESSAGES.banned };
  }

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.postLike, userId),
    RATE_LIMITS.postLike,
  );
  if (!rateLimit.ok) {
    return { status: "rate_limited", message: RATE_LIMITED_MESSAGE };
  }

  try {
    const { postId, liked } = parsed.data;

    // A like is only stored on a post the public can already read.
    if ((await getPublishedPostForComment(postId)) === null) {
      return { status: "not_found", message: LIKE_MESSAGES.notFound };
    }

    if (liked) {
      await addPostLike(userId, postId);
    } else {
      await removePostLike(userId, postId);
    }

    // Read after the write, so the number always matches the stored state.
    const state = await getPostLikeState({ postId, userId });
    return { status: "ok", liked: state.liked, count: state.count };
  } catch (error) {
    console.error("[likes] set failed", error);
    return { status: "error", message: LIKE_MESSAGES.generic };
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
