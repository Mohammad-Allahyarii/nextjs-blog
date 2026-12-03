"use server";

import { CommentStatus } from "@/src/generated/prisma/enums";
import { invalidatePendingComments } from "@/src/lib/cache/invalidate";
import { checkCommentRateLimit } from "@/src/lib/comment-rate-limit";
import { getSession, hasPermission, requirePermission } from "@/src/lib/dal";
import {
  createCommentRow,
  getApprovedReplyParent,
  getPostComments,
  getPublishedPostForComment,
} from "@/src/lib/db/comments";
import { getSiteSettings } from "@/src/lib/db/settings";
import { isUserEffectivelyBanned } from "@/src/lib/db/users";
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
    if (await isUserEffectivelyBanned(userId)) return notOk("banned");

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

    if (!(await checkCommentRateLimit(userId)).ok) {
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
