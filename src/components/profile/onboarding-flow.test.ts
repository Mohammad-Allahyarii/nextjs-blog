import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import OnboardingFlow from "@/src/components/profile/onboarding-flow";
import type { ProfileFormState } from "@/src/lib/types/profile.types";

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
  authClient: {
    useSession: () => ({ refetch: vi.fn() }),
  },
}));

type FlowProps = ComponentProps<typeof OnboardingFlow>;

const action = async (): Promise<ProfileFormState> => ({ status: "idle" });

function render(props: Partial<FlowProps> = {}): string {
  return renderToStaticMarkup(
    createElement(OnboardingFlow, {
      action,
      initialValues: { firstName: "", lastName: "" },
      ...props,
    }),
  );
}

describe("OnboardingFlow", () => {
  it("renders step 1 of 2 with the existing name form", () => {
    const html = render();

    expect(html).toContain("مرحله ۱ از ۲");
    expect(html).toContain("۱. مشخصات");
    expect(html).toContain("۲. خوش‌آمدگویی");
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("خودتان را معرفی کنید");
    expect(html).toContain('name="firstName"');
    expect(html).toContain('name="lastName"');
    expect(html).toContain("ادامه");
  });

  it("has no username, avatar upload or skip controls", () => {
    const html = render();

    expect(html).not.toContain("نام کاربری");
    expect(html).not.toContain("username");
    expect(html).not.toContain('type="file"');
    expect(html).not.toContain("تصویر نمایه");
    expect(html).not.toContain("رد شدن");
  });

  it("keeps a safe callback path in a hidden field when present", () => {
    const html = render({ callbackPath: "/blog/a-post" });

    expect(html).toContain('type="hidden"');
    expect(html).toContain('name="callbackURL"');
    expect(html).toContain('value="/blog/a-post"');
    expect(render()).not.toContain('name="callbackURL"');
  });
});
