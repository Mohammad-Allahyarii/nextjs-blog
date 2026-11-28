import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import PostList from "@/src/components/dashboard/posts/post-list";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import type { PostListItem } from "@/src/lib/types/post.types";

// The row actions are a client component that imports the server actions file;
// neither is needed to check the list markup.
vi.mock("@/src/app/dashboard/posts/actions", () => ({
  deletePostAction: vi.fn(),
}));

vi.mock("@/src/components/ui/toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("next/link", async () => {
  const { createElement: h } = await import("react");

  return {
    default: ({ href, children }: { href: string; children?: ReactNode }) =>
      h("a", { href }, children),
  };
});

const CLOUD_NAME = "demo";
const UPDATED_AT = new Date("2026-02-03T04:05:06.000Z");

function item(
  id: string,
  status: PostStatus,
  overrides: Partial<PostListItem> = {},
): PostListItem {
  return {
    id,
    title: `عنوان ${id}`,
    slug: `slug-${id}`,
    coverImage: null,
    status,
    updatedAt: UPDATED_AT,
    publishedAt: null,
    rejectionReason: null,
    ...overrides,
  };
}

const ITEMS: PostListItem[] = [
  item("1", PostStatus.DRAFT),
  item("2", PostStatus.PENDING),
  item("3", PostStatus.PUBLISHED),
  item("4", PostStatus.REJECTED, { rejectionReason: "دلیل مشخص" }),
  item("5", PostStatus.ARCHIVED),
];

function render(items: PostListItem[]): string {
  return renderToStaticMarkup(
    createElement(PostList, { items, cloudName: CLOUD_NAME }),
  );
}

describe("PostList", () => {
  it("shows every title and links it to the edit page", () => {
    const html = render(ITEMS);

    for (const entry of ITEMS) {
      expect(html).toContain(entry.title);
      expect(html).toContain(`href="/dashboard/posts/${entry.id}/edit"`);
    }
  });

  it("shows the label of every status", () => {
    const html = render(ITEMS);

    for (const entry of ITEMS) {
      expect(html).toContain(POST_STATUS_LABELS[entry.status]);
    }
  });

  it("shows the rejection reason only for a rejected post that has one", () => {
    const html = render(ITEMS);

    // Once in the desktop table and once in the mobile card layout.
    expect(html.split("دلیل رد:").length - 1).toBe(2);
    expect(html).toContain("دلیل مشخص");
  });

  it("hides a rejection reason from a post that is not rejected", () => {
    const html = render([
      item("9", PostStatus.DRAFT, { rejectionReason: "نباید دیده شود" }),
    ]);

    expect(html).not.toContain("دلیل رد:");
    expect(html).not.toContain("نباید دیده شود");
  });

  it("escapes a rejection reason instead of rendering it as html", () => {
    const html = render([
      item("7", PostStatus.REJECTED, {
        rejectionReason: "<script>alert(1)</script>",
      }),
    ]);

    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script");
  });

  it("shows the slug inside a left-to-right element", () => {
    const html = render(ITEMS);

    expect(html).toMatch(/dir="ltr"[^>]*>slug-1</);
  });

  it("shows the four column headers", () => {
    const html = render(ITEMS);

    expect(html).toContain(">مقاله<");
    expect(html).toContain(">وضعیت<");
    expect(html).toContain(">آخرین به‌روزرسانی<");
    expect(html).toContain(">عملیات<");
  });
});
