import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import AuditLogTable from "@/src/components/dashboard/audit-log/audit-log-table";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";

// The marker package throws outside the react-server condition, and the data
// layer behind getAuditTargetHref must never build a client in a test.
vi.mock("server-only", () => ({}));
vi.mock("@/src/lib/db", () => ({ db: {} }));
vi.mock("@/src/lib/dal", () => ({ requirePermission: vi.fn() }));
vi.mock("next/link", async () => {
  const { createElement: h } = await import("react");

  return {
    default: ({ href, children }: { href: string; children?: ReactNode }) =>
      h("a", { href }, children),
  };
});

function item(overrides: Partial<AuditLogListItem> = {}): AuditLogListItem {
  return {
    id: 1,
    action: "post:takedown",
    targetType: "post",
    targetId: "12",
    targetName: "مقاله‌ی نخست",
    targetHref: "/dashboard/admin/posts/12",
    meta: null,
    createdAt: "2026-12-04T10:00:00.000Z",
    actor: { id: "user_1", name: "سارا", email: "sara@example.com", role: "admin", image: null },
    ...overrides,
  };
}

function render(items: AuditLogListItem[]): string {
  return renderToStaticMarkup(
    createElement(AuditLogTable, {
      items,
    }),
  );
}

describe("AuditLogTable", () => {
  it("renders the actor role as a Persian label in muted text", () => {
    const html = render([item()]);
    expect(html).toContain("س");
    expect(html).toContain("نویسنده / مدیر سامانه");
    expect(html).not.toContain(">admin<");
  });

  it("renders an unknown actor role with the generic Persian label", () => {
    const html = render([
      item({
        actor: { id: "user_1", name: "سارا", email: "sara@example.com", role: "مدیر", image: null },
      }),
    ]);
    expect(html).toContain("نقش نامشخص");
    expect(html).not.toContain("مدیر<");
  });

  it("renders actor as nameless when actor is null", () => {
    const html = render([item({ actor: null })]);
    expect(html).toContain("ناشناس");
  });

  it("renders the actor image through the shared avatar", () => {
    const image = "https://lh3.googleusercontent.com/a/photo";
    const html = render([
      item({
        actor: {
          id: "user_1",
          name: "سارا",
          email: "sara@example.com",
          role: "admin",
          image,
        },
      }),
    ]);

    expect(html).toContain(`src="${image}"`);
    expect(html).toMatch(/referrerPolicy="no-referrer"/i);
  });

  it("renders action chip with correct tone for destructive action", () => {
    const html = render([item({ action: "post:takedown" })]);
    expect(html).toContain("برداشتن مقاله");
    expect(html).toContain("bg-danger-soft");
  });

  it("renders action chip with correct tone for role change (warning dot)", () => {
    const html = render([item({ action: "user:set-role" })]);
    expect(html).toContain("تغییر نقش");
    expect(html).toContain("bg-warning");
  });

  it("renders action chip with neutral tone for other actions", () => {
    const html = render([item({ action: "post:approve" })]);
    expect(html).toContain("تأیید مقاله");
    expect(html).toContain("bg-primary-soft");
  });

  it("links the target name when a management page exists", () => {
    const html = render([item()]);
    expect(html).toContain('href="/dashboard/admin/posts/12"');
    expect(html).toContain("مقاله‌ی نخست");
  });

  it("renders the target name as plain text without a link", () => {
    const html = render([
      item({
        action: "post:delete",
        targetName: "مقاله‌ی حذف‌شده",
        targetHref: null,
      }),
    ]);
    expect(html).toContain("مقاله‌ی حذف‌شده");
    expect(html).not.toContain('href="/dashboard/admin/posts/12"');
  });

  it("renders Persian detail keys and values", () => {
    const html = render([
      item({
        action: "post:update",
        meta: { fromStatus: "DRAFT", toStatus: "PUBLISHED" },
      }),
    ]);
    expect(html).toContain("وضعیت قبلی: پیش‌نویس");
    expect(html).toContain("وضعیت جدید: منتشرشده");
    expect(html).not.toContain("fromStatus");
  });

  it("renders time in Persian digits", () => {
    const html = render([item()]);
    expect(html).toContain("۱۳:۳۰");
  });

  it("does not expose actor email in table cell", () => {
    const html = render([item()]);
    expect(html).not.toContain("sara@example.com");
  });
});
