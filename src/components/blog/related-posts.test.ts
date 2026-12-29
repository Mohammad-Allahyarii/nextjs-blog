import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import RelatedPosts from "@/src/components/blog/related-posts";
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

type RelatedProps = ComponentProps<typeof RelatedPosts>;

const POST: PublicPostListItem = {
  id: 7,
  title: "مقاله‌ی مرتبط",
  slug: "related-post",
  excerpt: "خلاصه",
  coverImage: null,
  publishedAt: new Date("2026-02-01T00:00:00.000Z"),
  authorName: "سارا احمدی",
  authorImage: null,
  categoryName: "React",
  categorySlug: "react",
  readingTimeMinutes: 5,
};

function render(props: Partial<RelatedProps> = {}): string {
  return renderToStaticMarkup(createElement(RelatedPosts, props));
}

describe("RelatedPosts", () => {
  it("shows the title, the archive link and three placeholders until posts are passed", () => {
    const html = render();

    expect(html).toContain("نوشته‌های مرتبط");
    expect(html).toContain('href="/blog"');
    expect(html).toContain("همه‌ی مقاله‌ها");
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("در حال بارگذاری نوشته‌های مرتبط");
    // Each card skeleton has eight pulsing blocks, and there are three cards.
    expect(html.match(/animate-pulse/g)).toHaveLength(3 * 8);
    expect(html).not.toContain("/blog/related-post");
  });

  it("renders real cards when posts are passed and caps them at three", () => {
    const posts = Array.from({ length: 5 }, (_, index) => ({
      ...POST,
      id: index + 1,
      slug: `post-${index + 1}`,
      title: `مقاله ${index + 1}`,
    }));
    const html = render({ posts, cloudName: "demo" });

    expect(html).toContain('href="/blog/post-1"');
    expect(html).toContain('href="/blog/post-3"');
    expect(html).not.toContain('href="/blog/post-4"');
    expect(html).not.toContain('aria-busy="true"');
  });

  it("hides the whole section for an empty list", () => {
    expect(render({ posts: [] })).toBe("");
  });
});
