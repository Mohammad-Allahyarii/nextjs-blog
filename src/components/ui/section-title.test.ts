import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import SectionTitle from "@/src/components/ui/section-title";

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

describe("SectionTitle", () => {
  it("renders the heading with its id", () => {
    const html = renderToStaticMarkup(
      createElement(SectionTitle, { title: "تازه‌ترین نوشته‌ها", id: "latest" }),
    );

    expect(html).toContain('<h2 id="latest"');
    expect(html).toContain("تازه‌ترین نوشته‌ها");
    expect(html).not.toContain("<a");
  });

  it("renders the view all link only with a target", () => {
    const html = renderToStaticMarkup(
      createElement(SectionTitle, {
        title: "تازه‌ترین نوشته‌ها",
        viewAllHref: "/blog",
      }),
    );

    expect(html).toContain('href="/blog"');
    expect(html).toContain("مشاهده همه");
    expect(html).toContain("focus-ring");
    expect(html).toContain("min-h-control-touch");
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("text-headline-lg");
  });

  it("points the view all chevron to the inline end", () => {
    const html = renderToStaticMarkup(
      createElement(SectionTitle, {
        title: "تازه‌ترین نوشته‌ها",
        viewAllHref: "/blog",
        viewAllLabel: "همه مقاله‌ها",
      }),
    );

    expect(html).toContain("همه مقاله‌ها");
    expect(html).toContain("rtl:rotate-0");
  });
});
