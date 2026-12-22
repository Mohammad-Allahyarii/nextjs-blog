import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import OnboardingWelcome from "@/src/components/profile/onboarding-welcome";
import { SITE_NAME } from "@/src/lib/constants/site.constants";

vi.mock("next/link", async () => {
  const { createElement: create } = await import("react");

  return {
    default: ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children?: ReactNode;
    } & Record<string, unknown>) => create("a", { href, ...rest }, children),
  };
});

type WelcomeProps = ComponentProps<typeof OnboardingWelcome>;

function render(props: Partial<WelcomeProps> = {}): string {
  return renderToStaticMarkup(
    createElement(OnboardingWelcome, { firstName: "علی", ...props }),
  );
}

describe("OnboardingWelcome", () => {
  it("renders one focused h1 with the real first name and site name", () => {
    const html = render();

    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain(`به ${SITE_NAME} خوش آمدید، علی!`);
    expect(html).toContain('tabindex="-1"');
  });

  it("falls back to a generic welcome when the name is missing", () => {
    expect(render({ firstName: "   " })).toContain(`به ${SITE_NAME} خوش آمدید!`);
  });

  it("offers the dashboard and home choices", () => {
    const html = render();

    expect(html).toContain('href="/dashboard"');
    expect(html).toContain("رفتن به داشبورد");
    expect(html).toContain('href="/"');
    expect(html).toContain("مشاهده صفحه اصلی");
  });

  it("has no avatar or upload control", () => {
    const html = render();

    expect(html).not.toContain('type="file"');
    expect(html).not.toContain("<img");
    expect(html).not.toContain("انتخاب تصویر");
  });
});
