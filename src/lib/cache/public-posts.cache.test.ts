import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getCachedFeaturedPost,
  getCachedMostLikedPosts,
  getCachedPublishedPost,
  getCachedPublishedPosts,
  getCachedPublicCategories,
  getCachedPublicTags,
  getCachedRelatedPosts,
  getPublishedPostsPage,
} from "@/src/lib/cache/public-posts.cache";
import {
  PUBLIC_POSTS_CACHE_MAX_PAGE,
  PUBLIC_POSTS_CACHE_TAG,
} from "@/src/lib/constants/cache-tags.constants";
import { RELATED_POSTS_LIMIT } from "@/src/lib/constants/public-post.constants";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import type { PublicTag } from "@/src/lib/types/public-tag.types";
import type {
  PublicMostLikedPost,
  PublicPostDetail,
  PublicPostListItem,
  PublicPostListResult,
} from "@/src/lib/types/public-post.types";

type CacheLifeProfile =
  | string
  | { stale?: number; revalidate?: number; expire?: number };

const {
  cacheTagMock,
  cacheLifeMock,
  listPublishedPostsMock,
  getFeaturedPublishedPostMock,
  getMostLikedPostsMock,
  getPublishedPostBySlugMock,
  listRelatedPublishedPostsMock,
  getPublicCategoriesMock,
  getPublicTagsMock,
} = vi.hoisted(() => ({
  cacheTagMock: vi.fn<(tag: string) => void>(),
  cacheLifeMock: vi.fn<(profile: CacheLifeProfile) => void>(),
  listPublishedPostsMock:
    vi.fn<
      (input: {
        page: number;
        categorySlug?: string | null;
        tagSlug?: string | null;
      }) => Promise<PublicPostListResult>
    >(),
  getPublishedPostBySlugMock:
    vi.fn<(slug: string) => Promise<PublicPostDetail | null>>(),
  getFeaturedPublishedPostMock:
    vi.fn<() => Promise<PublicPostListItem | null>>(),
  getMostLikedPostsMock: vi.fn<(limit: number) => Promise<PublicMostLikedPost[]>>(),
  listRelatedPublishedPostsMock:
    vi.fn<
      (input: {
        postId: number;
        categorySlug: string | null;
        tagIds: readonly number[];
        limit: number;
      }) => Promise<PublicPostListItem[]>
    >(),
  getPublicCategoriesMock: vi.fn<() => Promise<PublicCategory[]>>(),
  getPublicTagsMock: vi.fn<() => Promise<PublicTag[]>>(),
}));

vi.mock("next/cache", () => ({
  cacheTag: cacheTagMock,
  cacheLife: cacheLifeMock,
}));

vi.mock("@/src/lib/db/public-posts", () => ({
  listPublishedPosts: listPublishedPostsMock,
  getPublishedPostBySlug: getPublishedPostBySlugMock,
  getFeaturedPublishedPost: getFeaturedPublishedPostMock,
  getMostLikedPosts: getMostLikedPostsMock,
  listRelatedPublishedPosts: listRelatedPublishedPostsMock,
}));

vi.mock("@/src/lib/db/public-categories", () => ({
  getPublicCategories: getPublicCategoriesMock,
}));

vi.mock("@/src/lib/db/public-tags", () => ({
  getPublicTags: getPublicTagsMock,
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
  authorImage: null,
  categoryName: null,
  categorySlug: null,
  readingTimeMinutes: 1,
  content: "متن مقاله",
  updatedAt: new Date("2026-02-02T00:00:00.000Z"),
  tags: [],
};

const TAGS: PublicTag[] = [
  {
    id: 3,
    name: "ری‌اکت",
    slug: "ری-اکت",
    aliasKeys: ["react"],
    isSuggested: true,
    publishedPostCount: 4,
  },
];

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

const MOST_LIKED: PublicMostLikedPost[] = [
  {
    id: 5,
    title: "مقاله‌ی محبوب",
    slug: "liked-post",
    coverImage: null,
    authorName: null,
    authorImage: null,
    categoryName: null,
    likeCount: 7,
  },
];

const FEATURED_ITEM: PublicPostListItem = {
  id: 2,
  title: "مقاله‌ی ویژه",
  slug: "featured-post",
  excerpt: null,
  coverImage: null,
  publishedAt: new Date("2026-02-01T00:00:00.000Z"),
  authorName: null,
  authorImage: null,
  categoryName: null,
  categorySlug: null,
  readingTimeMinutes: 1,
};

beforeEach(() => {
  vi.clearAllMocks();

  listPublishedPostsMock.mockResolvedValue(PAGE_RESULT);
  getPublishedPostBySlugMock.mockResolvedValue(POST);
  getFeaturedPublishedPostMock.mockResolvedValue(FEATURED_ITEM);
  getMostLikedPostsMock.mockResolvedValue(MOST_LIKED);
  listRelatedPublishedPostsMock.mockResolvedValue([]);
  getPublicCategoriesMock.mockResolvedValue(CATEGORIES);
  getPublicTagsMock.mockResolvedValue(TAGS);
});

describe("getCachedPublishedPosts", () => {
  it("reads the requested page and tags the entry for the public list", async () => {
    await expect(getCachedPublishedPosts(2)).resolves.toBe(PAGE_RESULT);

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page: 2,
      categorySlug: null,
      tagSlug: null,
    });
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
    expect(cacheLifeMock).toHaveBeenCalledWith("hours");
  });

  it("passes the category slug to the query", async () => {
    await getCachedPublishedPosts(1, "react");

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page: 1,
      categorySlug: "react",
      tagSlug: null,
    });
  });

  it("passes the tag key to the query", async () => {
    await getCachedPublishedPosts(1, null, "ری-اکت");

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page: 1,
      categorySlug: null,
      tagSlug: "ری-اکت",
    });
  });
});

describe("getCachedFeaturedPost", () => {
  it("reads the selected post under the public cache tag", async () => {
    await expect(getCachedFeaturedPost()).resolves.toBe(FEATURED_ITEM);

    expect(getFeaturedPublishedPostMock).toHaveBeenCalledTimes(1);
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
    expect(cacheLifeMock).toHaveBeenCalledWith("hours");
  });
});

describe("getCachedPublicTags", () => {
  it("reads the tags and the aliases under the public cache tag", async () => {
    await expect(getCachedPublicTags()).resolves.toBe(TAGS);

    expect(getPublicTagsMock).toHaveBeenCalledTimes(1);
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
    expect(cacheLifeMock).toHaveBeenCalledWith("hours");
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

describe("getCachedMostLikedPosts", () => {
  it("caches the list for five minutes without a cache tag", async () => {
    await expect(getCachedMostLikedPosts(5)).resolves.toBe(MOST_LIKED);

    expect(getMostLikedPostsMock).toHaveBeenCalledWith(5);
    expect(cacheLifeMock).toHaveBeenCalledWith({
      stale: 300,
      revalidate: 300,
      expire: 3600,
    });
    expect(cacheTagMock).not.toHaveBeenCalled();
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

describe("getCachedRelatedPosts", () => {
  it("tags the related list for the public cache and passes the card limit", async () => {
    await expect(getCachedRelatedPosts(7, "react", [2, 5])).resolves.toEqual(
      [],
    );

    expect(listRelatedPublishedPostsMock).toHaveBeenCalledWith({
      postId: 7,
      categorySlug: "react",
      tagIds: [2, 5],
      limit: RELATED_POSTS_LIMIT,
    });
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
    expect(cacheLifeMock).toHaveBeenCalledWith("hours");
  });
});

describe("getPublishedPostsPage", () => {
  it("uses the cached read for the first page", async () => {
    await getPublishedPostsPage(1);

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page: 1,
      categorySlug: null,
      tagSlug: null,
    });
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
    expect(cacheLifeMock).toHaveBeenCalledWith("hours");
  });

  it("still caches the last page inside the limit", async () => {
    await getPublishedPostsPage(PUBLIC_POSTS_CACHE_MAX_PAGE);

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page: PUBLIC_POSTS_CACHE_MAX_PAGE,
      categorySlug: null,
      tagSlug: null,
    });
    expect(cacheTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
  });

  it("reads a page past the limit without touching the cache", async () => {
    const page = PUBLIC_POSTS_CACHE_MAX_PAGE + 1;

    await getPublishedPostsPage(page);

    expect(listPublishedPostsMock).toHaveBeenCalledWith({
      page,
      categorySlug: null,
      tagSlug: null,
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
      tagSlug: null,
    });
    expect(cacheTagMock).not.toHaveBeenCalled();
    expect(cacheLifeMock).not.toHaveBeenCalled();
  });
});
