import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import SearchBox, { clearSearchInput } from "@/src/components/ui/search-box";

type BoxProps = ComponentProps<typeof SearchBox>;

function render(props: Partial<BoxProps> = {}): string {
  return renderToStaticMarkup(
    createElement(SearchBox, { label: "جستجو", name: "q", ...props }),
  );
}

describe("SearchBox", () => {
  it("keeps the search name and the start icon", () => {
    const html = render();

    expect(html).toContain('type="search"');
    expect(html).toContain('name="q"');
    expect(html).toContain("<svg");
  });

  it("hides the clear button when the field is empty", () => {
    const html = render({ defaultValue: "" });

    expect(html).not.toContain('aria-label="پاک کردن جستجو"');
  });

  it("shows the clear button when the field has text", () => {
    const html = render({ defaultValue: "ری‌اکت" });

    expect(html).toContain('aria-label="پاک کردن جستجو"');
    expect(html).toContain('type="button"');
    expect(html).toContain("size-control-xs");
    expect(html).toContain("max-lg:size-control-touch");
    // The clear button sits in the field shell, which draws the single ring.
    expect(html).toContain("field-ring");
  });

  it("clears the input, focuses it, and submits an applied query", () => {
    const focus = vi.fn();
    const requestSubmit = vi.fn();
    const input = { value: "ری‌اکت", focus, form: { requestSubmit } };

    clearSearchInput(input, "ری‌اکت");

    expect(input.value).toBe("");
    expect(focus).toHaveBeenCalledOnce();
    expect(requestSubmit).toHaveBeenCalledOnce();
  });

  it("does not submit when no query was applied", () => {
    const focus = vi.fn();
    const requestSubmit = vi.fn();
    const input = { value: "در حال نوشتن", focus, form: { requestSubmit } };

    clearSearchInput(input, "");

    expect(input.value).toBe("");
    expect(focus).toHaveBeenCalledOnce();
    expect(requestSubmit).not.toHaveBeenCalled();
  });

  it("does not submit when there is no form", () => {
    const focus = vi.fn();
    const input = { value: "x", focus, form: null };

    clearSearchInput(input, "x");

    expect(input.value).toBe("");
    expect(focus).toHaveBeenCalledOnce();
  });
});
