import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import CategoriesHeader from "@/src/components/blog/categories-header";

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

type HeaderProps = ComponentProps<typeof CategoriesHeader>;

function render(props: Partial<HeaderProps> = {}): string {
  return renderToStaticMarkup(createElement(CategoriesHeader, { count: 5, ...props }));
}

describe("CategoriesHeader", () => {
  it("renders one h1 with the title, description and category count", () => {
    const html = render();

    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("همه‌ی دسته‌ها");
    expect(html).toContain("مقاله‌ها را بر اساس موضوع پیدا کنید.");
    expect(html).toContain("۵ دسته‌بندی");
  });

  it("shows zero categories in Persian digits", () => {
    expect(render({ count: 0 })).toContain("۰ دسته‌بندی");
  });

  it("links the breadcrumb home and marks the categories page as current", () => {
    const html = render();

    expect(html).toContain('href="/"');
    expect(html).toContain("aria-current=\"page\"");
    expect(html).toContain("دسته‌ها");
  });

  it("uses the ruled notebook band of the category page header", () => {
    const html = render();

    expect(html).toContain("bg-surface-notebook");
    expect(html).toContain("bg-margin-rule");
    expect(html).toContain("categories-ruled-lines");
  });
});
