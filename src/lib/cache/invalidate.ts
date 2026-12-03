import "server-only";

import { updateTag } from "next/cache";

import {
  PENDING_COMMENTS_CACHE_TAG,
  PENDING_POSTS_CACHE_TAG,
  PUBLIC_POSTS_CACHE_TAG,
} from "@/src/lib/constants/cache-tags.constants";

// These helpers are for Server Actions only: `updateTag` expires the entry
// immediately, so the action's own follow-up read never shows stale data.
export function invalidatePublicPosts(): void {
  updateTag(PUBLIC_POSTS_CACHE_TAG);
}

export function invalidatePendingPosts(): void {
  updateTag(PENDING_POSTS_CACHE_TAG);
}

export function invalidatePendingComments(): void {
  updateTag(PENDING_COMMENTS_CACHE_TAG);
}

export function invalidatePostCaches(): void {
  invalidatePublicPosts();
  invalidatePendingPosts();
}
