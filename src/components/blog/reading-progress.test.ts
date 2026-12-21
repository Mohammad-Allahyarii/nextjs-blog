import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ReadingProgress from "@/src/components/blog/reading-progress";

describe("ReadingProgress", () => {
  it("renders an accessible progress bar that fills from the right", () => {
    const html = renderToStaticMarkup(createElement(ReadingProgress));

    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-label="پیشرفت مطالعه"');
    expect(html).toContain('aria-valuemin="0"');
    expect(html).toContain('aria-valuemax="100"');
    expect(html).toContain('aria-valuenow="0"');
    expect(html).toContain("origin-right");
    expect(html).toContain("bg-primary");
  });
});
