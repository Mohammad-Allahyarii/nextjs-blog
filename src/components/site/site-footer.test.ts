import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import SiteFooter from "@/src/components/site/site-footer";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";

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

function render(): string {
  return renderToStaticMarkup(createElement(SiteFooter));
}

function linkTags(html: string): string[] {
  return html.match(/<a[^>]*>/g) ?? [];
}

describe("SiteFooter", () => {
  it("keeps the current links and copyright", () => {
    const html = render();

    expect(html).toContain('href="/"');
    expect(html).toContain('href="/blog"');
    expect(html).toContain('href="/categories"');
    expect(html).toContain("خانه");
    expect(html).toContain("مقالات");
    expect(html).toContain("دسته‌بندی‌ها");
    expect(html).toContain(`© ${BLOG_NAME}. تمامی حقوق محفوظ است.`);
  });

  it("clears the floating bottom bar with the bar height token", () => {
    const html = render();

    expect(html).toContain(
      "pb-[calc(var(--bottom-bar-height)+20px+env(safe-area-inset-bottom))]",
    );
    expect(html).toContain("md:pb-0");
  });

  it("keeps every link compact at lg and 44px below lg", () => {
    const links = linkTags(render());

    expect(links.length).toBe(4);

    for (const link of links) {
      expect(link).toContain("min-h-control-touch");
      expect(link).toContain("lg:min-h-control-sm");
      expect(link).toContain("focus-ring");
    }
  });
});
