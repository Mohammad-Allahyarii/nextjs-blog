import { beforeEach, describe, expect, it, vi } from "vitest";

import { ADMIN_STATS_CACHE_TAG } from "@/src/lib/constants/cache-tags.constants";
import {
  fillDailySignups,
  getAdminOverview,
} from "@/src/lib/db/admin-overview";
import { tehranDayOf } from "@/src/lib/utils/tehran-day";

type GroupByArgs = { by?: unknown; where?: unknown };
type CountArgs = { where?: unknown };
type PermissionInput = Record<string, unknown>;

const {
  postGroupByMock,
  postCountMock,
  commentGroupByMock,
  commentCountMock,
  userCountMock,
  auditLogFindManyMock,
  queryRawMock,
  hasPermissionMock,
  cacheTagMock,
  cacheLifeMock,
} = vi.hoisted(() => ({
  postGroupByMock: vi.fn<(args: GroupByArgs) => Promise<unknown[]>>(),
  postCountMock: vi.fn<(args: CountArgs) => Promise<number>>(),
  commentGroupByMock: vi.fn<(args: GroupByArgs) => Promise<unknown[]>>(),
  commentCountMock: vi.fn<(args: CountArgs) => Promise<number>>(),
  userCountMock: vi.fn<(args?: CountArgs) => Promise<number>>(),
  auditLogFindManyMock: vi.fn<(args: unknown) => Promise<unknown[]>>(),
  queryRawMock: vi.fn<(...args: unknown[]) => Promise<unknown[]>>(),
  hasPermissionMock: vi.fn<(permission: PermissionInput) => Promise<boolean>>(),
  cacheTagMock: vi.fn<(tag: string) => void>(),
  cacheLifeMock: vi.fn<(profile: string) => void>(),
}));

vi.mock("next/cache", () => ({
  cacheTag: cacheTagMock,
  cacheLife: cacheLifeMock,
}));

vi.mock("@/src/lib/db", () => ({
  db: {
    post: { groupBy: postGroupByMock, count: postCountMock },
    comment: { groupBy: commentGroupByMock, count: commentCountMock },
    user: { count: userCountMock },
    auditLog: { findMany: auditLogFindManyMock },
    $queryRaw: queryRawMock,
  },
}));

vi.mock("@/src/lib/dal", () => ({
  hasPermission: hasPermissionMock,
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

beforeEach(() => {
  vi.clearAllMocks();
  postGroupByMock.mockResolvedValue([]);
  postCountMock.mockResolvedValue(0);
  commentGroupByMock.mockResolvedValue([]);
  commentCountMock.mockResolvedValue(0);
  userCountMock.mockResolvedValue(0);
  auditLogFindManyMock.mockResolvedValue([]);
  queryRawMock.mockResolvedValue([]);
  hasPermissionMock.mockResolvedValue(false);
});

describe("getAdminOverview", () => {
  it("returns only the comments block for a moderator", async () => {
    hasPermissionMock.mockImplementation(
      async (permission) => "comment" in permission,
    );
    commentGroupByMock.mockResolvedValue([
      { status: "PENDING", _count: { _all: 2 } },
    ]);
    commentCountMock.mockResolvedValue(1);

    const overview = await getAdminOverview();

    expect(overview.comments).toEqual({
      byStatus: { PENDING: 2, APPROVED: 0, REJECTED: 0, SPAM: 0 },
      last7Days: 1,
    });
    expect(overview.posts).toBeNull();
    expect(overview.users).toBeNull();
    expect(overview.recentAudit).toBeNull();

    expect(postGroupByMock).not.toHaveBeenCalled();
    expect(userCountMock).not.toHaveBeenCalled();
    expect(auditLogFindManyMock).not.toHaveBeenCalled();
  });

  it("returns every block for a viewer with every permission", async () => {
    hasPermissionMock.mockResolvedValue(true);

    const overview = await getAdminOverview();

    expect(overview.posts).not.toBeNull();
    expect(overview.comments).not.toBeNull();
    expect(overview.users).not.toBeNull();
    expect(overview.recentAudit).not.toBeNull();
  });

  it("tags each cached block and keeps it for minutes", async () => {
    hasPermissionMock.mockResolvedValue(true);

    await getAdminOverview();

    expect(cacheTagMock).toHaveBeenCalledTimes(4);
    for (const [tag] of cacheTagMock.mock.calls) {
      expect(tag).toBe(ADMIN_STATS_CACHE_TAG);
    }
    expect(cacheLifeMock).toHaveBeenCalledTimes(4);
    for (const [profile] of cacheLifeMock.mock.calls) {
      expect(profile).toBe("minutes");
    }
  });

  it("counts the newest audit rows, newest first", async () => {
    hasPermissionMock.mockResolvedValue(true);
    auditLogFindManyMock.mockResolvedValue([
      {
        id: 9,
        action: "settings:update",
        targetType: "settings",
        targetId: "1",
        meta: {},
        createdAt: new Date("2026-12-04T10:00:00.000Z"),
        actor: { id: "admin_1", name: "مدیر", email: "admin@example.com" },
      },
    ]);

    const overview = await getAdminOverview();

    expect(overview.recentAudit?.[0]?.createdAt).toBe(
      "2026-12-04T10:00:00.000Z",
    );
    expect(auditLogFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 10,
      }),
    );
  });

  it("counts only bans that are still in effect", async () => {
    hasPermissionMock.mockResolvedValue(true);

    await getAdminOverview();

    const bannedCall = userCountMock.mock.calls.find(
      ([args]) => args?.where !== undefined,
    );

    expect(bannedCall?.[0]?.where).toMatchObject({
      banned: true,
      OR: [{ banExpires: null }, { banExpires: { gt: expect.any(Date) } }],
    });
  });

  it("fills the last 30 Tehran days with zeros", async () => {
    hasPermissionMock.mockResolvedValue(true);
    const today = tehranDayOf(new Date());
    queryRawMock.mockResolvedValue([{ day: today, count: BigInt(2) }]);

    const overview = await getAdminOverview();
    const dailySignups = overview.users?.dailySignups ?? [];

    expect(dailySignups).toHaveLength(30);
    expect(dailySignups[29]).toEqual({ day: today, count: 2 });
    expect(
      dailySignups.slice(0, 29).every((point) => point.count === 0),
    ).toBe(true);
  });

  it("excludes soft-deleted comments from the status counts", async () => {
    hasPermissionMock.mockImplementation(
      async (permission) => "comment" in permission,
    );

    await getAdminOverview();

    expect(commentGroupByMock).toHaveBeenCalledWith(
      expect.objectContaining({ where: { deletedAt: null } }),
    );
  });
});

describe("fillDailySignups", () => {
  it("fills the empty days of the daily stats", () => {
    const points = fillDailySignups(
      [{ day: "2026-12-03", count: 2 }],
      3,
      "2026-12-04",
    );

    expect(points).toEqual([
      { day: "2026-12-02", count: 0 },
      { day: "2026-12-03", count: 2 },
      { day: "2026-12-04", count: 0 },
    ]);
  });
});
