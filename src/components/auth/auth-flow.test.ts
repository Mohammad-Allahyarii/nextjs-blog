import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import AuthFlow from "@/src/components/auth/auth-flow";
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

vi.mock("@/src/lib/auth-client", () => ({
  authClient: { signIn: { social: vi.fn() } },
}));

type FlowProps = ComponentProps<typeof AuthFlow>;

function render(props: Partial<FlowProps> = {}): string {
  return renderToStaticMarkup(createElement(AuthFlow, props));
}

describe("AuthFlow", () => {
  it("renders one h1 and the Google-only sign-in action", () => {
    const html = render();

    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("ورود به حساب کاربری");
    expect(html).toContain("ادامه با گوگل");
  });

  it("has no email, password or OTP fields and no signup link", () => {
    const html = render();

    expect(html).not.toContain("<input");
    expect(html).not.toContain("<form");
    expect(html).not.toContain("رمز عبور");
    expect(html).not.toContain("نشانی ایمیل");
    expect(html).not.toContain("کد یکبارمصرف");
    expect(html).not.toContain("قبلاً ثبت‌نام");
    expect(html).not.toContain(">یا<");
  });

  it("links the brand and the back action to home", () => {
    const html = render();

    expect(html).toContain(`>${SITE_NAME}<`);
    expect(html).toContain("بازگشت به خانه");
    expect(html.match(/href="\/"/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it("renders the back link with its Persian label and no icon", () => {
    const html = render();
    const labelIndex = html.indexOf("بازگشت به خانه");

    expect(labelIndex).toBeGreaterThan(-1);
    const linkStart = html.lastIndexOf("<a", labelIndex);
    const linkEnd = html.indexOf("</a>", labelIndex);
    const link = html.slice(linkStart, linkEnd);

    expect(link).toContain('href="/"');
    expect(link).toContain("بازگشت به خانه");
    expect(link).not.toContain("<svg");
  });

  it("shows the mapped sign-in error", () => {
    const html = render({ errorMessage: "حساب شما مسدود شده است." });

    expect(html).toContain('role="alert"');
    expect(html).toContain("حساب شما مسدود شده است.");
  });

  it("keeps the editorial quote with the site name", () => {
    const html = render();

    expect(html).toContain("یادداشت تحریریه");
    expect(html).toContain("هر صفحه سفید، دعوتی آرام");
    expect(html).toContain(`از یادداشت‌های تحریریه ${SITE_NAME}`);
  });
});
