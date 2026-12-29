import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import LatestPosts from "@/src/components/home/latest-posts";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

// The router context is not available in the node test environment, so the link
// is replaced by the anchor it renders.
vi.mock("next/link", async () => {
  const { createElement: create } = await import("react");

  return {
    default: ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children?: ReactNode;
    } & Record<string, unknown>) => create("a", { href, ...rest }, children),
  };
});

const POST: PublicPostListItem = {
  id: 7,
  title: "عنوان مقاله",
  slug: "my-post",
  excerpt: "خلاصه‌ی مقاله",
  coverImage: null,
  publishedAt: new Date("2026-02-01T00:00:00.000Z"),
  authorName: "سارا احمدی",
  authorImage: null,
  categoryName: "React",
  categorySlug: "react",
  readingTimeMinutes: 5,
};

type LatestPostsProps = ComponentProps<typeof LatestPosts>;

function render(props: Partial<LatestPostsProps> = {}): string {
  return renderToStaticMarkup(
    createElement(LatestPosts, {
      posts: [POST],
      cloudName: undefined,
      ...props,
    }),
  );
}

describe("LatestPosts", () => {
  it("uses the shared section title with a view all link to the blog", () => {
    const html = render();

    expect(html).toContain('<h2 id="latest-posts-heading"');
    expect(html).toContain("تازه‌ترین مقاله‌ها");
    expect(html).toContain('href="/blog"');
    expect(html).toContain("مشاهده همه");
  });

  it("renders each post as an h3 card with the notebook cover fallback", () => {
    const html = render();

    expect(html).toContain("<h3");
    expect(html).toContain('href="/blog/my-post"');
    expect(html).toContain("bg-surface-notebook");
  });

  it("keeps the empty state when no post is published", () => {
    const html = render({ posts: [] });

    expect(html).toContain("هنوز مقاله‌ای منتشر نشده است.");
    expect(html).not.toContain("<article");
  });
});
