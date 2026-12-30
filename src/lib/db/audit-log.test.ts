import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getAuditLogs,
  getAuditTargetHref,
} from "@/src/lib/db/audit-log";

type CountArgs = { where?: Record<string, unknown> };
type FindManyArgs = { where?: Record<string, unknown> };

const {
  auditLogCountMock,
  auditLogFindManyMock,
  postFindManyMock,
  commentFindManyMock,
  categoryFindManyMock,
  tagFindManyMock,
  userFindManyMock,
  requirePermissionMock,
} = vi.hoisted(() => ({
  auditLogCountMock: vi.fn<(args: CountArgs) => Promise<number>>(),
  auditLogFindManyMock: vi.fn<(args: FindManyArgs) => Promise<unknown[]>>(),
  postFindManyMock: vi.fn<(args: FindManyArgs) => Promise<unknown[]>>(),
  commentFindManyMock: vi.fn<(args: FindManyArgs) => Promise<unknown[]>>(),
  categoryFindManyMock: vi.fn<(args: FindManyArgs) => Promise<unknown[]>>(),
  tagFindManyMock: vi.fn<(args: FindManyArgs) => Promise<unknown[]>>(),
  userFindManyMock: vi.fn<(args: FindManyArgs) => Promise<unknown[]>>(),
  requirePermissionMock: vi.fn<(permission: unknown) => Promise<unknown>>(),
}));

vi.mock("@/src/lib/db", () => ({
  db: {
    auditLog: {
      count: auditLogCountMock,
      findMany: auditLogFindManyMock,
    },
    post: { findMany: postFindManyMock },
    comment: { findMany: commentFindManyMock },
    category: { findMany: categoryFindManyMock },
    tag: { findMany: tagFindManyMock },
    user: { findMany: userFindManyMock },
  },
}));

vi.mock("@/src/lib/dal", () => ({
  requirePermission: requirePermissionMock,
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

type TestRow = {
  id: number;
  action: string;
  targetType: string;
  targetId: string;
  meta: unknown;
  createdAt: Date;
  actor: null;
};

const ROW: TestRow = {
  id: 7,
  action: "post:update",
  targetType: "post",
  targetId: "12",
  meta: { fromStatus: "DRAFT", toStatus: "PUBLISHED" },
  createdAt: new Date("2026-12-04T10:00:00.000Z"),
  actor: null,
};

type RowOverrides = Partial<TestRow>;

function row(overrides: RowOverrides = {}) {
  return { ...ROW, ...overrides };
}

beforeEach(() => {
  vi.clearAllMocks();
  requirePermissionMock.mockResolvedValue({ user: { id: "admin_1" } });
  auditLogCountMock.mockResolvedValue(1);
  auditLogFindManyMock.mockResolvedValue([ROW]);
  postFindManyMock.mockResolvedValue([]);
  commentFindManyMock.mockResolvedValue([]);
  categoryFindManyMock.mockResolvedValue([]);
  tagFindManyMock.mockResolvedValue([]);
  userFindManyMock.mockResolvedValue([]);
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

  it("returns ISO dates, a fallback target and a deleted actor null", async () => {
    const result = await getAuditLogs({ page: 1 });

    expect(result.items[0]).toEqual({
      id: 7,
      action: "post:update",
      targetType: "post",
      targetId: "12",
      targetName: "—",
      targetHref: null,
      meta: { fromStatus: "DRAFT", toStatus: "PUBLISHED" },
      createdAt: "2026-12-04T10:00:00.000Z",
      actor: null,
    });
  });
});

describe("getAuditLogs target names", () => {
  it("resolves a post name and links its existing page", async () => {
    postFindManyMock.mockResolvedValue([{ id: 12, title: "مقاله‌ی نخست" }]);

    const result = await getAuditLogs({ page: 1 });

    expect(result.items[0]).toMatchObject({
      targetName: "مقاله‌ی نخست",
      targetHref: "/dashboard/admin/posts/12",
    });
    expect(postFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: { in: [12] } },
        select: { id: true, title: true },
      }),
    );
  });

  it("names the settings target and links its page without a query", async () => {
    auditLogFindManyMock.mockResolvedValue([
      row({
        action: "settings:update",
        targetType: "settings",
        targetId: "1",
        meta: null,
      }),
    ]);

    const result = await getAuditLogs({ page: 1 });

    expect(result.items[0]).toMatchObject({
      targetName: "تنظیمات سایت",
      targetHref: "/dashboard/admin/settings",
    });
    expect(postFindManyMock).not.toHaveBeenCalled();
    expect(userFindManyMock).not.toHaveBeenCalled();
  });

  it("batches one query per target type for the whole page", async () => {
    auditLogCountMock.mockResolvedValue(2);
    auditLogFindManyMock.mockResolvedValue([
      row({ id: 1, targetId: "12" }),
      row({ id: 2, targetId: "13" }),
    ]);

    await getAuditLogs({ page: 1 });

    expect(postFindManyMock).toHaveBeenCalledTimes(1);
    expect(postFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: { in: [12, 13] } },
      }),
    );
    expect(commentFindManyMock).not.toHaveBeenCalled();
    expect(userFindManyMock).not.toHaveBeenCalled();
  });

  it("uses the title stored in meta when the post is gone and links nothing", async () => {
    auditLogFindManyMock.mockResolvedValue([
      row({
        action: "post:delete",
        meta: { title: "مقاله‌ی حذف‌شده" },
      }),
    ]);

    const result = await getAuditLogs({ page: 1 });

    expect(result.items[0]).toMatchObject({
      targetName: "مقاله‌ی حذف‌شده",
      targetHref: null,
    });
  });

  it("falls back to a nested name in meta, then to an em dash", async () => {
    auditLogCountMock.mockResolvedValue(2);
    auditLogFindManyMock.mockResolvedValue([
      row({ id: 1, meta: { after: { name: "نام تازه" } } }),
      row({ id: 2, meta: {} }),
    ]);

    const result = await getAuditLogs({ page: 1 });

    expect(result.items[0]).toMatchObject({
      targetName: "نام تازه",
      targetHref: null,
    });
    expect(result.items[1]).toMatchObject({
      targetName: "—",
      targetHref: null,
    });
  });

  it("resolves a user name and links the user page", async () => {
    auditLogFindManyMock.mockResolvedValue([
      row({
        action: "user:ban",
        targetType: "user",
        targetId: "user_1",
        meta: null,
      }),
    ]);
    userFindManyMock.mockResolvedValue([{ id: "user_1", name: "سارا" }]);

    const result = await getAuditLogs({ page: 1 });

    expect(result.items[0]).toMatchObject({
      targetName: "سارا",
      targetHref: "/dashboard/admin/users/user_1",
    });
  });

  it("shows a short plain excerpt for a comment target", async () => {
    const body = `# عنوان\n\n${"متن نمونه ".repeat(30)}`;
    auditLogFindManyMock.mockResolvedValue([
      row({
        action: "comment:delete",
        targetType: "comment",
        targetId: "7",
        meta: null,
      }),
    ]);
    commentFindManyMock.mockResolvedValue([{ id: 7, body }]);

    const result = await getAuditLogs({ page: 1 });
    const targetName = result.items[0]?.targetName ?? "";

    expect(targetName.startsWith("عنوان")).toBe(true);
    expect(targetName.endsWith("…")).toBe(true);
    expect(targetName.length).toBeLessThanOrEqual(60);
    expect(targetName).not.toContain("#");
    expect(result.items[0]?.targetHref).toBe("/dashboard/admin/comments");
  });

  it("resolves category and tag names with their list links", async () => {
    auditLogCountMock.mockResolvedValue(2);
    auditLogFindManyMock.mockResolvedValue([
      row({
        id: 1,
        action: "category:update",
        targetType: "category",
        targetId: "3",
        meta: null,
      }),
      row({
        id: 2,
        action: "tag:update",
        targetType: "tag",
        targetId: "5",
        meta: null,
      }),
    ]);
    categoryFindManyMock.mockResolvedValue([{ id: 3, name: "یادداشت" }]);
    tagFindManyMock.mockResolvedValue([{ id: 5, name: "نوشتن" }]);

    const result = await getAuditLogs({ page: 1 });

    expect(result.items[0]).toMatchObject({
      targetName: "یادداشت",
      targetHref: "/dashboard/admin/categories",
    });
    expect(result.items[1]).toMatchObject({
      targetName: "نوشتن",
      targetHref: "/dashboard/admin/tags",
    });
  });

  it("links nothing for an unknown target type and keeps its stored name", async () => {
    auditLogFindManyMock.mockResolvedValue([
      row({
        action: "legacy:action",
        targetType: "SiteSetting",
        targetId: "1",
        meta: { name: "قدیمی" },
      }),
    ]);

    const result = await getAuditLogs({ page: 1 });

    expect(result.items[0]).toMatchObject({
      targetName: "قدیمی",
      targetHref: null,
    });
    expect(postFindManyMock).not.toHaveBeenCalled();
    expect(userFindManyMock).not.toHaveBeenCalled();
  });

  it("does not query for an invalid id", async () => {
    auditLogFindManyMock.mockResolvedValue([
      row({ targetId: "abc", meta: null }),
    ]);

    const result = await getAuditLogs({ page: 1 });

    expect(result.items[0]).toMatchObject({
      targetName: "—",
      targetHref: null,
    });
    expect(postFindManyMock).not.toHaveBeenCalled();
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
