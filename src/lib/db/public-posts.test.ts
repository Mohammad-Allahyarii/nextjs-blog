import { beforeEach, describe, expect, it, vi } from "vitest";

import { PostStatus } from "@/src/generated/prisma/enums";
import {
  PUBLIC_POSTS_PAGE_SIZE,
  RELATED_POSTS_CANDIDATE_LIMIT,
} from "@/src/lib/constants/public-post.constants";
import {
  getMostLikedPosts,
  getPublishedPostBySlug,
  listRelatedPublishedPosts,
  listPublishedPosts,
  searchPublishedPosts,
} from "@/src/lib/db/public-posts";

type PostQueryArgs = {
  where?: unknown;
  orderBy?: unknown;
  skip?: number;
  take?: number;
  select?: Record<string, unknown>;
};

const { postCountMock, postFindManyMock, postFindFirstMock, queryRawMock } =
  vi.hoisted(() => ({
    postCountMock: vi.fn<(args: PostQueryArgs) => Promise<number>>(),
    postFindManyMock: vi.fn<(args: PostQueryArgs) => Promise<unknown[]>>(),
    postFindFirstMock: vi.fn<(args: PostQueryArgs) => Promise<unknown | null>>(),
    queryRawMock: vi.fn<(...args: unknown[]) => Promise<unknown[]>>(),
  }));

vi.mock("@/src/lib/db", () => ({
  db: {
    $queryRaw: queryRawMock,
    post: {
      count: postCountMock,
      findMany: postFindManyMock,
      findFirst: postFindFirstMock,
    },
  },
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const VISIBILITY = {
  status: PostStatus.PUBLISHED,
  publishedAt: { not: null },
};

const PUBLISHED_AT = new Date("2026-02-01T00:00:00.000Z");

const LIST_ROW = {
  id: 7,
  title: "عنوان مقاله",
  slug: "my-post",
  excerpt: "خلاصه‌ی مقاله",
  coverImage: null,
  publishedAt: PUBLISHED_AT,
  author: {
    firstName: "سارا",
    lastName: "احمدی",
    image: "https://lh3.googleusercontent.com/a/photo",
  },
  category: { name: "React", slug: "react" },
  readingTimeMinutes: 3,
};

const DETAIL_ROW = {
  ...LIST_ROW,
  content: "# متن مقاله",
  updatedAt: new Date("2026-02-02T00:00:00.000Z"),
  tags: [
    { id: 2, name: "Next.js", slug: "next-js" },
    { id: 5, name: "CSS", slug: "css" },
  ],
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("visibility", () => {
  it("uses the same condition for the count, the list and the article", async () => {
    postCountMock.mockResolvedValue(0);
    postFindManyMock.mockResolvedValue([]);
    postFindFirstMock.mockResolvedValue(null);

    await listPublishedPosts({ page: 1 });
    await getPublishedPostBySlug("my-post");

    expect(postCountMock.mock.calls[0]?.[0]?.where).toEqual(VISIBILITY);
    expect(postFindManyMock.mock.calls[0]?.[0]?.where).toEqual(VISIBILITY);
    expect(postFindFirstMock.mock.calls[0]?.[0]?.where).toEqual({
      ...VISIBILITY,
      slug: "my-post",
    });
  });
});

describe("listPublishedPosts", () => {
  it("clamps an out-of-range page before reading the rows", async () => {
    postCountMock.mockResolvedValue(25);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    const result = await listPublishedPosts({ page: 9 });

    expect(result).toMatchObject({ total: 25, page: 3, pageCount: 3 });
    expect(postFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 24,
        take: PUBLIC_POSTS_PAGE_SIZE,
      }),
    );
  });

  it("reports one page and no rows when nothing is published", async () => {
    postCountMock.mockResolvedValue(0);
    postFindManyMock.mockResolvedValue([]);

    const result = await listPublishedPosts({ page: 4 });

    expect(result).toEqual({ items: [], total: 0, page: 1, pageCount: 1 });
    expect(postFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0 }),
    );
  });

  it("orders by publication date and then by id", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    await listPublishedPosts({ page: 1 });

    expect(postFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      }),
    );
  });

  it("never selects the body or private user fields", async () => {
    postCountMock.mockResolvedValue(0);
    postFindManyMock.mockResolvedValue([]);
    postFindFirstMock.mockResolvedValue(null);

    await listPublishedPosts({ page: 1 });
    await getPublishedPostBySlug("my-post");

    const listSelect = postFindManyMock.mock.calls[0]?.[0]?.select;

    expect(listSelect).not.toHaveProperty("content");
    expect(postFindFirstMock.mock.calls[0]?.[0]?.select).toHaveProperty(
      "content",
    );

    for (const select of [
      listSelect,
      postFindFirstMock.mock.calls[0]?.[0]?.select,
    ]) {
      expect(JSON.stringify(select)).not.toContain("email");
      expect(select).toHaveProperty("author", {
        select: { firstName: true, lastName: true, image: true },
      });
    }
  });

  it("maps a row to the public list item", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    const result = await listPublishedPosts({ page: 1 });

    expect(result.items).toEqual([
      {
        id: 7,
        title: "عنوان مقاله",
        slug: "my-post",
        excerpt: "خلاصه‌ی مقاله",
        coverImage: null,
        publishedAt: PUBLISHED_AT,
        authorName: "سارا احمدی",
        authorImage: LIST_ROW.author.image,
        categoryName: "React",
        categorySlug: "react",
        readingTimeMinutes: 3,
      },
    ]);
  });

  it("builds the author name from the name fields only", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([
      { ...LIST_ROW, author: { firstName: "سارا", lastName: null, image: null } },
      {
        ...LIST_ROW,
        author: { firstName: null, lastName: "  احمدی  ", image: null },
      },
      { ...LIST_ROW, author: { firstName: "", lastName: null, image: null } },
      { ...LIST_ROW, author: { firstName: null, lastName: null, image: null } },
    ]);

    const result = await listPublishedPosts({ page: 1 });

    expect(result.items.map((item) => item.authorName)).toEqual([
      "سارا",
      "احمدی",
      null,
      null,
    ]);
  });

  it("maps a missing category to null", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([{ ...LIST_ROW, category: null }]);

    const result = await listPublishedPosts({ page: 1 });

    expect(result.items[0]?.categoryName).toBeNull();
    expect(result.items[0]?.categorySlug).toBeNull();
  });

  it("selects the category slug for the list item", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    await listPublishedPosts({ page: 1 });

    expect(postFindManyMock.mock.calls[0]?.[0]?.select).toHaveProperty(
      "category",
      { select: { name: true, slug: true } },
    );
  });

  it("filters the rows and the count by one tag", async () => {
    postCountMock.mockResolvedValue(0);
    postFindManyMock.mockResolvedValue([]);

    await listPublishedPosts({ page: 1, tagSlug: "next-js" });

    const filtered = { ...VISIBILITY, tags: { some: { slug: "next-js" } } };

    expect(postCountMock.mock.calls[0]?.[0]?.where).toEqual(filtered);
    expect(postFindManyMock.mock.calls[0]?.[0]?.where).toEqual(filtered);
  });

  it("lets the tag win over a category in the same address", async () => {
    postCountMock.mockResolvedValue(0);
    postFindManyMock.mockResolvedValue([]);

    await listPublishedPosts({ page: 1, categorySlug: "react", tagSlug: "css" });

    expect(postCountMock.mock.calls[0]?.[0]?.where).toEqual({
      ...VISIBILITY,
      tags: { some: { slug: "css" } },
    });
  });

  it("filters the rows and the count by one category", async () => {
    postCountMock.mockResolvedValue(0);
    postFindManyMock.mockResolvedValue([]);

    await listPublishedPosts({ page: 1, categorySlug: "react" });

    const filtered = { ...VISIBILITY, category: { slug: "react" } };

    expect(postCountMock.mock.calls[0]?.[0]?.where).toEqual(filtered);
    expect(postFindManyMock.mock.calls[0]?.[0]?.where).toEqual(filtered);
  });

  it("keeps the plain filter when no category is given", async () => {
    postCountMock.mockResolvedValue(0);
    postFindManyMock.mockResolvedValue([]);

    await listPublishedPosts({ page: 1 });
    await listPublishedPosts({ page: 1, categorySlug: null });

    expect(postCountMock.mock.calls[0]?.[0]?.where).toEqual(VISIBILITY);
    expect(postCountMock.mock.calls[1]?.[0]?.where).toEqual(VISIBILITY);
  });

  it("drops a row without a publication date", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([
      { ...LIST_ROW, publishedAt: null },
    ]);

    const result = await listPublishedPosts({ page: 1 });

    expect(result.items).toEqual([]);
  });
});

describe("searchPublishedPosts", () => {
  it("clamps an out-of-range page before reading the rows", async () => {
    queryRawMock
      .mockResolvedValueOnce([{ total: 25 }])
      .mockResolvedValueOnce([]);

    const result = await searchPublishedPosts({ page: 9, words: ["react"] });

    expect(result).toEqual({ items: [], total: 25, page: 3, pageCount: 3 });

    const idCall = queryRawMock.mock.calls[1] as unknown[];

    expect(idCall.at(-2)).toBe(PUBLIC_POSTS_PAGE_SIZE);
    expect(idCall.at(-1)).toBe(24);
  });

  it("keeps the scored order and the public select of the cards", async () => {
    queryRawMock
      .mockResolvedValueOnce([{ total: 2 }])
      .mockResolvedValueOnce([{ id: 9 }, { id: 7 }]);
    postFindManyMock.mockResolvedValue([
      { ...LIST_ROW, id: 7 },
      { ...LIST_ROW, id: 9 },
    ]);

    const result = await searchPublishedPosts({ page: 1, words: ["react"] });

    expect(result.items.map((item) => item.id)).toEqual([9, 7]);
    expect(postFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { ...VISIBILITY, id: { in: [9, 7] } },
      }),
    );
    expect(postFindManyMock.mock.calls[0]?.[0]?.select).toHaveProperty(
      "author",
      { select: { firstName: true, lastName: true, image: true } },
    );
    expect(postFindManyMock.mock.calls[0]?.[0]?.select).not.toHaveProperty(
      "content",
    );
  });

  it("keeps the words as bound parameters", async () => {
    queryRawMock.mockResolvedValue([{ total: 0 }]);

    await searchPublishedPosts({ page: 1, words: ["ري‌اكت", "css"] });

    const [strings, ...values] = queryRawMock.mock.calls[0] as [
      TemplateStringsArray,
      ...unknown[],
    ];
    const sql = Array.from(strings).join("");

    expect(sql).not.toContain("css");
    expect(values[0]).toEqual(["ري‌اكت", "css"]);
    expect(sql).toContain('FROM "Post"');
    expect(sql).toContain('"publishedAt" IS NOT NULL');
    expect(sql).toContain("search_normalize");
  });
});

describe("getMostLikedPosts", () => {
  const LIKED_ROW = {
    id: 9,
    title: "مقاله‌ی محبوب",
    slug: "liked-post",
    coverImage: "https://res.cloudinary.com/demo/image/upload/v1/blog/u/a.jpg",
    author: {
      firstName: "سارا",
      lastName: "احمدی",
      image: "https://lh3.googleusercontent.com/a/photo",
    },
    category: { name: "React" },
    _count: { likes: 12 },
  };

  it("keeps only published, liked posts and orders by likes then date", async () => {
    postFindManyMock.mockResolvedValue([LIKED_ROW]);

    const result = await getMostLikedPosts(5);

    expect(postFindManyMock).toHaveBeenCalledWith({
      where: { ...VISIBILITY, likes: { some: {} } },
      orderBy: [
        { likes: { _count: "desc" } },
        { publishedAt: "desc" },
        { id: "desc" },
      ],
      take: 5,
      select: expect.objectContaining({
        id: true,
        title: true,
        slug: true,
        coverImage: true,
        author: { select: { firstName: true, lastName: true, image: true } },
        category: { select: { name: true } },
        _count: { select: { likes: true } },
      }),
    });
    expect(result).toEqual([
      {
        id: 9,
        title: "مقاله‌ی محبوب",
        slug: "liked-post",
        coverImage: LIKED_ROW.coverImage,
        authorName: "سارا احمدی",
        authorImage: LIKED_ROW.author.image,
        categoryName: "React",
        likeCount: 12,
      },
    ]);
  });

  it("selects only the fields of the list, never the body, excerpt or private fields", async () => {
    postFindManyMock.mockResolvedValue([LIKED_ROW]);

    await getMostLikedPosts(5);

    const select = postFindManyMock.mock.calls[0]?.[0]?.select;

    expect(select).not.toHaveProperty("content");
    expect(select).not.toHaveProperty("excerpt");
    expect(JSON.stringify(select)).not.toContain("email");
  });

  it("maps a missing category to null", async () => {
    postFindManyMock.mockResolvedValue([{ ...LIKED_ROW, category: null }]);

    const result = await getMostLikedPosts(5);

    expect(result[0]?.categoryName).toBeNull();
  });
});

describe("getPublishedPostBySlug", () => {
  it("returns null when the database has no visible post", async () => {
    postFindFirstMock.mockResolvedValue(null);

    await expect(getPublishedPostBySlug("my-post")).resolves.toBeNull();
  });

  it("returns the body, the dates and the tags of a visible post", async () => {
    postFindFirstMock.mockResolvedValue(DETAIL_ROW);

    await expect(getPublishedPostBySlug("my-post")).resolves.toEqual({
      id: 7,
      title: "عنوان مقاله",
      slug: "my-post",
      excerpt: "خلاصه‌ی مقاله",
      coverImage: null,
      publishedAt: PUBLISHED_AT,
      authorName: "سارا احمدی",
      authorImage: DETAIL_ROW.author.image,
      categoryName: "React",
      categorySlug: "react",
      readingTimeMinutes: 3,
      content: "# متن مقاله",
      updatedAt: DETAIL_ROW.updatedAt,
      tags: DETAIL_ROW.tags,
    });
  });

  it("orders the tags by name and selects their keys", async () => {
    postFindFirstMock.mockResolvedValue(DETAIL_ROW);

    await getPublishedPostBySlug("my-post");

    expect(postFindFirstMock.mock.calls[0]?.[0]?.select).toHaveProperty(
      "tags",
      {
        select: { id: true, name: true, slug: true },
        orderBy: { name: "asc" },
      },
    );
  });

  it("returns null when a row has no publication date", async () => {
    postFindFirstMock.mockResolvedValue({
      ...DETAIL_ROW,
      publishedAt: null,
    });

    await expect(getPublishedPostBySlug("my-post")).resolves.toBeNull();
  });
});

describe("listRelatedPublishedPosts", () => {
  const RELATED_ROW = {
    ...LIST_ROW,
    id: 8,
    slug: "related-post",
    tags: [{ id: 2 }, { id: 5 }],
  };

  it("skips the same-category step when the post has no category", async () => {
    postFindManyMock
      .mockResolvedValueOnce([RELATED_ROW])
      .mockResolvedValueOnce([RELATED_ROW]);

    const result = await listRelatedPublishedPosts({
      postId: 7,
      categorySlug: null,
      tagIds: [2, 5],
      limit: 3,
    });

    expect(postFindManyMock).toHaveBeenCalledTimes(2);
    expect(postFindManyMock.mock.calls[0]?.[0]?.where).toEqual({
      ...VISIBILITY,
      id: { not: 7 },
      tags: { some: { id: { in: [2, 5] } } },
    });
    expect(postFindManyMock.mock.calls[1]?.[0]?.where).toEqual({
      ...VISIBILITY,
      id: { not: 7 },
    });
    expect(result.map((post) => post.id)).toEqual([8]);
  });

  it("queries the same category, the other categories and the newest posts", async () => {
    postFindManyMock.mockResolvedValue([]);

    await listRelatedPublishedPosts({
      postId: 7,
      categorySlug: "react",
      tagIds: [2],
      limit: 3,
    });

    expect(postFindManyMock).toHaveBeenCalledTimes(3);
    expect(postFindManyMock.mock.calls[0]?.[0]?.where).toEqual({
      ...VISIBILITY,
      id: { not: 7 },
      category: { slug: "react" },
    });
    expect(postFindManyMock.mock.calls[1]?.[0]?.where).toEqual({
      ...VISIBILITY,
      id: { not: 7 },
      tags: { some: { id: { in: [2] } } },
      OR: [
        { category: null },
        { category: { is: { slug: { not: "react" } } } },
      ],
    });
    expect(postFindManyMock.mock.calls[2]?.[0]?.where).toEqual({
      ...VISIBILITY,
      id: { not: 7 },
    });
  });

  it("bounds every step to the newest candidates and selects no body", async () => {
    postFindManyMock.mockResolvedValue([]);

    await listRelatedPublishedPosts({
      postId: 7,
      categorySlug: "react",
      tagIds: [2],
      limit: 3,
    });

    for (const call of postFindManyMock.mock.calls) {
      expect(call[0]?.take).toBe(RELATED_POSTS_CANDIDATE_LIMIT);
      expect(call[0]?.orderBy).toEqual([
        { publishedAt: "desc" },
        { id: "desc" },
      ]);
      expect(call[0]?.select).not.toHaveProperty("content");
      expect(JSON.stringify(call[0]?.select)).not.toContain("email");
      expect(call[0]?.select).toHaveProperty("tags", {
        select: { id: true },
      });
    }
  });

  it("skips the shared-tag step when the post has no tags", async () => {
    postFindManyMock.mockResolvedValue([]);

    await listRelatedPublishedPosts({
      postId: 7,
      categorySlug: "react",
      tagIds: [],
      limit: 3,
    });

    expect(postFindManyMock).toHaveBeenCalledTimes(2);
  });

  it("ranks the rows of each step and fills up to the limit", async () => {
    postFindManyMock
      .mockResolvedValueOnce([
        { ...RELATED_ROW, id: 8, tags: [{ id: 2 }] },
        { ...RELATED_ROW, id: 9, tags: [{ id: 2 }, { id: 5 }] },
      ])
      .mockResolvedValueOnce([
        {
          ...RELATED_ROW,
          id: 10,
          category: { name: "CSS", slug: "css" },
          tags: [{ id: 5 }],
        },
      ])
      .mockResolvedValueOnce([{ ...RELATED_ROW, id: 11, tags: [] }]);

    const result = await listRelatedPublishedPosts({
      postId: 7,
      categorySlug: "react",
      tagIds: [2, 5],
      limit: 3,
    });

    expect(result.map((post) => post.id)).toEqual([9, 8, 10]);
  });
});
