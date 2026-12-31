import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Dialog from "@/src/components/ui/dialog";

function render(): string {
  return renderToStaticMarkup(
    createElement(
      Dialog,
      {
        open: true,
        onClose: () => {},
        title: "حذف مقاله",
        description: "این کار برگشت‌پذیر نیست.",
        footer: createElement("button", null, "تأیید"),
      },
      createElement("p", null, "محتوا"),
    ),
  );
}

describe("Dialog", () => {
  it("fits a narrow screen and caps its height with the sheet token", () => {
    const html = render();

    expect(html).toContain("w-11/12");
    expect(html).toContain("max-w-lg");
    expect(html).toContain("max-h-sheet-max");
  });

  it("scrolls long content inside the dialog body", () => {
    const html = render();

    expect(html).toContain("overflow-y-auto");
    expect(html).toContain("min-h-0");
  });

  it("shows the title, description and one labelled close button", () => {
    const html = render();

    expect(html).toContain("text-title-lg");
    expect(html).toContain("حذف مقاله");
    expect(html).toContain("این کار برگشت‌پذیر نیست.");
    expect(html.match(/aria-label="بستن"/g)).toHaveLength(1);
  });

  it("puts the footer actions at the inline end without reversing the row", () => {
    const html = render();

    expect(html).toContain(
      "flex shrink-0 flex-wrap items-center justify-end gap-2",
    );
    expect(html).not.toContain("flex-row-reverse");
    expect(html).not.toContain("flex-col-reverse");
  });

  it("uses a 40px desktop close button with a 44px touch target", () => {
    const html = render();
    const close = html.match(/<button[^>]*aria-label="بستن"[^>]*>/)?.[0] ?? "";

    expect(close).toContain("size-control-md");
    expect(close).toContain("max-lg:size-control-touch");
  });
});
