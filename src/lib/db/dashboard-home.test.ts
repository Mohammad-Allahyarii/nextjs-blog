import { beforeEach, describe, expect, it, vi } from "vitest";

import { PostStatus } from "@/src/generated/prisma/enums";
import {
  getDashboardStats,
  HOME_LIST_LIMIT,
  listRecentOwnPosts,
  listRejectedOwnPosts,
} from "@/src/lib/db/dashboard-home";

type QueryArgs = {
  by?: unknown;
  where?: Record<string, unknown>;
  orderBy?: unknown;
  take?: number;
  select?: Record<string, unknown>;
};

const { postGroupByMock, postFindManyMock, postLikeCountMock } = vi.hoisted(
  () => ({
    postGroupByMock: vi.fn<(args: QueryArgs) => Promise<unknown[]>>(),
    postFindManyMock: vi.fn<(args: QueryArgs) => Promise<unknown[]>>(),
    postLikeCountMock: vi.fn<(args: QueryArgs) => Promise<number>>(),
  }),
);

vi.mock("@/src/lib/db", () => ({
  db: {
    post: { groupBy: postGroupByMock, findMany: postFindManyMock },
    postLike: { count: postLikeCountMock },
  },
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const USER_ID = "user_1";
const UPDATED_AT = new Date("2026-02-03T04:05:06.000Z");

beforeEach(() => {
  vi.clearAllMocks();
  postGroupByMock.mockResolvedValue([]);
  postFindManyMock.mockResolvedValue([]);
  postLikeCountMock.mockResolvedValue(0);
});

describe("getDashboardStats", () => {
  it("scopes both queries to the viewer", async () => {
    await getDashboardStats(USER_ID);

    expect(postGroupByMock).toHaveBeenCalledWith({
      by: ["status"],
      where: { authorId: USER_ID },
      _count: { _all: true },
    });
    expect(postLikeCountMock).toHaveBeenCalledWith({
      where: { post: { authorId: USER_ID, status: PostStatus.PUBLISHED } },
    });
  });

  it("maps the status rows to the four cards and a total", async () => {
    postGroupByMock.mockResolvedValue([
      { status: PostStatus.PUBLISHED, _count: { _all: 3 } },
      { status: PostStatus.DRAFT, _count: { _all: 2 } },
    ]);
    postLikeCountMock.mockResolvedValue(12);

    await expect(getDashboardStats(USER_ID)).resolves.toEqual({
      totalPosts: 5,
      published: 3,
      pending: 0,
      draft: 2,
      likes: 12,
    });
  });

  it("reports zeros for a user without a single post", async () => {
    await expect(getDashboardStats(USER_ID)).resolves.toEqual({
      totalPosts: 0,
      published: 0,
      pending: 0,
      draft: 0,
      likes: 0,
    });
  });

  it("counts a like only on a published post", async () => {
    await getDashboardStats(USER_ID);

    const where = postLikeCountMock.mock.calls[0]?.[0]?.where;

    expect(where).toMatchObject({
      post: { status: PostStatus.PUBLISHED },
    });
  });
});

describe("listRecentOwnPosts", () => {
  it("reads the viewer's five last changed posts", async () => {
    await listRecentOwnPosts(USER_ID);

    expect(postFindManyMock).toHaveBeenCalledWith({
      where: { authorId: USER_ID },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      take: HOME_LIST_LIMIT,
      select: { id: true, title: true, status: true, updatedAt: true },
    });
  });

  it("maps a row to a string id and keeps the date", async () => {
    postFindManyMock.mockResolvedValue([
      {
        id: 7,
        title: "عنوان مقاله",
        status: PostStatus.PUBLISHED,
        updatedAt: UPDATED_AT,
      },
    ]);

    await expect(listRecentOwnPosts(USER_ID)).resolves.toEqual([
      {
        id: "7",
        title: "عنوان مقاله",
        status: PostStatus.PUBLISHED,
        updatedAt: UPDATED_AT,
      },
    ]);
  });
});

describe("listRejectedOwnPosts", () => {
  it("filters by the viewer and the rejected status", async () => {
    await listRejectedOwnPosts(USER_ID);

    expect(postFindManyMock.mock.calls[0]?.[0]?.where).toEqual({
      authorId: USER_ID,
      status: PostStatus.REJECTED,
    });
  });

  it("reads one row past the limit only to learn that more exist", async () => {
    postFindManyMock.mockResolvedValue(
      Array.from({ length: HOME_LIST_LIMIT }, (_, index) => ({
        id: index + 1,
        title: `عنوان ${index + 1}`,
        rejectionReason: null,
      })),
    );

    const result = await listRejectedOwnPosts(USER_ID);

    expect(postFindManyMock.mock.calls[0]?.[0]?.take).toBe(HOME_LIST_LIMIT + 1);
    expect(result.items).toHaveLength(HOME_LIST_LIMIT);
    expect(result.hasMore).toBe(false);
  });

  it("keeps five rows and reports more when a sixth exists", async () => {
    postFindManyMock.mockResolvedValue(
      Array.from({ length: HOME_LIST_LIMIT + 1 }, (_, index) => ({
        id: index + 1,
        title: `عنوان ${index + 1}`,
        rejectionReason: "دلیل رد",
      })),
    );

    const result = await listRejectedOwnPosts(USER_ID);

    expect(result.items.map((item) => item.id)).toEqual([
      "1",
      "2",
      "3",
      "4",
      "5",
    ]);
    expect(result.hasMore).toBe(true);
  });

  it("keeps a post without a reason in the list", async () => {
    postFindManyMock.mockResolvedValue([
      { id: 4, title: "عنوان", rejectionReason: null },
    ]);

    const result = await listRejectedOwnPosts(USER_ID);

    expect(result.items[0]?.rejectionReason).toBeNull();
  });
});
