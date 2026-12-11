import "server-only";

import { db } from "@/src/lib/db";

export type PostLikeState = {
  liked: boolean;
  count: number;
};

export type GetPostLikeStateInput = {
  postId: number;
  // null for a guest: the count is still read, but no per-user row is looked up.
  userId: string | null;
};

// Nothing here is cached: a like must show on the next read for every visitor.
export async function getPostLikeState(
  input: GetPostLikeStateInput,
): Promise<PostLikeState> {
  const [count, like] = await Promise.all([
    db.postLike.count({ where: { postId: input.postId } }),
    input.userId === null
      ? Promise.resolve(null)
      : db.postLike.findUnique({
          where: {
            userId_postId: { userId: input.userId, postId: input.postId },
          },
          select: { userId: true },
        }),
  ]);

  return { liked: like !== null, count };
}

// The composite primary key makes this insert idempotent, so a retry is a no-op
// instead of an error and no read-before-write is needed.
export async function addPostLike(
  userId: string,
  postId: number,
): Promise<void> {
  await db.postLike.createMany({
    data: [{ userId, postId }],
    skipDuplicates: true,
  });
}

// Removing a like that does not exist is not an error: the caller asked for the
// state, and the state is now "not liked" either way.
export async function removePostLike(
  userId: string,
  postId: number,
): Promise<void> {
  await db.postLike.deleteMany({ where: { userId, postId } });
}
