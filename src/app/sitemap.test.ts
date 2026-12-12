import { describe, expect, it, vi } from "vitest";

import sitemap from "@/src/app/sitemap";
import { getCachedPublishedPostSlugs } from "@/src/lib/cache/public-posts.cache";

// The sitemap opts out of prerendering with `connection()`, which needs a
// request scope this test does not have.
vi.mock("next/server", () => ({
  connection: vi.fn(async () => undefined),
}));

vi.mock("@/src/lib/cache/public-posts.cache", () => ({
  getCachedPublishedPostSlugs: vi.fn(),
}));

const POSTS = [
  {
    slug: "my-post",
    updatedAt: new Date("2026-02-01T00:00:00.000Z"),
  },
];

describe("sitemap", () => {
  it("lists the categories page once, after the blog list", async () => {
    vi.mocked(getCachedPublishedPostSlugs).mockResolvedValue(POSTS);

    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    const blogIndex = urls.findIndex((url) => url.endsWith("/blog"));

    expect(urls.filter((url) => url.endsWith("/categories"))).toHaveLength(1);
    expect(urls[blogIndex + 1]?.endsWith("/categories")).toBe(true);
  });

  it("keeps the home page, the blog list and the posts", async () => {
    vi.mocked(getCachedPublishedPostSlugs).mockResolvedValue(POSTS);

    const entries = await sitemap();

    expect(entries).toHaveLength(4);
    expect(entries[0]?.priority).toBe(1);
    expect(entries[1]?.priority).toBe(0.8);
    expect(entries[3]?.url).toContain("/blog/my-post");
  });

  it("uses the step below the blog list for the categories page", async () => {
    vi.mocked(getCachedPublishedPostSlugs).mockResolvedValue(POSTS);

    const entries = await sitemap();
    const categories = entries.find((entry) => entry.url.endsWith("/categories"));

    expect(categories?.changeFrequency).toBe("weekly");
    expect(categories?.priority).toBe(0.7);
  });
});
