import { connection } from "next/server";

import Skeleton from "@/src/components/ui/skeleton";
import { getSession } from "@/src/lib/dal";
import { getPostLikeState } from "@/src/lib/db/post-likes";
import LikeButton from "./like-button";

type LikeButtonSlotProps = {
  postId: number;
};

export function LikeButtonSkeleton() {
  return <Skeleton className="h-control-touch w-16 lg:h-control-md lg:w-20" />;
}

/**
 * Reads the viewer and the like state itself, so the cached article around it
 * stays static and only this boundary waits for the database.
 */
export default async function LikeButtonSlot({ postId }: LikeButtonSlotProps) {
  // The session read builds a `new Date()` inside Better Auth, and a synchronous
  // clock read cannot be deferred by a Suspense boundary alone: without this
  // call the prerender throws instead of leaving a dynamic hole.
  await connection();

  const session = await getSession();
  const viewerId = session?.user.id ?? null;

  const { liked, count } = await getPostLikeState({ postId, userId: viewerId });

  return (
    <LikeButton
      postId={String(postId)}
      liked={liked}
      count={count}
      isGuest={viewerId === null}
    />
  );
}
