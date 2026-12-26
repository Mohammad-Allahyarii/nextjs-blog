import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Input from "@/src/components/common/input";

describe("Input", () => {
  it("keeps the foreground colour and the body type size on the field", () => {
    const html = renderToStaticMarkup(createElement(Input, { name: "title" }));

    expect(html).toContain("text-foreground");
    expect(html).toContain("text-body-md");
  });
});
