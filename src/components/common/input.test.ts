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

  it("uses the md control height and 16px text below lg", () => {
    const html = renderToStaticMarkup(createElement(Input, { name: "title" }));

    expect(html).toContain("h-control-md");
    expect(html).toContain("max-lg:h-control-touch");
    expect(html).toContain("max-lg:text-body-lg");
  });

  it("draws one ring on the field shell, not on the inner input", () => {
    const html = renderToStaticMarkup(createElement(Input, { name: "title" }));
    const inputTag = /<input[^>]*>/.exec(html)?.[0] ?? "";

    expect(html).toContain("field-ring");
    expect(html).not.toContain("focus-ring");
    expect(inputTag).toContain("outline-none");
    expect(inputTag).not.toContain("outline-2");
  });

  it("switches the ring to the danger tokens when the field is invalid", () => {
    const html = renderToStaticMarkup(
      createElement(Input, {
        name: "title",
        error: "عنوان الزامی است.",
      }),
    );
    const inputTag = /<input[^>]*>/.exec(html)?.[0] ?? "";

    expect(html).toContain("border-danger");
    expect(html).toContain("field-ring-error");
    expect(inputTag).toContain('aria-invalid="true"');
    expect(inputTag).toContain("aria-describedby=");
    expect(html).toContain("عنوان الزامی است.");
  });

  it("can hide the ring where the caret is the focus indicator", () => {
    const html = renderToStaticMarkup(
      createElement(Input, { name: "q", hideFocusRing: true }),
    );

    expect(html).not.toContain("field-ring");
    expect(html).not.toContain("focus-ring");
  });

  it("renders the underline variant with no background or box classes after merging", () => {
    const html = renderToStaticMarkup(
      createElement(Input, {
        name: "q",
        type: "search",
        variant: "underline",
        startAction: createElement("button", { type: "submit" }, "search"),
      }),
    );
    const shell =
      /<div class="([^"]*items-center[^"]*)"/.exec(html)?.[1] ?? "";
    const inputTag = /<input[^>]*>/.exec(html)?.[0] ?? "";

    expect(shell).toContain("bg-transparent");
    expect(shell).toContain("rounded-none");
    expect(shell).toContain("border-0");
    const tokens = shell.split(/\s+/);

    expect(tokens).toContain("border-b-2");
    expect(tokens).toContain("border-border-strong");
    expect(tokens).toContain("focus-within:border-primary");
    expect(tokens).not.toContain("border-primary");
    expect(shell).toContain("ps-0 pe-0 pb-1 md:pb-2");
    expect(shell).not.toContain("bg-surface");
    expect(shell).not.toContain("rounded-control");
    expect(tokens).not.toContain("border-border");
    expect(shell).not.toContain("field-ring");
    expect(shell).not.toContain("hover:not-focus-within");
    expect(shell).not.toContain("outline-2");
    expect(shell).not.toContain("ring");
    expect(html).toContain("search-clearable");
    expect(inputTag).toContain("bg-transparent");
    expect(inputTag).toContain("caret-primary");
    expect(inputTag).toContain("outline-none");
    expect(inputTag).toContain("autofill:bg-transparent");
    expect(inputTag).not.toContain("outline-2");
    expect(inputTag).not.toContain("ring");
    expect(html).toContain('type="submit"');
  });

  it("keeps LTR on email and slug fields and leaves Persian fields RTL", () => {
    const email = renderToStaticMarkup(
      createElement(Input, { name: "email", type: "email" }),
    );
    const slug = renderToStaticMarkup(
      createElement(Input, { name: "slug", dir: "ltr" }),
    );
    const name = renderToStaticMarkup(createElement(Input, { name: "name" }));

    expect(email).toContain('dir="ltr"');
    expect(slug).toContain('dir="ltr"');
    expect(name).not.toContain('dir="');
  });
});
