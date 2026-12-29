import { beforeEach, describe, expect, it, vi } from "vitest";

import { PostStatus } from "@/src/generated/prisma/enums";
import { POSTS_PAGE_SIZE } from "@/src/lib/constants/post.constants";
import {
  getStaffPostForReview,
  listStaffPosts,
} from "@/src/lib/db/staff-posts";

type QueryArgs = {
  where?: Record<string, unknown>;
  orderBy?: unknown;
  skip?: number;
  take?: number;
  select?: Record<string, unknown>;
};

const { postCountMock, postFindManyMock, postFindUniqueMock } = vi.hoisted(
  () => ({
    postCountMock: vi.fn<(args: QueryArgs) => Promise<number>>(),
    postFindManyMock: vi.fn<(args: QueryArgs) => Promise<unknown[]>>(),
    postFindUniqueMock: vi.fn<(args: QueryArgs) => Promise<unknown | null>>(),
  }),
);

vi.mock("@/src/lib/db", () => ({
  db: {
    post: {
      count: postCountMock,
      findMany: postFindManyMock,
      findUnique: postFindUniqueMock,
    },
  },
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const POST_ID = 12;
const UPDATED_AT = new Date("2026-02-03T04:05:06.000Z");
const PUBLISHED_AT = new Date("2026-02-01T00:00:00.000Z");

const LIST_ROW = {
  id: 7,
  title: "عنوان مقاله",
  slug: "my-post",
  status: PostStatus.PENDING,
  updatedAt: UPDATED_AT,
  author: { name: "سارا احمدی", image: "https://lh3.googleusercontent.com/a/photo" },
};

const DETAIL_ROW = {
  id: POST_ID,
  title: "عنوان مقاله",
  slug: "my-post",
  excerpt: "خلاصه",
  content: "متن مقاله",
  coverImage: null,
  status: PostStatus.REJECTED,
  rejectionReason: "دلیل رد",
  publishedAt: PUBLISHED_AT,
  reviewedAt: UPDATED_AT,
  createdAt: UPDATED_AT,
  updatedAt: UPDATED_AT,
  authorId: "user_author",
  author: { name: "سارا احمدی", image: "https://lh3.googleusercontent.com/a/photo" },
  reviewedBy: { name: "رضا کریمی" },
  category: { name: "برنامه‌نویسی" },
  tags: [
    { id: 2, name: "react" },
    { id: 5, name: "next" },
  ],
};

function listArgs(): QueryArgs | undefined {
  return postFindManyMock.mock.calls[0]?.[0];
}

beforeEach(() => {
  vi.clearAllMocks();
  postCountMock.mockResolvedValue(0);
  postFindManyMock.mockResolvedValue([]);
  postFindUniqueMock.mockResolvedValue(null);
});

describe("listStaffPosts", () => {
  it("is not scoped to an author", async () => {
    await listStaffPosts({ page: 1 });

    expect(postCountMock.mock.calls[0]?.[0]?.where).toEqual({});
    expect(postCountMock.mock.calls[0]?.[0]?.where).not.toHaveProperty(
      "authorId",
    );
    expect(listArgs()?.where).not.toHaveProperty("authorId");
  });

  it("adds the search term and the status filter to the same where", async () => {
    await listStaffPosts({
      q: "react",
      status: PostStatus.PUBLISHED,
      page: 1,
    });

    const where = {
      title: { contains: "react", mode: "insensitive" },
      status: PostStatus.PUBLISHED,
    };

    expect(postCountMock.mock.calls[0]?.[0]?.where).toEqual(where);
    expect(listArgs()?.where).toEqual(where);
  });

  it("omits the optional filters when they are not provided", async () => {
    await listStaffPosts({ page: 1 });

    const where = listArgs()?.where;

    expect(where).not.toHaveProperty("title");
    expect(where).not.toHaveProperty("status");
  });

  it("clamps an out-of-range page before reading the rows", async () => {
    postCountMock.mockResolvedValue(45);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    const result = await listStaffPosts({ page: 9 });

    expect(result).toMatchObject({ total: 45, page: 3, pageCount: 3 });
    expect(listArgs()).toMatchObject({
      skip: 40,
      take: POSTS_PAGE_SIZE,
    });
  });

  it("sorts the pending queue oldest first", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    await listStaffPosts({ status: PostStatus.PENDING, page: 1 });

    expect(listArgs()?.orderBy).toEqual([
      { updatedAt: "asc" },
      { id: "asc" },
    ]);
  });

  it("sorts everything else newest first", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    await listStaffPosts({ page: 1 });
    expect(listArgs()?.orderBy).toEqual([
      { updatedAt: "desc" },
      { id: "desc" },
    ]);

    postFindManyMock.mockClear();

    await listStaffPosts({ status: PostStatus.PUBLISHED, page: 1 });
    expect(listArgs()?.orderBy).toEqual([
      { updatedAt: "desc" },
      { id: "desc" },
    ]);
  });

  it("reads only the columns the list renders", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    await listStaffPosts({ page: 1 });

    const select = listArgs()?.select;

    expect(select).not.toHaveProperty("content");
    expect(select).not.toHaveProperty("rejectionReason");
    expect(select).toHaveProperty("author", {
      select: { name: true, image: true },
    });
    expect(JSON.stringify(select)).not.toContain("email");
  });

  it("maps the author name and keeps the numeric id", async () => {
    postCountMock.mockResolvedValue(1);
    postFindManyMock.mockResolvedValue([LIST_ROW]);

    const result = await listStaffPosts({ page: 1 });

    expect(result.items).toEqual([
      {
        id: 7,
        title: "عنوان مقاله",
        slug: "my-post",
        status: PostStatus.PENDING,
        updatedAt: UPDATED_AT,
        authorName: "سارا احمدی",
        authorImage: LIST_ROW.author.image,
      },
    ]);
  });
});

describe("getStaffPostForReview", () => {
  it("returns null when the post does not exist", async () => {
    await expect(getStaffPostForReview(POST_ID)).resolves.toBeNull();
    expect(postFindUniqueMock).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: POST_ID } }),
    );
  });

  it("maps the reviewer, the category and the tags", async () => {
    postFindUniqueMock.mockResolvedValue(DETAIL_ROW);

    const post = await getStaffPostForReview(POST_ID);

    expect(post).toEqual({
      id: POST_ID,
      title: "عنوان مقاله",
      slug: "my-post",
      excerpt: "خلاصه",
      content: "متن مقاله",
      coverImage: null,
      status: PostStatus.REJECTED,
      rejectionReason: "دلیل رد",
      publishedAt: PUBLISHED_AT,
      reviewedAt: UPDATED_AT,
      createdAt: UPDATED_AT,
      updatedAt: UPDATED_AT,
      authorId: "user_author",
      authorName: "سارا احمدی",
      authorImage: DETAIL_ROW.author.image,
      reviewerName: "رضا کریمی",
      categoryName: "برنامه‌نویسی",
      tags: [
        { id: 2, name: "react" },
        { id: 5, name: "next" },
      ],
    });
  });

  it("maps a missing reviewer and category to null", async () => {
    postFindUniqueMock.mockResolvedValue({
      ...DETAIL_ROW,
      reviewedBy: null,
      category: null,
      tags: [],
    });

    const post = await getStaffPostForReview(POST_ID);

    expect(post?.reviewerName).toBeNull();
    expect(post?.categoryName).toBeNull();
    expect(post?.tags).toEqual([]);
  });

  it("never selects an email or another private user field", async () => {
    postFindUniqueMock.mockResolvedValue(DETAIL_ROW);

    await getStaffPostForReview(POST_ID);

    const select = JSON.stringify(
      postFindUniqueMock.mock.calls[0]?.[0]?.select,
    );

    expect(select).not.toContain("email");
    expect(select).not.toContain("banReason");
    expect(select).toContain("content");
  });
});
