import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import TagPicker from "@/src/components/dashboard/posts/tag-picker";

const OPTIONS = [
  { id: 1, name: "ری‌اکت" },
  { id: 2, name: "نکست" },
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

function checkbox(html: string, id: number): string {
  const match = new RegExp(`<input[^>]*value="${id}"[^>]*>`).exec(html);

  if (match === null) {
    throw new Error(`expected the checkbox for tag ${id}`);
  }

  return match[0];
}

describe("TagPicker", () => {
  it("renders every option as a tagIds checkbox with its id as value", () => {
    const html = render();

    for (const option of OPTIONS) {
      expect(html).toContain(option.name);
      expect(checkbox(html, option.id)).toContain('name="tagIds"');
      expect(checkbox(html, option.id)).toContain('type="checkbox"');
    }
  });

  it("checks the default selection and counts it", () => {
    const html = render(OPTIONS, [1]);

    expect(checkbox(html, 1)).toContain("checked");
    expect(checkbox(html, 2)).not.toContain("checked");
    expect(html).toContain("1 / 10");
  });

  it("shows the empty text, no checkbox and no counter without options", () => {
    const html = render([]);

    expect(html).toContain("هنوز برچسبی تعریف نشده است.");
    expect(html).not.toContain('type="checkbox"');
    expect(html).not.toContain(" / ");
  });

  it("disables the unchecked chips at the limit", () => {
    const html = render(OPTIONS, [1], 1);

    expect(checkbox(html, 1)).not.toContain("disabled");
    expect(checkbox(html, 2)).toContain("disabled");
  });

  it("shows the error text", () => {
    expect(render(OPTIONS, [], 10, "حداکثر ۱۰ برچسب می‌توانید انتخاب کنید.")).toContain(
      "حداکثر ۱۰ برچسب می‌توانید انتخاب کنید.",
    );
  });
});
