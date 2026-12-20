import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import BlogPagination from "@/src/components/blog/blog-pagination";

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

type PaginationProps = ComponentProps<typeof BlogPagination>;

function render(props: Partial<PaginationProps> = {}): string {
  return renderToStaticMarkup(
    createElement(BlogPagination, { page: 1, pageCount: 3, ...props }),
  );
}

describe("BlogPagination", () => {
  it("keeps page 1 of the whole list on the clean address", () => {
    const html = render();

    expect(html).toContain('href="/blog"');
    expect(html).not.toContain("?page=1");
  });

  it("adds the page number from page 2 on", () => {
    expect(render({ page: 2 })).toContain('href="/blog?page=2"');
  });

  it("keeps the category on every page link", () => {
    const html = render({ page: 2, categorySlug: "react" });

    expect(html).toContain('href="/blog?category=react&amp;page=2"');
    expect(html).toContain('href="/blog?category=react"');
    expect(html).not.toContain('href="/blog"');
  });

  it("keeps the category on page 1 without a page number", () => {
    expect(render({ categorySlug: "react" })).toContain(
      'href="/blog?category=react"',
    );
  });

  it("encodes the slug", () => {
    const html = render({ categorySlug: "a&page=9" });

    expect(html).toContain("category=a%26page%3D9");
  });

  it("keeps the tag on every page link", () => {
    const html = render({ page: 2, tagSlug: "ری-اکت" });

    expect(html).toContain("?tag=%D8%B1%DB%8C-%D8%A7%DA%A9%D8%AA&amp;page=2");
  });

  it("drops the category when a tag is set", () => {
    const html = render({ page: 2, categorySlug: "react", tagSlug: "css" });

    expect(html).toContain("?tag=css&amp;page=2");
    expect(html).not.toContain("category=");
  });

  it("encodes a tag key with symbols", () => {
    expect(render({ tagSlug: "c#" })).toContain("tag=c%23");
  });

  it("keeps the search on every page link", () => {
    const html = render({ page: 2, searchQuery: "ری‌اکت" });

    expect(html).toContain(
      "?q=%D8%B1%DB%8C%E2%80%8C%D8%A7%DA%A9%D8%AA&amp;page=2",
    );
    expect(html).toContain("?q=%D8%B1%DB%8C%E2%80%8C%D8%A7%DA%A9%D8%AA");
  });

  it("drops the tag and the category when a search is set", () => {
    const html = render({
      page: 2,
      categorySlug: "react",
      tagSlug: "css",
      searchQuery: "react",
    });

    expect(html).toContain('href="/blog?q=react&amp;page=2"');
    expect(html).not.toContain("category=");
    expect(html).not.toContain("tag=");
  });

  it("shows the range text when the total is known", () => {
    const html = render({ page: 2, pageCount: 3, total: 30 });

    expect(html).toContain("نمایش ۱۳ تا ۲۴ از ۳۰ مقاله");
  });

  it("renders no range text without a total", () => {
    expect(render()).not.toContain("نمایش");
  });
});
