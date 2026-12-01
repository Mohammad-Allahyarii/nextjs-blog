import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { PENDING_POSTS_CACHE_TAG } from "@/src/lib/constants/cache-tags.constants";
import { countPendingPosts } from "@/src/lib/db/post-counts";

// An aggregate count only: no viewer data is read or cached.
export async function getCachedPendingPostsCount(): Promise<number> {
  "use cache";
  cacheTag(PENDING_POSTS_CACHE_TAG);
  cacheLife("minutes");

  return countPendingPosts();
}
