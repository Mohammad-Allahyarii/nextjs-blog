import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import GoogleButton from "@/src/components/auth/google-button";

describe("GoogleButton", () => {
  it("renders the Google label and icon", () => {
    const html = renderToStaticMarkup(
      createElement(GoogleButton, { onClick: () => {} }),
    );

    expect(html).toContain("ادامه با گوگل");
    expect(html).toContain("<svg");
    expect(html).not.toContain('aria-busy="true"');
    expect(html).not.toContain('disabled=""');
  });

  it("disables the button and shows the loading label", () => {
    const html = renderToStaticMarkup(
      createElement(GoogleButton, { onClick: () => {}, loading: true }),
    );

    expect(html).toContain("disabled");
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("در حال انتقال به گوگل…");
    expect(html).toContain("animate-spin");
  });
});
