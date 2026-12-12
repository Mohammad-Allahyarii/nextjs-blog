import { beforeEach, describe, expect, it, vi } from "vitest";

import { PostStatus } from "@/src/generated/prisma/enums";
import {
  POST_FORM_OPTIONS_LIMIT,
  POSTS_PAGE_SIZE,
} from "@/src/lib/constants/post.constants";
import {
  allTagsExist,
  categoryExists,
  getOwnPostForEdit,
  isImagePathReferenced,
  listOwnPosts,
  listPostFormOptions,
} from "@/src/lib/db/posts";

type PostWhere = {
  authorId?: string;
  status?: PostStatus;
  title?: { contains?: string; mode?: string };
};

type PostQueryArgs = {
  where?: PostWhere;
  orderBy?: unknown;
  skip?: number;
  take?: number;
  select?: unknown;
};

const {
  postCountMock,
  postFindManyMock,
  postFindFirstMock,
  categoryFindManyMock,
  categoryCountMock,
  tagFindManyMock,
  tagCountMock,
} = vi.hoisted(() => ({
  postCountMock: vi.fn<(args: PostQueryArgs) => Promise<number>>(),
  postFindManyMock: vi.fn<(args: PostQueryArgs) => Promise<unknown[]>>(),
  postFindFirstMock: vi.fn<(args: PostQueryArgs) => Promise<unknown | null>>(),
  categoryFindManyMock: vi.fn<(args: PostQueryArgs) => Promise<unknown[]>>(),
  categoryCountMock: vi.fn<(args: PostQueryArgs) => Promise<number>>(),
  tagFindManyMock: vi.fn<(args: PostQueryArgs) => Promise<unknown[]>>(),
  tagCountMock: vi.fn<(args: PostQueryArgs) => Promise<number>>(),
}));

vi.mock("@/src/lib/db", () => ({
  db: {
    post: {
      count: postCountMock,
      findMany: postFindManyMock,
      findFirst: postFindFirstMock,
    },
    category: { findMany: categoryFindManyMock, count: categoryCountMock },
    tag: { findMany: tagFindManyMock, count: tagCountMock },
  },
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const USER_ID = "user_1";
const POST_ID = 12;

const COVER_IMAGE_URL =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg";

const LIST_ROW = {
  id: 7,
  title: "عنوان مقاله",
  slug: "my-post",
  coverImage: COVER_IMAGE_URL,
  status: PostStatus.PUBLISHED,
  updatedAt: new Date("2026-02-03T04:05:06.000Z"),
  publishedAt: new Date("2026-02-01T00:00:00.000Z"),
  rejectionReason: null,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listOwnPosts", () => {
  it("filters by the author in both the count and the page query", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    await listOwnPosts({ userId: USER_ID, page: 1 });

    expect(postCountMock).toHaveBeenCalledWith(
      expect.objectContaining({ where: { authorId: USER_ID } }),
    );
    expect(postFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({ where: { authorId: USER_ID } }),
    );
  });

  it("adds the search term and the status filter to the same where", async () => {
    postCountMock.mockResolvedValue(0);
    postFindManyMock.mockResolvedValue([]);

    await listOwnPosts({
      userId: USER_ID,
      q: "react",
      status: PostStatus.PUBLISHED,
      page: 1,
    });

    const where = {
      authorId: USER_ID,
      title: { contains: "react", mode: "insensitive" },
      status: PostStatus.PUBLISHED,
    };

    expect(postCountMock.mock.calls[0]?.[0]?.where).toEqual(where);
    expect(postFindManyMock.mock.calls[0]?.[0]?.where).toEqual(where);
  });

  it("omits the optional filters when they are not provided", async () => {
    postCountMock.mockResolvedValue(0);
    postFindManyMock.mockResolvedValue([]);

    await listOwnPosts({ userId: USER_ID, page: 1 });

    const where = postFindManyMock.mock.calls[0]?.[0]?.where;

    expect(where).toEqual({ authorId: USER_ID });
    expect(where).not.toHaveProperty("title");
    expect(where).not.toHaveProperty("status");
  });

  it("clamps an out-of-range page before reading the rows", async () => {
    postCountMock.mockResolvedValue(25);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    const result = await listOwnPosts({ userId: USER_ID, page: 9 });

    expect(result).toMatchObject({ total: 25, page: 2, pageCount: 2 });
    expect(postFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 20, take: POSTS_PAGE_SIZE }),
    );
  });

  it("reports one page when there are no posts", async () => {
    postCountMock.mockResolvedValue(0);
    postFindManyMock.mockResolvedValue([]);

    const result = await listOwnPosts({ userId: USER_ID, page: 4 });

    expect(result).toEqual({ items: [], total: 0, page: 1, pageCount: 1 });
    expect(postFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0 }),
    );
  });

  it("orders the list deterministically", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    await listOwnPosts({ userId: USER_ID, page: 1 });

    expect(postFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      }),
    );
  });

  it("selects the cover image and returns it unchanged", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    const result = await listOwnPosts({ userId: USER_ID, page: 1 });

    expect(postFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({ coverImage: true }),
      }),
    );
    expect(result.items[0]?.coverImage).toBe(COVER_IMAGE_URL);
  });

  it("keeps a missing cover image null", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([{ ...LIST_ROW, coverImage: null }]);

    const result = await listOwnPosts({ userId: USER_ID, page: 1 });

    expect(result.items[0]?.coverImage).toBeNull();
  });

  it("returns the row id as a string", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    const result = await listOwnPosts({ userId: USER_ID, page: 1 });

    expect(result.items[0]?.id).toBe("7");
    expect(typeof result.items[0]?.id).toBe("string");
  });
});

describe("getOwnPostForEdit", () => {
  it("filters by both the post id and the author", async () => {
    postFindFirstMock.mockResolvedValue(null);

    await getOwnPostForEdit(USER_ID, POST_ID);

    expect(postFindFirstMock).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: POST_ID, authorId: USER_ID } }),
    );
  });

  it("returns null when the post is not the author's", async () => {
    postFindFirstMock.mockResolvedValue(null);

    await expect(getOwnPostForEdit(USER_ID, POST_ID)).resolves.toBeNull();
  });

  it("maps a missing excerpt to an empty string and ids to strings", async () => {
    postFindFirstMock.mockResolvedValue({
      id: POST_ID,
      title: "عنوان",
      slug: "my-post",
      excerpt: null,
      content: "متن",
      coverImage: null,
      status: PostStatus.DRAFT,
      categoryId: null,
      publishedAt: null,
      rejectionReason: null,
      tags: [{ id: 2 }, { id: 5 }],
    });

    await expect(getOwnPostForEdit(USER_ID, POST_ID)).resolves.toEqual({
      id: "12",
      title: "عنوان",
      slug: "my-post",
      excerpt: "",
      content: "متن",
      coverImage: null,
      status: PostStatus.DRAFT,
      categoryId: null,
      tagIds: [2, 5],
      publishedAt: null,
      rejectionReason: null,
    });
  });

  it("returns the tag ids in the order the query returns them", async () => {
    postFindFirstMock.mockResolvedValue({
      id: POST_ID,
      title: "عنوان",
      slug: "my-post",
      excerpt: "خلاصه",
      content: "متن",
      coverImage: COVER_IMAGE_URL,
      status: PostStatus.PENDING,
      categoryId: 3,
      publishedAt: null,
      rejectionReason: null,
      tags: [{ id: 1 }, { id: 3 }],
    });

    const post = await getOwnPostForEdit(USER_ID, POST_ID);

    expect(post?.tagIds).toEqual([1, 3]);
    expect(post?.excerpt).toBe("خلاصه");
    expect(post?.categoryId).toBe(3);
  });

  it("selects the cover image and returns it unchanged", async () => {
    postFindFirstMock.mockResolvedValue({
      id: POST_ID,
      title: "عنوان",
      slug: "my-post",
      excerpt: null,
      content: "متن",
      coverImage: COVER_IMAGE_URL,
      status: PostStatus.DRAFT,
      categoryId: null,
      publishedAt: null,
      rejectionReason: null,
      tags: [],
    });

    const post = await getOwnPostForEdit(USER_ID, POST_ID);

    expect(postFindFirstMock).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({ coverImage: true }),
      }),
    );
    expect(post?.coverImage).toBe(COVER_IMAGE_URL);
  });
});

describe("listPostFormOptions", () => {
  it("limits both option lists and orders them by name", async () => {
    categoryFindManyMock.mockResolvedValue([{ id: 1, name: "دسته" }]);
    tagFindManyMock.mockResolvedValue([{ id: 2, name: "برچسب" }]);

    const options = await listPostFormOptions();

    expect(options).toEqual({
      categories: [{ id: 1, name: "دسته" }],
      tags: [{ id: 2, name: "برچسب" }],
    });

    for (const mock of [categoryFindManyMock, tagFindManyMock]) {
      expect(mock).toHaveBeenCalledWith({
        select: { id: true, name: true },
        orderBy: { name: "asc" },
        take: POST_FORM_OPTIONS_LIMIT,
      });
    }
  });
});

describe("categoryExists", () => {
  it("is true when the category is counted", async () => {
    categoryCountMock.mockResolvedValue(1);

    await expect(categoryExists(3)).resolves.toBe(true);
    expect(categoryCountMock).toHaveBeenCalledWith({ where: { id: 3 } });
  });

  it("is false when the category is missing", async () => {
    categoryCountMock.mockResolvedValue(0);

    await expect(categoryExists(3)).resolves.toBe(false);
  });
});

describe("allTagsExist", () => {
  it("is true for an empty list without querying the database", async () => {
    await expect(allTagsExist([])).resolves.toBe(true);
    expect(tagCountMock).not.toHaveBeenCalled();
  });

  it("is true when every tag is counted", async () => {
    tagCountMock.mockResolvedValue(2);

    await expect(allTagsExist([1, 2])).resolves.toBe(true);
    expect(tagCountMock).toHaveBeenCalledWith({
      where: { id: { in: [1, 2] } },
    });
  });

  it("is false when one tag is missing", async () => {
    tagCountMock.mockResolvedValue(1);

    await expect(allTagsExist([1, 2])).resolves.toBe(false);
  });
});

describe("isImagePathReferenced", () => {
  const PUBLIC_PATH = "blog/categories/cover";

  it("is true when only a category uses the asset", async () => {
    postCountMock.mockResolvedValue(0);
    categoryCountMock.mockResolvedValue(1);

    await expect(isImagePathReferenced(PUBLIC_PATH)).resolves.toBe(true);
    expect(categoryCountMock).toHaveBeenCalledWith({
      where: { coverImage: { contains: PUBLIC_PATH } },
    });
  });

  it("is true when a post uses the asset", async () => {
    postCountMock.mockResolvedValue(1);
    categoryCountMock.mockResolvedValue(0);

    await expect(isImagePathReferenced(PUBLIC_PATH)).resolves.toBe(true);
  });

  it("is false when nothing uses the asset", async () => {
    postCountMock.mockResolvedValue(0);
    categoryCountMock.mockResolvedValue(0);

    await expect(isImagePathReferenced(PUBLIC_PATH)).resolves.toBe(false);
  });
});
