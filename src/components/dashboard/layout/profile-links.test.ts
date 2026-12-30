import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import MobileShell from "@/src/components/dashboard/layout/mobile-shell";
import Topbar from "@/src/components/dashboard/layout/topbar";
import UserCard from "@/src/components/dashboard/layout/user-card";
import MoreSheet from "@/src/components/dashboard/layout/more-sheet";

const PROFILE_HREF = "/dashboard/settings/profile";
const PROFILE_LABEL = "تنظیمات پروفایل";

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

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({ theme: "system", setTheme: () => {} }),
}));

vi.mock("@bprogress/next/app", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {} }),
}));

vi.mock("@/src/lib/auth-client", () => ({
  authClient: { signOut: () => Promise.resolve() },
}));

function profileLink(html: string): string {
  return (
    html.match(
      new RegExp(
        `<a[^>]*href="${PROFILE_HREF.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>.*?</a>`,
        "s",
      ),
    )?.[0] ?? ""
  );
}

describe("Dashboard profile links", () => {
  it("turns the topbar avatar into a profile link and drops the search button", () => {
    const html = renderToStaticMarkup(
      createElement(Topbar, {
        userName: "علی محمدی",
        userImage: null,
        notifications: null,
      }),
    );
    const link = profileLink(html);

    expect(link).toContain(`aria-label="${PROFILE_LABEL}"`);
    expect(link).toContain("focus-ring");
    expect(link).toContain("hover:");
    expect(link).toContain("ع");
    expect(html).not.toContain("جستجو");
    expect(html).not.toContain('aria-label="جستجو"');
  });

  it("turns the mobile shell avatar into a profile link", () => {
    const html = renderToStaticMarkup(
      createElement(MobileShell, {
        userName: "علی محمدی",
        userImage: null,
        notifications: null,
      }),
    );
    const link = profileLink(html);

    expect(link).toContain(`aria-label="${PROFILE_LABEL}"`);
    expect(link).toContain("focus-ring");
    expect(link).toContain("hover:");
    expect(link).toContain("ع");
    expect(html).not.toContain('aria-label="باز کردن منوی پیشخوان"');
    expect(html).not.toContain('aria-controls="dashboard-more-sheet"');
  });

  it("wraps avatar, name and role in one link and keeps logout outside", () => {
    const html = renderToStaticMarkup(
      createElement(UserCard, {
        user: { name: "علی محمدی", image: null, role: "admin" },
      }),
    );
    const link = profileLink(html);

    expect(link).toContain("علی محمدی");
    expect(link).toContain("نویسنده / مدیر سامانه");
    expect(link).toContain(`aria-label="${PROFILE_LABEL}"`);
    expect(link).toContain("focus-ring");
    expect(link).toContain("hover:bg-surface-muted");
    expect(link).not.toContain('aria-label="خروج"');
    expect(link).not.toContain("<button");

    const logout = html.match(/<button[^>]*aria-label="خروج"[^>]*>/)?.[0] ?? "";
    expect(logout).not.toBe("");
  });

  it("shows the sheet user card as information only and keeps logout", () => {
    const html = renderToStaticMarkup(
      createElement(UserCard, {
        user: { name: "علی محمدی", image: null, role: "user" },
        variant: "sheet",
      }),
    );

    expect(html).toContain("علی محمدی");
    expect(html).not.toContain(`href="${PROFILE_HREF}"`);
    expect(html).toContain('aria-label="خروج"');
  });

  it("shows profile settings as a tile with an information-only user card", () => {
    const html = renderToStaticMarkup(
      createElement(MoreSheet, {
        open: false,
        onClose: () => {},
        groups: [
          {
            label: "حساب",
            items: [
              {
                label: PROFILE_LABEL,
                href: PROFILE_HREF,
                icon: "user",
              },
            ],
          },
        ],
        userCard: createElement(UserCard, {
          user: { name: "علی محمدی", image: null, role: "user" },
          variant: "sheet",
        }),
      }),
    );
    const profileLinks =
      html.match(new RegExp(`<a[^>]*href="${PROFILE_HREF}"`, "g")) ?? [];

    expect(html).toContain("<dialog");
    expect(html).toContain('data-bottom-sheet=""');
    expect(html).toContain('aria-label="بیشتر"');
    expect(profileLinks).toHaveLength(1);
    expect(profileLink(html)).toContain(PROFILE_LABEL);
    expect(html).toContain('aria-label="خروج"');
  });
});
