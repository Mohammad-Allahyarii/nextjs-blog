import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import Pagination from "@/src/components/ui/pagination";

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

function render(overrides: Record<string, unknown> = {}): string {
  return renderToStaticMarkup(
    createElement(Pagination, {
      page: 2,
      pageCount: 5,
      total: 42,
      pageSize: 10,
      itemLabel: "مقاله",
      getHref: (page: number) => `/blog?page=${page}`,
      ...overrides,
    }),
  );
}

describe("Pagination", () => {
  it("marks the current page and renders Persian digits", () => {
    const html = render();

    expect(html).toContain('aria-current="page"');
    expect(html).toContain(">۲</a>");
    expect(html).toContain(">۵</a>");
    expect(html).toContain('href="/blog?page=3"');
  });

  it("uses 44px touch targets below lg and 36px controls from lg", () => {
    const html = render();

    expect(html).toContain("size-11");
    expect(html).toContain("lg:size-9");
    expect(html).toContain("h-11");
    expect(html).toContain("lg:h-9");
    expect(html).toContain("text-label-sm");
    expect(html).toContain("gap-2");
  });

  it("shows the range in body-sm", () => {
    const html = render();

    expect(html).toContain("text-body-sm");
    expect(html).toContain("از ۴۲ مقاله");
  });

  it("points the chevrons to the start and end sides in RTL", () => {
    const html = render();
    const previous =
      html
        .match(/<a[^>]*href="\/blog\?page=1"[^>]*>[\s\S]*?<\/a>/g)
        ?.find((tag) => tag.includes("قبلی")) ?? "";
    const next =
      html
        .match(/<a[^>]*href="\/blog\?page=3"[^>]*>[\s\S]*?<\/a>/g)
        ?.find((tag) => tag.includes("بعدی")) ?? "";

    expect(previous).toContain("rtl:rotate-180");
    expect(next).toContain("rtl:rotate-0");
    expect(previous).toContain("size-icon-md");
    expect(next).toContain("size-icon-md");
  });

  it("renders disabled edges when there is only one page", () => {
    const html = render({ page: 1, pageCount: 1, total: 3 });

    expect(html).toContain('aria-disabled="true"');
    expect(html).not.toContain('href="/blog?page=0"');
    expect(html).not.toContain('href="/blog?page=2"');
  });
});
