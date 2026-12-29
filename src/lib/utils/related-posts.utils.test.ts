import { describe, expect, it } from "vitest";

import type { PublicPostListItem } from "@/src/lib/types/public-post.types";
import {
  rankRelatedPosts,
  type RelatedPostCandidate,
} from "@/src/lib/utils/related-posts.utils";

function makePost(overrides: Partial<PublicPostListItem> = {}): PublicPostListItem {
  return {
    id: 1,
    title: "مقاله",
    slug: "post",
    excerpt: null,
    coverImage: null,
    publishedAt: new Date("2026-02-01T00:00:00.000Z"),
    authorName: null,
    authorImage: null,
    categoryName: null,
    categorySlug: null,
    readingTimeMinutes: 1,
    ...overrides,
  };
}

function candidate(
  id: number,
  tagIds: readonly number[] = [],
  publishedAt = "2026-02-01T00:00:00.000Z",
  categorySlug: string | null = "react",
): RelatedPostCandidate {
  return {
    post: makePost({
      id,
      slug: `post-${id}`,
      title: `مقاله ${id}`,
      publishedAt: new Date(publishedAt),
      categorySlug,
    }),
    tagIds,
  };
}

function ids(posts: readonly PublicPostListItem[]): number[] {
  return posts.map((post) => post.id);
}

describe("rankRelatedPosts", () => {
  it("orders same-category posts by shared tags, then publish date", () => {
    const result = rankRelatedPosts({
      currentPostId: 10,
      currentCategorySlug: "react",
      currentTagIds: [1, 2],
      limit: 3,
      sameCategory: [
        candidate(1, [1], "2026-03-01T00:00:00.000Z"),
        candidate(2, [1, 2], "2026-01-01T00:00:00.000Z"),
        candidate(3, [], "2026-04-01T00:00:00.000Z"),
        candidate(4, [2], "2026-02-01T00:00:00.000Z"),
      ],
      sharedTag: [],
      newest: [],
    });

    expect(ids(result)).toEqual([2, 1, 4]);
  });

  it("fills the slots in order: same category, shared tag, then newest", () => {
    const result = rankRelatedPosts({
      currentPostId: 10,
      currentCategorySlug: "react",
      currentTagIds: [1],
      limit: 3,
      sameCategory: [candidate(1, [], "2026-01-01T00:00:00.000Z")],
      sharedTag: [
        candidate(2, [1], "2026-02-01T00:00:00.000Z", "css"),
        candidate(3, [1], "2026-01-01T00:00:00.000Z", "css"),
      ],
      newest: [candidate(4, [], "2026-04-01T00:00:00.000Z", "html")],
    });

    expect(ids(result)).toEqual([1, 2, 3]);
  });

  it("keeps a shared-tag post out of step 2 when it is in the same category", () => {
    const result = rankRelatedPosts({
      currentPostId: 10,
      currentCategorySlug: "react",
      currentTagIds: [1],
      limit: 3,
      sameCategory: [candidate(1, [], "2026-01-01T00:00:00.000Z")],
      sharedTag: [candidate(2, [1], "2026-03-01T00:00:00.000Z", "react")],
      newest: [candidate(3, [], "2026-02-01T00:00:00.000Z", "html")],
    });

    expect(ids(result)).toEqual([1, 3]);
  });

  it("drops step 2 candidates that share no tag", () => {
    const result = rankRelatedPosts({
      currentPostId: 10,
      currentCategorySlug: "react",
      currentTagIds: [1],
      limit: 3,
      sameCategory: [],
      sharedTag: [candidate(2, [9], "2026-03-01T00:00:00.000Z", "css")],
      newest: [candidate(3, [], "2026-01-01T00:00:00.000Z", "html")],
    });

    expect(ids(result)).toEqual([3]);
  });

  it("never includes the current post and never repeats a post", () => {
    const shared = candidate(2, [1], "2026-03-01T00:00:00.000Z", "css");

    const result = rankRelatedPosts({
      currentPostId: 10,
      currentCategorySlug: "react",
      currentTagIds: [1],
      limit: 3,
      sameCategory: [candidate(10, [1]), candidate(1, [])],
      sharedTag: [shared, candidate(2, [1], "2026-01-01T00:00:00.000Z", "css")],
      newest: [candidate(10, [1]), shared, candidate(3, [])],
    });

    expect(ids(result)).toEqual([1, 2, 3]);
  });

  it("returns an empty list when there are no candidates", () => {
    const result = rankRelatedPosts({
      currentPostId: 10,
      currentCategorySlug: null,
      currentTagIds: [],
      limit: 3,
      sameCategory: [],
      sharedTag: [],
      newest: [],
    });

    expect(result).toEqual([]);
  });
});
