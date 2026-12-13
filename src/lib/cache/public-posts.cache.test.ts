import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getCachedPublishedPost,
  getCachedPublishedPosts,
  getCachedPublicCategories,
  getPublishedPostsPage,
} from "@/src/lib/cache/public-posts.cache";
import {
  PUBLIC_POSTS_CACHE_MAX_PAGE,
  PUBLIC_POSTS_CACHE_TAG,
} from "@/src/lib/constants/cache-tags.constants";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import type {
  PublicPostDetail,
  PublicPostListResult,
} from "@/src/lib/types/public-post.types";

const {
  cacheTagMock,
  cacheLifeMock,
  listPublishedPostsMock,
  getPublishedPostBySlugMock,
  getPublicCategoriesMock,
} = vi.hoisted(() => ({
  cacheTagMock: vi.fn<(tag: string) => void>(),
  cacheLifeMock: vi.fn<(profile: string) => void>(),
  listPublishedPostsMock:
    vi.fn<
      (input: { page: number; categorySlug?: string | null }) => Promise<PublicPostListResult>
    >(),
  getPublishedPostBySlugMock:
    vi.fn<(slug: string) => Promise<PublicPostDetail | null>>(),
  getPublicCategoriesMock: vi.fn<() => Promise<PublicCategory[]>>(),
}));

vi.mock("next/cache", () => ({
  cacheTag: cacheTagMock,
  cacheLife: cacheLifeMock,
}));

vi.mock("@/src/lib/db/public-posts", () => ({
  listPublishedPosts: listPublishedPostsMock,
  getPublishedPostBySlug: getPublishedPostBySlugMock,
}));

vi.mock("@/src/lib/db/public-categories", () => ({
  getPublicCategories: getPublicCategoriesMock,
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const PAGE_RESULT: PublicPostListResult = {
  items: [],
  total: 0,
  page: 1,
  pageCount: 1,
};

const POST: PublicPostDetail = {
  id: 1,
  title: "عنوان مقاله",
  slug: "my-post",
  excerpt: null,
  coverImage: null,
  publishedAt: new Date("2026-02-01T00:00:00.000Z"),
  authorName: null,
  categoryName: null,
  categorySlug: null,
  readingTimeMinutes: 1,
  content: "متن مقاله",
  updatedAt: new Date("2026-02-02T00:00:00.000Z"),
  tags: [],
};

const CATEGORIES: PublicCategory[] = [
  {
    id: 1,
    name: "React",
    slug: "react",
    description: null,
    coverImage: null,
    showInFilter: true,
    publishedPostCount: 3,
  },
];

beforeEach(() => {
  vi.clearAllMocks();

  listPublishedPostsMock.mockResolvedValue(PAGE_RESULT);
  getPublishedPostBySlugMock.mockResolvedValue(POST);
  getPublicCategoriesMock.mockResolvedValue(CATEGORIES);
});

describe("getCachedPublishedPosts", () => {
  it("reads the requested page and tags the entry for the public list", async () => {
    await expect(getCachedPublishedPosts(2)).resolves.toBe(PAGE_RESULT);

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page: 2,
      categorySlug: null,
    });
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
    expect(cacheLifeMock).toHaveBeenCalledWith("hours");
  });

  it("passes the category slug to the query", async () => {
    await getCachedPublishedPosts(1, "react");

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page: 1,
      categorySlug: "react",
    });
  });
});

describe("getCachedPublicCategories", () => {
  it("tags the category list for the public cache", async () => {
    await expect(getCachedPublicCategories()).resolves.toBe(CATEGORIES);

    expect(getPublicCategoriesMock).toHaveBeenCalledTimes(1);
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
    expect(cacheLifeMock).toHaveBeenCalledWith("hours");
  });
});

describe("getCachedPublishedPost", () => {
  it("keeps a found post for hours", async () => {
    await expect(getCachedPublishedPost("my-post")).resolves.toBe(POST);

    expect(getPublishedPostBySlugMock).toHaveBeenCalledWith("my-post");
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
    expect(cacheLifeMock).toHaveBeenCalledWith("hours");
  });

  it("expires a missing slug quickly", async () => {
    getPublishedPostBySlugMock.mockResolvedValue(null);

    await expect(getCachedPublishedPost("missing")).resolves.toBeNull();

    expect(getPublishedPostBySlugMock).toHaveBeenCalledWith("missing");
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
    expect(cacheLifeMock).toHaveBeenCalledWith("seconds");
    expect(cacheLifeMock).not.toHaveBeenCalledWith("hours");
  });
});

describe("getPublishedPostsPage", () => {
  it("uses the cached read for the first page", async () => {
    await getPublishedPostsPage(1);

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page: 1,
      categorySlug: null,
    });
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
    expect(cacheLifeMock).toHaveBeenCalledWith("hours");
  });

  it("still caches the last page inside the limit", async () => {
    await getPublishedPostsPage(PUBLIC_POSTS_CACHE_MAX_PAGE);

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page: PUBLIC_POSTS_CACHE_MAX_PAGE,
      categorySlug: null,
    });
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
  });

  it("reads a page past the limit without touching the cache", async () => {
    const page = PUBLIC_POSTS_CACHE_MAX_PAGE + 1;

    await getPublishedPostsPage(page);

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page,
      categorySlug: null,
    });
    expect(cacheTagMock).not.toHaveBeenCalled();
    expect(cacheLifeMock).not.toHaveBeenCalled();
  });

  it("reads a filtered page past the limit without touching the cache", async () => {
    const page = PUBLIC_POSTS_CACHE_MAX_PAGE + 1;

    await getPublishedPostsPage(page, "react");

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page,
      categorySlug: "react",
    });
    expect(cacheTagMock).not.toHaveBeenCalled();
    expect(cacheLifeMock).not.toHaveBeenCalled();
  });
});
