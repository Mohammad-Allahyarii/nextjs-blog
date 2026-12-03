import "server-only";

import { CommentStatus } from "@/src/generated/prisma/enums";
import { db } from "@/src/lib/db";

/** The size of the moderation queue, read by the staff sidebar badge. */
export async function countPendingComments(): Promise<number> {
  return db.comment.count({
    where: { status: CommentStatus.PENDING, deletedAt: null },
  });
}
