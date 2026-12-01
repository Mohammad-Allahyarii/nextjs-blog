import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import StaffPostsList from "@/src/components/dashboard/posts/review/staff-posts-list";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import type { StaffPostListItem } from "@/src/lib/types/post-review.types";

vi.mock("next/link", async () => {
  const { createElement: h } = await import("react");

  return {
    default: ({ href, children }: { href: string; children?: ReactNode }) =>
      h("a", { href }, children),
  };
});

const UPDATED_AT = new Date("2026-02-03T04:05:06.000Z");

function item(
  id: number,
  status: PostStatus,
  overrides: Partial<StaffPostListItem> = {},
): StaffPostListItem {
  return {
    id,
    title: `عنوان ${id}`,
    slug: `slug-${id}`,
    status,
    updatedAt: UPDATED_AT,
    authorName: `نویسنده ${id}`,
    ...overrides,
  };
}

const ITEMS: StaffPostListItem[] = [
  item(1, PostStatus.DRAFT),
  item(2, PostStatus.PENDING),
  item(3, PostStatus.PUBLISHED),
  item(4, PostStatus.REJECTED),
  item(5, PostStatus.ARCHIVED),
];

function render(items: StaffPostListItem[]): string {
  return renderToStaticMarkup(createElement(StaffPostsList, { items }));
}

describe("StaffPostsList", () => {
  it("links every title and the review action to the review page", () => {
    const html = render(ITEMS);

    for (const entry of ITEMS) {
      expect(html).toContain(entry.title);
      expect(html).toContain(`href="/dashboard/admin/posts/${entry.id}"`);
    }
  });

  it("shows the author name of every row", () => {
    const html = render(ITEMS);

    for (const entry of ITEMS) {
      expect(html).toContain(entry.authorName);
    }
  });

  it("shows the label of every status", () => {
    const html = render(ITEMS);

    for (const entry of ITEMS) {
      expect(html).toContain(POST_STATUS_LABELS[entry.status]);
    }
  });

  it("shows the review action", () => {
    const html = render([item(1, PostStatus.PENDING)]);

    expect(html).toContain("بررسی");
  });

  it("shows the slug inside a left-to-right element", () => {
    const html = render(ITEMS);

    expect(html).toMatch(/dir="ltr"[^>]*>slug-1</);
  });

  it("shows the five column headers", () => {
    const html = render(ITEMS);

    expect(html).toContain(">مقاله<");
    expect(html).toContain(">نویسنده<");
    expect(html).toContain(">وضعیت<");
    expect(html).toContain(">آخرین به‌روزرسانی<");
    expect(html).toContain(">عملیات<");
  });

  it("escapes a title instead of rendering it as html", () => {
    const html = render([
      item(7, PostStatus.PENDING, { title: "<script>alert(1)</script>" }),
    ]);

    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script");
  });
});
