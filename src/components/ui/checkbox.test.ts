import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Checkbox from "@/src/components/ui/checkbox";

describe("Checkbox", () => {
  it("renders a native checkbox with the accessible label and state", () => {
    const html = renderToStaticMarkup(
      createElement(Checkbox, {
        label: "انتخاب همه‌ی دیدگاه‌های این صفحه",
        checked: true,
        readOnly: true,
      }),
    );

    expect(html).toContain('type="checkbox"');
    expect(html).toContain('aria-label="انتخاب همه‌ی دیدگاه‌های این صفحه"');
    expect(html).toContain("checked");
  });

  it("uses the 18px box token and a 44px touch row below lg", () => {
    const html = renderToStaticMarkup(
      createElement(Checkbox, { label: "انتخاب", onChange: () => {} }),
    );

    expect(html).toContain("size-icon-md");
    expect(html).toContain("max-lg:min-h-control-touch");
    expect(html).toContain("max-lg:min-w-control-touch");
    expect(html).toContain("rounded-sm");
    expect(html).toContain("peer-focus-visible:outline-2");
  });

  it("marks the box disabled with the input", () => {
    const html = renderToStaticMarkup(
      createElement(Checkbox, { label: "انتخاب", disabled: true }),
    );

    expect(html).toContain("disabled");
    expect(html).toContain("cursor-not-allowed");
  });
});
