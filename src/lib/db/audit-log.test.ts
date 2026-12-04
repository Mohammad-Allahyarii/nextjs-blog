import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getAuditLogs,
  getAuditTargetHref,
} from "@/src/lib/db/audit-log";

type CountArgs = { where?: Record<string, unknown> };
type FindManyArgs = { where?: Record<string, unknown> };

const { auditLogCountMock, auditLogFindManyMock, requirePermissionMock } =
  vi.hoisted(() => ({
    auditLogCountMock: vi.fn<(args: CountArgs) => Promise<number>>(),
    auditLogFindManyMock: vi.fn<(args: FindManyArgs) => Promise<unknown[]>>(),
    requirePermissionMock: vi.fn<(permission: unknown) => Promise<unknown>>(),
  }));

vi.mock("@/src/lib/db", () => ({
  db: {
    auditLog: {
      count: auditLogCountMock,
      findMany: auditLogFindManyMock,
    },
  },
}));

vi.mock("@/src/lib/dal", () => ({
  requirePermission: requirePermissionMock,
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const ROW = {
  id: 7,
  action: "post:update",
  targetType: "post",
  targetId: "12",
  meta: { fromStatus: "DRAFT", toStatus: "PUBLISHED" },
  createdAt: new Date("2026-12-04T10:00:00.000Z"),
  actor: null,
};

beforeEach(() => {
  vi.clearAllMocks();
  requirePermissionMock.mockResolvedValue({ user: { id: "admin_1" } });
  auditLogCountMock.mockResolvedValue(1);
  auditLogFindManyMock.mockResolvedValue([ROW]);
});

describe("getAuditLogs", () => {
  it("checks auditLog:read before reading any row", async () => {
    await getAuditLogs({ page: 1 });

    expect(requirePermissionMock).toHaveBeenCalledWith({
      auditLog: ["read"],
    });
    expect(auditLogFindManyMock).toHaveBeenCalledTimes(1);
  });

  it("is rejected for a user without auditLog:read", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(getAuditLogs({ page: 1 })).rejects.toThrow("NEXT_REDIRECT");

    expect(auditLogCountMock).not.toHaveBeenCalled();
    expect(auditLogFindManyMock).not.toHaveBeenCalled();
  });

  it("maps every filter into the same where", async () => {
    await getAuditLogs({
      page: 1,
      actor: "user_1",
      action: "post:update",
      targetType: "post",
      targetId: "12",
    });

    const where = {
      actorId: "user_1",
      action: "post:update",
      targetType: "post",
      targetId: "12",
    };

    expect(auditLogCountMock.mock.calls[0]?.[0]?.where).toEqual(where);
    expect(auditLogFindManyMock.mock.calls[0]?.[0]?.where).toEqual(where);
  });

  it("omits the filters that were not given", async () => {
    await getAuditLogs({ page: 1 });

    expect(auditLogFindManyMock.mock.calls[0]?.[0]?.where).toEqual({});
  });

  it("reads a Tehran day from its start to its end", async () => {
    await getAuditLogs({
      page: 1,
      from: "2026-12-03",
      to: "2026-12-04",
    });

    expect(auditLogFindManyMock.mock.calls[0]?.[0]?.where?.createdAt).toEqual({
      gte: new Date("2026-12-02T20:30:00.000Z"),
      lte: new Date("2026-12-04T20:29:59.999Z"),
    });
  });

  it("orders newest first and clamps an out-of-range page", async () => {
    auditLogCountMock.mockResolvedValue(120);

    const result = await getAuditLogs({ page: 9 });

    expect(result).toMatchObject({ total: 120, page: 3, pageCount: 3 });
    expect(auditLogFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: 100,
        take: 50,
      }),
    );
  });

  it("reports one page when the log is empty", async () => {
    auditLogCountMock.mockResolvedValue(0);
    auditLogFindManyMock.mockResolvedValue([]);

    await expect(getAuditLogs({ page: 4 })).resolves.toEqual({
      items: [],
      total: 0,
      page: 1,
      pageCount: 1,
    });
    expect(auditLogFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0 }),
    );
  });

  it("returns ISO dates and keeps a deleted actor null", async () => {
    const result = await getAuditLogs({ page: 1 });

    expect(result.items[0]).toEqual({
      id: 7,
      action: "post:update",
      targetType: "post",
      targetId: "12",
      meta: { fromStatus: "DRAFT", toStatus: "PUBLISHED" },
      createdAt: "2026-12-04T10:00:00.000Z",
      actor: null,
    });
  });
});

describe("getAuditTargetHref", () => {
  it("maps every target type to an existing internal route", () => {
    expect(getAuditTargetHref("post", "12")).toBe("/dashboard/admin/posts/12");
    expect(getAuditTargetHref("user", "user_1")).toBe(
      "/dashboard/admin/users/user_1",
    );
    expect(getAuditTargetHref("comment", "7")).toBe(
      "/dashboard/admin/comments",
    );
    expect(getAuditTargetHref("category", "3")).toBe(
      "/dashboard/admin/categories",
    );
    expect(getAuditTargetHref("tag", "5")).toBe("/dashboard/admin/tags");
    expect(getAuditTargetHref("settings", "1")).toBe(
      "/dashboard/admin/settings",
    );
  });

  it("returns null for an unknown target type", () => {
    expect(getAuditTargetHref("SiteSetting", "1")).toBeNull();
    expect(getAuditTargetHref("", "1")).toBeNull();
  });

  it("returns null for an invalid target id", () => {
    expect(getAuditTargetHref("post", "abc")).toBeNull();
    expect(getAuditTargetHref("post", "0")).toBeNull();
    expect(getAuditTargetHref("post", "12/../users")).toBeNull();
    expect(getAuditTargetHref("user", "../../auth")).toBeNull();
    expect(getAuditTargetHref("user", "")).toBeNull();
    expect(getAuditTargetHref("tag", "a".repeat(101))).toBeNull();
  });

  it("never returns an absolute URL or a path outside the dashboard", () => {
    const cases: [string, string][] = [
      ["post", "12"],
      ["user", "user_1"],
      ["comment", "7"],
      ["category", "3"],
      ["tag", "5"],
      ["settings", "1"],
    ];

    for (const [targetType, targetId] of cases) {
      const href = getAuditTargetHref(targetType, targetId);

      expect(href).toMatch(/^\/dashboard\//);
      expect(href).not.toContain("..");
      expect(href).not.toContain("//");
    }
  });
});
