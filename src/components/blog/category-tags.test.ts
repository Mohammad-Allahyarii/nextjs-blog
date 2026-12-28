import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import CategoryTags from "@/src/components/blog/category-tags";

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

describe("CategoryTags", () => {
  it("renders one tag chip per tag with a mobile touch target", () => {
    const html = renderToStaticMarkup(
      createElement(CategoryTags, {
        tags: [{ name: "نوشتن روزانه", slug: "daily" }],
      }),
    );

    expect(html).toContain("برچسب‌های پرطرفدار:");
    expect(html).toContain("نوشتن روزانه");
    expect(html).toContain('href="/blog?tag=daily"');
    expect(html).toContain("min-h-9");
    expect(html).toContain("max-lg:min-h-11");
    expect(html).not.toContain("md:min-h-9");
  });

  it("renders nothing for an empty tag list", () => {
    expect(
      renderToStaticMarkup(createElement(CategoryTags, { tags: [] })),
    ).toBe("");
  });
});
