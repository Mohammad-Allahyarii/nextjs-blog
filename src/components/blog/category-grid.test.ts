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
    description: null,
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
];

function render(props: Partial<GridProps> = {}): string {
  return renderToStaticMarkup(
    createElement(CategoryGrid, { categories: CATEGORIES, cloudName: "demo", ...props }),
  );
}

describe("CategoryGrid", () => {
  it("renders one card per category", () => {
    const html = render();

    expect(html.match(/<article/g)).toHaveLength(2);
    expect(html).toContain('href="/blog?category=react"');
    expect(html).toContain('href="/blog?category=css"');
  });

  it("renders no card for an empty list", () => {
    const html = render({ categories: [] });

    expect(html).not.toContain("<article");
    expect(html).not.toContain("<li");
  });
});
