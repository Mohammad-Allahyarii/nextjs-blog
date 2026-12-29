import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import ArticleHeader from "@/src/components/blog/article-header";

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

type HeaderProps = ComponentProps<typeof ArticleHeader>;

const HEADER: HeaderProps = {
  title: "عنوان مقاله",
  excerpt: "متن معرفی مقاله",
  categoryName: "React",
  categorySlug: "react",
  authorName: "سارا احمدی",
  publishedAt: new Date("2026-02-01T00:00:00.000Z"),
  readingTimeMinutes: 4,
};

function render(props: Partial<HeaderProps> = {}): string {
  return renderToStaticMarkup(createElement(ArticleHeader, { ...HEADER, ...props }));
}

describe("ArticleHeader", () => {
  it("links the category chip to its filter", () => {
    const html = render();

    expect(html).toContain('href="/categories/react"');
    expect(html).toContain("React");
  });

  it("encodes a slug with reserved characters", () => {
    expect(render({ categorySlug: "a&page=9" })).toContain(
      'href="/categories/a%26page%3D9"',
    );
  });

  it("renders no chip when the article has no category", () => {
    for (const html of [
      render({ categoryName: null }),
      render({ categorySlug: null }),
    ]) {
      expect(html).not.toContain('href="/categories/');
      expect(html).not.toContain("<a");
    }
  });

  it("keeps one h1 and the meta line", () => {
    const html = render();

    expect(html).toContain("<h1");
    expect(html).toContain("عنوان مقاله");
    expect(html).toContain("سارا احمدی");
    expect(html).toContain("<time");
  });

  it("shows the excerpt as the lead paragraph and omits it when empty", () => {
    expect(render()).toContain("متن معرفی مقاله");
    expect(render({ excerpt: null })).not.toContain("متن معرفی مقاله");
    expect(render({ excerpt: "   " })).not.toContain("text-body-md text-muted-foreground");
  });

  it("shows the author image through the shared avatar when one is given", () => {
    const image = "https://lh3.googleusercontent.com/a/photo";
    const html = render({ authorImage: image });

    expect(html).toContain(`src="${image}"`);
    expect(html).toMatch(/referrerPolicy="no-referrer"/i);
  });

  it("renders the actions slot in the meta row", () => {
    const html = render({
      actions: createElement("button", { type: "button" }, "پسندیدن"),
    });

    expect(html).toContain("پسندیدن");
    expect(html.indexOf("سارا احمدی")).toBeLessThan(html.indexOf("پسندیدن"));
  });
});
