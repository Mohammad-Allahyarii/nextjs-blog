import { describe, expect, it } from "vitest";

import type { PublicPostListItem } from "@/src/lib/types/public-post.types";
import { pickHomePosts } from "@/src/lib/utils/home-posts";

const LATEST_COUNT = 6;

function post(id: number): PublicPostListItem {
  return {
    id,
    title: `عنوان ${id}`,
    slug: `slug-${id}`,
    excerpt: null,
    coverImage: null,
    publishedAt: new Date("2026-02-01T00:00:00.000Z"),
    authorName: null,
    authorImage: null,
    categoryName: null,
    categorySlug: null,
    readingTimeMinutes: 1,
  };
}

const ITEMS = Array.from({ length: 10 }, (_, index) => post(index + 1));

describe("pickHomePosts", () => {
  it("uses the selected post as featured and keeps it out of the latest list", () => {
    const selected = post(7);

    const result = pickHomePosts({
      selected,
      items: ITEMS,
      latestCount: LATEST_COUNT,
    });

    expect(result.featured?.id).toBe(7);
    expect(result.latestPosts).toHaveLength(LATEST_COUNT);
    expect(result.latestPosts.map((item) => item.id)).not.toContain(7);
  });

  it("uses the first latest post as featured when nothing is selected", () => {
    const result = pickHomePosts({
      selected: null,
      items: ITEMS,
      latestCount: LATEST_COUNT,
    });

    expect(result.featured?.id).toBe(1);
    expect(result.latestPosts.map((item) => item.id)).toEqual([2, 3, 4, 5, 6, 7]);
  });

  it("fills the latest list when the selected post is not in the latest items", () => {
    const selected = post(99);

    const result = pickHomePosts({
      selected,
      items: ITEMS,
      latestCount: LATEST_COUNT,
    });

    expect(result.featured?.id).toBe(99);
    expect(result.latestPosts.map((item) => item.id)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("still fills the latest list when the selected post is also in the latest items", () => {
    const selected = ITEMS[2];

    const result = pickHomePosts({
      selected,
      items: ITEMS,
      latestCount: LATEST_COUNT,
    });

    expect(result.featured?.id).toBe(selected.id);
    expect(result.latestPosts).toHaveLength(LATEST_COUNT);
    expect(result.latestPosts.map((item) => item.id)).toEqual([
      1, 2, 4, 5, 6, 7,
    ]);
  });

  it("returns nothing when there are no posts at all", () => {
    const result = pickHomePosts({
      selected: null,
      items: [],
      latestCount: LATEST_COUNT,
    });

    expect(result.featured).toBeNull();
    expect(result.latestPosts).toEqual([]);
  });
});
