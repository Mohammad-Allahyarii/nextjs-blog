import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import {
  PUBLIC_POSTS_CACHE_MAX_PAGE,
  PUBLIC_POSTS_CACHE_TAG,
} from "@/src/lib/constants/cache-tags.constants";
import {
  getPublishedPostBySlug,
  listPublishedPostSlugs,
  listPublishedPosts,
  type PublicPostSitemapItem,
} from "@/src/lib/db/public-posts";
import type {
  PublicPostDetail,
  PublicPostListResult,
} from "@/src/lib/types/public-post.types";

// Only serializable primitives go in, so every viewer can share one entry.
export async function getCachedPublishedPosts(
  page: number,
): Promise<PublicPostListResult> {
  "use cache";
  cacheTag(PUBLIC_POSTS_CACHE_TAG);
  cacheLife("hours");

  return listPublishedPosts({ page });
}

export async function getCachedPublishedPost(
  slug: string,
): Promise<PublicPostDetail | null> {
  "use cache";
  cacheTag(PUBLIC_POSTS_CACHE_TAG);

  const post = await getPublishedPostBySlug(slug);

  // A missing slug is usually a typo, so it expires quickly instead of holding
  // an entry for every random URL that is tried.
  if (post === null) {
    cacheLife("seconds");
    return null;
  }

  cacheLife("hours");
  return post;
}

// The sitemap shares the public-posts tag, so publishing invalidates it too.
export async function getCachedPublishedPostSlugs(): Promise<
  PublicPostSitemapItem[]
> {
  "use cache";
  cacheTag(PUBLIC_POSTS_CACHE_TAG);
  cacheLife("hours");

  return listPublishedPostSlugs();
}

// A page past the limit skips the cache entirely; the DAL still clamps it.
export async function getPublishedPostsPage(
  page: number,
): Promise<PublicPostListResult> {
  if (page > PUBLIC_POSTS_CACHE_MAX_PAGE) {
    return listPublishedPosts({ page });
  }

  return getCachedPublishedPosts(page);
}
