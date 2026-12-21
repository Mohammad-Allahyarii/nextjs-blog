import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import CategoryCard from "@/src/components/blog/category-card";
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

type CardProps = ComponentProps<typeof CategoryCard>;

const CLOUD_NAME = "demo";
const COVER =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg";

const CATEGORY: PublicCategory = {
  id: 3,
  name: "React",
  slug: "react",
  description: "نوشته‌های ری‌اکت",
  coverImage: COVER,
  showInFilter: true,
  publishedPostCount: 12,
};

function render(props: Partial<CardProps> = {}): string {
  return renderToStaticMarkup(
    createElement(CategoryCard, {
      category: CATEGORY,
      cloudName: CLOUD_NAME,
      ...props,
    }),
  );
}

describe("CategoryCard", () => {
  it("links the name to the filtered list", () => {
    const html = render();

    expect(html).toContain('href="/blog?category=react"');
    expect(html).toContain("React");
  });

  it("encodes a slug with reserved characters", () => {
    expect(render({ category: { ...CATEGORY, slug: "a&page=9" } })).toContain(
      'href="/blog?category=a%26page%3D9"',
    );
  });

  it("renders the cover through the card delivery URL", () => {
    const expected = buildCoverImageUrl(COVER, CLOUD_NAME, "card");

    if (typeof expected !== "string") {
      throw new Error("the cover URL should be built for our own image");
    }

    const html = render();

    expect(html).toContain(`src="${expected}"`);
    expect(html).toContain('alt=""');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain("group-hover:scale-105");
  });

  it("falls back to the first letter when the cover is missing or foreign", () => {
    for (const html of [
      render({ category: { ...CATEGORY, coverImage: null } }),
      render({ category: { ...CATEGORY, coverImage: COVER.replace("/demo/", "/other/") } }),
      render({ cloudName: "" }),
    ]) {
      expect(html).not.toContain("<img");
      expect(html).toContain('aria-hidden="true"');
      expect(html).toContain(">R<");
      expect(html).toContain("bg-surface-notebook");
    }
  });

  it("shows the description only when it exists", () => {
    expect(render()).toContain("نوشته‌های ری‌اکت");
    expect(render({ category: { ...CATEGORY, description: null } })).not.toContain(
      "نوشته‌های ری‌اکت",
    );
  });

  it("shows the published post count", () => {
    expect(render()).toContain("۱۲ مقاله");
  });

  it("keeps exactly one anchor, so the stretched link does not nest", () => {
    const html = render();

    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain("after:absolute after:inset-0");
  });

  it("uses an h2 for the name by default and h3 when the page asks for it", () => {
    expect(render()).toContain("<h2");
    expect(render({ headingLevel: "h3" })).toContain("<h3");
    expect(render({ headingLevel: "h3" })).not.toContain("<h2");
  });
});
