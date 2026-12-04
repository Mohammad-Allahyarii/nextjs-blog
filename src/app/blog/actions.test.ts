import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  requirePermissionMock,
  requireActiveUserMock,
  hasPermissionMock,
  getPublishedPostForCommentMock,
  createCommentRowMock,
  checkCommentRateLimitMock,
  getSiteSettingsMock,
  invalidatePendingCommentsMock,
} = vi.hoisted(() => ({
  requirePermissionMock: vi.fn<() => Promise<{ user: { id: string } }>>(),
  requireActiveUserMock:
    vi.fn<(userId: string) => Promise<{ ok: true } | { ok: false; error: "banned" }>>(),
  hasPermissionMock: vi.fn<(permissions: unknown) => Promise<boolean>>(),
  getPublishedPostForCommentMock: vi.fn<() => Promise<unknown>>(),
  createCommentRowMock: vi.fn<(input: unknown) => Promise<void>>(),
  checkCommentRateLimitMock: vi.fn<() => Promise<unknown>>(),
  getSiteSettingsMock: vi.fn<() => Promise<unknown>>(),
  invalidatePendingCommentsMock: vi.fn<() => void>(),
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
  getPostComments: vi.fn(),
  createCommentRow: createCommentRowMock,
}));

vi.mock("@/src/lib/db/settings", () => ({
  getSiteSettings: getSiteSettingsMock,
}));

vi.mock("@/src/lib/comment-rate-limit", () => ({
  checkCommentRateLimit: checkCommentRateLimitMock,
}));

vi.mock("@/src/lib/cache/invalidate", () => ({
  invalidatePendingComments: invalidatePendingCommentsMock,
}));

import { createComment } from "@/src/app/blog/actions";

beforeEach(() => {
  vi.clearAllMocks();

  requirePermissionMock.mockResolvedValue({ user: { id: "user_1" } });
  requireActiveUserMock.mockResolvedValue({ ok: true });
});

describe("createComment", () => {
  it("rejects a banned author before it reads the post or writes", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    await expect(
      createComment({ postId: "12", body: "متن نظر" }),
    ).resolves.toEqual({ ok: false, error: "banned" });

    expect(requireActiveUserMock).toHaveBeenCalledWith("user_1");
    expect(getPublishedPostForCommentMock).not.toHaveBeenCalled();
    expect(checkCommentRateLimitMock).not.toHaveBeenCalled();
    expect(createCommentRowMock).not.toHaveBeenCalled();
  });
});
