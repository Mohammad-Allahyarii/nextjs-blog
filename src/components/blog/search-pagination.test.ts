import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import SearchPagination from "@/src/components/blog/search-pagination";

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

type PaginationProps = ComponentProps<typeof SearchPagination>;

function render(props: Partial<PaginationProps> = {}): string {
  return renderToStaticMarkup(
    createElement(SearchPagination, {
      query: "react",
      page: 1,
      pageCount: 3,
      ...props,
    }),
  );
}

describe("SearchPagination", () => {
  it("labels the navigation for search results", () => {
    expect(render()).toContain('aria-label="صفحه‌بندی نتایج جستجو"');
  });

  it("keeps the query on every page link and the first page clean", () => {
    const html = render({ page: 2, total: 30 });

    expect(html).toContain('href="/search?q=react&amp;page=2"');
    expect(html).toContain('href="/search?q=react"');
    expect(html).toContain("نمایش ۱۳ تا ۲۴ از ۳۰ مقاله");
  });

  it("encodes the query in the page links", () => {
    expect(render({ query: "c#", pageCount: 2 })).toContain(
      'href="/search?q=c%23&amp;page=2"',
    );
  });
});
