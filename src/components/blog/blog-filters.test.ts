import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import BlogFilters from "@/src/components/blog/blog-filters";

// The router context is not available in the node test environment, so the link
// is replaced by the anchor it renders.
// The search box submits with the progress router, which has no context here.
vi.mock("@bprogress/next/app", () => ({
  useRouter: () => ({ push: () => {} }),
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

type FiltersProps = ComponentProps<typeof BlogFilters>;

const CHIPS = [
  { slug: "react", name: "ری‌اکت", isActive: false },
  { slug: "css", name: "سی‌اس‌اس", isActive: false },
];

const ACTIVE_CHIPS = [
  { slug: "react", name: "ری‌اکت", isActive: true },
  { slug: "css", name: "سی‌اس‌اس", isActive: false },
];

type Anchor = { href: string; attrs: string; text: string };

// Reading the anchors keeps the checks about links, not about where the text
// happens to sit in the markup.
function anchors(html: string): Anchor[] {
  return [...html.matchAll(/<a href="([^"]*)"([^>]*)>([^<]*)</g)].map(
    (match) => ({
      href: match[1] ?? "",
      attrs: match[2] ?? "",
      text: match[3] ?? "",
    }),
  );
}

function render(props: Partial<FiltersProps> = {}): string {
  return renderToStaticMarkup(
    createElement(BlogFilters, { chips: [], ...props }),
  );
}

function find(html: string, text: string): Anchor {
  const anchor = anchors(html).find((item) => item.text === text);

  if (anchor === undefined) throw new Error(`no anchor for ${text}`);

  return anchor;
}

describe("BlogFilters", () => {
  it("marks the all chip as current when nothing is active", () => {
    const all = find(render({ chips: CHIPS }), "همه");

    expect(all.href).toBe("/blog");
    expect(all.attrs).toContain('aria-current="page"');
  });

  it("links every category chip to its filter", () => {
    const html = render({ chips: CHIPS });

    expect(find(html, "ری‌اکت").href).toBe("/blog?category=react");
    expect(find(html, "سی‌اس‌اس").href).toBe("/blog?category=css");
  });

  it("keeps the all chip unmarked and sends the active chip to the whole list", () => {
    const html = render({ chips: ACTIVE_CHIPS });

    expect(find(html, "همه").attrs).not.toContain("aria-current");
    expect(find(html, "ری‌اکت").href).toBe("/blog");
    expect(find(html, "ری‌اکت").attrs).toContain('aria-current="page"');
    expect(find(html, "سی‌اس‌اس").href).toBe("/blog?category=css");
  });

  it("marks only one chip as current", () => {
    const html = render({ chips: ACTIVE_CHIPS });

    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  });

  it("links the end of the row to the category grid", () => {
    expect(find(render(), "همه‌ی دسته‌ها").href).toBe("/categories");
  });

  it("renders the chips in the given order", () => {
    const html = render({ chips: CHIPS });

    expect(html.indexOf("ری‌اکت")).toBeLessThan(html.indexOf("سی‌اس‌اس"));
    expect(html.indexOf("سی‌اس‌اس")).toBeLessThan(html.indexOf("همه‌ی دسته‌ها"));
  });

  it("keeps the search control and drops the sort select", () => {
    const html = render();

    expect(html).toContain('role="search"');
    expect(html).toContain("جستجو در عنوان، برچسب و دسته‌بندی…");
    expect(html).not.toContain("جدیدترین مقالات");
  });

  it("starts the field with the query of the address", () => {
    expect(render({ query: "ری‌اکت" })).toContain('value="ری‌اکت"');
  });

  it("hides the chips of a search", () => {
    const html = render({ chips: CHIPS, query: "react", showCategories: false });

    expect(html).not.toContain('aria-label="دسته‌بندی‌ها"');
    expect(html).not.toContain("همه‌ی دسته‌ها");
    expect(html).toContain('value="react"');
  });
});
