import {
  createElement,
  type ComponentProps,
  type ReactNode,
} from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import SearchDialog, {
  SearchDialogPanel,
} from "@/src/components/site/search-dialog";
import type {
  SearchCategorySuggestion,
  SearchTagSuggestion,
} from "@/src/lib/types/search.types";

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

const TAGS: SearchTagSuggestion[] = [
  { name: "ری‌اکت", slug: "ری-اکت" },
  { name: "C#", slug: "c#" },
];

const CATEGORIES: SearchCategorySuggestion[] = [
  { name: "برنامه‌نویسی", slug: "barname-nevisi", publishedPostCount: 12 },
  { name: "طراحی", slug: "tarahi", publishedPostCount: 7 },
];

type PanelProps = ComponentProps<typeof SearchDialogPanel>;

function renderPanel(props: Partial<PanelProps> = {}): string {
  return renderToStaticMarkup(
    createElement(SearchDialogPanel, {
      query: "",
      onQueryChange: () => {},
      onSubmit: () => {},
      onClose: () => {},
      tags: TAGS,
      categories: CATEGORIES,
      ...props,
    }),
  );
}

function submitButton(html: string): string {
  const match = html.match(/<button[^>]*type="submit"[^>]*>/);

  if (match === null) throw new Error("no submit button");

  // The class list also holds the word "disabled", so the state is read from the
  // attributes only.
  return match[0].replace(/class="[^"]*"/, "");
}

describe("SearchDialog", () => {
  it("renders nothing while it is closed", () => {
    const html = renderToStaticMarkup(
      createElement(SearchDialog, {
        open: false,
        onClose: () => {},
        onNavigate: () => {},
        tags: TAGS,
        categories: CATEGORIES,
      }),
    );

    expect(html).toBe("");
  });
});

describe("SearchDialogPanel", () => {
  it("wires the field to a search role", () => {
    const html = renderPanel();

    expect(html).toContain('role="search"');
    expect(html).toContain('placeholder="دنبال چه می‌گردید؟"');
    expect(html).toContain('maxLength="60"');
  });

  it("shows the typed text", () => {
    expect(renderPanel({ query: "ری‌اکت" })).toContain('value="ری‌اکت"');
  });

  it("disables the submit button under two letters", () => {
    expect(submitButton(renderPanel({ query: "a" }))).toContain('disabled=""');
    expect(submitButton(renderPanel({ query: "  a " }))).toContain('disabled=""');
    expect(submitButton(renderPanel({ query: "" }))).toContain('disabled=""');
  });

  it("enables the submit button from two letters", () => {
    expect(submitButton(renderPanel({ query: "ری‌اکت" }))).not.toContain(
      'disabled=""',
    );
    expect(submitButton(renderPanel({ query: "ab" }))).not.toContain(
      'disabled=""',
    );
  });

  it("has a close button", () => {
    expect(renderPanel()).toContain('aria-label="بستن"');
  });

  it("links every suggested tag to the tag filter", () => {
    const html = renderPanel();

    expect(html).toContain("برچسب‌های پیشنهادی");
    expect(html).toContain('href="/blog?tag=%D8%B1%DB%8C-%D8%A7%DA%A9%D8%AA"');
    expect(html).toContain('href="/blog?tag=c%23"');
  });

  it("links every category to its filter with the published count", () => {
    const html = renderPanel();

    expect(html).toContain('href="/blog?category=barname-nevisi"');
    expect(html).toContain('href="/blog?category=tarahi"');
    expect(html).toContain("۱۲ مقاله");
    expect(html).toContain("۷ مقاله");
  });

  it("hides a list that has no item", () => {
    const html = renderPanel({ tags: [], categories: [] });

    expect(html).not.toContain("برچسب‌های پیشنهادی");
    expect(html).not.toContain("دسته‌بندی‌ها");
  });
});
