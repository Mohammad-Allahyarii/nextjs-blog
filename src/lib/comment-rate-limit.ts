import "server-only";

import { COMMENT_RATE_LIMIT } from "@/src/lib/constants/comments.constants";
import { db } from "@/src/lib/db";

export type CommentRateLimitResult = { ok: true } | { ok: false };

/**
 * Counts every comment of the user inside the window, whatever its status:
 * a rejected or softly deleted comment still used one of the slots.
 *
 * The check lives behind this one function so it can move to a shared store
 * later without touching its callers.
 */
export async function checkCommentRateLimit(
  userId: string,
): Promise<CommentRateLimitResult> {
  const since = new Date(
    Date.now() - COMMENT_RATE_LIMIT.windowMinutes * 60 * 1000,
  );

  const count = await db.comment.count({
    where: { authorId: userId, createdAt: { gte: since } },
  });

  return count < COMMENT_RATE_LIMIT.max ? { ok: true } : { ok: false };
}
