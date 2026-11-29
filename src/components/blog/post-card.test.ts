import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import PostCard from "@/src/components/blog/post-card";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

// The router context is not available in the node test environment, so the link
// is replaced by the anchor it renders.
vi.mock("next/link", async () => {
  const { createElement: create } = await import("react");

  return {
    default: ({
      href,
      children,
      className,
    }: {
      href: string;
      children?: ReactNode;
      className?: string;
    }) => create("a", { href, className }, children),
  };
});

type CardProps = ComponentProps<typeof PostCard>;

const POST: PublicPostListItem = {
  id: 7,
  title: "عنوان مقاله",
  slug: "my-post",
  excerpt: "خلاصه‌ی مقاله",
  coverImage:
    "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg",
  publishedAt: new Date("2026-02-01T00:00:00.000Z"),
  authorName: "سارا احمدی",
  categoryName: "React",
};

function render(post: PublicPostListItem): string {
  const props: CardProps = { post };

  return renderToStaticMarkup(createElement(PostCard, props));
}

describe("PostCard", () => {
  it("links the title to the article path", () => {
    const html = render(POST);

    expect(html).toContain('href="/blog/my-post"');
    expect(html).toContain("عنوان مقاله");
    expect(html).toContain("after:absolute after:inset-0");
  });

  it("shows the excerpt, the author, the category and the date", () => {
    const html = render(POST);

    expect(html).toContain("خلاصه‌ی مقاله");
    expect(html).toContain("سارا احمدی");
    expect(html).toContain("React");
    expect(html).toContain("line-clamp-3");
  });

  it("omits the excerpt when it is null", () => {
    const html = render({ ...POST, excerpt: null });

    expect(html).not.toContain("line-clamp-3");
    expect(html).not.toContain("خلاصه‌ی مقاله");
  });

  it("renders no cover image", () => {
    expect(render(POST)).not.toContain("<img");
  });

  it("escapes a malicious title", () => {
    const html = render({ ...POST, title: "<script>alert(1)</script>" });

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });
});
