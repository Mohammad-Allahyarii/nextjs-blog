import { beforeEach, describe, expect, it, vi } from "vitest";

import { CommentStatus } from "@/src/generated/prisma/enums";

type Row = {
  id: number;
  body: string;
  status: CommentStatus;
  postId: number;
  authorId: string;
  parentId: number | null;
  rootId: number | null;
  depth: number;
  deletedAt: Date | null;
  createdAt: Date;
  author: {
    id: string;
    name: string;
    firstName: string | null;
    lastName: string | null;
    image: string | null;
  };
};

const {
  findManyMock,
  findFirstMock,
  updateManyMock,
  hasPermissionMock,
} = vi.hoisted(() => ({
  findManyMock: vi.fn<() => Promise<Row[]>>(),
  findFirstMock: vi.fn<() => Promise<unknown>>(),
  updateManyMock: vi.fn<() => Promise<{ count: number }>>(),
  hasPermissionMock: vi.fn<(permissions: unknown) => Promise<boolean>>(),
}));

vi.mock("server-only", () => ({}));

vi.mock("@/src/lib/dal", () => ({
  hasPermission: hasPermissionMock,
}));

vi.mock("@/src/lib/db", () => ({
  db: {
    comment: {
      findMany: findManyMock,
      findFirst: findFirstMock,
      updateMany: updateManyMock,
    },
  },
}));

vi.mock("@/src/lib/db/notifications", () => ({
  notifyCommentApproved: vi.fn(),
}));

vi.mock("@/src/lib/db/public-posts", () => ({
  publishedPostWhere: {},
}));

import {
  getCommentThread,
  getPostComments,
  softDeleteComment,
} from "@/src/lib/db/comments";

const POST_ID = 12;
const AUTHOR_ID = "user_author";
const OTHER_ID = "user_other";

// One second apart per id, so the chronological order is easy to read.
const at = (id: number): Date => new Date(Date.UTC(2026, 0, 1, 0, 0, id));

const row = (overrides: Partial<Row> & { id: number }): Row => ({
  body: `body-${overrides.id}`,
  status: CommentStatus.APPROVED,
  postId: POST_ID,
  authorId: AUTHOR_ID,
  parentId: null,
  rootId: null,
  depth: 0,
  deletedAt: null,
  createdAt: at(overrides.id),
  author: {
    id: AUTHOR_ID,
    name: "author",
    firstName: "Ali",
    lastName: "Rezaei",
    image: null,
  },
  ...overrides,
});

const deleted = (overrides: Partial<Row> & { id: number }): Row =>
  row({ ...overrides, deletedAt: at(overrides.id) });

// The first query returns the roots, the second the whole thread.
const read = (roots: Row[], thread: Row[]) => {
  findManyMock.mockResolvedValueOnce(roots).mockResolvedValueOnce(thread);
};

beforeEach(() => {
  vi.clearAllMocks();
  hasPermissionMock.mockResolvedValue(false);
});

describe("getPostComments", () => {
  it("flattens every descendant of a root into one list, oldest first", async () => {
    read(
      [row({ id: 1 })],
      [
        row({ id: 1 }),
        row({ id: 2, parentId: 1, rootId: 1, depth: 1 }),
        row({ id: 3, parentId: 2, rootId: 1, depth: 2 }),
        row({ id: 4, parentId: 1, rootId: 1, depth: 1 }),
      ],
    );

    const page = await getPostComments({ postId: POST_ID });

    expect(page.comments).toHaveLength(1);
    expect(page.comments[0]?.replies.map((reply) => reply.id)).toEqual([
      2, 3, 4,
    ]);
  });

  it("keeps a hidden comment as a placeholder only while it has a visible reply", async () => {
    read(
      [row({ id: 1 })],
      [
        row({ id: 1 }),
        deleted({ id: 2, parentId: 1, rootId: 1, depth: 1 }),
        row({ id: 3, parentId: 2, rootId: 1, depth: 2 }),
        deleted({ id: 4, parentId: 1, rootId: 1, depth: 1 }),
      ],
    );

    const page = await getPostComments({ postId: POST_ID });
    const replies = page.comments[0]?.replies ?? [];

    expect(replies.map((reply) => reply.id)).toEqual([2, 3]);
    expect(replies[0]).toEqual({ id: 2, placeholder: true });
  });

  it("drops a hidden root that has no visible reply", async () => {
    read([deleted({ id: 1 })], [deleted({ id: 1 })]);

    const page = await getPostComments({ postId: POST_ID });

    expect(page.comments).toEqual([]);
  });

  it("keeps a hidden root as a placeholder when a reply is visible", async () => {
    read(
      [deleted({ id: 1 })],
      [deleted({ id: 1 }), row({ id: 2, parentId: 1, rootId: 1, depth: 1 })],
    );

    const page = await getPostComments({ postId: POST_ID });

    expect(page.comments).toHaveLength(1);
    expect(page.comments[0]).toMatchObject({ id: 1, placeholder: true });
    expect(page.comments[0]?.replies.map((reply) => reply.id)).toEqual([2]);
  });

  it("sets replyTo from the parent at any depth", async () => {
    read(
      [row({ id: 1 })],
      [
        row({ id: 1 }),
        row({ id: 2, parentId: 1, rootId: 1, depth: 1 }),
        row({ id: 3, parentId: 2, rootId: 1, depth: 2 }),
      ],
    );

    const page = await getPostComments({ postId: POST_ID });
    const replies = page.comments[0]?.replies ?? [];

    expect(replies[0]).toMatchObject({
      replyTo: { commentId: 1, name: "Ali Rezaei" },
    });
    expect(replies[1]).toMatchObject({
      replyTo: { commentId: 2, name: "Ali Rezaei" },
    });
  });

  it("never leaks the name of a hidden parent", async () => {
    read(
      [row({ id: 1 })],
      [
        row({ id: 1 }),
        deleted({ id: 2, parentId: 1, rootId: 1, depth: 1 }),
        row({ id: 3, parentId: 2, rootId: 1, depth: 2 }),
      ],
    );

    const page = await getPostComments({ postId: POST_ID });
    const replies = page.comments[0]?.replies ?? [];

    expect(replies[1]).toMatchObject({ id: 3, replyTo: null });
  });

  it("marks canDelete for the author, for a moderator and for nobody else", async () => {
    const thread = [row({ id: 1 }), row({ id: 2, parentId: 1, rootId: 1 })];

    read([row({ id: 1 })], thread);
    const own = await getPostComments({
      postId: POST_ID,
      viewerId: AUTHOR_ID,
    });
    expect(own.comments[0]).toMatchObject({ canDelete: true });
    expect(own.comments[0]?.replies[0]).toMatchObject({ canDelete: true });

    read([row({ id: 1 })], thread);
    const other = await getPostComments({
      postId: POST_ID,
      viewerId: OTHER_ID,
    });
    expect(other.comments[0]).toMatchObject({ canDelete: false });

    hasPermissionMock.mockResolvedValue(true);
    read([row({ id: 1 })], thread);
    const moderator = await getPostComments({
      postId: POST_ID,
      viewerId: OTHER_ID,
    });
    expect(moderator.comments[0]).toMatchObject({ canDelete: true });

    hasPermissionMock.mockResolvedValue(false);
    read([row({ id: 1 })], thread);
    const guest = await getPostComments({ postId: POST_ID });
    expect(guest.comments[0]).toMatchObject({ canDelete: false });
  });

  it("never sends the author id to the client", async () => {
    read(
      [row({ id: 1 })],
      [row({ id: 1 }), row({ id: 2, parentId: 1, rootId: 1 })],
    );

    const page = await getPostComments({ postId: POST_ID, viewerId: AUTHOR_ID });

    expect(page.comments[0]).not.toHaveProperty("authorId");
    expect(page.comments[0]?.replies[0]).not.toHaveProperty("authorId");
  });
});

describe("getCommentThread", () => {
  it("resolves the whole thread from a reply, in one list", async () => {
    findFirstMock.mockResolvedValue({ id: 3, rootId: 1 });
    findManyMock.mockResolvedValue([
      row({ id: 1 }),
      row({ id: 2, parentId: 1, rootId: 1, depth: 1 }),
      row({ id: 3, parentId: 2, rootId: 1, depth: 2 }),
    ]);

    const thread = await getCommentThread({ commentId: 3, viewerId: null });

    expect(thread).toMatchObject({ id: 1, placeholder: false });
    expect(thread?.replies.map((reply) => reply.id)).toEqual([2, 3]);
  });

  it("answers null when the comment no longer exists", async () => {
    findFirstMock.mockResolvedValue(null);

    await expect(
      getCommentThread({ commentId: 9, viewerId: null }),
    ).resolves.toBeNull();
    expect(findManyMock).not.toHaveBeenCalled();
  });

  it("keeps the visibility rules: another author's pending reply stays hidden", async () => {
    findFirstMock.mockResolvedValue({ id: 1, rootId: null });
    findManyMock.mockResolvedValue([
      row({ id: 1 }),
      row({
        id: 2,
        parentId: 1,
        rootId: 1,
        depth: 1,
        status: CommentStatus.PENDING,
        authorId: OTHER_ID,
      }),
    ]);

    const thread = await getCommentThread({
      commentId: 1,
      viewerId: AUTHOR_ID,
    });

    expect(thread?.replies).toEqual([]);
  });

  it("keeps a deleted root as a placeholder for its visible reply", async () => {
    findFirstMock.mockResolvedValue({ id: 2, rootId: 1 });
    findManyMock.mockResolvedValue([
      deleted({ id: 1 }),
      row({ id: 2, parentId: 1, rootId: 1, depth: 1 }),
    ]);

    const thread = await getCommentThread({ commentId: 2, viewerId: null });

    expect(thread).toMatchObject({ id: 1, placeholder: true });
    expect(thread?.replies.map((reply) => reply.id)).toEqual([2]);
  });
});

describe("softDeleteComment", () => {
  it("scopes the delete to the author when the actor cannot moderate", async () => {
    findFirstMock.mockResolvedValue({
      id: 5,
      postId: POST_ID,
      status: CommentStatus.APPROVED,
    });
    updateManyMock.mockResolvedValue({ count: 1 });

    const outcome = await softDeleteComment({
      commentId: 5,
      actorId: OTHER_ID,
      canModerate: false,
    });

    expect(findFirstMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 5, deletedAt: null, authorId: OTHER_ID },
      }),
    );
    expect(updateManyMock).toHaveBeenCalledWith({
      where: { id: 5, deletedAt: null },
      data: { deletedAt: expect.any(Date) },
    });
    expect(outcome).toEqual({
      postId: POST_ID,
      previousStatus: CommentStatus.APPROVED,
      rootId: 5,
    });
  });

  it("skips the ownership clause for a moderator", async () => {
    findFirstMock.mockResolvedValue({
      id: 5,
      postId: POST_ID,
      status: CommentStatus.PENDING,
    });
    updateManyMock.mockResolvedValue({ count: 1 });

    await softDeleteComment({
      commentId: 5,
      actorId: OTHER_ID,
      canModerate: true,
    });

    expect(findFirstMock).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 5, deletedAt: null } }),
    );
  });

  it("answers with the thread root, so the client knows what to remove", async () => {
    findFirstMock.mockResolvedValue({
      id: 5,
      postId: POST_ID,
      status: CommentStatus.APPROVED,
      rootId: 1,
    });
    updateManyMock.mockResolvedValue({ count: 1 });

    const outcome = await softDeleteComment({
      commentId: 5,
      actorId: AUTHOR_ID,
      canModerate: false,
    });

    expect(outcome).toEqual({
      postId: POST_ID,
      previousStatus: CommentStatus.APPROVED,
      rootId: 1,
    });
  });

  it("returns null when the comment is already deleted or not owned", async () => {
    findFirstMock.mockResolvedValue(null);

    await expect(
      softDeleteComment({
        commentId: 5,
        actorId: OTHER_ID,
        canModerate: false,
      }),
    ).resolves.toBeNull();
    expect(updateManyMock).not.toHaveBeenCalled();
  });

  it("returns null when the update matched no row", async () => {
    findFirstMock.mockResolvedValue({
      id: 5,
      postId: POST_ID,
      status: CommentStatus.APPROVED,
    });
    updateManyMock.mockResolvedValue({ count: 0 });

    await expect(
      softDeleteComment({
        commentId: 5,
        actorId: AUTHOR_ID,
        canModerate: false,
      }),
    ).resolves.toBeNull();
  });
});
