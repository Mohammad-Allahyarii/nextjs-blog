import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import {
  PUBLIC_POSTS_CACHE_MAX_PAGE,
  PUBLIC_POSTS_CACHE_TAG,
} from "@/src/lib/constants/cache-tags.constants";
import { getPublicCategories } from "@/src/lib/db/public-categories";
import {
  getFeaturedPublishedPost,
  getMostLikedPosts,
  getPublishedPostBySlug,
  listRelatedPublishedPosts,
  listPublishedPostSlugs,
  listPublishedPosts,
  type PublicPostSitemapItem,
} from "@/src/lib/db/public-posts";
import { getPublicTags } from "@/src/lib/db/public-tags";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import type { PublicTag } from "@/src/lib/types/public-tag.types";
import { RELATED_POSTS_LIMIT } from "@/src/lib/constants/public-post.constants";
import type {
  PublicMostLikedPost,
  PublicPostDetail,
  PublicPostListItem,
  PublicPostListResult,
} from "@/src/lib/types/public-post.types";

// Bumped when the cached post shape changes, so entries created before the
// author image field existed are not read after the shape change.
const POST_CACHE_SHAPE_VERSION = 2;

// Only serializable primitives go in, so every viewer can share one entry. The
// category slug is part of the arguments, so it is part of the cache key.
async function cachePublishedPosts(
  page: number,
  categorySlug: string | null,
  tagSlug: string | null,
  shapeVersion: number,
): Promise<PublicPostListResult> {
  "use cache";
  void shapeVersion;
  cacheTag(PUBLIC_POSTS_CACHE_TAG);
  cacheLife("hours");

  return listPublishedPosts({ page, categorySlug, tagSlug });
}

export async function getCachedPublishedPosts(
  page: number,
  categorySlug: string | null = null,
  tagSlug: string | null = null,
): Promise<PublicPostListResult> {
  return cachePublishedPosts(
    page,
    categorySlug,
    tagSlug,
    POST_CACHE_SHAPE_VERSION,
  );
}

// The admin-picked featured post shares the public-posts tag, so a change to
// the selection or to the post expires it together with the lists.
async function cacheFeaturedPost(
  shapeVersion: number,
): Promise<PublicPostListItem | null> {
  "use cache";
  void shapeVersion;
  cacheTag(PUBLIC_POSTS_CACHE_TAG);
  cacheLife("hours");

  return getFeaturedPublishedPost();
}

export async function getCachedFeaturedPost(): Promise<PublicPostListItem | null> {
  return cacheFeaturedPost(POST_CACHE_SHAPE_VERSION);
}

// One short list feeds the blog chips and the category grid, so it is cached as
// a single entry instead of one entry per page.
export async function getCachedPublicCategories(): Promise<PublicCategory[]> {
  "use cache";
  cacheTag(PUBLIC_POSTS_CACHE_TAG);
  cacheLife("hours");

  return getPublicCategories();
}

// The tag filter resolves a key against this list before it reads the posts, so
// only a known key can ever become a cache key of the posts entry.
export async function getCachedPublicTags(): Promise<PublicTag[]> {
  "use cache";
  cacheTag(PUBLIC_POSTS_CACHE_TAG);
  cacheLife("hours");

  return getPublicTags();
}

// Likes change often, so this list has no cache tag: it refreshes on time only
// (five minutes), instead of expiring on every like.
async function cacheMostLikedPosts(
  limit: number,
  shapeVersion: number,
): Promise<PublicMostLikedPost[]> {
  "use cache";
  void shapeVersion;
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });

  return getMostLikedPosts(limit);
}

export async function getCachedMostLikedPosts(
  limit: number,
): Promise<PublicMostLikedPost[]> {
  return cacheMostLikedPosts(limit, POST_CACHE_SHAPE_VERSION);
}

async function cachePublishedPost(
  slug: string,
  shapeVersion: number,
): Promise<PublicPostDetail | null> {
  "use cache";
  void shapeVersion;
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

export async function getCachedPublishedPost(
  slug: string,
): Promise<PublicPostDetail | null> {
  return cachePublishedPost(slug, POST_CACHE_SHAPE_VERSION);
}

// The related list shares the public-posts tag, so post, category and tag
// writes expire it together with the article it sits under.
async function cacheRelatedPosts(
  postId: number,
  categorySlug: string | null,
  tagIds: readonly number[],
  shapeVersion: number,
): Promise<PublicPostListItem[]> {
  "use cache";
  void shapeVersion;
  cacheTag(PUBLIC_POSTS_CACHE_TAG);
  cacheLife("hours");

  return listRelatedPublishedPosts({
    postId,
    categorySlug,
    tagIds,
    limit: RELATED_POSTS_LIMIT,
  });
}

export async function getCachedRelatedPosts(
  postId: number,
  categorySlug: string | null,
  tagIds: readonly number[],
): Promise<PublicPostListItem[]> {
  return cacheRelatedPosts(
    postId,
    categorySlug,
    tagIds,
    POST_CACHE_SHAPE_VERSION,
  );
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
  categorySlug: string | null = null,
  tagSlug: string | null = null,
): Promise<PublicPostListResult> {
  if (page > PUBLIC_POSTS_CACHE_MAX_PAGE) {
    return listPublishedPosts({ page, categorySlug, tagSlug });
  }

  return getCachedPublishedPosts(page, categorySlug, tagSlug);
}
