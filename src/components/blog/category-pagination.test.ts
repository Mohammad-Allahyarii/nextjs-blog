import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import CategoryPagination from "@/src/components/blog/category-pagination";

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

describe("CategoryPagination", () => {
  it("keeps page 1 on the clean path and adds the page query after it", () => {
    const html = renderToStaticMarkup(
      createElement(CategoryPagination, {
        slug: "react",
        page: 2,
        pageCount: 3,
        total: 30,
      }),
    );

    expect(html).toContain('href="/categories/react"');
    expect(html).toContain('href="/categories/react?page=3"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain("نوشته");
  });

  it("encodes the slug in every link", () => {
    const html = renderToStaticMarkup(
      createElement(CategoryPagination, {
        slug: "a&b",
        page: 1,
        pageCount: 2,
        total: 15,
      }),
    );

    expect(html).toContain('href="/categories/a%26b"');
    expect(html).toContain('href="/categories/a%26b?page=2"');
  });
});
