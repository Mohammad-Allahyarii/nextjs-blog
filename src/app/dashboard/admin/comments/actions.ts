"use server";

import { revalidatePath } from "next/cache";

import { CommentStatus } from "@/src/generated/prisma/enums";
import { invalidatePendingComments } from "@/src/lib/cache/invalidate";
import {
  COMMENT_MODERATION_AUDIT_ACTIONS,
  COMMENT_MODERATION_PATH,
} from "@/src/lib/constants/comment-moderation.constants";
import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITS,
} from "@/src/lib/constants/rate-limit.constants";
import { requireActiveUser, requirePermission } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import { checkRateLimit, userRateLimitKey } from "@/src/lib/rate-limit";
import {
  notifyCommentApproved,
  notifyCommentRejected,
  type CommentNotificationChange,
} from "@/src/lib/db/notifications";
import type { ModerateCommentsResult } from "@/src/lib/types/comment-moderation.types";
import {
  moderateCommentsInputSchema,
  type CommentModerationAction,
} from "@/src/lib/validations/comment-moderation.schema";

// A comment that is not deleted can move to any of these statuses.
const ACTION_STATUS: Record<
  Exclude<CommentModerationAction, "delete">,
  CommentStatus
> = {
  approve: CommentStatus.APPROVED,
  reject: CommentStatus.REJECTED,
  spam: CommentStatus.SPAM,
};

const failure = (
  error: "invalid_input" | "rate_limited" | "generic",
): ModerateCommentsResult => ({
  ok: false,
  error,
});

/**
 * Shared by the row buttons and the bulk bar. Every id is re-read here: the
 * browser only chooses which comments to touch, never their current state.
 */
export async function moderateComments(
  input: unknown,
): Promise<ModerateCommentsResult> {
  // Guests and users without comment:moderate are stopped before any input read.
  const session = await requirePermission({ comment: ["moderate"] });

  const activeUser = await requireActiveUser(session.user.id);
  if (!activeUser.ok) return failure("generic");

  // One bulk call counts as one request, whatever the number of ids.
  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.privileged, session.user.id),
    RATE_LIMITS.privileged,
  );
  if (!rateLimit.ok) return failure("rate_limited");

  const parsed = moderateCommentsInputSchema.safeParse(input);
  if (!parsed.success) return failure("invalid_input");

  const { ids, action } = parsed.data;
  // An empty reason is the same as no reason at all.
  const reason = parsed.data.reason === "" ? undefined : parsed.data.reason;

  try {
    const rows = await db.comment.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        postId: true,
        authorId: true,
        status: true,
        deletedAt: true,
      },
    });

    // Unknown ids and already deleted comments are skipped, not an error.
    const moderatable = rows.filter((row) => row.deletedAt === null);
    const skipped = ids.length - moderatable.length;

    if (moderatable.length === 0) {
      // The count may still be stale from a previous read.
      invalidatePendingComments();
      return { ok: true, updated: 0, skipped };
    }

    const targetIds = moderatable.map((row) => row.id);
    const now = new Date();
    const actorId = session.user.id;

    const updated = await db.$transaction(async (tx) => {
      const result =
        action === "delete"
          ? await tx.comment.updateMany({
              where: { id: { in: targetIds }, deletedAt: null },
              data: { deletedAt: now },
            })
          : await tx.comment.updateMany({
              where: { id: { in: targetIds }, deletedAt: null },
              data: {
                status: ACTION_STATUS[action],
                moderatedById: actorId,
                moderatedAt: now,
              },
            });

      // logAudit does not take a transaction client, so the same row shape is
      // written with createMany inside this transaction instead.
      await tx.auditLog.createMany({
        data: moderatable.map((row) => ({
          actorId,
          action: COMMENT_MODERATION_AUDIT_ACTIONS[action],
          targetType: "comment",
          targetId: String(row.id),
          meta: {
            postId: row.postId,
            previousStatus: row.status,
            ...(reason === undefined ? {} : { reason }),
          },
        })),
      });

      return result.count;
    });

    // Notifications are written after the moderation, and a failure here must
    // never undo it: approve -> reply / new-comment, reject -> COMMENT_REJECTED
    // with the reason, spam and delete -> none.
    if (action === "approve" || action === "reject") {
      const changes: CommentNotificationChange[] = moderatable.map((row) => ({
        id: row.id,
        previousStatus: row.status,
      }));

      try {
        if (action === "approve") {
          // Only a comment that was not already approved notifies anyone.
          await notifyCommentApproved(
            changes.filter(
              (change) => change.previousStatus !== CommentStatus.APPROVED,
            ),
          );
        } else {
          await notifyCommentRejected(changes, reason, actorId);
        }
      } catch (error) {
        console.error("[comment-moderation] notifications failed", error);
      }
    }

    invalidatePendingComments();
    revalidatePath(COMMENT_MODERATION_PATH);

    return { ok: true, updated, skipped };
  } catch (error) {
    console.error("[comment-moderation] moderation failed", error);
    return failure("generic");
  }
}