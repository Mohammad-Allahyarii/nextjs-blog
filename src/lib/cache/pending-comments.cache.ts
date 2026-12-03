import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { PENDING_COMMENTS_CACHE_TAG } from "@/src/lib/constants/cache-tags.constants";
import { countPendingComments } from "@/src/lib/db/comment-counts";

// An aggregate count only: no viewer data is read or cached.
export async function getCachedPendingCommentsCount(): Promise<number> {
  "use cache";
  cacheTag(PENDING_COMMENTS_CACHE_TAG);
  cacheLife("minutes");

  return countPendingComments();
}
