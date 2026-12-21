import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import BlogEmptyState from "@/src/components/blog/blog-empty-state";

// The router context is not available in the node test environment, so the link
// is replaced by the anchor it renders.
vi.mock("next/link", async () => {
  const { createElement: create } = await import("react");

  return {
    default: ({
      href,
      children,
      className,
    }: {
      href: string;
      children?: ReactNode;
      className?: string;
    }) => create("a", { href, className }, children),
  };
});

type EmptyProps = ComponentProps<typeof BlogEmptyState>;

function render(props: Partial<EmptyProps> = {}): string {
  return renderToStaticMarkup(
    createElement(BlogEmptyState, {
      title: "عنوان خالی",
      description: "توضیح خالی",
      ...props,
    }),
  );
}

describe("BlogEmptyState", () => {
  it("renders the title as an h2 under the page h1 with the description", () => {
    const html = render();

    expect(html).toContain("<h2");
    expect(html).toContain("عنوان خالی");
    expect(html).toContain("توضیح خالی");
    expect(html).not.toContain("<h1");
  });

  it("shows the clear-filters button only when an address is given", () => {
    const withAction = render({ clearFiltersHref: "/blog" });
    const withoutAction = render();

    expect(withAction).toContain('href="/blog"');
    expect(withAction).toContain("پاک کردن فیلترها");
    expect(withoutAction).not.toContain("پاک کردن فیلترها");
    expect(withoutAction).not.toContain("<a");
  });

  it("renders extra content such as suggested tags under the card text", () => {
    const html = render({
      clearFiltersHref: "/blog",
      children: createElement("ul", { "aria-label": "برچسب‌های پیشنهادی" }),
    });

    expect(html).toContain('aria-label="برچسب‌های پیشنهادی"');
    expect(html.indexOf("پاک کردن فیلترها")).toBeLessThan(
      html.indexOf('aria-label="برچسب‌های پیشنهادی"'),
    );
  });
});
