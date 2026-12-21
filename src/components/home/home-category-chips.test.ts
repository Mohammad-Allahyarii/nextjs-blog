import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import HomeCategoryChips, {
  HOME_CATEGORY_CHIP_LIMIT,
} from "@/src/components/home/home-category-chips";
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

type ChipsProps = ComponentProps<typeof HomeCategoryChips>;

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

function render(props: Partial<ChipsProps> = {}): string {
  return renderToStaticMarkup(
    createElement(HomeCategoryChips, {
      categories: [category(1), category(2)],
      ...props,
    }),
  );
}

describe("HomeCategoryChips", () => {
  it("renders nothing without real categories", () => {
    expect(render({ categories: [] })).toBe("");
  });

  it("puts the all-posts chip first and links it to the blog archive", () => {
    const html = render();

    expect(html).toContain('href="/blog"');
    expect(html).toContain("همه نوشته‌ها");
    expect(html.indexOf("همه نوشته‌ها")).toBeLessThan(html.indexOf("دسته 1"));
    // It looks selected but is not the current page.
    expect(html).not.toContain('aria-current="page"');
  });

  it("links every category chip to the blog category filter", () => {
    const html = render();

    expect(html).toContain('href="/blog?category=cat-1"');
    expect(html).toContain('href="/blog?category=cat-2"');
  });

  it("scrolls horizontally without a scrollbar", () => {
    const html = render();

    expect(html).toContain("no-scrollbar");
    expect(html).toContain("overflow-x-auto");
  });

  it("caps the row at the chip limit", () => {
    const categories = Array.from(
      { length: HOME_CATEGORY_CHIP_LIMIT + 2 },
      (_, i) => category(i + 1),
    );
    const html = render({ categories });

    expect(html.match(/href="\/blog\?category=/g)).toHaveLength(
      HOME_CATEGORY_CHIP_LIMIT,
    );
    expect(html).not.toContain("cat-11");
  });
});
