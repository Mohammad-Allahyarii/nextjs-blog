import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import SiteDesktopNav, {
  SiteDesktopNavFallback,
} from "@/src/components/site/site-desktop-nav";
import type { SiteNavCategory } from "@/src/lib/constants/site-nav.constants";

const state = vi.hoisted(() => ({
  pathname: "/",
  search: "",
}));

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

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useSearchParams: () => new URLSearchParams(state.search),
}));

const CATEGORIES: SiteNavCategory[] = [
  { name: "برنامه‌نویسی", slug: "barname-nevisi" },
];

beforeEach(() => {
  state.pathname = "/";
  state.search = "";
});

function render(): string {
  return renderToStaticMarkup(
    createElement(SiteDesktopNav, { categories: CATEGORIES }),
  );
}

function linkTag(html: string, href: string): string {
  return (
    html.match(new RegExp(`<a[^>]*href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`))?.[0] ??
    ""
  );
}

function categoryTrigger(html: string): string {
  return html.match(/<button[^>]*aria-controls="site-categories-panel"[^>]*>/)?.[0] ?? "";
}

describe("SiteDesktopNav", () => {
  it("includes a link to the blog page", () => {
    const html = render();
    const blog = linkTag(html, "/blog");

    expect(blog).not.toBe("");
    expect(html).toContain(">مقالات<");
  });

  it("sets aria-current on the active link only", () => {
    state.pathname = "/blog";

    const html = render();

    expect(linkTag(html, "/blog")).toContain('aria-current="page"');
    expect(linkTag(html, "/")).not.toContain("aria-current");
    expect(linkTag(html, "/categories")).not.toContain("aria-current");
  });

  it("uses the parent current state on a page under the section", () => {
    state.pathname = "/blog/my-post";

    const html = render();

    expect(linkTag(html, "/blog")).toContain('aria-current="true"');
  });

  it("keeps nav links compact at lg and 44px below lg", () => {
    const link = linkTag(render(), "/blog");

    expect(link).toContain("max-lg:min-h-control-touch");
    expect(link).toContain("lg:h-control-sm");
    expect(link).toContain("focus-ring");
  });

  it("uses a plain icon button for the categories control", () => {
    const trigger = categoryTrigger(render());

    expect(trigger).toContain('type="button"');
    expect(trigger).toContain('aria-label="باز کردن فهرست دسته‌بندی‌ها"');
    expect(trigger).toContain('aria-expanded="false"');
    expect(trigger).not.toContain("border-border");
    expect(trigger).not.toContain("bg-surface");
    expect(trigger).toContain("focus-ring");
    expect(trigger).toContain("size-control-touch");
    expect(trigger).toContain("lg:size-control-sm");
  });

  it("gives the category panel links a touch and compact target", () => {
    const html = render();
    const panel = html.slice(html.indexOf('id="site-categories-panel"'));

    const links = panel.match(/<a[^>]*>/g) ?? [];
    expect(links.length).toBe(2);

    for (const link of links) {
      expect(link).toContain("min-h-control-touch");
      expect(link).toContain("lg:min-h-control-sm");
      expect(link).toContain("focus-ring");
    }

    expect(panel).toContain('href="/categories"');
    expect(panel).toContain("همه‌ی دسته‌ها");
  });
});

describe("SiteDesktopNavFallback", () => {
  it("renders the same links with no active state", () => {
    const html = renderToStaticMarkup(
      createElement(SiteDesktopNavFallback, { categories: CATEGORIES }),
    );

    expect(linkTag(html, "/blog")).not.toBe("");
    expect(html).toContain(">مقالات<");
    expect(html).not.toContain("aria-current");
  });
});
