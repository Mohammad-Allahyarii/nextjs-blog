import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import OnboardingProgress from "@/src/components/profile/onboarding-progress";

describe("OnboardingProgress", () => {
  it("shows step 1 active and step 2 pending on the first step", () => {
    const html = renderToStaticMarkup(createElement(OnboardingProgress, { step: 1 }));

    expect(html).toContain("مرحله ۱ از ۲");
    expect(html).toContain("۱. مشخصات");
    expect(html).toContain("۲. خوش‌آمدگویی");
    expect(html.match(/bg-primary-soft/g)).toHaveLength(1);
    expect(html.match(/bg-surface-muted/g)).toHaveLength(2);
  });

  it("marks both steps complete on the welcome step", () => {
    const html = renderToStaticMarkup(createElement(OnboardingProgress, { step: 2 }));

    expect(html).toContain("مرحله ۲ از ۲");
    expect(html.match(/bg-primary-soft/g)).toHaveLength(2);
    expect(html).not.toContain("bg-surface-muted");
  });
});
