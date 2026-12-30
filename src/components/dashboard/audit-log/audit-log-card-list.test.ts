import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import AuditLogCardList from "@/src/components/dashboard/audit-log/audit-log-card-list";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";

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
    action: "post:update",
    targetType: "post",
    targetId: "12",
    targetName: "مقاله‌ی نخست",
    targetHref: "/dashboard/admin/posts/12",
    meta: { fromStatus: "DRAFT", toStatus: "PUBLISHED" },
    createdAt: "2026-12-04T10:00:00.000Z",
    actor: {
      id: "user_1",
      name: "سارا",
      email: "sara@example.com",
      role: "editor",
      image: null,
    },
    ...overrides,
  };
}

describe("AuditLogCardList", () => {
  it("renders the Persian role label, linked target and Persian details", () => {
    const html = renderToStaticMarkup(
      createElement(AuditLogCardList, { items: [item()] }),
    );

    expect(html).toContain("ویراستار");
    expect(html).not.toContain(">editor<");
    expect(html).toContain('href="/dashboard/admin/posts/12"');
    expect(html).toContain("مقاله‌ی نخست");
    expect(html).toContain("وضعیت قبلی: پیش‌نویس");
    expect(html).not.toContain("fromStatus");
  });

  it("renders an unknown role and an unlinked target safely", () => {
    const html = renderToStaticMarkup(
      createElement(AuditLogCardList, {
        items: [
          item({
            targetName: "—",
            targetHref: null,
            meta: { note: "ok" },
            actor: {
              id: "user_1",
              name: "سارا",
              email: "sara@example.com",
              role: "ghost",
              image: null,
            },
          }),
        ],
      }),
    );

    expect(html).toContain("نقش نامشخص");
    expect(html).toContain("جزئیات نامشخص: ok");
    expect(html).not.toContain('href="/dashboard/admin/posts/12"');
  });
});
