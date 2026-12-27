import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import OnboardingSkeleton from "@/src/components/profile/onboarding-skeleton";

describe("OnboardingSkeleton", () => {
  const html = renderToStaticMarkup(createElement(OnboardingSkeleton));

  it("announces the loading state for assistive tech", () => {
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("در حال بارگذاری فرم تکمیل حساب");
  });

  it("mirrors the wide onboarding card, progress bar and name form", () => {
    expect(html).toContain("max-w-xl");
    expect(html.match(/rounded-chip/g)?.length).toBeGreaterThanOrEqual(4);
    expect(html.match(/h-control-md/g)?.length).toBeGreaterThanOrEqual(2);
    expect(html).toContain("max-lg:h-control-touch");
    expect(html).toContain("h-control-touch");
  });
});
