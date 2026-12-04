import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import AuditLogTable from "@/src/components/dashboard/audit-log/audit-log-table";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";
import { auditLogSearchSchema } from "@/src/lib/validations/audit-log.schema";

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
    meta: null,
    createdAt: "2026-12-04T10:00:00.000Z",
    actor: { id: "user_1", name: "سارا", email: "sara@example.com" },
    ...overrides,
  };
}

function render(items: AuditLogListItem[]): string {
  return renderToStaticMarkup(
    createElement(AuditLogTable, {
      items,
      params: auditLogSearchSchema.parse({}),
    }),
  );
}

describe("AuditLogTable", () => {
  it("links the target only through getAuditTargetHref", () => {
    const posts = render([item({ targetType: "post", targetId: "12" })]);
    const settings = render([item({ targetType: "settings", targetId: "1" })]);

    expect(posts).toContain('href="/dashboard/admin/posts/12"');
    expect(settings).toContain('href="/dashboard/admin/settings"');
  });

  it("builds no target link from an id that is not a route id", () => {
    const html = render([item({ targetId: "post/12?x=1" })]);

    expect(html).not.toContain('href="/dashboard/admin/posts/');
  });

  it("links the actor to the actor filter and keeps it out of the target", () => {
    const html = render([item()]);

    expect(html).toContain('href="?actor=user_1"');
    expect(html).toContain("sara@example.com");
  });

  it("shows نامشخص without a link when the actor was deleted", () => {
    const html = render([item({ actor: null })]);

    expect(html).toContain("نامشخص");
    expect(html).not.toContain("?actor=");
  });

  it("offers a link that filters on the same target", () => {
    const html = render([item({ targetType: "tag", targetId: "7" })]);

    expect(html).toContain("فیلتر این هدف");
    expect(html).toContain("targetType=tag");
    expect(html).toContain("targetId=7");
  });

  it("renders a destructive action with the danger tokens", () => {
    const html = render([item({ action: "post:takedown" })]);

    expect(html).toContain("برداشتن مقاله");
    expect(html).toContain("bg-danger-soft");
  });

  it("renders the other actions with the neutral tokens", () => {
    const html = render([item({ action: "post:approve" })]);

    expect(html).toContain("تأیید مقاله");
    expect(html).toContain("bg-surface-muted");
    expect(html).not.toContain("bg-danger-soft");
  });
});
