import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import HomeHero from "@/src/components/home/home-hero";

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

// The session-aware button is a client component with an auth hook; the hero
// test only checks the surrounding structure.
vi.mock("@/src/components/home/write-cta-button", () => ({
  default: () => createElement("a", { href: "/auth" }, "نوشتن"),
}));

function render(): string {
  return renderToStaticMarkup(createElement(HomeHero));
}

describe("HomeHero", () => {
  it("renders exactly one h1", () => {
    const html = render();

    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("جایی برای");
    expect(html).toContain("نوشتن");
  });

  it("draws the marker underline as a static decorative svg", () => {
    const html = render();

    expect(html).toContain("text-marker");
    expect(html).toContain('aria-hidden="true"');
  });

  it("links to the blog archive and renders the search form", () => {
    const html = render();

    expect(html).toContain('href="/blog"');
    expect(html).toContain("شروع مطالعه");
    expect(html).toContain('action="/blog"');
    expect(html).toContain("rtl:rotate-0");
  });
});
