import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import HomeCategoryTile from "@/src/components/home/home-category-tile";
import { getHomeCategoryLayout } from "@/src/components/home/home-category-layout";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";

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

type TileProps = ComponentProps<typeof HomeCategoryTile>;

const CLOUD_NAME = "demo";
const COVER =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/categories/cover.jpg";

const CATEGORY: PublicCategory = {
  id: 3,
  name: "React",
  slug: "react",
  description: "نوشته‌های ری‌اکت",
  coverImage: COVER,
  showInFilter: true,
  publishedPostCount: 12,
};

const HOME_LAYOUT = getHomeCategoryLayout(1).tiles[0]!;

function render(props: Partial<TileProps> = {}): string {
  return renderToStaticMarkup(
    createElement(HomeCategoryTile, {
      category: CATEGORY,
      layout: HOME_LAYOUT,
      ...props,
    }),
  );
}

function renderIndex(props: Partial<TileProps> = {}): string {
  return renderToStaticMarkup(
    createElement(HomeCategoryTile, {
      category: CATEGORY,
      variant: "index",
      headingLevel: "h2",
      cloudName: CLOUD_NAME,
      ...props,
    }),
  );
}

describe("HomeCategoryTile", () => {
  it("keeps the home tile typographic with its h3 title and tone", () => {
    const html = render();

    expect(html).toContain("<h3");
    expect(html).toContain("bg-primary-soft");
    expect(html).toContain("۱۲ مقاله");
    expect(html).toContain('href="/categories/react"');
    expect(html).not.toContain("<img");
    expect(html).not.toContain("line-clamp-2");
  });

  it("renders the cover of the index variant with alt and dimensions", () => {
    const expected = buildCoverImageUrl(COVER, CLOUD_NAME, "card");

    if (typeof expected !== "string") {
      throw new Error("the cover URL should be built for our own image");
    }

    const html = renderIndex();

    expect(html).toContain("<h2");
    expect(html).toContain(`src="${expected}"`);
    expect(html).toContain('alt="React"');
    expect(html).toContain('width="640"');
    expect(html).toContain('height="360"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain("aspect-16/10");
  });

  it("falls back to the notebook cover when the index tile has no usable cover", () => {
    for (const html of [
      renderIndex({ category: { ...CATEGORY, coverImage: null } }),
      renderIndex({ cloudName: "" }),
      renderIndex({ cloudName: undefined }),
    ]) {
      expect(html).not.toContain("<img");
      expect(html).toContain("bg-surface-notebook");
      expect(html).toContain(">R<");
    }
  });

  it("clamps the description and omits it when missing", () => {
    const html = renderIndex();

    expect(html).toContain("نوشته‌های ری‌اکت");
    expect(html).toContain("line-clamp-2");
    expect(
      renderIndex({ category: { ...CATEGORY, description: null } }),
    ).not.toContain("line-clamp-2");
    expect(
      renderIndex({ category: { ...CATEGORY, description: "   " } }),
    ).not.toContain("line-clamp-2");
  });

  it("lets a long name wrap and keeps one stretched link with a visible focus state", () => {
    const html = renderIndex({
      category: { ...CATEGORY, name: "دسته‌بندی‌با‌نام‌بسیار‌طولانی‌برای‌آزمایش‌شکستن‌خط" },
    });

    expect(html).toContain("break-words");
    expect(html).toContain("min-w-0");
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain("after:absolute after:inset-0");
    expect(html).toContain("has-[[data-card-link]:focus-visible]:outline-2");
  });

  it("shows the real post count in Persian digits", () => {
    expect(renderIndex()).toContain("۱۲ مقاله");
  });
});
