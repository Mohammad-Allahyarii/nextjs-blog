import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import PostTitleField from "@/src/components/dashboard/posts/post-title-field";

function render(defaultValue: string, error?: string): string {
  return renderToStaticMarkup(
    createElement(PostTitleField, { defaultValue, error }),
  );
}

function titleInput(html: string): string {
  const match = /<input[^>]*name="title"[^>]*>/.exec(html);

  if (match === null) {
    throw new Error("expected the title input");
  }

  return match[0];
}

describe("PostTitleField", () => {
  it("renders the title input with its hidden label", () => {
    const html = render("عنوان ذخیره‌شده");
    const input = titleInput(html);
    const id = /id="([^"]+)"/.exec(input)?.[1];

    expect(id).toBeDefined();
    expect(input).toContain(
      'placeholder="عنوان نوشته را اینجا بنویسید..."',
    );
    expect(input).toContain('value="عنوان ذخیره‌شده"');
    expect(html).toContain(`for="${id ?? ""}"`);
    expect(html).toContain(">عنوان نوشته<");
  });

  it("wires the error text to the input", () => {
    const html = render("", "عنوان مقاله الزامی است.");
    const input = titleInput(html);
    const errorId = /aria-describedby="([^"]+)"/.exec(input)?.[1];

    expect(input).toContain('aria-invalid="true"');
    expect(errorId).toBeDefined();
    expect(html).toContain(`id="${errorId ?? ""}"`);
    expect(html).toContain("عنوان مقاله الزامی است.");
  });

  it("stays valid without an error", () => {
    const html = render("عنوان");

    expect(titleInput(html)).not.toContain("aria-invalid");
    expect(html).not.toContain('role="alert"');
  });
});
