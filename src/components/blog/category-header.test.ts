import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import CategoryHeader from "@/src/components/blog/category-header";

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

type HeaderProps = ComponentProps<typeof CategoryHeader>;

const CATEGORY: HeaderProps["category"] = {
  name: "تجربه نوشتن",
  slug: "writing",
  description: "یادداشت‌هایی درباره نوشتن روزانه.",
  publishedPostCount: 24,
};

function render(props: Partial<HeaderProps> = {}): string {
  return renderToStaticMarkup(
    createElement(CategoryHeader, { category: { ...CATEGORY, ...props.category } }),
  );
}

describe("CategoryHeader", () => {
  it("renders the title, description and Persian post count", () => {
    const html = render();

    expect(html).toContain("<h1");
    expect(html).toContain("تجربه نوشتن");
    expect(html).toContain("یادداشت‌هایی درباره نوشتن روزانه.");
    expect(html).toContain("۲۴ نوشته");
  });

  it("links the breadcrumb to home and the categories list", () => {
    const html = render();

    expect(html).toContain('href="/"');
    expect(html).toContain('href="/categories"');
    expect(html).toContain('aria-current="page"');
  });

  it("hides an empty description", () => {
    expect(render({ category: { ...CATEGORY, description: null } })).not.toContain(
      "text-body-md text-muted-foreground",
    );
    expect(render({ category: { ...CATEGORY, description: "   " } })).not.toContain(
      "text-body-md text-muted-foreground",
    );
  });
});
