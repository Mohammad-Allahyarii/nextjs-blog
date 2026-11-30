import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import TagPicker, {
  filterTagOptions,
} from "@/src/components/dashboard/posts/tag-picker";

const OPTIONS = [
  { id: 1, name: "ری‌اکت" },
  { id: 2, name: "نکست" },
  { id: 3, name: "React" },
];

function render(
  options: readonly { id: number; name: string }[] = OPTIONS,
  defaultSelectedIds: readonly number[] = [],
  maxSelected = 10,
  error?: string,
): string {
  return renderToStaticMarkup(
    createElement(TagPicker, {
      options,
      defaultSelectedIds,
      maxSelected,
      error,
    }),
  );
}

function hiddenTagInput(html: string, id: number): string {
  const match = new RegExp(
    `<input[^>]*name="tagIds"[^>]*value="${id}"[^>]*>`,
  ).exec(html);

  if (match === null) {
    throw new Error(`expected the hidden tag input for tag ${id}`);
  }

  return match[0];
}

function combobox(html: string): string {
  const match = /<input[^>]*role="combobox"[^>]*>/.exec(html);

  if (match === null) {
    throw new Error("expected the tag combobox");
  }

  return match[0];
}

describe("TagPicker", () => {
  it("renders the selected tags as chips with hidden tagIds inputs", () => {
    const html = render(OPTIONS, [1]);

    expect(hiddenTagInput(html, 1)).toContain('type="hidden"');
    expect(html).toContain("ری‌اکت");
    expect(html).toContain('aria-label="حذف برچسب ری‌اکت"');
    expect(html).not.toContain('value="2"');
  });

  it("renders the filter field with placeholder and collapsed listbox", () => {
    const html = render();

    expect(combobox(html)).toContain('placeholder="افزودن برچسب..."');
    expect(combobox(html)).toContain('aria-expanded="false"');
    expect(combobox(html)).toContain('aria-autocomplete="list"');
  });

  it("counts the selection", () => {
    expect(render(OPTIONS, [1])).toContain("1 / 10");
  });

  it("shows the empty text, no combobox and no counter without options", () => {
    const html = render([]);

    expect(html).toContain("هنوز برچسبی تعریف نشده است.");
    expect(html).not.toContain('role="combobox"');
    expect(html).not.toContain(" / ");
  });

  it("disables the filter field at the limit", () => {
    const html = render(OPTIONS, [1], 1);

    expect(combobox(html)).toContain(' disabled=""');
    expect(html).toContain("1 / 1");
  });

  it("keeps the filter field enabled below the limit", () => {
    expect(combobox(render(OPTIONS, [1], 2))).not.toContain(' disabled=""');
  });

  it("shows the error text", () => {
    expect(render(OPTIONS, [], 10, "حداکثر ۱۰ برچسب می‌توانید انتخاب کنید.")).toContain(
      "حداکثر ۱۰ برچسب می‌توانید انتخاب کنید.",
    );
  });
});

describe("filterTagOptions", () => {
  const none: ReadonlySet<number> = new Set();

  it("returns every option for an empty query", () => {
    expect(filterTagOptions(OPTIONS, none, "").map((option) => option.id)).toEqual(
      [1, 2, 3],
    );
  });

  it("matches a Persian substring", () => {
    expect(filterTagOptions(OPTIONS, none, "نکست").map((option) => option.id)).toEqual(
      [2],
    );
  });

  it("compares case-insensitively", () => {
    expect(filterTagOptions(OPTIONS, none, "react").map((option) => option.id)).toEqual(
      [3],
    );
  });

  it("trims the query", () => {
    expect(
      filterTagOptions(OPTIONS, none, "  ری  ").map((option) => option.id),
    ).toEqual([1]);
  });

  it("excludes the selected options", () => {
    expect(
      filterTagOptions(OPTIONS, new Set([1, 3]), "").map((option) => option.id),
    ).toEqual([2]);
  });

  it("returns nothing when no name matches", () => {
    expect(filterTagOptions(OPTIONS, none, "svelte")).toEqual([]);
  });
});
