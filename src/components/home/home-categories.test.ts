import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import HomeCategories, {
  HOME_CATEGORY_LIMIT,
} from "@/src/components/home/home-categories";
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

type CategoriesProps = ComponentProps<typeof HomeCategories>;

function category(index: number): PublicCategory {
  return {
    id: index,
    name: `دسته ${index}`,
    slug: `cat-${index}`,
    description: null,
    coverImage: null,
    showInFilter: true,
    publishedPostCount: index,
  };
}

function render(props: Partial<CategoriesProps> = {}): string {
  return renderToStaticMarkup(
    createElement(HomeCategories, {
      categories: [category(1)],
      cloudName: "",
      ...props,
    }),
  );
}

describe("HomeCategories", () => {
  it("renders nothing without real categories", () => {
    expect(render({ categories: [] })).toBe("");
  });

  it("links each tile to the blog category filter", () => {
    const html = render();

    expect(html).toContain('href="/blog?category=cat-1"');
    expect(html).toContain("دسته‌بندی‌ها");
    expect(html).toContain('href="/categories"');
  });

  it("uses an h2 section title and h3 card titles", () => {
    const html = render();

    expect(html).toContain('<h2 id="home-categories-heading"');
    expect(html).toContain("<h3");
    expect(html.match(/<h2/g)).toHaveLength(1);
  });

  it("caps the tiles at the home limit", () => {
    const categories = Array.from({ length: HOME_CATEGORY_LIMIT + 2 }, (_, i) =>
      category(i + 1),
    );
    const html = render({ categories });

    expect(html.match(/<article /g)).toHaveLength(HOME_CATEGORY_LIMIT);
    expect(html).not.toContain("cat-7");
  });
});
