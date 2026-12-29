import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import StaffPostsList from "@/src/components/dashboard/posts/review/staff-posts-list";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import type { StaffPostListItem } from "@/src/lib/types/post-review.types";

// The row action is a client component that imports the server actions; the
// list test only checks where it appears.
vi.mock("@/src/components/dashboard/posts/review/featured-post-action", () => ({
  default: ({ postId, featured }: { postId: number; featured: boolean }) =>
    createElement("button", {
      "data-featured-action": featured ? "unset" : "set",
      "data-post-id": postId,
    }),
}));

vi.mock("next/link", async () => {
  const { createElement: h } = await import("react");

  return {
    default: ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children?: ReactNode;
    } & Record<string, unknown>) => h("a", { href, ...rest }, children),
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
    authorImage: null,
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

function render(
  items: StaffPostListItem[],
  props: { canManageFeatured?: boolean; featuredPostId?: number | null } = {},
): string {
  return renderToStaticMarkup(createElement(StaffPostsList, { items, ...props }));
}

describe("StaffPostsList", () => {
  it("links every title and the review action to the review page", () => {
    const html = render(ITEMS);

    for (const entry of ITEMS) {
      expect(html).toContain(entry.title);
      expect(html).toContain(`href="/dashboard/admin/posts/${entry.id}"`);
    }
  });

  it("clamps the title and keeps the full title in the title attribute", () => {
    const html = render([item(1, PostStatus.PENDING)]);

    expect(html).toContain('title="عنوان 1"');
    expect(html).toContain("line-clamp-2");
  });

  it("shows the author name of every row", () => {
    const html = render(ITEMS);

    for (const entry of ITEMS) {
      expect(html).toContain(entry.authorName);
    }
  });

  it("renders the author image through the shared avatar", () => {
    const image = "https://lh3.googleusercontent.com/a/photo";
    const html = render([
      item(1, PostStatus.PENDING, { authorImage: image }),
    ]);

    expect(html).toContain(`src="${image}"`);
    expect(html).toMatch(/referrerPolicy="no-referrer"/i);
  });

  it("shows the label of every status", () => {
    const html = render(ITEMS);

    for (const entry of ITEMS) {
      expect(html).toContain(POST_STATUS_LABELS[entry.status]);
    }
  });

  it("shows the review action for every row including rejected posts", () => {
    const html = render(ITEMS);

    // Once in the desktop table and once in the mobile card.
    expect(html.split(">بررسی<").length - 1).toBe(ITEMS.length * 2);

    const rejected = render([item(4, PostStatus.REJECTED)]);
    expect(rejected).toContain(">بررسی<");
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

  it("shows no featured action or badge for users without settings:manage", () => {
    const html = render(ITEMS, { featuredPostId: 3 });

    expect(html).not.toContain("data-featured-action");
    expect(html).not.toContain(">ویژه<");
  });

  it("shows the featured action only on published posts for an admin", () => {
    const html = render(ITEMS, {
      canManageFeatured: true,
      featuredPostId: null,
    });

    expect(html).toContain('data-featured-action="set"');
    expect(html).toContain('data-post-id="3"');
    expect(html.match(/data-featured-action/g)).toHaveLength(2);
  });

  it("shows the featured badge and the unset action on the selected post", () => {
    const html = render(ITEMS, {
      canManageFeatured: true,
      featuredPostId: 3,
    });

    expect(html).toContain(">ویژه<");
    expect(html).toContain('data-featured-action="unset"');
  });

  it("escapes a title instead of rendering it as html", () => {
    const html = render([
      item(7, PostStatus.PENDING, { title: "<script>alert(1)</script>" }),
    ]);

    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script");
  });
});
