import { beforeEach, describe, expect, it, vi } from "vitest";

import { CommentStatus } from "@/src/generated/prisma/enums";
import { RATE_LIMITS } from "@/src/lib/constants/rate-limit.constants";

type RateLimitResult = { ok: boolean; retryAfterMs: number };

const {
  requirePermissionMock,
  requireActiveUserMock,
  hasPermissionMock,
  getPublishedPostForCommentMock,
  getPostCommentsMock,
  createCommentRowMock,
  checkRateLimitMock,
  getClientIpMock,
  getSiteSettingsMock,
  invalidatePendingCommentsMock,
  softDeleteCommentMock,
  getCommentThreadMock,
  logAuditMock,
  revalidatePathMock,
} = vi.hoisted(() => ({
  requirePermissionMock: vi.fn<() => Promise<{ user: { id: string } }>>(),
  requireActiveUserMock:
    vi.fn<
      (userId: string) => Promise<{ ok: true } | { ok: false; error: "banned" }>
    >(),
  hasPermissionMock: vi.fn<(permissions: unknown) => Promise<boolean>>(),
  getPublishedPostForCommentMock:
    vi.fn<(postId: number) => Promise<unknown>>(),
  getPostCommentsMock:
    vi.fn<
      (input: unknown) => Promise<{ comments: unknown[]; nextCursor: null }>
    >(),
  createCommentRowMock: vi.fn<(input: unknown) => Promise<number>>(),
  checkRateLimitMock:
    vi.fn<(key: string, policy: unknown) => Promise<RateLimitResult>>(),
  getClientIpMock: vi.fn<() => Promise<string | null>>(),
  getSiteSettingsMock:
    vi.fn<() => Promise<{ requireCommentApproval: boolean }>>(),
  invalidatePendingCommentsMock: vi.fn<() => void>(),
  softDeleteCommentMock: vi.fn<(input: unknown) => Promise<unknown>>(),
  getCommentThreadMock: vi.fn<(input: unknown) => Promise<unknown>>(),
  logAuditMock: vi.fn<(input: unknown) => Promise<void>>(),
  revalidatePathMock: vi.fn<(path: string) => void>(),
}));

vi.mock("server-only", () => ({}));

vi.mock("@/src/lib/dal", () => ({
  getSession: vi.fn(),
  hasPermission: hasPermissionMock,
  requireActiveUser: requireActiveUserMock,
  requirePermission: requirePermissionMock,
}));

vi.mock("@/src/lib/db/comments", () => ({
  getPublishedPostForComment: getPublishedPostForCommentMock,
  getApprovedReplyParent: vi.fn(),
  getPostComments: getPostCommentsMock,
  createCommentRow: createCommentRowMock,
  softDeleteComment: softDeleteCommentMock,
  getCommentThread: getCommentThreadMock,
}));

vi.mock("@/src/lib/audit", () => ({
  logAudit: logAuditMock,
}));

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

vi.mock("@/src/lib/db/settings", () => ({
  getSiteSettings: getSiteSettingsMock,
}));

vi.mock("@/src/lib/rate-limit", () => ({
  checkRateLimit: checkRateLimitMock,
  userRateLimitKey: (action: string, userId: string) => `${action}:${userId}`,
  ipRateLimitKey: (action: string, ip: string) => `${action}:ip:${ip}`,
}));

vi.mock("@/src/lib/utils/request-ip", () => ({
  getClientIp: getClientIpMock,
}));

vi.mock("@/src/lib/cache/invalidate", () => ({
  invalidatePendingComments: invalidatePendingCommentsMock,
}));

import {
  createComment,
  deleteComment,
  loadMoreComments,
} from "@/src/app/(site)/blog/actions";

const USER_ID = "user_1";
const POST_ID = 12;
const BODY = "متن نظر";
const IP = "203.0.113.7";
const NEW_COMMENT_ID = 7;
const THREAD = { id: NEW_COMMENT_ID, placeholder: false, replies: [] };

beforeEach(() => {
  vi.clearAllMocks();

  requirePermissionMock.mockResolvedValue({ user: { id: USER_ID } });
  requireActiveUserMock.mockResolvedValue({ ok: true });
  hasPermissionMock.mockResolvedValue(false);
  getPublishedPostForCommentMock.mockResolvedValue({ id: POST_ID });
  getPostCommentsMock.mockResolvedValue({ comments: [], nextCursor: null });
  createCommentRowMock.mockResolvedValue(NEW_COMMENT_ID);
  getCommentThreadMock.mockResolvedValue(THREAD);
  checkRateLimitMock.mockResolvedValue({ ok: true, retryAfterMs: 0 });
  getClientIpMock.mockResolvedValue(IP);
  getSiteSettingsMock.mockResolvedValue({ requireCommentApproval: false });
  softDeleteCommentMock.mockResolvedValue({
    postId: POST_ID,
    previousStatus: CommentStatus.APPROVED,
    rootId: NEW_COMMENT_ID,
  });
});

describe("createComment", () => {
  it("rejects a banned author before it reads the post or writes", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    await expect(createComment({ postId: POST_ID, body: BODY })).resolves.toEqual(
      { ok: false, error: "banned" },
    );

    expect(requireActiveUserMock).toHaveBeenCalledWith(USER_ID);
    expect(getPublishedPostForCommentMock).not.toHaveBeenCalled();
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(createCommentRowMock).not.toHaveBeenCalled();
  });

  it("returns rate_limited without writing once the comment limit is used up", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 60_000 });

    const result = await createComment({ postId: POST_ID, body: BODY });

    expect(result).toEqual({ ok: false, error: "rate_limited" });
    expect(checkRateLimitMock).toHaveBeenCalledWith(
      `comment:create:${USER_ID}`,
      RATE_LIMITS.commentCreate,
    );
    expect(createCommentRowMock).not.toHaveBeenCalled();
    expect(invalidatePendingCommentsMock).not.toHaveBeenCalled();
  });

  it("writes an approved comment for a user under the limit", async () => {
    const result = await createComment({ postId: POST_ID, body: BODY });

    expect(result).toEqual({
      ok: true,
      status: CommentStatus.APPROVED,
      commentId: NEW_COMMENT_ID,
      thread: THREAD,
    });
    expect(getCommentThreadMock).toHaveBeenCalledWith({
      commentId: NEW_COMMENT_ID,
      viewerId: USER_ID,
    });
    expect(createCommentRowMock).toHaveBeenCalledWith({
      postId: POST_ID,
      authorId: USER_ID,
      body: BODY,
      parent: null,
      status: CommentStatus.APPROVED,
    });
    expect(invalidatePendingCommentsMock).not.toHaveBeenCalled();
  });

  it("queues a pending comment for approval and refreshes the queue", async () => {
    getSiteSettingsMock.mockResolvedValue({ requireCommentApproval: true });

    const result = await createComment({ postId: POST_ID, body: BODY });

    expect(result).toEqual({
      ok: true,
      status: CommentStatus.PENDING,
      commentId: NEW_COMMENT_ID,
      thread: THREAD,
    });
    expect(createCommentRowMock).toHaveBeenCalledWith(
      expect.objectContaining({ status: CommentStatus.PENDING }),
    );
    expect(invalidatePendingCommentsMock).toHaveBeenCalledTimes(1);
  });
});

describe("deleteComment", () => {
  const COMMENT_ID = NEW_COMMENT_ID;

  it("rejects a banned author before it deletes anything", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    await expect(deleteComment({ commentId: COMMENT_ID })).resolves.toEqual({
      ok: false,
      error: "banned",
    });

    expect(softDeleteCommentMock).not.toHaveBeenCalled();
    expect(logAuditMock).not.toHaveBeenCalled();
  });

  it("rejects an id that is not a positive integer", async () => {
    await expect(deleteComment({ commentId: "7" })).resolves.toEqual({
      ok: false,
      error: "validation",
    });

    expect(softDeleteCommentMock).not.toHaveBeenCalled();
  });

  it("returns rate_limited without deleting once the limit is used up", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 60_000 });

    await expect(deleteComment({ commentId: COMMENT_ID })).resolves.toEqual({
      ok: false,
      error: "rate_limited",
    });

    expect(softDeleteCommentMock).not.toHaveBeenCalled();
  });

  it("reports not_found when the comment belongs to another author", async () => {
    softDeleteCommentMock.mockResolvedValue(null);

    await expect(deleteComment({ commentId: COMMENT_ID })).resolves.toEqual({
      ok: false,
      error: "not_found",
    });

    expect(logAuditMock).not.toHaveBeenCalled();
    expect(invalidatePendingCommentsMock).not.toHaveBeenCalled();
  });

  it("soft deletes the author's own comment and records it", async () => {
    await expect(deleteComment({ commentId: COMMENT_ID })).resolves.toEqual({
      ok: true,
      rootId: NEW_COMMENT_ID,
      thread: THREAD,
    });
    expect(getCommentThreadMock).toHaveBeenCalledWith({
      commentId: COMMENT_ID,
      viewerId: USER_ID,
    });

    expect(softDeleteCommentMock).toHaveBeenCalledWith({
      commentId: COMMENT_ID,
      actorId: USER_ID,
      canModerate: false,
    });
    expect(logAuditMock).toHaveBeenCalledWith({
      actorId: USER_ID,
      action: "comment:delete",
      targetType: "comment",
      targetId: String(COMMENT_ID),
      meta: { postId: POST_ID, previousStatus: CommentStatus.APPROVED },
    });
    expect(invalidatePendingCommentsMock).toHaveBeenCalledTimes(1);
    expect(revalidatePathMock).toHaveBeenCalledWith("/dashboard/admin/comments");
  });

  it("lets a moderator delete any comment", async () => {
    hasPermissionMock.mockResolvedValue(true);

    await expect(deleteComment({ commentId: COMMENT_ID })).resolves.toEqual({
      ok: true,
      rootId: NEW_COMMENT_ID,
      thread: THREAD,
    });

    expect(softDeleteCommentMock).toHaveBeenCalledWith({
      commentId: COMMENT_ID,
      actorId: USER_ID,
      canModerate: true,
    });
  });
});

describe("loadMoreComments", () => {
  it("limits the public read by address and returns rate_limited", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 60_000 });

    const result = await loadMoreComments({ postId: POST_ID });

    expect(result).toEqual({ ok: false, error: "rate_limited" });
    expect(checkRateLimitMock).toHaveBeenCalledWith(
      `comments:page:ip:${IP}`,
      RATE_LIMITS.commentsPage,
    );
    expect(getPostCommentsMock).not.toHaveBeenCalled();
  });

  it("reads the page when the address is under the limit", async () => {
    const result = await loadMoreComments({ postId: POST_ID });

    expect(result).toEqual({ ok: true, comments: [], nextCursor: null });
    expect(getPostCommentsMock).toHaveBeenCalledWith({
      postId: POST_ID,
      cursor: null,
      viewerId: null,
    });
  });

  it("does not limit a request that carries no address", async () => {
    getClientIpMock.mockResolvedValue(null);

    const result = await loadMoreComments({ postId: POST_ID });

    expect(result).toEqual({ ok: true, comments: [], nextCursor: null });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
  });
});
