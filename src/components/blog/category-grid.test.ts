import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import CategoryGrid from "@/src/components/blog/category-grid";
import type { PublicCategory } from "@/src/lib/types/public-category.types";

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

type GridProps = ComponentProps<typeof CategoryGrid>;

const CATEGORIES: PublicCategory[] = [
  {
    id: 1,
    name: "React",
    slug: "react",
    description: "نوشته‌های ری‌اکت",
    coverImage: null,
    showInFilter: true,
    publishedPostCount: 3,
  },
  {
    id: 2,
    name: "CSS",
    slug: "css",
    description: null,
    coverImage: null,
    showInFilter: false,
    publishedPostCount: 1,
  },
  {
    id: 3,
    name: "Next",
    slug: "next",
    description: null,
    coverImage: null,
    showInFilter: true,
    publishedPostCount: 1,
  },
];

function render(props: Partial<GridProps> = {}): string {
  return renderToStaticMarkup(
    createElement(CategoryGrid, { categories: CATEGORIES, cloudName: "demo", ...props }),
  );
}

describe("CategoryGrid", () => {
  it("renders one index tile per category in a responsive grid", () => {
    const html = render();

    expect(html).toContain('aria-label="فهرست دسته‌بندی‌ها"');
    expect(html).toContain("sm:grid-cols-2");
    expect(html).toContain("lg:grid-cols-3");
    expect(html.match(/<article/g)).toHaveLength(3);
    expect(html).toContain('href="/categories/react"');
    expect(html).toContain('href="/categories/css"');
    expect(html).toContain('href="/categories/next"');
  });

  it("uses h2 tile titles and the notebook cover fallback", () => {
    const html = render();

    expect(html.match(/<h2/g)).toHaveLength(3);
    expect(html).not.toContain("<h1");
    expect(html).not.toContain("<img");
    expect(html).toContain("bg-surface-notebook");
    expect(html).toContain(">R<");
  });

  it("shows the description only when the category has one", () => {
    const html = render();

    expect(html).toContain("نوشته‌های ری‌اکت");
    expect(html).toContain("line-clamp-2");
    expect(html).toContain("۳ مقاله");
  });

  it("leaves an odd row without stretched cells or column spans", () => {
    const html = render();

    expect(html.match(/<article/g)).toHaveLength(3);
    expect(html).not.toContain("col-span");
  });

  it("renders no card for an empty list", () => {
    const html = render({ categories: [] });

    expect(html).not.toContain("<article");
    expect(html).not.toContain("<li");
  });
});
