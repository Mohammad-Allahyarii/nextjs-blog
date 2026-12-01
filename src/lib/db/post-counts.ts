import "server-only";

import { PostStatus } from "@/src/generated/prisma/enums";
import { db } from "@/src/lib/db";

/** The size of the review queue, read by the staff sidebar badge. */
export async function countPendingPosts(): Promise<number> {
  return db.post.count({ where: { status: PostStatus.PENDING } });
}
