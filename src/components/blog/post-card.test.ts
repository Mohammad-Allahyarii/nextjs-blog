import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import PostCard from "@/src/components/blog/post-card";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";

// The router context is not available in the node test environment, so the link
// is replaced by the anchor it renders.
vi.mock("next/link", async () => {
  const { createElement: create } = await import("react");

  return {
    default: ({
      href,
      children,
      className,
      ...rest
    }: {
      href: string;
      children?: ReactNode;
      className?: string;
    }) => create("a", { href, className, ...rest }, children),
  };
});

type CardProps = ComponentProps<typeof PostCard>;

const CLOUD_NAME = "demo";
const COVER =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg";

const POST: PublicPostListItem = {
  id: 7,
  title: "عنوان مقاله",
  slug: "my-post",
  excerpt: "خلاصه‌ی مقاله",
  coverImage: COVER,
  publishedAt: new Date("2026-02-01T00:00:00.000Z"),
  authorName: "سارا احمدی",
  authorImage: null,
  categoryName: "React",
  categorySlug: "react",
  readingTimeMinutes: 5,
};

function render(props: Partial<CardProps> = {}): string {
  return renderToStaticMarkup(
    createElement(PostCard, { post: POST, cloudName: CLOUD_NAME, ...props }),
  );
}

describe("PostCard", () => {
  it("links the title to the article path", () => {
    const html = render();

    expect(html).toContain('href="/blog/my-post"');
    expect(html).toContain("عنوان مقاله");
    expect(html).toContain("after:absolute after:inset-0");
  });

  it("renders the cover as a lazy image with the title as alt text", () => {
    const expected = buildCoverImageUrl(COVER, CLOUD_NAME, "card");

    if (typeof expected !== "string") {
      throw new Error("the cover URL should be built for our own image");
    }

    const html = render();

    expect(html).toContain(`src="${expected}"`);
    expect(html).toContain('alt="عنوان مقاله"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain("aspect-16/10");
  });

  it("keeps the cover box without an image when there is no usable cover", () => {
    for (const html of [
      render({ post: { ...POST, coverImage: null } }),
      render({ cloudName: undefined }),
      render({ post: { ...POST, coverImage: COVER.replace("/demo/", "/other/") } }),
    ]) {
      expect(html).not.toContain("<img");
      expect(html).toContain(
        'class="relative aspect-16/10 w-full overflow-hidden rounded-control bg-surface-muted"',
      );
    }
  });

  it("shows the category chip, the author and the date", () => {
    const html = render();

    expect(html).toContain("React");
    expect(html).toContain("سارا احمدی");
    expect(html).toContain("<time");
  });

  it("links the category chip before the title", () => {
    const html = render();

    expect(html).toContain('href="/categories/react"');
    expect(html).toContain("self-start rounded-chip");
    expect(html).not.toContain("absolute start-3 top-3 z-10");
    expect(html.indexOf('href="/categories/react"')).toBeLessThan(
      html.indexOf("<h3"),
    );
    expect(html.match(/href="\/categories\/react"/g)).toHaveLength(1);
    expect(html.match(/<a /g)).toHaveLength(2);
  });

  it("links the category chip in the featured card too", () => {
    const html = render({ variant: "featured" });

    expect(html).toContain('href="/categories/react"');
    expect(html.indexOf('href="/categories/react"')).toBeLessThan(
      html.indexOf("<h3"),
    );
    expect(html.match(/<a /g)).toHaveLength(2);
  });

  it("encodes the category slug", () => {
    expect(render({ post: { ...POST, categorySlug: "a&page=9" } })).toContain(
      "/categories/a%26page%3D9",
    );
  });

  it("renders no chip when the category is missing", () => {
    for (const html of [
      render({ post: { ...POST, categoryName: null } }),
      render({ post: { ...POST, categorySlug: null } }),
    ]) {
      expect(html).not.toContain('href="/categories/');
      expect(html.match(/<a /g)).toHaveLength(1);
    }
  });

  it("renders the excerpt in the default variant", () => {
    const html = render();

    expect(html).toContain("خلاصه‌ی مقاله");
    expect(html).toContain("mb-4 line-clamp-2 text-body-md text-muted-foreground");
  });

  it("renders no excerpt paragraph for null or whitespace-only excerpts", () => {
    for (const html of [
      render({ post: { ...POST, excerpt: null } }),
      render({ post: { ...POST, excerpt: "   " } }),
    ]) {
      expect(html).not.toContain("line-clamp-2 text-body-md text-muted-foreground");
    }
  });

  it("escapes an excerpt containing markup", () => {
    const html = render({ post: { ...POST, excerpt: "<b>x</b>" } });

    expect(html).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(html).not.toContain("<b>x</b>");
  });

  it("uses h3 by default and h2 when the page asks for it", () => {
    expect(render()).toContain("<h3");
    expect(render()).not.toContain("<h2");
    expect(render({ headingLevel: "h2" })).toContain("<h2");
  });

  it("escapes a malicious title", () => {
    const html = render({ post: { ...POST, title: "<script>alert(1)</script>" } });

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  it("renders an img and no placeholder span when a cover exists", () => {
    const html = render();

    expect(html).toContain("<img");
    expect(html).not.toContain("text-headline-xl");
  });

  it("renders a placeholder span with the first letter when there is no cover", () => {
    const html = render({ post: { ...POST, coverImage: null } });

    expect(html).not.toContain("<img");
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain(">ع<");
    expect(html).toContain("bg-surface-notebook");
  });

  it("takes the first non-space character, even for an emoji title", () => {
    const spaceHtml = render({
      post: { ...POST, title: "  عنوان", coverImage: null },
    });
    expect(spaceHtml).toContain(">ع<");

    const emojiHtml = render({
      post: { ...POST, title: "😀 hello", coverImage: null },
    });
    expect(emojiHtml).toContain(">😀<");
  });

  it("uses mt-auto on the meta row", () => {
    const html = render();

    expect(html).toContain("mt-auto");
  });

  it("keeps the featured anchor count unchanged", () => {
    expect(render({ variant: "featured", post: { ...POST, categoryName: null, categorySlug: null } }).match(/<a /g)).toHaveLength(1);
    expect(render({ variant: "featured" }).match(/<a /g)).toHaveLength(2);
  });

  it("keeps the featured cover at 16:9 below lg and stretches it to the card height at lg", () => {
    const html = render({ variant: "featured" });

    expect(html).toContain(
      'class="relative aspect-video w-full overflow-hidden bg-surface-muted lg:order-2 lg:col-span-5 lg:aspect-auto lg:self-stretch"',
    );
    expect(html).not.toContain("aspect-3/2");
    expect(html).not.toContain("lg:self-center");
    expect(html).toContain("lg:col-span-5");
    expect(html).toContain("size-full object-cover");
  });

  it("keeps the featured notebook fallback in the same full-height frame", () => {
    const html = render({
      variant: "featured",
      post: { ...POST, coverImage: null },
    });

    expect(html).toContain("aspect-video");
    expect(html).toContain("lg:aspect-auto lg:self-stretch");
    expect(html).toContain("bg-surface-notebook");
  });

  it("adds data-card-link and the focus-visible outline classes", () => {
    const html = render();

    expect(html).toContain("data-card-link");
    expect(html).toContain("has-[[data-card-link]:focus-visible]:outline-2");
  });
});

describe("PostCard search row", () => {
  it("renders a horizontal row with the cover sized for the layout", () => {
    const html = render({ variant: "search", headingLevel: "h2" });

    expect(html).toContain("sm:grid-cols-12");
    expect(html).toContain("sm:col-span-4");
    expect(html).toContain("sm:col-span-8");
    expect(html).toContain("width=\"640\"");
    expect(html).toContain("height=\"360\"");
    expect(html).toContain("<h2");
    expect(html).toContain('href="/blog/my-post"');
    expect(html).toContain('href="/categories/react"');
  });

  it("highlights the search words in the title and the excerpt", () => {
    const html = render({
      variant: "search",
      headingLevel: "h2",
      post: { ...POST, title: "هنر نوشتن روزانه", excerpt: "ریتم نوشتن روزانه" },
      highlightWords: ["نوشتن", "روزانه"],
    });

    expect(html).toContain(
      '<mark class="rounded-sm bg-primary-soft px-1 text-primary-soft-foreground">نوشتن</mark>',
    );
    expect(html).toContain(
      '<mark class="rounded-sm bg-primary-soft px-1 text-primary-soft-foreground">روزانه</mark>',
    );
  });

  it("keeps the plain title when no word matches", () => {
    const html = render({
      variant: "search",
      headingLevel: "h2",
      highlightWords: ["دیگر"],
    });

    expect(html).not.toContain("<mark");
    expect(html).toContain("عنوان مقاله");
  });

  it("uses the notebook fallback without a cover", () => {
    const html = render({
      variant: "search",
      post: { ...POST, coverImage: null },
    });

    expect(html).not.toContain("<img");
    expect(html).toContain("bg-surface-notebook");
    expect(html).toContain(">ع<");
  });

  it("shows the author, the date and the reading time", () => {
    const html = render({ variant: "search" });

    expect(html).toContain("سارا احمدی");
    expect(html).toContain("<time");
    expect(html).toContain("دقیقه مطالعه");
  });
});
