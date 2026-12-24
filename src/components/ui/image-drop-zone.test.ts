import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ImageDropZone from "@/src/components/ui/image-drop-zone";

function render(
  overrides: Partial<Parameters<typeof ImageDropZone>[0]> = {},
): string {
  return renderToStaticMarkup(
    createElement(ImageDropZone, {
      onFiles: () => undefined,
      accept: "image/png",
      ...overrides,
    }),
  );
}

describe("ImageDropZone", () => {
  it("renders the shared dashed zone, label text and focus ring", () => {
    const html = render({ inputId: "avatar-file", hint: "یک تصویر مربعی" });

    expect(html).toContain("border-dashed");
    expect(html).toContain("تصویر را اینجا رها کن یا انتخاب کن");
    expect(html).toContain('type="file"');
    expect(html).toContain('accept="image/png"');
    expect(html).toContain('for="avatar-file"');
    expect(html).toContain('id="avatar-file"');
    expect(html).toContain("peer-focus-visible:outline-2");
    expect(html).toContain("یک تصویر مربعی");
  });

  it("uses a full width aspect-video box for the cover variant", () => {
    const html = render({ variant: "cover" });

    expect(html).toContain("aspect-video");
    expect(html).toContain("w-full");
    expect(html).toContain("border-dashed");
    expect(html).toContain("تصویر را اینجا رها کن یا انتخاب کن");
  });

  it("keeps the drop zone when preview content is shown", () => {
    const html = render({
      variant: "cover",
      children: createElement("span", null, "پیش‌نمایش"),
    });

    expect(html).toContain("پیش‌نمایش");
    expect(html).toContain("aspect-video");
    expect(html).not.toContain("border-dashed");
    expect(html).not.toContain("تصویر را اینجا رها کن یا انتخاب کن");
  });

  it("marks the input and label as disabled while busy", () => {
    const html = render({ disabled: true });

    expect(html).toContain("disabled");
    expect(html).toContain("opacity-50");
    expect(html).toContain("cursor-not-allowed");
  });
});
