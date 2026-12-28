import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";

function render(): string {
  return renderToStaticMarkup(
    createElement(
      Table,
      { caption: "فهرست" },
      createElement(
        TableHeader,
        null,
        createElement(
          TableRow,
          { className: "hover:bg-transparent" },
          createElement(TableHead, null, "عنوان"),
        ),
      ),
      createElement(
        TableBody,
        null,
        createElement(
          TableRow,
          null,
          createElement(TableCell, null, "مقدار"),
        ),
      ),
    ),
  );
}

describe("Table", () => {
  it("scrolls wide tables inside their own container", () => {
    const html = render();

    expect(html).toContain("overflow-x-auto");
    expect(html).toContain("max-w-full");
    expect(html).toContain("overscroll-x-contain");
  });

  it("uses the shared header and cell padding", () => {
    const html = render();

    expect(html).toContain("px-6 py-4");
    expect(html).toContain("px-6 py-3.5");
  });

  it("keeps the caption for assistive tech only", () => {
    const html = render();

    expect(html).toContain("<caption");
    expect(html).toContain("sr-only");
    expect(html).toContain("فهرست");
  });

  it("highlights data rows and leaves header rows flat", () => {
    const html = render();

    expect(html).toContain("hover:bg-surface-notebook");
    expect(html).toContain("hover:bg-transparent");
  });
});
