import { beforeEach, describe, expect, it, vi } from "vitest";

import { CommentStatus, PostStatus } from "@/src/generated/prisma/enums";
import { COMMENTS_PAGE_SIZE } from "@/src/lib/constants/comments.constants";
import {
  listAuthorComments,
  listRecentAuthorComments,
  paginateAuthorComments,
} from "@/src/lib/db/author-comments";

type CommentQueryArgs = {
  where?: unknown;
  orderBy?: unknown;
  take?: number;
  select?: unknown;
};

const { commentFindManyMock } = vi.hoisted(() => ({
  commentFindManyMock: vi.fn<(args: CommentQueryArgs) => Promise<unknown[]>>(),
}));

vi.mock("@/src/lib/db", () => ({
  db: { comment: { findMany: commentFindManyMock } },
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const USER_ID = "user_1";

const VISIBILITY = {
  status: CommentStatus.APPROVED,
  deletedAt: null,
  authorId: { not: USER_ID },
  post: { authorId: USER_ID, status: PostStatus.PUBLISHED },
};

beforeEach(() => {
  vi.clearAllMocks();
  commentFindManyMock.mockResolvedValue([]);
});

describe("paginateAuthorComments", () => {
  it("returns an empty page when there are no rows", () => {
    const result = paginateAuthorComments([]);
    expect(result).toEqual({ items: [], nextCursor: null });
  });

  it("returns all rows when there are fewer than 21", () => {
    const rows = Array.from({ length: 5 }, (_, index) => ({ id: index + 1 }));
    const result = paginateAuthorComments(rows);
    expect(result.items).toHaveLength(5);
    expect(result.nextCursor).toBeNull();
  });

  it("returns 20 rows with no cursor when there are exactly 20", () => {
    const rows = Array.from({ length: 20 }, (_, index) => ({ id: index + 1 }));
    const result = paginateAuthorComments(rows);
    expect(result.items).toHaveLength(20);
    expect(result.nextCursor).toBeNull();
  });

  it("returns 20 rows and the 20th id as cursor when there are 21", () => {
    const rows = Array.from({ length: 21 }, (_, index) => ({ id: index + 1 }));
    const result = paginateAuthorComments(rows);
    expect(result.items).toHaveLength(20);
    expect(result.nextCursor).toBe(20);
  });
});

describe("author comment queries", () => {
  it("scopes the paged list to the viewer's published posts", async () => {
    await listAuthorComments(USER_ID);

    expect(commentFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: VISIBILITY,
        take: COMMENTS_PAGE_SIZE + 1,
      }),
    );
  });

  it("reads the newest home-page comments with the same rule", async () => {
    await listRecentAuthorComments(USER_ID, 5);

    expect(commentFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: VISIBILITY,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 5,
      }),
    );
  });

  it("selects the author image for the avatar", async () => {
    await listRecentAuthorComments(USER_ID, 5);

    const select = commentFindManyMock.mock.calls[0]?.[0]?.select as {
      author?: { select?: Record<string, boolean> };
    };

    expect(select?.author?.select).toMatchObject({ image: true });
  });

  it("keeps one rule for both queries", async () => {
    await listAuthorComments(USER_ID);
    await listRecentAuthorComments(USER_ID, 5);

    const [paged, recent] = commentFindManyMock.mock.calls;

    expect(recent?.[0]?.where).toEqual(paged?.[0]?.where);
  });

  it("never shows a comment the author wrote on their own post", async () => {
    await listRecentAuthorComments(USER_ID, 5);

    const where = commentFindManyMock.mock.calls[0]?.[0]?.where;

    expect(where).toEqual(VISIBILITY);
    expect(where).not.toHaveProperty("authorId", USER_ID);
  });

  it("returns the rows of the recent list unchanged", async () => {
    const row = {
      id: 9,
      body: "نظر خواننده",
      createdAt: new Date("2026-02-03T04:05:06.000Z"),
      author: {
        id: "user_2",
        name: "سارا",
        firstName: null,
        lastName: null,
        image: null,
      },
      post: { title: "عنوان مقاله", slug: "my-post" },
    };
    commentFindManyMock.mockResolvedValue([row]);

    await expect(listRecentAuthorComments(USER_ID, 5)).resolves.toEqual([row]);
  });
});
